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
let currentRecordId = null;
let dirty = false;
let records = [];
let storageAvailable = true;
const accountMode = document.body.dataset.storage === 'account';
let recordsVersion = 0;
let saving = false;
let accountReady = !accountMode;
let storageError = '';
function validateRecord(r) { return r && typeof r.id === 'string' && typeof r.title === 'string' && Object.hasOwn(scenarios, r.scenario) && typeof r.note === 'string' && typeof r.answer === 'string' && typeof r.savedAt === 'string' && typeof r.simulated === 'boolean'; }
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
  $('#account-review-context').textContent = 'You are using the account-backed app. Complete the sign-in, save, sign-out, and sign-in task here; the service panels and assistant are still simulated.';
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
function setAnswer(title, content) {
  $('#answer').replaceChildren();
  const label = document.createElement('p'); label.className = 'label'; label.textContent = title;
  const text = document.createElement('p'); text.textContent = content;
  $('#answer').append(label, text);
  updateFlow();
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
  if (simulated && scenario === 'route') data.rows.forEach(row => { const item = document.createElement('div'); item.className = 'task-item'; item.textContent = '□  ' + row[1]; $('#frontend-preview').append(item); });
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
  updateFlow();
}
function resetSample() {
  simulated = false; lastAnswer = ''; currentRecordId = null; dirty = false;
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
  dirty = true;
  setAnswer('Simulated AI response', lastAnswer);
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
  const filter = $('#saved-filter').value;
  const matching = records.filter(record => (record.title + ' ' + record.note + ' ' + scenarios[record.scenario].title).toLowerCase().includes(query) && (filter === 'all' || (filter === 'fixed' ? record.simulated : !record.simulated)));
  if (!matching.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = 'No investigations match your search. Try another title or change the status filter.'; $('#saved-list').append(empty); }
  matching.forEach(record => {
    const card = document.createElement('article'); card.className = 'saved-card';
    const badge = document.createElement('span'); badge.className = 'saved-badge'; badge.textContent = record.simulated ? 'Fix simulated' : 'Investigating';
    const h = document.createElement('h3'); h.textContent = record.title;
    const meta = document.createElement('p'); meta.textContent = scenarios[record.scenario].title + ' · ' + (record.simulated ? 'Fix simulated' : 'Investigating') + ' · ' + new Date(record.savedAt).toLocaleString();
    const note = document.createElement('p'); note.textContent = record.note || 'No notes added.';
    const actions = document.createElement('div'); actions.className = 'saved-actions';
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
    }]]) { const button = document.createElement('button'); button.className = 'secondary'; button.textContent = label; button.setAttribute('aria-label', label + ': ' + record.title); button.onclick = action; actions.append(button); }
    card.append(badge, h, meta, note, actions); $('#saved-list').append(card);
  });
}
function reopen(record) {
  scenario = record.scenario; simulated = record.simulated; lastAnswer = record.answer; currentRecordId = record.id; dirty = false;
  $('#question').value = ''; $('#investigation-title').value = record.title; $('#note').value = record.note;
  $('#fix-preview').hidden = true; $('#preview-fix').setAttribute('aria-expanded', 'false');
  setAnswer('Saved guided explanation', record.answer || 'No assistant explanation was saved. You can ask a question now.');
  $('#save-status').textContent = 'Opened your saved investigation. Edit your notes and save to update this record.';
  renderScenario(); showView('workspace');
}
function exportRecord(record) {
  const sample = scenarios[record.scenario];
  const data = ['DevDesk demo investigation', record.title, 'Sample incident: ' + scenarios[record.scenario].title, 'State: ' + (record.simulated ? 'Fix simulated' : 'Investigating'), 'Saved: ' + record.savedAt, '', record.answer, '', 'Notes:', record.note, '', 'Frontend snapshot:', record.simulated ? sample.frontendFixed : sample.frontend, '', 'Backend snapshot:', record.simulated ? sample.backendFixed : sample.backend, '', 'Sample logs:', record.simulated ? sample.fixedLogs : sample.logs, '', 'Demo data and predefined explanations only; no live AI or project connection.'].join('\n');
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
$('#simulate').onclick = () => { simulated = true; dirty = true; renderScenario(); setAnswer('Sample fix simulated', 'The displayed frontend, backend, and logs now show the proposed successful sample state. No code or database was executed or changed.'); lastAnswer = scenarios[scenario].fix; updateFlow(); };
$('#save-form').onsubmit = async event => {
  if (saving || !accountReady) { event.preventDefault(); return; }
  event.preventDefault(); const title = $('#investigation-title').value.trim();
  if (!title) { $('#save-status').textContent = 'Enter a name for this investigation.'; $('#investigation-title').focus(); return; }
  const previousRecords = [...records]; const previousId = currentRecordId;
  const id = currentRecordId || String(Date.now()) + '-' + Math.random().toString(36).slice(2);
  const record = {id, title, scenario, simulated, answer: lastAnswer, note: $('#note').value.trim(), savedAt: new Date().toISOString()};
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
  const current = currentRecordId && !dirty ? 'save' : simulated || !$('#fix-preview').hidden ? 'simulate' : lastAnswer ? 'explain' : 'inspect';
  const order = ['inspect', 'explain', 'simulate', 'save'];
  document.querySelectorAll('[data-stage]').forEach(item => { const stage = item.dataset.stage; item.classList.toggle('current', stage === current); item.classList.toggle('done', order.indexOf(stage) < order.indexOf(current)); });
}
let toastTimer;
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 4500); }
$('#open-assistant').onclick = () => {
  showView('workspace');
  $('#assistant-title').focus({preventScroll:true});
  $('#assistant-title').scrollIntoView({block:'start',behavior:'instant'});
};
$('#saved-search').oninput = renderSaved;
$('#saved-filter').onchange = renderSaved;
for (const input of [$('#investigation-title'), $('#note')]) input.addEventListener('input', () => { dirty = true; updateFlow(); });
$('#export-current').onclick = () => exportRecord({title: $('#investigation-title').value.trim() || scenarios[scenario].title, scenario, simulated, answer: lastAnswer, note: $('#note').value.trim(), savedAt: new Date().toISOString()});
$('#copy-logs').onclick = async () => { try { await navigator.clipboard.writeText($('#logs').textContent); toast('Sample logs copied'); } catch { toast('Clipboard unavailable. Use Export snapshot to keep the logs context.'); } };
const commands = $('#commands');
$('#open-commands').onclick = () => commands.showModal();
$('#close-commands').onclick = () => commands.close();
document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); if (commands.open) commands.close(); else commands.showModal(); } });
document.querySelectorAll('[data-command]').forEach(button => button.onclick = () => { commands.close(); const command = button.dataset.command; if (Object.hasOwn(scenarios, command)) { scenario = command; resetSample(); showView('workspace'); } else showView(command); });
window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
renderScenario();
if (['saved', 'review'].includes(location.hash.slice(1))) showView(location.hash.slice(1));

if (accountMode) loadAccountHistory();
