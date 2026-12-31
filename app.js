{
const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const CLIPS = '?3', pic = id => `art/apps/${id}.png`;

// Light and dark.
$('#look').onclick = () => { const r = document.documentElement, dark = r.dataset.theme === 'dark'; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('look', r.dataset.theme); } catch {} };

// Zee: the eyes follow the pointer.
const eye = x => `<ellipse cx="${x}" cy="38" rx="11.5" ry="13.5" fill="#fff"/><g class="pupil"><ellipse cx="${x}" cy="38" rx="6.8" ry="8.4" fill="#0b0f0d"/><circle cx="${x + 2.4}" cy="34.6" r="2.5" fill="#fff"/></g>`;
const smile = '<path d="M43 60Q50 67.5 57 60" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>';
all('[data-face]').forEach(f => f.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="zg" x2="0" y2="1"><stop stop-color="#ffd257"/><stop offset="1" stop-color="#f5921b"/></linearGradient><clipPath id="zc"><rect width="100" height="100" rx="24"/></clipPath></defs><g clip-path="url(#zc)"><rect width="100" height="100" fill="url(#zg)"/><path d="M5 0H95C89 0 86 4 86 10V50C86 68 76 78 59 78H41C24 78 14 68 14 50V10C14 4 11 0 5 0Z" fill="#0b0f0d"/>${eye(36)}${eye(64)}<ellipse cx="25" cy="57" rx="4.6" ry="2.8" fill="#ff8f6b"/><ellipse cx="75" cy="57" rx="4.6" ry="2.8" fill="#ff8f6b"/>${smile}</g></svg>`);
all('[data-eyes]').forEach(f => f.innerHTML = `<svg viewBox="20 20 60 50" aria-hidden="true">${eye(36)}${eye(64)}${smile}</svg>`);
const glance = (x, y) => all('.pupil').forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return; const a = Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2), far = Math.min(1, Math.hypot(x - r.left, y - r.top) / 160); p.setAttribute('transform', `translate(${(Math.cos(a) * 4.2 * far).toFixed(2)} ${(Math.sin(a) * 4.6 * far).toFixed(2)})`); });
let look; addEventListener('pointermove', e => { cancelAnimationFrame(look); look = requestAnimationFrame(() => glance(e.clientX, e.clientY)); }, { passive: true });

// Videos load when they come near and play only while they are visible. A click pauses.
const begin = v => { if (v.dataset.src) { v.src = v.dataset.src + CLIPS; delete v.dataset.src; } if (still) { v.controls = true; return; } if (!v.dataset.held) v.play().catch(() => {}); };
const watch = new IntersectionObserver(list => { for (const e of list) e.isIntersecting ? begin(e.target) : e.target.pause(); }, { threshold: 0.2 });
const film = v => { watch.observe(v); v.addEventListener('click', () => { if (still) return; if (v.paused) { delete v.dataset.held; v.play(); } else { v.dataset.held = 1; v.pause(); } }); };
all('.cards video').forEach(v => { v.muted = v.loop = v.playsInline = true; v.preload = 'none'; film(v); });

// id, name, handwriting, coloured words, tags, line in the list, note under the video, thing to drop, what Zee says
const tools = [
  ['home', 'Home', 'Your whole day,', 'one look', ['next meeting', 'tasks', 'music'], 'Your next meeting, today\'s tasks, the song that is playing and what is left of your AI plans.', 'start here, end here', 'what\'s next?', 'Design review, in 25 minutes.'],
  ['tasks', 'To-dos', 'Hand a to-do', 'to Claude', ['Claude', 'Copilot', 'focus timer'], 'Type it, tick it off, or let Claude or Copilot do it in a new terminal tab.', 'that orange button? Claude does it for you', '☐ fix login', 'On the list. Or shall Claude do it?'],
  ['timers', 'Timers', 'Time it', 'in plain sight', ['countdown', 'pomodoro', 'drink water'], 'Countdowns, a stopwatch, a pomodoro, and reminders that come back.', 'keeps counting when you close it', '25:00', 'Running. I\'ll show it beside the camera.'],
  ['calendar', 'Calendar', 'Every calendar,', 'one place', ['Google', 'Microsoft', 'iCloud'], 'Google, Microsoft and iCloud side by side, by week or month.', 'work and life, finally talking', 'Fri, 4 pm', 'I\'ll tap you five minutes before.'],
  ['weather', 'Weather', 'Do I need', 'a coat?', ['today', 'this week', 'any city'], 'Now, the next hours and the week ahead. Follows you, if you like.', 'look up, then look outside', 'rain?', 'Not before eleven.'],
  ['stats', 'This Mac', 'Why is the', 'fan on?', ['CPU', 'memory', 'battery'], 'Processor, memory, network, disk and battery, and who is keeping them busy.', 'found it. it\'s always that one', 'CPU 97%', 'Found the app that did it.'],
  ['screen', 'Screen time', 'Where did', 'today go?', ['by app', 'by kind', 'by month'], 'Your day by app or by kind, for a day, a week or a month.', 'no judgement', '3 h of what?', 'Counted. I won\'t tell anyone.'],
  ['clipboard', 'Clipboard', 'Copied it?', 'Still there.', ['text', 'links', 'images'], 'Text, links, colours, images and files. Click one to have it back.', 'the thing you copied an hour ago', 'https://…', 'Kept. Paste it whenever.'],
  ['files', 'Files', 'Drop it on', 'the notch', ['JPG', 'PNG', 'HEIC', 'PDF'], 'Turn files into JPG, PNG, HEIC or PDF. Smaller, if you like.', 'no upload, it stays on your Mac', 'PDF', 'PDF in, JPG out.'],
  ['notes', 'Notes', 'Write it before', 'it\'s gone', ['saves itself', 'search'], 'Point, type, leave. It is saved before you think about it.', 'shower thoughts welcome', 'idea!', 'Saved before you blinked.'],
  ['emoji', 'Emoji', 'The right face,', 'right now', ['search', 'skin tones'], 'Search by name, pick a skin tone, and it is copied.', 'say it with a face', ': - )', 'Copied. Go and be nice to someone.'],
  ['message', 'Ticker', 'Tell them you\'re', 'back in five', ['wave', 'rainbow', 'sparkle'], 'A message in lights that keeps running under the notch.', 'for whoever walks up to your desk', 'BRB', 'In lights, for everyone to see.'],
  ['sounds', 'Sounds', 'Make it rain', 'indoors', ['rain', 'fireside', 'brown noise'], 'Mix rain, a fireplace and soft noise. Made live on your Mac.', 'headphones on, world off', '♪ rain', 'Drip, drop. Fire as well?'],
  ['usage', 'AI usage', 'How much Claude', 'is left?', ['tokens', 'cost', 'limits'], 'Tokens, prompts, cost and limits for Claude Code and Copilot.', 'know before it says no', 'tokens?', '62% left until this evening.'],
];
const extras = [
  ['agent', 'Tap, tap', 'Claude needs', 'your input', ['permission', 'questions', 'one click to it'], 'usage'],
  ['copilot', 'Tap, tap', 'Copilot has', 'a question', ['which project', 'with a sound'], 'usage'],
  ['meeting', 'Tap, tap', 'Your meeting is', 'in five', ['5 min', '2 min, out loud', 'Join'], 'calendar'],
  ['theme-potter', 'Dress up', 'A little', 'magic', ['Harry Potter', 'Doomsday', 'Iron Man'], 'emoji'],
];

// The stage: every tool with its handwriting.
const scenes = [['home', '', 'Fourteen apps,', 'one notch', [], 'home'], ...tools.map(t => [t[0], t[1], t[2], t[3], t[4], t[0]]), ...extras];
const stage = $('#stage'), reel = $('#film'), boxes = $('#boxes'); let at = -1, clock = 0, seen = false, held = still, last = 0;
scenes.forEach((s, i) => { if (!i) return; const b = el('button', i > 14 ? 'star' : ''); b.type = 'button'; b.setAttribute('aria-label', i > 14 ? s[2] + ' ' + s[3] : s[1]); b.onclick = () => { scene(i); }; boxes.append(b); });
const squiggle = '<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9Q60 2 110 7T197 5"/></svg>';
const scene = i => {
  at = (i + scenes.length) % scenes.length; clock = 0; const [clip, name, one, two, tags, tile] = scenes[at], chip = $('#chip'), big = $('#big'), extra = at > 14;
  chip.replaceChildren(); if (at) chip.append(el('b', '', extra ? '+' + (at - 14) : String(at).padStart(2, '0')), name); else chip.append(el('b', '', '14'), 'in 1');
  const l1 = el('span', 'line', one), l2 = el('span', 'line hot'), w = el('span', '', two); l2.append(w); w.insertAdjacentHTML('beforeend', squiggle); big.replaceChildren(l1, l2);
  $('#tags').replaceChildren(...tags.map((t, k) => { const s = el('span', '', t); s.style.setProperty('--k', k); return s; }));
  const st = $('#sticker'); st.src = pic(tile); st.getAnimations().forEach(a => a.cancel()); if (!still) st.animate([{ transform: 'rotate(-25deg) scale(.3)', opacity: 0 }, { transform: 'rotate(14deg) scale(1.12)', opacity: 1, offset: .6 }, { transform: 'rotate(8deg) scale(1)', opacity: 1 }], { duration: 520, delay: 250, fill: 'backwards', easing: 'ease-out' });
  all('button', boxes).forEach((b, k) => { b.classList.toggle('on', k < at); b.setAttribute('aria-current', k + 1 === at); });
  reel.poster = `media/${clip}.jpg${CLIPS}`; reel.src = `media/${clip}.mp4${CLIPS}`; if (seen && !held) reel.play().catch(() => {});
};
const hold = $('#hold'), sign = () => { hold.setAttribute('aria-label', held ? 'Play' : 'Pause'); hold.classList.toggle('held', held); };
hold.onclick = () => { held = !held; sign(); held ? reel.pause() : reel.play().catch(() => {}); }; sign();
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !held) reel.play().catch(() => {}); else reel.pause(); }, { threshold: 0.3 }).observe(stage);
setInterval(() => { if (seen && !held && !document.hidden) { clock += 0.25; if (clock >= (at ? 5.5 : 4)) scene(at + 1); } }, 250);
$('#watch').onclick = () => { held = false; sign(); scene(1); stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); reel.play().catch(() => {}); };
scene(0);

// The yard: things to drop on the notch, one for each tool.
const yard = $('#yard'), mouth = $('#mouth'), ate = $('#ate'), spots = [[4, 7], [14, 31], [3, 55], [21, 58], [12, 79], [32, 80], [39, 56], [51, 80], [57, 52], [67, 78], [73, 53], [86, 76], [77, 28], [85, 8]];
const order = ['files', 'tasks', 'clipboard', 'timers', 'notes', 'emoji', 'calendar', 'weather', 'usage', 'stats', 'sounds', 'message', 'screen', 'home']; let full;
const eat = (b, t) => {
  const m = mouth.getBoundingClientRect(), r = b.getBoundingClientRect(), x = m.left + m.width / 2 - r.left - r.width / 2, y = m.top + 40 - r.top - r.height / 2, from = b.style.translate || '0px 0px', [fx, fy] = from.split(' ').map(parseFloat);
  const done = () => { mouth.classList.remove('full'); void mouth.offsetWidth; mouth.classList.add('full'); const i = new Image(34, 34); i.src = pic(t[0]); i.alt = ''; const s = el('span'); s.append(el('b', '', t[1]), t[8]); ate.replaceChildren(i, s); clearTimeout(full); full = setTimeout(() => { mouth.classList.remove('full'); }, 3600); b.style.translate = ''; if (!still) b.animate([{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], { duration: 400, delay: 900, fill: 'backwards' }); };
  if (still) return done();
  b.animate([{ translate: from, scale: 1, opacity: 1 }, { translate: `${fx + x * .6}px ${(fy || 0) + y - 30}px`, scale: .8, opacity: 1, offset: .7 }, { translate: `${fx + x}px ${(fy || 0) + y}px`, scale: .1, opacity: .4 }], { duration: 520, easing: 'ease-in' }).onfinish = done;
};
order.forEach((id, i) => {
  const t = tools.find(t => t[0] === id), b = el('button', 'thing t-' + id), [x, y] = spots[i]; b.type = 'button'; b.append(el('span', '', t[7])); b.style.left = x + '%'; b.style.top = y + '%'; b.style.setProperty('--tilt', ((i * 37) % 13 - 6) + 'deg'); b.setAttribute('aria-label', `Give the notch: ${t[7]} (${t[1]})`);
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 24" aria-hidden="true"><path d="M3 15Q28 4 55 11M55 11l-10-8M55 11l-9 9"/></svg>');
  let s, moved; b.onpointerdown = e => { s = [e.clientX, e.clientY]; moved = false; if (e.pointerType !== 'touch') b.setPointerCapture(e.pointerId); };
  b.onpointermove = e => { if (!s || e.pointerType === 'touch') return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (Math.hypot(dx, dy) > 5) moved = true; if (moved) { b.classList.add('held'); b.style.translate = `${dx}px ${dy}px`; const m = mouth.getBoundingClientRect(); mouth.classList.toggle('hungry', e.clientX > m.left - 60 && e.clientX < m.right + 60 && e.clientY < m.bottom + 70); } };
  b.onpointerup = b.onpointercancel = () => { if (!s) return; s = null; b.classList.remove('held'); if (moved) { if (mouth.classList.contains('hungry')) eat(b, t); else b.style.translate = ''; mouth.classList.remove('hungry'); } };
  b.onclick = e => { if (moved) { moved = false; return; } eat(b, t); }; yard.append(b);
});
// Every arrow points to the notch.
const aim = () => { const m = mouth.getBoundingClientRect(); all('.thing', yard).forEach(b => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, a = Math.atan2(m.top + 50 - y, m.left + m.width / 2 - x), out = Math.min((r.width / 2 + 12) / Math.max(.01, Math.abs(Math.cos(a))), (r.height / 2 + 12) / Math.max(.01, Math.abs(Math.sin(a)))); const v = $('svg', b); v.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * (out + 24)}px,${Math.sin(a) * (out + 24)}px) rotate(${a}rad)`; }); };
new ResizeObserver(aim).observe(yard);

