"""Offline checks for the administrative handoff. No credentials or network."""
import unittest
from unittest.mock import patch
import live_pair as live
from pilot_rules import render_pair

EMAILS=['a@example.invalid','b@example.invalid']
IDS=['first_123','second_456']


def profile(i):
    return {'email':EMAILS[i],'localId':IDS[i],'lastLoginAt':'1','emailVerified':True,
            'providerUserInfo':[{'providerId':'google.com','email':EMAILS[i]}]}


class Handoff(unittest.TestCase):
    def setUp(self):
        for name in ('admin','sql','verify','spark','current','publish','records'):
            mocked=patch.object(live,name)
            setattr(self,name,mocked.start())
            self.addCleanup(mocked.stop)

    def test_verified_pair(self):
        self.admin.return_value={'users':[profile(1),profile(0)]}
        self.assertEqual(live.pair(EMAILS),IDS)
        self.admin.assert_called_once_with('identitytoolkit.googleapis.com/v1/projects/opendataacademy/accounts:lookup',
                                           {'email':EMAILS})
        self.admin.return_value={'users':[profile(0)]}
        self.assertEqual(live.pair(EMAILS),[])
        for change in [{'disabled':True},{'emailVerified':False},{'localId':IDS[0]},{'lastLoginAt':None},
                       {'providerUserInfo':[]},{'email':'unexpected@example.invalid'}]:
            self.admin.return_value={'users':[profile(0),{**profile(1),**change}]}
            with self.assertRaises(ValueError):
                live.pair(EMAILS)
        self.sql.assert_not_called()

    def test_rules_scope(self):
        source=render_pair(IDS,1000)
        self.assertEqual(source,render_pair(IDS[::-1],1000))
        self.assertEqual(source,render_pair(IDS,1000,emulated=True).replace("'demo-opendataacademy'","'opendataacademy'"))
        for uid in IDS:
            self.assertNotIn(uid,source)
        self.assertIn('request.time.toMillis() < expires()',source)
        self.assertIn('return 1000;',source)
        for ids in [IDS[:1],['a','a'],['invalid/uid','a'],IDS+['c']]:
            with self.assertRaises(ValueError):
                render_pair(ids,1000)

    def test_rule_simulation_covers_each_owner_and_exact_expiry(self):
        cases=live.rules_cases(IDS,1800000000000)
        self.assertEqual(len(cases),32)
        for prog,profile_case in zip(cases[:16],cases[16:]):
            self.assertEqual(prog['expectation'],profile_case['expectation'])
            self.assertEqual(prog['request']['path'].replace('/progress','/profiles'),profile_case['request']['path'])
        for i,uid in enumerate(IDS):
            group=cases[i*8:(i+1)*8]
            self.assertEqual([case['expectation'] for case in group],['ALLOW']+['DENY']*7)
            requests=[case['request'] for case in group]
            self.assertEqual(requests[0]['auth']['uid'],uid)
            self.assertTrue(requests[0]['path'].endswith('/'+uid))
            self.assertTrue(requests[1]['path'].endswith('/'+IDS[1-i]))
            self.assertEqual(requests[2]['method'],'delete')
            self.assertEqual(requests[3]['method'],'list')
            self.assertEqual(live.datetime.fromisoformat(requests[4]['time']).timestamp(),1800000000)
            self.assertFalse(requests[5]['auth']['token']['email_verified'])
            self.assertEqual(requests[6]['auth']['token']['firebase']['sign_in_provider'],'password')
            self.assertIsNone(requests[7]['auth'])

    def test_check_rejects_partial_results_and_mismatched_pair(self):
        until=int(live.time.time())+1200
        iso=live.datetime.fromtimestamp(until,live.timezone.utc).isoformat()
        self.records.return_value=[{'learnerUid':uid,'expiresAt':iso} for uid in IDS]
        self.current.return_value=('pilot',render_pair(IDS,until*1000).strip())
        self.admin.return_value={'testResults':[{'state':'SUCCESS'}]*31}
        with self.assertRaisesRegex(ValueError,'simulation'):
            live.check_active(IDS)
        self.current.return_value=('pilot',render_pair(['other','pair'],until*1000).strip())
        with self.assertRaisesRegex(ValueError,'differ'):
            live.check_active(IDS)
        self.publish.assert_not_called()

    def test_progress_summary_omits_identifiers(self):
        from io import StringIO
        from contextlib import redirect_stdout
        areas={f'a{i:02d}':{'stringValue':'0'*(9 if i==3 else 7)} for i in range(1,13)}
        areas['a01']['stringValue']='1231000'
        self.admin.side_effect=[live.HTTPError('test',404,'missing',None,None),
                                {'fields':{'revision':{'integerValue':'1'},'areas':{'mapValue':{'fields':areas}}}}]
        output=StringIO()
        with redirect_stdout(output):
            live.progress_counts(IDS)
        self.assertIn('no cloud progress',output.getvalue())
        self.assertIn('complete 2 1 1',output.getvalue())
        for uid in IDS:
            self.assertNotIn(uid,output.getvalue())

    def test_other_rules_are_untouched(self):
        self.current.return_value=('old',render_pair(['other','pair'],1000).strip())
        with self.assertRaises(ValueError):
            live.close(IDS)
        self.publish.assert_not_called()
        self.sql.assert_not_called()

    def test_close_and_retry(self):
        self.current.side_effect=[('active',render_pair(IDS,1000).strip())]+[('base',live.LOCKED)]*3
        self.records.return_value=[]
        live.close(IDS)
        live.close(IDS)
        self.publish.assert_called_once_with(live.LOCKED,'active')
        self.sql.assert_called_with(live.STOP,ids=IDS)

    def test_sync_only_simulates_owner_deletions_and_can_close(self):
        cases=live.rules_cases(IDS,1800000000000,sync_only=True)
        self.assertEqual(len(cases),36)
        own_deletes=set()
        for case in cases:
            req=case['request']
            if req['method']=='delete':
                self.assertEqual(case['expectation'],'DENY')
                collection,doc=req['path'].split('/')[-2:]
                if doc==req['auth']['uid']:
                    own_deletes.add((collection,doc))
        self.assertEqual(own_deletes,{(k,uid) for k in ('progress','profiles') for uid in IDS})
        self.current.side_effect=[('active',render_pair(IDS,1000,sync_only=True).strip()),('base',live.LOCKED)]
        self.records.return_value=[]
        live.close(IDS)
        self.publish.assert_called_once_with(live.LOCKED,'active')
        self.sql.assert_called_once_with(live.STOP,ids=IDS)

    def test_partial_grant_rolls_back(self):
        self.current.return_value=('base',live.LOCKED)
        self.records.side_effect=[[],[{'learnerUid':IDS[0]}],[]]
        self.sql.return_value={'pilotMembers':[]}
        with self.assertRaises(ValueError):
            live.invite(IDS)
        self.sql.assert_called_with(live.STOP,ids=IDS)
        self.publish.assert_not_called()

    def test_existing_invites_stop_changes(self):
        self.current.return_value=('base',live.LOCKED)
        self.records.return_value=[{'learnerUid':IDS[0]}]
        with self.assertRaises(ValueError):
            live.invite(IDS)
        self.sql.assert_not_called()
        self.publish.assert_not_called()


if __name__=='__main__':
    unittest.main(buffer=True)
