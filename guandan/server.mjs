// Run with: node guandan/server.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newMatch, deal, play, pass, classify, beats, choiceKey, tributeCard, tributeChoices, finishTribute } from './engine.mjs';
import { aiStep } from './ai.mjs';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const rooms = new Map();
const tokens = new Map();
function queueAI(room) {
  if (room.aiTimer) return;
  const g = room.game;
  const aiSeat = g.phase === 'play' && room.players[g.turn]?.ai ? g.turn :
    g.phase === 'tribute' ? room.players.findIndex((p, seat) => p?.ai && tributeChoices(g, seat).length) : -1;
  if (aiSeat < 0) return;
  room.aiTimer = setTimeout(() => {
    room.aiTimer = null;
    try { if (aiStep(room.game, aiSeat)) room.version++; }
    catch (e) { console.error('AI turn failed', room.code, e); }
    queueAI(room);
  }, 650);
}
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };
const codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const port = Number(process.argv[2] || process.env.PORT || 8080);
const freshCode = () => {
  let code;
  do { code = Array.from(randomBytes(5), (n) => codeChars[n % codeChars.length]).join(''); } while (rooms.has(code));
  return code;
};
const newToken = () => randomBytes(32).toString('hex');
const error = (message, status = 400) => Object.assign(new Error(message), { status });
const send = (res, status, data) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(data));
};
async function body(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 16000) throw error('Request too large', 413);
  }
  try { return JSON.parse(raw || '{}'); } catch { throw error('Invalid JSON'); }
}
function auth(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  const identity = tokens.get(token);
  if (!identity) throw error('Join the room again', 401);
  const room = rooms.get(identity.code);
  if (!room || room.players[identity.seat]?.token !== token) throw error('Room expired', 401);
  room.players[identity.seat].seen = Date.now();
  return { room, seat: identity.seat };
}
function view(room, seat) {
  const g = room.game;
  return {
    code: room.code, seat, phase: g.phase, version: room.version,
    players: room.players.map((p, i) => p && ({ seat: i, name: p.name, ai: !!p.ai, online: p.ai || Date.now() - p.seen < 12000 })),
    game: {
      phase: g.phase, deal: g.deal, levels: g.levels, level: g.level,
      hand: g.hands[seat], counts: g.hands.map((h) => h.length),
      finish: g.finish, top: g.top, turn: g.turn, passed: g.passed,
      history: g.history.slice(-12), promotion: g.promotion || null,
      winner: g.winner, tribute: g.tribute && {
        phase: g.tribute.phase, donors: g.tribute.donors || [], recipients: g.tribute.recipients || [],
        winner: g.tribute.winner, leader: g.tribute.leader,
        offered: Object.keys(g.tribute.offered || {}).map(Number),
        returned: Object.keys(g.tribute.returned || {}).map(Number),
        pairs: g.tribute.phase === 'done' ? g.tribute.pairs : undefined,
      },
      tributeChoices: tributeChoices(g, seat),
    },
  };
}
function makePlayer(room, name, seat) {
  const token = newToken();
  room.players[seat] = { name, token, seen: Date.now(), actions: new Set() };
  tokens.set(token, { code: room.code, seat });
  room.version++;
  return { token, ...view(room, seat) };
}
function selected(room, seat, ids) {
  if (!Array.isArray(ids) || !ids.length || ids.length > 8 || new Set(ids).size !== ids.length) return [];
  const g = room.game;
  const cards = ids.map((id) => g.hands[seat].find((c) => c.id === id));
  if (cards.some((c) => !c)) return [];
  return classify(cards, g.level).map((o) => ({ ...o, key: choiceKey(o), beats: beats(o, g.top?.combination) }));
}
async function api(req, res, path) {
  if (req.method === 'GET' && path === '/api/guandan/health') return send(res, 200, { ok:true });
  if (req.method === 'POST' && path === '/api/guandan/create') {
    const data = await body(req);
    const name = String(data.name || '').trim().slice(0, 16);
    if (!name) throw error('Enter your name');
    const room = { code: freshCode(), players: [null,null,null,null], game: newMatch(), version: 0 };
    rooms.set(room.code, room);
    return send(res, 200, makePlayer(room, name, 0));
  }
  if (req.method === 'POST' && path === '/api/guandan/join') {
    const data = await body(req);
    const name = String(data.name || '').trim().slice(0, 16);
    const code = String(data.code || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!name) throw error('Enter your name');
    const room = rooms.get(code);
    if (!room) throw error('Room not found', 404);
    if (room.game.phase !== 'ready') throw error('Game already started');
    const seat = room.players.findIndex((p) => !p);
    if (seat < 0) throw error('Room is full');
    return send(res, 200, makePlayer(room, name, seat));
  }
  const { room, seat } = auth(req);
  if (req.method === 'GET' && path === '/api/guandan/state') return send(res, 200, view(room, seat));
  if (req.method === 'POST' && path === '/api/guandan/options') {
    const data = await body(req);
    return send(res, 200, { options: selected(room, seat, data.ids) });
  }
  if (req.method === 'POST' && path === '/api/guandan/action') {
    const data = await body(req);
    const actionId = String(data.id || '');
    if (!/^[\w-]{8,80}$/.test(actionId)) throw error('Invalid action ID');
    const seen = room.players[seat].actions;
    if (seen.has(actionId)) return send(res, 200, view(room, seat));
    const g = room.game;
    switch (data.type) {
      case 'addAi': {
        if (seat !== 0 || g.phase !== 'ready') throw error('Only the host can add AI before starting');
        const empty = room.players.findIndex((p) => !p);
        if (empty < 0) throw error('Room is full');
        room.players[empty] = { name:'AI ' + empty, ai:true, seen:Date.now(), actions:new Set() };
        break;
      }
      case 'removeAi': {
        if (seat !== 0 || g.phase !== 'ready' || !Number.isInteger(data.seat) || !room.players[data.seat]?.ai) throw error('Cannot remove this player');
        room.players[data.seat] = null;
        break;
      }
      case 'start':
        if (seat !== 0 || room.players.some((p) => !p) || g.phase !== 'ready') throw error('Need four players and the host to start');
        deal(g); break;
      case 'next':
        if (g.phase !== 'result') throw error('Wait for the next deal');
        deal(g); break;
      case 'play':
        play(g, seat, data.ids, data.choice); break;
      case 'pass':
        pass(g, seat); break;
      case 'tribute':
        tributeCard(g, seat, data.cardId); break;
      case 'continue':
        finishTribute(g); break;
      default: throw error('Unknown action');
    }
    seen.add(actionId);
    if (seen.size > 200) seen.delete(seen.values().next().value);
    room.version++;
    queueAI(room);
    return send(res, 200, view(room, seat));
  }
  throw error('Not found', 404);
}
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/guandan/')) return await api(req, res, url.pathname);
    if (req.method !== 'GET' && req.method !== 'HEAD') throw error('Not found', 404);
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = resolve(root, '.' + path);
    if (file !== root && !file.startsWith(root + sep)) throw error('Not found', 404);
    const bytes = await readFile(file);
    res.writeHead(200, { 'content-type': (mime[extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'x-content-type-options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch (e) {
    if (req.url?.startsWith('/api/')) return send(res, e.status || 400, { error: e.message || 'Request failed' });
    res.writeHead(e.status || 404); res.end('Not found');
  }
});
server.listen(port, () => console.log('Guandan + Fun Games on http://localhost:' + port));