// The list of tools.
const list = $('#list'), show = $('#show'); let now = 0, chosen = false;
tools.forEach(([id, name, , , , line], i) => { const b = el('button'); b.type = 'button'; b.id = 'app-' + id; b.role = 'tab'; const p = new Image(30, 30); p.src = pic(id); p.alt = ''; const ring = el('i'); ring.append(p); const s = el('span', '', name); s.append(el('small', '', line)); b.append(ring, s); b.onclick = () => { chosen = true; pick(i); }; list.append(b); });
const pick = i => {
  now = i; const id = tools[i][0]; all('button', list).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; b.style.setProperty('--p', 0); });
  $('#view').setAttribute('aria-labelledby', 'app-' + id); $('#aside').textContent = tools[i][6]; delete show.dataset.held;
  const ready = !!show.src; show.poster = `media/${id}.jpg${CLIPS}`; show.loop = chosen; show.removeAttribute('src'); show.dataset.src = `media/${id}.mp4`; if (ready || chosen) begin(show);
  const b = list.children[i]; if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: b.offsetLeft - list.offsetLeft - 40, behavior: still ? 'auto' : 'smooth' });
};
list.onkeydown = e => { const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); chosen = true; pick((now + step + tools.length) % tools.length); list.children[now].focus(); };
show.ontimeupdate = () => list.children[now].style.setProperty('--p', show.duration ? show.currentTime / show.duration : 0);
show.onended = () => { if (!chosen) pick((now + 1) % tools.length); };
film(show); pick(0);

