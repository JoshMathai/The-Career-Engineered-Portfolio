'use strict';
const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'devdesk-investigations-v1';
const scenarios = {
  route: {
    title: 'Task list will not load', frontend: "fetch('/api/tasks')\n  .then(res => res.json())\n  .then(renderTasks);", frontendFixed: "fetch('/api/todos')\n  .then(res => res.json())\n  .then(renderTasks);",
    backend: "@app.get('/api/todos')\ndef list_todos():\n    return jsonify(todos)", backendFixed: "@app.get('/api/todos')\ndef list_todos():\n    return jsonify(todos)", description: 'The sample API exposes a list of tasks at /api/todos.', headers: ['id', 'title', 'done'], rows: [[1, 'Build project dashboard', 'false'], [2, 'Review the first draft', 'false']], table: 'todos · 2 sample rows', error: 'Could not load tasks. Request returned 404.', success: '2 sample tasks loaded.', logs: '09:41:02 INFO  UI requested task list\n09:41:02 GET   /api/tasks  404\n09:41:02 ERROR No route for /api/tasks', fixedLogs: '09:42:00 DEMO  Proposed endpoint change simulated\n09:42:00 GET   /api/todos  200\n09:42:00 INFO  2 sample tasks displayed',
    explanation: 'The browser requests /api/tasks, but the server provides /api/todos. The different names cause the 404 error. Use /api/todos in the browser request.', fix: 'Change the frontend request to /api/todos so it matches the existing backend route. Keep one endpoint name consistent across the UI and API.', check: 'In a real app, request the agreed endpoint, expect HTTP 200, and confirm the two task titles appear. Also check the empty-list and failed-request states. Here you can simulate only the successful sample state.', diff: "- fetch('/api/tasks')\n+ fetch('/api/todos')"
  },
  schema: {
    title: 'Profile page returns an error', frontend: "fetch('/api/profile')\n  .then(res => res.json())\n  .then(showProfile);", frontendFixed: "fetch('/api/profile')\n  .then(res => res.json())\n  .then(showProfile);", backend: "@app.get('/api/profile')\ndef profile():\n    return query('SELECT display_name FROM users')", backendFixed: "@app.get('/api/profile')\ndef profile():\n    return query('SELECT full_name AS display_name FROM users')", description: 'The profile query requests a field that must match the sample schema.', headers: ['id', 'full_name'], rows: [[1, 'Sample Developer']], table: 'users · 1 sample row', error: 'Profile could not load. Request returned 500.', success: 'Welcome, Sample Developer.', logs: '09:41:10 GET   /api/profile  500\n09:41:10 ERROR no such column: display_name\n09:41:10 INFO  Available field: users.full_name', fixedLogs: '09:42:00 DEMO  Query alias change simulated\n09:42:00 GET   /api/profile  200\n09:42:00 INFO  display_name: Sample Developer',
    explanation: 'The query asks for display_name, but the sample table has full_name. Use full_name AS display_name so the query matches the table and keeps the field name the screen expects.', fix: 'Select full_name AS display_name in this sample query. The alias preserves the display_name field expected by the UI while using the existing database column. A real change would also need query and response-contract tests.', check: 'In a real app, run the query against a test database, verify the response contains display_name, and check the profile UI. This demo only simulates that result; it does not execute SQL.', diff: '- SELECT display_name FROM users\n+ SELECT full_name AS display_name FROM users'
  }
};
let scenario = 'route';
let simulated = false;
let lastAnswer = '';
let currentRecordId = null;
let dirty = false;
let records = [];
let storageAvailable = true;
const accountMode = document.body.dataset.storage === 'account';
let recordsVersion = 0;
let saving = false;
let accountReady = !accountMode;
let storageError = '';
let lab = DevDeskLab.create();
function validateRecord(r) { return r && typeof r.id === 'string' && typeof r.title === 'string' && Object.hasOwn(scenarios, r.scenario) && typeof r.note === 'string' && typeof r.answer === 'string' && typeof r.savedAt === 'string' && typeof r.simulated === 'boolean' && (!Object.hasOwn(r,'workspace') || DevDeskLab.valid(r.workspace)); }
try {
  const stored = accountMode ? [] : JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (!Array.isArray(stored) || !stored.every(validateRecord)) throw new Error('Invalid saved data');
  records = stored;
} catch { storageAvailable = false; }
async function persistAccount() {
    if (!accountReady) { storageError = 'Your account history has not loaded. Reload or sign in again before saving.'; return false; }
    if (saving) { storageError = 'A save is already in progress.'; return false; }
    saving = true;
    const fields = [...document.querySelectorAll('#save-form input, #save-form textarea, #save-form button')];
    fields.forEach(field => field.disabled = true);
    try {
      const response = await fetch('/api/devdesk/records', {method:'PUT',headers:{'Content-Type':'application/json','X-CSRFToken':document.querySelector('meta[name="csrf-token"]').content},body:JSON.stringify({records,version:recordsVersion})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save your account history.');
      recordsVersion = result.version; storageAvailable = true; storageError = ''; return true;
    } catch (error) {
      storageAvailable = false; storageError = error.message || 'Connection failed. Your account was not updated.'; return false;
    } finally { saving = false; fields.forEach(field => field.disabled = false); }
}
async function persistBrowser() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); storageAvailable = true; return true; }
  catch { storageAvailable = false; return false; }
}
const persistStrategy = accountMode ? persistAccount : persistBrowser;
async function persist() { return persistStrategy(); }
async function loadAccountHistory() {
  document.body.classList.add('account-mode');
  $('#save-form button[type="submit"]').textContent = 'Save to account';
  $('#save-form button[type="submit"]').disabled = true;
  $('#storage-description').textContent = 'Stored on this DevDesk server under your signed-in account.';
  $('#account-review-context').textContent = 'You are using the account app. Save an investigation, sign out, and sign back in to find it again. The example bug and fix are simulated.';
  $('#saved-description').textContent = 'Your account-owned investigations. Sign out and sign back in to find them again.';
  try {
    const response = await fetch('/api/devdesk/records');
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not load your account.');
    if (!Array.isArray(result.records) || !result.records.every(validateRecord)) throw new Error('Saved account data could not be read.');
    records = result.records; recordsVersion = result.version; accountReady = true; storageAvailable = true;
    $('#save-form button[type="submit"]').disabled = false;
    $('#save-status').textContent = 'Account history loaded. New notes will be saved to your account.';
    renderScenario(); if (!$('#saved-view').hidden) renderSaved();
  } catch (error) {
    storageAvailable = false; storageError = error.message;
    $('#save-status').textContent = storageError + ' Reload or sign in again before saving.';
    $('#storage-description').textContent = 'Account history is unavailable. No browser-local fallback is used in account mode.';
    renderSaved();
  }
}
function showView(name) {
  if (!['workspace', 'saved', 'review'].includes(name)) return;
  history.replaceState(null, '', '#' + name);
  for (const id of ['workspace', 'saved', 'review']) $('#' + id + '-view').hidden = id !== name;
  document.querySelectorAll('[data-view]').forEach(button => {
    const active = button.dataset.view === name;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  if (name === 'saved') renderSaved();
  const heading = name === 'workspace' ? $('#main') : $('#' + name + '-title');
  heading.focus();
}
function renderChat() {
  $('#answer').replaceChildren();
  const messages = lab.messages.length ? lab.messages : [{role:'assistant',text:'Welcome to your demo VM. The task app is broken. Ask me to explain it, fix it, or change a service connection. Every action updates these screens—not a real machine.'}];
  for (const message of messages) {
    const box = document.createElement('div'); box.className = 'chat-message ' + message.role;
    const label = document.createElement('p'); label.className = 'message-label'; label.textContent = message.role === 'user' ? 'YOU' : 'DEVDESK · SIMULATED';
    const content = document.createElement('p'); content.textContent = message.text;
    box.append(label,content); $('#answer').append(box);
  }
  $('#answer').scrollTop = $('#answer').scrollHeight;
}
function setAnswer(title, content) {
  lab.messages.push({role:'assistant',text:content.slice(0,1300)});
  lab.messages = lab.messages.slice(-20);
  renderChat(); updateFlow();
}
function renderScenario() {
  const data = scenarios[scenario];
  const status = DevDeskLab.health(lab,simulated,scenario);
  $('#scenario').value = scenario;
  $('#frontend-code').textContent = simulated ? data.frontendFixed : data.frontend;
  $('#backend-code').textContent = simulated ? data.backendFixed : data.backend;
  $('#backend-description').textContent = data.description;
  $('#backend-state').textContent = lab.backendRunning ? ':5000 · running' : ':5000 · stopped';
  $('#frontend-preview').replaceChildren();
  const name = document.createElement('strong'); name.textContent = lab.title + (scenario === 'route' ? ' / My tasks' : ' / My profile');
  const state = document.createElement('p'); state.textContent = status.ok ? (scenario === 'route' ? lab.tasks.length + ' tasks loaded.' : data.success) : status.status + ' · ' + status.message; state.classList.toggle('success', status.ok);
  $('#frontend-preview').append(name, state);
  if (status.ok && scenario === 'route') lab.tasks.forEach(title => { const item = document.createElement('div'); item.className = 'task-item'; item.textContent = '□  ' + title; $('#frontend-preview').append(item); });
  $('#logs').textContent = (simulated ? data.fixedLogs : data.logs) + (lab.events.length ? '\n\n' + lab.events.join('\n') : '');
  $('#logs').scrollTop = $('#logs').scrollHeight;
  const links = [['#link-fe-be','FE → BE',lab.frontendBackend],['#link-be-db','BE → DB',lab.backendDatabase],['#link-fe-db','FE → DB',lab.frontendDatabase]];
  for (const [id,label,allowed] of links) { $(id).textContent = label + ' · ' + (allowed ? 'allowed' : 'blocked'); $(id).className = id === '#link-fe-db' ? (allowed ? 'open' : 'blocked') : ''; }
  $('#db-caption').textContent = scenario === 'route' ? 'todos · ' + lab.tasks.length + ' sample rows' : data.table;
  $('#db-head').replaceChildren(); $('#db-body').replaceChildren();
  const header = document.createElement('tr');
  data.headers.forEach(text => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = text; header.append(th); });
  $('#db-head').append(header);
  const rows = scenario === 'route' ? lab.tasks.map((title,index) => [index+1,title,'false']) : data.rows;
  rows.forEach(row => { const tr = document.createElement('tr'); row.forEach(text => { const td = document.createElement('td'); td.textContent = text; tr.append(td); }); $('#db-body').append(tr); });
  $('#incident-state').textContent = status.ok ? 'Request healthy · 200' : 'Request needs attention · ' + status.status;
  $('#incident-state').classList.toggle('warning', !status.ok);
  $('#diff').textContent = data.diff;
  $('#simulate').disabled = simulated;
  $('#simulate').textContent = simulated ? 'Patch applied in demo' : 'Apply sample patch';
  $('#saved-count').textContent = records.length;
  renderChat(); updateFlow();
}
function resetSample() {
  simulated = false; lastAnswer = ''; currentRecordId = null; dirty = false; lab = DevDeskLab.create();
  $('#fix-preview').hidden = true; $('#preview-fix').setAttribute('aria-expanded', 'false');
  $('#question').value = ''; $('#investigation-title').value = ''; $('#note').value = ''; $('#save-status').textContent = '';
  renderScenario();
}
function ask(question) {
  const text = question.trim().slice(0,500);
  if (!text) return;
  lab.messages.push({role:'user',text});
  lab.messages = lab.messages.slice(-20);
  const result = DevDeskLab.execute(lab,simulated,scenario,text);
  lab = result.state; simulated = result.fixed; lastAnswer = result.answer;
  dirty = true;
  setAnswer('Demo assistant',lastAnswer);
  $('#question').value = '';
  renderScenario();
}
function renderSaved() {
  $('#saved-list').replaceChildren(); $('#saved-count').textContent = records.length;
  $('#storage-warning').hidden = storageAvailable;
  $('#storage-warning').textContent = accountMode ? storageError || 'Account history is unavailable. Reload and try again.' : 'Browser storage could not be read or written. Notes may be available only in this open tab. Export a note to keep a copy.';
  if (!records.length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    const title = document.createElement('h3'); title.textContent = 'Your first investigation starts here.';
    const text = document.createElement('p'); text.textContent = 'Explain a sample issue, add a note, and save it from Workspace.';
    const button = document.createElement('button'); button.className = 'primary'; button.textContent = 'Open Workspace'; button.onclick = () => showView('workspace');
    empty.append(title, text, button); $('#saved-list').append(empty); return;
  }
  const query = $('#saved-search').value.trim().toLowerCase();
  const matching = records.filter(record => (record.title + ' ' + record.note + ' ' + scenarios[record.scenario].title).toLowerCase().includes(query));
  if (!matching.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = 'No investigations match. Try another name or note.'; $('#saved-list').append(empty); }
  matching.forEach(record => {
    const card = document.createElement('article'); card.className = 'saved-card';
    const badge = document.createElement('span'); badge.className = 'saved-badge'; badge.textContent = record.simulated ? 'Fix simulated' : 'Investigating';
    const h = document.createElement('h3'); h.textContent = record.title;
    const meta = document.createElement('p'); meta.textContent = scenarios[record.scenario].title + ' · ' + (record.simulated ? 'Fix simulated' : 'Investigating') + ' · ' + new Date(record.savedAt).toLocaleString();
    const note = document.createElement('p'); note.textContent = record.note || 'No notes added.';
    const actions = document.createElement('div'); actions.className = 'saved-actions';
    const more = document.createElement('details'); const moreLabel = document.createElement('summary'); moreLabel.textContent = 'More actions'; more.append(moreLabel);
    for (const [label, action] of [['Reopen', () => reopen(record)], ['Export note', () => exportRecord(record)], ['Delete saved note', async () => {
      if (saving || !accountReady) return;
      const previous = records; records = records.filter(r => r.id !== record.id);
      if (!await persist()) { records = previous; $('#saved-status').textContent = accountMode ? storageError : 'Could not delete from browser storage. Your note has been kept.'; return; }
      if (currentRecordId === record.id) { currentRecordId = null; dirty = true; }
      renderSaved(); $('#saved-status').replaceChildren(document.createTextNode('Saved note deleted. '));
      const undo = document.createElement('button'); undo.className = 'secondary'; undo.textContent = 'Undo delete';
      undo.onclick = async () => {
        if (saving) return;
        const beforeUndo = [...records];
        if (!records.some(item => item.id === record.id)) records = [...records, record].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
        if (!await persist()) { records = beforeUndo; $('#saved-status').textContent = accountMode ? storageError : 'Could not restore the note to browser storage.'; return; }
        renderSaved(); $('#saved-status').textContent = 'Saved note restored. Newer investigations are kept.';
      }; $('#saved-status').append(undo);
    }]]) { const button = document.createElement('button'); button.className = label === 'Reopen' ? 'primary' : 'secondary'; button.textContent = label; button.setAttribute('aria-label', label + ': ' + record.title); button.onclick = action; (label === 'Reopen' ? actions : more).append(button); }
    actions.append(more);
    card.append(badge, h, meta, note, actions); $('#saved-list').append(card);
  });
}
function reopen(record) {
  scenario = record.scenario; simulated = record.simulated; lastAnswer = record.answer; currentRecordId = record.id; dirty = false;
  lab = record.workspace && DevDeskLab.valid(record.workspace) ? JSON.parse(JSON.stringify(record.workspace)) : DevDeskLab.create();
  $('#question').value = ''; $('#investigation-title').value = record.title; $('#note').value = record.note;
  $('#fix-preview').hidden = true; $('#preview-fix').setAttribute('aria-expanded', 'false');
  if (!lab.messages.length && record.answer) setAnswer('Saved explanation',record.answer);
  $('#save-status').textContent = 'Opened your saved investigation. Edit your notes and save to update this record.';
  renderScenario(); showView('workspace');
}
function exportRecord(record) {
  const sample = scenarios[record.scenario];
  const data = ['DevDesk demo investigation', record.title, 'Sample incident: ' + scenarios[record.scenario].title, 'State: ' + (record.simulated ? 'Fix simulated' : 'Investigating'), 'Saved: ' + record.savedAt, '', record.answer, '', 'Notes:', record.note, '', 'Frontend snapshot:', record.simulated ? sample.frontendFixed : sample.frontend, '', 'Backend snapshot:', record.simulated ? sample.backendFixed : sample.backend, '', 'Sample logs:', record.simulated ? sample.fixedLogs : sample.logs, '', 'Workspace state:',JSON.stringify(record.workspace || {},null,2),'Simulated VM and scripted assistant only; no live AI or machine connection.'].join('\n');
  const url = URL.createObjectURL(new Blob([data], {type: 'text/plain'}));
  const a = document.createElement('a'); a.href = url; a.download = 'devdesk-investigation.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => showView(button.dataset.view));
$('#scenario').onchange = event => { scenario = event.target.value; resetSample(); };
$('#reset').onclick = resetSample;
$('#ask-form').onsubmit = event => { event.preventDefault(); ask($('#question').value); };
document.querySelectorAll('[data-question]').forEach(button => button.onclick = () => { $('#question').value = button.dataset.question; ask(button.dataset.question); });
$('#preview-fix').setAttribute('aria-expanded', 'false'); $('#preview-fix').setAttribute('aria-controls', 'fix-preview');
$('#preview-fix').onclick = () => { $('#fix-preview').hidden = !$('#fix-preview').hidden; $('#preview-fix').setAttribute('aria-expanded', String(!$('#fix-preview').hidden)); updateFlow(); };
$('#simulate').onclick = () => ask('Fix the bug');
$('#save-form').onsubmit = async event => {
  if (saving || !accountReady) { event.preventDefault(); return; }
  event.preventDefault(); const title = $('#investigation-title').value.trim();
  if (!title) { $('#save-status').textContent = 'Enter a name for this investigation.'; $('#investigation-title').focus(); return; }
  const previousRecords = [...records]; const previousId = currentRecordId;
  const id = currentRecordId || String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  const record = {id, title, scenario, simulated, answer: lastAnswer, note: $('#note').value.trim(), savedAt: new Date().toISOString(), workspace: JSON.parse(JSON.stringify(lab))};
  const index = records.findIndex(item => item.id === id);
  if (index === -1) records.unshift(record); else records[index] = record;
  currentRecordId = id; dirty = false;
  const stored = await persist();
  if (!stored && accountMode) { records = previousRecords; currentRecordId = previousId; dirty = true; }
  $('#saved-count').textContent = records.length;
  $('#save-status').textContent = stored ? (index === -1 ? 'Saved. Open Saved investigations to revisit it.' : 'Investigation updated. Your latest notes are saved.') : accountMode ? storageError : 'Kept in this tab only: browser storage is unavailable. Export your note from Saved investigations before closing.';
  updateFlow();
  toast(stored ? 'Investigation ' + (index === -1 ? 'saved' : 'updated') : accountMode ? 'Account save failed. Your inputs are still here.' : 'Note kept in this tab only');
};
function updateFlow() {
  const current = currentRecordId && !dirty ? 'save' : simulated || !$('#fix-preview').hidden || lastAnswer ? 'explain' : 'inspect';
  const order = ['inspect', 'explain', 'save'];
  document.querySelectorAll('[data-stage]').forEach(item => { const stage = item.dataset.stage; item.classList.toggle('current', stage === current); item.classList.toggle('done', order.indexOf(stage) < order.indexOf(current)); if (stage === current) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current'); });
}
let toastTimer;
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 4500); }
$('#open-assistant').onclick = () => {
  showView('workspace');
  $('#question').focus({preventScroll:true});
  $('#assistant-title').scrollIntoView({block:'start',behavior:'instant'});
};
$('#saved-search').oninput = renderSaved;
for (const input of [$('#investigation-title'), $('#note')]) input.addEventListener('input', () => { dirty = true; updateFlow(); });
$('#copy-logs').onclick = async () => { try { await navigator.clipboard.writeText($('#logs').textContent); toast('Sample logs copied'); } catch { toast('Clipboard unavailable. Use Export snapshot to keep the logs context.'); } };
window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
renderScenario();
if (['saved', 'review'].includes(location.hash.slice(1))) showView(location.hash.slice(1));

if (accountMode) loadAccountHistory();
