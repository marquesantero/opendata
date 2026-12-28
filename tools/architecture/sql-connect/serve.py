"""Same-origin preview. Only the three test identities and connector requests pass through."""
import json
import mimetypes
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

ROOT = Path(__file__).resolve().parents[3]/'docs'
HOST = '127.0.0.1:19376'
AUTH = '/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp'
STORE = '/v1/projects/demo-opendataacademy/databases/(default)/documents:'
PILOT = '/v1/projects/demo-opendataacademy/locations/us-central1/services/academy/connectors/pilot:'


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
                name=json.loads(params['id_token'][0])['sub']
                if name not in ('first','second','third') or params['providerId']!=['google.com']:
                    return self.send_error(403)
                from urllib.parse import urlencode
                mock=json.dumps({'sub':name,'email':name+'@example.invalid','email_verified':True})
                data={'postBody':urlencode({'providerId':'google.com','id_token':mock}),
                      'requestUri':'http://127.0.0.1','returnSecureToken':True}
                path+='?key=demo-only'
                port=9099
            elif path=='/identitytoolkit.googleapis.com/v1/accounts:lookup':
                data={'idToken':data['idToken']}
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
        except (ValueError,KeyError,TypeError,IndexError):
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
    address=('127.0.0.1',19376)
    with ThreadingHTTPServer(address,Preview,bind_and_activate=listener is None) as http:
        if listener is not None:
            assert listener.getsockname()==address
            http.socket.close()
            http.socket=listener
            print('http://127.0.0.1:19376/navegacao.html#/pt/learning',flush=True)
        http.serve_forever()


if __name__=='__main__':
    preview()
