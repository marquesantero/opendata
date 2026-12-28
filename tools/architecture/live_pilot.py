"""Private, local Google sign-in. No admin endpoints are exposed to the browser."""
import json
import mimetypes
import os
import signal
import subprocess
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from verify_pilot import access_token, cli, PROJECT, HERE, SERVICE, check, spark, verify

HOST='127.0.0.1'
PORT=19377
DOCS=HERE.parents[1]/'docs'
APP=HERE/'sql-connect'
AUTH='identitytoolkit.googleapis.com/admin/v2/projects/'+PROJECT+'/config'
BASE={PROJECT+'.web.app',PROJECT+'.firebaseapp.com','marquesantero.github.io'}
WEB='firebase.googleapis.com/v1beta1/projects/'+PROJECT
SERVICE_URL='firebasedataconnect.googleapis.com/v1/'+SERVICE
TOKEN=None


def admin(path,body=None,method=None):
    global TOKEN
    check(not any(k.startswith('CLOUDSDK_API_ENDPOINT_OVERRIDES_') for k in os.environ),'custom endpoints')
    if not TOKEN:
        TOKEN=access_token()
    request=Request('https://'+path,headers={'Authorization':'Bearer '+TOKEN,'x-goog-user-project':PROJECT,
                    'Content-Type':'application/json'},method=method,
                    data=json.dumps(body).encode() if body is not None else None)
    with urlopen(request,timeout=20) as reply:
        return json.load(reply)


def local_domain(enable):
    global TOKEN
    TOKEN=None
    if enable:
        spark()
    config=admin(AUTH)
    number=str(cli('projects','describe',PROJECT)['projectNumber'])
    check(config['name']=='projects/'+number+'/config','Auth project')
    current=config['authorizedDomains']
    if not enable and HOST not in current:
        return
    if enable:
        check(set(current)==BASE,'unexpected domains')
    wanted=current+[HOST] if enable else [d for d in current if d!=HOST]
    admin(AUTH+'?updateMask=authorizedDomains',{'authorizedDomains':wanted},'PATCH')
    check(set(admin(AUTH)['authorizedDomains'])==set(wanted),'domain verification')
    print('Auth · loopback '+('on' if enable else 'off'),flush=True)
    spark()


def build(expected=None,*,restore_only=False,collision=None,interrupt=False):
    check(not interrupt or (restore_only and expected and collision is None),'invalid interruption rehearsal')
    apps=admin(WEB+'/webApps')['apps']
    check(len(apps)==1 and apps[0]['name'].startswith('projects/'+PROJECT+'/webApps/'),'web app')
    data=admin(WEB+'/webApps/'+apps[0]['appId']+'/config')
    check(data['projectId']==PROJECT and data['authDomain']==PROJECT+'.firebaseapp.com'
          and data['appId']==apps[0]['appId'],'web project')
    public={key:data[key] for key in ('appId','projectId','authDomain','apiKey')}
    marker=os.urandom(16).hex()
    options={'windowMarker':marker,'localPilot':True,'progressEnabled':True,'expected':expected,'restoreOnly':restore_only}
    if interrupt:
        # A new, anonymous marker for each read-only window. Never put a UID in sessionStorage.
        options['interruption']=os.urandom(16).hex()
    source="import {mountGoogle} from './google.mjs'; const options="+json.dumps(options)+";"
    if collision is not None:
        check(expected and not restore_only and collision in ('pause','discard'),'invalid collision rehearsal')
        source+="import {rehearsal} from './collision.mjs'; options.rehearsal=rehearsal("+json.dumps(collision)+");"
    source+="mountGoogle("+json.dumps(public)+",options)"
    bundle=subprocess.check_output([HERE.parent/'sql-web/node_modules/.bin/esbuild','--bundle','--minify',
                            '--platform=browser'],cwd=APP,input=source.encode(),timeout=30)
    page=(DOCS/'navegacao.html').read_text()
    for before,after in [
        ("script-src 'self'", "frame-src https://opendataacademy.firebaseapp.com; script-src 'self' https://apis.google.com"),
        ('https://servicodados.ibge.gov.br https://api.worldbank.org;',
         'https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firebasedataconnect.googleapis.com https://firestore.googleapis.com;'),
        ('</head>','<link rel="stylesheet" href="pilot.css"></head>'),
        ('<script src="portal.js">','<script src="pilot.js"></script><script src="portal.js">')]:
        check(page.count(before)==1,'HTML changed')
        page=page.replace(before,after)
    if restore_only:
        page=page.replace(' https://firebasedataconnect.googleapis.com','')
    return {'pilot-window.txt':marker.encode(),'navegacao.html':page.encode(),'pilot.js':bundle,'pilot.css':(APP/'panel.css').read_bytes()}


class PrivatePage(BaseHTTPRequestHandler):
    def log_message(self,*_):
        pass

    def do_GET(self):
        if self.headers.get('Host')!=f'{HOST}:{self.server.server_port}':
            return self.send_error(403)
        name=urlsplit(self.path).path.lstrip('/')
        data=self.server.assets.get(name)
        if data is None:
            path=(DOCS/name).resolve()
            if not path.is_relative_to(DOCS) or not path.is_file() or path.suffix not in {
                '.css','.js','.mjs','.json','.svg','.png','.ico','.webp','.woff2','.woff','.wasm'}:
                return self.send_error(404)
            data=path.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type',mimetypes.guess_type(name)[0] or 'application/octet-stream')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Frame-Options','DENY')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.end_headers()
        self.wfile.write(data)


def start():
    verify()
    with ThreadingHTTPServer((HOST,PORT),PrivatePage) as server:
        server.assets=build()
        server.timeout=1
        def stop(*_):
            raise KeyboardInterrupt
        signal.signal(signal.SIGTERM,stop)
        try:
            local_domain(True)
            print(f'http://{HOST}:{PORT}/navegacao.html#/pt/learning · 45 min',flush=True)
            deadline=time.monotonic()+2700
            while time.monotonic()<deadline:
                server.handle_request()
        except KeyboardInterrupt:
            pass
        finally:
            local_domain(False)


if __name__=='__main__':
    try:
        if sys.argv[1:]==['start']:
            start()
        elif sys.argv[1:]==['close']:
            local_domain(False)
        else:
            sys.exit('Use start or close')
    except (ValueError,KeyError,OSError,subprocess.SubprocessError) as e:
        reason=str(e) if type(e)==ValueError else type(e).__name__
        if isinstance(e,HTTPError):
            reason+=' '+str(e.code)
        sys.exit('Pilot stopped. Check '+reason+' and verify loopback removal.')
