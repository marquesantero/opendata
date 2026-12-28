"""Same-origin preview. Only allowlisted test identities and operations pass through."""
import json
import mimetypes
import os
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

ROOT = Path(__file__).resolve().parents[3]/'docs'
MULTI = os.environ.get('ODA_AUTH_DEMO') == '1'
PORT = 19379 if MULTI else 19376
HOST = f'127.0.0.1:{PORT}'
ACCOUNT = '/identitytoolkit.googleapis.com/v1/accounts:'
AUTH = ACCOUNT+'signInWithIdp'
EMAILS = ('aluno@example.invalid', 'novo@example.invalid')
PASSWORDS = ('Demo-12345', 'Demo-67890')
STORE = '/v1/projects/demo-opendataacademy/databases/(default)/documents:'
PILOT = '/v1/projects/demo-opendataacademy/locations/us-central1/services/academy/connectors/pilot:'


def demo_email(action, data):
    """Never forward arbitrary email addresses, redirect URLs or account updates."""
    email, password = data.get('email'), data.get('password')
    if action in ('signUp','signInWithPassword') and email in EMAILS and password in PASSWORDS:
        if action == 'signUp' and email != EMAILS[1]:
            raise ValueError()
        return {'email':email,'password':password,'returnSecureToken':True}
    if action == 'sendOobCode':
        if data['requestType'] == 'VERIFY_EMAIL':
            return {'requestType':'VERIFY_EMAIL','idToken':data['idToken']}
        if data['requestType'] == 'PASSWORD_RESET' and email in EMAILS:
            return {'requestType':'PASSWORD_RESET','email':email}
    if action == 'update':
        return {'oobCode':data['oobCode']}
    if action == 'resetPassword' and data.get('newPassword') in PASSWORDS:
        return {'oobCode':data['oobCode'],'newPassword':data['newPassword']}
    raise ValueError()


def mailbox(email, kind):
    if email not in EMAILS or kind not in ('VERIFY_EMAIL','PASSWORD_RESET'):
        raise ValueError()
    conn = HTTPConnection('127.0.0.1',9099,timeout=5)
    try:
        conn.request('GET','/emulator/v1/projects/demo-opendataacademy/oobCodes')
        messages = json.load(conn.getresponse())['oobCodes']
        return next((m['oobCode'] for m in reversed(messages)
                     if m['email']==email and m['requestType']==kind), None)
    finally:
        conn.close()


class Preview(BaseHTTPRequestHandler):
    def send(self, code, mime, data):
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.headers.get('Host')!=HOST:
            return self.send_error(403)
        name=urlsplit(self.path).path.lstrip('/') or 'navegacao.html'
        if name in ('pilot.js','pilot.css'):
            data=Path(name).read_bytes()
        else:
            path=(ROOT/name).resolve()
            if not path.is_relative_to(ROOT) or not path.is_file():
                return self.send_error(404)
            data=path.read_bytes()
        if name=='navegacao.html':
            data=data.replace(b'https://servicodados.ibge.gov.br https://api.worldbank.org;',b';')
            data=data.replace(b'</head>',b'<link rel="stylesheet" href="pilot.css"></head>')
            data=data.replace(b'<script src="portal.js">',b'<script src="pilot.js"></script><script src="portal.js">')
        self.send(200,mimetypes.guess_type(name)[0] or 'application/octet-stream',data)

    def do_POST(self):
        if self.headers.get('Host')!=HOST or self.headers.get('Origin')!='http://'+HOST:
            return self.send_error(403)
        path=urlsplit(self.path).path
        headers={'Content-Type':'application/json'}
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=8192:
                return self.send_error(413)
            raw=self.rfile.read(size)
            refresh=path=='/securetoken.googleapis.com/v1/token'
            if refresh:
                from urllib.parse import urlencode
                form=parse_qs(raw.decode(),strict_parsing=True)
                if form.get('grant_type')!=['refresh_token'] or len(form.get('refresh_token',[]))!=1:
                    return self.send_error(400)
                data=urlencode({'grant_type':'refresh_token','refresh_token':form['refresh_token'][0]})
                headers['Content-Type']='application/x-www-form-urlencoded'
                path+='?key=demo-only'
                port=9099
            else:
                data=json.loads(raw)
            if not refresh and path==AUTH:
                # Never send arbitrary OAuth tokens to the emulator or reflect caller-provided attributes.
                params=parse_qs(data['postBody'])
                provider, = params['providerId']
                allowed = {'google.com':('first','second','third')}
                if MULTI:
                    allowed = {'google.com':('first',),'microsoft.com':('first',),'github.com':('second',)}
                field = 'access_token' if provider=='github.com' else 'id_token'
                name=json.loads(params[field][0])['sub']
                if name not in allowed.get(provider,()):
                    return self.send_error(403)
                from urllib.parse import urlencode
                mock=json.dumps({'sub':name,'email':name+'@example.invalid','email_verified':True})
                data={'postBody':urlencode({'providerId':provider,'id_token':mock}),
                      'requestUri':'http://127.0.0.1','returnSecureToken':True}
                path+='?key=demo-only'
                port=9099
            elif path=='/identitytoolkit.googleapis.com/v1/accounts:lookup':
                data={'idToken':data['idToken']}
                path+='?key=demo-only'
                port=9099
            elif MULTI and path=='/demo-mail':
                code=mailbox(data['email'],data['kind'])
                return self.send(200,'application/json',json.dumps({'code':code}).encode())
            elif MULTI and path.startswith(ACCOUNT):
                data=demo_email(path[len(ACCOUNT):],data)
                path+='?key=demo-only'
                port=9099
            elif path in (STORE+'batchGet',STORE+'commit'):
                token=self.headers.get('Authorization','')
                if not token.startswith('Bearer ') or token=='Bearer owner':
                    return self.send_error(403)
                headers['Authorization']=token
                port=8080
            elif path in (PILOT+'executeQuery',PILOT+'executeMutation'):
                headers['X-Firebase-Auth-Token']=self.headers.get('X-Firebase-Auth-Token','')
                port=13628
            elif not refresh:
                return self.send_error(404)
        except (ValueError,KeyError,TypeError,IndexError,AttributeError):
            return self.send_error(400)
        conn=HTTPConnection('127.0.0.1',port,timeout=10)
        try:
            conn.request('POST',path,data if refresh else json.dumps(data),headers)
            reply=conn.getresponse()
            self.send(reply.status,'application/json',reply.read())
        except OSError:
            self.send_error(503)
        finally:
            conn.close()

    def log_message(self,*_):
        pass


def preview(listener=None):
    address=('127.0.0.1',PORT)
    with ThreadingHTTPServer(address,Preview,bind_and_activate=listener is None) as http:
        if listener is not None:
            assert listener.getsockname()==address
            http.socket.close()
            http.socket=listener
            print(f'http://{HOST}/navegacao.html#/pt/learning',flush=True)
        http.serve_forever()


if __name__=='__main__':
    preview()
