/* Urlaubspackliste – Daten in Dropbox (App-Ordner der Wohnmobil-Checkliste), Seite auf GitHub Pages */
'use strict';

const DROPBOX_APP_KEY = '9wwhq5jwa3tjcf4';
const DATA_PATH = '/urlaubspackliste.json';
const SOURCE_PATH = '/listen.json';
const TPL = 'vorlage'; // Vorlage für neue Listen: liegt bei den Listen, gehört zu keiner Gruppe (daher nicht in der Übersicht) // Wohnmobil-Checkliste: einmalige Übernahme der „Packliste unsere Sachen“
const LS = 'urlaub.';

/* ---------- Hilfen ---------- */
const $ = (s, r = document) => r.querySelector(s);
/* Webadressen in freiem Text antippbar machen */
const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)\]])/gi;
const linkHref = u => /^https?:/i.test(u) ? u : 'https://' + u;
const linkify = t => esc(t).replace(/(?:https?:\/\/|www\.)[^\s<>"]+?(?=[.,;:!?)\]]*(?:\s|$))/gi, m => { const raw = m.replace(/&amp;/g, '&'); return `<a href="${esc(linkHref(raw))}" target="_blank" rel="noopener">${m}</a>`; });
const linkShort = u => u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/[/?#].*$/, '');
const notesLinks = t => { const us = [...new Set(String(t || '').match(URL_RE) || [])]; return us.length ? `<div class="tnotelinks">${us.map(u => `<a class="tlink" href="${esc(linkHref(u))}" target="_blank" rel="noopener">${I.link || ''}${esc(linkShort(u))}</a>`).join('')}</div>` : ''; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
function lsGet(k, d) { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
function lsDel(k) { try { localStorage.removeItem(LS + k); } catch (e) {} }
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}
const PEOPLE = { J: 'Jörg', A: 'Anne', B: 'Beide' };
const RESP_CYCLE = ['J', 'A', 'B', ''];
const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
const fmtDate = iso => { const d = new Date(iso); return `${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtTime = ts => new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/* ---------- Icons ---------- */
const I = {
  user: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mail: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6h17v12h-17zM3.5 6.5l8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="currentColor"/></svg>',
  camera: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  file: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h7.5l4 4v13h-11.5zM13.5 3.5V8h4.5M9.5 12.5h5M9.5 16h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mappin: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  train: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10a2.5 2.5 0 0 1 2.5 2.5v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V6A2.5 2.5 0 0 1 7 3.5zM4.5 11h15M8.5 15h.01M15.5 15h.01M8 18l-2 3M16 18l2 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  walk: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 5.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM10 21l2-6.5 2.5 2.5v4M9 11.5l1.5-3.5 3 1 2 3.5 2.5 1M10.5 8 7 10v3.5M12 14.5l1.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  metro: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 16.5V8l4 5 4-5v8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bus: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12A2.5 2.5 0 0 1 20.5 6v11.5h-17V6A2.5 2.5 0 0 1 6 3.5zM3.5 12h17M3.5 7.5h17M7.5 17.5V20M16.5 17.5V20M7.5 14.8h.01M16.5 14.8h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  admit: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8V6.5h17V8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v1.5h-17V16a2 2 0 0 0 0-4 2 2 0 0 0 0-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 8.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="currentColor"/></svg>',
  ticket: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8V6.5h17V8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v1.5h-17V16a2 2 0 0 0 0-4 2 2 0 0 0 0-4zM14.5 6.5v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  note: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h9l3.5 3.5v13.5H6zM9 10h6.5M9 13.5h6.5M9 17h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  route: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  link: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  money: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14.9 9.6A3.3 3.3 0 1 0 14.9 14.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.4 11.3h4.4M8.4 12.9h4.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  cal: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  advent: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="9.1" y="8.4" width="2.4" height="8" rx=".6" fill="currentColor" opacity=".7"/><rect x="12.5" y="8.4" width="2.4" height="8" rx=".6" fill="currentColor" opacity=".7"/><path d="M10.3 7.4c-1.2-1.1-1.1-2.6 0-3.9 1.1 1.3 1.2 2.8 0 3.9zM13.7 7.4c-1.2-1.1-1.1-2.6 0-3.9 1.1 1.3 1.2 2.8 0 3.9z" fill="currentColor" opacity=".7"/><path d="M2.5 18.5c0-1.8 4.3-3.2 9.5-3.2s9.5 1.4 9.5 3.2-4.3 3.2-9.5 3.2-9.5-1.4-9.5-3.2z" fill="none" stroke="currentColor" stroke-width="2.8"/><rect x="5" y="10.2" width="2.8" height="8.6" rx=".7" fill="currentColor"/><rect x="16.2" y="10.2" width="2.8" height="8.6" rx=".7" fill="currentColor"/><path d="M6.4 9.2c-1.2-1.1-1.1-2.6 0-3.9 1.1 1.3 1.2 2.8 0 3.9zM17.6 9.2c-1.2-1.1-1.1-2.6 0-3.9 1.1 1.3 1.2 2.8 0 3.9z" fill="currentColor"/></svg>',
  gift: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="8.5" width="17" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 12.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.5M12 8.5V21M12 8.5c-1-2.8-2.6-4.5-4.3-4.5A1.9 1.9 0 0 0 7.7 8C9 8.5 10.6 8.5 12 8.5zM12 8.5c1-2.8 2.6-4.5 4.3-4.5a1.9 1.9 0 0 1 0 4c-1.3.5-2.9.5-4.3.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  island: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c1.8-2.6 4.6-4 7.5-4s5.7 1.4 7.5 4M12.5 12.6c.2-2.8-.2-5.3-1.2-7.6M11.3 5C9.8 3.6 7.5 3.4 6 4.5c1.6 0 2.9.4 3.8 1.3M11.3 5c1.3-1.6 3.6-2 5.3-1.1-1.6.2-2.8.8-3.6 1.8M2.5 20c1.6 0 1.6-1.3 3.2-1.3s1.6 1.3 3.2 1.3 1.6-1.3 3.1-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.1-1.3 1.6 1.3 3.2 1.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lighthouse: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 8h5l1.5 12H8zM10 8V6.5a2 2 0 0 1 4 0V8M12 3v1.5M8.8 13.5h6.4M5 6l2.5 1M19 6l-2.5 1M5.5 21h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sea: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9c1.6 0 1.6-1.5 3.2-1.5S7.3 9 8.9 9s1.6-1.5 3.1-1.5S13.6 9 15.2 9s1.6-1.5 3.1-1.5S19.9 9 21.5 9M2.5 13.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5M2.5 18c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.1-1.5 1.6 1.5 3.2 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  beach: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 15.5-2.8zM11.8 9.7 15 20M3 20.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  boat: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M12 4l6.5 10H12M10 6.5 5.5 14H10M3.5 17.5h17l-2 3h-13zM3 21.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  palm: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.5c0 4 .8 8 1.8 11.5M12 9.5C10 6 6.5 5.5 4 7c2.5-.2 4.5.5 5.5 2M12 9.5c2-3.5 5.5-4 8-2.5-2.5-.2-4.5.5-5.5 2M12 9.5C11 6 12.5 3.5 15 3M12 9.5c-1.5-2.5-4-3.5-6.5-3M7 21h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  suitcase: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7M9 7v12.5M15 7v12.5M7 19.5V21M17 19.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plane: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3.8c0-1 .7-1.8 1.5-1.8s1.5.8 1.5 1.8V9l7 4.2v2l-7-2.2v4.8l2.2 1.7V21L12 20l-3.7 1v-1.5l2.2-1.7V13l-7 2.2v-2L10.5 9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  city: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V9l5-3v15M10 21V4l7 3v14M19 21V12h-2M13 9h1M13 12h1M13 15h1M7 12h1M7 15h1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mountain: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 20 9 8l4 7 2.5-4 6 9zM7 12.5l2 1.5 2-1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refresh: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  select: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5l1.8 1.8L9 5M4 12.5l1.8 1.8L9 11M4 18.5l1.8 1.8L9 17M12 7h8M12 13h8M12 19h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copy: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wrench: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5zM14.5 6.5l3-3a4 4 0 0 1 3 3l-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cart: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.5" fill="currentColor"/><circle cx="17" cy="19.5" r="1.5" fill="currentColor"/></svg>',
  paw: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="4.5" ry="3.8" fill="currentColor"/><circle cx="6" cy="10.5" r="2" fill="currentColor"/><circle cx="18" cy="10.5" r="2" fill="currentColor"/><circle cx="9.3" cy="6.5" r="2" fill="currentColor"/><circle cx="14.7" cy="6.5" r="2" fill="currentColor"/></svg>',
  flag: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bike: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="16" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="16" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 16l4-7h6l2 7M10 9l-1.5-3H6M12 16l4-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  drop: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  flame: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-1.5 2-2 3.5-2 5-1-1-1.6-2-1.8-3C8 9 6 11.5 6 15a6 6 0 0 0 6 6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  bolt: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  key: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 12l9-9M16 7l3 3M18 5l2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  medic: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 6V4.5h6V6M12 10v6M9 13h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  awning: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 5l2 7h14l2-7M7 12v7M17 12v7M5 12c0 1.5 1 2 2 2s2-.5 2-2c0 1.5 1 2 2 2s2-.5 2-2c0 1.5 1 2 2 2s2-.5 2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  window: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2"/></svg>',
  door: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="14.5" cy="12" r="1.2" fill="currentColor"/></svg>',
  lock: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  step: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h6v-5h6v-5h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  support: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M7 6v10M17 6v10M4 20h6M14 20h6M7 16l-2 4M7 16l2 4M17 16l-2 4M17 16l2 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plug: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8zM12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tire: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5" stroke="currentColor" stroke-width="2"/></svg>',
  light: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fridge: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10h12M9 6v2M9 13v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  trash: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cabinet: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 9h16M4 15h16M10 6h4M10 12h4M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  toilet: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h6v7H7zM5 10h14a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6zM9 16l-1 5h8l-1-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  fan: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 10.2C11 6 12.5 3 15 3.5c2.3.5 1.6 4-3 6.7M13.8 12c4.2-1 7.2.5 6.7 3-.5 2.3-4 1.6-6.7-3M12 13.8c1 4.2-.5 7.2-3 6.7-2.3-.5-1.6-4 3-6.7M10.2 12C6 13 3 11.5 3.5 9c.5-2.3 4-1.6 6.7 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  wedge: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18L21 9 3 19zM9 15.7l1.5 3.3M14 12.9l2 6.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  fuel: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 3v6.5a1.5 1.5 0 0 0 3 0V8l-3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  oil: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h4l2-2h4l6-2-5 7v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2v-5zM7 10V7h4M20.5 15.5c0 1-.7 1.7-1.5 1.7s-1.5-.7-1.5-1.7c0-.8 1.5-2.7 1.5-2.7s1.5 1.9 1.5 2.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  canister: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21h12a1 1 0 0 0 1-1V8l-4-4H9L5 8v12a1 1 0 0 0 1 1zM9 4V2.5h4V4M8 12h8M8 16h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wiper: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18a13 13 0 0 1 18 0M12 18l5-9M16 10l2.5 1.2M9 6.5c0 .9-.7 1.6-1.5 1.6S6 7.4 6 6.5c0-.8 1.5-2.5 1.5-2.5S9 5.7 9 6.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gasbottle: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9zM10 4V2.5h4V4M9.5 4h5M7 12h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  waste: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s5 5.5 5 9a5 5 0 0 1-10 0c0-3.5 5-9 5-9zM12 10v5M9.8 13l2.2 2.2 2.2-2.2M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gauge: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a8 8 0 1 1 16 0M12 17l4-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.6" fill="currentColor"/><path d="M4 20h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  nav: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 19.5 21 12 17l-7.5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  plant: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14h8l-1 7H9zM12 14V9M12 11c-3 0-5-2-5-5 3 0 5 2 5 5zM12 9c0-3 2-5 5-5 0 3-2 5-5 5z"/></g></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></g></svg>',
  tap: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h10a3 3 0 0 1 3 3v2M9 9V6M6 6h6M17 18c0 1-.7 1.8-1.5 1.8S14 19 14 18c0-.9 1.5-2.5 1.5-2.5S17 17.1 17 18z"/></g></svg>',
  bottle: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4v3l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3zM8 13h8"/></g></svg>',
  roll: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="7" cy="10" rx="3" ry="5"/><path d="M7 5h11v10H7M18 15v4H10"/></g></svg>',
  doc: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></g></svg>',
  map: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></g></svg>',
  box: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/></g></svg>',
  bowl: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18c0 4-4 7-9 7s-9-3-9-7zM8 21h8M9 8c0-1.5 1-2 1-3.5M14 8c0-1.5 1-2 1-3.5"/></g></svg>',
  dogfood: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h18l-2 6H5zM9.5 7.5l5 3"/><path d="M8.9 9.2a1.4 1.4 0 1 1-.8-2.4a1.4 1.4 0 1 1 2.6-.2M15.1 8.8a1.4 1.4 0 1 1 .8 2.4a1.4 1.4 0 1 1-2.6.2"/></g></svg>',
  leash: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21c0-5 4-6 6-9s1-7 4-8a2.5 2.5 0 1 1 2 4.5M3 21h6"/></g></svg>',
  blanket: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14h16"/></g></svg>',
  bed: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19V9M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="6.5" cy="12.5" r="1.5"/></g></svg>',
  shoe: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V10l4 1 2.5 2.5H14l5 1.5a2 2 0 0 1 2 2V18zM3 21h18"/></g></svg>',
  shirt: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c0 1.7-1.3 3-4 3S8 4.7 8 3z"/></g></svg>',
  umbrella: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 1-4 0"/></g></svg>',
  pill: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7"/></g></svg>',
  cream: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l-1 12H9zM10 15h4v4h-4zM11 19v2h2v-2"/></g></svg>',
  tooth: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3c-2 0-3 2-3 4 0 3 1 4 2 7s1 7 3 7 2-5 3-5 1 5 3 5 2-4 3-7 2-4 2-7c0-2-1-4-3-4s-3 1-5 1-3-1-5-1z"/></g></svg>',
  scissors: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 18M8 15.5L20 6"/></g></svg>',
  glasses: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="14" r="3.5"/><circle cx="17" cy="14" r="3.5"/><path d="M10.5 14h3M3.5 14L5 7M20.5 14L19 7"/></g></svg>',
  towel: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v15l-3-2-3 2-3-2-3 2zM6 8h12"/></g></svg>',
  bug: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14" rx="3" ry="5"/><path d="M12 9V6M9 5l3 1 3-1M9 12H4M15 12h5M9 16l-3 2M15 16l3 2"/></g></svg>',
  torch: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8v4l-2 3v11h-4V10L8 7zM8 7h8M12 13v2"/></g></svg>',
  headphones: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z"/></g></svg>',
  laptop: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14v10H5zM2 19h20l-2-4H4z"/></g></svg>',
  dice: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></g></svg>',
  binoculars: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="16" r="4"/><circle cx="17" cy="16" r="4"/><path d="M9.5 9h5M5 13V5h4v8M15 13V5h4v8"/></g></svg>',
  gem: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l3 6-9 12L3 9zM3 9h18M9 3l3 6 3-6M12 9v12"/></g></svg>',
  coffee: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3"/></g></svg>',
  cheese: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18l18-6v8H3zM3 18v-4l11-7 7 5"/><circle cx="9" cy="17" r="1.2"/><circle cx="15" cy="16.5" r="1"/></g></svg>',
  jar: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h10v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM6 4h12v4H6zM10 13h4"/></g></svg>',
  apple: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8c-2-1-5-1-6 2s0 8 3 10c1 .8 2 .8 3 0 1 .8 2 .8 3 0 3-2 4-7 3-10s-4-3-6-2zM12 8c0-2 1-3.5 3-5"/></g></svg>',
  egg: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10z"/></g></svg>',
  beer: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h10v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM16 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M6 8a3 3 0 0 1 5-2 3 3 0 0 1 5 2M9.5 12v5M12.5 12v5"/></g></svg>',
  wine: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8v5a4 4 0 0 1-8 0zM12 12v9M8 21h8M8 6h8"/></g></svg>',
  pot: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h2M20 10h2M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/></g></svg>',
  bikini: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2.5v2M17 2.5v2M3.5 10.5L7 4.5l4 6zM13 10.5l4-6 3.5 6zM11 10.5h2"/><path d="M4 14.5h16l-6.5 4.5L12 20.5 10.5 19z"/></g></svg>',
  rainshirt: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8.5l-4 2.3 1.6 3.2 2.4-.8V22h6v-8.8l2.4.8 1.6-3.2-4-2.3c0 1.3-1 2.3-3 2.3s-3-1-3-2.3z"/><path d="M5.5 4.6c0 .8-.6 1.4-1.2 1.4S3.1 5.4 3.1 4.6c0-.8 1.2-2 1.2-2s1.2 1.2 1.2 2zM20.9 4.6c0 .8-.6 1.4-1.2 1.4s-1.2-.6-1.2-1.4c0-.8 1.2-2 1.2-2s1.2 1.2 1.2 2zM13.2 4.1c0 .8-.6 1.4-1.2 1.4s-1.2-.6-1.2-1.4c0-.8 1.2-2 1.2-2s1.2 1.2 1.2 2z"/></g></svg>',
  list: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4.5" cy="6" r="1.4" fill="currentColor"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor"/><circle cx="4.5" cy="18" r="1.4" fill="currentColor"/></svg>',
  edit: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  vwalze: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5h8M8 19.5h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="3.5" y="8.5" width="17" height="7" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  vliste: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5H20M9.5 12H20M9.5 18.5H20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g fill="currentColor"><circle cx="5" cy="5.5" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="5" cy="18.5" r="1.7"/></g></svg>',
  info: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor"/></svg>',
  chev: '<svg class="chev" width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.5 1.5 6.5 7l-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tick: (s = 14, c = '#fff', w = 2.4) => `<svg width="${s}" height="${s}" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  handle: '<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M2 2h16M2 7h16M2 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  arrow: '<svg width="10" height="18" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  van: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13V8a2 2 0 0 1 2-2h11l5 5v2M3 13v4h2m16-4v4h-2M7 17h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="17.5" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  bag: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 12h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  go: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tent: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M6 20l6-14 6 14M12 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  snow: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  water: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5h4v2h-4zM10 4.5 8.5 7v13a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V7L14 4.5M8.5 11c1.2.8 2.3.8 3.5 0s2.3-.8 3.5 0"/><circle cx="12" cy="16" r="1.2"/></g></svg>',
  spirits: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14l-1.6 13.2a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8zM5.8 12.5h12.4M9.5 9.5l3-1 1 3-3 1z"/></g></svg>',
  nuts: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5V3M5 11c0-3.5 3-6 7-6s7 2.5 7 6zM6 11h12c0 5-2.7 9.5-6 9.5S6 16 6 11z"/></g></svg>',
  choco: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M12 3v8.5M6 7.5h12M6 12.5l2-1.5 2 1.5 2-1.5 2 1.5 2-1.5 2 1.5"/></g></svg>',
  capsule: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17h16v2H4zM5.5 17l3-9h7l3 9M8.5 8c.5-2 2-3 3.5-3s3 1 3.5 3"/></g></svg>',
  can: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6.5C5 5.1 8.1 4 12 4s7 1.1 7 2.5v11c0 1.4-3.1 2.5-7 2.5s-7-1.1-7-2.5zM5 6.5C5 7.9 8.1 9 12 9s7-1.1 7-2.5M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></g></svg>',
  milk: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9M7 9l2-4h6l2 4zM9 5V3h6v2M12 12.5s-1.8 2-1.8 3.2a1.8 1.8 0 0 0 3.6 0c0-1.2-1.8-3.2-1.8-3.2z"/></g></svg>',
  sandwich: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9c0-2.5 3.5-4 8-4s8 1.5 8 4zM3.5 12.5c1.4 0 1.4-1 2.8-1s1.4 1 2.8 1 1.4-1 2.9-1 1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.9 1M4 15.5h16v2.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/></g></svg>',
  honey: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9h12v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM5.5 5h13v4h-13zM9 9v2.5a1 1 0 0 0 2 0V9M12 13.2l2 1.15v2.3L12 17.8l-2-1.15v-2.3z"/></g></svg>',
  pyjama: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3-4 4z"/><path d="M12.6 12a2.6 2.6 0 1 0 2.4 3.8 2.1 2.1 0 0 1-2.4-3.8z"/></g></svg>',
  washer: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7.5 5.3h.01M10.5 5.3h.01"/><circle cx="12" cy="14" r="4"/></g></svg>',
  laundrybag: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7c-2.5 3-4 6-4 9a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5c0-3-1.5-6-4-9zM8 7h8M9 7 7.5 3.5h9L15 7M12 7v3.5"/></g></svg>',
  bedding: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13a2 2 0 0 1 0 4H4zM4 9h13a2 2 0 0 1 0 4H4zM4 13h13a2 2 0 0 1 0 4H4zM3 20h18"/></g></svg>',
  pillow: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6c2 1 4 1 7 1s5 0 7-1c1 2 1 4 1 6s0 4-1 6c-2-1-4-1-7-1s-5 0-7 1c-1-2-1-4-1-6s0-4 1-6z"/></g></svg>',
  bathrobe: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3 4.5 6 4 13h3v8h10v-8h3l-.5-7L15 3M9 3l3 6 3-6M12 9v12M7 13h10"/></g></svg>',
  slippers: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3c2 0 3 2 3 4.5 0 2-1 3.5-1 6 0 1.5.7 2.5.7 3.5a2.7 2.7 0 0 1-5.4 0c0-1 .7-2 .7-3.5 0-2.5-1-4-1-6C4.5 5 5.5 3 7.5 3zM16.5 4.5c2 0 3 2 3 4.5 0 2-1 3.5-1 6 0 1.5.7 2.5.7 3.5a2.7 2.7 0 0 1-5.4 0c0-1 .7-2 .7-3.5 0-2.5-1-4-1-6 0-2.5 1-4.5 3-4.5zM4.6 8.5h5.8M13.6 10h5.8"/></g></svg>',
  deo: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9h8v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1zM8 9c0-1.5 1-2.5 2-2.5h4c1 0 2 1 2 2.5M10.5 6.5V4h3v2.5M16.5 3.5h.01M18.5 2.5h.01M18.5 5h.01"/></g></svg>',
  nailpolish: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4v6h-4zM7.5 9h9v10a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2zM10.5 13v4"/></g></svg>',
  careset: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M10 5h4M4 9.5h16v3H4zM5 12.5h14v5.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/></g></svg>',
  shampoo: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1zM10 9V7h4v2M12 7V4h4M7 14h10"/></g></svg>',
  dryer: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 9a5 5 0 0 1-5 5H5.5A1.5 1.5 0 0 1 4 12.5v-7A1.5 1.5 0 0 1 5.5 4H14a5 5 0 0 1 5 5zM10 14l1.5 7h3l-1-7"/><circle cx="14" cy="9" r="2"/></g></svg>',
  brush: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16v3H4zM6 15v4M9 15v4M12 15v4M15 15v4M18 15v4M8 12V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3"/></g></svg>',
  dishsoap: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 8V5.5L12 3l1.5 2.5V8M9 8h6v3l-1 2 1 2v4a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-4l1-2-1-2z"/><circle cx="18.5" cy="5.5" r="1.8"/><circle cx="18.5" cy="11" r="1.2"/></g></svg>',
  swab: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 16.5l9-9"/><ellipse cx="5.5" cy="18.5" rx="3" ry="1.8" transform="rotate(-45 5.5 18.5)"/><ellipse cx="18.5" cy="5.5" rx="3" ry="1.8" transform="rotate(-45 18.5 5.5)"/></g></svg>',
  lintroller: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="6" rx="2"/><path d="M9 3v6M12 9v3M10.5 12h3v9h-3z"/></g></svg>',
  shaver: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="5" rx="1.5"/><path d="M10 3v5M14 3v5M7 8h10v10a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><circle cx="12" cy="14" r="1.5"/></g></svg>',
  snore: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8c0 7.5 3.5 12.5 8 12.5s8-5 8-12.5M8 8c0 4.5 1.7 8 4 8s4-3.5 4-8M4 8h4M16 8h4M10.5 2.5h3l-3 3h3"/></g></svg>',
  dog: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c3 0 5 2 5 5v4.5a5 5 0 0 1-10 0V9c0-3 2-5 5-5zM7 7.5C5 6 3 7 3.5 10s1.5 4 3.5 3.5M17 7.5c2-1.5 4-.5 3.5 2.5s-1.5 4-3.5 3.5M10 10.5h.01M14 10.5h.01M11 14.2h2M12 14.5v1.8"/></g></svg>',
  napf: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16l-1.5 7.5a1.5 1.5 0 0 1-1.5 1.2H7a1.5 1.5 0 0 1-1.5-1.2zM4 11c0-1.1 3.6-2 8-2s8 .9 8 2"/></g></svg>',
  scale: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 9.5a4 4 0 0 1 8 0zM12 9.5l1.5-2"/></g></svg>',
  muzzle: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 6h10a1 1 0 0 1 1 1v6a6 6 0 0 1-12 0V7a1 1 0 0 1 1-1zM10 6v12.7M14 6v12.7M6 11h12M6.5 7.5 3 4.5M17.5 7.5 21 4.5"/></g></svg>',
  collar: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="8.5" rx="8" ry="4.5"/><path d="M12 13v2"/><circle cx="12" cy="18" r="2.5"/></g></svg>',
  tickfork: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h4M6 3c-1 5-1 9 2 17M10 3c1 5 1 9-2 17M17 11V9.5M14 12l1 1M20 12l-1 1M14 16l1-1M20 16l-1-1"/><ellipse cx="17" cy="14" rx="2.2" ry="3"/></g></svg>',
  vaccpass: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 3v18M13.5 9v6M10.5 12h6"/></g></svg>',
  harness: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="4.5" ry="2.5"/><path d="M12 8.5v3.2"/><circle cx="12" cy="13" r="1.3"/><ellipse cx="12" cy="16.5" rx="7" ry="3.5"/></g></svg>',
  flexi: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="9" r="6"/><circle cx="10" cy="9" r="1.8"/><path d="M6 13.5 4 20h5l1-5M16 9h3v6"/><circle cx="19" cy="17" r="2"/></g></svg>',
  powerbank: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M13 7l-3 5h4l-3 5"/></g></svg>',
  cable: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5h3v3h-3zM9 5.5h6v6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM12 12.5V16a3 3 0 0 0 3 3h3a2 2 0 0 1 2 2v.5"/></g></svg>',
  tablet: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M12 18.5h.01"/></g></svg>',
  watch: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="6" width="11" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M17.5 10.5H19"/></g></svg>',
  idcard: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 10h4M14 14h4"/></g></svg>',
  wallet: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h11v3M4 7v11a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2M15 11h5v5h-5a2.5 2.5 0 0 1 0-5z"/></g></svg>',
  // Unterkunftsausstattung (nur dort verwendet, nicht in der Symbolauswahl der Packpunkte)
  shower: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V6a3 3 0 0 1 6 0M7.5 10h7a3.5 3.5 0 0 0-7 0zM8.5 13.5v1M11 13.5v1M13.5 13.5v1M8.5 17.5v1M11 17.5v1M13.5 17.5v1"/></g></svg>',
  sofa: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M4 10.5a2 2 0 0 1 2 2V14h12v-1.5a2 2 0 1 1 4 0V18H2v-5.5a2 2 0 0 1 2-2zM5 18v2M19 18v2"/></g></svg>',
  tv: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7M12 17v3.5"/></g></svg>',
  wifi: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.3a4.3 4.3 0 0 1 6 0M12 19.5h.01"/></g></svg>',
  stove: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M4 9h16M7.5 6.3h.01M11 6.3h.01M16.5 6.3h.01"/><rect x="7.5" y="12" width="9" height="5.5" rx="1"/></g></svg>',
  microwave: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2"/><rect x="5.5" y="8.5" width="9" height="7" rx="1"/><path d="M18 9h.01M18 12h.01M18 15h.01"/></g></svg>',
  kettle: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h9l1.5 12h-12zM9 8a2.5 2.5 0 0 1 5 0M16.3 10H18a2.5 2.5 0 0 1 2.5 2.5V16M7 9.5 4 8M8.5 16h6"/></g></svg>',
  toaster: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6H4zM8 9V5h8v4M6.5 18v2M17.5 18v2M16.5 13v2"/></g></svg>',
  dishwasher: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7.5 5.3h.01M16.5 5.3h.01M8 17h8M9 17v-3.5M12 17v-5M15 17v-3.5"/></g></svg>',
  table: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h18M5.5 9 4.5 19M18.5 9l1 10M9 9V6.5h6V9"/></g></svg>',
  mirror: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="9.5" rx="5.5" ry="6.5"/><path d="M12 16v4.5M8.5 20.5h7M10 8.5 12.5 6"/></g></svg>',
  heater: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7v11M8.3 7v11M12 7v11M15.8 7v11M19.5 7v11M4.5 9h15M4.5 16h15M6 18v2M18 18v2"/></g></svg>',
  parking: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.5 17V7.5h3.3a3 3 0 0 1 0 6H9.5"/></g></svg>',
  kid: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="6.5" r="3"/><path d="M12 9.5v6M7 11.5l5 1 5-1M12 15.5 9 20.5M12 15.5l3 5"/></g></svg>',
  wellness: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8v8M17 8v8M4 10v4M20 10v4M7 12h10"/></g></svg>',
  lift: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M12 3v18M7 11l1.3-2 1.2 2M14.6 13l1.3 2 1.2-2"/></g></svg>',
  access: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="4.8" r="1.6"/><path d="M10.5 8.5V14h5l2.5 5M10.5 10.8h4.5M8 12.3a4.7 4.7 0 1 0 6.3 6"/></g></svg>',
  nosmoke: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6M7 13h6M16 13h1M16.5 10c0-1.5-1.5-1-1.5-2.5"/></g></svg>',
};

/* ---------- Listen-Grundgerüst ---------- */
const LISTS = [
  { id: 'sommer', name: 'Sommerurlaub', group: 'Urlaub', icon: 'sun', done: 'Alles gepackt!' },
  { id: 'winter', name: 'Winterurlaub', group: 'Urlaub', icon: 'snow', done: 'Alles gepackt!' },
  { id: 'stadt', name: 'Städtetrip', group: 'Kurz unterwegs', icon: 'city', done: 'Alles gepackt!' },
  { id: 'wochenende', name: 'Wochenende', group: 'Kurz unterwegs', icon: 'home', done: 'Alles gepackt!' }
];
const GROUPS = ['Urlaub', 'Kurz unterwegs'];
/* Farben wie in der Ablage (Hintergrund, Symbol) und Symbole zur Auswahl */
const FARBEN = { // [Seitenhintergrund, Farbe, dunkel] – deutlich unterscheidbare Töne
  grau: ['#ECEBE7', '#6B6A65', '#45443F'], gruen: ['#E4F2D8', '#3F8A1F', '#2B6413'], petrol: ['#DBF2EF', '#0E8C82', '#086159'],
  blau: ['#E1ECFB', '#1F6FD1', '#134E99'], violett: ['#ECE8FD', '#6B52D6', '#4A35A8'], rosa: ['#FCE5EE', '#D23F7E', '#9C2A5C'],
  rot: ['#FCE4E1', '#D63A2F', '#9E2419'], rotbraun: ['#FDEBDB', '#E07415', '#A65208'], gelb: ['#FBF1CF', '#C29200', '#8A6700']
};
const ICONS = ['suitcase', 'money', 'gift', 'advent', 'sea', 'island', 'lighthouse', 'beach', 'boat', 'palm', 'plane', 'city', 'mountain', 'van', 'go', 'tent', 'home', 'bag', 'cart', 'bike', 'snow', 'sun', 'drop', 'flame', 'bolt', 'wrench', 'key', 'medic', 'paw', 'flag', 'list'];
const ITEM_GROUPS = [ // Symbolauswahl für Packpunkte: Gruppen, darin [Symbol-ID, 'Name, Suchbegriffe']. IDs nie ändern – sie stehen so in den Listen.
  ['Kleidung und Wäsche', [
    ['shirt', 'T-Shirt, Hemd, Oberteil, Kleidung, Pulli'], ['pyjama', 'Schlafanzug, Pyjama, Nachthemd, Nachtwäsche'], ['rainshirt', 'Regenkleidung, Regenjacke, Regen, Jacke, Poncho'],
    ['bathrobe', 'Bademantel, Morgenmantel'], ['bikini', 'Badesachen, Bikini, Badehose, Badeanzug, Schwimmen'], ['towel', 'Handtuch, Badetuch, Strandtuch'],
    ['shoe', 'Schuhe, Wanderschuhe, Turnschuhe, Stiefel'], ['slippers', 'Badelatschen, Latschen, Schlappen, Flip-Flops, Hausschuhe, Sandalen'],
    ['umbrella', 'Regenschirm, Schirm'], ['glasses', 'Brille, Sonnenbrille, Lesebrille'], ['gem', 'Schmuck, Ring, Kette, Uhr'],
    ['washer', 'Waschmaschine, Wäsche waschen, Waschsalon'], ['laundrybag', 'Wäschesack, Wäschebeutel, Schmutzwäsche']]],
  ['Kosmetik und Körperpflege', [
    ['tooth', 'Zahnbürste, Zahnpasta, Zähne, Zahnpflege'], ['shampoo', 'Duschgel, Shampoo, Seife, Pumpflasche, Duschen'], ['deo', 'Deo, Deodorant, Spray, Parfüm'],
    ['cream', 'Creme, Sonnencreme, Tube, Lotion, Sonnenschutz'], ['careset', 'Pflegemittel, Tiegel, Gesichtscreme, Kosmetik'], ['nailpolish', 'Nagelpflege, Nagellack, Nägel, Maniküre'],
    ['scissors', 'Schere, Nagelschere'], ['swab', 'Wattestäbchen, Ohrenstäbchen, Q-Tips, Watte'], ['shaver', 'Rasierapparat, Rasierer, elektrisch, Rasieren'],
    ['dryer', 'Fön, Föhn, Haartrockner, Haare']]],
  ['Medikamente und Gesundheit', [
    ['medic', 'Erste Hilfe, Verbandskasten, Apotheke, Reiseapotheke, Notfall'], ['pill', 'Medikamente, Tabletten, Pillen, Arznei'],
    ['bug', 'Insektenschutz, Mückenschutz, Mücken, Insekten, Autan'], ['snore', 'Schnarchspange, Schnarchen, Schiene, Aufbissschiene, Schlafen']]],
  ['Technik und Elektronik', [
    ['laptop', 'Laptop, Notebook, Computer, MacBook'], ['tablet', 'Tablet, iPad'], ['watch', 'Apple Watch, Smartwatch, Uhr, Armbanduhr'],
    ['headphones', 'Kopfhörer, AirPods, Musik'], ['powerbank', 'Powerbank, Akku, Zusatzakku'], ['cable', 'Ladekabel, Kabel, USB, Ladegerät, Netzteil, Laden'],
    ['torch', 'Taschenlampe, Lampe, Stirnlampe']]],
  ['Lebensmittel und Getränke', [
    ['water', 'Mineralwasser, Wasser, Sprudel, Getränke'], ['bottle', 'Flasche, Getränk, Saft'], ['milk', 'Milch, Milchtüte, Hafermilch'],
    ['coffee', 'Kaffee, Tee, Tasse, Becher'], ['capsule', 'Kaffeekapseln, Nespresso, Kapseln, Pads'], ['beer', 'Bier, Krug'], ['wine', 'Wein, Weinglas, Sekt'],
    ['spirits', 'Spirituosen, Schnaps, Whisky, Likör, Alkohol, Drink'], ['apple', 'Obst, Apfel, Früchte'], ['egg', 'Eier, Ei, Frühstück'], ['cheese', 'Käse, Aufschnitt'],
    ['sandwich', 'Proviant, belegtes Brot, Brot, Stulle, Brötchen, Snack, Butterbrot'], ['nuts', 'Nüsse, Snacks, Studentenfutter'], ['choco', 'Schokolade, Süßigkeiten, Naschen'],
    ['jar', 'Glas, Marmelade, Aufstrich, Einmachglas'], ['honey', 'Honigglas, Honig'], ['can', 'Konserven, Dose, Konservendose, Vorrat']]],
  ['Hund', [
    ['dog', 'Hund, Lina, Haustier'], ['paw', 'Pfote, Hund, Tier'], ['dogfood', 'Hundefutter, Futter, Leckerli, Knochen'], ['napf', 'Futternapf, Napf, Wassernapf, Fressnapf'],
    ['bowl', 'Schüssel, Napf, warmes Essen'], ['leash', 'Hundeleine, Leine'], ['flexi', 'Flexileine, Rollleine, Leine'], ['harness', 'Hundegeschirr, Geschirr, Brustgeschirr'],
    ['collar', 'Halsband, Hundemarke, Marke'], ['muzzle', 'Hundemaulkorb, Maulkorb'], ['tickfork', 'Zeckenzange, Zecken, Pinzette'],
    ['vaccpass', 'Impfpass, Heimtierausweis, EU-Heimtierausweis, Tierarzt'], ['scale', 'Waage, Gewicht, Wiegen']]],
  ['Haushalt und Unterkunft', [
    ['bed', 'Bett, Schlafen, Übernachtung'], ['pillow', 'Kopfkissen, Kissen'], ['blanket', 'Decke, Bettdecke, Kuscheldecke'], ['bedding', 'Bettwäsche, Bezug, Laken, Bettlaken'],
    ['pot', 'Topf, Kochen, Geschirr, Küche'], ['fridge', 'Kühlschrank, Kühlbox, Kühlen'], ['dishsoap', 'Spülmittel, Abwasch, Spülen, Pril'], ['brush', 'Reinigungsbürste, Bürste, Putzen, Schrubber'],
    ['lintroller', 'Fusselroller, Fusselbürste, Tierhaare'], ['roll', 'Toilettenpapier, Klopapier, Küchenrolle, Papier'], ['trash', 'Müll, Mülltüten, Abfall, Mülleimer'],
    ['toilet', 'Toilette, WC, Klo, Kassette'], ['light', 'Licht, Lampe, Glühbirne, Beleuchtung'], ['fan', 'Lüfter, Ventilator, Lüften, Dachlüfter'],
    ['window', 'Fenster, Dachfenster, Rollo'], ['door', 'Tür, Eingang'], ['cabinet', 'Schrank, Staufach, Schublade, Klappen'], ['lock', 'Schloss, Abschließen, Sicherung'],
    ['key', 'Schlüssel, Hausschlüssel, Autoschlüssel'], ['plant', 'Pflanzen, Blumen, Gießen'], ['box', 'Kiste, Box, Paket, Karton']]],
  ['Dokumente und Finanzen', [
    ['idcard', 'Ausweise, Personalausweis, Reisepass, Pass, Führerschein'], ['ticket', 'Fahrkarten, Ticket, Tickets, Eintrittskarte, Fahrschein'], ['doc', 'Dokumente, Unterlagen, Papiere, Buchung, Vertrag'],
    ['wallet', 'Geldbörse, Portemonnaie, Brieftasche, Geldbeutel'], ['money', 'Geld, Bargeld, Euro, Scheine, Karten'], ['shield', 'Versicherung, Schutz, Sicherheit'],
    ['map', 'Karte, Landkarte, Straßenkarte, Reiseführer']]],
  ['Freizeit und Reisen', [
    ['suitcase', 'Koffer, Gepäck, Reisetasche'], ['plane', 'Flugzeug, Flug, Fliegen'], ['bike', 'Fahrrad, Rad, E-Bike, Radfahren'], ['boat', 'Boot, Segelboot, Fähre, Schiff'],
    ['sea', 'Meer, Wellen, See, Wasser'], ['island', 'Insel'], ['beach', 'Strand, Sonnenschirm'], ['palm', 'Palme, Süden, Urlaub'], ['lighthouse', 'Leuchtturm, Küste'],
    ['binoculars', 'Fernglas, Ausblick, Vögel'], ['dice', 'Spiele, Würfel, Gesellschaftsspiele'], ['sun', 'Sonne, Sommer, Hitze, Sonnenschutz'], ['snow', 'Schnee, Winter, Kälte, Ski']]],
  ['Fahrzeug und Zubehör', [
    ['fuel', 'Tanken, Diesel, Tankstelle, Benzin'], ['oil', 'Öl, Motoröl, Ölstand'], ['canister', 'Kanister, Reservekanister, AdBlue'], ['tire', 'Reifen, Rad, Ersatzrad'],
    ['gauge', 'Reifendruck, Manometer, Druck, Anzeige'], ['wiper', 'Scheibenwischer, Wischwasser, Scheibe'], ['nav', 'Navi, Navigation, Route'], ['wedge', 'Auffahrkeile, Keile, Ausgleichskeile'],
    ['step', 'Trittstufe, Stufe, Einstieg'], ['support', 'Stützen, Hubstützen, Kurbelstützen'], ['awning', 'Markise, Vorzelt, Sonnendach'], ['gasbottle', 'Gasflasche, Gas, Propan'],
    ['flame', 'Gas, Heizung, Flamme, Feuer, Grill'], ['tap', 'Wasserhahn, Frischwasser, Wasser füllen'], ['drop', 'Wasser, Tropfen, Frischwasser'], ['waste', 'Abwasser, Grauwasser, Ablassen, Entsorgen'],
    ['plug', 'Landstrom, Stecker, Strom, Steckdose, CEE'], ['bolt', 'Strom, Batterie, Bordbatterie, Laden'], ['wrench', 'Werkzeug, Schraubenschlüssel, Reparatur']]],
  ['Sonstiges', [
    ['gift', 'Geschenk, Mitbringsel, Geburtstag'], ['advent', 'Advent, Adventskranz, Kerzen, Weihnachten'], ['flag', 'Flagge, Fahne, Ziel']]]
];
const ITEM_ICONS = ITEM_GROUPS.flatMap(g => g[1].map(x => x[0]));
/* Suche in der Symbolauswahl: Groß/klein und Umlaute egal (ü = ue = u), alle Wörter müssen vorkommen */
const icoNorm = t => String(t || '').toLowerCase().replace(/ä|ae/g, 'a').replace(/ö|oe/g, 'o').replace(/ü|ue/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
const icoHit = (terms, q) => { const t = ' ' + icoNorm(terms); return icoNorm(q).split(' ').every(w => t.includes(w)); };
let iconQ = '';
function filterIcons(box) {
  if (!box) return; let n = 0;
  box.querySelectorAll('.icogroup').forEach(g => { let k = 0; g.querySelectorAll('[data-q]').forEach(b => { const on = !iconQ || icoHit(b.dataset.q, iconQ); b.hidden = !on; if (on) k++; }); g.hidden = !k; n += k; });
  const e = box.querySelector('.iconone'); if (e) e.hidden = !!n;
}
/* Eigene Symbole: jedes Emoji ist als Symbol erlaubt (wird wie die eingebauten gespeichert) */
const isEmo = v => typeof v === 'string' && !!v && !I[v] && [...v].length <= 12 && /\p{Extended_Pictographic}/u.test(v);
const ico = v => I[v] || (isEmo(v) ? `<span class="emo">${esc(v)}</span>` : '');
const firstEmo = v => { const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(v)].map(x => x.segment) : [...v]; return seg.find(isEmo) || ''; };
const itemIcon = (ic, cls = '') => ic && ico(ic) ? `<span class="itemicon ${cls}" aria-hidden="true">${ico(ic)}</span>` : '';
const DEFAULT_COLOR = { sommer: 'rotbraun', winter: 'blau', stadt: 'violett', wochenende: 'rosa' };
const meta = id => { const L = view.lists[id]; return L ? { id, name: L.name || 'Liste', done: L.done || 'Alles gepackt!', icon: (I[L.icon] && ICONS.includes(L.icon)) || isEmo(L.icon) ? L.icon : 'list', color: FARBEN[L.color] ? L.color : (DEFAULT_COLOR[id] || 'grau') } : null; };
const slugId = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function emptyDoc() { return ensureLists({ v: 1, lists: {} }); }
function newList(id, name, icon, done) { return { name, icon, done: done || 'Alles gepackt!', sections: [{ id: 's-' + id, title: '', items: [] }], lastDone: null }; }
function ensureLists(doc) {
  doc.lists = doc.lists || {};
  if (!Array.isArray(doc.groups)) { // ältere Dateien: Standard-Gruppen ergänzen (auf jedem Gerät gleich)
    doc.groups = GROUPS.map(g => ({ id: 'g-' + slugId(g), name: g, lists: LISTS.filter(l => l.group === g).map(l => l.id) }));
  }
  LISTS.forEach(l => { const L = doc.lists[l.id]; if (L) { if (L.name == null) L.name = l.name; if (!L.icon) L.icon = l.icon; if (!L.done) L.done = l.done; } });
  doc.groups.forEach(g => g.lists.forEach(id => {
    if (!doc.lists[id]) { const d = LISTS.find(x => x.id === id) || {}; doc.lists[id] = newList(id, d.name || 'Neue Liste', d.icon || 'list', d.done); }
    if (!doc.lists[id].sections.length) doc.lists[id].sections.push({ id: 's-' + id, title: '', items: [] });
  }));
  return doc;
}
const listGroup = (doc, id) => doc.groups.find(g => g.lists.includes(id));

const allItems = L => L.sections.flatMap(s => s.items);
/* Vorlagen: eigene Listen außerhalb der Gruppen; Reihenfolge in doc.tpls (ältere Dateien: nur „vorlage“) */
const tplIdsOf = doc => (Array.isArray(doc.tpls) ? doc.tpls : [TPL]).filter(x => doc.lists && doc.lists[x]);
const tplIds = () => tplIdsOf(view);
const isTpl = id => tplIds().includes(id);
const listTpl = id => { const ids = tplIds(), L = view.lists[id]; return L && ids.includes(L.tpl) ? L.tpl : ids[0]; }; // Vorlage, aus der eine Liste stammt

/* ---------- Änderungen als Operationen (werden bei Konflikten neu angewendet) ---------- */
function findItem(list, iid) {
  for (const s of list.sections) { const i = s.items.findIndex(x => x.id === iid); if (i >= 0) return { s, i, item: s.items[i] }; }
  return null;
}
function applyOp(doc, op) {
  const grp = id => doc.groups.find(g => g.id === id);
  switch (op.t) {
    case 'copyItem': { // Punkt in eine andere Liste kopieren (gleichnamiger Abschnitt, sonst der letzte)
      const from = doc.lists[op.l], to = doc.lists[op.to]; if (!from || !to || findItem(to, op.id)) return;
      const f = findItem(from, op.i); if (!f) return;
      const target = to.sections.find(s => s.title === f.s.title) || to.sections[to.sections.length - 1];
      target.items.push({ ...JSON.parse(JSON.stringify(f.item)), id: op.id, sel: true }); return;
    }
    case 'respDefault': { // einmalig: Punkte ohne Zuständigkeit auf „Beide“
      doc.seeded = doc.seeded || {}; if (doc.seeded[op.key]) return;
      Object.values(doc.lists).forEach(L => L.sections.forEach(s => s.items.forEach(it => { if (!it.resp) it.resp = 'B'; })));
      doc.seeded[op.key] = true; return;
    }
    case 'swapIcon': { // einmalig ein vorbelegtes Symbol tauschen, nur wenn es noch das alte ist
      doc.seeded = doc.seeded || {}; if (doc.seeded[op.key]) return;
      const L = doc.lists[op.l]; const f = L && findItem(L, op.i); if (f && f.item.icon === op.from) f.item.icon = op.to;
      doc.seeded[op.key] = true; return;
    }
    case 'presetIcons': {
      doc.seeded = doc.seeded || {}; if (doc.seeded[op.key]) return;
      Object.entries(op.map).forEach(([l, m]) => { const L = doc.lists[l]; if (!L) return; Object.entries(m).forEach(([iid, ic]) => { const f = findItem(L, iid); if (f && !f.item.icon) f.item.icon = ic; }); });
      doc.seeded[op.key] = true; return;
    }
    case 'importList': { // einmalig: Punkte aus der Wohnmobil-Checkliste übernehmen, nur in eine leere Liste
      doc.seeded = doc.seeded || {}; if (doc.seeded[op.key]) return;
      const L = doc.lists[op.l]; if (L && !allItems(L).length) L.sections = JSON.parse(JSON.stringify(op.sections));
      doc.seeded[op.key] = true; return;
    }
    case 'initTemplate': { // einmalig: Vorlage anlegen, alle Punkte abgewählt
      doc.seeded = doc.seeded || {}; if (doc.seeded[op.key] || doc.lists[TPL]) { doc.seeded[op.key] = true; return; }
      doc.lists[TPL] = { name: 'Vorlage', icon: 'list', color: 'grau', done: 'Alles gepackt!', lastDone: null,
        sections: JSON.parse(JSON.stringify(op.sections)).map(x => ({ ...x, items: x.items.map(it => ({ ...it, sel: false })) })) };
      if (!doc.lists[TPL].sections.length) doc.lists[TPL].sections.push({ id: 's-' + TPL, title: '', items: [] });
      if (Array.isArray(doc.tpls) && !doc.tpls.includes(TPL)) doc.tpls.unshift(TPL);
      doc.seeded[op.key] = true; return;
    }
    case 'addTpl': { // neue Vorlage: leer oder als Kopie einer anderen Vorlage
      if (doc.lists[op.id]) return;
      const ids = tplIdsOf(doc), src = op.from && ids.includes(op.from) && doc.lists[op.from];
      const L = src ? JSON.parse(JSON.stringify(src)) : { icon: 'list', color: 'grau', done: 'Alles gepackt!', sections: [{ id: 's-' + op.id, title: '', items: [] }] };
      L.name = op.name; L.lastDone = null; delete L.marks; delete L.date; delete L.trip; delete L.tpl;
      if (src) L.sections.forEach((x, si) => { x.id = `${op.id}-s${si}`; x.items.forEach((it, n) => { it.id = `${op.id}-${si}-${n}`; }); });
      doc.lists[op.id] = L;
      const at = src ? ids.indexOf(op.from) + 1 : ids.length; ids.splice(at, 0, op.id); doc.tpls = ids; return;
    }
    case 'delTpl': { // die letzte Vorlage bleibt
      const ids = tplIdsOf(doc); if (ids.length < 2 || !ids.includes(op.l)) return;
      doc.tpls = ids.filter(x => x !== op.l); delete doc.lists[op.l]; return;
    }
    case 'addList': {
      if (doc.lists[op.list.id]) return;
      doc.lists[op.list.id] = newList(op.list.id, op.list.name, op.list.icon);
      if (op.kind) { doc.lists[op.list.id].kind = op.kind; if (op.list.color) doc.lists[op.list.id].color = op.list.color; }
      const tid = op.tpl || (op.fromTpl ? TPL : null), T = tid && doc.lists[tid];
      if (tid && T) doc.lists[op.list.id].tpl = tid; // merken, für „Aus der Vorlage hinzufügen“
      if (T && allItems(T).length) { // neue Liste als Kopie der Vorlage, alle Punkte abgewählt
        doc.lists[op.list.id].sections = T.sections.map((x, si) => ({ id: `${op.list.id}-s${si}`, title: x.title,
          items: x.items.map((it, n) => ({ ...JSON.parse(JSON.stringify(it)), id: `${op.list.id}-${si}-${n}`, sel: false })) }));
      }
      (grp(op.g) || doc.groups[doc.groups.length - 1]).lists.push(op.list.id); return;
    }
    case 'dupList': {
      const src = doc.lists[op.l]; if (!src || doc.lists[op.id]) return;
      const copy = JSON.parse(JSON.stringify(src));
      copy.name = op.name; copy.lastDone = null; if (!copy.color && op.color) copy.color = op.color;
      copy.sections.forEach((s, si) => { s.id = `${op.id}-s${si}`; s.items.forEach((it, n) => { it.id = `${op.id}-${si}-${n}`; }); });
      ((copy.trip || {}).stations || []).forEach(x => { if (x.equip) delete x.equip.order; }); // Rechercheauftrag gehört nur zum Original
      doc.lists[op.id] = copy;
      const g = doc.groups.find(x => x.lists.includes(op.l)) || doc.groups[doc.groups.length - 1];
      g.lists.splice(g.lists.indexOf(op.l) + 1, 0, op.id); return;
    }
    case 'delList': doc.groups.forEach(g => { g.lists = g.lists.filter(x => x !== op.l); }); delete doc.lists[op.l]; return;
    case 'moveList': {
      const to = grp(op.g); if (!to || !doc.lists[op.l]) return;
      doc.groups.forEach(g => { g.lists = g.lists.filter(x => x !== op.l); });
      const idx = op.before ? to.lists.indexOf(op.before) : -1;
      if (idx >= 0) to.lists.splice(idx, 0, op.l); else to.lists.push(op.l); return;
    }
    case 'addGroup': if (!grp(op.g.id)) doc.groups.push({ id: op.g.id, name: op.g.name, lists: [] }); return;
    case 'renameGroup': { const g = grp(op.g); if (g) g.name = op.name; return; }
    case 'groupTrip': { const g = grp(op.g); if (g) g.trip = !!op.val; return; }
    case 'groupArchive': { const g = grp(op.g); if (g) g.archive = !!op.val; return; }
    case 'groupEvents': { const g = grp(op.g); if (g) g.events = !!op.val; return; }
    case 'delGroup': {
      const i = doc.groups.findIndex(g => g.id === op.g); if (i < 0 || doc.groups.length < 2) return;
      const [g] = doc.groups.splice(i, 1); doc.groups[Math.max(0, i - 1)].lists.push(...g.lists); return;
    }
    case 'moveGroup': {
      const i = doc.groups.findIndex(g => g.id === op.g), j = i + op.dir;
      if (i < 0 || j < 0 || j >= doc.groups.length) return;
      [doc.groups[i], doc.groups[j]] = [doc.groups[j], doc.groups[i]]; return;
    }
  }
  const L = doc.lists[op.l]; if (!L) return;
  const sec = id => L.sections.find(s => s.id === id);
  switch (op.t) {
    case 'addSection': if (!sec(op.sec.id)) L.sections.push({ ...op.sec, items: [] }); break;
    case 'renameSection': { const s = sec(op.s); if (s) s.title = op.title; break; }
    case 'secKind': { const x = L.sections.find(y => y.id === op.s); if (x) { if (op.task) x.task = true; else delete x.task; } break; }
    case 'delSection': {
      const i = L.sections.findIndex(s => s.id === op.s);
      if (i >= 0 && L.sections.length > 1) { const [s] = L.sections.splice(i, 1); if (!op.withItems) (L.sections[Math.max(0, i - 1)]).items.push(...s.items); }
      break;
    }
    case 'dupItem': { const f = findItem(L, op.i); if (f && !findItem(L, op.id)) f.s.items.splice(f.i + 1, 0, { ...JSON.parse(JSON.stringify(f.item)), id: op.id, text: op.text }); break; }
    case 'addItem': { const s = sec(op.s) || L.sections[L.sections.length - 1]; if (!findItem(L, op.item.id)) s.items.push(op.item); break; }
    case 'editItem': { const f = findItem(L, op.i); if (f) Object.assign(f.item, op.patch); break; }
    case 'delItem': { const f = findItem(L, op.i); if (f) f.s.items.splice(f.i, 1); break; }
    case 'moveItem': {
      const f = findItem(L, op.i); const to = sec(op.s); if (!f || !to) break;
      f.s.items.splice(f.i, 1);
      const idx = op.before ? to.items.findIndex(x => x.id === op.before) : -1;
      if (idx >= 0) to.items.splice(idx, 0, f.item); else to.items.push(f.item);
      break;
    }
    case 'selectAll': L.sections.forEach(s => s.items.forEach(it => { it.sel = op.val; })); break;
    case 'selectSection': { const x = sec(op.s); if (x) x.items.forEach(it => { it.sel = op.val; }); break; }
    case 'lastDone': L.lastDone = op.date; break;
    case 'renameList': L.name = op.name; break;
    case 'clearList': L.sections = [{ id: `${op.l}-${op.n}-s0`, title: '', items: [] }]; delete L.marks; break; // alle Punkte weg, auch gewählte
    case 'switchTpl': { // andere Vorlage: gewählte Punkte bleiben, nicht gewählte werden durch die Punkte der neuen Vorlage ersetzt
      const T = doc.lists[op.tpl]; if (!T || !tplIdsOf(doc).includes(op.tpl)) break;
      const key = it => (it.text || '').trim().toLowerCase() + '|' + (it.resp || '');
      const secs = L.sections.map(x => ({ ...x, items: x.items.filter(it => it.sel !== false) })).filter(x => x.items.length);
      const have = new Set(secs.flatMap(x => x.items.map(key)));
      T.sections.forEach((x, si) => {
        let t = secs.find(y => (y.title || '') === (x.title || ''));
        if (!t) { t = { id: `${op.l}-${op.n}-s${si}`, title: x.title || '', items: [] }; if (x.task) t.task = true; secs.push(t); }
        x.items.forEach((it, n) => { if (!have.has(key(it))) t.items.push({ ...JSON.parse(JSON.stringify(it)), id: `${op.l}-${op.n}-${si}-${n}`, sel: false }); });
      });
      L.sections = secs.length ? secs : [{ id: 's-' + op.l, title: '', items: [] }]; L.tpl = op.tpl; break;
    }
    case 'mark': { L.marks = L.marks || {}; if (op.val) L.marks[op.i] = 1; else delete L.marks[op.i]; if (!Object.keys(L.marks).length) delete L.marks; break; }
    case 'markMany': { L.marks = L.marks || {}; op.ids.forEach(x => { L.marks[x] = 1; }); break; }
    case 'markReset': delete L.marks; break;
    case 'setDate': if (op.date) L.date = op.date; else delete L.date; break;
    case 'setStation': case 'addStation': case 'delStation': case 'mainStation': case 'equip': {
      // alte Reise-Felder (eine Station) beim ersten Zugriff in die Stationsliste übernehmen
      const t = L.trip = L.trip || {};
      if (!t.stations) { const s0 = { id: 's0' }; ST_FIELDS.forEach(k => { if (t[k] != null) { s0[k] = t[k]; delete t[k]; } }); if (L.date) s0.from = L.date; if (s0.name == null) s0.name = L.name || 'Station'; t.stations = [s0]; }
      if (op.t === 'addStation') { if (!t.stations.some(x => x.id === op.s.id)) t.stations.push({ ...op.s }); }
      else if (op.t === 'delStation') { t.stations = t.stations.filter(x => x.id !== op.s); if (t.main === op.s) delete t.main; }
      else if (op.t === 'mainStation') { t.main = op.s; }
      else if (op.t === 'equip') { const x = t.stations.find(y => y.id === op.s); if (x) Ausstattung.apply(x, op); }
      else { const x = t.stations.find(y => y.id === op.s); if (x) { Object.assign(x, op.patch); Object.keys(x).forEach(k => { if (x[k] === '' || x[k] == null) delete x[k]; }); } }
      t.stations.sort((a, b) => (a.from || '9999') < (b.from || '9999') ? -1 : (a.from || '9999') > (b.from || '9999') ? 1 : 0);
      const fr = t.stations.map(x => x.from).filter(Boolean).sort(), to = t.stations.map(x => x.to || x.from).filter(Boolean).sort();
      if (fr.length) L.date = fr[0]; if (to.length) t.to = to[to.length - 1];
      break;
    }
    case 'renameFile': { // Datei wurde in der Dropbox umbenannt: alle Verweise in dieser Reise anpassen
      const t = L.trip || {}, fix = arr => (arr || []).forEach(d => { if (d.path === op.from) { d.path = op.to; d.name = op.name; } });
      (t.stations || []).forEach(x => ['docs', 'tickets', 'travelDocs'].forEach(f => fix(x[f])));
      ['docs', 'tickets', 'travelDocs'].forEach(f => fix(t[f])); (t.legs || []).forEach(x => fix(x.files));
      break;
    }
    case 'setLeg': { // eine einzelne Fahrt ändern/anlegen/löschen – so gehen gleichzeitige Änderungen an anderen Fahrten nicht verloren
      const t = L.trip = L.trip || {}, legs = t.legs = t.legs || [], i = legs.findIndex(y => y.id === op.id);
      if (op.del) { if (i >= 0) legs.splice(i, 1); }
      else if (op.leg) { if (i >= 0) legs[i] = op.leg; else legs.push(op.leg); }
      else if (i >= 0 && (!op.if || Object.keys(op.if).every(k => legs[i][k] === op.if[k]))) { Object.assign(legs[i], op.patch); Object.keys(legs[i]).forEach(k => { if (legs[i][k] === '' || legs[i][k] == null) delete legs[i][k]; }); }
      break;
    }
    case 'setTrip': { const t = Object.assign({}, L.trip || {}, op.patch); Object.keys(t).forEach(k => { if (t[k] === '' || t[k] == null) delete t[k]; }); if (Object.keys(t).length) L.trip = t; else delete L.trip; break; }
    case 'setIcon': L.icon = op.icon; break;
    case 'setColor': L.color = op.color; break;
    case 'seedIcons': {
      doc.seeded = doc.seeded || {};
      if (doc.seeded['icons-' + op.l]) break;
      op.icons.forEach((ic, n) => { const f = findItem(L, `seed-${op.l}-${n}`); if (f && !f.item.icon) f.item.icon = ic; });
      doc.seeded['icons-' + op.l] = true; break;
    }
    case 'seedSections': {
      doc.seeded = doc.seeded || {};
      if (doc.seeded['sections-' + op.l]) break;
      if (!allItems(L).length) {
        const resp = t => / Anne$/.test(t) ? 'A' : / Jörg$/.test(t) ? 'J' : '';
        L.sections = op.sections.map(([title, items], si) => ({ id: `seed-${op.l}-s${si}`, title,
          items: items.map((text, n) => ({ id: `seed-${op.l}-${si}-${n}`, text, resp: resp(text), sel: true })) }));
      }
      doc.seeded['sections-' + op.l] = true; break;
    }
    case 'seed': {
      doc.seeded = doc.seeded || {};
      if (doc.seeded[op.l]) break;
      if (!allItems(L).length) L.sections[0].items.push(...op.items.map((text, n) => ({ id: `seed-${op.l}-${n}`, text, resp: '', sel: true })));
      doc.seeded[op.l] = true; break;
    }
  }
}

/* ---------- Zustand ---------- */
const store = {
  base: ensureLists(lsGet('base', null) || emptyDoc()),
  rev: lsGet('rev', null),
  pending: lsGet('pending', []),
  lastSync: lsGet('lastSync', null),
  status: 'idle', // idle | busy | ok | offline | err | off
  error: ''
};
let view = computeView();
function computeView() { const d = ensureLists(clone(store.base)); store.pending.forEach(op => applyOp(d, op)); return d; }
function persist() { lsSet('base', store.base); lsSet('rev', store.rev); lsSet('pending', store.pending); lsSet('lastSync', store.lastSync); }
function commit(op) {
  store.pending.push(op); persist(); view = computeView(); render(); scheduleSync();
}
const runs = lsGet('runs', {});
Object.keys(runs).forEach(k => { if (!Array.isArray(runs[k].done)) delete runs[k]; }); // altes Format verwerfen
function saveRuns() { lsSet('runs', runs); }

/* ---------- Dropbox ---------- */
const auth = { refresh: lsGet('refresh', null), access: null, exp: 0 };
const connected = () => !!auth.refresh;
const redirectUri = () => location.origin + location.pathname;
const isStandalone = () => window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function b64url(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function pkce() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  return { verifier, challenge };
}
// PKCE vorab erzeugen; der Anmelde-Knopf ist ein echter Link,
// weil iOS (Home-Bildschirm) per Script geöffnete Fenster blockiert
let prepared = null;
function preparePkce() {
  prepared = null;
  pkce().then(x => { prepared = x; if (route().v === 'settings' || !connected()) render(); }).catch(err => toast('Anmeldung nicht möglich: ' + err.message));
}
preparePkce();
function loginHref(withRedirect) {
  if (!prepared) return '';
  const p = new URLSearchParams({ client_id: DROPBOX_APP_KEY, response_type: 'code', code_challenge: prepared.challenge, code_challenge_method: 'S256', token_access_type: 'offline' });
  if (withRedirect) p.set('redirect_uri', redirectUri());
  return 'https://www.dropbox.com/oauth2/authorize?' + p;
}
// läuft im Tipp, bevor der Link geöffnet wird
function rememberLogin(withRedirect) {
  if (!prepared) return false;
  lsSet('verifier', prepared.verifier); lsSet('withRedirect', withRedirect);
  return true;
}
async function tokenRequest(params) {
  const r = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: DROPBOX_APP_KEY, ...params }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error_description || j.error || ('HTTP ' + r.status)); e.code = j.error; throw e; }
  return j;
}
async function finishLogin(code) {
  const verifier = lsGet('verifier', null);
  if (!verifier) throw new Error('Anmeldung bitte neu starten.');
  const params = { grant_type: 'authorization_code', code: code.trim(), code_verifier: verifier };
  if (lsGet('withRedirect', false)) params.redirect_uri = redirectUri();
  const j = await tokenRequest(params);
  auth.refresh = j.refresh_token; auth.access = j.access_token; auth.exp = Date.now() + (j.expires_in - 60) * 1000;
  lsSet('refresh', auth.refresh); lsDel('verifier'); lsDel('withRedirect');
}
function logout() {
  auth.refresh = null; auth.access = null; lsDel('refresh'); store.status = 'off';
  // nichts von euren Listen auf dem Gerät zurücklassen
  ['base', 'rev', 'pending', 'lastSync', 'runs', 'packzu'].forEach(lsDel); packShut = {};
  store.base = ensureLists(emptyDoc()); store.rev = null; store.pending = []; Object.keys(runs).forEach(k => delete runs[k]);
  view = computeView(); render();
}
async function accessToken() {
  if (auth.access && Date.now() < auth.exp) return auth.access;
  try {
    const j = await tokenRequest({ grant_type: 'refresh_token', refresh_token: auth.refresh });
    auth.access = j.access_token; auth.exp = Date.now() + (j.expires_in - 60) * 1000; return auth.access;
  } catch (e) {
    if (e.code === 'invalid_grant') { logout(); throw new Error('Dropbox-Anmeldung abgelaufen – bitte neu verbinden.'); }
    throw e;
  }
}
async function dbxDownload(path = DATA_PATH) {
  const r = await fetch('https://content.dropboxapi.com/2/files/download', {
    method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(), 'Dropbox-API-Arg': JSON.stringify({ path }) }
  });
  if (r.status === 409) { const t = await r.text(); if (t.includes('not_found')) return null; throw new Error('Dropbox: ' + t.slice(0, 120)); }
  if (!r.ok) throw new Error('Dropbox HTTP ' + r.status);
  const metaHdr = r.headers.get('Dropbox-API-Result');
  const data = await r.json();
  let rev = metaHdr ? JSON.parse(metaHdr).rev : null;
  if (!rev) { // Kopfzeile nicht lesbar → Revision separat holen
    const m = await fetch('https://api.dropboxapi.com/2/files/get_metadata', {
      method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/json' }, body: JSON.stringify({ path })
    });
    if (m.ok) rev = (await m.json()).rev;
  }
  return { data, rev };
}
const dbxArg = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4));
async function dbxPutFile(path, blob) {
  const r = await fetch('https://content.dropboxapi.com/2/files/upload', { method: 'POST',
    headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/octet-stream', 'Dropbox-API-Arg': dbxArg({ path, mode: 'add', autorename: true, mute: true }) }, body: blob });
  if (!r.ok) throw new Error('Hochladen fehlgeschlagen (' + r.status + ')'); return r.json();
}
async function dbxGetFile(path) {
  const r = await fetch('https://content.dropboxapi.com/2/files/download', { method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(), 'Dropbox-API-Arg': dbxArg({ path }) } });
  if (!r.ok) throw new Error('Laden fehlgeschlagen (' + r.status + ')'); return r.blob();
}
async function dbxApi(ep, body) {
  const r = await fetch('https://api.dropboxapi.com/2/' + ep, { method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('Dropbox (' + r.status + ')'); return r.json();
}
async function dbxUpload(doc, rev) {
  const mode = rev ? { '.tag': 'update', update: rev } : { '.tag': 'add' };
  const r = await fetch('https://content.dropboxapi.com/2/files/upload', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/octet-stream',
      'Dropbox-API-Arg': JSON.stringify({ path: DATA_PATH, mode, autorename: false, mute: true, strict_conflict: true }) },
    body: new Blob([JSON.stringify(doc, null, 1)], { type: 'application/octet-stream' })
  });
  if (r.status === 409) return { conflict: true };
  if (!r.ok) throw new Error('Dropbox HTTP ' + r.status);
  const j = await r.json(); return { rev: j.rev };
}

let syncTimer = null, syncing = null, syncAgain = false, importing = false, templating = false;
async function maybeTemplate() {
  if (templating || !connected() || view.lists[TPL] || (view.seeded && view.seeded['template'])) return;
  templating = true;
  try {
    let src = null; try { src = await dbxDownload(SOURCE_PATH); } catch (e) {}
    let S = src && src.data && src.data.lists && src.data.lists.sachen;
    if (!S || !allItems(S).length) { const first = view.groups[0] && view.lists[view.groups[0].lists[0]]; S = first; }
    if (!S) return;
    const sections = S.sections.filter(x => x.items.length).map((x, si) => ({ id: `${TPL}-s${si}`, title: x.title || '',
      items: x.items.map((it, n) => ({ ...it, id: `${TPL}-${si}-${n}` })) }));
    if (view.lists[TPL]) return;
    commit({ t: 'initTemplate', key: 'template', sections });
  } catch (e) {} finally { templating = false; }
}
/* Einmalig die „Packliste unsere Sachen“ aus der Wohnmobil-Checkliste in die erste Liste übernehmen */
async function maybeImport() {
  if (importing || !connected() || (view.seeded && view.seeded['import-sachen'])) return;
  const target = view.groups[0] && view.groups[0].lists[0], L = target && view.lists[target];
  if (!L || allItems(L).length) return;
  importing = true;
  try {
    const src = await dbxDownload(SOURCE_PATH);
    const S = src && src.data && src.data.lists && src.data.lists.sachen;
    if (!S || !allItems(S).length) return;
    const sections = S.sections.filter(x => x.items.length).map(x => ({ id: 'imp-' + x.id, title: x.title || '',
      items: x.items.map(it => ({ ...it, id: 'imp-' + it.id, sel: true })) }));
    commit({ t: 'importList', key: 'import-sachen', l: target, sections });
    toast(`„${S.name || 'Packliste unsere Sachen'}“ übernommen`);
  } catch (e) { /* nächster Abgleich versucht es erneut */ } finally { importing = false; }
}
function scheduleSync() { if (!connected()) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => sync(), 900); }
async function sync(manual) {
  if (!connected()) { if (manual) { toast('Noch nicht mit Dropbox verbunden'); location.hash = '#/einstellungen'; } return; }
  if (syncing) { syncAgain = true; return syncing; }
  store.status = 'busy'; renderStatus();
  syncing = (async () => {
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const sent = store.pending.length;
        if (!sent) {
          const remote = await dbxDownload();
          if (remote) { if (remote.rev !== store.rev) { store.base = ensureLists(remote.data); store.rev = remote.rev; } }
          else { const up = await dbxUpload(computeView(), null); if (up.conflict) continue; store.base = computeView(); store.rev = up.rev; }
          break;
        }
        const doc = computeView();
        const up = await dbxUpload(doc, store.rev);
        if (up.conflict) {
          const remote = await dbxDownload();
          if (remote) { store.base = ensureLists(remote.data); store.rev = remote.rev; } else store.rev = null;
          continue;
        }
        store.base = clone(store.base); store.pending.slice(0, sent).forEach(op => applyOp(store.base, op));
        store.pending = store.pending.slice(sent); store.rev = up.rev;
        if (!store.pending.length) break;
      }
      store.lastSync = Date.now(); store.status = 'ok'; store.error = '';
      setTimeout(migrateRuns, 0);
      setTimeout(() => eqPoll(manual && eqOrders().length > 0 && 'still'), 0);
      setTimeout(maybeImport, 0); setTimeout(maybeTemplate, 50);
    } catch (e) {
      store.status = navigator.onLine === false ? 'offline' : 'err';
      store.error = e.message || String(e);
      if (manual) toast(store.status === 'offline' ? 'Offline – Änderungen bleiben gespeichert' : store.error);
    } finally {
      persist(); view = computeView(); syncing = null;
      const keepFocus = document.activeElement && document.activeElement.matches('input,textarea');
      if (!keepFocus) render(); else renderStatus();
      if (syncAgain) { syncAgain = false; scheduleSync(); }
    }
  })();
  return syncing;
}
function statusInfo() {
  if (!connected()) return { cls: '', text: 'Nicht mit Dropbox verbunden – hier einrichten' };
  if (store.status === 'busy') return { cls: 'busy', text: 'Wird abgeglichen …' };
  if (store.status === 'offline') return { cls: 'busy', text: 'Offline – Änderungen werden später gespeichert' };
  if (store.status === 'err') return { cls: 'err', text: 'Abgleich fehlgeschlagen – erneut versuchen' };
  if (store.pending.length) return { cls: 'busy', text: 'Änderungen noch nicht gespeichert' };
  return { cls: 'ok', text: 'Dropbox synchron' + (store.lastSync ? ' · ' + fmtTime(store.lastSync) : '') };
}
function renderStatus() {
  document.querySelectorAll('[data-status]').forEach(el => { const s = statusInfo(); el.innerHTML = `<span class="dot ${s.cls}"></span>${esc(s.text)}`; });
  document.querySelectorAll('[data-act="refresh"]').forEach(b => b.classList.toggle('spin', store.status === 'busy'));
}

