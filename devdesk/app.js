'use strict';
const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'devdesk-investigations-v1';
const scenarios = {
  route: {
    title: 'Task list will not load', frontend: "fetch('/api/tasks')\n  .then(res => res.json())\n  .then(renderTasks);", frontendFixed: "fetch('/api/todos')\n  .then(res => res.json())\n  .then(renderTasks);",
    backend: "@app.get('/api/todos')\ndef list_todos():\n    return jsonify(todos)", backendFixed: "@app.get('/api/todos')\ndef list_todos():\n    return jsonify(todos)", description: 'The sample API exposes a list of tasks at /api/todos.', headers: ['id', 'title', 'done'], rows: [[1, 'Build project dashboard', 'false'], [2, 'Review the first draft', 'false']], table: 'todos · 2 sample rows', error: 'Could not load tasks. Request returned 404.', success: '2 sample tasks loaded.', logs: '09:41:02 INFO  UI requested task list\n09:41:02 GET   /api/tasks  404\n09:41:02 ERROR No route for /api/tasks', fixedLogs: '09:42:00 DEMO  Proposed endpoint change simulated\n09:42:00 GET   /api/todos  200\n09:42:00 INFO  2 sample tasks displayed',
    explanation: 'The frontend requests /api/tasks, but the backend only exposes /api/todos. The log confirms a 404 for /api/tasks. The sample database contains two tasks, so this example points to an endpoint mismatch rather than missing data.', fix: 'Change the frontend request to /api/todos so it matches the existing backend route. Keep one endpoint name consistent across the UI and API.', check: 'In a real app, request the agreed endpoint, expect HTTP 200, and confirm the two task titles appear. Also check the empty-list and failed-request states. Here you can simulate only the successful sample state.', diff: "- fetch('/api/tasks')\n+ fetch('/api/todos')"
  },
  schema: {
    title: 'Profile page returns an error', frontend: "fetch('/api/profile')\n  .then(res => res.json())\n  .then(showProfile);", frontendFixed: "fetch('/api/profile')\n  .then(res => res.json())\n  .then(showProfile);", backend: "@app.get('/api/profile')\ndef profile():\n    return query('SELECT display_name FROM users')", backendFixed: "@app.get('/api/profile')\ndef profile():\n    return query('SELECT full_name AS display_name FROM users')", description: 'The profile query requests a field that must match the sample schema.', headers: ['id', 'full_name'], rows: [[1, 'Sample Developer']], table: 'users · 1 sample row', error: 'Profile could not load. Request returned 500.', success: 'Welcome, Sample Developer.', logs: '09:41:10 GET   /api/profile  500\n09:41:10 ERROR no such column: display_name\n09:41:10 INFO  Available field: users.full_name', fixedLogs: '09:42:00 DEMO  Query alias change simulated\n09:42:00 GET   /api/profile  200\n09:42:00 INFO  display_name: Sample Developer',
    explanation: 'The frontend requests the available /api/profile route. The backend query asks for display_name, but the sample users table has full_name. The log names the missing column. This example points to a query/schema mismatch.', fix: 'Select full_name AS display_name in this sample query. The alias preserves the display_name field expected by the UI while using the existing database column. A real change would also need query and response-contract tests.', check: 'In a real app, run the query against a test database, verify the response contains display_name, and check the profile UI. This demo only simulates that result; it does not execute SQL.', diff: '- SELECT display_name FROM users\n+ SELECT full_name AS display_name FROM users'
  }
};
let scenario = 'route';
let simulated = false;
let lastAnswer = '';
let records = [];
let storageAvailable = true;
function validateRecord(r) { return r && typeof r.id === 'string' && typeof r.title === 'string' && Object.hasOwn(scenarios, r.scenario) && typeof r.note === 'string' && typeof r.answer === 'string' && typeof r.savedAt === 'string' && typeof r.simulated === 'boolean'; }
try {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (!Array.isArray(stored) || !stored.every(validateRecord)) throw new Error('Invalid saved data');
  records = stored;
} catch { storageAvailable = false; }
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); storageAvailable = true; return true; }
  catch { storageAvailable = false; return false; }
}
function showView(name) {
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
function setAnswer(title, content) {
  $('#answer').replaceChildren();
  const label = document.createElement('p'); label.className = 'label'; label.textContent = title;
  const text = document.createElement('p'); text.textContent = content;
  $('#answer').append(label, text);
}
function renderScenario() {
  const data = scenarios[scenario];
  $('#scenario').value = scenario;
  $('#frontend-code').textContent = simulated ? data.frontendFixed : data.frontend;
  $('#backend-code').textContent = simulated ? data.backendFixed : data.backend;
  $('#backend-description').textContent = data.description;
  $('#frontend-preview').replaceChildren();
  const name = document.createElement('strong'); name.textContent = scenario === 'route' ? 'Taskboard / My tasks' : 'Taskboard / My profile';
  const state = document.createElement('p'); state.textContent = simulated ? data.success : data.error; state.classList.toggle('success', simulated);
  $('#frontend-preview').append(name, state);
  $('#logs').textContent = simulated ? data.fixedLogs : data.logs;
  $('#db-caption').textContent = data.table;
  $('#db-head').replaceChildren(); $('#db-body').replaceChildren();
  const header = document.createElement('tr');
  data.headers.forEach(text => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = text; header.append(th); });
  $('#db-head').append(header);
  data.rows.forEach(row => { const tr = document.createElement('tr'); row.forEach(text => { const td = document.createElement('td'); td.textContent = text; tr.append(td); }); $('#db-body').append(tr); });
  $('#incident-state').textContent = simulated ? 'Fix simulated' : 'Needs investigation';
  $('#incident-state').classList.toggle('warning', !simulated);
  $('#diff').textContent = data.diff;
  $('#simulate').disabled = simulated;
  $('#simulate').textContent = simulated ? 'Sample fix simulated' : 'Simulate this fix';
  $('#saved-count').textContent = records.length;
}
function resetSample() {
  simulated = false; lastAnswer = '';
  $('#fix-preview').hidden = true; $('#preview-fix').setAttribute('aria-expanded', 'false');
  $('#question').value = ''; $('#investigation-title').value = ''; $('#note').value = ''; $('#save-status').textContent = '';
  setAnswer('Start with the evidence', 'Compare the frontend request with the backend and logs. Then ask the assistant what they tell you.');
  renderScenario();
}
function ask(question) {
  const text = question.trim();
  if (!text) return;
  const data = scenarios[scenario];
  const lower = text.toLowerCase();
  if (/check|test|verify/.test(lower)) lastAnswer = data.check;
  else if (/fix|change|repair/.test(lower)) lastAnswer = data.fix;
  else if (/why|fail|error|issue|problem|log|front|back|database|task|profile|explain|404|500/.test(lower)) lastAnswer = data.explanation;
  else lastAnswer = 'This guided prototype only explains the two sample incidents. Try “Why is this failing?”, “What should I change?”, or “How can I check it?” It cannot inspect your files, run commands, or call an AI model.';
  if (simulated) lastAnswer = 'The fix is already simulated in this sample. ' + lastAnswer;
  setAnswer('Guided demo response', lastAnswer);
}
function renderSaved() {
  $('#saved-list').replaceChildren(); $('#saved-count').textContent = records.length;
  $('#storage-warning').hidden = storageAvailable;
  $('#storage-warning').textContent = 'Browser storage could not be read or written. Notes may be available only in this open tab. Export a note to keep a copy.';
  if (!records.length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    const title = document.createElement('h3'); title.textContent = 'Your first investigation starts here.';
    const text = document.createElement('p'); text.textContent = 'Explain a sample issue, add a note, and save it from Workspace.';
    const button = document.createElement('button'); button.className = 'primary'; button.textContent = 'Open Workspace'; button.onclick = () => showView('workspace');
    empty.append(title, text, button); $('#saved-list').append(empty); return;
  }
  records.forEach(record => {
    const card = document.createElement('article'); card.className = 'saved-card';
    const h = document.createElement('h3'); h.textContent = record.title;
    const meta = document.createElement('p'); meta.textContent = scenarios[record.scenario].title + ' · ' + (record.simulated ? 'Fix simulated' : 'Investigating') + ' · ' + new Date(record.savedAt).toLocaleString();
    const note = document.createElement('p'); note.textContent = record.note || 'No notes added.';
    const actions = document.createElement('div'); actions.className = 'saved-actions';
    for (const [label, action] of [['Reopen', () => reopen(record)], ['Export note', () => exportRecord(record)], ['Delete saved note', () => {
      const previous = records; records = records.filter(r => r.id !== record.id);
      if (!persist()) { records = previous; $('#saved-status').textContent = 'Could not delete from browser storage. Your note has been kept.'; return; }
      renderSaved(); $('#saved-status').textContent = 'Saved note deleted from this browser.';
    }]]) { const button = document.createElement('button'); button.className = 'secondary'; button.textContent = label; button.setAttribute('aria-label', label + ': ' + record.title); button.onclick = action; actions.append(button); }
    card.append(h, meta, note, actions); $('#saved-list').append(card);
  });
}
function reopen(record) {
  scenario = record.scenario; simulated = record.simulated; lastAnswer = record.answer;
  $('#question').value = ''; $('#investigation-title').value = record.title; $('#note').value = record.note;
  $('#fix-preview').hidden = true; $('#preview-fix').setAttribute('aria-expanded', 'false');
  setAnswer('Saved guided explanation', record.answer || 'No assistant explanation was saved. You can ask a question now.');
  $('#save-status').textContent = 'Opened your saved investigation. Saving again creates another snapshot.';
  renderScenario(); showView('workspace');
}
function exportRecord(record) {
  const data = ['DevDesk prototype investigation', record.title, 'Sample incident: ' + scenarios[record.scenario].title, 'State: ' + (record.simulated ? 'Fix simulated' : 'Investigating'), 'Saved: ' + record.savedAt, '', record.answer, '', 'Notes:', record.note, '', 'Demo data and predefined explanations only; no live AI or project connection.'].join('\n');
  const url = URL.createObjectURL(new Blob([data], {type: 'text/plain'}));
  const a = document.createElement('a'); a.href = url; a.download = 'devdesk-investigation.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => showView(button.dataset.view));
$('#scenario').onchange = event => { scenario = event.target.value; resetSample(); };
$('#reset').onclick = resetSample;
$('#ask-form').onsubmit = event => { event.preventDefault(); ask($('#question').value); };
document.querySelectorAll('[data-question]').forEach(button => button.onclick = () => { $('#question').value = button.dataset.question; ask(button.dataset.question); });
$('#preview-fix').setAttribute('aria-expanded', 'false'); $('#preview-fix').setAttribute('aria-controls', 'fix-preview');
$('#preview-fix').onclick = () => { $('#fix-preview').hidden = !$('#fix-preview').hidden; $('#preview-fix').setAttribute('aria-expanded', String(!$('#fix-preview').hidden)); };
$('#simulate').onclick = () => { simulated = true; renderScenario(); setAnswer('Sample fix simulated', 'The displayed frontend, backend, and logs now show the proposed successful sample state. No code or database was executed or changed.'); lastAnswer = scenarios[scenario].fix; };
$('#save-form').onsubmit = event => {
  event.preventDefault(); const title = $('#investigation-title').value.trim();
  if (!title) { $('#save-status').textContent = 'Enter a name for this investigation.'; $('#investigation-title').focus(); return; }
  const record = {id: String(Date.now()) + '-' + Math.random().toString(36).slice(2), title, scenario, simulated, answer: lastAnswer, note: $('#note').value.trim(), savedAt: new Date().toISOString()};
  records.unshift(record);
  const stored = persist(); $('#saved-count').textContent = records.length;
  $('#save-status').textContent = stored ? 'Saved. Open Saved investigations to revisit it.' : 'Kept in this tab only: browser storage is unavailable. Export your note from Saved investigations before closing.';
};
renderScenario();
