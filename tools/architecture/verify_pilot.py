"""Read-only hosted pilot preflight. Never called by CI or the student portal."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import json
import os
import subprocess
import sys

PROJECT = 'opendataacademy'
REGION = 'us-central1'
SERVICE = f'projects/{PROJECT}/locations/{REGION}/services/academy'
HERE = Path(__file__).resolve().parent


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def run_gcloud(*args):
    # Operator workstation only. Never probe a Compute Engine metadata host or
    # change persistent CLI configuration when closing an access window.
    check(not any(k.startswith('CLOUDSDK_API_ENDPOINT_OVERRIDES_') for k in os.environ),'custom endpoints')
    env={**os.environ, 'CLOUDSDK_CORE_CHECK_GCE_METADATA':'false',
         'CLOUDSDK_COMPONENT_MANAGER_DISABLE_UPDATE_CHECK':'1'}
    return subprocess.check_output(['gcloud',*args,'--project='+PROJECT,'--quiet'],
                                   env=env,text=True,stderr=subprocess.DEVNULL,timeout=40)


def cli(*args):
    return json.loads(run_gcloud(*args,'--format=json'))


def access_token():
    return run_gcloud('auth','print-access-token').strip()


def spark():
    data=cli('billing','projects','describe',PROJECT)
    check(data.get('projectId')==PROJECT and data.get('billingEnabled') is False, 'billing')
    print('Spark · billing disabled')


def verify(*, loopback=False):
    check(not any(key.startswith('CLOUDSDK_API_ENDPOINT_OVERRIDES_') for key in os.environ),'custom endpoints')
    spark()
    project=cli('projects','describe',PROJECT)
    check(project['projectId']==PROJECT and project['lifecycleState']=='ACTIVE','project')
    databases=cli('firestore','databases','list')
    check(len(databases)==1,'database count')
    db=databases[0]
    check(db['name']==f'projects/{PROJECT}/databases/(default)' and db['locationId']==REGION
          and db['databaseEdition']=='STANDARD' and db['type']=='FIRESTORE_NATIVE','Firestore')
    check(db.get('pointInTimeRecoveryEnablement')=='POINT_IN_TIME_RECOVERY_DISABLED','PITR')
    token=access_token()

    def get(url, admin=True):
        headers={'Authorization':'Bearer '+token,'x-goog-user-project':PROJECT} if admin else {}
        with urlopen(Request('https://'+url,headers=headers),timeout=20) as response:
            return json.load(response)

    rules='firebaserules.googleapis.com/v1/'
    release=get(rules+'projects/'+PROJECT+'/releases/cloud.firestore')
    name=release['rulesetName']
    check(name.startswith('projects/'+PROJECT+'/rulesets/'),'rules target')
    source=get(rules+name)['source']['files']
    expected=(HERE/'firestore/locked.rules').read_text().strip()
    check(len(source)==1 and source[0]['content'].strip()==expected,'rules differ from locked baseline')
    for route in ['progress','progress/probe-no-account','profiles','profiles/probe-no-account']:
        try:
            get('firestore.googleapis.com/v1/'+db['name']+'/documents/'+route,admin=False)
        except HTTPError as err:
            check(err.code==403 and json.load(err)['error']['status']=='PERMISSION_DENIED','guest check')
        else:
            raise ValueError('public Firestore read')
    print('Firestore · Standard, us-central1, locked rules, guest list and get denied')
    instance=cli('sql','instances','describe','opendataacademy-pg')
    settings=instance['settings']
    check(instance['project']==PROJECT and instance['state']=='RUNNABLE' and instance['region']==REGION
          and instance['databaseVersion']=='POSTGRES_18' and settings['tier']=='db-f1-micro'
          and str(settings['dataDiskSizeGb'])=='10' and not settings.get('storageAutoResize')
          and not settings['ipConfiguration'].get('authorizedNetworks'),'Cloud SQL')
    service='firebasedataconnect.googleapis.com/v1/'+SERVICE
    schema=get(service+'/schemas/main')
    pg=schema['datasources'][0]['postgresql']
    check(not schema.get('reconciling') and not pg.get('ephemeral') and pg['database']=='academy'
          and pg['cloudSql']['instance']==f'projects/{PROJECT}/locations/{REGION}/instances/opendataacademy-pg','SQL target')
    connectors=get(service+'/connectors').get('connectors',[])
    check([c['name'] for c in connectors]==[SERVICE+'/connectors/pilot'],'connectors')
    check(not connectors[0].get('reconciling'),'deploy pending')
    print('SQL Connect · PostgreSQL 18, db-f1-micro, academy/pilot')
    base='identitytoolkit.googleapis.com/admin/v2/projects/'+PROJECT
    config=get(base+'/config')
    expected_domains={PROJECT+'.web.app',PROJECT+'.firebaseapp.com','marquesantero.github.io'}
    if loopback:
        expected_domains.add('127.0.0.1')
    check(set(config['authorizedDomains'])==expected_domains,'domains')
    check(get(base+'/defaultSupportedIdpConfigs/google.com')['enabled'] is True,'Google')
    apps=get('firebase.googleapis.com/v1beta1/projects/'+PROJECT+'/webApps').get('apps',[])
    check(len(apps)==1 and apps[0]['displayName']=='Open Data Academy','app')
    print('Auth · Google enabled, approved domains and Web app')
    spark()


if __name__=='__main__':
    try:
        check(len(sys.argv)==1,'No arguments supported')
        verify()
    except (HTTPError, OSError, ValueError, KeyError, IndexError, subprocess.SubprocessError) as error:
        reason=str(error) if type(error) is ValueError else type(error).__name__
        sys.exit('Preflight incomplete. No changes made. Check '+reason)