/* ---------- Hilfen für Listen ---------- */
const isSel = it => it.sel !== false;
function chip(r, extraCls = '') { return r ? `<span class="chip ${r} ${extraCls}">${PEOPLE[r]}</span>` : ''; }
const refreshBtn = (light) => `<button class="iconbtn" data-act="refresh" aria-label="Aktualisieren">${I.refresh}</button>`;

/* ---------- Ansichten ---------- */
/* Ablauf eines Checks (nur auf diesem iPhone): done = erledigte Punkte, cursor = aktueller Punkt */
function runState(id) {
  const L = view.lists[id];
  const byId = {}; L.sections.forEach(s => s.items.forEach(it => { byId[it.id] = { it, sec: s.title }; }));
  const run = runs[id] || { done: [] };
  const seq = allItems(L).filter(isSel).map(x => x.id);
  const done = new Set(Object.keys(L.marks || {}).filter(x => seq.includes(x)));
  const rest = seq.filter(x => !done.has(x));
  const nextOpen = (from, incl) => { for (let k = incl ? 0 : 1; k <= seq.length; k++) { const x = seq[(from + k) % seq.length]; if (!done.has(x)) return x; } return null; };
  let cur = null;
  if (rest.length) {
    const ci = seq.indexOf(run.cursor);
    cur = ci >= 0 ? nextOpen(ci, true) : nextOpen(0, true);
  }
  const upcoming = [];
  if (cur) { const ci = seq.indexOf(cur); for (let k = 1; k < seq.length && upcoming.length < 2; k++) { const x = seq[(ci + k) % seq.length]; if (!done.has(x)) upcoming.push(x); } }
  return { run, byId, seq, done, rest, cur, upcoming, nextOpen, pos: cur ? seq.indexOf(cur) + 1 : seq.length,
    total: seq.length, doneCount: done.size, started: done.size > 0, begun: !!((runs[id] && runs[id].started) || done.size) };
}
function resetRun(id) { delete runs[id]; saveRuns(); if (view.lists[id] && view.lists[id].marks) commit({ t: 'markReset', l: id }); }
/* Einmalig: Häkchen, die bisher nur auf diesem iPhone lagen, in den gemeinsamen Stand übernehmen */
function migrateRuns() {
  Object.keys(runs).forEach(id => {
    const r = runs[id], L = view.lists[id]; if (!L || r.mig) return;
    const ids = (r.done || []).filter(x => !(L.marks || {})[x]); r.mig = 1;
    if (ids.length) commit({ t: 'markMany', l: id, ids });
  });
  saveRuns();
}

