// Run with: node guandan/api.integration.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';

const port = randomInt(20000, 50000);
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['guandan/server.mjs', String(port)], { cwd: new URL('../', import.meta.url), stdio: ['ignore','pipe','pipe'] });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function req(path, data, token) {
  const res = await fetch(base + '/api/guandan/' + path, {
    method: data === undefined ? 'GET' : 'POST',
    headers: { ...(data === undefined ? {} : { 'content-type':'application/json' }), ...(token ? { authorization:'Bearer ' + token } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  return { status:res.status, body:await res.json() };
}
try {
  let ready = false;
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw new Error('server quit');
    try { const r = await fetch(base + '/guandan/'); if (r.ok) { ready = true; break; } } catch {}
    await wait(100);
  }
  assert.ok(ready, 'server started');
  const first = (await req('create', { name:'Alice' })).body;
  assert.equal(first.players.length, 4);
  const peers = [];
  for (const name of ['Bob','Chen','Dina']) peers.push((await req('join', { code:first.code, name })).body);
  assert.equal((await req('join', { code:first.code, name:'Eve' })).status, 400);
  assert.equal((await req('action', { type:'start', id:'start-0001' }, peers[0].token)).status, 400);
  assert.equal((await req('action', { type:'start', id:'start-0001' }, first.token)).status, 200);
  const states = await Promise.all([first,...peers].map((p) => req('state', undefined, p.token)));
  assert.deepEqual(states.map((x) => x.body.game.hand.length), [27,27,27,27]);
  const allIds = states.flatMap((x) => x.body.game.hand.map((c) => c.id));
  assert.equal(new Set(allIds).size, 108);
  for (let i = 0; i < 4; i++) {
    const raw = JSON.stringify(states[i].body);
    for (let j = 0; j < 4; j++) if (i !== j)
      assert.equal(states[j].body.game.hand.some((c) => raw.includes(c.id)), false, 'opponent card leaked');
  }
  const turn = states[0].body.game.turn;
  const token = [first,...peers][turn].token;
  assert.equal((await req('action', { type:'pass', id:'pass-0001' }, token)).status, 400);
  const hand = states[turn].body.game.hand;
  const ids = [hand[0].id];
  const opts = (await req('options', { ids }, token)).body.options;
  assert.ok(opts.some((o) => o.beats));
  const move = { type:'play', id:'play-0001', ids, choice:opts.find((o) => o.beats).key };
  assert.equal((await req('action', move, token)).status, 200);
  const again = (await req('action', move, token)).body;
  assert.equal(again.game.hand.length, 26, 'retry did not play twice');
  assert.equal((await req('state', undefined, token)).body.game.hand.length, 26, 'reconnect sees own hand');
  const solo = (await req('create', { name:'Solo' })).body;
  for (let i = 0; i < 3; i++)
    assert.equal((await req('action', { type:'addAi', id:'add-ai-000' + i }, solo.token)).status, 200);
  const aiRoom = (await req('state', undefined, solo.token)).body;
  assert.equal(aiRoom.players.filter((p) => p?.ai).length, 3);
  const started = (await req('action', { type:'start', id:'ai-start-0001' }, solo.token)).body;
  let version = started.version;
  if (started.game.turn === 0) {
    const card = started.game.hand[0];
    const option = (await req('options', { ids:[card.id] }, solo.token)).body.options.find((o) => o.beats);
    const out = (await req('action', { type:'play', id:'human-play-0001', ids:[card.id], choice:option.key }, solo.token)).body;
    version = out.version;
  }
  let aiMoved = false;
  for (let i = 0; i < 40; i++) {
    await wait(100);
    const latest = (await req('state', undefined, solo.token)).body;
    if (latest.version > version) { aiMoved = true; break; }
  }
  assert.ok(aiMoved, 'AI takes its turn on the server');
  console.log('Guandan API integration passed');
} finally {
  server.kill();
}
