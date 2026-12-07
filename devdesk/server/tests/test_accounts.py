import copy
import re
import sqlite3
import sys
from pathlib import Path

import pytest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from app import create_app

PASSWORD='Classroom-test-2026!'
NEW_PASSWORD='Updated-test-password-2026!'


@pytest.fixture
def app(tmp_path):
    return create_app({'TESTING':True,'SECRET_KEY':'unit-test-secret-not-for-deployment','DATA_DIR':tmp_path})


def form_token(client,path):
    page=client.get(path)
    match=re.search(r'name="csrf_token" value="([^"]+)"',page.get_data(as_text=True))
    assert match, page.get_data(as_text=True)
    return match.group(1)


def register(client,email='one@example.com',name='Reviewer One'):
    return client.post('/register',data={'csrf_token':form_token(client,'/register'),'name':name,'email':email,'password':PASSWORD,'confirm_password':PASSWORD})


def login(client,email='one@example.com',password=PASSWORD):
    return client.post('/login',data={'csrf_token':form_token(client,'/login'),'email':email,'password':password})


def csrf(client):
    response=client.get('/api/devdesk/session')
    assert response.status_code==200
    return {'X-CSRFToken':response.json['csrf']}


def save(client,records,version=0):
    return client.put('/api/devdesk/records',json={'records':records,'version':version},headers=csrf(client))


def record(title='Saved investigation'):
    return {'id':'case-01','title':title,'scenario':'route','simulated':True,'answer':'Sample endpoint mismatch explanation.','note':'I compared /api/tasks with /api/todos.','savedAt':'2026-12-06T20:00:00.000Z'}


def test_register_sign_in_save_sign_out_sign_in_same_record(app):
    client=app.test_client()
    assert register(client).status_code==302
    assert login(client).status_code==302
    assert save(client,[record()]).status_code==200
    assert client.post('/logout',data={'csrf_token':client.get('/api/devdesk/session').json['csrf']}).status_code==302
    assert client.get('/api/devdesk/records').status_code==401
    assert login(client).status_code==302
    assert client.get('/api/devdesk/records').json['records']==[record()]


def test_private_history_and_guessed_id_cannot_change_another_owner(app):
    one=app.test_client();two=app.test_client()
    register(one);login(one);save(one,[record()])
    register(two,'two@example.com','Reviewer Two');login(two,'two@example.com')
    assert two.get('/api/devdesk/records').json['records']==[]
    second=record('Own record with a matching ID')
    assert save(two,[second]).status_code==200
    assert one.get('/api/devdesk/records').json['records']==[record()]
    assert two.get('/api/devdesk/records').json['records']==[second]
    tampered=copy.deepcopy(second);tampered['owner_id']=1
    assert save(two,[tampered],1).status_code==400


def test_saved_history_survives_application_restart(app,tmp_path):
    client=app.test_client();register(client);login(client);save(client,[record()])
    restarted=create_app({'TESTING':True,'SECRET_KEY':'unit-test-secret-not-for-deployment','DATA_DIR':tmp_path})
    other=restarted.test_client();assert login(other).status_code==302
    assert other.get('/api/devdesk/records').json['records']==[record()]


def test_update_delete_restore_and_stale_save_conflict(app):
    client=app.test_client();register(client);login(client)
    assert save(client,[record()]).json['version']==1
    edited=record();edited['note']='Updated note'
    assert save(client,[edited],1).json['version']==2
    stale=save(client,[],1)
    assert stale.status_code==409
    assert client.get('/api/devdesk/records').json['records']==[edited]
    assert save(client,[],2).json['version']==3
    assert client.get('/api/devdesk/records').json['records']==[]
    assert save(client,[edited],3).json['version']==4


def test_signed_out_private_page_redirect_and_api_denial(app):
    client=app.test_client()
    assert client.get('/devdesk/').status_code==302
    assert client.get('/api/devdesk/records').status_code==401
    assert client.get('/account').status_code==302
    assert client.get('/logout').status_code==405


def test_csrf_required_for_registration_account_save_and_signout(app):
    client=app.test_client()
    assert client.post('/register',data={}).status_code==400
    register(client);login(client)
    assert client.put('/api/devdesk/records',json={'records':[record()],'version':0}).status_code==400
    assert client.post('/account',data={'name':'Changed','current_password':PASSWORD}).status_code==400
    assert client.post('/logout').status_code==400
    assert client.get('/api/devdesk/records').json['records']==[]


def test_account_update_requires_current_password_and_preserves_notes(app):
    client=app.test_client();register(client);login(client);save(client,[record()])
    bad=client.post('/account',data={'csrf_token':form_token(client,'/account'),'name':'New name','current_password':'wrong-password'})
    assert bad.status_code==400
    assert client.get('/api/devdesk/session').json['name']=='Reviewer One'
    good=client.post('/account',data={'csrf_token':form_token(client,'/account'),'name':'New name','current_password':PASSWORD})
    assert good.status_code==302
    assert client.get('/api/devdesk/session').json['name']=='New name'
    assert client.get('/api/devdesk/records').json['records']==[record()]