/* Abreisedatum: rechts in der Listenzeile, mit „in x Tagen“ */
const WTAGE = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
function dateBadge(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, mo, d] = iso.split('-').map(Number), dt = new Date(y, mo - 1, d), now = new Date();
  const days = Math.round((dt - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  const rel = days === 0 ? 'heute' : days === 1 ? 'morgen' : days > 1 ? `in ${days} Tagen` : 'vorbei';
  return `<span class="ldbadge ${days < 0 ? 'past' : days <= 7 ? 'soon' : ''}"><span class="ldd">${WTAGE[dt.getDay()]} ${d}. ${MONTHS[mo - 1]}</span><span class="ldr">${rel}</span></span>`;
}

/* Reisen: Listen in einer Reise-Gruppe öffnen die Reise-Seite (Ort, Buchung, Termine, Notizen, Packliste) */
const isTripGroup = g => g.trip === true || (g.trip === undefined && /urlaub|reise/i.test(g.name || ''));
const groupOf = id => view.groups.find(g => g.lists.includes(id));
const isArchive = g => g.archive === true || (g.archive === undefined && /archiv/i.test(g.name || ''));
/* Tickets & Termine: Veranstaltungen ohne Reise (Gruppe mit events = true, oder Name mit „Termin“/„Ticket“) */
const isEventGroup = g => !!g && (g.events === true || (g.events === undefined && /termin|ticket/i.test(g.name || '')));
const isEvent = id => !!view.lists[id] && (view.lists[id].kind === 'event' || isEventGroup(groupOf(id)));
const listIsTrip = (g, id) => !!(g && (isTripGroup(g) || isEventGroup(g) || (view.lists[id] && view.lists[id].kind === 'event') || (isArchive(g) && view.lists[id] && view.lists[id].trip)));
const isTrip = id => listIsTrip(groupOf(id), id);
const dParts = iso => iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').map(Number) : null;
function rangeText(from, to) {
  const a = dParts(from), b = dParts(to); if (!a) return '';
  if (!b) return `ab ${a[2]}. ${MONTHS[a[1] - 1]}`;
  return a[1] === b[1] && a[0] === b[0] ? `${a[2]}.–${b[2]}. ${MONTHS[b[1] - 1]}` : `${a[2]}. ${MONTHS[a[1] - 1]} – ${b[2]}. ${MONTHS[b[1] - 1]}`;
}
function tripRel(from, to) {
  const a = dParts(from); if (!a) return '';
  const now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const d1 = Math.round((new Date(a[0], a[1] - 1, a[2]) - t0) / 864e5), b = dParts(to);
  const d2 = b ? Math.round((new Date(b[0], b[1] - 1, b[2]) - t0) / 864e5) : d1;
  if (d1 > 1) return `in ${d1} Tagen`; if (d1 === 1) return 'morgen'; if (d2 >= 0) return 'läuft'; return 'vorbei';
}
async function geocode(id, sid, place, quiet) {
  // erst die ganze Angabe, dann ohne Hausnummer-Bereiche, dann schrittweise ohne die vorderen Teile (z. B. Name der Unterkunft)
  const parts = place.split(',').map(x => x.trim()).filter(Boolean), tries = [place, place.replace(/(\d+)\s*[-–]\s*\d+/g, '$1')];
  for (let k = 1; k < parts.length; k++) tries.push(parts.slice(k).join(', '));
  try {
    for (const q of [...new Set(tries)]) {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=de&q=' + encodeURIComponent(q));
      const j = await r.json(); const L = view.lists[id];
      if (j && j[0]) { const x = stationsOf(id).find(y => y.id === sid); if (L && x && x.place === place) commit({ t: 'setStation', l: id, s: sid, patch: { lat: +(+j[0].lat).toFixed(5), lon: +(+j[0].lon).toFixed(5) } }); return; }
    }
    if (!quiet) toast('Ort nicht auf der Karte gefunden – die Route funktioniert trotzdem');
  } catch (e) { if (!quiet) toast('Karte gerade nicht erreichbar'); }
}
/* Titelbild und Dokumente einer Reise: liegen in der Dropbox unter /reisen/<Liste>/ */
const photoBusy = new Set(), photoMem = new Map(); // photoMem: falls der Gerätespeicher (localStorage) voll ist, Bild trotzdem zeigen
function photoSrc(path) {
  if (!path) return '';
  if (photoMem.has(path)) return photoMem.get(path);
  const c = (() => { try { return localStorage.getItem(LS + 'foto:' + path); } catch (e) { return null; } })();
  if (c) return c;
  if (!photoBusy.has(path) && connected()) {
    photoBusy.add(path);
    dbxGetFile(path).then(b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }))
      .then(u => { photoMem.set(path, u); try { localStorage.setItem(LS + 'foto:' + path, u); } catch (e) {} render(); }).catch(() => { photoBusy.delete(path); });
  }
  return '';
}
const tripPhoto = id => { const m = mainStation(id); return photoSrc(m && m.photo) || photoSrc(stationsOf(id).map(x => x.photo).find(Boolean)); };
async function shrinkImage(file, max = 1400) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
  } finally { URL.revokeObjectURL(url); }
}
async function setTripPhoto(id, sid, file0) {
  toast('Foto wird geladen …');
  let file; try { file = new Blob([await file0.arrayBuffer()], { type: file0.type || 'image/jpeg' }); } // erst ganz einlesen (Fotos aus iCloud)
  catch (e) { toast('Foto konnte nicht gelesen werden – bitte noch einmal versuchen'); return; }
  let blob; try { blob = await shrinkImage(file); } catch (e) { toast('Dieses Bildformat kann die App nicht lesen – bitte ein anderes Foto wählen'); return; }
  if (!blob) { toast('Foto konnte nicht verkleinert werden'); return; }
  toast('Foto wird hochgeladen …');
  try {
    const meta_ = await dbxPutFile(`/reisen/${id}/${sid}-titelbild-${Date.now().toString(36)}.jpg`, blob);
    try { photoMem.set(meta_.path_display || meta_.path_lower, URL.createObjectURL(blob)); } catch (e) {}
    const old = (stationsOf(id).find(x => x.id === sid) || {}).photo;
    commit({ t: 'setStation', l: id, s: sid, patch: { photo: meta_.path_display || meta_.path_lower } });
    if (old && old !== meta_.path_display && !((stationsOf(id).find(x => x.id === sid) || {}).photos || []).some(f => f.path === old)) dbxApi('files/delete_v2', { path: old }).catch(() => {});
    toast('Titelbild gespeichert');
  } catch (e) { toast(e.message || 'Foto konnte nicht gespeichert werden'); }
}
/* Weitere Fotos je Station: groß (zum Ansehen) und klein (Vorschau) in der Dropbox unter /reisen/<Liste>/fotos/ */
async function addTripPhotos(id, sid, files) {
  const list = [...files]; let ok = 0;
  for (const [n, f0] of list.entries()) {
    toast(`Foto ${n + 1} von ${list.length} wird hochgeladen …`);
    try {
      const file = new Blob([await f0.arrayBuffer()], { type: f0.type || 'image/jpeg' });
      const big = await shrinkImage(file, 1600), small = await shrinkImage(file, 360); if (!big || !small) continue;
      const base = `/reisen/${id}/fotos/${sid}-${Date.now().toString(36)}${n}`;
      const mb = await dbxPutFile(base + '.jpg', big), ms = await dbxPutFile(base + '-klein.jpg', small);
      const path = mb.path_display || mb.path_lower, thumb = ms.path_display || ms.path_lower;
      try { photoMem.set(path, URL.createObjectURL(big)); photoMem.set(thumb, URL.createObjectURL(small)); } catch (e) {}
      const T = stationsOf(id).find(x => x.id === sid) || {};
      commit({ t: 'setStation', l: id, s: sid, patch: { photos: [...(T.photos || []), { path, thumb }], ...(T.photo ? {} : { photo: path }) } }); ok++; // erstes Foto wird Titelbild
    } catch (e) { toast(e.message || 'Foto konnte nicht gespeichert werden'); }
  }
  if (ok) toast(ok === 1 ? 'Foto gespeichert' : `${ok} Fotos gespeichert`); else toast('Dieses Bildformat kann die App nicht lesen');
}
/* Fotos groß zeigen: seitlich wischen zum nächsten, Antippen oder ✕ schließt */
function showPhotos(paths, start = 0) {
  const ov = document.createElement('div'); ov.className = 'photoview';
  ov.innerHTML = `<div class="pvstrip">${paths.map(() => '<div class="pvslide"><div class="pvwait">Foto wird geladen …</div></div>').join('')}</div>`
    + `<button class="pvclose" aria-label="Schließen">✕</button>${paths.length > 1 ? `<div class="pvcount">${start + 1} / ${paths.length}</div>` : ''}`;
  const strip = ov.querySelector('.pvstrip'), slides = [...ov.querySelectorAll('.pvslide')], count = ov.querySelector('.pvcount');
  const load = k => { const sl = slides[k]; if (!sl || sl.dataset.done) return; sl.dataset.done = '1'; const p = paths[k];
    Promise.resolve(photoMem.get(p) || dbxApi('files/get_temporary_link', { path: p }).then(j => j.link))
      .then(src => { sl.innerHTML = `<img src="${esc(src)}" alt="">`; }).catch(() => { sl.innerHTML = '<div class="pvwait">Foto nicht erreichbar – besteht eine Verbindung?</div>'; }); };
  let moved = false;
  strip.addEventListener('scroll', () => { moved = true; const k = Math.round(strip.scrollLeft / strip.clientWidth); if (count) count.textContent = `${k + 1} / ${paths.length}`; load(k); load(k + 1); load(k - 1); }, { passive: true });
  strip.addEventListener('pointerdown', () => { moved = false; });
  ov.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target.closest('.pvclose') || !moved) ov.remove(); moved = false; });
  document.body.appendChild(ov);
  strip.scrollLeft = start * strip.clientWidth; load(start); load(start + 1); load(start - 1);
}
/* Feste Angaben einer früheren Station übernehmen (Hotel/Ort erneut besucht). Nicht übernommen: Daten, Buchung, Preis, Unterlagen, Notizen */
const REUSE_FIELDS = ['host', 'place', 'lat', 'lon', 'room', 'breakfast', 'phone', 'email', 'url', 'accom', 'contact', 'contacts', 'links'];
function reuseOpen(id, sid) {
  const seen = new Set(), rows = [];
  Object.keys(view.lists).filter(l => view.lists[l].trip).forEach(l => stationsOf(l).forEach(x => {
    if ((l === id && x.id === sid) || (!x.place && !x.host)) return; // auch andere Stationen derselben Reise (z. B. Hin- und Rückweg im selben Hotel) const key = ((x.host || '') + '|' + (x.place || '')).toLowerCase(); if (seen.has(key)) return; seen.add(key);
    rows.push({ l, x, when: x.from || view.lists[l].date || '' }); }));
  rows.sort((a, b) => (b.when > a.when ? 1 : -1));
  const ov = document.createElement('div'); ov.className = 'notesheet';
  ov.innerHTML = `<div class="notecard" role="dialog" aria-modal="true"><div class="notehead"><b>Aus früherer Reise übernehmen</b><button class="iconbtn small" data-x aria-label="Schließen">✕</button></div>
    <div class="notebody" style="white-space:normal;font-size:16px">${rows.length ? rows.map((r, n) => `<button class="reuserow" data-n="${n}"><b>${esc(r.x.host || r.x.name || meta(r.l).name)}</b><span>${esc(r.x.place || '')}</span><small>${esc(meta(r.l).name)}${r.when ? ' · ' + fmtDE(r.when) : ''}</small></button>`).join('')
      : '<p style="color:var(--muted)">Noch keine früheren Stationen mit Adresse.</p>'}</div></div>`;
  ov.addEventListener('click', ev => { ev.stopPropagation();
    if (ev.target === ov || ev.target.closest('[data-x]')) { ov.remove(); return; }
    const b = ev.target.closest('.reuserow'); if (!b) return; ov.remove(); reuseApply(id, sid, rows[+b.dataset.n].l, rows[+b.dataset.n].x); });
  document.body.appendChild(ov);
}
async function reuseApply(id, sid, fromL, src) {
  const T = stationsOf(id).find(y => y.id === sid) || {}, patch = {};
  REUSE_FIELDS.forEach(k => { if (src[k] != null && src[k] !== '' && !(Array.isArray(src[k]) && !src[k].length)) patch[k] = JSON.parse(JSON.stringify(src[k])); });
  if (src.equip && (src.equip.items || []).length && !((T.equip || {}).items || []).length && !(T.equip || {}).order) { patch.equip = JSON.parse(JSON.stringify(src.equip)); delete patch.equip.order; } // vorhandene Ausstattung nie überschreiben
  if (src.host && (!T.name || T.name === 'Neue Station')) patch.name = src.name || src.host;
  commit({ t: 'setStation', l: id, s: sid, patch });
  toast('Übernommen – Datum, Buchung und Unterlagen bitte neu eintragen');
  // Fotos in der Dropbox kopieren, damit Löschen in einer Reise die andere nicht trifft
  const ph = src.photos && src.photos.length ? src.photos : src.photo ? [{ path: src.photo }] : [];
  if (!ph.length) return;
  const out = [];
  const have = new Set(((stationsOf(id).find(y => y.id === sid) || {}).photos || []).flatMap(f => [f.path, f.from]).filter(Boolean));
  for (const [n, f] of ph.entries()) {
    if (have.has(f.path) || (f.from && have.has(f.from))) continue; // schon übernommen
    try {
      const base = `/reisen/${id}/fotos/${sid}-${Date.now().toString(36)}${n}`;
      const a = await dbxApi('files/copy_v2', { from_path: f.path, to_path: base + '.jpg', autorename: true });
      const b = f.thumb ? await dbxApi('files/copy_v2', { from_path: f.thumb, to_path: base + '-klein.jpg', autorename: true }).catch(() => null) : null;
      const np = a.metadata.path_display, nt = b && b.metadata.path_display;
      if (photoMem.has(f.path)) photoMem.set(np, photoMem.get(f.path)); if (nt && photoMem.has(f.thumb)) photoMem.set(nt, photoMem.get(f.thumb));
      out.push({ path: np, ...(nt ? { thumb: nt } : {}), from: f.from || f.path, title: f.path === src.photo });
    } catch (e) {}
  }
  if (!out.length) { if (ph.every(f => have.has(f.path) || (f.from && have.has(f.from)))) toast('Fotos sind schon da'); else toast('Fotos konnten nicht kopiert werden'); return; }
  const cur = stationsOf(id).find(y => y.id === sid) || {}, t = out.find(f => f.title);
  commit({ t: 'setStation', l: id, s: sid, patch: { photos: [...(cur.photos || []), ...out.map(({ title, ...f }) => f)], ...(!cur.photo && t ? { photo: t.path } : !cur.photo ? { photo: out[0].path } : {}) } });
  toast(`${out.length} Foto${out.length === 1 ? '' : 's'} übernommen`);
}
/* Doppelte Fotos einer Station finden (gleicher Inhalt laut Dropbox) und entfernen; das Titelbild bleibt */
async function dedupePhotos(id, sid) {
  const T = stationsOf(id).find(y => y.id === sid) || {}, P = T.photos || []; if (P.length < 2) return;
  toast('Fotos werden verglichen …');
  const hash = await Promise.all(P.map(f => dbxApi('files/get_metadata', { path: f.path }).then(m => m.content_hash).catch(() => null)));
  if (hash.every(h => !h)) { toast('Vergleich gerade nicht möglich – besteht eine Verbindung?'); return; }
  const order = P.map((f, k) => k).sort((a, b) => (P[b].path === T.photo) - (P[a].path === T.photo)); // Titelbild zuerst behalten
  const seen = new Set(), drop = new Set();
  order.forEach(k => { const h = hash[k]; if (!h) return; if (seen.has(h)) drop.add(k); else seen.add(h); });
  if (!drop.size) { toast('Keine doppelten Fotos gefunden'); return; }
  [...drop].forEach(k => [P[k].path, P[k].thumb].forEach(p => p && dbxApi('files/delete_v2', { path: p }).catch(() => {})));
  commit({ t: 'setStation', l: id, s: sid, patch: { photos: P.filter((_, k) => !drop.has(k)) } });
  toast(`${drop.size} doppelte${drop.size === 1 ? 's' : ''} Foto${drop.size === 1 ? '' : 's'} entfernt`);
}
async function addTripDocs(id, sid, files, fld = 'docs') {
  // Erst alle Dateien ganz einlesen: Dateien aus der Dropbox/iCloud (Dateien-App) liefert das iPhone sonst manchmal nicht vollständig
  const ready = [];
  for (const f of files) {
    try { const buf = await f.arrayBuffer(); ready.push(new File([buf], f.name || 'Dokument.pdf', { type: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'application/octet-stream') })); }
    catch (e) { toast(`„${f.name}“ konnte nicht gelesen werden – bitte in der Dateien-App einmal öffnen und erneut versuchen`); }
  }
  let ok = 0;
  for (const f of ready) {
    toast(`„${f.name}“ wird abgelegt …`);
    try {
      const safe = f.name.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/[. ]+$/, '') || 'Dokument';
      const m = await dbxPutFile(`/reisen/${id}/${safe}`, f);
      const docs = [...((stationsOf(id).find(x => x.id === sid) || {})[fld] || []), { name: m.name, path: m.path_display || m.path_lower, size: m.size, added: new Date().toISOString().slice(0, 10) }];
      commit({ t: 'setStation', l: id, s: sid, patch: { [fld]: docs } }); ok++;
      toast(`„${m.name}“ gespeichert`);
      if (fld === 'docs' && /\.pdf$/i.test(f.name)) await fillFromPdf(id, sid, f).catch(() => {});
    } catch (e) { toast(`„${f.name}“: ${e.message || 'Ablegen fehlgeschlagen'}`); await new Promise(r => setTimeout(r, 2600)); }
  }
  if (ready.length > 1 && ok) setTimeout(() => toast(`${ok} von ${ready.length} Dateien abgelegt`), 2700);
}
async function renameTripFile(id, from, name0) {
  const ext = (from.match(/\.[^./]+$/) || [''])[0];
  let name = name0.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/[. ]+$/, '').trim();
  if (!name) { toast('Bitte einen Namen eingeben'); return; }
  if (ext && !name.toLowerCase().endsWith(ext.toLowerCase())) name += ext;
  const dir = from.slice(0, from.lastIndexOf('/') + 1);
  if (dir + name === from) { docRen = null; render(); return; }
  toast('Wird umbenannt …');
  try {
    const r = await dbxApi('files/move_v2', { from_path: from, to_path: dir + name, autorename: true });
    const m = r.metadata || {}; docRen = null;
    commit({ t: 'renameFile', l: id, from, to: m.path_display || dir + name, name: m.name || name });
    toast(`Umbenannt in „${m.name || name}“`);
  } catch (e) { toast('Umbenennen hat nicht geklappt – ist die Datei noch in der Dropbox?'); }
}
let pdfjs = null;
async function pdfText(file) {
  if (!pdfjs) { pdfjs = await import(new URL('lib/pdf.min.mjs', location.href).href); pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', location.href).href; }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; let out = '';
  for (let n = 1; n <= Math.min(doc.numPages, 6); n++) { const c = await (await doc.getPage(n)).getTextContent(); out += c.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n'; }
  return out;
}
/* Buchungsdaten aus einem PDF übernehmen: leere Felder sofort, Abweichungen nur nach Rückfrage (mit Vermerk in den Notizen) */
const fmtDE = iso => { const x = dParts(iso); return x ? `${String(x[2]).padStart(2, '0')}.${String(x[1]).padStart(2, '0')}.${x[0]}` : iso; };
function sameVal(k, a, b) {
  const n = v => String(v || '').toLowerCase().trim();
  if (k === 'phone' || k === 'price') return n(a).replace(/[^\d]/g, '').replace(/0+$/, '') === n(b).replace(/[^\d]/g, '').replace(/0+$/, '');
  if (k === 'place') { const x = n(a).replace(/[\s,.-]/g, '').replace(/strasse/g, 'straße'), y = n(b).replace(/[\s,.-]/g, '').replace(/strasse/g, 'straße'); return x.includes(y) || y.includes(x); }
  if (k === 'seats' || k === 'host') return n(a).replace(/[\s,;.]/g, '') === n(b).replace(/[\s,;.]/g, '');
  if (k === 'url' || k === 'accom') return n(a).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '') === n(b).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  return n(a) === n(b);
}
async function fillFromPdf(id, sid, file) {
  try { return await fillFromText(id, sid, await pdfText(file), file.name); } catch (e) { return -1; /* PDF ohne lesbaren Text: nur als Dokument gespeichert */ }
}
async function fillFromText(id, sid, text, source) {
  {
    const S = stationsOf(id), multi = S.length > 1, T = S.find(y => y.id === sid) || {};
    const ev = isEvent(id), x = ev ? parseEvent(text) : parseNotes(text, T.name || meta(id).name), patch = {}, got = [], diff = [];
    const names = ev ? { from: 'Datum', start: 'Beginn', entry: 'Einlass', seats: 'Plätze', host: 'Veranstaltungsort', place: 'Adresse', booking: 'Bestellnummer', price: 'Preis' }
      : { place: 'Ort', from: multi ? 'Anreise' : 'Abreise', to: multi ? 'Abreise' : 'Rückkehr', room: 'Zimmer', contact: 'Kontaktperson', booking: 'Buchungsnummer', price: 'Gesamtpreis', phone: 'Telefon', email: 'E-Mail', accom: 'Unterkunft', url: 'Buchungsseite' };
    if (ev && x.start && !x.entry && !T.start && T.entry === x.start) { patch.entry = ''; got.push('Uhrzeit von Einlass nach Beginn'); } // Zeit stand versehentlich bei Einlass
    if (x.price && T.price && T.price !== x.price && sameVal('price', T.price, x.price)) { patch.price = x.price; got.push('Preis-Schreibweise'); } // gleicher Betrag, nur Schreibweise angleichen
    Object.keys(names).forEach(k => { if (!x[k]) return; if (!T[k]) { patch[k] = x[k]; got.push(names[k]); } else if (!sameVal(k, T[k], x[k])) diff.push({ k, label: names[k], old: T[k], neu: x[k] }); });
    if (multi && x.hotel && (!T.name || T.name === 'Neue Station')) { const city = (x.place || '').match(/\d{5}\s+([^,]+)$/); patch.name = city ? city[1].trim() : x.hotel; got.unshift('Name'); }
    if (got.length) { commit({ t: 'setStation', l: id, s: sid, patch }); if (patch.place) geocode(id, sid, patch.place, true); toast(`Aus ${source === 'Notizen' ? 'den Notizen' : 'dem PDF'} übernommen: ` + got.join(', ')); }
    if (diff.length) askDiffs(id, sid, source, diff);
    return got.length + diff.length;
  }
}
function askDiffs(id, sid, fname, diff) {
  const show = (k, v) => k === 'from' || k === 'to' ? fmtDE(v) : v;
  const ov = document.createElement('div'); ov.className = 'notesheet';
  ov.innerHTML = `<div class="notecard" role="dialog" aria-modal="true"><div class="notehead"><b>Abweichungen gefunden</b></div>
    <div class="notebody" style="font-size:15px"><p style="margin:0 0 10px;color:var(--muted)">${fname === 'Notizen' ? 'In den Notizen' : `In „${esc(fname)}“`} stehen andere Angaben als eingetragen. Was soll übernommen werden?</p>
    ${diff.map((d, n) => `<label class="diffrow"><input type="checkbox" data-n="${n}"><span><b>${esc(d.label)}</b><br><s>${esc(show(d.k, d.old))}</s> → <b>${esc(show(d.k, d.neu))}</b></span></label>`).join('')}</div>
    <div class="diffbtns"><button class="secondary" data-keep>Beibehalten</button><button class="primary" data-take>Übernehmen</button></div></div>`;
  ov.addEventListener('click', ev => {
    if (ev.target.closest('[data-keep]') || ev.target === ov) { ev.stopPropagation(); ov.remove(); return; }
    if (!ev.target.closest('[data-take]')) return;
    ev.stopPropagation();
    const pick = [...ov.querySelectorAll('input[data-n]:checked')].map(i => diff[+i.dataset.n]); ov.remove();
    if (!pick.length) return;
    const patch = {}; pick.forEach(d => { patch[d.k] = d.neu; }); if (patch.place) { patch.lat = ''; patch.lon = ''; }
    commit({ t: 'setStation', l: id, s: sid, patch });
    if (patch.place) geocode(id, sid, patch.place, true);
    const now = new Date(), st = (stationsOf(id).find(y => y.id === sid) || {}).name, multi = stationsOf(id).length > 1;
    const line = `${now.getDate()}.${now.getMonth() + 1}.: ${multi && st ? st + ' – ' : ''}${pick.map(d => `${d.label} von ${show(d.k, d.old)} auf ${show(d.k, d.neu)}`).join(', ')} geändert (aus ${fname === 'Notizen' ? 'den Notizen' : fname})`;
    const notes = ((view.lists[id] || {}).trip || {}).notes || '';
    commit({ t: 'setTrip', l: id, patch: { notes: notes ? notes.replace(/\s+$/, '') + '\n' + line : line } });
    toast(`${pick.length} Angabe${pick.length === 1 ? '' : 'n'} geändert – in den Notizen vermerkt`);
  });
  document.body.appendChild(ov);
}
async function openTripDoc(id, path) {
  const w = window.open('', '_blank'); // sofort öffnen, sonst blockiert das iPhone das Fenster
  try { const j = await dbxApi('files/get_temporary_link', { path }); if (w) w.location.href = j.link; else location.href = j.link; }
  catch (e) { if (w) w.close(); toast('Dokument nicht erreichbar – besteht eine Verbindung?'); }
}
/* ---------- Ausstattung der Unterkunft (Logik und Datenformat: ausstattung.js) ---------- */
const EQ_POLL = 60000; // Ergebnisordner höchstens einmal pro Minute ansehen, und nur bei offenen Aufträgen
const eqFound = new Map(); // Auftrags-ID → { pkg } oder { error } (gelesenes, noch nicht übernommenes Ergebnis)
const eqSeen = new Map(); // Dateipfad+Stand → bereits gelesen
let eqEdit = null, eqLast = 0, eqBusy = false, eqError = '';
const eqOpenMap = lsGet('eqopen', {}); // je Gerät gemerkt: welcher Bereich aufgeklappt ist
const stOf = (id, sid) => stationsOf(id).find(y => y.id === sid) || {};
const eqOrders = () => Object.keys(view.lists).flatMap(l => ((view.lists[l].trip || {}).stations || []).filter(s => s.equip && Ausstattung.isOpen(s.equip.order)).map(s => ({ l, s: s.id, eq: s.equip })));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const eqTown = place => { const m = String(place || '').match(/\b\d{4,5}\s+([^,\n]+)/); return m ? m[1].trim() : ''; }; // nur der Ort, nie Straße und Hausnummer
const eqLine = it => `${it.q > 1 ? `${it.q} × ` : ''}${esc(it.n)}`;
function eqStatus(eq) {
  const o = eq.order; if (!o) return null;
  if (o.end === 'uebernommen') return null;
  if (o.end) return { cls: 'err', text: o.end === 'nicht_moeglich' ? 'Recherche war nicht möglich' : 'Ergebnis verworfen', sub: o.note || '' };
  const f = eqFound.get(o.id);
  if (f && f.pkg) return f.pkg.status === 'nicht_moeglich' ? { cls: 'err', text: 'ChatGPT konnte nichts ermitteln', sub: f.pkg.note, act: 'ack' } : { cls: 'ok', text: 'Ergebnis ist da – bitte prüfen', sub: `${f.pkg.items.length} Merkmale`, act: 'review' };
  if (f && f.error) return { cls: 'err', text: 'Ergebnis ist fehlerhaft', sub: f.error + '. Es wurde nichts übernommen.', act: 'wait' };
  if (!o.sent) return { cls: 'busy', text: 'Auftrag wird vorbereitet', sub: eqError || 'Noch nicht in der Dropbox. Das passiert beim nächsten Abgleich.', act: 'prep' };
  return { cls: 'busy', text: 'Auftrag liegt bereit', sub: `Seit ${fmtDE(o.on)} in der Dropbox, wartet auf ChatGPT.`, act: 'wait' };
}
function eqCard(id, sid, T, ed) {
  const eq = T.equip || {}, items = eq.items || [], st = eqStatus(eq), k = id + ':' + sid, editing = ed || eqEdit === k, open = editing || !!eqOpenMap[k] || !items.length;
  const b = (act, icon, label) => `<button class="tlink tadd" data-act="${act}" data-st="${sid}">${I[icon] || "+"} ${label}</button>`;
  let status = '';
  if (st) status = `<div class="eqstate ${st.cls}"><span class="dot ${st.cls}"></span><div><b>${esc(st.text)}</b>${st.sub ? `<small>${esc(st.sub)}</small>` : ''}</div></div>`
    + (st.act === 'review' ? `<button class="primary eqgo" data-act="eqReview" data-st="${sid}">Ergebnis prüfen</button>` : '')
    + (st.act === 'ack' ? `<button class="secondary eqgo" data-act="eqAck" data-st="${sid}">Verstanden</button>` : '')
    + (st.act === 'wait' ? `<a class="secondary eqgo" href="https://chatgpt.com/" target="_blank" rel="noopener" data-act="eqNudge" data-st="${sid}">Auftrag kopieren und ChatGPT öffnen</a>` : '')
    + (st.act === 'wait' || st.act === 'prep' ? `<div class="eqmini">${st.act === 'wait' ? `<button class="textbtn" data-act="eqCheck">Nach Ergebnis sehen</button>` : ''}<button class="textbtn" data-act="eqCancel" data-st="${sid}">Auftrag zurückziehen</button></div>` : '');
  const own = items.filter(x => x.use === 'eigen').length, sh = items.filter(x => x.use === 'gemein').length;
  const list = Ausstattung.GROUPS.map(g => [g, items.filter(x => x.g === g[0])]).filter(x => x[1].length).map(([g, xs]) => `<div class="eqgroup"><h3>${I[g[2]] || ''}${esc(g[1])}</h3><ul>${xs.map(it => {
    const tags = (it.no ? '<span class="eqtag no">nicht vorhanden</span>' : '') + (it.use === 'gemein' ? '<span class="eqtag shared">Gemeinschaft</span>' : !it.use && Ausstattung.usage(it) && !it.no ? '<span class="eqtag open">Nutzung unklar</span>' : '') + (it.by === 'M' ? '<span class="eqtag mine">von euch</span>' : it.lock ? '<span class="eqtag mine">von euch geändert</span>' : '') + (it.gone ? '<span class="eqtag gone">zuletzt nicht mehr genannt</span>' : '');
    const inner = `<span class="eqico" aria-hidden="true">${ico(Ausstattung.iconOf(it))}</span><span class="eqtxt"><b>${eqLine(it)}</b>${it.d ? `<small>${esc(it.d)}</small>` : ''}${tags ? `<span class="eqtags">${tags}</span>` : ''}</span>`;
    return `<li class="${it.no ? 'isno' : ''}">${editing ? `<button class="eqrow" data-act="eqItem" data-st="${sid}" data-i="${esc(it.id)}" aria-label="${esc(it.n)} bearbeiten">${inner}<span class="eqpen">${I.edit}</span></button>` : `<div class="eqrow">${inner}</div>`}</li>`; }).join('')}</ul></div>`).join('');
  const srcs = (eq.sources || []).map(s => { const t = `${esc(s.title || 'Quelle')}${s.official ? ' (offizielle Seite)' : ''}`; return `<div>${s.url && Ausstattung.isUrl(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${t}</a>` : t}, Stand ${fmtDE(s.at)}</div>`; }).join('');
  const busy = Ausstattung.isOpen(eq.order), acts = `<div class="eqacts">
    ${busy ? '' : b('eqOrder', 'refresh', items.length ? 'Ausstattung aktualisieren' : 'Ausstattung ermitteln')}
    ${b('eqImport', 'file', 'Beschreibung importieren')}
    ${editing || !items.length ? b('eqItem', 'plus', 'Merkmal hinzufügen') : ''}
    ${items.length && !ed ? b('eqEdit', editing ? 'tick' : 'edit', editing ? 'Bearbeiten beenden' : 'Ausstattung bearbeiten') : ''}
    ${editing && (eq.hide || []).length ? b('eqUnhide', 'back', `${eq.hide.length} gelöschte${eq.hide.length === 1 ? 's' : ''} Merkmal${eq.hide.length === 1 ? '' : 'e'} beim Aktualisieren wieder zulassen`) : ''}</div>`;
  const body = `${list}${items.length ? `<div class="eqsrc">${srcs || '<div>Von Hand eingetragen</div>'}<div>Was hier nicht steht, ist unbekannt. Es heißt nicht, dass es fehlt.</div></div>` : st ? '' : '<div class="cnote">Noch nichts hinterlegt. ChatGPT kann die Ausstattung auf der offiziellen Seite nachsehen, oder du fügst den Text der Beschreibung ein.</div>'}${acts}`;
  const sum = [`${items.length} Merkmal${items.length === 1 ? '' : 'e'}`, own && `${own} eigene`, sh && `${sh} gemeinschaftlich`, eq.at && `Stand ${fmtDE(eq.at)}`].filter(Boolean).join(' · ');
  const head = items.length && !editing ? `<button class="tch eqhead" data-act="eqToggle" data-st="${sid}" aria-expanded="${open}">${I.sofa}<span>Ausstattung</span><i class="${open ? 'up' : ''}">${I.chev || ''}</i></button>` : `<div class="tch">${I.sofa}<span>Ausstattung</span></div>`;
  return `<section class="tcard eqcard">${head}${status}${items.length ? `<div class="eqsum">${sum}</div>` : ''}${open ? body : ''}</section>`;
}
/* Eigenes Fenster (bleibt beim Abgleich im Hintergrund erhalten). onClick bekommt das angetippte Element mit data-x. */
function eqSheet(title, html, onClick) {
  const ov = document.createElement('div'); ov.className = 'notesheet eqsheet';
  ov.innerHTML = `<div class="notecard" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="notehead"><b>${esc(title)}</b><button class="iconbtn small" data-x="close" aria-label="Schließen">✕</button></div>${html}</div>`;
  ov.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('[data-x]'); if (b && b.dataset.x === 'close') { ov.remove(); return; } if (b) onClick(b, ov); });
  document.body.appendChild(ov); return ov;
}
const eqVal = (ov, n) => ((ov.querySelector(`[data-e="${n}"]`) || {}).value || '').trim();
const eqCommit = (l, s, x) => commit({ t: 'equip', l, s, ...x });
function eqOrderSheet(id, sid) {
  const T = stOf(id, sid), eq = T.equip || {}, name = T.host || T.name || '';
  const urls = [...new Set([eq.url, T.accom, T.url, ...(T.links || []).map(x => x.u)].filter(Boolean).map(Ausstattung.normUrl))];
  eqSheet(eq.items ? 'Ausstattung aktualisieren' : 'Ausstattung ermitteln', `<div class="notebody eqform">
      <p>ChatGPT sieht auf der offiziellen Seite nach. Du prüfst das Ergebnis, bevor etwas übernommen wird.${eq.items ? ' Eure eigenen Einträge und Änderungen bleiben erhalten.' : ''}</p>
      <label class="tfield"><span>Internetadresse der Unterkunft</span><input type="url" data-e="url" value="${esc(urls[0] || '')}" placeholder="https://…" autocomplete="off" autocapitalize="off"></label>
      ${urls.length > 1 ? `<div class="equrls">${urls.map(u => `<button class="kindbtn" data-x="url" data-u="${esc(u)}">${esc(Ausstattung.host(u))}${esc((u.replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*/, '')).slice(-24))}</button>`).join('')}</div>` : ''}
      <label class="tfield"><span>Unterkunft</span><input type="text" data-e="name" value="${esc(name)}" autocomplete="off"></label>
      <label class="tfield"><span>Zimmer oder Apartment</span><input type="text" data-e="unit" value="${esc(T.room || '')}" placeholder="z. B. Apartment S2" autocomplete="off"></label>
      <p class="hint">Am besten die Seite genau dieses Zimmers. Bitte keinen Link mit persönlicher Buchung. In den Auftrag kommen nur diese drei Angaben, der Ortsname und die schon ermittelte Ausstattung.</p></div>
    <div class="diffbtns"><button class="secondary" data-x="close">Abbrechen</button><button class="primary" data-x="go">Anlegen</button></div>`, (b, ov) => {
    if (b.dataset.x === 'url') { ov.querySelector('[data-e="url"]').value = b.dataset.u; return; }
    const url = Ausstattung.normUrl(eqVal(ov, 'url')), nm = Ausstattung.clean(eqVal(ov, 'name'));
    if (url && !Ausstattung.isUrl(url)) { toast('Die Internetadresse stimmt nicht'); return; }
    if (!url && !nm) { toast('Bitte Adresse oder Name eintragen'); return; }
    ov.remove(); eqLast = 0; eqError = '';
    eqCommit(id, sid, { do: 'order', uid: 'u-' + uid(), order: { id: 'a-' + uid(), kind: eq.items ? 'aktualisierung' : 'neu', on: today(), url, name: nm, unit: Ausstattung.clean(eqVal(ov, 'unit')), town: eqTown(T.place), was: { name: Ausstattung.clean(name), unit: Ausstattung.clean(T.room || '') } } });
    toast('Auftrag angelegt');
  });
}
function eqItemSheet(id, sid, iid) {
  const it = ((stOf(id, sid).equip || {}).items || []).find(x => x.id === iid), x = it || { use: 'eigen' };
  eqSheet(it ? 'Merkmal bearbeiten' : 'Merkmal hinzufügen', `<div class="notebody eqform">
      <label class="tfield"><span>Merkmal</span><input type="text" data-e="n" maxlength="80" value="${esc(x.n || '')}" placeholder="z. B. Wasserkocher" autocomplete="off"></label>
      <label class="tfield"><span>Einzelheiten</span><input type="text" data-e="d" maxlength="200" value="${esc(x.d || '')}" placeholder="z. B. 2 Platten, Induktion" autocomplete="off"></label>
      <div class="trow2"><label class="tfield"><span>Anzahl</span><input type="number" inputmode="numeric" min="1" max="99" data-e="q" value="${x.q || ''}"></label>
      <label class="tfield"><span>Bereich</span><select data-e="g"><option value="">automatisch</option>${Ausstattung.GROUPS.map(g => `<option value="${g[0]}" ${x.g === g[0] ? 'selected' : ''}>${esc(g[1])}</option>`).join('')}</select></label></div>
      <label class="tfield"><span>Nutzung</span><select data-e="use"><option value="eigen" ${x.use === 'eigen' ? 'selected' : ''}>nur für uns (eigen)</option><option value="gemein" ${x.use === 'gemein' ? 'selected' : ''}>gemeinschaftlich</option><option value="" ${!x.use ? 'selected' : ''}>unklar</option></select></label>
      <label class="tcheck"><input type="checkbox" data-e="no" ${x.no ? 'checked' : ''}><span>ausdrücklich nicht vorhanden</span></label></div>
    <div class="diffbtns">${it ? '<button class="secondary danger" data-x="del">Löschen</button>' : '<button class="secondary" data-x="close">Abbrechen</button>'}<button class="primary" data-x="save">Speichern</button></div>`, (b, ov) => {
    if (b.dataset.x === 'del') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Wirklich?'; return; } ov.remove(); eqCommit(id, sid, { do: 'del', i: iid }); toast(`„${it.n}“ gelöscht`); return; }
    const n = Ausstattung.clean(eqVal(ov, 'n'), 80); if (!n) { toast('Bitte einen Namen eintragen'); return; }
    const c = Ausstattung.classify(n), q = Math.min(99, Math.max(0, parseInt(eqVal(ov, 'q'), 10) || 0));
    const v = { n, d: Ausstattung.clean(eqVal(ov, 'd')), q: q > 1 ? q : 0, g: eqVal(ov, 'g') || (c ? c[2] : 'sonst'), use: eqVal(ov, 'use'), no: ov.querySelector('[data-e="no"]').checked };
    const patch = {}; Object.keys(v).forEach(f => { if (!it || (v[f] || '') !== (it[f] || '')) patch[f] = v[f]; });
    ov.remove(); if (!Object.keys(patch).length) return;
    eqCommit(id, sid, it ? { do: 'item', i: iid, patch } : { do: 'item', isNew: true, i: 'm-' + uid(), key: c ? c[0] : 'x-' + (Ausstattung.slug(n) || uid()), patch });
    eqOpenMap[id + ':' + sid] = 1; lsSet('eqopen', eqOpenMap); render(); toast(it ? 'Gespeichert' : `„${n}“ hinzugefügt`);
  });
}
/* Vorschau: was kommt dazu, was ändert sich, was bleibt geschützt. Erst „Übernehmen“ schreibt. */
function eqReview(id, sid, pkg, unknown = []) {
  const T = stOf(id, sid), eq = T.equip || {}, no = Ausstattung.reject(eq, pkg); if (no) { toast(no); return; }
  const was = (eq.order || {}).was || {}, now = { name: Ausstattung.clean(T.host || T.name || ''), unit: Ausstattung.clean(T.room || '') };
  const moved = pkg.order && (was.name !== now.name || was.unit !== now.unit);
  const p = Ausstattung.plan(eq, pkg), warn = [...Ausstattung.warnings(eq, pkg), ...(moved ? ['Unterkunft oder Zimmer wurden seit dem Auftrag geändert. Bitte prüfen, ob das Ergebnis noch passt.'] : [])];
  const L = { n: 'Name', g: 'Bereich', q: 'Anzahl', d: 'Einzelheiten', use: 'Nutzung', no: 'Vorhanden' };
  const show = (f, v) => f === 'g' ? Ausstattung.groupOf(v)[1] : f === 'use' ? (v === 'eigen' ? 'eigen' : v === 'gemein' ? 'gemeinschaftlich' : 'unklar') : f === 'no' ? (v ? 'nein' : 'ja') : v || 'ohne';
  const box = (key, inner) => `<label class="diffrow"><input type="checkbox" checked data-key="${esc(key)}"><span>${inner}</span></label>`;
  const sub = i => [Ausstattung.groupOf(i.g)[1], i.use === 'gemein' && 'gemeinschaftlich', i.no && 'nicht vorhanden', i.d].filter(Boolean).map(esc).join(' · ');
  const part = (t, rows) => rows.length ? `<h3>${t} (${rows.length})</h3>${rows.join('')}` : '';
  const any = p.add.length + p.change.length;
  eqSheet('Ergebnis prüfen', `<div class="notebody eqform">
    ${pkg.sources.map(s => `<p>Quelle: ${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}${s.official ? ' (offizielle Seite)' : ''}, ${fmtDE(s.at)}</p>`).join('')}${pkg.note ? `<p>Hinweis: ${esc(pkg.note)}</p>` : ''}
    ${warn.map(w => `<p class="eqwarn">${esc(w)}</p>`).join('')}
    ${any ? '' : '<p><b>Keine Änderungen.</b> Die gespeicherten Angaben sind aktuell.</p>'}
    ${part('Neu', p.add.map(i => box(i.key, `<b>${eqLine(i)}</b><br><small>${sub(i)}</small>`)))}
    ${part('Geändert', p.change.map(c => box(c.inc.key, `<b>${esc(c.cur.n)}</b><br><small>${c.diff.map(f => `${L[f]}: <s>${esc(show(f, c.cur[f]))}</s> → ${esc(show(f, c.inc[f]))}`).join('<br>')}</small>`)))}
    ${part('Bleibt wie von euch eingetragen', p.kept.map(c => `<div class="eqkeep"><b>${eqLine(c.cur)}</b>${c.inc.d && c.inc.d !== c.cur.d ? `<small>Quelle sagt: ${esc(c.inc.d)}</small>` : ''}</div>`))}
    ${part('Von euch gelöscht, bleibt weg', p.hidden.map(i => `<div class="eqkeep">${eqLine(i)}</div>`))}
    ${part('Nicht mehr genannt, bleibt mit Hinweis stehen', p.gone.map(i => `<div class="eqkeep">${eqLine(i)}</div>`))}
    ${part('Nicht zugeordnet, wird nicht übernommen', unknown.slice(0, 12).map(u => `<div class="eqkeep">${esc(u.slice(0, 140))}</div>`))}
    ${p.same ? `<p>${p.same} Merkmal${p.same === 1 ? ' ist' : 'e sind'} unverändert.</p>` : ''}</div>
    <div class="diffbtns">${pkg.order ? '<button class="secondary" data-x="drop">Verwerfen</button>' : '<button class="secondary" data-x="close">Abbrechen</button>'}<button class="primary" data-x="take">${any ? 'Übernehmen' : 'Stand bestätigen'}</button></div>`, (b, ov) => {
    if (b.dataset.x === 'drop') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Wirklich?'; return; } ov.remove(); eqCommit(id, sid, { do: 'close', id: pkg.order, end: 'verworfen', res: pkg.id }); toast('Verworfen – es wurde nichts übernommen'); return; }
    const skip = [...ov.querySelectorAll('input[data-key]:not(:checked)')].map(i => i.dataset.key), again = Ausstattung.reject(stOf(id, sid).equip, pkg);
    ov.remove(); if (again) { toast(again); return; }
    eqOpenMap[id + ':' + sid] = 1; lsSet('eqopen', eqOpenMap); eqCommit(id, sid, { do: 'import', pkg, skip, on: today() }); toast('Ausstattung übernommen');
  });
}
function eqImportSheet(id, sid) {
  const T = stOf(id, sid), eq = T.equip || {};
  const ov = eqSheet('Beschreibung importieren', `<div class="notebody eqform"><p>Text der Ausstattung von der Webseite oder aus der Buchungsmail einfügen. Auch ein Ergebnis von ChatGPT (JSON) passt hier hinein.</p>
      <label class="tfield"><span>Text</span><textarea class="tarea eqpaste" rows="8" data-e="txt" placeholder="z. B. Küche: Herd, Backofen, Spülmaschine"></textarea></label>
      <label class="tlink filebtn"><input type="file" accept=".json,.txt,application/json,text/plain">${I.file} Datei wählen</label>
      <label class="tfield"><span>Woher stammt der Text? (Internetadresse, freiwillig)</span><input type="url" data-e="url" value="${esc(Ausstattung.normUrl(eq.url || T.accom || ''))}" autocomplete="off"></label></div>
    <div class="diffbtns"><button class="secondary" data-x="close">Abbrechen</button><button class="primary" data-x="go">Weiter zur Prüfung</button></div>`, (b, o) => {
    const txt = eqVal(o, 'txt'), url = Ausstattung.normUrl(eqVal(o, 'url')); if (!txt) { toast('Bitte zuerst Text einfügen'); return; }
    if (url && !Ausstattung.isUrl(url)) { toast('Die Internetadresse stimmt nicht'); return; }
    let r; try { r = /^\s*(\{|```)/.test(txt) ? { pkg: Ausstattung.parse(txt), unknown: [] } : Ausstattung.fromText(txt, { id: 't-' + uid(), at: today(), url }); } catch (e) { toast(e.message); return; }
    if (!r.pkg.items.length) { toast(r.pkg.status === 'nicht_moeglich' ? 'Dieses Ergebnis enthält keine Ausstattung' : 'Darin habe ich keine Ausstattung erkannt'); return; }
    const no = Ausstattung.reject(eq, r.pkg); if (no) { toast(no); return; }
    o.remove(); eqReview(id, sid, r.pkg, r.unknown);
  });
  ov.querySelector('input[type=file]').addEventListener('change', e => { e.stopPropagation(); const f = e.target.files[0]; pickDone(); if (!f) return; if (f.size > 1e6) { toast('Die Datei ist zu groß'); return; } f.text().then(t => { ov.querySelector('[data-e="txt"]').value = t; }).catch(() => toast('Datei nicht lesbar')); });
}
/* Aufträge ablegen und Ergebnisse abholen. Schreibt nur neue Auftragsdateien, liest nur ergebnis-*.json, löscht nichts (nur „zurückziehen“ entfernt den eigenen Auftrag). */
async function eqPoll(force) {
  if (eqBusy || !connected() || document.querySelector('input:focus,textarea:focus,select:focus')) return;
  const orders = eqOrders(); if (!orders.length) return;
  if (!force && Date.now() - eqLast < EQ_POLL) return;
  eqBusy = true; eqLast = Date.now(); let changed = false;
  try {
    for (const o of orders.filter(x => !x.eq.order.sent)) {
      const r = await fetch('https://content.dropboxapi.com/2/files/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': dbxArg({ path: `${Ausstattung.DIR}/auftrag-${o.eq.order.id}.json`, mode: 'add', autorename: false, mute: true }) }, body: new Blob([JSON.stringify(Ausstattung.orderFile(o.eq), null, 1)], { type: 'application/octet-stream' }) });
      if (!r.ok && !(r.status === 409 && (await r.text()).includes('conflict'))) throw new Error('Auftrag konnte nicht abgelegt werden (' + r.status + ')'); // Konflikt = liegt schon da
      eqCommit(o.l, o.s, { do: 'sent', id: o.eq.order.id });
    }
    eqError = '';
    let j = await dbxApi('files/list_folder', { path: Ausstattung.DIR }), files = j.entries;
    while (j.has_more) { j = await dbxApi('files/list_folder/continue', { cursor: j.cursor }); files = files.concat(j.entries); }
    for (const o of orders) {
      const oid = o.eq.order.id, mine = files.filter(f => f['.tag'] === 'file' && f.name.startsWith(`ergebnis-${oid}`) && /^(-\d+)?( ?\(\d+\))?\.json$/i.test(f.name.slice(9 + oid.length))).sort((a, b) => (a.server_modified < b.server_modified ? 1 : -1));
      const f = mine[0]; if (!f) continue; // die neueste Datei zählt
      const tag = f.path_lower + '|' + f.rev; if (eqSeen.get(oid) === tag) continue;
      let res; if (f.size > 1e6) res = { error: 'Die Datei ist zu groß' };
      else { const txt = await (await dbxGetFile(f.path_lower)).text(); // Netzfehler: beim nächsten Mal erneut versuchen
        try { const pkg = Ausstattung.parse(txt); if (pkg.order !== oid) throw new Error('Die Auftrags-ID passt nicht'); const no = Ausstattung.reject(o.eq, pkg); if (no) throw new Error(no); res = { pkg }; } catch (e) { res = { error: e.message }; } }
      eqSeen.set(oid, tag); eqFound.set(oid, res); changed = true;
    }
  } catch (e) { if (orders.some(x => !x.eq.order.sent)) { eqError = navigator.onLine === false ? 'Offline. Wird nachgeholt, sobald wieder Internet da ist.' : e.message; changed = true; } if (force === true) toast(navigator.onLine === false ? 'Offline' : 'Dropbox gerade nicht erreichbar'); }
  finally { eqBusy = false; }
  if (changed && !document.querySelector('input:focus,textarea:focus,select:focus')) render();
  if (force === true && !changed) toast('Noch kein neues Ergebnis da');
}
const openCards = new Set(); // aufgeklappte leere Abschnitte
let linkEdit = null; // 'sid:k' oder 'sid:neu'
/* Links je Station: Bezeichnung + Adresse, angezeigt wird nur die Bezeichnung */
function linksHtml(sid, T) {
  const L = T.links || [], form = (x, k) => `<div class="cform">
      <label class="tfield"><span>Bezeichnung</span><input type="text" data-lk="t" value="${esc(x.t || '')}" placeholder="z. B. Maut-Vignette" autocomplete="off"></label>
      <label class="tfield"><span>Adresse (Link)</span><input type="url" data-lk="u" value="${esc(x.u || '')}" placeholder="https://…" autocomplete="off"></label>
      <div class="diffbtns"><button class="secondary" data-act="linkCancel">Abbrechen</button><button class="primary" data-act="linkSave" data-st="${sid}" data-k="${k}">Speichern</button></div>
      ${k !== 'neu' ? `<button class="textbtn" data-act="linkDel" data-st="${sid}" data-k="${k}" style="color:#B91C1C;margin-top:6px">Link löschen</button>` : ''}</div>`;
  return L.map((x, k) => linkEdit === sid + ':' + k ? form(x, k) : `<div class="tdoc"><a class="tlink" href="${esc(linkHref(x.u))}" target="_blank" rel="noopener">${I.link || ''}${esc(x.t || linkShort(x.u))}</a><button class="iconbtn small" data-act="linkEdit" data-st="${sid}" data-k="${k}" aria-label="Link bearbeiten">${I.edit}</button></div>`).join('')
    + (linkEdit === sid + ':neu' ? form({}, 'neu') : `<button class="tlink tadd" data-act="linkEdit" data-st="${sid}" data-k="neu">${I.plus || '+'} Link hinzufügen</button>`);
}
let docDel = null, docRen = null, photoDelK = null; // docRen = Pfad der Datei, die gerade umbenannt wird
/* Beträge einheitlich: „130,87“, „€ 130,87“, „130.87 EUR“ → „EUR 130,87“; „89,00“ → „EUR 89,-“; anderer Text bleibt */
function fmtPrice(v) {
  const m = String(v || '').trim().match(/^(?:EUR|€)?\s*(\d{1,3}(?:\.\d{3})*|\d+)(?:[,.](\d{1,2}|-))?\s*(?:EUR|€|Euro)?$/i);
  if (!m) return String(v || '').trim();
  const c = !m[2] || m[2] === '-' || /^0+$/.test(m[2]) ? '-' : m[2].padEnd(2, '0');
  return `EUR ${m[1]},${c}`;
}
/* Termin-Felder aus einer Ticket-Bestätigung (z. B. Eventim) lesen */
function parseEvent(txt) {
  const out = {}, t = txt.replace(/\r/g, '').replace(/[ \t\u00a0]+/g, ' ');
  const val = re => { const m = t.match(re); return m ? m[1].trim() : ''; }; // Wert in derselben oder der nächsten Zeile
  const dt = t.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s*,?\s*(?:um\s*)?(\d{1,2})[:.](\d{2}))?/);
  if (dt) { out.from = `${dt[3]}-${dt[2].padStart(2, '0')}-${dt[1].padStart(2, '0')}`; if (dt[4]) out.start = `${dt[4].padStart(2, '0')}:${dt[5]}`; }
  const hm = re => { const m = t.match(re); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
  const beg = hm(/Beginn\s*:?\s*(?:\n\s*)?(\d{1,2})[:.](\d{2})/i); if (beg) out.start = beg;
  const ein = hm(/Einlass\s*:?\s*(?:\n\s*)?(?:ab\s*)?(\d{1,2})[:.](\d{2})/i); if (ein) out.entry = ein;
  const ort = val(/(?:^|\n)\s*(?:Ort|Veranstaltungsort|Spielstätte|Location)\s*:?\s*\n?\s*([^\n]{3,120})/i);
  if (ort) { const m = ort.match(/^(.*?),\s*(.*\d{5}\s+.+)$/); if (m && !/\d/.test(m[1])) { out.host = m[1].trim(); out.place = m[2].trim(); } else if (/\d{5}/.test(ort)) out.place = ort; else out.host = ort; }
  if (out.place) out.place = out.place.replace(/(\d{5}\s+)([A-ZÄÖÜ]{2,})(?=$|,)/, (_, a, b) => a + b[0] + b.slice(1).toLowerCase()); // BERLIN → Berlin
  const seats = [...t.matchAll(/(?:^|\n)\s*((?:Block|Bereich|Rang|Sektor)\b[^\n]*?Reihe[^\n]*?Platz[^\n]*)/gi)].map(m => m[1].trim().replace(/\s+/g, ' '));
  if (seats.length) out.seats = [...new Set(seats)].join('\n');
  const nr = t.match(/(?:Bestellnummer|Auftragsnummer|Bestell-?Nr\.?|Buchungsnummer)\s*:?\s*\n?\s*([A-Z0-9][A-Z0-9\/-]{3,})/i); if (nr && /\d/.test(nr[1])) out.booking = nr[1];
  const pr = t.match(/(?:Gesamtsumme|Gesamtbetrag|Gesamtpreis|Endbetrag)\D{0,60}?([\d.]+),(\d{2})/i) || t.match(/(?:^|\n)\s*Summe\D{0,60}?([\d.]+),(\d{2})/i); if (pr) out.price = `EUR ${pr[1]},${pr[2] === '00' ? '-' : pr[2]}`;
  return out;
}
/* Leere Reise-Felder aus dem Notiztext füllen (z. B. eingefügte Buchungsbestätigung); nur auf dem iPhone, nichts wird verschickt */
function parseNotes(txt, tripName) {
  const out = {}, t = txt.replace(/\r/g, '');
  const mails = (t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || []).filter(m => !new RegExp('^(?:An|To|Cc)\\s*:.*' + m.replace(/[.+]/g, '\\$&'), 'mi').test(t)); if (mails.length) out.email = mails[mails.length - 1]; // Kontakt steht meist am Ende; Empfänger (An:) nicht
  const urls = [...new Set((t.match(/\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi) || []).map(u => u.replace(/[.,;:]+$/, '')))];
  const bk = urls.find(u => /book|buchung|booking/i.test(u)); if (bk) out.url = bk;
  const ac = urls.find(u => u !== bk); if (ac) out.accom = ac; else if (bk && !out.accom) out.accom = bk;
  const tel = t.match(/(?:Tel(?:efon)?\.?|Fon|Phone)[^\d+]{0,6}(\+?[\d][\d\s/().-]{5,}\d)/i) || t.match(/(?:^|\n)\s*(\+\d{2}[\d\s/().-]{6,}\d)\s*(?:\n|$)/); if (tel) out.phone = tel[1].replace(/\(0\)/, '').replace(/\s+/g, ' ').trim();
  const nr = [...t.matchAll(/(?:Belegnummer|Buchungsnummer|Buchungs-?Nr\.?|Reservierungsnummer|Bestätigungsnummer|Buchung)\s*:?\s*([A-Z0-9][A-Z0-9#\/-]{3,})/gi)].find(m => /\d/.test(m[1])); if (nr) out.booking = nr[1];
  const pr = t.match(/(?:Gesamtbetrag|Gesamtpreis|Gesamtsumme)\D{0,80}?([\d.]+),(\d{2})/i) || t.match(/Gesamt\D{0,80}?([\d.]+),(\d{2})/i); if (pr) out.price = `EUR ${pr[1]},${pr[2] === '00' ? '-' : pr[2]}`;
  const dr = t.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (dr) { const y = v => (v.length === 2 ? '20' + v : v), z = v => v.padStart(2, '0'); out.from = `${y(dr[3])}-${z(dr[2])}-${z(dr[1])}`; out.to = `${y(dr[6])}-${z(dr[5])}-${z(dr[4])}`; }
  // „Anreise: 23. Dez. 2026“ / „Abreise Datum: 25.12.2026“
  const MON = { jan: 1, feb: 2, mär: 3, maer: 3, mar: 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
  const dOf = str => { let m = str.match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{2,4})/); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    m = str.match(/(\d{1,2})\.?\s*([A-Za-zÄÖÜäöü]{3})[a-zäöü]*\.?\s*(\d{4})/); if (m && MON[m[2].toLowerCase()]) return `${m[3]}-${String(MON[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`; return ''; };
  const an = t.match(/(?:Anreise|Check-?in|Ankunft)(?:\s*Datum)?\s*:?\s*([^\n]{6,40})/i), ab = t.match(/(?:Abreise|Check-?out)(?:\s*Datum)?\s*:?\s*([^\n]{6,40})/i);
  if (an && dOf(an[1])) out.from = dOf(an[1]); if (ab && dOf(ab[1])) out.to = dOf(ab[1]);
  const adr = [...t.matchAll(/([A-ZÄÖÜ][\wäöüß.\- ]*?(?:straße|strasse|str\.|weg|platz|damm|allee|gasse|ring|ufer)\s*[\d][\w\-–]*)\s*,?\s*(\d{5}\s+[A-ZÄÖÜ][\wäöüß\- ]+)/gi)].map(m => `${m[1].trim()}, ${m[2].trim()}`);
  if (adr.length) out.place = adr.find(a => tripName && a.toLowerCase().includes(tripName.toLowerCase())) || adr.find(a => !/postanschrift/i.test(a)) || adr[0];
  const ct = t.match(/(?:Ansprechpartner(?:in)?|Kontaktperson|Ihr(?:e)? Gastgeber(?:in)?|Gastgeber(?:in)?|Vermieter(?:in)?)[^\S\n]*:?[^\S\n]*([A-ZÄÖÜ][^\n,;]{2,50})/);
  if (ct) out.contact = ct[1].trim();
  const room = t.match(/(?:Zimmerkategorie|Zimmertyp|Zimmerart|Kategorie|Apartment|Wohnung)[^\S\n]*:[^\S\n]*([^\n]{3,70})/i) || t.match(/(?:Objekt|Unterkunft)\s*\[([^\]]{3,60})\]/i);
  if (room) out.room = room[1].trim();
  const hotel = t.match(/(?:^|\n)[^\S\n]*(?:Hotel|Unterkunft)[^\S\n]*:[^\S\n]*([^\n]{3,60})/i); if (hotel) out.hotel = hotel[1].trim().replace(/^\[|\]$/g, '');
  if (out.place && out.hotel && !out.place.toLowerCase().includes(out.hotel.toLowerCase())) out.place = `${out.hotel}, ${out.place}`;
  return out;
}
let tripEdit = null; const geoTried = new Set();
const ST_FIELDS = ['name', 'host', 'room', 'contact', 'contacts', 'place', 'lat', 'lon', 'url', 'accom', 'guest', 'booking', 'price', 'phone', 'email', 'photo', 'docs', 'tickets', 'to', 'travel'];
/* Stationen einer Reise (ältere Reisen ohne Stationsliste gelten als eine Station „s0“) */
function stationsOf(id) {
  const L = view.lists[id] || {}, T = L.trip || {};
  if (T.stations) return T.stations;
  const s0 = { id: 's0', name: L.name || 'Station', from: L.date }; ST_FIELDS.forEach(k => { if (k !== 'name' && T[k] != null) s0[k] = T[k]; }); return [s0];
}
function mainStation(id) {
  const S = stationsOf(id), T = (view.lists[id] || {}).trip || {};
  const days = x => { const a = dParts(x.from), b = dParts(x.to); return a && b ? (new Date(b[0], b[1] - 1, b[2]) - new Date(a[0], a[1] - 1, a[2])) : 0; };
  return S.find(x => x.id === T.main) || S.slice().sort((a, b) => days(b) - days(a))[0];
}
const nights = x => { const a = dParts(x.from), b = dParts(x.to); if (!a || !b) return ''; const n = Math.round((new Date(b[0], b[1] - 1, b[2]) - new Date(a[0], a[1] - 1, a[2])) / 864e5); return n > 0 ? `${n} ${n === 1 ? 'Nacht' : 'Nächte'}` : ''; };
/* Anreise gehört zur Station: jede Fahrt hat st (Station); ohne st wird sie nach Datum zugeordnet
   (vor/ab Anreise einer Station → diese Station, Rückreise → letzte Station). */
function legStation(id, x) {
  const S = stationsOf(id); if (x.st && S.some(y => y.id === x.st)) return x.st;
  let r = S[0].id; if (x.date) S.forEach(y => { if (y.from && y.from <= x.date) r = y.id; });
  return r;
}
const stLegs = (id, sid) => legsOf(id).filter(x => legStation(id, x) === sid);
const legsCard = (id, sid, docs = '') => { const S = stationsOf(id), last = S[S.length - 1].id === sid;
  const back = last || new Set(stLegs(id, sid).map(x => x.date)).size > 1; // Rückfahrt gehört dazu (z. B. Fähre zurück)
  return tcard('train', S.length > 1 && !back ? 'Anreise' : 'Anreise &amp; Rückreise', travelSwitch(id, sid) + (docs ? `<div class="legday">${back ? 'Tickets für Hin- und Rückfahrt' : 'Tickets'}</div>${docs}` : '') + legsHtml(id, sid)); };
/* Schalter je Station: Anreise mit dem Auto oder mit Bahn & Bus (Station.travel, sonst Reise.travel; ohne Angabe 'oev', wenn Fahrten da sind) */
const travelOf = (id, sid) => (stationsOf(id).find(y => y.id === sid) || {}).travel || ((view.lists[id] || {}).trip || {}).travel || (stLegs(id, sid).length ? 'oev' : '');
function travelSwitch(id, sid) {
  const t = travelOf(id, sid), b = (k, ic, l) => `<button class="kindbtn ${t === k ? 'task' : ''}" data-act="travel" data-st="${sid}" data-tv="${k}">${I[ic] || ''} ${l}</button>`;
  let body = '';
  if (t === 'auto') {
    const S = stationsOf(id), n = S.findIndex(y => y.id === sid), st = S[n] || {}, prev = n > 0 ? S[n - 1] : null;
    const pt = x => x.lat != null ? `${x.lat},${x.lon}` : encodeURIComponent(x.place || '');
    const from = prev && prev.place ? `saddr=${pt(prev)}&` : '';
    body = st.place
      ? `<div class="legsearch"><a class="tlink" href="https://maps.apple.com/?${from}daddr=${pt(st)}&dirflg=d" target="_blank" rel="noopener">${I.route || ''}Route ${prev && prev.place ? `von ${esc(prev.name || 'vorher')} ` : ''}in Apple Karten</a></div>`
      : `<div class="cnote" style="margin-bottom:10px">Für die Route bitte beim Ort die Adresse eintragen.</div>`;
  }
  return `<div class="legmodes travelsw">${b('auto', 'van', 'Auto')}${b('oev', 'train', 'Bahn &amp; Bus')}${b('flug', 'plane', 'Flug')}</div>${body}`;
}
const tcard = (icon, title, body, extra = '') => `<section class="tcard ${extra}"><div class="tch">${I[icon] || ''}<span>${title}</span></div>${body}</section>`;
/* Anreise & Rückreise: Fahrten der ganzen Reise (Zug, Flug, Fähre, Bus …) in L.trip.legs */
const LEG_MODES = [['zug', 'Zug', 'train'], ['nah', 'Nahverkehr', 'metro'], ['fuss', 'Zu Fuß', 'walk'], ['flug', 'Flug', 'plane'], ['faehre', 'Fähre', 'boat'], ['bus', 'Fernbus', 'bus'], ['auto', 'Auto', 'van'], ['sonst', 'Sonstiges', 'route']];
const legMode = k => LEG_MODES.find(x => x[0] === k) || LEG_MODES[0];
const WD = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
const legDate = iso => { const p = dParts(iso); if (!p) return ''; const d = new Date(p[0], p[1] - 1, p[2]); return `${WD[d.getDay()]} ${d.getDate()}. ${MONTHS[d.getMonth()]}`; };
const legsOf = id => ((view.lists[id] || {}).trip || {}).legs || [];
const legSort = a => a.slice().sort((x, y) => ((x.date || '9') + (x.depTime || '')) < ((y.date || '9') + (y.depTime || '')) ? -1 : 1);
let legEdit = null; // { id, k } – k = Fahrt-id oder 'neu'
const LEG_FIELDS = [['date', 'Datum', 'date', ''], ['dep', 'Ab (Ort)', 'text', 'z. B. Berlin-Spandau'], ['depTime', 'Abfahrt', 'time', ''], ['arr', 'An (Ort)', 'text', 'z. B. Hamburg Hbf'], ['arrTime', 'Ankunft', 'time', ''], ['provider', 'Anbieter oder Linie', 'text', 'z. B. FlixTrain, U3, Bus 134'], ['depPlat', 'Gleis/Steig ab', 'text', 'z. B. 3'], ['arrPlat', 'Gleis/Steig an', 'text', 'z. B. 12'], ['city', 'Stadt (für die Verbindungssuche)', 'text', 'z. B. Berlin, Hamburg'], ['booking', 'Buchungsnummer', 'text', ''], ['note', 'Notiz', 'text', 'z. B. Wagen 5, Platz 23']];
function legsHtml(id, sid) {
  if (legsOf(id).some(x => x.dep && x.arr && (x.depLat == null || x.arrLat == null))) setTimeout(() => legGeo(id), 300);
  const auto = travelOf(id, sid) === 'auto', legs = legSort(stLegs(id, sid).filter(x => !auto || ['auto', 'faehre', 'sonst'].includes(x.mode))), ed = legEdit && legEdit.id === id ? legEdit.k : null;
  const f = (x, [k, l, t, ph]) => `<label class="tfield"><span>${l}</span><input type="${t}" data-lf="${k}" value="${esc(x[k] || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  const form = x => `<div class="cform">
      <div class="tfield"><span>Verkehrsmittel</span><div class="legmodes">${LEG_MODES.map(([k, l, ic]) => `<button class="kindbtn ${((x.mode || (auto ? 'faehre' : travelOf(id, sid) === 'flug' ? 'flug' : 'zug')) === k) ? 'task' : ''}" data-act="legMode" data-mode="${k}">${I[ic] || ''} ${l}</button>`).join('')}</div><input type="hidden" data-lf="mode" value="${esc(x.mode || (auto ? 'faehre' : travelOf(id, sid) === 'flug' ? 'flug' : 'zug'))}"></div>
      ${f(x, LEG_FIELDS[0])}
      <div class="trow2">${f(x, LEG_FIELDS[1])}${f(x, LEG_FIELDS[2])}</div>
      <div class="trow2">${f(x, LEG_FIELDS[3])}${f(x, LEG_FIELDS[4])}</div>
      ${f(x, LEG_FIELDS[5])}
      <div class="trow2">${f(x, LEG_FIELDS[6])}${f(x, LEG_FIELDS[7])}</div>
      ${LEG_FIELDS.slice(8).map(y => f(x, y)).join('')}
      ${(x.files || []).map((d, n) => `<div class="tdoc"><span class="tdocopen">${I.file || ''}<span>${esc(d.name)}</span></span><button class="textbtn" data-act="legFileDel" data-leg="${x.id}" data-k="${n}">Entfernen</button></div>`).join('')}
      <div class="diffbtns"><button class="secondary" data-act="legCancel">Abbrechen</button><button class="primary" data-act="legSave" data-leg="${x.id || ''}" data-st="${sid}">Speichern</button></div>
      ${x.id ? `<button class="textbtn" data-act="legDel" data-leg="${x.id}" style="color:#B91C1C;margin-top:6px">Fahrt löschen</button>` : ''}</div>`;
  const mins = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const plat = p => p ? ` <span class="legplat">Gl./Steig ${esc(p)}</span>` : '';
  return legs.map((x, n) => { const prev = legs[n - 1], chain = prev && prev.date && prev.date === x.date, gap = chain && mins(x.depTime) != null && mins(prev.arrTime) != null ? mins(x.depTime) - mins(prev.arrTime) : null;
    const days = [...new Set(legs.map(y => y.date).filter(Boolean))], di = days.indexOf(x.date);
    const dayLabel = di < 0 ? 'Ohne Datum' : di === 0 && days.length > 1 ? 'Hinreise' : di === days.length - 1 && days.length > 1 ? 'Rückreise' : '';
    const dayHead = chain ? '' : `<div class="legday ${n ? '' : 'first'}">${esc([dayLabel, legDate(x.date)].filter(Boolean).join(' · '))}</div>`;
    return dayHead + (chain ? `<div class="legxfer">${gap != null && gap >= 0 ? `Umstieg ${gap} Min.` : 'Umstieg'}</div>` : '') + (ed === x.id ? form(x) : `<div class="leg ${chain ? 'chained' : ''} ${legs[n + 1] && legs[n + 1].date === x.date ? 'chainnext' : ''}">
      <div class="chead"><div><b>${I[legMode(x.mode)[2]] || ''} ${esc(x.provider || legMode(x.mode)[1])}</b></div><button class="iconbtn small" data-act="legEdit" data-leg="${x.id}" aria-label="Fahrt bearbeiten">${I.edit}</button></div>
      <div class="legline"><span class="legtime">${esc(x.depTime || '')}</span><span>${esc(x.dep || '–')}${plat(x.depPlat)}</span></div>
      <div class="legline"><span class="legtime">${esc(x.arrTime || '')}</span><span>${esc(x.arr || '–')}${plat(x.arrPlat)}</span></div>
      ${(x.files || []).map((d, n, all) => `<button class="ticketbtn" data-act="legFileOpen" data-leg="${x.id}" data-k="${n}">${I.admit || I.file || ''}<span><b>Ticket öffnen${all.length > 1 ? ` (${n + 1})` : ''}</b><small>${esc(d.name)}</small></span></button>`).join('')}
      ${x.booking ? `<div class="tline">Buchungsnummer <b>${esc(x.booking)}</b></div>` : ''}
      ${x.note ? `<div class="cnote">${linkify(x.note)}</div>` : ''}
      ${x.mode === 'faehre' ? '' : legSearch(x)}
      ${x.mode === 'nah' || x.mode === 'fuss' || x.mode === 'faehre' ? '' : `<label class="tlink filebtn"><input type="file" multiple data-legfile="${id}" data-leg="${x.id}">${I.plus || '+'} Datei anhängen (z. B. Boarding-Pass)</label>`}</div>`); }).join('')
    + (ed === 'neu' ? form({}) : `<button class="tlink tadd" data-act="legEdit" data-leg="neu">${I.plus || '+'} ${auto ? 'Fähre hinzufügen' : 'Fahrt hinzufügen'}</button>`); // beim Auto: Fähre mit Start, Ziel, Datum, Abfahrt
}
/* Verbindung in Apple Karten öffnen (Start und Ziel vorbelegt, Verkehrsmittel: öffentlich).
   BVG-Fahrinfo und hvv-App lassen sich nicht zuverlässig mit Start/Ziel/Zeit aufrufen. */
function legSearch(x) {
  if (!x.dep || !x.arr) return '';
  const q = p => encodeURIComponent(x.city && !p.includes(x.city) ? `${p}, ${x.city}` : p);
  const from = x.depLat != null ? `${x.depLat},${x.depLon}` : q(x.dep), to = x.arrLat != null ? `${x.arrLat},${x.arrLon}` : q(x.arr);
  return `<div class="legsearch"><a class="tlink" href="https://maps.apple.com/?saddr=${from}&daddr=${to}&dirflg=${x.mode === 'fuss' ? 'w' : 'r'}" target="_blank" rel="noopener">${I.route || ''}${x.mode === 'fuss' ? 'Fußweg' : 'Verbindung'} in Apple Karten</a></div>`;
}
/* Haltestellen einmal auf der Karte suchen (OpenStreetMap), damit Apple Karten genau die richtige Stelle bekommt */
const legGeoBusy = new Set();
async function legGeoOne(name, city) {
  const base = name.replace(/\s*\(([^)]*)\)\s*/g, ' ').trim(), paren = (name.match(/\(([^)]*)\)/) || [])[1] || '', bare = base.replace(/^(S\+U|U\+S|U|S)\s+/, '');
  const tries = [...new Set([[name, city], [base, paren, city], [bare, paren, city], [bare, city]].map(a => a.filter(Boolean).join(', ')))];
  for (const t of tries) {
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&accept-language=de&q=' + encodeURIComponent(t));
      const j = await r.json(); if (j && j[0]) return [+(+j[0].lat).toFixed(5), +(+j[0].lon).toFixed(5)];
    } catch (e) { return null; }
    await new Promise(res => setTimeout(res, 1100)); // höchstens eine Anfrage pro Sekunde
  }
  return null;
}
async function legGeo(id) {
  if (legGeoBusy.has(id) || !navigator.onLine) return; legGeoBusy.add(id);
  try {
    for (const x of legsOf(id)) {
      if (!x.dep || !x.arr) continue;
      const patch = {};
      if (x.dep && x.depLat == null) { const g = await legGeoOne(x.dep, x.city); if (g) [patch.depLat, patch.depLon] = g; }
      if (x.arr && x.arrLat == null) { const g = await legGeoOne(x.arr, x.city); if (g) [patch.arrLat, patch.arrLon] = g; }
      if (Object.keys(patch).length) commit({ t: 'setLeg', l: id, id: x.id, patch, if: { dep: x.dep, arr: x.arr } });
    }
  } finally { setTimeout(() => legGeoBusy.delete(id), 60000); }
}
async function addLegFiles(id, lid, files) {
  for (const f0 of files) {
    try {
      const f = new File([await f0.arrayBuffer()], f0.name || 'Datei.pdf', { type: f0.type || 'application/octet-stream' });
      toast(`„${f.name}“ wird abgelegt …`);
      const safe = f.name.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/[. ]+$/, '') || 'Datei';
      const m = await dbxPutFile(`/reisen/${id}/${safe}`, f);
      const x = legsOf(id).find(y => y.id === lid); if (!x) continue;
      commit({ t: 'setLeg', l: id, id: lid, patch: { files: [...(x.files || []), { name: m.name, path: m.path_display || m.path_lower, size: m.size }] } }); toast(`„${m.name}“ gespeichert`);
    } catch (e) { toast(`„${f0.name}“: ${e.message || 'Ablegen fehlgeschlagen'}`); }
  }
}
const tripNotes = T => tcard('note', 'Notizen', `<textarea class="tnotesview" data-trip="notes" rows="1" placeholder="Notiz hinzufügen …" aria-label="Notizen">${esc(T.notes || '')}</textarea>`);
function tripCommon(id, m, notes = true) {
  // Termine, Packliste und Notizen gelten für die ganze Reise
  const L = view.lists[id], T = L.trip || {}, st = runState(id), items = allItems(L), parts = [];
  const dues = items.filter(it => it.due).sort((a, b) => (a.dueDone ? 1 : 0) - (b.dueDone ? 1 : 0) || (a.due < b.due ? -1 : 1));
  if (dues.length) parts.push(tcard('cal', 'Termine', dues.map(it => `<div class="tdue ${it.dueDone ? 'isdone' : ''}"><button class="tduecheck ${it.dueDone ? 'on' : ''}" data-act="dueDone" data-i="${it.id}" aria-label="„${esc(it.text)}“ ${it.dueDone ? 'wieder offen' : 'erledigt'}">${it.dueDone ? I.tick(16, '#fff', 2.6) : ''}</button><div style="flex:1;min-width:0"><div class="tline">${esc(it.text)}</div>${dueBadge(it.due, 'duebadge', it.dueDone)}</div>${it.dueDone ? '' : calLink(it, m.name)}</div>`).join('')));
  const packed = st.total ? `${st.doneCount} von ${st.total} erledigt` : items.length ? 'noch nichts ausgewählt' : 'noch leer';
  parts.push(`<a class="tcard tpack" href="#/liste/${id}" data-act="openList" data-l="${id}"><div class="tch">${I.suitcase}<span>Packliste</span></div>
    <div class="tpackrow"><span>${packed}</span>${I.chev}</div>${st.total ? `<div class="tprog"><div style="width:${Math.round(st.doneCount / st.total * 100)}%"></div></div>` : ''}</a>`);
  if (notes) parts.push(tripNotes(T));
  return parts;
}
function heroHtml(photo, color, back, backLabel, title, sub, right) {
  return `<header class="hero trip ${photo ? '' : 'nophoto'}" style="--herobg:${FARBEN[color][1]}">${photo ? `<img src="${photo}" alt="">` : ''}<div class="inner">
      <div class="bar"><a class="iconbtn heroback" href="${back}" aria-label="Zurück">${I.back}</a><div class="icons">${refreshBtn()}${right}</div></div>
      <div><h1>${esc(title)}</h1>${sub ? `<div class="herosub">${sub}</div>` : ''}</div></div></header>
    <div class="floatbar" style="--herobg:${FARBEN[color][1]}"><a class="iconbtn" href="${back}" aria-label="Zurück">${I.back}</a><span class="fbtitle">${esc(title)}</span><div class="icons">${refreshBtn()}${right}</div></div>`;
}
/* Beim Herunterscrollen bleibt oben eine schmale Leiste mit Zurück und Stift/Fertig sichtbar */
addEventListener('scroll', () => { const h = document.querySelector('.hero.trip'); document.documentElement.classList.toggle('scrolled', !!h && scrollY > h.offsetHeight - 70); }, { passive: true });
function vTrip(id) {
  const S = stationsOf(id);
  return S.length > 1 ? vTripOverview(id) : vStation(id, S[0].id);
}
function vTripOverview(id) {
  const m = meta(id), L = view.lists[id], T = L.trip || {}, S = stationsOf(id), main = mainStation(id), rel = tripRel(L.date, T.to);
  const today = new Date().toISOString().slice(0, 10);
  const rows = S.map(x => { const past = (x.to || x.from || '9') < today, ms = main && main.id === x.id;
    return `<a class="tst ${past ? 'past' : ''}" href="#/reise/${id}/${x.id}"><span class="tstdot"></span><span class="tstline"></span>
      <span class="tsttext"><span class="tstname">${esc(x.name || 'Station')}${ms ? ' <span class="tstmain" title="Hauptstation">★</span>' : ''}</span>
      <span class="tstsub">${[rangeText(x.from, x.to), nights(x), x.place].filter(Boolean).map(esc).join(' · ') || 'noch ohne Angaben'}</span></span>${I.chev}</a>`; }).join('');
  const parts = [tcard('mappin', 'Stationen', rows + `<button class="tlink tadd" data-act="addStation">${I.plus || '+'} Station hinzufügen</button>`, 'tstations'), ...tripCommon(id, m)];
  return `<div class="screen">
    ${heroHtml(tripPhoto(id), m.color, '#/', 'Reisen', m.name, L.date ? `${rangeText(L.date, T.to)}${rel ? ` · <b>${rel}</b>` : ''}` : '', '')}
    <main class="content">${parts.join('')}</main>
    <a class="foot" href="#/einstellungen" data-status></a>
  </div>`;
}
function vStation(id, sid) {
  const m = meta(id), L = view.lists[id], S = stationsOf(id), multi = S.length > 1;
  const T = S.find(x => x.id === sid) || S[0]; sid = T.id;
  const ed = tripEdit === id + ':' + sid, main = mainStation(id), ev = isEvent(id); // ev: Termin ohne Reise
  const inp = (f, label, type = 'text', ph = '') => `<label class="tfield"><span>${label}</span><input type="${type}" data-st="${sid}" data-trip="${f}" value="${esc(f === 'price' ? fmtPrice(T[f]) : T[f] || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  const apple = T.place ? `https://maps.apple.com/?address=${encodeURIComponent(T.place)}&q=${encodeURIComponent(T.place)}${T.lat ? `&ll=${T.lat},${T.lon}` : ''}` : '';
  const map = T.lat ? `<a class="tmap" href="${apple}" target="_blank" rel="noopener" aria-label="Ort in Apple Karten öffnen"><iframe src="https://www.openstreetmap.org/export/embed.html?bbox=${T.lon - 0.04},${T.lat - 0.018},${T.lon + 0.04},${T.lat + 0.018}&layer=mapnik&marker=${T.lat},${T.lon}" loading="lazy" tabindex="-1" title="Karte"></iframe></a>` : '';
  const link = u => esc(/^https?:/i.test(u) ? u : 'https://' + u);
  const fileRows = (fld, addLabel) => (T[fld] || []).map((d, k) => ed && docRen === d.path ? `<div class="tdoc tren"><input type="text" data-renin value="${esc(d.name.replace(/\.[^.]+$/, ''))}" autocomplete="off" enterkeyhint="done"><button class="smallbtn" data-act="fileRenSave" data-path="${esc(d.path)}">Speichern</button><button class="textbtn" data-act="fileRenNo">Abbrechen</button></div>` : `<div class="tdoc ${ed ? 'edit' : ''}"><button class="tdocopen" data-act="docOpen" data-f="${fld}" data-st="${sid}" data-k="${k}">${I.file || ''}<span>${esc(d.name)}</span></button>${ed && docRen !== d.path ? `<button class="iconbtn small" data-act="fileRen" data-path="${esc(d.path)}" aria-label="Umbenennen">${I.edit}</button>` : ''}${ed ? (docDel === fld + ':' + k ? `<button class="smallbtn" data-act="docDelYes" data-f="${fld}" data-st="${sid}" data-k="${k}">Wirklich löschen</button>` : `<button class="iconbtn small" data-act="docDel" data-f="${fld}" data-k="${k}" aria-label="Löschen">${I.trash}</button>`) : ''}${ed && fld === 'docs' && /\.pdf$/i.test(d.name) ? `<div class="tdocacts"><button class="textbtn" data-act="docFill" data-st="${sid}" data-k="${k}">Daten übernehmen</button></div>` : ''}</div>`).join('')
    + `<label class="tlink filebtn"><input type="file" multiple data-docs="${id}" data-f="${fld}" data-st="${sid}">${I.plus || '+'} ${addLabel}</label>`;
  const fileCard = (fld, icon, title, addLabel) => fold(!(T[fld] || []).length, fld, icon, title, tcard(icon, title, fileRows(fld, addLabel)));
  // leere Abschnitte nur andeuten: schmale Zeile, Antippen klappt sie auf
  // leere Abschnitte sammeln sich als kurze Liste am Ende; mit Inhalt stehen sie an ihrem festen Platz
  const tail = [], tailOpen = [];
  const fold = (empty, key, icon, title, html) => { if (!empty) { openCards.delete(id + ':' + sid + ':' + key); return html; } // gefüllt: Aufklapp-Merker löschen, damit der Abschnitt nach dem Leeren wieder zuklappt
    // auch beim Bearbeiten: leere Abschnitte nur als Zeile am Ende
    if (openCards.has(id + ':' + sid + ':' + key)) tailOpen.push(html);
    else tail.push(`<button class="tfold" data-act="cardOpen" data-k="${id}:${sid}:${key}">${I[icon] || ''}<span>${title}</span><b>+</b></button>`);
    return ''; };
  const parts = [];
  const fillBtn = `<button class="fillbtn" data-act="notesFill" data-st="${sid}">${I.note || ''} Aus Notizen übernehmen</button><p class="hint" style="margin:-4px 0 12px">${(L.trip || {}).notes ? `Füllt leere Felder aus den Notizen${multi ? ' der Reise' : ''}. Abweichungen werden nachgefragt.` : `Erst Text (z. B. aus der Buchungsmail) in die Notizen${multi ? ' der Reise' : ''} einfügen.`}</p>`;
  if (ed) parts.push(`<div class="fillwrap">${fillBtn}<button class="fillbtn" data-act="reuseOpen" data-st="${sid}">${I.copy || ''} Aus früherer Reise übernehmen</button><p class="hint" style="margin:-4px 0 12px">Übernimmt Feste wie Adresse, Kontakte, Links, Ausstattung und Fotos einer früheren ${ev ? 'Veranstaltung' : 'Unterkunft'}.</p></div>`);
  // altes Titelbild (vor den Fotos) einmalig in die Fotos übernehmen; das Titelbild wird jetzt per Stern bei den Fotos gewählt
  if (T.photo && !(T.photos || []).some(f => f.path === T.photo)) setTimeout(() => { const x = stationsOf(id).find(y => y.id === sid); if (x && x.photo && !(x.photos || []).some(f => f.path === x.photo)) commit({ t: 'setStation', l: id, s: sid, patch: { photos: [{ path: x.photo }, ...(x.photos || [])] } }); }, 0);
  if (ed && multi) parts.push(tcard('mappin', 'Station', inp('name', 'Name der Station', 'text', 'z. B. Hamburg') + `<button class="kindbtn ${main && main.id === sid ? 'task' : ''}" data-act="mainStation" data-st="${sid}">★ Hauptstation${main && main.id === sid ? '' : ' machen'}</button>`));
  if (ed && ev) parts.push(tcard('cal', 'Termin', `<label class="tfield"><span>Datum</span><input type="date" data-st="${sid}" data-trip="from" value="${esc(T.from || '')}"></label><div class="trow2">${inp('start', 'Beginn', 'time')}${inp('entry', 'Einlass', 'time')}</div>`));
  const tlines = rows => rows.filter(x => x[1]).map(([k, v]) => `<div class="tline">${k} ${String(v).includes('\n') ? `<b class="tmulti">${esc(v).replace(/\n/g, '<br>')}</b>` : `<b>${esc(v)}</b>`}</div>`).join('');
  if (!ed && ev) parts.push(fold(!T.from && !T.start && !T.entry, 'termin', 'cal', 'Termin', tcard('cal', 'Termin', tlines([['Beginn', T.start && T.start + ' Uhr'], ['Einlass', T.entry && T.entry + ' Uhr']]) + (T.from ? `<span class="calrow"><button class="callink" data-act="evCal">${I.cal || ''}In den Kalender</button></span>` : ''))));
  if (!ed && !ev && T.from) parts.push(tcard('cal', 'Zeitraum', tlines([[multi ? 'Anreise' : 'Abreise', legDate(T.from)], [multi ? 'Abreise' : 'Rückkehr', T.to && T.to !== T.from && legDate(T.to)]]) + `<span class="calrow"><button class="callink" data-act="stCal" data-st="${sid}">${I.cal || ''}In den Kalender</button></span>`));
  if (ed && !ev) parts.push(tcard('cal', 'Zeitraum', `<div class="trow2"><label class="tfield"><span>${multi ? 'Anreise' : 'Abreise'}</span><input type="date" data-st="${sid}" data-trip="from" value="${esc(T.from || '')}"></label><label class="tfield"><span>${multi ? 'Abreise' : 'Rückkehr'}</span><input type="date" data-st="${sid}" data-trip="to" value="${esc(T.to || '')}"></label></div>`));
  // Zieladresse: wohin es geht – Privatadresse (z. B. Familie) oder Unterkunft
  parts.push(fold(!T.place && !T.host, 'ort', 'mappin', 'Ort', tcard('mappin', 'Ort', ed ? map + inp('host', ev ? 'Veranstaltungsort' : 'Bei wem / Unterkunft', 'text', ev ? 'z. B. Philharmonie' : 'z. B. bei Familie Muster, Hotel …') + `<label class="tfield"><span>Adresse</span><textarea rows="2" class="tarea" data-st="${sid}" data-trip="place" placeholder="Straße Hausnummer, PLZ Ort" enterkeyhint="done">${esc(T.place || '')}</textarea></label>`
    : T.place ? `${map}${!T.lat ? `<button class="textbtn" data-act="geoRetry" data-st="${sid}" style="padding-left:0">Karte suchen</button>` : ''}${T.host ? `<div class="thost">${esc(T.host)}</div>` : ''}<div class="tplace">${esc(T.place)}</div><a class="tlink" href="${apple}" target="_blank" rel="noopener">${I.mappin || ''}In Apple Karten</a><a class="tlink" href="https://maps.apple.com/?daddr=${T.lat ? `${T.lat},${T.lon}` : encodeURIComponent(T.place)}" target="_blank" rel="noopener">${I.route || ''}Route in Apple Karten</a>`
    : `${T.host ? `<div class="thost">${esc(T.host)}</div>` : ''}<button class="tlink tadd" data-act="tripEdit" data-st="${sid}">${I.plus || '+'} Adresse eintragen</button>`)));
  if (!ev) parts.push(fold(!travelOf(id, sid) && !stLegs(id, sid).length && !(T.travelDocs || []).length, 'legs', 'train', 'Anreise &amp; Rückreise', legsCard(id, sid, `<div class="legdocs">${fileRows('travelDocs', 'Ticket hinzufügen (z. B. Fähre, Parken)')}</div>`)));
  if (!ev && (ed || T.url || T.accom || T.guest || T.breakfast || T.booking || T.room || T.price || T.phone || T.email || T.contact)) parts.push(tcard('ticket', 'Buchung', ed
    ? inp('room', 'Zimmer / Kategorie', 'text', 'z. B. Doppelzimmer mit Balkon') + `<label class="tcheck"><input type="checkbox" data-st="${sid}" data-trip="breakfast" ${T.breakfast ? 'checked' : ''}><span>mit Frühstück</span></label>` + inp('contact', 'Kontaktperson', 'text', 'Name') + inp('accom', 'Unterkunft (Webseite)', 'url', 'https://…') + inp('url', 'Buchungsseite (Webseite)', 'url', 'https://…') + inp('guest', 'Gäste-App / Online Check-in (Link)', 'url', 'https://…') + inp('booking', 'Buchungsnummer') + inp('price', 'Gesamtpreis', 'text', 'EUR 1.234,-') + inp('phone', 'Telefon', 'tel') + inp('email', 'E-Mail', 'email')
    : `${T.accom ? `<a class="tlink" href="${link(T.accom)}" target="_blank" rel="noopener">${I.link || ''}Unterkunft ansehen</a>` : ''}
       ${T.url ? `<a class="tlink" href="${link(T.url)}" target="_blank" rel="noopener">${I.link || ''}Buchungsseite öffnen</a>` : ''}
       ${T.guest ? `<a class="tlink" href="${link(T.guest)}" target="_blank" rel="noopener">${I.link || ''}Gäste-App / Online Check-in</a>` : ''}
       ${T.room ? `<div class="tline">Zimmer <b>${esc(T.room)}</b></div>` : ''}
       ${T.breakfast ? `<div class="tline">Frühstück <b>inklusive</b></div>` : ''}
       ${T.booking ? `<div class="tline">Buchungsnummer <b>${esc(T.booking)}</b></div>` : ''}
       ${T.price ? `<div class="tline">Gesamtpreis <b>${esc(fmtPrice(T.price))}</b></div>` : ''}
       ${T.contact ? `<div class="tline">Kontaktperson <b>${esc(T.contact)}</b></div>` : ''}
       ${T.phone ? `<a class="tlink" href="tel:${esc(T.phone.replace(/[^\d+]/g, ''))}">${I.phone || ''}${esc(T.phone)} anrufen</a>` : ''}
       ${T.email ? `<a class="tlink" href="mailto:${esc(T.email)}">${I.mail || ''}${esc(T.email)}</a>` : ''}`));
  if (!ev) parts.push(fold(!((T.equip || {}).items || []).length && !(T.equip || {}).order, 'equip', 'sofa', 'Ausstattung', eqCard(id, sid, T, ed)));
  // Termine: Plätze, Bestellnummer und Preis stehen bei den Tickets
  const tkInfo = ed ? `<label class="tfield"><span>Plätze</span><textarea rows="2" class="tarea" data-st="${sid}" data-trip="seats" placeholder="z. B. Block A, Reihe 12, Platz 7\nBlock A, Reihe 12, Platz 8">${esc(T.seats || '')}</textarea></label>` + inp('booking', 'Bestellnummer') + inp('price', 'Preis', 'text', 'EUR 89,-')
      + `<label class="tcheck"><input type="checkbox" data-st="${sid}" data-trip="paper" ${T.paper ? 'checked' : ''}><span>Ticket nur auf Papier</span></label>`
    : (T.paper ? `<div class="paperhint">${I.admit || ''}<span><b>Papierticket – mitnehmen!</b><small>Gibt es nur ausgedruckt, nicht in der App.</small></span></div>` : '')
      + tlines([['Plätze', T.seats], ['Bestellnummer', T.booking], ['Preis', T.price && fmtPrice(T.price)]]);
  parts.push(ev ? fold(!(T.docs || []).length && !T.seats && !T.booking && !T.price && !T.paper, 'docs', 'admit', 'Tickets', tcard('admit', 'Tickets', tkInfo + fileRows('docs', 'Ticket oder Bestellung hinzufügen (PDF)'))) : fileCard('docs', 'file', 'Reiseunterlagen', 'Unterlage hinzufügen'));
  // Notizen direkt nach den Reiseunterlagen (bei einer Station: Notizen der Reise, sonst eigene je Station)
  const notesTxt = multi ? T.notes : (L.trip || {}).notes;
  if (!multi) parts.push(fold(!notesTxt, 'notes', 'note', 'Notizen', tripNotes(L.trip || {})));
  else parts.push(fold(!notesTxt, 'notes', 'note', 'Notizen', tcard('note', 'Notizen', `<textarea class="tnotesview" data-st="${sid}" data-trip="notes" rows="1" placeholder="Notiz zu dieser Station …" aria-label="Notizen">${esc(T.notes || '')}</textarea>`))); // eigene Notizen je Station
  if (!ev || (T.tickets || []).length) parts.push(fileCard('tickets', 'admit', 'Ausflüge &amp; Eintritt', 'Ausflug oder Eintritt hinzufügen'));
  const PH = T.photos || [];
  parts.push(fold(!PH.length, 'photos', 'camera', 'Fotos', tcard('camera', 'Fotos', (PH.length ? `<div class="pgrid">${PH.map((f, k) => [f, k]).sort((a, b) => (b[0].path === T.photo) - (a[0].path === T.photo)).map(([f, k]) => { const src = photoSrc(f.thumb || f.path), title = T.photo === f.path;
      return `<div class="pcell ${title ? 'istitle' : ''}"><button class="pthumb" data-act="photoShow" data-st="${sid}" data-k="${k}" aria-label="Foto groß ansehen">${src ? `<img src="${src}" alt="">` : ''}</button>${title ? `<span class="pbadge">${I.star}</span>` : ''}${ed ? `<div class="pacts"><button class="iconbtn small" data-act="photoStar" data-st="${sid}" data-k="${k}" aria-label="${title ? 'Nicht mehr Titelbild' : 'Als Titelbild'}">${I.star}</button><button class="iconbtn small ${photoDelK === sid + ':' + k ? 'sure' : ''}" data-act="photoRm" data-st="${sid}" data-k="${k}" aria-label="Foto löschen">${photoDelK === sid + ':' + k ? 'Löschen?' : I.trash}</button></div>` : ''}</div>`; }).join('')}</div>${ed ? '<p class="hint" style="margin:6px 0 0">★ macht ein Foto zum Titelbild oben auf der Seite.</p>' : ''}` : '')
    + `<label class="tlink filebtn"><input type="file" accept="image/*" multiple data-photos="${id}" data-st="${sid}">${I.plus || '+'} Fotos hinzufügen</label>`
    + (ed && PH.length > 1 ? `<button class="tlink" data-act="photoDedupe" data-st="${sid}" style="border:0;background:none;padding:0;font-family:inherit">${I.copy || ''}Doppelte Fotos entfernen</button>` : '')
    + (ed ? `<button class="tlink" data-act="photoPaste" data-st="${sid}" style="border:0;background:none;padding:0;font-family:inherit">${I.file || ''}Kopiertes Bild einfügen</button>` : ''))));
  parts.push(fold(!(T.links || []).length, 'links', 'link', 'Links', tcard('link', 'Links', linksHtml(sid, T))));
  parts.push(fold(!(T.contacts || []).length, 'contacts', 'user', 'Kontakte', tcard('user', 'Kontakte', contactsHtml(id, sid, T))));
  if (!multi && !ev) parts.push(...tripCommon(id, m, false));
  parts.push(...tailOpen); if (tail.length) parts.push(`<div class="tfolds">${tail.join('')}</div>`);
  if (ed && multi) parts.push(stDelBtn(sid));
  if (!multi && !ev) parts.push(`<button class="tlink tadd" data-act="addStation" style="border:0;background:none;padding:4px">${I.plus || '+'} Weitere Station hinzufügen (z. B. Zwischenstopp)</button>`);
  if (T.place && !T.lat && !geoTried.has(id + sid) && connected()) { geoTried.add(id + sid); setTimeout(() => geocode(id, sid, T.place, true), 0); }
  const title = multi ? (T.name || 'Station') : m.name;
  const sub = ev ? (T.from ? `${legDate(T.from)}${T.start ? ` · ${esc(T.start)} Uhr` : ''}${tripRel(T.from, T.from) ? ` · <b>${tripRel(T.from, T.from)}</b>` : ''}` : '') : T.from ? `${rangeText(T.from, T.to)}${multi && nights(T) ? ' · ' + nights(T) : ''}${!multi && tripRel(T.from, T.to) ? ` · <b>${tripRel(T.from, T.to)}</b>` : ''}` : '';
  return `<div class="screen">
    ${heroHtml(photoSrc(T.photo) || (multi ? '' : tripPhoto(id)), m.color, multi ? `#/reise/${id}` : '#/', multi ? esc(m.name) : 'Reisen', title, sub,
      ed ? `<button class="iconbtn txt" data-act="tripEdit" data-st="${sid}">Fertig</button>` : `<button class="iconbtn" data-act="tripEdit" data-st="${sid}" aria-label="Bearbeiten">${I.edit}</button>`)}
    <main class="content">${parts.join('')}</main>
    <a class="foot" href="#/einstellungen" data-status></a>
  </div>`;
}
let stDel = null;
/* Kontakte einer Station (z. B. Hundepension, Vermieter, Restaurant) – bleiben auch im Archiv erhalten */
let cEdit = null; // { id, sid, k } – k = -1: neuer Kontakt
const C_FIELDS = [['name', 'Name', 'text', 'z. B. Hundepension Möwe'], ['role', 'Wofür', 'text', 'z. B. Hund, Fahrräder, Arzt'], ['phone', 'Telefon', 'tel', ''], ['email', 'E-Mail', 'email', ''], ['address', 'Adresse', 'text', 'Straße, Ort'], ['web', 'Webseite', 'url', ''], ['note', 'Notiz', 'text', 'z. B. vorher anrufen']];
function contactsHtml(id, sid, T) {
  const cs = T.contacts || [], link = u => esc(/^https?:/i.test(u) ? u : 'https://' + u);
  const form = k => { const c = k >= 0 ? cs[k] : {};
    return `<div class="cform">${C_FIELDS.map(([f, l, t, ph]) => `<label class="tfield"><span>${l}</span><input type="${t}" data-cf="${f}" value="${esc(c[f] || '')}" placeholder="${ph}" autocomplete="off"></label>`).join('')}
      <div class="diffbtns"><button class="secondary" data-act="cCancel">Abbrechen</button><button class="primary" data-act="cSave" data-st="${sid}" data-k="${k}">Speichern</button></div>
      ${k >= 0 ? `<button class="textbtn" data-act="cDel" data-st="${sid}" data-k="${k}" style="color:#B91C1C;margin-top:6px">Kontakt löschen</button>` : ''}</div>`; };
  const ed = cEdit && cEdit.id === id && cEdit.sid === sid ? cEdit.k : null;
  return cs.map((c, k) => ed === k ? form(k) : `<div class="contact">
      <div class="chead"><div><b>${esc(c.name || 'Kontakt')}</b>${c.role ? `<span class="crole">${esc(c.role)}</span>` : ''}</div><button class="iconbtn small" data-act="cEdit" data-st="${sid}" data-k="${k}" aria-label="Kontakt bearbeiten">${I.edit}</button></div>
      ${c.phone ? `<a class="tlink" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${I.phone || ''}${esc(c.phone)}</a>` : ''}
      ${c.email ? `<a class="tlink" href="mailto:${esc(c.email)}">${I.mail || ''}${esc(c.email)}</a>` : ''}
      ${c.address ? `<a class="tlink" href="https://maps.apple.com/?address=${encodeURIComponent(c.address)}&q=${encodeURIComponent(c.name || c.address)}" target="_blank" rel="noopener">${I.mappin || ''}${esc(c.address)}</a>` : ''}
      ${c.web ? `<a class="tlink" href="${link(c.web)}" target="_blank" rel="noopener">${I.link || ''}Webseite</a>` : ''}
      ${c.note ? `<div class="cnote">${linkify(c.note)}</div>` : ''}</div>`).join('')
    + (ed === -1 ? form(-1) : `<button class="tlink tadd" data-act="cEdit" data-st="${sid}" data-k="-1">${I.plus || '+'} Kontakt hinzufügen</button>
      <label class="tlink filebtn">${I.user || ''}<input type="file" accept=".vcf,text/vcard,text/x-vcard" data-vcf="${id}" data-st="${sid}"> Aus dem Adressbuch importieren (.vcf)</label>`);
}
/* vCard (.vcf) lesen – so teilt das iPhone einen Kontakt („Kontakt teilen“) */
function parseVcf(txt) {
  const lines = txt.replace(/\r\n|\r/g, '\n').replace(/\n[ \t]/g, '').split('\n'), out = []; let c = null;
  const val = v => v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  for (const ln of lines) {
    const m = ln.match(/^(?:item\d+\.)?([A-Z-]+)((?:;[^:]*)?):(.*)$/i); if (!m) continue;
    const key = m[1].toUpperCase(), params = m[2].toUpperCase(); let v = m[3];
    if (/ENCODING=QUOTED-PRINTABLE/.test(params)) { try { v = decodeURIComponent(v.replace(/=([0-9A-F]{2})/gi, '%$1')); } catch (e) {} }
    if (key === 'BEGIN') c = {}; else if (key === 'END') { if (c && (c.name || c.phone || c.email)) out.push(c); c = null; }
    else if (!c) continue;
    else if (key === 'FN') c.name = val(v);
    else if (key === 'N' && !c.name) c.name = val(v.split(';').slice(0, 2).reverse().join(' '));
    else if (key === 'ORG') { const o = val(v.split(';')[0]); if (o) { if (!c.name) c.name = o; else if (c.name !== o) c.role = c.role ? c.role : o; } }
    else if (key === 'TITLE' && !c.role) c.role = val(v);
    else if (key === 'TEL' && !c.phone) c.phone = val(v.replace(/^tel:/i, ''));
    else if (key === 'EMAIL' && !c.email) c.email = val(v);
    else if (key === 'ADR' && !c.address) { const a = v.split(';').map(val); const adr = [a[2], [a[5], a[3]].filter(Boolean).join(' '), a[6] && !/deutschland|germany/i.test(a[6]) ? a[6] : ''].filter(Boolean).join(', '); if (adr) c.address = adr; }
    else if (key === 'URL' && !c.web) c.web = val(v);
    else if (key === 'NOTE' && !c.note) c.note = val(v);
  }
  return out;
}
const stDelBtn = sid => stDel === sid ? `<button class="secondary danger" data-act="delStationYes" data-st="${sid}">Station wirklich löschen</button>` : `<button class="textbtn" data-act="delStation" data-st="${sid}" style="color:var(--danger, #B91C1C)">Station löschen</button>`;

/* Seite 1: Übersicht */
/* Reise vorbei? Enddatum (bzw. Abreise) liegt vor heute */
const tripPast = (gr, id) => { const L = view.lists[id]; if (!L || !listIsTrip(gr, id) || isArchive(gr)) return false; const end = (L.trip && L.trip.to) || L.date; return !!end && end < new Date().toISOString().slice(0, 10); };
/* Kategorie eines Eintrags = seine Gruppe; auf der Startseite als kleine Zeile in der Kachel */
const catLabel = gr => isEventGroup(gr) ? 'Event' : /kurz/i.test(gr.name || '') ? 'Kurzreise' : /urlaub|reise/i.test(gr.name || '') ? 'Reise' : (gr.name || '');
function vHome() {
  // Startseite als Zeitleiste: alles nach Datum, ohne Datum gesammelt danach, Vergangenes und Archiv unten
  const row = (gr, id, auto) => { const l = meta(id); if (!l) return '';
      const L = view.lists[l.id]; const items = allItems(L);
      const st = runState(l.id);
      let stat = !items.length ? 'noch leer' : st.total ? `${st.total} Punkt${st.total === 1 ? '' : 'e'}` : 'noch nichts ausgewählt';
      if (st.started && st.rest.length) stat = `${st.doneCount} von ${st.total} eingepackt`;
      else if (L.lastDone && items.length) stat = `zuletzt gepackt: ${fmtDate(L.lastDone)}`;
      const trip = auto || listIsTrip(gr, l.id);
      if (isEvent(l.id)) { const T0 = stationsOf(l.id)[0] || {}, city0 = ((T0.place || '').match(/\d{5}\s+([^,]+)/) || [])[1] || '';
        const city = city0 === city0.toUpperCase() ? city0.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()) : city0; // BERLIN → Berlin
        stat = [T0.start ? T0.start + ' Uhr' : '', [T0.host, city].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || 'noch ohne Angaben'; }
      else if (trip) { const S = stationsOf(l.id), T0 = S[0] || {}, c0 = ((T0.place || '').match(/\d{5}\s+([^,]+)/) || [])[1] || '', city = c0 === c0.toUpperCase() ? c0.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()) : c0;
        const where = S.length > 1 ? S.map(x => x.name || 'Station').join(' → ') : [T0.host, city !== l.name ? city : ''].filter(Boolean).join(', '); // Ort statt Packpunkte
        stat = [L.date && L.trip && L.trip.to ? rangeText(L.date, L.trip.to) : '', where].filter(Boolean).join(' · ') || (L.date ? '' : 'noch ohne Datum'); }
      const thumb = trip ? tripPhoto(l.id) : '', cat = catLabel(gr), cc = FARBEN[{ Event: 'violett', Kurzreise: 'rosa', Reise: 'blau' }[cat] || 'grau'];
      return `<a class="row tile" style="--tilebg:${cc[0]};--tilefg:${cc[1]}" href="#/${trip ? 'reise' : 'liste'}/${l.id}" ${trip ? '' : `data-act="openList" data-l="${l.id}"`}>
        ${thumb ? `<span class="listicon thumb"><img src="${thumb}" alt=""></span>` : listIcon(l.icon, l.color)}
        <span class="listtext">${cat ? `<span class="listcat">${esc(cat)}</span>` : ''}<span class="listname">${esc(l.name)}</span><span class="liststat">${esc(stat)}</span></span>${dateBadge(L.date)}${I.chev}</a>`; };
  const sec = (title, rows, cls = '') => rows ? `<section class="group ${cls}">${title ? `<div class="grouphead"><span class="grouptitle">${esc(title)}</span></div>` : ''}<div class="tiles">${rows}</div></section>` : '';
  const live = [], past = [];
  view.groups.filter(gr => !isArchive(gr)).forEach(gr => gr.lists.forEach(id => { if (!view.lists[id]) return; (tripPast(gr, id) ? past : live).push({ gr, id }); }));
  const dt = x => view.lists[x.id].date || '', endOf = x => ((view.lists[x.id].trip || {}).to || dt(x));
  const dated = live.filter(dt).sort((a, b) => dt(a) < dt(b) ? -1 : dt(a) > dt(b) ? 1 : 0), undated = live.filter(x => !dt(x));
  past.sort((a, b) => endOf(b) < endOf(a) ? -1 : 1);
  const groups = sec('', dated.map(x => row(x.gr, x.id)).join(''))
    + sec('Ohne Datum', undated.map(x => row(x.gr, x.id)).join(''))
    + (live.length ? '' : `<section class="group"><div class="card"><div class="empty">Noch keine Reisen oder Termine – über den Stift oben rechts anlegen</div></div></section>`)
    + sec('Vergangen', past.map(x => row(x.gr, x.id, true)).join(''), 'archive named')
    + view.groups.filter(isArchive).map(gr => sec(gr.name, gr.lists.map(id => row(gr, id)).join(''), 'archive named')).join('');
  return `<div class="screen">
    <header class="hero"><img src="hero.jpg" alt=""><div class="inner">
      <div class="bar"><span class="name"><span class="appicon" aria-hidden="true"></span>Unterwegs</span><div class="icons">${refreshBtn()}<a class="iconbtn" href="#/listen" aria-label="Übersicht bearbeiten">${I.edit}</a></div></div>
      <h1>Reisen &amp; Events</h1></div></header>
    <main class="content">${groups}</main>
    <a class="foot" href="#/einstellungen" data-status></a>
  </div>`;
}

const listIcon = (icon, color = 'grau') => `<span class="listicon" style="background:${FARBEN[color][1]};color:#FFFFFF">${ico(icon)}</span>`;
function topBar(backHref, backLabel, right) {
  return `<div class="bar"><a class="back" href="${backHref}">${I.back}${esc(backLabel)}</a><div class="icons">${right}</div></div>`;
}
const listIcons = id => `<a class="iconbtn" href="#/liste/${id}/auswahl" aria-label="Auswahl: was diesmal mitkommt">${I.select}</a><a class="iconbtn" href="#/liste/${id}/bearbeiten" aria-label="Liste bearbeiten">${I.edit}</a>`;

/* Abschnitte als antippbare Liste (Sprung an den Anfang des Abschnitts) */
let secPick = null, introView = null, secDel = null; const wheelPos = {};
function secListHtml(st, secNames, secOf, showDone) {
  return `<div class="seclist">${secNames.map((n, i) => {
    const xs = st.seq.filter(x => secOf(x) === n), d = xs.filter(x => st.done.has(x)).length;
    return `<button data-act="jumpSec" data-sec="${esc(n)}"><span>${esc(n || 'Ohne Abschnitt')}</span><span>${d}/${xs.length} ›</span></button>`;
  }).join('')}</div>`;
}

/* Packen als Liste: zweite Ansicht neben der Walze, mit denselben Häkchen (marks).
   Ansicht, zugeklappte Gruppen und „Gepacktes ausblenden“ merkt sich nur dieses Gerät. */
let packView = lsGet('packansicht', 'walze'), packShut = lsGet('packzu', {}), packHide = lsGet('packweg', false) === true; // packHide: Gepacktes ausblenden, gilt in beiden Ansichten
let packTap = 0; // Zeitpunkt des letzten Ausblendens
const packSwitch = () => `<div class="vswitch" role="group" aria-label="Ansicht">${[['walze', 'Walze', I.vwalze], ['liste', 'Liste', I.vliste]].map(([v, n, ic]) => `<button data-act="packView" data-v="${v}" aria-label="${n}" title="${n}" aria-pressed="${packView === v}">${ic}</button>`).join('')}</div>`;
const packHideRow = () => `<button class="phide" data-act="packHide" role="switch" aria-checked="${packHide}"><span>Gepacktes ausblenden</span><span class="pswitch" aria-hidden="true"></span></button>`;
const packTools = () => `<div class="viewrow">${packHideRow()}${packSwitch()}</div>`;
function vRunList(id, st) {
  const m = meta(id), shut = packShut[id] || [];
  const secs = view.lists[id].sections.map(s => ({ s, items: s.items.filter(isSel) })).filter(x => x.items.length);
  const heads = secs.length > 1 || !!secs[0].s.title;
  const row = it => {
    const d = st.done.has(it.id);
    return `<li class="prow ${d ? 'isdone' : ''}"><button class="pcheck" data-act="packToggle" data-i="${it.id}" role="checkbox" aria-checked="${d}"><span class="check ${d ? 'on' : ''}">${d ? I.tick(12) : ''}</span>${itemIcon(it.icon)}<span class="ptext"><span class="pname">${esc(it.text)}</span>${it.due ? dueBadge(it.due, 'duebadge', it.dueDone) : ''}</span>${chip(it.resp)}</button>${it.note ? `<button class="pinfo" data-act="packNote" data-i="${it.id}" aria-label="Erklärung zu „${esc(it.text)}“">${I.info}</button>` : ''}</li>`;
  };
  const groups = secs.map(({ s, items }) => {
    const vis = packHide ? items.filter(it => !st.done.has(it.id)) : items; if (!vis.length) return '';
    const n = items.filter(it => st.done.has(it.id)).length, zu = heads && shut.includes(s.id);
    return `<section class="pgroup">${heads ? `<button class="pghead" data-act="packFold" data-s="${s.id}" aria-expanded="${!zu}"><span class="pgchev">${I.down}</span><span class="pgname">${esc(s.title || 'Ohne Abschnitt')}</span><span class="pgcount ${n === items.length ? 'full' : ''}">${n} von ${items.length} ${s.task ? 'erledigt' : 'gepackt'}</span></button>` : ''}
      ${zu ? '' : `<ul class="card plist">${vis.map(row).join('')}</ul>`}</section>`;
  }).join('');
  return `<div class="screen packlist">
    <header class="top">
      ${topBar(isTrip(id) ? '#/reise/' + id : '#/', isTrip(id) ? 'Reise' : 'Übersicht', refreshBtn() + listIcons(id))}
      <div class="ptitle"><h1>${esc(m.name)}</h1><span class="count">${st.doneCount} von ${st.total} gepackt</span></div>
      <div class="progress"><div style="width:${Math.round(st.doneCount / st.total * 100)}%"></div></div>
      ${packTools()}
    </header>
    <main class="content">
      ${st.rest.length ? '' : `<div class="palldone">${I.tick(18, 'currentColor', 2.2)} ${esc(m.done)}</div>`}
      ${groups}
      <div class="runlinks">${st.doneCount ? '<button class="later" data-act="restart">Neue Packrunde</button>' : ''}<a class="later" style="text-decoration:none" href="#/liste/${id}/auswahl">Auswahl ändern</a></div>
    </main>
  </div>`;
}

/* Seite 2: Check */
function vRun(id) {
  const m = meta(id), items = allItems(view.lists[id]);
  const st = runState(id);
  const head = (left) => `<div class="bar"><a class="back" href="${isTrip(id) ? '#/reise/' + id : '#/'}">${I.back}${isTrip(id) ? 'Reise' : 'Übersicht'}</a><div class="icons">${left}${refreshBtn()}${listIcons(id)}</div></div>`;
  if (!items.length || !st.total) {
    return `<div class="screen"><div class="run">${head('')}
      <div class="finished"><h2>${esc(m.name)}</h2>
        <div class="sub">${items.length ? 'Für heute ist kein Punkt ausgewählt.' : 'Diese Liste ist noch leer.'}</div>
        <a class="secondary" style="display:flex;align-items:center;justify-content:center;text-decoration:none;max-width:280px" href="#/liste/${id}/${items.length ? 'auswahl' : 'bearbeiten'}">${items.length ? 'Punkte auswählen' : 'Punkte hinzufügen'}</a></div>
    </div></div>`;
  }
  if (packView === 'liste') return vRunList(id, st);
  // Abschnitte in Prüf-Reihenfolge
  const secOf = x => st.byId[x].sec || '';
  const secNames = [...new Set(view.lists[id].sections.flatMap(s => s.items.filter(isSel).map(() => s.title)))]; // Reihenfolge wie in der Liste
  const multiSec = secNames.length > 1 || (secNames[0] || '') !== '';
  const bar = st.total <= 24
    ? `<div class="dots">${st.seq.map(x => `<span class="${st.done.has(x) ? 'done' : x === st.cur ? 'cur' : ''}"></span>`).join('')}</div>`
    : `<div class="progress"><div style="width:${Math.round(st.doneCount / st.total * 100)}%"></div></div>`;
  const progress = `<div class="viewhead">${bar}${packTools()}</div>`;
  const big = `style="width:72px;height:72px;border-radius:20px"`;
  if (st.begun && secPick === id && multiSec) { // Abschnitt wählen während des Checks
    return `<div class="screen"><div class="run">${head('')}
      ${progress}
      <div class="finished intro"><h2>Zu Abschnitt springen</h2>${secListHtml(st, secNames, secOf, true)}</div>
      <button class="later" data-act="secPickClose">Abbrechen</button>
    </div></div>`;
  }
  if (!st.begun || (introView === id && st.rest.length)) { // Anfang (auch mitten im Check, ohne zurückzusetzen)
    const secList = multiSec ? secListHtml(st, secNames, secOf, false) : '';
    return `<div class="screen"><div class="run">${head('')}
      ${packTools()}
      <div class="finished intro">
        <span class="listicon" ${big}>${ico(m.icon)}</span>
        <h2>${esc(m.name)}</h2>
        <div class="sub">${st.begun ? `${st.doneCount} von ${st.total} eingepackt` : `${st.total} Punkt${st.total === 1 ? '' : 'e'}`}${multiSec && secNames.length > 1 ? ` in ${secNames.length} Abschnitten` : ''}${st.total < items.length ? ` · ${items.length - st.total} abgewählt` : ''}</div>
        ${secList}
      </div>
      ${st.begun ? `<button class="primary" data-act="introClose">Weiter · Punkt ${st.pos} von ${st.total} ${I.arrow}</button>
      <div class="runlinks"><button class="later" data-act="restart">Neue Packrunde</button><a class="later" style="text-decoration:none" href="#/liste/${id}/auswahl">Auswahl ändern</a></div>`
      : `<button class="primary" data-act="runStart">Packen starten ${I.arrow}</button>`}
      ${st.begun ? '' : `<a class="later" style="text-align:center;text-decoration:none;display:block;padding-top:12px" href="#/liste/${id}/auswahl">Auswahl ändern</a>`}
    </div></div>`;
  }
  if (!st.rest.length) { // Ende
    return `<div class="screen"><div class="run">${head('')}
      ${progress}
      <div class="finished"><div class="badge">${I.tick(44, '#fff', 1.8)}</div><h2>${esc(m.done)}</h2><div class="sub">Alle ${st.total} Punkte sind eingepackt.</div></div>
      <a class="primary" href="#/" data-act="finish">Zur Übersicht</a>
      <div class="runlinks"><button class="later" data-act="restart">Neue Packrunde</button></div>
    </div></div>`;
  }
  const cur = st.byId[st.cur];
  const cs = secOf(st.cur), ci = st.seq.indexOf(st.cur);
  const prevPos = wheelPos[id]; wheelPos[id] = ci;
  const shift = prevPos == null ? 0 : Math.max(-2, Math.min(2, ci - prevPos));
  const cls = { '-2': 'wm2', '-1': 'wm1', '0': 'w0', '1': 'wp1', '2': 'wp2' };
  const wseq = packHide ? st.rest : st.seq, wi = wseq.indexOf(st.cur); // ausgeblendet: nur offene Nachbarn
  const slots = [-2, -1, 0, 1, 2].map(o => {
    const x = wseq[wi + o];
    if (!x) return `<div class="wslot ${cls[o]}" aria-hidden="true"></div>`;
    const b = st.byId[x], d = st.done.has(x), ic = b.it.icon && ico(b.it.icon);
    if (o === 0) return `<div class="wslot w0">${ic ? `<span class="wicon" aria-hidden="true">${ic}</span>` : ''}<span class="wtext">${esc(b.it.text)}</span>${b.it.note ? `<span class="explain wnote" data-act="noteToggle" role="button" aria-label="Erklärung ganz anzeigen">${esc(b.it.note)}</span>${b.it.note.length > 110 || b.it.note.split('\n').length > 3 ? `<button class="textbtn notemore" data-act="noteToggle">ganz anzeigen</button>` : ''}` : ''}${b.it.resp ? `<span class="resp wresp">Zuständig: ${chip(b.it.resp)}</span>` : ''}${b.it.due ? `${dueBadge(b.it.due, 'wdue', b.it.dueDone)}${b.it.dueDone ? '' : calLink(b.it, m.name)}` : ''}</div>`;
    return `<button class="wslot ${cls[o]} ${d ? 'isdone' : ''}" data-act="wheelJump" data-i="${x}" aria-label="${esc(b.it.text)}${d ? ' (eingepackt)' : ''}">${d ? `<span class="wtick">${I.tick(16, 'currentColor', 2.4)}</span>` : ''}<span class="wtext">${esc(b.it.text)}</span></button>`;
  }).join('');
  return `<div class="screen"><div class="run">${head(`<span class="count" style="padding:0 6px">${st.doneCount} / ${st.total}</span>`)}
    ${progress}
    <div class="secwrap">
        ${multiSec ? `<button class="secpill sechead" data-act="secPick">${esc(cs || m.name)} <span aria-hidden="true">▾</span></button>` : ''}
    </div>
    <div class="current wheelwrap">
      <div class="wheel${shift ? ' roll' : ''}" style="--from:${shift * 46}px">${slots}</div>
    </div>
    <button class="done-btn" data-act="runDone" data-i="${cur.it.id}">${I.tick(22, '#fff', 2)} ${(view.lists[id].sections.find(x => x.items.some(y => y.id === cur.it.id)) || {}).task ? 'Erledigt' : 'Eingepackt'}</button>
    <div class="runlinks">
      <button class="later navhidden" aria-hidden="true" tabindex="-1" data-act="runBack" ${st.rest.length > 1 ? '' : 'disabled style="opacity:.4"'}>${I.back} Zurück</button>
      <button class="later navhidden" aria-hidden="true" tabindex="-1" data-act="runLater" data-i="${cur.it.id}" ${st.rest.length > 1 ? '' : 'disabled style="opacity:.4"'}>Weiter ›</button>
      <button class="later" data-act="introOpen">Anfang</button></div>
  </div></div>`;
}

/* Termin an einem Punkt: Anzeige und Kalendereintrag (.ics) mit Erinnerung am Vortag um 9 Uhr */
const DUE_WT = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
function dueInfo(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, mo, d] = iso.split('-').map(Number), dt = new Date(y, mo - 1, d), now = new Date();
  const days = Math.round((dt - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  const rel = days === 0 ? 'heute' : days === 1 ? 'morgen' : days > 1 ? `in ${days} Tagen` : days === -1 ? 'seit gestern' : `seit ${-days} Tagen`;
  return { text: `${DUE_WT[dt.getDay()]} ${d}. ${MONTHS[mo - 1]}`, rel, cls: days < 0 ? 'over' : days <= 3 ? 'soon' : '' };
}
const dueBadge = (iso, cls = 'duebadge', done) => { const x = dueInfo(iso); if (x && done) return `<span class="${cls} done">${I.cal || ''}${cls === 'wdue' ? 'Termin: ' : ''}${x.text} · erledigt</span>`; return x ? `<span class="${cls} ${x.cls}">${I.cal || ''}${cls === 'wdue' ? 'Termin: ' : ''}${x.text} · ${x.rel}</span>` : ''; };
function icsHref(it, listName) {
  const e = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const [y, mo, d] = it.due.split('-').map(Number), nx = new Date(y, mo - 1, d + 1), p2 = n => String(n).padStart(2, '0');
  const now = new Date(), stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}00Z`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//joesa1958//Listen//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${it.id}-${it.due}@joesa1958.github.io`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${it.due.replace(/-/g, '')}`,
    `DTEND;VALUE=DATE:${nx.getFullYear()}${p2(nx.getMonth() + 1)}${p2(nx.getDate())}`, `SUMMARY:${e(it.text + ' - ' + listName)}`,
    `DESCRIPTION:${e(it.note || listName)}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(it.text + ' - ' + listName)}`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}
