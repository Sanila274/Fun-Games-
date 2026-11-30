// Live room sync over free public MQTT brokers (no account needed).
// We connect to two brokers at once and send everything to both, so the
// game keeps working if one of them is down. Messages are de-duplicated.
//
// One phone is the "host": it applies every action and publishes the room
// state (retained, so late joiners and phones that wake up get it at once).
// If the host's phone goes quiet, the next online player takes over.

/* global mqtt */

export const DEFAULT_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];
const TOPIC_ROOT = 'fungames-sanila274/v1/';
const PING_MS = 4000;
const HOST_DEAD_MS = 13000;

const uid = (n = 10) => {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  const r = crypto.getRandomValues(new Uint8Array(n));
  for (const x of r) s += a[x % a.length];
  return s;
};
export { uid };

export function brokerList() {
  const p = new URLSearchParams(location.search).get('broker');
  return p ? p.split(',') : DEFAULT_BROKERS;
}

export class Room {
  /**
   * @param {string} code room code
   * @param {string} myId this player's id
   * @param {object} handlers {reduce(state, action) => bool, tick(state, now) => bool, onState(state), onStatus(s)}
   */
  constructor(code, myId, handlers) {
    this.code = code;
    this.me = myId;
    this.h = handlers;
    this.base = TOPIC_ROOT + code;
    this.state = null;
    this.clients = [];
    this.seen = new Map(); // message id -> time (dedupe)
    this.lastPing = new Map(); // player id -> local time of last ping
    this.mySeq = Number(store.get(`seq:${code}:${myId}`) || 0);
    this.pending = []; // my actions not yet confirmed by the host
    this.offset = 0; // host clock - my clock
    this.connected = 0;
    this.startedAt = Date.now();
    this.timers = [];
    this.closed = false;
  }

  connect() {
    for (const url of brokerList()) {
      let c;
      try {
        c = mqtt.connect(url, {
          clientId: 'fg_' + uid(12),
          clean: true,
          keepalive: 30,
          reconnectPeriod: 2000,
          connectTimeout: 10000,
          resubscribe: true,
        });
      } catch (e) {
        continue;
      }
      c._ok = false;
      c.on('connect', () => {
        c._ok = true;
        this.quietUntil = Date.now() + 1500; // listen for newer state before speaking as host
        c.subscribe(this.base + '/#', { qos: 1 });
        this._status();
        this._ping();
        setTimeout(() => this._flush(), 1600);
      });
      c.on('close', () => { c._ok = false; this._status(); });
      c.on('offline', () => { c._ok = false; this._status(); });
      c.on('error', () => {});
      c.on('message', (topic, buf) => this._onMessage(topic, buf));
      this.clients.push(c);
    }
    this.timers.push(setInterval(() => this._ping(), PING_MS));
    this.timers.push(setInterval(() => this._loop(), 1000));
    document.addEventListener('visibilitychange', this._vis = () => {
      if (document.visibilityState === 'visible') {
        this.quietUntil = Date.now() + 1500;
        this._ping();
        setTimeout(() => this._flush(), 1600);
      }
    });
  }

  close() {
    this.closed = true;
    this.timers.forEach(clearInterval);
    document.removeEventListener('visibilitychange', this._vis);
    for (const c of this.clients) try { c.end(true); } catch (e) {}
    this.clients = [];
  }

  get online() { return this.clients.some((c) => c._ok); }
  isHost() { return this.state && this.state.hostId === this.me; }
  now() { return Date.now() + (this.isHost() ? 0 : this.offset); }

  isOnline(pid) {
    if (pid === this.me) return this.online;
    const t = this.lastPing.get(pid);
    return !!t && Date.now() - t < HOST_DEAD_MS;
  }

  _status() {
    const n = this.clients.filter((c) => c._ok).length;
    if (n !== this.connected) { this.connected = n; this.h.onStatus && this.h.onStatus(n); }
  }

  _pub(sub, obj, retain = false) {
    obj.mid = obj.mid || uid(12);
    const s = JSON.stringify(obj);
    for (const c of this.clients) {
      if (c._ok) c.publish(this.base + sub, s, { qos: 1, retain });
    }
    return obj.mid;
  }

  _dupe(mid) {
    if (!mid) return false;
    if (this.seen.has(mid)) return true;
    this.seen.set(mid, Date.now());
    if (this.seen.size > 600) {
      const cut = Date.now() - 60000;
      for (const [k, t] of this.seen) if (t < cut) this.seen.delete(k);
    }
    return false;
  }

