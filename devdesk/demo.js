/* DevDesk's bounded simulation. Nothing here executes a shell or calls a model. */
(function (root) {
  'use strict';
  function create() {
    return {frontendBackend:true, backendDatabase:true, frontendDatabase:true,
      backendRunning:true, title:'Taskboard', tasks:['Build project dashboard','Review the first draft'],
      events:[], messages:[]};
  }
  function valid(s) {
    const keys = ['frontendBackend','backendDatabase','frontendDatabase','backendRunning','title','tasks','events','messages'];
    return s && typeof s === 'object' && !Array.isArray(s) && Object.keys(s).length === keys.length && keys.every(k => Object.hasOwn(s,k)) &&
      keys.slice(0,4).every(k => typeof s[k] === 'boolean') && typeof s.title === 'string' && s.title.trim().length > 0 && s.title.length <= 60 &&
      Array.isArray(s.tasks) && s.tasks.length <= 10 && s.tasks.every(x => typeof x === 'string' && x.trim().length > 0 && x.length <= 100) &&
      Array.isArray(s.events) && s.events.length <= 24 && s.events.every(x => typeof x === 'string' && x.length <= 300) &&
      Array.isArray(s.messages) && s.messages.length <= 20 && s.messages.every(x => x && Object.keys(x).length === 2 && ['user','assistant'].includes(x.role) && typeof x.text === 'string' && x.text.length <= 1300);
  }
  function health(s, fixed, scenario) {
    if (!s.backendRunning) return {ok:false,status:'503',message:'Backend is stopped.'};
    if (!s.frontendBackend) return {ok:false,status:'BLOCKED',message:'Frontend cannot reach the backend.'};
    if (!fixed && scenario === 'route') return {ok:false,status:'404',message:'Browser asks for /api/tasks. Backend has /api/todos.'};
    if (!s.backendDatabase) return {ok:false,status:'503',message:'Backend cannot reach the database.'};
    if (!fixed) return {ok:false,status:'500',message:'Query asks for display_name. Database has full_name.'};
    return {ok:true,status:'200',message:'The demo request works.'};
  }
  function execute(current, fixed, scenario, question) {
    const state = JSON.parse(JSON.stringify(current));
    const raw = question.trim().slice(0,500);
    const q = raw.toLowerCase().replace(/\bfe\b/g,'frontend').replace(/\bbe\b/g,'backend').replace(/\bdb\b/g,'database');
    let answer = '', action = '', changed = false;
    const before = health(state,fixed,scenario);
    const block = /\b(block|disconnect|deny|disable)\b/.test(q);
    const connect = /\b(connect|allow|enable|restore|unblock)\b/.test(q);
    const questionOnly = /^(why|how|what|can|could|should|would|explain|tell|is|are|do you)\b/.test(q);
    const quoted = raw.match(/["“]([^"”]+)["”]/);
    if (questionOnly && !/^(can|could) you (fix|restart|stop|start|add|block|connect|secure|protect|make|change|rename)\b/.test(q)) {
      answer = /check|test|verify/.test(q) ? `Current request: ${before.status}. ${before.message} A passing request needs the backend running, frontend → backend allowed, backend → database allowed, and the sample code fixed. Frontend → database should stay blocked.` : /firewall|network|connect/.test(q) ? 'The intended path is frontend → backend → database. The browser talks to the API; the API reads the data. The frontend should not reach the database directly. Try “Protect the database”.' : before.ok ? 'The request is working. The backend returns 200. Try “Protect the database”, “Stop the backend”, or “Add a task called Test my demo”.' : `${before.message} ${!state.backendRunning ? 'Ask “Restart the backend”.' : !state.frontendBackend ? 'Ask “Connect frontend to backend”.' : !state.backendDatabase && fixed ? 'Ask “Connect backend to database”.' : 'Ask “Fix the bug” and watch the screens change.'}`;
    } else if (/firewall|protect|secure/.test(q) || (/only/.test(q) && /frontend|backend|database/.test(q))) {
      state.frontendBackend = true; state.backendDatabase = true; state.frontendDatabase = false;
      action = 'FIREWALL allow frontend → backend; allow backend → database; deny frontend → database';
      answer = 'Done in the demo: frontend → backend is allowed, backend → database is allowed, and direct frontend → database is blocked. Watch the connection strip. This is a simulated rule, not your computer’s firewall.';
    } else if ((block || connect) && /frontend/.test(q) && /database/.test(q) && !/backend/.test(q)) {
      state.frontendDatabase = !block;
      action = `FIREWALL frontend → database ${block ? 'DENY' : 'ALLOW'}`;
      answer = block ? 'Blocked the direct frontend → database connection in the lab. The backend still accesses the database.' : 'Allowed frontend → database in this practice lab. That is deliberately an unsafe example; ask “Protect the database” to close it again.';
    } else if ((block || connect) && /backend/.test(q) && /database/.test(q)) {
      state.backendDatabase = !block;
      action = `NETWORK backend → database ${block ? 'BLOCKED' : 'CONNECTED'}`;
      answer = block ? 'Disconnected backend → database. Database requests now fail in the preview. Ask “Connect backend to database” to repair the connection.' : 'Connected backend → database. Check the frontend preview for the request result.';
    } else if ((block || connect) && /frontend/.test(q) && /backend/.test(q)) {
      state.frontendBackend = !block;
      action = `NETWORK frontend → backend ${block ? 'BLOCKED' : 'CONNECTED'}`;
      answer = block ? 'Blocked frontend → backend. The browser can no longer reach the API.' : 'Connected frontend → backend in the demo.';
    } else if (/\b(stop|shutdown|shut down)\b/.test(q) && /backend|server/.test(q)) {
      state.backendRunning = false; action = 'PROCESS backend stopped';
      answer = 'Stopped the simulated backend. The frontend now reports 503. Ask “Restart the backend” to bring it back.';
    } else if (/\b(restart|start|reboot)\b/.test(q) && /backend|server/.test(q)) {
      state.backendRunning = true; action = 'PROCESS backend started on demo port 5000';
      answer = 'Restarted the demo backend. Existing data and firewall settings are preserved. Restarting does not repair a code mismatch or a blocked connection.';
    } else if (/\b(add|create|insert)\b/.test(q) && /\btask\b/.test(q)) {
      const title = (quoted ? quoted[1] : raw.replace(/^.*?\btask\b\s*(?:called|named|titled|:)?\s*/i,'')).trim().slice(0,100);
      if (!title || title.toLowerCase() === q) answer = 'Give the task a name, for example: Add a task called “Test my demo”.';
      else if (scenario !== 'route') answer = 'Switch to the Task list example to add a task. The profile example uses a different table.';
      else if (state.tasks.length >= 10) answer = 'This small demo holds 10 tasks. Start over to reset its sample data.';
      else { state.tasks.push(title); action = `DATABASE inserted task ${state.tasks.length}: ${title}`; answer = `Added “${title}” to the demo database. The database screen updates now; the frontend shows it when its request is working.`; }
    } else if (/\b(change|rename|set|make)\b/.test(q) && /title|heading|app name/.test(q)) {
      const title = (quoted ? quoted[1] : raw.replace(/^.*?(?:title|heading|app name)\s*(?:to|as|:)?\s*/i,'')).trim().slice(0,60);
      if (!title) answer = 'Try: Change the title to “Josh’s task app”.';
      else { state.title = title; action = `FRONTEND title changed to ${title}`; answer = `Changed the frontend title to “${title}”. The preview updates without changing the database.`; }
    } else if (/\b(fix|repair|solve)\b/.test(q) || /make (?:it|the app|the page) work/.test(q)) {
      fixed = true;
      action = scenario === 'route' ? 'PATCH frontend request /api/tasks → /api/todos' : 'PATCH backend query full_name AS display_name';
      answer = scenario === 'route' ? 'Updated the demo frontend to request /api/todos, matching the backend. Check the browser preview and request log.' : 'Updated the demo backend query to full_name AS display_name. The table stays unchanged and the response keeps the name the frontend expects.';
    } else if (/\b(tests?|checks?|verify)\b/.test(q)) {
      const h = health(state,fixed,scenario);
      action = `CHECK request ${h.status}; direct database access ${state.frontendDatabase ? 'OPEN' : 'BLOCKED'}`;
      answer = `${h.ok ? 'PASS' : 'FAIL'} · Request: ${h.status} — ${h.message}\n${state.frontendDatabase ? 'FAIL · Frontend can reach the database directly. Ask “Protect the database”.' : 'PASS · Direct frontend → database access is blocked.'}\nThese checks inspect the simulated state, not a real VM.`;
    } else if (/log/.test(q)) {
      answer = state.events.length ? `Latest demo event: ${state.events[state.events.length-1]}. The Logs screen shows the request result and recent actions.` : `The initial request returns ${before.status}. ${before.message} Changes you make will appear in the Logs screen.`;
    } else {
      answer = 'I can explain the bug, fix it, protect the database, connect or block the services, restart the backend, add a task, rename the frontend, and run demo checks. Try one of the suggestions below. Other commands are not implemented; nothing was run.';
    }
    if (action) {
      changed = true;
      state.events.push('SIM ' + action);
      const after = health(state,fixed,scenario);
      state.events.push(`SIM REQUEST ${after.status} ${after.message}`);
      state.events = state.events.slice(-24);
    }
    return {state,fixed,answer,changed};
  }
  const api = {create,valid,health,execute};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DevDeskLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
