// Shared helpers for the pass-the-phone party games.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const on = (sel, fn) => document.querySelectorAll(sel).forEach(e => e.onclick = () => fn(e));
const HEAD = '<a class="back" href="/#christmas">All games</a>';
const TIP = '<a class="tip" href="https://ko-fi.com/andrewfraserprogrammer" target="_blank" rel="noopener">Enjoying this? Leave a tip</a>';

function view(html, after) { $('app').innerHTML = html; $('app').scrollTop = 0; if (after) after(); }

// What has been shown is remembered on this phone, so a new game carries on through the list.
function deck(list) {
  const ids = list.map(x => JSON.stringify(x));
  let h = 0; for (const c of ids.join()) h = (h * 31 + c.charCodeAt(0)) | 0;
  const key = 'seen-' + h;
  let seen = new Set(load(key, [])), q = [], last;
  return () => {
    if (!q.length) q = shuffle(list.filter((_, i) => !seen.has(ids[i])));
    if (!q.length) { seen = new Set(); q = shuffle(list.length > 1 ? list.filter(x => x !== last) : list); }
    last = q.pop(); seen.add(JSON.stringify(last)); keep(key, [...seen]);
    return last;
  };
}

// Lets a card game step back through what has been shown, and forward again.
function trail(make, draw) {
  const seen = []; let at = -1;
  const show = () => draw(seen[at], at);
  return {
    next() { if (at === seen.length - 1) { const c = make(); if (c === undefined) return false; seen.push(c); } at++; show(); return true; },
    back() { if (at > 0) { at--; show(); } }
  };
}
const NAV = '<div class="row"><button id="prev">Back</button><button class="big" id="go">Next</button></div>';
function navWire(t, at, next) { $('prev').disabled = !at; $('prev').onclick = () => t.back(); $('go').onclick = next || (() => t.next()); }

// A row of option buttons: options('len', [60, 90], 60, v => v + 's')
const options = (name, vals, cur, fmt = v => v) =>
  `<div class="row">${vals.map(v => `<button data-opt="${name}" data-v="${esc(v)}" class="${[].concat(cur).includes(v) ? 'sel' : ''}">${esc(fmt(v))}</button>`).join('')}</div>`;

// Name entry used by the games that need to know who is playing.
const playersHTML = names => `<p class="label">Players</p>
  <div class="row">${names.map((n, i) => `<div class="chip"><span>${esc(n)}</span><button data-rm="${i}" aria-label="Remove">×</button></div>`).join('') || '<span class="small">Add everyone playing.</span>'}</div>
  <div class="row"><input type="text" id="nm" placeholder="Add a name" maxlength="14" autocomplete="off" autocapitalize="words"><button id="add">Add</button></div>`;
function playersWire(names, redraw) {
  const add = () => { const v = $('nm').value.trim(); if (!v || names.includes(v)) return; names.push(v); keep('party-players', names); redraw(); $('nm').focus(); };
  $('add').onclick = add;
  $('nm').onkeydown = e => { if (e.key === 'Enter') add(); };
  on('[data-rm]', e => { names.splice(+e.dataset.rm, 1); keep('party-players', names); redraw(); });
}

// Explicit levels need a yes before they can be picked. They are never remembered between visits.
const allowLevel = level => !['Adult', 'Extreme'].includes(level) ||
  confirm(level + ' is explicit and for over 18s only. Is everyone playing an adult who is up for it?');

let audio = null;
function unlockAudio() {   // must run inside a tap, or iOS stays silent
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const src = audio.createBufferSource(); src.buffer = audio.createBuffer(1, 1, 22050); src.connect(audio.destination); src.start();
  } catch {}
  try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {}
}
function alarm() {
  try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 600]); } catch {}
  if (!audio) return;
  audio.resume();
  for (let i = 0; i < 9; i++) {
    const at = audio.currentTime + i * 0.18 + Math.floor(i / 3) * 0.25;
    const osc = audio.createOscillator(), vol = audio.createGain();
    osc.type = 'square'; osc.frequency.value = 1046;
    vol.gain.setValueAtTime(0.5, at); vol.gain.exponentialRampToValueAtTime(0.001, at + 0.14);
    osc.connect(vol); vol.connect(audio.destination); osc.start(at); osc.stop(at + 0.15);
  }
}
