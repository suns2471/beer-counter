import { add, back, clean, date, first, key, total } from './logic.js';

const $ = (i) => document.getElementById(i);
const STORE = 'beer-counter:counts'; // other apps share this web address, so keep the prefix
const fmt = (k, o) => date(k).toLocaleDateString('en-US', o);
const short = (k) => fmt(k, { weekday: 'short', month: 'short', day: 'numeric' });
const num = (n) => n.toLocaleString('en-US');
const beers = (n) => `${num(n)} ${n === 1 ? 'beer' : 'beers'}`;

let counts = {}, message = '';
let today = key(new Date()), sel = null; // sel = null means today, so it rolls over at midnight
let last = null, view = null, pick = null;

function load() {
  try { counts = clean(JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { message = "Couldn't read your saved count."; }
}
// Read first: another open copy of the app may have saved since.
function change(k, by) {
  load();
  store(add(counts, k, by));
}
function store(next) {
  try { localStorage.setItem(STORE, JSON.stringify(next)); counts = next; message = ''; } catch { message = 'Not saved. This browser is blocking storage.'; }
  draw();
}

const logDay = () => sel || today;

function menu() {
  $('day').replaceChildren(...Array.from({ length: 15 }, (_, i) => {
    const k = back(today, i), md = fmt(k, { month: 'short', day: 'numeric' });
    return new Option(i === 0 ? `Today, ${md}` : i === 1 ? `Yesterday, ${md}` : short(k), k);
  }));
  if (sel && ![...$('day').options].some((o) => o.value === sel)) sel = null;
  $('day').value = logDay();
}

function draw() {
  const n = total(counts), k = logDay(), start = first(counts);
  $('total').textContent = num(n);
  $('total').style.setProperty('--n', num(n).length);
  $('since').textContent = start ? `${n === 1 ? 'beer' : 'beers'} since ${fmt(start, { month: 'short', day: 'numeric', year: 'numeric' })}` : 'beers so far';
  $('count').textContent = `${num(counts[k] || 0)} ${sel ? `on ${short(sel)}` : 'today'}`;
  $('day').classList.toggle('past', !!sel);
  $('msg').textContent = message;
  $('undo').hidden = !!message || !last || !counts[last];
  if ($('cal').open) calendar();
}

function calendar() {
  const [y, m] = view, start = new Date(y, m, 1), len = new Date(y, m + 1, 0).getDate(), now = date(today);
  $('month').textContent = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  $('next').disabled = y === now.getFullYear() && m === now.getMonth();
  let sum = 0, html = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<span>${d}</span>`).join('') + '<i></i>'.repeat(start.getDay());
  for (let d = 1; d <= len; d++) {
    const k = key(new Date(y, m, d)), n = counts[k] || 0;
    sum += n;
    html += `<button data-k="${k}" class="${n ? 'has' : ''} ${k === pick ? 'on' : ''}" ${k > today ? 'disabled' : ''} aria-pressed="${k === pick}" aria-label="${short(k)}, ${beers(n)}">${d}${n ? `<b>${n}</b>` : ''}</button>`;
  }
  const focused = document.activeElement?.dataset?.k;
  $('grid').innerHTML = html;
  if (focused) $('grid').querySelector(`[data-k="${focused}"]`)?.focus();
  $('sum').textContent = `${beers(sum)} this month`;
  $('picked').textContent = short(pick);
  $('n').textContent = counts[pick] || 0;
  $('less').disabled = !counts[pick];
}

function fizz() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('i'), s = 6 + Math.random() * 16;
    b.className = 'bub';
    b.style.cssText = `width:${s}px;height:${s}px;left:${5 + Math.random() * 90}%`;
    $('glass').append(b);
    b.animate([{ transform: 'none', opacity: .9 }, { transform: `translateY(-${$('glass').clientHeight}px)`, opacity: .5 }], { duration: 900 + Math.random() * 900, easing: 'ease-in' }).onfinish = () => b.remove();
  }
}

$('add').onclick = () => { tick(); last = logDay(); change(last, 1); fizz(); };
$('undo').onclick = () => { const k = last; last = null; change(k, -1); };
$('day').onchange = (e) => { sel = e.target.value === today ? null : e.target.value; last = null; draw(); };

$('open').onclick = () => {
  pick = logDay();
  const d = date(pick);
  view = [d.getFullYear(), d.getMonth()];
  $('note').textContent = '';
  $('cal').showModal();
  calendar();
};
$('close').onclick = () => $('cal').close();
$('cal').onclick = (e) => { if (e.target === $('cal')) $('cal').close(); };
const move = (by) => { const d = new Date(view[0], view[1] + by, 1); view = [d.getFullYear(), d.getMonth()]; calendar(); };
$('prev').onclick = () => move(-1);
$('next').onclick = () => move(1);
$('grid').onclick = (e) => { const b = e.target.closest('button'); if (b) { pick = b.dataset.k; calendar(); } };
$('less').onclick = () => { last = null; change(pick, -1); };
$('more').onclick = () => { last = null; change(pick, 1); };

$('backup').onclick = async () => {
  const file = new File([JSON.stringify({ app: 'beer-counter', counts }, null, 1)], `beer-counter-${today}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); $('note').textContent = 'Backup shared.'; return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
// Restoring never lowers a day: each day keeps the higher of the two counts.
$('restore').onclick = () => $('file').click();
$('file').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let got = {};
  try { got = clean(JSON.parse(await f.text()).counts); } catch { /* handled below */ }
  if (!total(got)) { $('note').textContent = 'No beers found in that file.'; return; }
  load();
  const next = { ...counts };
  for (const [k, n] of Object.entries(got)) next[k] = Math.max(n, next[k] || 0);
  last = null;
  store(next);
  $('note').textContent = message || `Restored. Total is now ${num(total(counts))}.`;
};

// Keep the date honest: roll over at midnight, and go back to today after time away.
function tick() { const t = key(new Date()); if (t !== today) { today = t; menu(); draw(); } }
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (sel && Date.now() - hiddenAt > 30 * 60000) sel = null;
  today = key(new Date());
  load(); menu(); draw();
});
addEventListener('storage', () => { load(); draw(); });
setInterval(tick, 15000);

load(); menu(); draw();
navigator.storage?.persist?.();

// Offline copy and updates. Skipped in development.
if (window.BEER_BUILD && 'serviceWorker' in navigator) {
  const hadOne = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOne && !$('cal').open) location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { /* offline */ }); });
  }).catch(() => { /* works online without it */ });
}
