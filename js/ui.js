// Text helpers: language, bilingual blocks, pinyin ruby.
import { DATA } from './data.js';
import { store } from './net.js';

const HAN = /\p{Script=Han}/u;

export const L = {
  lang: store.get('lang') || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'),
  pyUI: store.get('pyUI') === '1',
};

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fill(s, vars) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
}

/** Chinese text with pinyin over every character. Placeholders like {name} are filled in without pinyin. */
export function ruby(zh, py, vars) {
  const syl = (py || '').split(' ');
  let i = 0;
  let out = '';
  const parts = zh.split(/(\{\w+\})/);
  for (const part of parts) {
    const m = part.match(/^\{(\w+)\}$/);
    if (m && vars && m[1] in vars) { out += `<b class="var">${esc(vars[m[1]])}</b>`; continue; }
    for (const ch of part) {
      if (HAN.test(ch)) out += `<ruby>${ch}<rt>${esc(syl[i++] || '')}</rt></ruby>`;
      else out += esc(ch);
    }
  }
  return out;
}

/** Interface text in the chosen language (HTML). */
export function T(key, vars) {
  const o = DATA.ui[key];
  if (!o) return esc(key);
  return tx(o, vars);
}

/** Pick the chosen language from a {en, zh, py} object (interface style). */
export function tx(o, vars) {
  if (!o) return '';
  if (L.lang === 'zh') {
    if (L.pyUI) return `<span class="zhui">${ruby(o.zh, o.py, vars)}</span>`;
    return esc(fill(o.zh, vars));
  }
  return esc(fill(o.en, vars));
}

/** Plain text (no HTML) in the chosen language, for attributes. */
export function plain(o, vars) {
  if (typeof o === 'string') o = DATA.ui[o];
  if (!o) return '';
  return fill(L.lang === 'zh' ? o.zh : o.en, vars);
}

/** Card text: always BOTH languages, Chinese with pinyin. The chosen language goes first. */
export function B(o, vars, cls = '') {
  if (!o) return '';
  const en = `<span class="en">${esc(fill(o.en, vars))}</span>`;
  const zh = `<span class="zh" lang="zh">${ruby(o.zh, o.py, vars)}</span>`;
  return `<span class="bi ${cls}">${L.lang === 'zh' ? zh + en : en + zh}</span>`;
}

/** Small inline bilingual label (one line each). */
export function Bs(o, vars) { return B(o, vars, 'small'); }
