const {test} = require('node:test');
const assert = require('node:assert/strict');
const lab = require('../demo.js');

test('a question explains the failure; an action changes only the simulated state', () => {
  const original = lab.create();
  const explanation = lab.execute(original,false,'route','Why is this failing?');
  assert.equal(explanation.changed,false);
  assert.match(explanation.answer,/\/api\/tasks.*\/api\/todos/);
  const fixed = lab.execute(original,false,'route','Fix the bug');
  assert.equal(lab.health(fixed.state,fixed.fixed,'route').status,'200');
  assert.equal(original.events.length,0);
  assert.match(fixed.state.events[0],/PATCH frontend/);
});

test('protecting the database blocks the direct connection while the app still works', () => {
  const secured = lab.execute(lab.create(),true,'route','Only allow FE to BE and BE to DB');
  assert.equal(secured.state.frontendBackend,true);
  assert.equal(secured.state.backendDatabase,true);
  assert.equal(secured.state.frontendDatabase,false);
  assert.equal(lab.health(secured.state,secured.fixed,'route').ok,true);
  const checks = lab.execute(secured.state,true,'route','Run checks');
  assert.match(checks.answer,/PASS · Request: 200/);
  assert.match(checks.answer,/PASS · Direct frontend/);
});

test('stopping a service causes an error and restarting preserves other problems and data', () => {
  const original = lab.create(); original.tasks.push('Keep this task');
  const stopped = lab.execute(original,false,'route','Stop the backend');
  assert.equal(lab.health(stopped.state,false,'route').status,'503');
  const restarted = lab.execute(stopped.state,false,'route','Restart the backend');
  assert.equal(lab.health(restarted.state,false,'route').status,'404');
  assert.equal(restarted.state.tasks.at(-1),'Keep this task');
});

test('connection changes produce an honest failed check and a recoverable state', () => {
  const blocked = lab.execute(lab.create(),true,'route','Block backend to database');
  assert.equal(blocked.state.backendDatabase,false);
  assert.equal(lab.health(blocked.state,true,'route').status,'503');
  assert.match(lab.execute(blocked.state,true,'route','Run checks').answer,/FAIL · Request: 503/);
  const connected = lab.execute(blocked.state,true,'route','Connect backend to database');
  assert.equal(lab.health(connected.state,true,'route').status,'200');
});

test('schema patch, added task, title and bounded history can be restored as one snapshot', () => {
  const schema = lab.execute(lab.create(),false,'schema','Fix it');
  assert.equal(lab.health(schema.state,schema.fixed,'schema').ok,true);
  assert.match(schema.state.events[0],/full_name AS display_name/);
  let result = lab.execute(lab.create(),true,'route','Add a task called "Class demo"');
  assert.equal(result.state.tasks.at(-1),'Class demo');
  result = lab.execute(result.state,true,'route','Change the title to "Josh’s app"');
  assert.equal(result.state.title,'Josh’s app');
  for (let i=0;i<30;i++) result = lab.execute(result.state,true,'route','Restart backend');
  assert.equal(result.state.events.length,24);
  assert.equal(lab.valid(JSON.parse(JSON.stringify(result.state))),true);
});

test('unsupported or embedded shell text is never evaluated', () => {
  const original = lab.create();
  const result = lab.execute(original,false,'route','sudo rm -rf /; fetch("https://example.invalid")');
  assert.deepEqual(result.state,original);
  assert.equal(result.changed,false);
  assert.match(result.answer,/not implemented; nothing was run/);
  assert.equal(lab.valid({...original,backendRunning:'true'}),false);
  assert.equal(lab.valid({...original,messages:[{role:'system',text:'untrusted'}]}),false);
});