// Themes.
const looks = [
  ['theme-potter', 'Harry Potter', 'Parchment and ink. The star circle turns as you stroke it, a click splashes ink, and its own music can play along.'],
  ['theme-doom', 'Doomsday', 'A green storm. Nearly two thousand pieces of debris drift, dodge your pointer and fly from a click.'],
  ['theme-iron', 'Iron Man', 'Hot metal and sparks. A clip loops behind the cards and gives every icon its colours.'],
  ['theme-film', 'Your own video', 'Pick any video. It plays behind the cards, and the colours and icons are taken from it.'],
  ['home', 'Plain', 'Black, or white by day. Nothing moves unless you do.'],
];
const wear = i => {
  const [id, name, text] = looks[i]; all('button', $('#looks')).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); $('#note').textContent = text;
  const box = $('#scene'), v = el('video'); all('video', box).forEach(o => watch.unobserve(o)); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.poster = `media/${id}.jpg${CLIPS}`; v.dataset.src = `media/${id}.mp4`; v.setAttribute('aria-label', name + ' theme'); film(v); box.replaceChildren(v); $('.try').hidden = i > 2;
};
looks.forEach(([, name], i) => { const b = el('button', '', name); b.type = 'button'; b.onclick = () => wear(i); $('#looks').append(b); }); wear(0);

