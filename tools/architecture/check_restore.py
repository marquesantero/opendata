"""Offline contract tests for the one-way restore. No credentials or network."""
import unittest
from unittest.mock import patch
import restore_device as device
import live_pilot
import verify_pilot as pilot
from snapshot import sample, validate
from pilot_rules import render_restore

class Restore(unittest.TestCase):
    @patch.object(pilot.subprocess, 'check_output')
    def test_workstation_credentials(self, call):
        with patch.dict(pilot.os.environ, {'PATH':'/usr/bin'}, clear=True):
            call.return_value='mock-token\n'
            self.assertEqual(pilot.access_token(),'mock-token')
            args=call.call_args
            self.assertIn('--project=opendataacademy',args.args[0])
            self.assertEqual(args.kwargs['env']['CLOUDSDK_CORE_CHECK_GCE_METADATA'],'false')
            self.assertNotIn('CLOUDSDK_CORE_CHECK_GCE_METADATA',pilot.os.environ)
            with patch.dict(pilot.os.environ,{'CLOUDSDK_API_ENDPOINT_OVERRIDES_TEST':'dummy'}):
                with self.assertRaisesRegex(ValueError,'custom endpoints'):
                    pilot.access_token()
            call.assert_called_once()

    @patch.object(live_pilot,'admin')
    def test_build_window(self,admin):
        with self.assertRaisesRegex(ValueError,'invalid interruption'):
            live_pilot.build(interrupt=True)
        admin.assert_not_called()
        app={'name':'projects/opendataacademy/webApps/demo','appId':'demo',
             'projectId':'opendataacademy','authDomain':'opendataacademy.firebaseapp.com','apiKey':'fixture'}
        admin.side_effect=[{'apps':[app]},app]*2
        first=live_pilot.build('f'*64,restore_only=True,interrupt=True)
        second=live_pilot.build('f'*64,collision='pause')
        self.assertNotEqual(first['pilot-window.txt'],second['pilot-window.txt'])
        for assets in [first,second]:
            self.assertIn(b'src="pilot.js"',assets['index.html'])
            self.assertNotIn(b'src="framework/app.mjs"',assets['index.html'])
            self.assertIn(b"installAccount(pilotSession.driver(decode))",assets['pilot.js'])
            self.assertTrue(assets['pilot.js'].rstrip().endswith(b"await import('./framework/app.mjs')"))
            self.assertNotIn(b'pilotTest',assets['pilot.js'])
            self.assertIn(assets['pilot-window.txt'],assets['pilot.js'])
            self.assertIn(b'pilot-window.txt',assets['pilot.js'])
        self.assertNotIn(b'firebasedataconnect.googleapis.com',first['index.html'])

    def test_scope(self):
        source=render_restore('test_learner',1234)
        self.assertNotIn('test_learner',source)
        self.assertEqual(source.count('allow '),1)
        self.assertIn('allow get:',source)
        self.assertIn('request.auth.uid == uid',source)
        self.assertIn('request.time.toMillis() < 1234',source)
        self.assertEqual(source,render_restore('test_learner',1234,emulated=True).replace('demo-opendataacademy','opendataacademy'))
        for target,expiry in [('user/path',1000),('',1000),('ok',-1),('ok',True)]:
            with self.assertRaises(ValueError):
                render_restore(target,expiry)

    @patch.object(device,'admin')
    def test_simulation(self,admin):
        admin.return_value={'testResults':[{'state':'SUCCESS'}]*35}
        device.simulate(['first','second'],1800000000000)
        cases=admin.call_args.args[1]['testSuite']['testCases']
        self.assertEqual(len(cases),35)
        self.assertEqual([r['request']['auth']['uid'] for r in cases if r['expectation']=='ALLOW'],['first'])
        admin.return_value={'testResults':[{'state':'SUCCESS'}]*34}
        with self.assertRaises(ValueError):
            device.simulate(['first','second'],1800000000000)

    @patch.object(device,'admin')
    @patch.object(device,'current')
    def test_rollback(self,current,admin):
        base=device.ROOT+'/rulesets/baseline'
        current.side_effect=[('other','unrelated'),('temporary','candidate'),(base,device.LOCKED)]
        with self.assertRaises(ValueError):
            device.lock_again(base,'candidate')
        admin.assert_not_called()
        device.lock_again(base,'candidate')
        self.assertEqual(admin.call_args.args[1]['release']['rulesetName'],base)

    @patch.object(device,'verify')
    @patch.object(device,'mapping', return_value='tcp:3000')
    @patch.object(device,'transport', return_value='7')
    def test_port_in_use(self,transport,mapping,verify):
        with self.assertRaisesRegex(ValueError,'USB port in use'):
            device.launch([], android=True)
        verify.assert_not_called()
        mapping.assert_called_once_with('7', 'tcp:19378')

    def test_android_detach_closes_access(self):
        from contextlib import ExitStack
        from unittest.mock import call
        with ExitStack() as stack:
            mocks={name:stack.enter_context(patch.object(device,name)) for name in
                   ('transport','mapping','verify','pair','no_invitations','current','unchanged_marker',
                    'ThreadingHTTPServer','build','simulate','local_domain','publish','lock_again',
                    'usb_forward','spark')}
            stack.enter_context(patch.object(device.signal,'signal'))
            mocks['transport'].return_value='7'
            mocks['mapping'].side_effect=[None,None]
            mocks['pair'].return_value=['first','second']
            mocks['current'].return_value=('closed',device.LOCKED)
            mocks['simulate'].return_value='candidate'
            with self.assertRaises(device.AndroidDisconnected):
                device.launch([], android=True)
            mocks['usb_forward'].assert_called_once_with('7','tcp:19378')
            self.assertTrue(mocks['build'].call_args.kwargs['restore_only'])
            self.assertEqual(mocks['local_domain'].call_args_list,[call(True),call(False)])
            mocks['lock_again'].assert_called_once_with('closed','candidate')
            mocks['usb_forward'].return_value.__exit__.assert_called_once()
            self.assertEqual(mocks['verify'].call_count,2)
            self.assertEqual(mocks['no_invitations'].call_count,2)
            self.assertEqual(mocks['unchanged_marker'].call_args_list,
                             [call('first'),call('second')]*2)
            mocks['spark'].assert_called_once()

    def test_snapshot_contract(self):
        self.assertEqual(validate(sample()),sample())
        for data in ({'email':'user@example.invalid'},{'learnerUid':'test'},{'invite':True},{'edition':'2027'},
                     {'revision':False},{'areas':{}},{'enrolled':'2026-12-02'}):
            rows=sample()
            rows[1].update(data)
            with self.assertRaises(ValueError):
                validate(rows)
        rows=sample()
        rows[0]['areas']['a01']='0004000'
        with self.assertRaises(ValueError):
            validate(rows)

if __name__=='__main__':
    unittest.main(buffer=True)