const calLink = (it, listName) => it.due ? `<span class="calrow"><button class="callink" data-act="calAdd" data-i="${it.id}">${I.cal || ''}In den Kalender</button></span>` : '';
async function calAdd(it, listName, share) { return calOpen(decodeURIComponent(icsHref(it, listName).split(',')[1]), it.text, share); }
/* Termin (Tickets & Termine) als Kalendereintrag: mit Uhrzeit, Ort und Plätzen, Erinnerung 2 Stunden vorher */
function evIcs(id) {
  const T = stationsOf(id)[0] || {}, name = meta(id).name, e = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'), p2 = n => String(n).padStart(2, '0');
  const [y, mo, d] = T.from.split('-').map(Number), tm = /^(\d{1,2}):(\d{2})/.exec(T.start || T.entry || '');
  const f = dt => `${dt.getFullYear()}${p2(dt.getMonth() + 1)}${p2(dt.getDate())}T${p2(dt.getHours())}${p2(dt.getMinutes())}00`;
  const now = new Date(), stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}00Z`;
  const when = tm ? [`DTSTART:${f(new Date(y, mo - 1, d, +tm[1], +tm[2]))}`, `DTEND:${f(new Date(y, mo - 1, d, +tm[1] + 3, +tm[2]))}`]
    : [`DTSTART;VALUE=DATE:${T.from.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${f(new Date(y, mo - 1, d + 1)).slice(0, 8)}`];
  const info = [T.paper && 'Papierticket mitnehmen!', T.start && T.entry && `Einlass ${T.entry} Uhr`, T.seats && `Plätze:\n${T.seats}`, T.price && `Preis: ${fmtPrice(T.price)}`].filter(Boolean).join('\n'); // Bestellnummer nicht: das iPhone hält sie sonst für eine Telefonnummer
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//joesa1958//Reisen//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${id}-${T.from}@joesa1958.github.io`, `DTSTAMP:${stamp}`, ...when, `SUMMARY:${e(name)}`,
    ...(T.place || T.host ? [`LOCATION:${e([T.host, T.place].filter(Boolean).join(', '))}`] : []), ...(info ? [`DESCRIPTION:${e(info)}`] : []),
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); // ohne Erinnerung (Wunsch)
}
/* Station als ganztägiger Kalendereintrag: Name der Station, Ort, von Anreise bis Abreise (Abreisetag zählt mit), ohne Erinnerung */
function stIcs(id, sid) {
  const S = stationsOf(id), T = S.find(x => x.id === sid) || {}, name = S.length > 1 ? (T.name || meta(id).name) : meta(id).name;
  const e = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'), p2 = n => String(n).padStart(2, '0');
  const d8 = dt => `${dt.getFullYear()}${p2(dt.getMonth() + 1)}${p2(dt.getDate())}`, last = dParts(T.to && T.to >= T.from ? T.to : T.from);
  const now = new Date(), stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}00Z`;
  const loc = [T.host, (T.place || '').replace(/\s*\n\s*/g, ', ')].filter(Boolean).join(', ');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//joesa1958//Reisen//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${id}-${sid}-${T.from}@joesa1958.github.io`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${T.from.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${d8(new Date(last[0], last[1] - 1, last[2] + 1))}`,
    `SUMMARY:${e(name)}`, ...(loc ? [`LOCATION:${e(loc)}`] : []), 'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
/* Titelbild aus der Zwischenablage (z. B. in der Mail kopiertes Plakat); das iPhone fragt mit „Einsetzen“ nach */
async function pastePhoto(id, sid) {
  if (!navigator.clipboard || !navigator.clipboard.read) { toast('Einfügen geht in diesem Browser nicht – bitte „Fotos hinzufügen“ nutzen'); return; }
  try {
    for (const item of await navigator.clipboard.read()) {
      const type = item.types.find(t => t.startsWith('image/'));
      if (type) { const blob = await item.getType(type); addTripPhotos(id, sid, [new File([blob], 'foto.' + (type.split('/')[1] || 'png').replace('jpeg', 'jpg'), { type })]); return; }
    }
    toast('In der Zwischenablage ist kein Bild – erst ein Bild kopieren');
  } catch (e) { toast('Kein Bild eingefügt'); }
}
async function calOpen(ics, title, share) {
  const name = (title.replace(/[^\wÄÖÜäöüß -]+/g, '').trim() || 'Termin') + '.ics';
  const file = new File([ics], name, { type: 'text/calendar' });
  // 1. Wahl: Teilen-Menü des iPhones (dort „Kalender“ bzw. Datei öffnen); sonst Datei direkt öffnen
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file); // Safari öffnet .ics direkt als Kalendereintrag
  const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* Seite 3: Auswahl */
function vSelect(id) {
  const m = meta(id), L = view.lists[id], items = allItems(L);
  const sel = items.filter(isSel).length, pct = items.length ? Math.round(sel / items.length * 100) : 0;
  const body = !items.length
    ? `<div class="card"><div class="empty">Diese Liste ist noch leer.<br><a href="#/liste/${id}/bearbeiten">Punkte hinzufügen</a></div></div>`
    : L.sections.filter(s => s.items.length).map(s => `<section class="group">
        ${(() => { const on = s.items.filter(isSel).length, full = on === s.items.length;
          return `<div class="grouphead"><span class="grouptitle">${esc(s.title || '')}</span><button class="textbtn small" data-act="selSec" data-s="${s.id}" data-val="${full ? 0 : 1}">${full ? 'Alle abwählen' : on ? `Alle wählen (${on}/${s.items.length})` : 'Alle wählen'}</button></div>`; })()}
        <div class="card"><ul>${s.items.map(it => `<li><button class="row ${isSel(it) ? '' : 'off'}" data-act="toggleSel" data-i="${it.id}" role="checkbox" aria-checked="${isSel(it)}">
          <span class="check ${isSel(it) ? 'on' : ''}">${isSel(it) ? I.tick() : ''}</span>
          ${itemIcon(it.icon)}<span class="label">${esc(it.text)}${it.note ? `<span class="lnote">${esc(it.note)}</span>` : ''}</span>${chip(it.resp)}</button></li>`).join('')}</ul></div></section>`).join('');
  const allOn = items.length && sel === items.length;
  return `<div class="screen">
    <header class="top">
      ${topBar(`#/liste/${id}`, 'Packen', refreshBtn() + `<a class="iconbtn" href="#/liste/${id}/bearbeiten" aria-label="Liste bearbeiten">${I.edit}</a>`)}
      <div class="titlerow"><div><h1>${esc(m.name)}</h1><div class="sub">Was kommt diesmal mit?</div></div>
        ${items.length ? `<div class="count">${sel} von ${items.length} gewählt</div>` : ''}</div>
      ${items.length ? `<div class="progress"><div style="width:${pct}%"></div></div>` : ''}
    </header>
    <main class="content">${body}</main>
    ${items.length ? `<footer class="bottom">
      <a class="primary" href="#/liste/${id}">Zum Packen · ${sel} Punkt${sel === 1 ? '' : 'e'} ${I.arrow}</a>
      <div class="bottomrow"><button class="textbtn" data-act="selAll" data-val="${allOn ? 0 : 1}">${allOn ? 'Alle abwählen' : 'Alle auswählen'}</button><span data-status></span></div>
    </footer>` : `<a class="foot" href="#/einstellungen" data-status></a>`}
  </div>`;
}

function vEdit(id) {
  const m = meta(id), L = view.lists[id];
  const filt = !isTpl(id); // normale Liste: nur gewählte Punkte bearbeiten, Rest unten „aus der Vorlage“
  const shown = s => filt ? s.items.filter(isSel) : s.items;
  const secs = L.sections.filter(s => !filt || !s.items.length || shown(s).length).map((s, si) => `<section class="group" data-s="${s.id}">
    <div class="grouphead">
      <input class="sectitle" data-act="secTitle" data-s="${s.id}" value="${esc(s.title)}" placeholder="${L.sections.length > 1 ? 'Abschnitt benennen' : 'Abschnitt (optional)'}" aria-label="Name des Abschnitts" enterkeyhint="done">
      <button class="kindbtn ${s.task ? 'task' : ''}" data-act="secKind" data-s="${s.id}" aria-label="Knopf beim Packen: ${s.task ? 'Erledigt' : 'Eingepackt'} – antippen zum Wechseln">${I.tick(13, 'currentColor', 2.6)} ${s.task ? 'Erledigt' : 'Eingepackt'}</button>
      ${L.sections.length > 1 ? `<button class="smallbtn" data-act="delSection" data-s="${s.id}">Abschnitt löschen</button>` : ''}
    </div>
    ${secDel === s.id ? `<div class="secdel">
      <div class="secdelq">„${esc(s.title || 'Ohne Namen')}“ löschen${s.items.length ? ` – was passiert mit den ${s.items.length} Punkt${s.items.length === 1 ? '' : 'en'}?` : '?'}</div>
      ${s.items.length ? `<button class="secondary danger" data-act="delSectionAll" data-s="${s.id}">Abschnitt mit allen Punkten löschen</button>
      <button class="secondary" data-act="delSectionOnly" data-s="${s.id}">Nur Abschnitt löschen, Punkte nach oben verschieben</button>`
      : `<button class="secondary danger" data-act="delSectionOnly" data-s="${s.id}">Abschnitt löschen</button>`}
      <button class="textbtn" data-act="delSectionCancel">Abbrechen</button>
    </div>` : ''}
    <div class="card"><ul class="items" data-s="${s.id}">
      ${shown(s).map(it => moveSel ? `<li data-i="${it.id}"><button class="erow mrow ${moveSel.has(it.id) ? 'on' : ''}" data-act="moveToggle" data-i="${it.id}" aria-pressed="${moveSel.has(it.id)}">
        <span class="mcheck" aria-hidden="true">${moveSel.has(it.id) ? I.tick(16, '#fff', 2.6) : ''}</span>${itemIcon(it.icon)}<span class="label">${esc(it.text)}</span>${chip(it.resp)}</button></li>` : `<li data-i="${it.id}"><div class="erow">
        ${filt ? `<button class="minus" data-act="unselItem" data-i="${it.id}" aria-label="„${esc(it.text)}“ aus dieser Liste nehmen"><span></span></button>`
          : `<button class="minus" data-act="delItem" data-i="${it.id}" aria-label="Punkt löschen"><span></span></button>`}
        <button class="ipick ${it.icon ? '' : 'none'}" data-act="pickItemIcon" data-i="${it.id}" aria-label="Symbol für diesen Punkt">${ico(it.icon) || '+'}</button>
        <div class="etext"><textarea rows="1" data-act="itemText" data-i="${it.id}" aria-label="Punkt umbenennen" enterkeyhint="done">${esc(it.text)}</textarea>
          <textarea rows="1" class="note" data-act="itemNote" data-i="${it.id}" aria-label="Erklärung zu „${esc(it.text)}“" placeholder="Erklärung …">${esc(it.note || '')}</textarea>${it.due ? dueBadge(it.due, 'duebadge', it.dueDone) : ''}</div>
        <button class="chip ${it.resp || 'none'}" data-act="cycleResp" data-i="${it.id}" aria-label="Zuständig: ${it.resp ? PEOPLE[it.resp] : 'niemand'} – antippen zum Ändern">${it.resp ? PEOPLE[it.resp] : 'Zuständig?'}</button>
        <button class="more" data-act="itemMenu" data-i="${it.id}" aria-label="Punkt kopieren, verschieben oder Termin setzen${it.due ? ' (hat Termin)' : ''}">${I.copy}<span class="tmark ${it.due ? 'on' : ''}" aria-hidden="true">T</span></button>
        <span class="handle" data-drag="${it.id}" aria-hidden="true">${I.handle}</span>
      </div>
      ${itemMenu === it.id ? `<div class="picker">
        <div class="pickhead">Termin</div>
        <div class="duerow"><input type="date" data-due="${it.id}" value="${esc(it.due || '')}" aria-label="Termin für „${esc(it.text)}“">${it.due ? `<button class="textbtn" data-act="clearDue" data-i="${it.id}">Termin entfernen</button>` : ''}</div>
        ${it.due ? calLink(it, m.name) : `<p class="hint" style="margin:0">Mit einem Datum kann der Punkt in euren Kalender – mit Erinnerung am Tag vorher.</p>`}
        <button class="secondary" style="min-height:44px" data-act="dupItem" data-i="${it.id}">Hier duplizieren</button>
        ${L.sections.length > 1 ? `<div class="pickhead">In Abschnitt verschieben</div>
        <div class="copyto">${L.sections.filter(x => x.id !== s.id).map(x => `<button data-act="moveOne" data-i="${it.id}" data-s="${x.id}"><span>${esc(x.title || 'Ohne Namen')}</span></button>`).join('')}</div>` : ''}
        <div class="pickhead">In andere Liste kopieren</div>
        <div class="copyto">${[...view.groups.flatMap(g => g.lists), ...tplIds()].filter(x => x !== id).map(meta).filter(Boolean).map(l => `<button data-act="copyItem" data-i="${it.id}" data-to="${l.id}">${listIcon(l.icon, l.color)}<span>${esc(l.name)}</span></button>`).join('')}</div>
        <button class="textbtn strong" style="align-self:flex-end" data-act="itemMenu" data-i="${it.id}">Fertig</button>
      </div>` : ''}
      ${itemPick === it.id ? `<div class="picker"><div class="pickhead">Symbol für diesen Punkt</div>
        <input type="search" class="icosearch" data-icoq value="${esc(iconQ)}" placeholder="Suchen, z. B. Leine oder Pass" aria-label="Symbol suchen" autocomplete="off" autocorrect="off" enterkeyhint="search">
        <div class="icogroups">${ITEM_GROUPS.map(([title, list]) => `<div class="icogroup"><div class="icohead">${title}</div><div class="iconrow">${list.map(([ic, q]) => `<button class="ipick big ${ic === it.icon ? 'on' : ''}" data-act="setItemIcon" data-i="${it.id}" data-icon="${ic}" data-q="${esc(q)}" aria-label="Symbol ${esc(q.split(',')[0])}">${I[ic]}</button>`).join('')}</div></div>`).join('')}<p class="hint iconone" hidden>Kein passendes Symbol – vielleicht ein eigenes Emoji?</p></div>
        <label class="emorow"><span>Eigenes Emoji</span><input class="emoinput" data-emo="item" data-i="${it.id}" value="${isEmo(it.icon) ? esc(it.icon) : ''}" placeholder="🙂" aria-label="Eigenes Emoji als Symbol" autocomplete="off"></label>
        <div style="display:flex;justify-content:space-between"><button class="textbtn" data-act="setItemIcon" data-i="${it.id}" data-icon="">Kein Symbol</button><button class="textbtn strong" data-act="pickItemIcon" data-i="${it.id}">Fertig</button></div>
      </div>` : ''}</li>`).join('')}
    </ul>
    ${moveSel ? '' : `<form class="addrow" data-act="addItem" data-s="${s.id}"><span class="plus" aria-hidden="true">+</span>
      <label class="sr" for="add-${s.id}">Punkt hinzufügen</label>
      <input id="add-${s.id}" placeholder="Punkt hinzufügen" enterkeyhint="enter" autocomplete="off"></form>`}
    </div></section>`).join('');
  return `<div class="screen">
    <header class="top">
      ${!filt ? `<div class="bar"><a class="back" href="#/listen">${I.back}Zurück</a><div class="icons">${refreshBtn()}<a class="textbtn strong" href="#/listen">Fertig</a></div></div>
      <h1>${tplIds().length > 1 ? `Vorlage „${esc(m.name)}“` : 'Vorlage bearbeiten'}</h1><div class="sub">Neue Packlisten starten als Kopie davon.</div>`
      : `<div class="bar"><a class="back" href="#/liste/${id}">${I.back}Packen</a><div class="icons">${refreshBtn()}<a class="iconbtn" href="#/liste/${id}/auswahl" aria-label="Auswahl">${I.select}</a><a class="textbtn strong" href="#/liste/${id}">Fertig</a></div></div>
      <h1>${esc(m.name)} bearbeiten</h1>`}
    </header>
    <main class="content">
      ${L.sections.length > 1 && allItems(L).length ? (moveSel ? `<p class="hint" style="margin-top:0">Punkte antippen, die verschoben werden sollen. Dann unten den Ziel-Abschnitt wählen.</p>`
        : `<button class="movebtn" data-act="moveMode">${I.handle}Mehrere Punkte verschieben</button>`) : ''}
      ${secs}
      ${moveSel ? '' : `<button class="dashed" data-act="addSection">Abschnitt hinzufügen</button>
      ${filt ? reserveHtml(id) : ''}`}
      <p class="hint">Das Feld links vor einem Punkt wählt ein Symbol, das Kopier-Symbol rechts dupliziert den Punkt oder kopiert ihn in eine andere Liste. Unter jedem Punkt kann eine Erklärung stehen – sie erscheint beim Prüfen unter dem Stichwort. Zuständigkeit: Feld antippen wechselt zwischen Jörg, Anne, Beide und niemand. Reihenfolge: rechts am Griff ziehen. Änderungen werden sofort gespeichert.</p>
    </main>
    ${moveSel ? `<div class="bottom movebar">
      <div class="movehead"><b>${moveSel.size ? `${moveSel.size} Punkt${moveSel.size === 1 ? '' : 'e'} verschieben nach …` : 'Noch nichts ausgewählt'}</b><button class="textbtn" data-act="moveCancel">Abbrechen</button></div>
      <div class="copyto">${L.sections.map(x => `<button data-act="moveTo" data-s="${x.id}" ${moveSel.size ? '' : 'disabled style="opacity:.45"'}><span>${esc(x.title || 'Ohne Namen')}</span></button>`).join('')}</div>
    </div>` : `<a class="foot" href="#/einstellungen" data-status></a>`}
  </div>`;
}

let iconPick = null, itemPick = null, itemMenu = null, reserveOpen = false, moveSel = null;
/* Weitere Punkte: abgewählte Punkte dieser Liste und Punkte der Vorlage, die hier noch fehlen */
function reserveHtml(id) {
  const L = view.lists[id], tid = !isTpl(id) && listTpl(id), T = tid && view.lists[tid];
  const key = it => it.text.trim().toLowerCase() + '|' + (it.resp || ''); // gleicher Name mit anderer Zuständigkeit zählt als eigener Punkt
  const have = new Set(allItems(L).map(key));
  const bySec = new Map(); const put = (title, row) => { const k = title || ''; if (!bySec.has(k)) bySec.set(k, []); bySec.get(k).push(row); };
  L.sections.forEach(s => s.items.filter(it => !isSel(it)).forEach(it => put(s.title, { act: 'selItem', i: it.id, it })));
  if (T) T.sections.forEach(s => s.items.filter(it => !have.has(key(it))).forEach(it => put(s.title, { act: 'addFromTpl', i: it.id, it })));
  const n = [...bySec.values()].reduce((a, r) => a + r.length, 0);
  const ids = tplIds(), pick = ids.length > 1 ? `<section class="group"><div class="grouphead"><span class="grouptitle">Vorlage für diese Liste</span></div>
    ${allItems(L).length ? `<button class="secondary" data-act="clearList" style="margin-bottom:10px;min-height:44px">Liste leeren (alle ${allItems(L).length} Punkte entfernen)</button>` : `<p class="hint" style="margin:0 0 8px">Die Liste ist leer – jetzt eine Vorlage antippen.</p>`}
    <div class="tplpick">${ids.map(meta).filter(Boolean).map(l => { const on = l.id === tid && allItems(L).length; return `<button class="kindbtn ${on ? 'task' : ''}" data-act="switchTpl" data-tpl="${l.id}">${on ? '✓ ' : ''}${esc(l.name)}</button>`; }).join('')}</div>
    <p class="hint" style="margin-top:6px">Beim Wechseln bleiben eure ausgewählten Punkte. Alles andere kommt aus der neuen Vorlage. Wer ganz neu anfangen will: erst leeren, dann Vorlage wählen.</p>
</section>` : '';
  if (!n) return pick;
  return pick + `<section class="group reserve"><button class="reservehead" data-act="reserveToggle">
      <span>Aus der Vorlage${T && tplIds().length > 1 ? ` „${esc(T.name)}“` : ''} hinzufügen <span class="rcount">${n}</span></span><span aria-hidden="true">${reserveOpen ? '▴' : '▾'}</span></button>
    ${reserveOpen ? [...bySec.entries()].map(([title, rows]) => `<div class="grouphead"><span class="grouptitle">${esc(title || 'Ohne Abschnitt')}</span></div>
      <div class="card"><ul>${rows.map(r => `<li><button class="row" data-act="${r.act}" data-i="${r.i}"><span class="plusbtn" aria-hidden="true">+</span>${itemIcon(r.it.icon)}<span class="label">${esc(r.it.text)}</span>${chip(r.it.resp)}</button></li>`).join('')}</ul></div>`).join('') : ''}
  </section>`;
}
/* Vorlagen in der Übersicht: umbenennen, öffnen, duplizieren, löschen (die letzte nicht), neue anlegen */
function tplSection() {
  const ids = tplIds(); if (!ids.length) return '';
  return `<section class="group"><div class="grouphead"><span class="grouptitle">Vorlagen für Packlisten</span></div>
    <div class="card"><ul class="items">${ids.map(meta).filter(Boolean).map(l => `<li><div class="erow">
      ${ids.length > 1 ? `<button class="minus" data-act="delTpl" data-l="${l.id}" aria-label="Vorlage „${esc(l.name)}“ löschen"><span></span></button>` : ''}
      <a class="iconpick" href="#/liste/${l.id}/bearbeiten" aria-label="Vorlage „${esc(l.name)}“ bearbeiten">${listIcon('list', 'grau')}</a>
      <div class="etext"><textarea rows="1" data-act="listName" data-l="${l.id}" aria-label="Vorlage umbenennen" enterkeyhint="done">${esc(l.name)}</textarea>
        <a class="ldate" style="text-decoration:none" href="#/liste/${l.id}/bearbeiten">${allItems(view.lists[l.id]).length} Punkte · Punkte bearbeiten ›</a></div>
      <button class="iconbtn small" data-act="dupTpl" data-l="${l.id}" aria-label="Vorlage „${esc(l.name)}“ duplizieren">${I.copy}</button>
    </div></li>`).join('')}</ul>
    <form class="addrow" data-act="addTpl"><span class="plus" aria-hidden="true">+</span>
      <label class="sr" for="addtpl">Leere Vorlage hinzufügen</label>
      <input id="addtpl" placeholder="Leere Vorlage hinzufügen" enterkeyhint="enter" autocomplete="off"></form></div>
    <p class="hint">Jede neue Reise oder Liste bekommt eine Packliste als Kopie einer Vorlage, mit allen Punkten abgewählt. ${ids.length > 1 ? 'Beim Anlegen wählt ihr, welche Vorlage passt.' : 'Gibt es mehrere Vorlagen, wählt ihr beim Anlegen, welche passt.'} Danach wählt ihr aus, was mitkommt. Tipp: Mit dem Kopier-Symbol eine Vorlage duplizieren und daraus z. B. eine Kurzreise-Vorlage machen. Vorlagen erscheinen nicht in der Übersicht.</p></section>`;
}
let addPick = null; // neue Reise/Liste: wartet auf die Wahl der Vorlage { g, name }
function addPickHtml(g) {
  if (!addPick || addPick.g !== g.id) return '';
  return `<div class="picker"><div class="pickhead">„${esc(addPick.name)}“ – welche Vorlage?</div>
    <div class="copyto">${tplIds().map(meta).filter(Boolean).map(l => `<button data-act="addWithTpl" data-tpl="${l.id}">${listIcon('list', 'grau')}<span>${esc(l.name)} · ${allItems(view.lists[l.id]).length} Punkte</span></button>`).join('')}
      <button data-act="addWithTpl" data-tpl=""><span>Ohne Vorlage (leere Liste)</span></button></div>
    <button class="textbtn" style="align-self:flex-end" data-act="addPickCancel">Abbrechen</button></div>`;
}
function vLists() {
  const groups = view.groups.map((g, gi) => `<section class="group" data-s="${g.id}">
    <div class="grouphead">
      <input class="sectitle" data-act="groupTitle" data-g="${g.id}" value="${esc(g.name)}" placeholder="Gruppe benennen" aria-label="Name der Gruppe" enterkeyhint="done">
      <span class="icons">
        <button class="iconbtn small" data-act="groupUp" data-g="${g.id}" aria-label="Gruppe nach oben" ${gi ? '' : 'disabled'}>${I.up}</button>
        <button class="iconbtn small" data-act="groupDown" data-g="${g.id}" aria-label="Gruppe nach unten" ${gi < view.groups.length - 1 ? '' : 'disabled'}>${I.down}</button>
        ${view.groups.length > 1 ? `<button class="smallbtn" data-act="delGroup" data-g="${g.id}">Löschen</button>` : ''}
      </span>
    </div>
    <div class="groupopts">
      <button class="kindbtn ${isTripGroup(g) ? 'task' : ''}" data-act="groupTrip" data-g="${g.id}">${isTripGroup(g) ? '✓ ' : ''}Reisen</button>
      <button class="kindbtn ${isArchive(g) ? 'task' : ''}" data-act="groupArchive" data-g="${g.id}">${isArchive(g) ? '✓ ' : ''}Archiv</button>
      <button class="kindbtn ${isEventGroup(g) ? 'task' : ''}" data-act="groupEvents" data-g="${g.id}">${isEventGroup(g) ? '✓ ' : ''}Termine</button>
    </div>
    <div class="card"><ul class="items" data-s="${g.id}">
      ${g.lists.map(meta).filter(Boolean).map(l => `<li data-i="${l.id}"><div class="erow">
        <button class="minus" data-act="delList" data-l="${l.id}" aria-label="„${esc(l.name)}“ löschen"><span></span></button>
        <button class="iconpick" data-act="pickIcon" data-l="${l.id}" aria-label="Symbol und Farbe ändern">${listIcon(l.icon, l.color)}</button>
        <div class="etext"><textarea rows="1" data-act="listName" data-l="${l.id}" aria-label="Liste umbenennen" enterkeyhint="done">${esc(l.name)}</textarea>
          ${listIsTrip(g, l.id) ? `<span class="ldate">${view.lists[l.id].date ? `${rangeText(view.lists[l.id].date, (view.lists[l.id].trip || {}).to)} · ` : ''}Daten auf der Reise-Seite</span>` : `<label class="ldate"><span>Abreise</span><input type="date" data-act="listDate" data-l="${l.id}" value="${esc(view.lists[l.id].date || '')}"></label>`}</div>
        <button class="iconbtn small" data-act="dupList" data-l="${l.id}" aria-label="„${esc(l.name)}“ duplizieren">${I.copy}</button>
        <span class="handle" data-drag="${l.id}" aria-hidden="true">${I.handle}</span>
      </div>
      ${iconPick === l.id ? `<div class="picker">
        <div class="pickhead">Symbol</div>
        <div class="iconrow">${ICONS.map(ic => `<button class="iconpick ${ic === l.icon ? 'on' : ''}" data-act="setIcon" data-l="${l.id}" data-icon="${ic}" aria-label="Symbol ${ic}">${listIcon(ic, l.color)}</button>`).join('')}</div>
        <label class="emorow"><span>Eigenes Emoji</span><input class="emoinput" data-emo="list" data-l="${l.id}" value="${isEmo(l.icon) ? esc(l.icon) : ''}" placeholder="🙂" aria-label="Eigenes Emoji als Symbol" autocomplete="off"></label>
        <div class="pickhead">Farbe</div>
        <div class="iconrow">${Object.keys(FARBEN).map(c => `<button class="swatch ${c === l.color ? 'on' : ''}" data-act="setColor" data-l="${l.id}" data-color="${c}" aria-label="Farbe ${c}" style="background:${FARBEN[c][1]};border-color:${FARBEN[c][1]}"><span style="background:#fff"></span></button>`).join('')}</div>
        <button class="textbtn strong" data-act="pickIcon" data-l="${l.id}" style="align-self:flex-end">Fertig</button>
      </div>` : ''}
      </li>`).join('')}
    </ul>
    <form class="addrow" data-act="addList" data-s="${g.id}"><span class="plus" aria-hidden="true">+</span>
      <label class="sr" for="addl-${g.id}">${isEventGroup(g) ? 'Termin' : isTripGroup(g) ? 'Reise' : 'Liste'} hinzufügen</label>
      <input id="addl-${g.id}" placeholder="${isEventGroup(g) ? 'Termin (z. B. Konzert)' : isTripGroup(g) ? 'Reise' : 'Liste'} hinzufügen" enterkeyhint="enter" autocomplete="off"></form>
    ${addPickHtml(g)}</div></section>`).join('');
  return `<div class="screen">
    <header class="top">
      <div class="bar"><a class="back" href="#/">${I.back}Reisen</a><div class="icons">${refreshBtn()}<a class="textbtn strong" href="#/">Fertig</a></div></div>
      <h1>Übersicht bearbeiten</h1>
    </header>
    <main class="content">${groups}
      <button class="dashed" data-act="addGroup">Gruppe hinzufügen</button>
      ${tplSection()}
      <p class="hint">Namen direkt antippen und ändern. Symbol antippen, um Symbol und Farbe zu wählen. Das Kopier-Symbol dupliziert eine Liste mit allen Punkten. Listen am Griff rechts in eine andere Reihenfolge oder Gruppe ziehen. Gruppen mit den Pfeilen verschieben.</p>
    </main>
    <a class="foot" href="#/einstellungen" data-status></a>
  </div>`;
}

function vLogin() {
  const code = isStandalone() || (lsGet('verifier', null) && !lsGet('withRedirect', false));
  return `<div class="screen"><div class="run" style="justify-content:center;text-align:center;align-items:center;gap:16px">
    <img src="apple-touch-icon.png" alt="" style="width:96px;height:96px;border-radius:22px">
    <h2 style="margin:0;font-size:26px">Reisen</h2>
    <p class="sub" style="max-width:320px">Die Listen liegen in eurer Dropbox. Ohne Verbindung wird nichts angezeigt.</p>
    <a class="primary" data-act="login" href="${esc(loginHref(!isStandalone()))}" ${isStandalone() ? 'target="_blank" rel="noopener"' : ''} style="max-width:340px;display:flex;align-items:center;justify-content:center;text-decoration:none">Verbindung zur Dropbox herstellen</a>
    ${code ? `<form class="field" data-act="code" style="width:100%;max-width:340px;border:0;padding:0"><label for="code">Nach der Anmeldung zeigt Dropbox einen Code. Kopieren und hier einfügen:</label>
      <input id="code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Code einfügen"><button class="secondary" style="margin-top:6px">Code bestätigen</button></form>` : ''}
    <p class="hint" style="max-width:320px">Tipp: In Safari über Teilen › Zum Home-Bildschirm ablegen, dann über das Symbol öffnen und dort verbinden.</p>
  </div></div>`;
}

function vSettings() {
  const pendingCode = lsGet('verifier', null) && !lsGet('withRedirect', false);
  const conn = connected();
  return `<div class="screen">
    <header class="top">${topBar('#/', 'Reisen', refreshBtn())}<h1>Einstellungen</h1></header>
    <main class="content">
      <section class="group"><div class="grouphead"><span class="grouptitle">Dropbox</span></div>
        <div class="card">
          <div class="para">${conn ? '<b>Verbunden.</b> Die Listen liegen in eurer Dropbox unter <b>Apps › Wohnmobil-Checkliste › urlaubspackliste.json</b>.'
            : 'Meldet euch auf jedem iPhone einmal mit eurem <b>gemeinsamen Dropbox-Konto</b> an. Danach werden die Listen automatisch abgeglichen.'}</div>
          <div class="para" data-status style="display:flex;align-items:center;gap:8px;padding-top:0"></div>
          ${conn ? `<div class="btnrow"><button class="secondary" data-act="refresh">Jetzt abgleichen</button><button class="secondary danger" data-act="logout">Abmelden</button></div>`
          : `<div class="btnrow"><a class="primary" data-act="login" href="${esc(loginHref(!isStandalone()))}" ${isStandalone() ? 'target="_blank" rel="noopener"' : ''}>Mit Dropbox anmelden</a></div>
            ${pendingCode || isStandalone() ? `<form class="field" data-act="code"><label for="code">${isStandalone() ? 'Nach der Anmeldung zeigt Dropbox einen Code. Kopieren und hier einfügen:' : 'Code von Dropbox:'}</label>
              <input id="code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Code einfügen"><button class="secondary" style="margin-top:6px">Code bestätigen</button></form>` : ''}`}
        </div>
        ${store.error && conn ? `<p class="hint">Letzter Fehler: ${esc(store.error)}</p>` : ''}
      </section>
      <section class="group"><div class="grouphead"><span class="grouptitle">Sicherung</span></div>
        <div class="card"><div class="para">Alle Listen als Datei sichern oder eine Sicherung zurückspielen.</div>
          <div class="btnrow"><button class="secondary" data-act="export">Exportieren</button><button class="secondary" data-act="import">Importieren</button></div>
          <input type="file" id="importfile" accept=".json,application/json" hidden></div>
      </section>
      <section class="group"><div class="grouphead"><span class="grouptitle">Tipp</span></div>
        <div class="card"><div class="para">In Safari über <b>Teilen › Zum Home-Bildschirm</b> ablegen – dann startet die Packliste wie eine App und bleibt angemeldet.</div></div>
      </section>
      <p class="hint" style="text-align:center;margin:8px 0 24px">Version ${APP_VERSION}</p>
    </main>
  </div>`;
}

/* ---------- Routing & Rendern ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (h[0] === 'listen') return { v: 'lists' };
  if (h[0] === 'liste' && meta(h[1])) return { v: h[2] === 'auswahl' ? 'select' : h[2] === 'bearbeiten' ? 'edit' : 'run', id: h[1] };
  if (h[0] === 'reise' && meta(h[1])) return { v: 'trip', id: h[1], sid: h[2] || '' };
  if (h[0] === 'einstellungen') return { v: 'settings' };
  return { v: 'home' };
}
let lastRouteKey = '';
function autosize(root = document) { root.querySelectorAll('textarea[data-act], textarea[data-trip]').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }); }
document.addEventListener('input', e => {
  if (e.target.matches('input[data-icoq]')) { iconQ = e.target.value; filterIcons(e.target.closest('.picker')); return; }
  if (e.target.matches('input[data-emo]')) {
    const v = firstEmo(e.target.value); if (!v) return;
    const r = route();
    if (e.target.dataset.emo === 'list') commit({ t: 'setIcon', l: e.target.dataset.l, icon: v });
    else { const f = findItem(view.lists[r.id], e.target.dataset.i); if (f) { itemPick = null; commit({ t: 'editItem', l: r.id, i: f.item.id, patch: { icon: v } }); } }
    return;
  }
  if (e.target.matches('textarea[data-act], textarea[data-trip]')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } });
function applyTheme(r) {
  const st = document.documentElement.style, m = r.id && meta(r.id);
  const keys = ['--accent', '--accent-dark', '--accent-soft', '--bg', '--sel'];
  if (m && r.v !== 'lists') {
    const [bg, fg, dk] = FARBEN[m.color];
    st.setProperty('--accent', fg); st.setProperty('--accent-dark', dk); st.setProperty('--accent-soft', 'color-mix(in srgb, ' + fg + ' 18%, white)');
    st.setProperty('--bg', bg); st.setProperty('--sel', bg);
  } else keys.forEach(k => st.removeProperty(k));
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#F6F4EF';
}
/* Solange die Dateiauswahl des iPhones offen ist, die Seite nicht neu aufbauen:
   sonst verschwindet das Auswahlfeld, und die gewählten Dateien kommen nie an. */
let pickOpen = 0, renderLater = false;
const picking = () => pickOpen && Date.now() - pickOpen < 180000;
function pickDone() { pickOpen = 0; if (renderLater) { renderLater = false; setTimeout(render, 50); } }
document.addEventListener('click', e => { if (e.target.closest('input[type=file], label.filebtn')) pickOpen = Date.now(); }, true);
document.addEventListener('pointerdown', e => { if (pickOpen && !e.target.closest('input[type=file], label.filebtn')) pickDone(); }, true); // Auswahl war abgebrochen
document.addEventListener('cancel', e => { if (e.target.matches && e.target.matches('input[type=file]')) pickDone(); }, true);
function render() {
  if (picking()) { renderLater = true; return; }
  const r = route(); const key = r.v + (r.id || '') + (r.sid || '');
  const sy = key === lastRouteKey ? window.scrollY : 0;
  const html = !connected() ? vLogin() : r.v === 'select' ? vSelect(r.id) : r.v === 'run' ? vRun(r.id) : r.v === 'edit' ? vEdit(r.id) : r.v === 'settings' ? vSettings() : r.v === 'trip' ? (r.sid ? vStation(r.id, r.sid) : vTrip(r.id)) : r.v === 'lists' ? vLists() : vHome();
  applyTheme(r);
  $('#app').innerHTML = html;
  renderStatus();
  autosize();
  if (iconQ) filterIcons($('.icosearch') && $('.icosearch').closest('.picker'));
  window.scrollTo(0, sy);
  lastRouteKey = key;
}

function noteSheet(title, text) {
  const ov = document.createElement('div'); ov.className = 'notesheet';
  ov.innerHTML = `<div class="notecard" role="dialog" aria-modal="true"><div class="notehead"><b></b><button class="textbtn strong" data-close>Schließen</button></div><div class="notebody"></div></div>`;
  ov.querySelector('b').textContent = title; ov.querySelector('.notebody').textContent = text;
  ov.addEventListener('click', ev => { if (ev.target === ov || ev.target.closest('[data-close]')) { ev.stopPropagation(); ov.remove(); } });
  document.body.appendChild(ov);
}

/* ---------- Aktionen ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const r = route(), id = r.id, act = el.dataset.act;
  if (el.tagName === 'INPUT' || el.tagName === 'FORM') return;
  switch (act) {
    case 'refresh': e.preventDefault(); sync(true); checkUpdate(); break;
    case 'toggleSel': {
      const f = findItem(view.lists[id], el.dataset.i); if (f) commit({ t: 'editItem', l: id, i: f.item.id, patch: { sel: !isSel(f.item) } });
      break;
    }
    case 'selAll': commit({ t: 'selectAll', l: id, val: el.dataset.val === '1' }); break;
    case 'openList': { introView = null; const st = runState(el.dataset.l); if (!st.doneCount) { delete runs[el.dataset.l]; saveRuns(); } break; } // gemeinsame Häkchen nie automatisch löschen
    case 'runDone': {
      const run = runs[id] || (runs[id] = { done: [], started: true });
      const st = runState(id), ci = st.seq.indexOf(el.dataset.i);
      commit({ t: 'mark', l: id, i: el.dataset.i, val: true });
      { const f = findItem(view.lists[id], el.dataset.i); if (f && f.item.due && !f.item.dueDone) commit({ t: 'editItem', l: id, i: f.item.id, patch: { dueDone: true } }); }
      const st2 = runState(id); run.cursor = st2.rest.length ? st2.nextOpen(ci, false) : null; saveRuns();
      if (navigator.vibrate) navigator.vibrate(15);
      if (!st2.rest.length) commit({ t: 'lastDone', l: id, date: new Date().toISOString() }); else render();
      break;
    }
    case 'packView': packView = el.dataset.v; lsSet('packansicht', packView); secPick = null; introView = null; render(); break;
    case 'packHide': packHide = !packHide; lsSet('packweg', packHide); render(); break;
    case 'packFold': {
      const xs = packShut[id] || [], s = el.dataset.s; packShut[id] = xs.includes(s) ? xs.filter(x => x !== s) : [...xs, s];
      if (!packShut[id].length) delete packShut[id]; lsSet('packzu', packShut); render(); break;
    }
    case 'packToggle': {
      const f = findItem(view.lists[id], el.dataset.i); if (!f) break;
      const on = !(view.lists[id].marks || {})[f.item.id];
      if (packHide) { if (Date.now() - packTap < 350) break; packTap = Date.now(); } // Doppeltipp: der nachgerückte Punkt soll nicht mit abgehakt werden
      commit({ t: 'mark', l: id, i: f.item.id, val: on });
      if (on && f.item.due && !f.item.dueDone) commit({ t: 'editItem', l: id, i: f.item.id, patch: { dueDone: true } }); // wie „Eingepackt“ in der Walze
      if (navigator.vibrate) navigator.vibrate(15);
      if (on && !runState(id).rest.length) commit({ t: 'lastDone', l: id, date: new Date().toISOString() });
      break;
    }
    case 'packNote': { const f = findItem(view.lists[id], el.dataset.i); if (f) noteSheet(f.item.text, f.item.note); break; }
    case 'wheelJump': {
      const run = runs[id] || (runs[id] = { done: [], started: true });
      const x = el.dataset.i;
      if ((view.lists[id].marks || {})[x]) { commit({ t: 'mark', l: id, i: x, val: false }); toast('Wieder offen'); }
      run.cursor = x; saveRuns(); render(); break;
    }
    case 'runLater': {
      const run = runs[id] || (runs[id] = { done: [], started: true });
      const st = runState(id); run.cursor = st.nextOpen(st.seq.indexOf(el.dataset.i), false); saveRuns(); render(); break;
    }
    case 'secPick': secPick = id; render(); break;
    case 'introOpen': introView = id; render(); break;
    case 'introClose': introView = null; render(); break;
    case 'secPickClose': secPick = null; render(); break;
    case 'jumpSec': {
      const run = runs[id] || (runs[id] = { done: [] }); run.started = true;
      const st = runState(id), target = el.dataset.sec;
      const inSec = st.seq.filter(x => (st.byId[x].sec || '') === target);
      run.cursor = inSec.find(x => !st.done.has(x)) || inSec[0];
      if (!inSec.some(x => !st.done.has(x))) toast(`„${target}“ ist schon erledigt`);
      secPick = null; introView = null; saveRuns(); render(); break;
    }
    case 'runStart': runs[id] = { done: [], started: true }; saveRuns(); render(); break;
    case 'runBack': {
      // zum vorherigen noch offenen Punkt (Erledigtes bleibt erledigt)
      const run = runs[id]; const st = runState(id); if (!run || !st.cur) break;
      const ci = st.seq.indexOf(st.cur), n = st.seq.length;
      for (let k = 1; k < n; k++) { const x = st.seq[(ci - k + n) % n]; if (!st.done.has(x)) { run.cursor = x; break; } }
      saveRuns(); render(); break;
    }
    case 'restart': {
      // ohne Systemdialog: erster Tipp fragt nach, zweiter setzt zurück
      if (runState(id).rest.length && el.dataset.sure !== '1') {
        el.dataset.sure = '1'; el.textContent = 'Alles wieder offen?'; el.classList.add('warn');
        setTimeout(() => { if (el.isConnected) { el.dataset.sure = ''; el.textContent = 'Neue Packrunde'; el.classList.remove('warn'); } }, 4000);
        break;
      }
      resetRun(id); secPick = null; introView = null; render(); toast('Neue Packrunde – alle Punkte offen'); break;
    }
    case 'finish': delete runs[id]; saveRuns(); break; // nur die eigene Position; die gemeinsamen Häkchen löscht nur „Neue Packrunde“
    case 'itemMenu': itemMenu = itemMenu === el.dataset.i ? null : el.dataset.i; itemPick = null; render(); break;
    case 'dupItem': {
      const f = findItem(view.lists[id], el.dataset.i); if (!f) break;
      const nid = 'i-' + uid(); itemMenu = null;
      commit({ t: 'dupItem', l: id, i: f.item.id, id: nid, text: f.item.text + ' (Kopie)' });
      const t = document.querySelector(`textarea[data-act="itemText"][data-i="${nid}"]`); if (t) { t.focus(); t.select(); }
      break;
    }
    case 'copyItem': {
      const f = findItem(view.lists[id], el.dataset.i); if (!f) break;
      commit({ t: 'copyItem', l: id, i: f.item.id, to: el.dataset.to, id: 'i-' + uid() });
      toast(`„${f.item.text}“ kopiert nach „${meta(el.dataset.to).name}“`); break;
    }
    case 'pickItemIcon': itemMenu = null; itemPick = itemPick === el.dataset.i ? null : el.dataset.i; iconQ = ''; render(); break;
    case 'setItemIcon': { const f = findItem(view.lists[id], el.dataset.i); itemPick = null; if (f) commit({ t: 'editItem', l: id, i: f.item.id, patch: { icon: el.dataset.icon } }); else render(); break; }
    case 'pickIcon': iconPick = iconPick === el.dataset.l ? null : el.dataset.l; render(); break;
    case 'setIcon': commit({ t: 'setIcon', l: el.dataset.l, icon: el.dataset.icon }); break;
    case 'setColor': commit({ t: 'setColor', l: el.dataset.l, color: el.dataset.color }); break;
    case 'dupList': {
      const L = view.lists[el.dataset.l], nid = 'l-' + uid();
      commit({ t: 'dupList', l: el.dataset.l, id: nid, name: L.name + ' (Kopie)', color: meta(el.dataset.l).color });
      toast(`„${L.name} (Kopie)“ angelegt`);
      const t = document.querySelector(`textarea[data-l="${nid}"]`); if (t) { t.focus(); t.select(); }
      break;
    }
    case 'delList': {
      const L = view.lists[el.dataset.l], n = allItems(L).length;
      if (confirm(`„${L.name}“${n ? ` mit ${n} Punkt${n === 1 ? '' : 'en'}` : ''} löschen? Das lässt sich nicht rückgängig machen.`)) { resetRun(el.dataset.l); commit({ t: 'delList', l: el.dataset.l }); }
      break;
    }
    case 'addWithTpl': if (addPick) addListFrom(addPick.g, addPick.name, el.dataset.tpl); break;
    case 'addPickCancel': addPick = null; render(); break;
    case 'dupTpl': {
      const L = view.lists[el.dataset.l], nid = 't-' + uid();
      commit({ t: 'addTpl', id: nid, from: el.dataset.l, name: L.name + ' (Kopie)' });
      toast(`„${L.name} (Kopie)“ angelegt – Namen antippen zum Ändern`);
      const t = document.querySelector(`textarea[data-l="${nid}"]`); if (t) { t.focus(); t.select(); }
      break;
    }
    case 'delTpl': {
      const L = view.lists[el.dataset.l], n = allItems(L).length;
      if (confirm(`Vorlage „${L.name}“${n ? ` mit ${n} Punkt${n === 1 ? '' : 'en'}` : ''} löschen? Bestehende Packlisten bleiben, wie sie sind. Das lässt sich nicht rückgängig machen.`)) commit({ t: 'delTpl', l: el.dataset.l });
      break;
    }
    case 'addGroup': {
      const gid = 'g-' + uid(); commit({ t: 'addGroup', g: { id: gid, name: '' } });
      const inp = document.querySelector(`.sectitle[data-g="${gid}"]`); if (inp) inp.focus(); break;
    }
    case 'delGroup': {
      const g = view.groups.find(x => x.id === el.dataset.g);
      if (confirm(g.lists.length ? `Gruppe „${g.name}“ löschen? Ihre ${g.lists.length} Einträge wandern in die Gruppe darüber.` : `Gruppe „${g.name}“ löschen?`)) commit({ t: 'delGroup', g: g.id });
      break;
    }
    case 'groupUp': commit({ t: 'moveGroup', g: el.dataset.g, dir: -1 }); break;
    case 'groupDown': commit({ t: 'moveGroup', g: el.dataset.g, dir: 1 }); break;
    case 'moveMode': moveSel = new Set(); itemMenu = null; itemPick = null; render(); break;
    case 'moveCancel': moveSel = null; render(); break;
    case 'moveToggle': { const x = el.dataset.i; if (moveSel.has(x)) moveSel.delete(x); else moveSel.add(x); render(); break; }
    case 'moveTo': {
      const L = view.lists[id], target = L.sections.find(x => x.id === el.dataset.s); if (!target || !moveSel || !moveSel.size) break;
      const order = allItems(L).map(it => it.id).filter(x => moveSel.has(x)); // Reihenfolge beibehalten
      order.forEach(x => commit({ t: 'moveItem', l: id, i: x, s: target.id }));
      toast(`${order.length} Punkt${order.length === 1 ? '' : 'e'} nach „${target.title || 'Ohne Namen'}“ verschoben`);
      moveSel = null; render(); break;
    }
    case 'moveOne': {
      const L = view.lists[id], target = L.sections.find(x => x.id === el.dataset.s), f = findItem(L, el.dataset.i); if (!target || !f) break;
      itemMenu = null; commit({ t: 'moveItem', l: id, i: f.item.id, s: target.id });
      toast(`„${f.item.text}“ nach „${target.title || 'Ohne Namen'}“ verschoben`); break;
    }
    case 'noteToggle': { // ganze Erklärung in einem eigenen Fenster (Text markier- und kopierbar)
      const n = el.classList.contains('wnote') ? el : el.parentNode.querySelector('.wnote'); if (!n) break;
      const t = el.closest('.w0') && el.closest('.w0').querySelector('.wtext');
      noteSheet(t ? t.textContent : 'Erklärung', n.textContent); break;
    }
    case 'photoShow': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}; const P = (T.photos || []).map(f => f.path), cur = P[+el.dataset.k || 0], ord = [...P.filter(x => x === T.photo), ...P.filter(x => x !== T.photo)]; showPhotos(ord, Math.max(0, ord.indexOf(cur))); break; }
    case 'photoStar': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, f = (T.photos || [])[+el.dataset.k]; if (!f) break;
      if (T.photo && T.photo !== f.path && !(T.photos || []).some(x => x.path === T.photo)) dbxApi('files/delete_v2', { path: T.photo }).catch(() => {});
      commit({ t: 'setStation', l: id, s: T.id, patch: { photo: T.photo === f.path ? '' : f.path } }); toast(T.photo === f.path ? 'Titelbild entfernt' : 'Als Titelbild gesetzt'); break; }
    case 'photoRm': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, k = +el.dataset.k, f = (T.photos || [])[k]; if (!f) break;
      if (photoDelK !== el.dataset.st + ':' + k) { photoDelK = el.dataset.st + ':' + k; render(); break; }
      photoDelK = null; [f.path, f.thumb].forEach(p => p && dbxApi('files/delete_v2', { path: p }).catch(() => {}));
      commit({ t: 'setStation', l: id, s: T.id, patch: { photos: T.photos.filter((_, n) => n !== k), ...(T.photo === f.path ? { photo: '' } : {}) } }); toast('Foto gelöscht'); break; }
    case 'photoDedupe': dedupePhotos(id, el.dataset.st); break;
    case 'reuseOpen': reuseOpen(id, el.dataset.st); break;
    case 'photoPaste': pastePhoto(id, el.dataset.st); break;
    case 'evCal': if (stationsOf(id)[0] && stationsOf(id)[0].from) calOpen(evIcs(id), meta(id).name); else toast('Bitte zuerst das Datum eintragen'); break;
    case 'stCal': { const S = stationsOf(id), T = S.find(y => y.id === el.dataset.st); if (T && T.from) calOpen(stIcs(id, T.id), S.length > 1 ? (T.name || meta(id).name) : meta(id).name); else toast('Bitte zuerst das Datum eintragen'); break; }
    case 'calAdd': case 'calShare': { const r = route(), f = findItem(view.lists[r.id], el.dataset.i); if (f) calAdd(f.item, meta(r.id).name, act === 'calShare'); break; }
    case 'tripEdit': { const k = id + ':' + el.dataset.st; tripEdit = tripEdit === k ? null : k; docDel = null; stDel = null; render(); break; }
    case 'addStation': {
      const nid = 'st' + uid().slice(0, 6), S = stationsOf(id), last = S[S.length - 1] || {};
      commit({ t: 'addStation', l: id, s: { id: nid, name: 'Neue Station', from: last.to || '' } });
      pendingEdit = id + ':' + nid; location.hash = `#/reise/${id}/${nid}`; toast('Station angelegt – jetzt Name, Zeitraum und Unterkunft eintragen'); break;
    }
    case 'mainStation': commit({ t: 'mainStation', l: id, s: el.dataset.st }); toast('Hauptstation gesetzt – ihr Bild erscheint auf der Startseite'); break;
    case 'delStation': stDel = el.dataset.st; render(); break;
    case 'delStationYes': {
      const x = stationsOf(id).find(y => y.id === el.dataset.st); stDel = null; tripEdit = null;
      if (x) { [...(x.docs || []), ...(x.tickets || [])].forEach(d => dbxApi('files/delete_v2', { path: d.path }).catch(() => {})); if (x.photo) dbxApi('files/delete_v2', { path: x.photo }).catch(() => {}); commit({ t: 'delStation', l: id, s: x.id }); toast(`„${x.name || 'Station'}“ gelöscht`); }
      location.hash = `#/reise/${id}`; break;
    }
    case 'notesFill': {
      const L = view.lists[id], sid = el.dataset.st, notes = (L.trip || {}).notes || '';
      if (!notes.trim()) { toast('Die Notizen sind noch leer'); break; }
      fillFromText(id, sid, notes, 'Notizen').then(n => { if (!n) toast('Nichts Neues gefunden – ausgefüllte Felder bleiben unverändert'); });
      break;
    }
    case 'geoRetry': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}; if (T.place) { toast('Suche den Ort …'); geocode(id, T.id, T.place); } break; }
    case 'photoDel': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}; if (T.photo) { if (!(T.photos || []).some(f => f.path === T.photo)) dbxApi('files/delete_v2', { path: T.photo }).catch(() => {}); commit({ t: 'setStation', l: id, s: T.id, patch: { photo: '' } }); } break; }
    case 'docOpen': { const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, d = (T[el.dataset.f || 'docs'] || [])[+el.dataset.k]; if (d) openTripDoc(id, d.path); break; }
    case 'docDel': docDel = (el.dataset.f || 'docs') + ':' + el.dataset.k; render(); break;
    case 'cEdit': cEdit = { id, sid: el.dataset.st, k: +el.dataset.k }; render(); { const f = document.querySelector('.cform input'); if (f) f.focus(); } break;
    case 'cCancel': cEdit = null; render(); break;
    case 'legEdit': legEdit = { id, k: el.dataset.leg }; render(); break;
    case 'legCancel': legEdit = null; render(); break;
    case 'travel': { commit({ t: 'setStation', l: id, s: el.dataset.st, patch: { travel: el.dataset.tv } }); break; }
    case 'legMode': { const box = el.closest('.cform'); box.querySelector('[data-lf="mode"]').value = el.dataset.mode; box.querySelectorAll('[data-act="legMode"]').forEach(b => b.classList.toggle('task', b === el)); break; }
    case 'legSave': {
      const box = el.closest('.cform'), x = {}; box.querySelectorAll('[data-lf]').forEach(i => { const v = i.value.trim(); if (v) x[i.dataset.lf] = v; });
      if (!x.date && !x.dep && !x.arr) { toast('Bitte mindestens Datum oder Ort eintragen'); break; }
      const legs = legsOf(id), old = legs.find(y => y.id === el.dataset.leg);
      const nx = { ...x, id: old ? old.id : 'f-' + uid() }; if (old && old.files) nx.files = old.files; nx.st = old ? legStation(id, old) : el.dataset.st;
      legEdit = null; commit({ t: 'setLeg', l: id, id: nx.id, leg: nx }); toast('Fahrt gespeichert'); break;
    }
    case 'legDel': {
      if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Wirklich löschen?'; break; }
      legEdit = null; commit({ t: 'setLeg', l: id, id: el.dataset.leg, del: true }); toast('Fahrt gelöscht'); break;
    }
    case 'legFileOpen': { const x = legsOf(id).find(y => y.id === el.dataset.leg), d = x && (x.files || [])[+el.dataset.k]; if (d) openTripDoc(id, d.path); break; }
    case 'legFileDel': { // nur aus der Fahrt nehmen; die Datei bleibt in der Dropbox (kann an einer anderen Fahrt hängen)
      const y = legsOf(id).find(z => z.id === el.dataset.leg); if (!y) break; const files = (y.files || []).filter((_, n) => n !== +el.dataset.k);
      commit({ t: 'setLeg', l: id, id: y.id, patch: { files: files.length ? files : '' } }); break;
    }
    case 'cSave': {
      const box = el.closest('.cform'), c = {}; box.querySelectorAll('[data-cf]').forEach(i => { const v = i.value.trim(); if (v) c[i.dataset.cf] = v; });
      if (!c.name && !c.phone && !c.email) { toast('Bitte mindestens Name, Telefon oder E-Mail eintragen'); break; }
      const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, cs = [...(T.contacts || [])], k = +el.dataset.k;
      if (k >= 0) cs[k] = c; else cs.push(c);
      cEdit = null; commit({ t: 'setStation', l: id, s: el.dataset.st, patch: { contacts: cs } }); toast(`„${c.name || 'Kontakt'}“ gespeichert`); break;
    }
    case 'cDel': {
      if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Wirklich löschen?'; break; }
      const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, cs = [...(T.contacts || [])], k = +el.dataset.k, c = cs[k];
      cs.splice(k, 1); cEdit = null; commit({ t: 'setStation', l: id, s: el.dataset.st, patch: { contacts: cs.length ? cs : '' } }); toast(`„${(c || {}).name || 'Kontakt'}“ gelöscht`); break;
    }
    case 'docFill': {
      const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, d = (T.docs || [])[+el.dataset.k]; if (!d) break;
      toast('Lese das PDF …');
      dbxGetFile(d.path).then(b => fillFromPdf(id, T.id, new File([b], d.name, { type: 'application/pdf' })))
        .then(n => { if (n === 0) toast('Nichts Neues gefunden – ausgefüllte Felder bleiben unverändert'); else if (n < 0) toast('In diesem PDF ist kein lesbarer Text'); })
        .catch(() => toast('PDF nicht erreichbar – besteht eine Verbindung?'));
      break;
    }
    case 'fileRen': docRen = el.dataset.path; docDel = null; render(); setTimeout(() => { const i = document.querySelector('[data-renin]'); if (i) { i.focus(); i.select(); } }, 50); break;
    case 'fileRenNo': docRen = null; render(); break;
    case 'linkEdit': linkEdit = el.dataset.st + ':' + el.dataset.k; render(); setTimeout(() => { const i = document.querySelector('[data-lk="t"]'); if (i && !i.value) i.focus(); }, 50); break;
    case 'cardOpen': { openCards.add(el.dataset.k); render(); const k = el.dataset.k.split(':').pop();
      if (k === 'notes') setTimeout(() => { const t = document.querySelector('textarea.tnotesview'); if (t) t.focus(); }, 50); break; }
    case 'linkCancel': linkEdit = null; render(); break;
    case 'eqToggle': { const k = id + ':' + el.dataset.st; if (eqOpenMap[k]) delete eqOpenMap[k]; else eqOpenMap[k] = 1; lsSet('eqopen', eqOpenMap); render(); break; }
    case 'eqEdit': { const k = id + ':' + el.dataset.st; if (eqEdit === k) { eqEdit = null; eqOpenMap[k] = 1; lsSet('eqopen', eqOpenMap); } else eqEdit = k; render(); break; }
    case 'eqOrder': eqOrderSheet(id, el.dataset.st); break;
    case 'eqImport': eqImportSheet(id, el.dataset.st); break;
    case 'eqItem': eqItemSheet(id, el.dataset.st, el.dataset.i); break;
    case 'eqUnhide': eqCommit(id, el.dataset.st, { do: 'unhide' }); toast('Beim nächsten Aktualisieren werden sie wieder angeboten'); break;
    case 'eqReview': { const o = (stOf(id, el.dataset.st).equip || {}).order || {}, f = eqFound.get(o.id); if (f && f.pkg) eqReview(id, el.dataset.st, f.pkg); break; }
    case 'eqAck': { const o = (stOf(id, el.dataset.st).equip || {}).order || {}, f = eqFound.get(o.id); if (f && f.pkg) eqCommit(id, el.dataset.st, { do: 'close', id: o.id, end: 'nicht_moeglich', note: f.pkg.note, res: f.pkg.id }); break; }
    case 'eqCheck': eqPoll(true); break;
    case 'eqCancel': { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Wirklich zurückziehen?'; break; }
      const o = (stOf(id, el.dataset.st).equip || {}).order; if (!o) break; eqCommit(id, el.dataset.st, { do: 'cancel', id: o.id }); toast('Auftrag zurückgezogen');
      if (o.sent) dbxApi('files/delete_v2', { path: `${Ausstattung.DIR}/auftrag-${o.id}.json` }).catch(() => {}); break; }
    case 'eqNudge': { const eq = stOf(id, el.dataset.st).equip; try { navigator.clipboard.writeText(Ausstattung.prompt(eq)).then(() => toast('Auftrag kopiert – in ChatGPT einfügen und senden')).catch(() => toast('Kopieren nicht möglich')); } catch (err) {} break; }
    case 'linkSave': case 'linkDel': {
      const T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, links = [...(T.links || [])], k = el.dataset.k;
      if (act === 'linkDel') { if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Wirklich löschen?'; break; } links.splice(+k, 1); }
      else { const box = el.closest('.cform'), t = box.querySelector('[data-lk="t"]').value.trim(), u = box.querySelector('[data-lk="u"]').value.trim();
        if (!u) { toast('Bitte die Adresse eintragen'); break; }
        const x = { t: t || linkShort(u), u }; if (k === 'neu') links.push(x); else links[+k] = x; }
      linkEdit = null; commit({ t: 'setStation', l: id, s: T.id, patch: { links: links.length ? links : '' } }); break;
    }
    case 'fileRenSave': renameTripFile(id, el.dataset.path, (el.parentElement.querySelector('[data-renin]') || {}).value || ''); break;
    case 'docDelYes': {
      const fld = el.dataset.f || 'docs', T = stationsOf(id).find(y => y.id === el.dataset.st) || {}, docs = [...(T[fld] || [])], d = docs[+el.dataset.k]; docDel = null;
      if (d) { docs.splice(+el.dataset.k, 1); commit({ t: 'setStation', l: id, s: T.id, patch: { [fld]: docs.length ? docs : '' } }); dbxApi('files/delete_v2', { path: d.path }).catch(() => {}); toast(`„${d.name}“ gelöscht`); }
      break;
    }
    case 'groupEvents': { const g = view.groups.find(x => x.id === el.dataset.g); if (g) { const on = !isEventGroup(g); commit({ t: 'groupEvents', g: g.id, val: on }); toast(on ? `„${g.name}“: Einträge sind Termine (Tickets, Ort, Links – ohne Packliste)` : `„${g.name}“: keine Termin-Gruppe mehr`); } break; }
    case 'groupArchive': { const g = view.groups.find(x => x.id === el.dataset.g); if (g) { const on = !isArchive(g); commit({ t: 'groupArchive', g: g.id, val: on }); toast(on ? `„${g.name}“ ist jetzt das Archiv – erscheint auf der Startseite ausgegraut` : `„${g.name}“ ist kein Archiv mehr`); } break; }
    case 'groupTrip': { const g = view.groups.find(x => x.id === el.dataset.g); if (g) { const on = !isTripGroup(g); commit({ t: 'groupTrip', g: g.id, val: on }); toast(on ? `„${g.name}“: Einträge öffnen jetzt die Reise-Seite` : `„${g.name}“: Einträge öffnen direkt die Liste`); } break; }
    case 'secKind': { const x = view.lists[id].sections.find(y => y.id === el.dataset.s); if (x) { commit({ t: 'secKind', l: id, s: x.id, task: !x.task }); toast(`„${x.title || 'Abschnitt'}“: Knopf heißt jetzt „${x.task ? 'Eingepackt' : 'Erledigt'}“`); } break; }
    case 'dueDone': { const r = route(), f = findItem(view.lists[r.id], el.dataset.i); if (f) commit({ t: 'editItem', l: r.id, i: f.item.id, patch: { dueDone: !f.item.dueDone } }); break; }
    case 'clearDue': { const f = findItem(view.lists[id], el.dataset.i); if (f) commit({ t: 'editItem', l: id, i: f.item.id, patch: { due: '' } }); break; }
    case 'reserveToggle': reserveOpen = !reserveOpen; render(); break;
    case 'clearList': {
      const n = allItems(view.lists[id]).length;
      if (confirm(`Alle ${n} Punkte aus dieser Liste entfernen – auch die ausgewählten? Danach könnt ihr eine Vorlage wählen. Die Vorlagen selbst bleiben unverändert.`)) { resetRun(id); commit({ t: 'clearList', l: id, n: uid() }); toast('Liste geleert – jetzt eine Vorlage wählen'); }
      break;
    }
    case 'switchTpl': {
      const T = view.lists[el.dataset.tpl]; if (!T || (listTpl(id) === el.dataset.tpl && allItems(view.lists[id]).length)) break;
      commit({ t: 'switchTpl', l: id, tpl: el.dataset.tpl, n: uid() }); toast(`Jetzt mit der Vorlage „${T.name}“`); break;
    }
    case 'unselItem': { const f = findItem(view.lists[id], el.dataset.i); if (f) { commit({ t: 'editItem', l: id, i: f.item.id, patch: { sel: false } }); toast(`„${f.item.text}“ herausgenommen – unten wieder hinzufügbar`); } break; }
    case 'selItem': { const f = findItem(view.lists[id], el.dataset.i); if (f) { commit({ t: 'editItem', l: id, i: f.item.id, patch: { sel: true } }); toast(`„${f.item.text}“ hinzugefügt`); } break; }
    case 'addFromTpl': { const tid = listTpl(id), f = tid && findItem(view.lists[tid], el.dataset.i); if (f) { commit({ t: 'copyItem', l: tid, i: f.item.id, to: id, id: 'i-' + uid() }); toast(`„${f.item.text}“ hinzugefügt`); } break; }
    case 'delItem': {
      const f = findItem(view.lists[id], el.dataset.i);
      if (f && (!f.item.text || confirm(`„${f.item.text}“ löschen?`))) commit({ t: 'delItem', l: id, i: f.item.id });
      break;
    }
    case 'cycleResp': {
      const f = findItem(view.lists[id], el.dataset.i); if (!f) break;
      const next = RESP_CYCLE[(RESP_CYCLE.indexOf(f.item.resp || '') + 1) % RESP_CYCLE.length];
      commit({ t: 'editItem', l: id, i: f.item.id, patch: { resp: next } }); break;
    }
    case 'addSection': {
      const sid = 's-' + uid(); commit({ t: 'addSection', l: id, sec: { id: sid, title: '' } });
      const inp = document.querySelector(`.sectitle[data-s="${sid}"]`); if (inp) inp.focus(); break;
    }
    case 'delSection': secDel = secDel === el.dataset.s ? null : el.dataset.s; render(); break;
    case 'delSectionCancel': secDel = null; render(); break;
    case 'delSectionOnly': case 'delSectionAll': {
      const L = view.lists[id]; const s = L.sections.find(x => x.id === el.dataset.s); secDel = null; if (!s) { render(); break; }
      const all = act === 'delSectionAll', n = s.items.length;
      commit({ t: 'delSection', l: id, s: s.id, withItems: all });
      toast(all && n ? `„${s.title || 'Abschnitt'}“ mit ${n} Punkt${n === 1 ? '' : 'en'} gelöscht` : `„${s.title || 'Abschnitt'}“ gelöscht`); break;
    }
    case 'selSec': commit({ t: 'selectSection', l: id, s: el.dataset.s, val: el.dataset.val === '1' }); break;
    case 'login': if (!rememberLogin(!isStandalone())) { e.preventDefault(); toast('Einen Moment – bitte nochmal tippen'); } break;
    case 'logout': if (confirm('Von Dropbox abmelden? Die Listen werden von diesem iPhone entfernt und bleiben in der Dropbox.')) logout(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(view, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `urlaubspackliste-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
    }
    case 'import': $('#importfile').click(); break;
  }
});

function commitText(inp) {
  const r = route(), id = r.id, v = inp.value.trim();
  if (inp.dataset.act === 'itemText') {
    const f = findItem(view.lists[id], inp.dataset.i);
    if (f && v && v !== f.item.text) commit({ t: 'editItem', l: id, i: f.item.id, patch: { text: v } });
    else if (f && !v) inp.value = f.item.text;
  } else if (inp.dataset.act === 'listName') {
    const L = view.lists[inp.dataset.l];
    if (L && v && v !== L.name) commit({ t: 'renameList', l: inp.dataset.l, name: v }); else if (L && !v) inp.value = L.name;
  } else if (inp.dataset.act === 'groupTitle') {
    const g = view.groups.find(x => x.id === inp.dataset.g);
    if (g && v !== g.name) commit({ t: 'renameGroup', g: g.id, name: v });
  } else if (inp.dataset.act === 'itemNote') {
    const f = findItem(view.lists[id], inp.dataset.i); const nv = inp.value.trim();
    if (f && nv !== (f.item.note || '')) commit({ t: 'editItem', l: id, i: f.item.id, patch: { note: nv } });
  } else if (inp.dataset.act === 'secTitle') {
    const s = view.lists[id].sections.find(x => x.id === inp.dataset.s);
    if (s && v !== s.title) commit({ t: 'renameSection', l: id, s: s.id, title: v });
  }
}
document.addEventListener('focusout', e => { if (e.target.matches('[data-act="itemText"],[data-act="itemNote"],[data-act="secTitle"],[data-act="listName"],[data-act="groupTitle"]')) commitText(e.target); });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('[data-renin]')) { e.preventDefault(); const b = e.target.parentElement.querySelector('[data-act="fileRenSave"]'); if (b) b.click(); return; }
  if (e.key === 'Enter' && e.target.matches('[data-act="itemText"],[data-act="secTitle"],[data-act="listName"],[data-act="groupTitle"]')) { e.preventDefault(); e.target.blur(); }
});
function addListFrom(g, name, tpl) {
  const nid = 'l-' + uid(), T = tpl && view.lists[tpl], fromTpl = !!(T && allItems(T).length);
  addPick = null;
  commit({ t: 'addList', g, list: { id: nid, name, icon: fromTpl ? 'suitcase' : 'list' }, tpl: fromTpl ? tpl : '' });
  if (fromTpl) { const a = document.activeElement; if (a && a.blur) a.blur(); location.hash = `#/liste/${nid}/auswahl`; toast(`Aus der Vorlage „${T.name}“ angelegt – jetzt auswählen, was mitkommt`); }
  else { const again = document.querySelector(`form.addrow[data-s="${g}"] input`); if (again) again.focus(); }
}
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, r = route();
  if (f.dataset.act === 'addList') {
    const inp = f.querySelector('input'), name = inp.value.trim(); if (!name) return;
    if (isEventGroup(view.groups.find(x => x.id === f.dataset.s))) { // Termin: keine Packliste, gleich die Termin-Seite zum Ausfüllen öffnen
      const nid = 'l-' + uid(); commit({ t: 'addList', g: f.dataset.s, kind: 'event', list: { id: nid, name, icon: 'admit', color: 'violett' } });
      inp.blur(); pendingEdit = nid + ':s0'; location.hash = `#/reise/${nid}`; toast(`Termin „${name}“ angelegt – jetzt Datum, Ort und Tickets eintragen`); return;
    }
    const usable = tplIds().filter(x => allItems(view.lists[x]).length);
    if (usable.length > 1) { inp.blur(); addPick = { g: f.dataset.s, name }; render(); return; } // mehrere Vorlagen: erst wählen
    addListFrom(f.dataset.s, name, usable[0] || '');
  } else if (f.dataset.act === 'addTpl') {
    const inp = f.querySelector('input'), name = inp.value.trim(); if (!name) return;
    const nid = 't-' + uid(); commit({ t: 'addTpl', id: nid, name });
    inp.blur(); location.hash = `#/liste/${nid}/bearbeiten`; toast(`Vorlage „${name}“ angelegt – jetzt Punkte hinzufügen`);
  } else if (f.dataset.act === 'addItem') {
    const inp = f.querySelector('input'), text = inp.value.trim(); if (!text) return;
    const sid = f.dataset.s;
    commit({ t: 'addItem', l: r.id, s: sid, item: { id: 'i-' + uid(), text, resp: 'B', sel: true } });
    const again = document.querySelector(`form.addrow[data-s="${sid}"] input`); if (again) { again.focus(); }
  } else if (f.dataset.act === 'code') {
    const code = f.querySelector('input').value; if (!code.trim()) return;
    try { await finishLogin(code); toast('Mit Dropbox verbunden'); location.hash = '#/'; render(); await sync(true); }
    catch (err) { toast('Anmeldung fehlgeschlagen: ' + err.message); }
  }
});
document.addEventListener('change', e => { if (e.target.matches('input[type=file]')) setTimeout(pickDone, 0); }, true);
document.addEventListener('change', async e => {
  if (e.target.matches('input[data-photos]')) { const fs = [...(e.target.files || [])]; e.target.value = ''; if (fs.length) addTripPhotos(e.target.dataset.photos, e.target.dataset.st, fs); return; }
  if (e.target.matches('input[data-photo]')) { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) setTripPhoto(e.target.dataset.photo, e.target.dataset.st, f); return; }
  if (e.target.matches('input[data-vcf]')) {
    const f = e.target.files && e.target.files[0], id = e.target.dataset.vcf, sid = e.target.dataset.st; if (!f) return;
    const cs = parseVcf(await f.text()); e.target.value = '';
    if (!cs.length) { toast('In der Datei wurde kein Kontakt gefunden'); return; }
    const T = stationsOf(id).find(y => y.id === sid) || {}, all = [...(T.contacts || []), ...cs];
    commit({ t: 'setStation', l: id, s: sid, patch: { contacts: all } });
    cEdit = cs.length === 1 ? { id, sid, k: all.length - 1 } : null; render(); // einzelnen Kontakt gleich zum Ergänzen öffnen (z. B. „Wofür“)
    toast(cs.length === 1 ? `„${cs[0].name || 'Kontakt'}“ importiert – „Wofür“ ergänzen und speichern` : `${cs.length} Kontakte importiert`);
    return;
  }
  if (e.target.matches('input[data-legfile]')) { const fs = [...(e.target.files || [])]; e.target.value = ''; if (fs.length) addLegFiles(e.target.dataset.legfile, e.target.dataset.leg, fs); return; }
  if (e.target.matches('input[data-docs]')) { const fs = [...(e.target.files || [])]; e.target.value = ''; if (fs.length) addTripDocs(e.target.dataset.docs, e.target.dataset.st, fs, e.target.dataset.f || 'docs'); return; }
  if (e.target.matches('[data-st][data-trip]')) {
    const r = route(); if (!view.lists[r.id]) return;
    const f = e.target.dataset.trip, v0 = e.target.type === 'checkbox' ? (e.target.checked ? '1' : '') : (e.target.value || '').trim().replace(f === 'place' ? /\s*\n+\s*/g : /$^/, ', '), v = f === 'price' ? fmtPrice(v0) : v0, sid = e.target.dataset.st, T = stationsOf(r.id).find(y => y.id === sid) || {};
    if (v === (T[f] || '')) return;
    const patch = { [f]: v }; if (f === 'place') { patch.lat = ''; patch.lon = ''; }
    commit({ t: 'setStation', l: r.id, s: sid, patch });
    if (f === 'place' && v) geocode(r.id, sid, v);
    return;
  }
  if (e.target.matches('[data-trip], [data-tripdate]')) {
    const r = route(); if (!view.lists[r.id]) return;
    const v = (e.target.value || '').trim();
    if (e.target.dataset.tripdate) { if (v !== (view.lists[r.id].date || '')) commit({ t: 'setDate', l: r.id, date: v }); return; }
    const f = e.target.dataset.trip, T = view.lists[r.id].trip || {};
    if (v === (T[f] || '')) return;
    const patch = { [f]: v }; if (f === 'place') { patch.lat = ''; patch.lon = ''; }
    commit({ t: 'setTrip', l: r.id, patch });
    if (f === 'place' && v) geocode(r.id, v);
    return;
  }
  if (e.target.matches('input[data-due]')) {
    const r = route(), f = findItem(view.lists[r.id], e.target.dataset.due), v = e.target.value || '';
    if (f && v !== (f.item.due || '')) commit({ t: 'editItem', l: r.id, i: f.item.id, patch: { due: v } });
    return;
  }
  if (e.target.matches('[data-act="listDate"]')) {
    const L = view.lists[e.target.dataset.l], v = e.target.value || '';
    if (L && v !== (L.date || '')) commit({ t: 'setDate', l: e.target.dataset.l, date: v });
    return;
  }
  if (e.target.id !== 'importfile') return;
  const file = e.target.files[0]; if (!file) return;
  try {
    const data = ensureLists(JSON.parse(await file.text()));
    if (!confirm('Alle Listen durch die Sicherung ersetzen?')) return;
    // Import als Satz von Operationen gegen den aktuellen Stand
    store.base = data; store.pending = []; persist(); view = computeView();
    if (connected()) {
      const remote = await dbxDownload().catch(() => null);
      const up = await dbxUpload(data, remote ? remote.rev : null);
      if (!up.conflict) { store.rev = up.rev; store.lastSync = Date.now(); persist(); }
    }
    toast('Sicherung eingespielt'); render();
  } catch (err) { toast('Datei konnte nicht gelesen werden'); }
});

