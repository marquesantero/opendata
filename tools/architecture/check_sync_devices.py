"""No cloud, credentials or connected device required."""
from contextlib import ExitStack
from copy import deepcopy
from unittest import TestCase, main
from unittest.mock import patch
import sync_devices as sync
from pilot_rules import render_pair
from snapshot import sample


class SyncDevices(TestCase):
    def test_no_delete_for_either_owner(self):
        source = render_pair(['one', 'two'], 10000, sync_only=True)
        self.assertNotIn('delete', source)
        self.assertEqual(source.count('allow get: if owner(uid);'), 2)
        self.assertEqual(source.count('allow create'), 2)
        self.assertIn('request.time.toMillis() < expires()', source)

    def test_preserve_both_enrollments_and_stages(self):
        rows = sample()
        updated = deepcopy(rows)
        updated[0]['revision'] += 1
        updated[0]['areas']['a01'] = '3333333'
        sync.compare(rows, updated)
        for key, value in [('enrolled', 'different'), ('revision', 0), ('areas', {'a01':'0000000'})]:
            copy = deepcopy(updated)
            copy[0][key] = value
            with self.assertRaises((ValueError, KeyError)):
                sync.compare(updated, copy)

    def test_cleanup(self):
        for failure in ('check_active', 'serve', 'close', None):
            with self.subTest(failure=failure), ExitStack() as stack:
                stack.enter_context(patch('builtins.print'))
                mocks = {k:stack.enter_context(patch.object(sync, k)) for k in
                         ('verify','transport','mapping','pair','capture','ThreadingHTTPServer',
                          'build','local_domain','invite','check_active','usb_forward','serve',
                          'close','no_invitations')}
                stack.enter_context(patch.object(sync.signal, 'signal'))
                mocks['mapping'].return_value = None
                mocks['pair'].return_value = ['one','two']
                mocks['capture'].return_value = (sample(), [])
                mocks['check_active'].return_value = 1800000000
                if failure:
                    mocks[failure].side_effect = RuntimeError('simulated')
                    with self.assertRaises(RuntimeError):
                        sync.run(['a','b'])
                else:
                    sync.run(['a','b'], collision=True)
                    calls = mocks['build'].call_args_list
                    self.assertEqual([c.kwargs['collision'] for c in calls], ['discard','pause'])
                    self.assertEqual(calls[0].args, calls[1].args)
                    self.assertEqual(len(calls[0].args[0]), 64)
                mocks['close'].assert_called_once_with(['one','two'])
                mocks['local_domain'].assert_called_with(False)
                mocks['no_invitations'].assert_called_once()
                self.assertEqual(mocks['verify'].call_count, 2)
                mocks['invite'].assert_called_once_with(['one','two'],sync_only=True)
                mocks['check_active'].assert_called_once_with(['one','two'],sync_only=True)

    def test_lost_usb_ends_service_before_next_request(self):
        with patch.object(sync, 'DefaultSelector') as selector, \
             patch.object(sync, 'mapping', return_value=None):
            with self.assertRaisesRegex(ValueError, 'USB interrupted'):
                sync.serve('device', [], sync.time.time()+30, lambda: False)
            selector.return_value.__enter__.return_value.select.assert_not_called()

    def test_expired_service_does_not_poll_device(self):
        with patch.object(sync, 'mapping') as mapping:
            sync.serve('device', [], sync.time.time()-1, lambda: False)
            mapping.assert_not_called()


if __name__ == '__main__':
    main()