  _onMessage(topic, buf) {
    let m;
    try { m = JSON.parse(buf.toString()); } catch (e) { return; }
    const sub = topic.slice(this.base.length);
    if (sub === '/state') {
      if (!m || !m.room) return;
      this._acceptState(m);
      return;
    }
    if (this._dupe(m.mid)) return;
    if (sub === '/ping') {
      if (m.from) this.lastPing.set(m.from, Date.now());
      return;
    }
    if (sub === '/act') {
      if (m.from) this.lastPing.set(m.from, Date.now());
      if (this.isHost()) this._apply(m);
    }
  }

  _newer(a, b) {
    if (!b) return true;
    if (a.epoch !== b.epoch) return a.epoch > b.epoch;
    return a.v > b.v;
  }

  _acceptState(m) {
    const st = m.room;
    if (!this._newer(st, this.state)) return;
    if (st.hostId !== this.me && typeof m.now === 'number') this.offset = m.now - Date.now();
    if (st.hostId) this.lastPing.set(st.hostId, Math.max(this.lastPing.get(st.hostId) || 0, Date.now() - 1000));
    this.state = st;
    this._prunePending();
    this.h.onState(this.state);
  }

  _prunePending() {
    const done = (this.state && this.state.seqs && this.state.seqs[this.me]) || 0;
    this.pending = this.pending.filter((a) => a.seq > done);
  }

  /** Create a brand new room (this phone becomes host). */
  create(initialState) {
    initialState.hostId = this.me;
    initialState.epoch = 1;
    initialState.v = 1;
    this.state = initialState;
    this._publishState();
    this.h.onState(this.state);
  }

  _publishState() {
    if (Date.now() < (this.quietUntil || 0)) { this.dirty = true; return; }
    this.dirty = false;
    this._pub('/state', { room: this.state, now: Date.now() }, true);
  }

  /** Send an action. The host applies it and everybody gets the new state. */
  send(type, data = {}) {
    this.mySeq += 1;
    store.set(`seq:${this.code}:${this.me}`, this.mySeq);
    const a = { type, data, from: this.me, seq: this.mySeq, mid: uid(12), t: Date.now() };
    if (this.isHost()) {
      this._apply(a);
    } else {
      this.pending.push(a);
      this._pub('/act', a);
    }
  }

  _flush() {
    if (this.isHost()) {
      const p = this.pending; this.pending = [];
      p.forEach((a) => this._apply(a));
      if (this.state) this._publishState();
      return;
    }
    for (const a of this.pending) this._pub('/act', { ...a, mid: uid(12) });
  }

  _apply(a) {
    const st = this.state;
    if (!st) return;
    st.seqs = st.seqs || {};
    if (a.seq && a.seq <= (st.seqs[a.from] || 0)) return;
    let changed = false;
    try {
      changed = this.h.reduce(st, a, this.now());
    } catch (e) {
      console.error('action failed', a, e);
    }
    if (a.seq) { st.seqs[a.from] = a.seq; changed = true; }
    if (changed) this._commit();
  }

  _commit() {
    this.state.v += 1;
    this._publishState();
    this.h.onState(this.state);
  }

  _ping() {
    if (this.closed) return;
    this._pub('/ping', { from: this.me, t: Date.now() });
    this.lastPing.set(this.me, Date.now());
  }

  _loop() {
    if (this.closed || !this.online) return;
    const st = this.state;
    // resend unconfirmed actions now and then
    if (!this.isHost() && this.pending.length) {
      const old = this.pending.filter((a) => Date.now() - (a._sent || a.t) > 2500);
      old.forEach((a) => { a._sent = Date.now(); this._pub('/act', { ...a, mid: uid(12) }); });
    }
    if (st && this.isHost()) {
      if (this.dirty) this._publishState();
      let changed = false;
      try { changed = this.h.tick(st, this.now()); } catch (e) { console.error(e); }
      if (changed) this._commit();
      return;
    }
    // host election: if the host has gone quiet, the first online player takes over
    if (!st) return;
    const hostAlive = this.isOnline(st.hostId);
    if (hostAlive) return;
    if (Date.now() - this.startedAt < HOST_DEAD_MS) return; // give retained state time to arrive
    const listed = (st.players || []).map((p) => p.id);
    const cands = listed.filter((id) => id !== st.hostId && this.isOnline(id));
    const iAmListed = listed.includes(this.me);
    const pick = cands[0] || (iAmListed ? this.me : null);
    if (pick === this.me) {
      st.hostId = this.me;
      st.epoch += 1;
      st.v = 0;
      // my own pending actions can be applied right away
      const p = this.pending; this.pending = [];
      this._commit();
      p.forEach((a) => this._apply(a));
    }
  }
}

/** Small safe wrapper around localStorage. */
export const store = {
  get(k) { try { return localStorage.getItem('fg:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('fg:' + k, String(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('fg:' + k); } catch (e) {} },
};