/* ---------- Ziehen zum Sortieren ---------- */
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]'); if (!h) return;
  e.preventDefault();
  const li = h.closest('li'); const rect = li.getBoundingClientRect();
  const ph = document.createElement('li'); ph.className = 'placeholder'; ph.style.height = rect.height + 'px';
  li.after(ph);
  li.classList.add('dragging'); li.style.position = 'fixed'; li.style.left = rect.left + 'px'; li.style.top = rect.top + 'px'; li.style.width = rect.width + 'px';
  drag = { li, ph, id: h.dataset.drag, dy: e.clientY - rect.top, pid: e.pointerId };
  h.setPointerCapture && h.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  e.preventDefault();
  drag.li.style.top = (e.clientY - drag.dy) + 'px';
  // erst den Abschnitt bestimmen, über dem der Finger ist (auch leere Abschnitte), dann die Stelle darin
  const uls = [...document.querySelectorAll('ul.items')];
  let target = uls[uls.length - 1];
  for (const ul of uls) { const r = ul.closest('section.group').getBoundingClientRect(); if (e.clientY <= r.bottom) { target = ul; break; } }
  const lis = [...target.querySelectorAll(':scope > li:not(.dragging):not(.placeholder)')];
  const before = lis.find(li => { const r = li.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
  if (before) { if (drag.ph.nextElementSibling !== before) before.before(drag.ph); }
  else if (target.lastElementChild !== drag.ph) target.appendChild(drag.ph);
  if (e.clientY < 70) window.scrollBy(0, -8); else if (e.clientY > innerHeight - 70) window.scrollBy(0, 8);
}, { passive: false });
function endDrag() {
  if (!drag) return;
  const { li, ph, id } = drag; drag = null;
  const ul = ph.parentElement; const sid = ul.dataset.s;
  let nxt = ph.nextElementSibling; while (nxt && (nxt === li || nxt.classList.contains('placeholder'))) nxt = nxt.nextElementSibling;
  const before = nxt ? nxt.dataset.i : null;
  li.remove(); ph.remove();
  if (route().v === 'lists') commit({ t: 'moveList', l: id, g: sid, before });
  else commit({ t: 'moveItem', l: route().id, i: id, s: sid, before });
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

/* ---------- Start ---------- */
/* Neue Version der Seite erkennen und laden (iPhone hält sonst die alte im Speicher) */
const APP_VERSION = 125;
async function checkUpdate() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const j = await r.json();
    if (j.v > APP_VERSION && !picking() && !document.querySelector('input:focus,textarea:focus')) location.replace(location.pathname + '?u=' + j.v + location.hash);
  } catch (e) {}
}
async function boot() {
  // Rückkehr von Dropbox (Anmeldung mit Weiterleitung)
  const q = new URLSearchParams(location.search);
  if (q.get('code')) {
    history.replaceState(null, '', location.pathname + '#/');
    try { await finishLogin(q.get('code')); toast('Mit Dropbox verbunden'); } catch (err) { toast('Anmeldung fehlgeschlagen: ' + err.message); }
  } else if (q.get('error')) {
    history.replaceState(null, '', location.pathname + '#/einstellungen'); toast('Anmeldung abgebrochen');
  }
  if (!connected()) store.status = 'off';
  persist(); view = computeView();
  render();
  sync(); checkUpdate();
}
let pendingEdit = null;
window.addEventListener('hashchange', () => { tripEdit = pendingEdit; pendingEdit = null; eqEdit = null; document.querySelectorAll('.eqsheet').forEach(x => x.remove()); cEdit = null; legEdit = null; moveSel = null; render(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { sync(); checkUpdate(); } });
window.addEventListener('online', () => sync());
setInterval(() => {
  // alle 20 Sekunden, nur im Vordergrund und nicht während getippt wird
  if (document.visibilityState === 'visible' && connected() && !document.querySelector('input:focus,textarea:focus')) sync();
}, 20000);
boot();

/* Walze: hoch- und runterwischen blättert wie Zurück/Weiter, ohne etwas abzuhaken.
   Die Walze folgt dem Finger, rastet Punkt für Punkt ein und läuft nach schnellem Wischen etwas nach. */
const W_STEP = 58;
let wDrag = null, wSwallow = false, wCoast = null;
const wStep = dir => {
  const id = route().id, st = id && view.lists[id] ? runState(id) : null; if (!st || !st.cur) return false;
  const ci = st.seq.indexOf(st.cur), ahead = dir > 0 ? st.seq.slice(ci + 1) : st.seq.slice(0, ci);
  if (!ahead.some(x => !st.done.has(x))) return false; // beim Wischen nicht über das Listenende hinaus
  const b = document.querySelector(`[data-act="${dir > 0 ? 'runLater' : 'runBack'}"]`); if (!b || b.disabled) return false; b.click(); return true; };
const wEl = () => document.querySelector('.wheelwrap .wheel');
const wSet = (off, anim) => { const el = wEl(); if (!el) return; el.style.animation = 'none'; el.style.transition = anim ? 'transform .22s cubic-bezier(.2,.8,.3,1)' : 'none'; el.style.transform = off ? `translateY(${off}px)` : ''; };
function wMove(e) {
  const d = wDrag; if (!d) return;
  const y = e.touches[0].clientY, t = e.timeStamp;
  d.vy = (y - d.ly) / Math.max(1, t - d.lt); d.ly = y; d.lt = t;
  const dy = y - d.y; if (Math.abs(dy) > 6) d.moved = true;
  if (!d.moved) return;
  e.preventDefault();
  let off = dy - d.used;
  while (off <= -W_STEP / 2 && wStep(1)) { d.used -= W_STEP; off += W_STEP; }
  while (off >= W_STEP / 2 && wStep(-1)) { d.used += W_STEP; off -= W_STEP; }
  wSet(Math.max(-W_STEP, Math.min(W_STEP, off)) * 0.9, false);
}
function wEnd() {
  const d = wDrag; if (!d) return; wDrag = null;
  d.t.removeEventListener('touchmove', wMove); d.t.removeEventListener('touchend', wEnd); d.t.removeEventListener('touchcancel', wEnd);
  if (!d.moved) return;
  wSwallow = true; setTimeout(() => { wSwallow = false; }, 450);
  wSet(0, true);
  const v = d.vy; // Pixel pro Millisekunde, negativ = nach oben
  let extra = Math.abs(v) > 0.45 ? Math.min(12, Math.round((Math.abs(v) - 0.3) * 6)) : 0;
  if (!extra) return;
  const dir = v < 0 ? 1 : -1; let gap = 55;
  const tick = () => { if (!extra-- || !wStep(dir)) { wCoast = null; return; } gap *= 1.18; wCoast = setTimeout(tick, gap); };
  wCoast = setTimeout(tick, 40);
}
document.addEventListener('touchstart', e => {
  const w = e.target.closest && e.target.closest('.wheelwrap'); if (!w || e.touches.length !== 1) return;
  if (e.target.closest('.wnote.open')) return; // aufgeklappte Erklärung scrollt selbst
  if (wCoast) { clearTimeout(wCoast); wCoast = null; }
  const t = e.target, y = e.touches[0].clientY;
  wDrag = { t, y, ly: y, lt: e.timeStamp, vy: 0, used: 0, moved: false };
  t.addEventListener('touchmove', wMove, { passive: false }); // am Ziel selbst: es kann beim Neuzeichnen aus der Seite fallen
  t.addEventListener('touchend', wEnd); t.addEventListener('touchcancel', wEnd);
}, { passive: true });
document.addEventListener('click', e => { if (wSwallow && e.target.closest && e.target.closest('.wheelwrap')) { e.stopPropagation(); e.preventDefault(); } }, true);
