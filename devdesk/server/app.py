"""Account-backed persistence for the DevDesk simulated workspace.

The frontend/demo assistant never calls an AI provider or executes project code.
"""
from datetime import datetime, timedelta
from functools import wraps
from html import escape
import json
import os
from pathlib import Path
import re
import secrets
import sqlite3
import time

if __name__ == '__main__':
    print('Starting DevDesk. Loading the account app...', flush=True)

from flask import Flask, abort, flash, g, jsonify, redirect, render_template, request, session, url_for, send_from_directory
from flask_wtf.csrf import CSRFProtect, CSRFError, generate_csrf
from werkzeug.security import generate_password_hash, check_password_hash

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'devdesk'
SCHEMA = '''
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL COLLATE NOCASE,
 name TEXT NOT NULL, password_hash TEXT NOT NULL,
 session_version INTEGER NOT NULL DEFAULT 1, records_version INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS investigations (
 owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 id TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(owner_id,id)
);
CREATE TABLE IF NOT EXISTS attempts (scope TEXT NOT NULL, at REAL NOT NULL);
CREATE INDEX IF NOT EXISTS attempts_scope_time ON attempts(scope,at);
'''
RECORD_KEYS = {'id','title','scenario','simulated','answer','note','savedAt'}


def valid_record(record):
    if not isinstance(record, dict) or set(record) not in (RECORD_KEYS, RECORD_KEYS | {'workspace'}):
        return False
    if not isinstance(record['id'], str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', record['id']):
        return False
    if not isinstance(record['title'], str) or not 1 <= len(record['title'].strip()) <= 100:
        return False
    if record['scenario'] not in ('route','schema') or type(record['simulated']) is not bool:
        return False
    for key, limit in [('note',2000),('answer',12000),('savedAt',50)]:
        if not isinstance(record[key], str) or len(record[key]) > limit:
            return False
    if 'workspace' in record and not valid_workspace(record['workspace']):
        return False
    try:
        timestamp = datetime.fromisoformat(record['savedAt'].replace('Z','+00:00'))
        if timestamp.tzinfo is None:
            return False
    except ValueError:
        return False
    return True


def valid_workspace(state):
    keys = {'frontendBackend','backendDatabase','frontendDatabase','backendRunning','title','tasks','events','messages'}
    if not isinstance(state,dict) or set(state) != keys:
        return False
    if any(type(state[key]) is not bool for key in ('frontendBackend','backendDatabase','frontendDatabase','backendRunning')):
        return False
    if not isinstance(state['title'],str) or not 1 <= len(state['title'].strip()) or len(state['title']) > 60:
        return False
    for key, count, length in [('tasks',10,100),('events',24,300)]:
        values = state[key]
        if not isinstance(values,list) or len(values) > count or any(not isinstance(v,str) or len(v)>length or (key=='tasks' and not v.strip()) for v in values):
            return False
    messages = state['messages']
    return isinstance(messages,list) and len(messages)<=20 and all(
        isinstance(m,dict) and set(m)=={'role','text'} and m['role'] in ('user','assistant')
        and isinstance(m['text'],str) and len(m['text'])<=1300 for m in messages)


def create_app(config=None):
    app = Flask(__name__)
    config = config or {}
    data_dir = Path(config.get('DATA_DIR', os.getenv('DEVDESK_DATA_DIR', Path.home() / '.devdesk-data')))
    data_dir.mkdir(parents=True, exist_ok=True)
    production = os.getenv('APP_ENV') == 'production'
    secret = config.get('SECRET_KEY') or os.getenv('SECRET_KEY')
    if not secret:
        if production:
            raise RuntimeError('Set a stable SECRET_KEY before production deployment.')
        key_file = data_dir / 'session.key'
        try:
            with key_file.open('x') as handle:
                os.chmod(key_file,0o600)
                handle.write(secrets.token_hex(32))
        except FileExistsError:
            pass
        secret = key_file.read_text()
    if production and len(secret) < 32:
        raise RuntimeError('Production SECRET_KEY must contain at least 32 characters.')
    app.config.update(SECRET_KEY=secret, DATABASE=str(data_dir/'devdesk.sqlite3'),
                      MAX_CONTENT_LENGTH=4_000_000, SESSION_COOKIE_HTTPONLY=True,
                      SESSION_COOKIE_SAMESITE='Lax', SESSION_COOKIE_SECURE=production,
                      PERMANENT_SESSION_LIFETIME=timedelta(hours=8))
    app.config.update(config)
    app.jinja_env.autoescape = True
    CSRFProtect(app)

    def db():
        if 'db' not in g:
            g.db = sqlite3.connect(app.config['DATABASE'], timeout=15)
            g.db.row_factory = sqlite3.Row
            g.db.execute('PRAGMA foreign_keys=ON')
            g.db.execute('PRAGMA busy_timeout=15000')
        return g.db

    @app.teardown_appcontext
    def close_db(error=None):
        connection = g.pop('db', None)
        if connection:
            connection.close()

    with app.app_context():
        db().executescript(SCHEMA)
        db().execute('PRAGMA journal_mode=WAL')
        db().commit()
    dummy_hash = generate_password_hash(secrets.token_hex(24))

    @app.before_request
    def load_identity():
        g.user = None
        if session.get('user_id'):
            user = db().execute('SELECT * FROM users WHERE id=?',(session['user_id'],)).fetchone()
            if user and user['session_version'] == session.get('session_version'):
                g.user = user
            else:
                session.clear()

    @app.after_request
    def response_headers(response):
        response.headers['Cache-Control'] = 'no-store'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['Referrer-Policy'] = 'same-origin'
        response.headers['Content-Security-Policy'] = "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'"
        return response

    def require_login(view):
        @wraps(view)
        def wrapped(*args,**kwargs):
            if not g.user:
                if request.path.startswith('/api/'):
                    return jsonify(error='Your session has ended. Sign in again.', login='/login'),401
                return redirect(url_for('login'))
            return view(*args,**kwargs)
        return wrapped

    def rate_limited(scope, maximum):
        now = time.time()
        connection = db()
        connection.execute('BEGIN IMMEDIATE')
        connection.execute('DELETE FROM attempts WHERE at<?',(now-900,))
        count = connection.execute('SELECT count(*) FROM attempts WHERE scope=?',(scope,)).fetchone()[0]
        if count >= maximum:
            connection.commit()
            return True
        connection.execute('INSERT INTO attempts VALUES (?,?)',(scope,now))
        connection.commit()
        return False

    @app.get('/')
    def home():
        return redirect(url_for('workspace')) if g.user else render_template('home.jinja')

    @app.route('/register',methods=['GET','POST'])
    def register():
        if request.method=='POST':
            if rate_limited('register:'+(request.remote_addr or ''),20):
                flash('Too many account attempts. Try again in 15 minutes.','error')
                return render_template('auth.jinja',register=True),429
            name=request.form.get('name','').strip();email=request.form.get('email','').strip().lower()
            password=request.form.get('password','')
            if not 1<=len(name)<=80 or len(email)>254 or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',email) or not 12<=len(password)<=128:
                flash('Use a display name, a valid email, and a password between 12 and 128 characters.','error')
                return render_template('auth.jinja',register=True),400
            if password!=request.form.get('confirm_password'):
                flash('The passwords do not match.','error')
                return render_template('auth.jinja',register=True),400
            try:
                db().execute('INSERT INTO users(email,name,password_hash) VALUES (?,?,?)',(email,name,generate_password_hash(password)))
                db().commit()
            except sqlite3.IntegrityError:
                db().rollback();flash('That email is already registered. Try signing in.','error')
                return render_template('auth.jinja',register=True),400
            flash('Account created. Sign in to start your workspace.','success')
            return redirect(url_for('login'))
        return render_template('auth.jinja',register=True)

    @app.route('/login',methods=['GET','POST'])
    def login():
        if request.method=='POST':
            if rate_limited('login:'+(request.remote_addr or ''),30):
                flash('Too many sign-in attempts. Try again in 15 minutes.','error')
                return render_template('auth.jinja',register=False),429
            email=request.form.get('email','').strip().lower()[:254]
            password=request.form.get('password','')
            user=db().execute('SELECT * FROM users WHERE email=?',(email,)).fetchone()
            valid=check_password_hash(user['password_hash'] if user else dummy_hash,password[:128])
            if not user or not valid or len(password)>128:
                flash('Email or password is incorrect.','error')
                return render_template('auth.jinja',register=False),400
            session.clear();session.permanent=True
            session.update(user_id=user['id'],session_version=user['session_version'])
            return redirect(url_for('workspace'))
        return render_template('auth.jinja',register=False)

    @app.post('/logout')
    @require_login
    def logout():
        session.clear();flash('You have been signed out. Your investigations remain in your account.','success')
        return redirect(url_for('home'))

    @app.route('/account',methods=['GET','POST'])
    @require_login
    def account():
        if request.method=='POST':
            current=request.form.get('current_password','')
            if len(current)>128 or not check_password_hash(g.user['password_hash'],current):
                flash('Current password is incorrect. No changes were made.','error')
                return render_template('account.jinja'),400
            name=request.form.get('name','').strip();password=request.form.get('new_password','')
            if not 1<=len(name)<=80 or (password and (not 12<=len(password)<=128 or password!=request.form.get('confirm_password'))):
                flash('Check your display name and matching new password (12–128 characters).','error')
                return render_template('account.jinja'),400
            if password:
                db().execute('UPDATE users SET name=?,password_hash=?,session_version=session_version+1 WHERE id=?',(name,generate_password_hash(password),g.user['id']))
                session['session_version']=g.user['session_version']+1
            else:
                db().execute('UPDATE users SET name=? WHERE id=?',(name,g.user['id']))
            db().commit();flash('Account updated. A password change signs out your other sessions.','success')
            return redirect(url_for('account'))
        return render_template('account.jinja')

    @app.get('/devdesk/')
    @app.get('/devdesk/index.html')
    @require_login
    def workspace():
        token=escape(generate_csrf(),quote=True)
        name=escape(g.user['name'])
        account=f'<span class="account-name">{name}</span><a href="/account">Account settings</a><form method="post" action="/logout" class="inline-form"><input type="hidden" name="csrf_token" value="{token}"><button class="secondary" type="submit">Sign out</button></form>'
        html=(ASSETS/'index.html').read_text().replace('<body>','<body data-storage="account">',1)
        html=html.replace('</head>',f'<meta name="csrf-token" content="{token}"></head>',1)
        html=html.replace('<div class="top-links">','<div class="top-links">'+account,1)
        return html

    @app.get('/devdesk/<asset>')
    def assets(asset):
        if asset not in {'app.js','demo.js','style.css','checks.txt','handoff.html','project.html'}:
            abort(404)
        return send_from_directory(ASSETS,asset)

    @app.get('/index.html')
    def portfolio():
        return redirect('https://joshmathai.github.io/The-Career-Engineered-Portfolio/index.html#devdesk')

    @app.get('/research/')
    def career_research():
        return redirect('https://joshmathai.github.io/The-Career-Engineered-Portfolio/research/')

    @app.get('/programming-research/')
    def plan():
        return redirect('https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/')

    @app.get('/api/devdesk/session')
    @require_login
    def account_session():
        return jsonify(name=g.user['name'],version=g.user['records_version'],csrf=generate_csrf())

    @app.get('/api/devdesk/records')
    @require_login
    def get_records():
        connection=db()
        connection.execute('BEGIN')
        version=connection.execute('SELECT records_version FROM users WHERE id=?',(g.user['id'],)).fetchone()[0]
        rows=connection.execute('SELECT payload FROM investigations WHERE owner_id=? ORDER BY rowid DESC',(g.user['id'],)).fetchall()
        connection.commit()
        records=[json.loads(row['payload']) for row in rows]
        records.sort(key=lambda record:record['savedAt'],reverse=True)
        return jsonify(records=records,version=version)

    @app.put('/api/devdesk/records')
    @require_login
    def put_records():
        body=request.get_json(silent=True)
        if not isinstance(body,dict) or set(body)!={'records','version'} or type(body['version']) is not int or not isinstance(body['records'],list):
            return jsonify(error='Invalid save request.'),400
        records=body['records']
        if len(records)>200 or not all(valid_record(record) for record in records) or len({record['id'] for record in records})!=len(records):
            return jsonify(error='Use at most 200 valid investigations with unique IDs. Export older notes to keep a copy.'),400
        connection=db();connection.execute('BEGIN IMMEDIATE')
        version=connection.execute('SELECT records_version FROM users WHERE id=?',(g.user['id'],)).fetchone()[0]
        if version!=body['version']:
            connection.rollback()
            return jsonify(error='Your account changed in another tab. Reload before saving so newer notes are not overwritten.'),409
        connection.execute('DELETE FROM investigations WHERE owner_id=?',(g.user['id'],))
        connection.executemany('INSERT INTO investigations(owner_id,id,payload) VALUES (?,?,?)',[(g.user['id'],record['id'],json.dumps(record)) for record in records])
        connection.execute('UPDATE users SET records_version=records_version+1 WHERE id=?',(g.user['id'],))
        connection.commit()
        return jsonify(version=version+1)

    @app.get('/health')
    def health():
        db().execute('SELECT 1').fetchone()
        return jsonify(status='ok')

    @app.errorhandler(CSRFError)
    def csrf_error(error):
        if request.path.startswith('/api/'):
            return jsonify(error='This session form token expired. Reload the page and try again.'),400
        return render_template('error.jinja',message='This form expired or could not be verified. Reload and try again.'),400

    @app.errorhandler(404)
    def missing(error):
        return render_template('error.jinja',message='That page is unavailable.'),404

    @app.errorhandler(413)
    def large(error):
        return jsonify(error='This request is too large.'),413

    return app


if __name__=='__main__':
    create_app().run(host='127.0.0.1',port=int(os.getenv('PORT','5057')),debug=False)
