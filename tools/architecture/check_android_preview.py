"""No ADB process, device or external service is needed for these checks."""
from unittest import TestCase, main
from unittest.mock import patch, call
import android_preview as preview


class Device(TestCase):
    def setUp(self):
        fake = patch.object(preview, 'adb')
        self.adb = fake.start()
        self.addCleanup(fake.stop)
        self.mapping = None
        self.adb.side_effect = self.run_adb

    def run_adb(self, *args):
        if args == ('-d', 'get-serialno'):
            return 'test'
        if args == ('devices', '-l'):
            return 'List of devices attached\ntest device usb:1 transport_id:7\nemulator-5554 device transport_id:9'
        self.assertEqual(args[:3], ('-t', '7', 'reverse'))
        if args[3:] == ('--list',):
            return 'UsbFfs tcp:8000 tcp:8001\n' + ('UsbFfs tcp:19376 ' + self.mapping if self.mapping else '')
        if args[3:] == ('--no-rebind', 'tcp:19376', 'tcp:19376'):
            self.assertIsNone(self.mapping)
            self.mapping = 'tcp:19376'
        else:
            self.assertEqual(args[3:], ('--remove', 'tcp:19376'))
            self.mapping = None

    @patch.object(preview, 'verify_preview')
    def test_close_after_interruption(self, _):
        with self.assertRaises(KeyboardInterrupt):
            with preview.link() as target:
                self.assertEqual(target, '7')
                self.assertEqual(self.mapping, 'tcp:19376')
                raise KeyboardInterrupt()
        self.assertIsNone(self.mapping)
        self.assertIn(call('-t','7','reverse','--remove','tcp:19376'), self.adb.call_args_list)

    @patch.object(preview, 'verify_preview')
    def test_other_links_preserved(self, _):
        self.mapping = 'tcp:12345'
        with self.assertRaises(RuntimeError), preview.link():
            self.fail('occupied port')
        self.assertEqual(self.mapping, 'tcp:12345')
        self.mapping = None
        with preview.link():
            self.mapping = 'tcp:12345'
        self.assertEqual(self.mapping, 'tcp:12345')

    @patch.object(preview, 'verify_preview')
    def test_unauthorized(self, _):
        self.adb.side_effect = ['List of devices attached\ntest unauthorized transport_id:7']
        with self.assertRaisesRegex(RuntimeError,'autorize'), preview.link():
            self.fail('unauthorized device')
        self.adb.assert_called_once_with('devices','-l')

    @patch.object(preview, 'verify_preview')
    def test_no_device(self, _):
        self.adb.side_effect = ['List of devices attached']
        with self.assertRaisesRegex(RuntimeError,'não encontrou'), preview.link():
            self.fail('missing device')
        self.adb.assert_called_once_with('devices','-l')

    def test_read_only_port(self):
        port='tcp:19378'
        self.adb.side_effect=['', '', 'UsbFfs tcp:19378 tcp:19378',
                              'UsbFfs tcp:19378 tcp:19378', '', '']
        with preview.usb_forward('7',port):
            pass
        self.assertIn(call('-t','7','reverse','--no-rebind',port,port),self.adb.call_args_list)
        self.assertIn(call('-t','7','reverse','--remove',port),self.adb.call_args_list)
        self.adb.reset_mock()
        with self.assertRaises(RuntimeError), preview.usb_forward('7','tcp:19377'):
            self.fail('unexpected enrollment bridge')
        self.adb.assert_not_called()

    @patch.object(preview, 'HTTPConnection')
    def test_reject_other_preview(self, connection):
        reply = connection.return_value.getresponse.return_value
        reply.status = 200
        reply.read.return_value = b'var projectId = "opendataacademy"'
        with self.assertRaises(RuntimeError), preview.link():
            self.fail('wrong project')
        self.adb.assert_not_called()
        connection.assert_called_once_with('127.0.0.1',19376,timeout=3)


if __name__ == '__main__':
    main()