def test_password_change_invalidates_other_sessions(app):
    one=app.test_client();two=app.test_client()
    register(one);login(one);login(two)
    response=one.post('/account',data={'csrf_token':form_token(one,'/account'),'name':'Reviewer One','current_password':PASSWORD,'new_password':NEW_PASSWORD,'confirm_password':NEW_PASSWORD})
    assert response.status_code==302
    assert one.get('/api/devdesk/session').status_code==200
    assert two.get('/api/devdesk/session').status_code==401
    assert login(two,password=PASSWORD).status_code==400
    assert login(two,password=NEW_PASSWORD).status_code==302


def test_invalid_records_are_rejected_without_losing_history(app):
    client=app.test_client();register(client);login(client);save(client,[record()])
    for mutate in [lambda r:r.update(title=''),lambda r:r.update(simulated='yes'),lambda r:r.update(savedAt='invalid'),lambda r:r.update(note='x'*2001),lambda r:r.update(scenario='unknown')]:
        invalid=record();mutate(invalid)
        assert save(client,[invalid],1).status_code==400
    assert save(client,[record(),record()],1).status_code==400
    assert client.get('/api/devdesk/records').json['records']==[record()]


def test_password_hashing_html_escape_and_cookie_headers(app):
    client=app.test_client();register(client,name='<script>bad()</script>');response=login(client)
    connection=sqlite3.connect(app.config['DATABASE'])
    stored=connection.execute('SELECT password_hash FROM users').fetchone()[0];connection.close()
    assert stored!=PASSWORD and stored.startswith('scrypt:')
    html=client.get('/account').get_data(as_text=True)
    assert '<script>bad()</script>' not in html and '&lt;script&gt;' in html
    cookie=response.headers.get('Set-Cookie','')
    assert 'HttpOnly' in cookie and 'SameSite=Lax' in cookie
    assert client.get('/devdesk/').headers['Cache-Control']=='no-store'


def test_account_app_serves_only_whitelisted_assets(app):
    client=app.test_client();register(client);login(client)
    page=client.get('/devdesk/').get_data(as_text=True)
    assert 'data-storage="account"' in page and 'name="csrf-token"' in page
    assert client.get('/devdesk/app.js').status_code==200
    assert client.get('/devdesk/handoff.html').status_code==200
    assert client.get('/research/').status_code==302
    assert client.get('/devdesk/app.py').status_code==404
    assert client.get('/devdesk/.env').status_code==404
    assert client.get('/health').json=={'status':'ok'}


def test_registration_validation_and_duplicate_email(app):
    client=app.test_client();assert register(client).status_code==302
    assert register(client,'ONE@example.com').status_code==400
    response=client.post('/register',data={'csrf_token':form_token(client,'/register'),'name':'Short','email':'valid@example.com','password':'short','confirm_password':'short'})
    assert response.status_code==400


def workspace():
    return {'frontendBackend':True,'backendDatabase':True,'frontendDatabase':False,
            'backendRunning':True,'title':'My protected app','tasks':['Class demo'],
            'events':['SIM FIREWALL frontend → database DENY'],
            'messages':[{'role':'user','text':'Protect the database'},
                        {'role':'assistant','text':'Direct frontend → database is blocked.'}]}


def test_workspace_snapshot_is_private_and_survives_restart(app,tmp_path):
    one=app.test_client();two=app.test_client()
    register(one);login(one)
    item=record('Protected VM demo');item['workspace']=workspace()
    assert save(one,[item]).status_code==200
    register(two,'two@example.com','Reviewer Two');login(two,'two@example.com')
    assert two.get('/api/devdesk/records').json['records']==[]
    one.post('/logout',data={'csrf_token':one.get('/api/devdesk/session').json['csrf']})
    restarted=create_app({'TESTING':True,'SECRET_KEY':'unit-test-secret-not-for-deployment','DATA_DIR':tmp_path})
    returning=restarted.test_client();login(returning)
    assert returning.get('/api/devdesk/records').json['records']==[item]
    assert returning.get('/devdesk/demo.js').status_code==200


def test_invalid_workspace_rejected_without_replacing_saved_snapshot(app):
    client=app.test_client();register(client);login(client)
    item=record();item['workspace']=workspace();assert save(client,[item]).status_code==200
    for invalid in [None,{},dict(workspace(),backendRunning='true'),
                    dict(workspace(),title=''),dict(workspace(),tasks=['x'*101]),
                    dict(workspace(),events=['x']*25),
                    dict(workspace(),messages=[{'role':'system','text':'bad'}])]:
        changed=copy.deepcopy(item);changed['workspace']=invalid
        assert save(client,[changed],1).status_code==400
    assert client.get('/api/devdesk/records').json['records']==[item]