// The price tag hangs from the notch: pull it and let go.
const swing = $('#swing'), rope = $('#rope'); let a = 0, v = 0, grab = null, near = false, going = false;
const tick = () => { if (grab === null) { v += -a * 0.012; v *= 0.985; a += v; } rope.style.transform = `rotate(${a.toFixed(3)}deg)`; if (near && (grab !== null || Math.abs(a) + Math.abs(v) > .02)) requestAnimationFrame(tick); else going = false; };
const wake = () => { if (!going && !still) { going = true; requestAnimationFrame(tick); } };
const angle = e => { const r = swing.getBoundingClientRect(); return Math.max(-38, Math.min(38, -Math.atan2(e.clientX - r.left - r.width / 2, Math.max(60, e.clientY - r.top)) * 180 / Math.PI)); };
let start, first;
rope.onpointerdown = e => { if (e.target.closest('a') || still) return; first = angle(e); start = a; grab = e.pointerId; rope.setPointerCapture(grab); wake(); };
rope.onpointermove = e => { if (grab === null) return; const n = Math.max(-38, Math.min(38, start + angle(e) - first)); v = (n - a) * .5; a = n; };
rope.onpointerup = rope.onpointercancel = () => { grab = null; wake(); };
new IntersectionObserver(([e]) => { if (e.isIntersecting && !near) { near = true; v = .9; wake(); } near = e.isIntersecting; if (near) wake(); }, { threshold: 0.25 }).observe(swing);

$('#grid').append(...tools.map(t => { const i = new Image(40, 40); i.src = pic(t[0]); i.alt = ''; i.loading = 'lazy'; return i; }));

// Copy buttons.
all('.cmd button').forEach(b => b.onclick = async () => { const code = b.previousElementSibling; try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); b.textContent = 'Press ⌘C'; } setTimeout(() => b.textContent = 'Copy', 1800); });
}
