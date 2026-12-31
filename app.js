{
const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Videos load when they come near and play only while they are visible. A click pauses.
const begin = v => { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } if (still) { v.controls = true; return; } if (!v.dataset.held) v.play().catch(() => {}); };
const watch = new IntersectionObserver(list => { for (const e of list) e.isIntersecting ? begin(e.target) : e.target.pause(); }, { threshold: 0.2 });
const film = v => { watch.observe(v); v.addEventListener('click', () => { if (still) return; if (v.paused) { delete v.dataset.held; v.play(); } else { v.dataset.held = 1; v.pause(); } }); };
all('video').forEach(film);

// Every app, with its own clip.
const apps = [
  ['home', 'Home', 'Your next meeting, today\'s tasks, the song that is playing and what is left of your AI plans, on one screen.'],
  ['tasks', 'To-dos', 'Type it, tick it off, or start a focus timer on it. The buttons at the end hand a task to Claude or Copilot.'],
  ['timers', 'Timers', 'Countdowns, a stopwatch, a pomodoro, and reminders that come back, like drinking water.'],
  ['calendar', 'Calendar', 'Google, Microsoft, iCloud: every account side by side, by week or month.'],
  ['weather', 'Weather', 'Now, the next hours and the week ahead. Type the first letters of a city, or let it follow you.'],
  ['stats', 'This Mac', 'Processor, memory, network, disk and battery, and which apps keep it busy.'],
  ['screen', 'Screen time', 'Where your day went, by app or by kind, for a day, a week or a month.'],
  ['clipboard', 'Clipboard', 'Everything you copied: text, links, colours, images and files. Click one to have it back.'],
  ['files', 'Files', 'Drop files on the notch and turn them into JPG, PNG, HEIC or PDF. Smaller, if you like, and without hidden data.'],
  ['notes', 'Notes', 'Point, type, leave. It is saved before you think about it.'],
  ['emoji', 'Emoji', 'Search by name, pick a skin tone, and it is copied.'],
  ['message', 'Ticker', 'Write a message in lights and leave it running under the notch.'],
  ['sounds', 'Sounds', 'Mix rain, a fireplace and soft noise to work by. Made live on your Mac, not a recording.'],
  ['usage', 'AI usage', 'Tokens, prompts, cost and limits for Claude Code and Copilot. Cost is an estimate at API prices.'],
];
const list = $('#list'), show = $('#show'), about = $('#about'); let now = 0, chosen = false;
apps.forEach(([id, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.id = 'app-' + id; b.role = 'tab'; const pic = new Image(31, 31); pic.src = `art/apps/${id}.png`; pic.alt = ''; b.append(pic, name); b.onclick = () => { chosen = true; pick(i); }; list.append(b); });
const pick = i => {
  now = i; const [id, name, text] = apps[i], title = document.createElement('b'); title.textContent = name;
  all('button', list).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; b.style.setProperty('--p', 0); });
  $('#stage').setAttribute('aria-labelledby', 'app-' + id); about.replaceChildren(title, text); delete show.dataset.held;
  const seen = !!show.src; show.poster = `media/${id}.jpg`; show.loop = chosen; show.removeAttribute('src'); show.dataset.src = `media/${id}.mp4`; if (seen || chosen) begin(show);
  const b = list.children[i]; if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - list.offsetLeft - 40, behavior: still ? 'auto' : 'smooth' });
};
list.onkeydown = e => { const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); chosen = true; pick((now + step + apps.length) % apps.length); list.children[now].focus(); };
show.ontimeupdate = () => list.children[now].style.setProperty('--p', show.duration ? show.currentTime / show.duration : 0);
show.onended = () => { if (!chosen) pick((now + 1) % apps.length); };
pick(0);

// Themes. The fan themes are drawings here; their real scenes come with the app.
const glass = (fill, line, ink, accent) => `<g fill="${fill}" stroke="${line}" stroke-width="1.5"><rect x="250" y="80" width="470" height="120" rx="20"/><rect x="740" y="80" width="210" height="120" rx="20"/><rect x="250" y="218" width="700" height="250" rx="20"/><rect x="330" y="560" width="540" height="62" rx="31"/></g>
  <g fill="${ink}"><rect x="370" y="112" width="150" height="14" rx="7"/><rect x="370" y="138" width="90" height="10" rx="5" opacity=".55"/><rect x="764" y="112" width="120" height="14" rx="7"/><rect x="764" y="138" width="80" height="10" rx="5" opacity=".55"/>${[0, 1, 2, 3].map(i => `<rect x="316" y="${254 + i * 52}" width="${[230, 180, 270, 150][i]}" height="13" rx="6.5" opacity=".85"/>`).join('')}</g>
  <g fill="none" stroke="${accent}" stroke-width="3.5">${[0, 1, 2, 3].map(i => `<circle cx="288" cy="${260 + i * 52}" r="10"/>`).join('')}</g><rect x="274" y="104" width="72" height="72" rx="14" fill="${accent}"/><rect x="370" y="166" width="320" height="7" rx="3.5" fill="${ink}" opacity=".25"/><rect x="370" y="166" width="130" height="7" rx="3.5" fill="${accent}"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${352 + i * 42}" y="576" width="30" height="30" rx="8.5" fill="${accent}" opacity="${[1, .7, .85, .6][i % 4]}"/>`).join('')}`;
const board = (back, panel) => `<svg viewBox="0 0 1200 780" role="img" aria-label="Drawing of the theme">${back}<path d="M230 0h740v610a40 40 0 0 1-40 40H270a40 40 0 0 1-40-40Z" fill="#000" opacity=".12"/>${panel}<path d="M490 0h220v32a16 16 0 0 1-16 16H506a16 16 0 0 1-16-16Z"/></svg>`;
const ring = (r, n, len, w, c) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); return `<path d="M${(600 + x * r).toFixed(1)} ${(390 + y * r).toFixed(1)}L${(600 + x * (r + len)).toFixed(1)} ${(390 + y * (r + len)).toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`; }).join('');
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shards = Array.from({ length: 70 }, () => { const x = rnd() * 1200, y = rnd() * 780, s = 4 + rnd() * 17, a = rnd() * 360; return `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)})" d="M0 ${-s}L${(s * .7).toFixed(1)} ${(s * .3).toFixed(1)} ${(-s * .5).toFixed(1)} ${(s * .8).toFixed(1)}Z" fill="${rnd() > .55 ? '#4be37a' : '#23402f'}" opacity="${(.35 + rnd() * .6).toFixed(2)}"/>`; }).join('');
const sparks = Array.from({ length: 80 }, () => { const x = rnd() * 1200, y = rnd() * 780, l = 6 + rnd() * 34; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(l * .5).toFixed(0)} ${(-l).toFixed(0)}" stroke="${rnd() > .5 ? '#ffc46b' : '#ff8a3c'}" stroke-width="${(1 + rnd() * 2.5).toFixed(1)}" stroke-linecap="round" opacity="${(.4 + rnd() * .6).toFixed(2)}"/>`; }).join('');
const scenes = {
  potter: board(`<rect width="1200" height="780" fill="#f3e9cf"/><g fill="none" stroke="#b89a4e" stroke-width="2"><circle cx="600" cy="390" r="350"/><circle cx="600" cy="390" r="318"/><circle cx="600" cy="390" r="205"/>${ring(318, 72, 32, 1.6, '#b89a4e')}${ring(205, 24, 113, 1, '#cdb679')}</g><g fill="none" stroke="#2b5d7d" stroke-width="2.5"><path d="M600 72 875 549H325Z"/><path d="M600 708 325 231h550Z"/></g><path d="M70 690 235 470" stroke="#3b2a1c" stroke-width="11" stroke-linecap="round"/><g fill="#2b5d7d"><path d="m250 450 9-32 9 32 32 9-32 9-9 32-9-32-32-9Z"/><path d="m190 372 5-18 5 18 18 5-18 5-5 18-5-18-18-5Z"/><circle cx="1050" cy="150" r="5"/><circle cx="1096" cy="205" r="8"/><circle cx="1030" cy="640" r="7"/></g>`, glass('rgba(255,250,234,.74)', '#fffdf4', '#1d2c3a', '#2b6480')),
  doom: board(`<defs><radialGradient id="dg" cx=".5" cy=".25"><stop stop-color="#58f08a"/><stop offset=".28" stop-color="#1d8a4a"/><stop offset=".7" stop-color="#0a2c18"/><stop offset="1" stop-color="#040d08"/></radialGradient></defs><rect width="1200" height="780" fill="url(#dg)"/><path d="M0 190q160-90 330-20t310-50 290 60 270-50V0H0Z" fill="#06180d" opacity=".75"/><path d="M905 0 850 130l54-8-92 170 38-116-50 8L852 0Z" fill="#c9ffd9" opacity=".85"/>${shards}<path d="M0 780V640l130-70 90 60 110-100 120 90 140-50 130 70 150-100 110 80 120-60 100 50v170Z" fill="#030a06"/>`, glass('rgba(6,20,12,.66)', 'rgba(150,255,185,.35)', '#e2f8e8', '#43c86c')),
  iron: board(`<defs><radialGradient id="ig" cx=".5" cy=".5"><stop stop-color="#fff3d6"/><stop offset=".1" stop-color="#ffbe62"/><stop offset=".4" stop-color="#b8431b"/><stop offset="1" stop-color="#2a0d08"/></radialGradient></defs><rect width="1200" height="780" fill="url(#ig)"/><g fill="none" stroke="#ffd591" opacity=".75"><circle cx="600" cy="390" r="330" stroke-width="16"/><circle cx="600" cy="390" r="285" stroke-width="3"/>${ring(292, 20, 28, 12, '#ffd591')}</g>${sparks}`, glass('rgba(38,14,8,.62)', 'rgba(255,205,150,.4)', '#ffefe0', '#e2843c')),
};
const drawn = 'This is a drawing. The app shows the real moving scene.';
const looks = [
  ['film', 'My video', 'Any video you choose plays behind the cards, and the colours and icons are taken from it. This aurora is ours; yours can be anything.'],
  ['potter', 'Harry Potter', 'Parchment and ink. The star circle turns as you stroke it, a click splashes ink, and its own music can play along.', drawn],
  ['doom', 'Doomsday', 'A green storm. Nearly two thousand pieces of debris drift, dodge your pointer and fly from a click.', drawn],
  ['iron', 'Iron Man', 'Hot metal and sparks. A clip loops behind the cards and gives every icon its colours.', drawn],
  ['dock', 'Dock', 'Plain black, or white by day. Nothing moves unless you do.'],
];
const wear = i => {
  const [id, name, text, small] = looks[i], b = document.createElement('b'); b.textContent = name; $('#themes').dataset.look = id;
  all('button', $('#looks')).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); $('#note').replaceChildren(b, text); const scene = $('#scene'); all('video', scene).forEach(v => watch.unobserve(v));
  const video = src => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.poster = src.replace('mp4', 'jpg'); v.dataset.src = src; v.setAttribute('aria-label', name + ' theme'); film(v); scene.replaceChildren(v); };
  if (scenes[id]) { scene.innerHTML = scenes[id]; const s = document.createElement('small'); s.textContent = small; $('#note').append(s); } else video(id === 'film' ? 'media/theme-film.mp4' : 'media/home.mp4');
};
looks.forEach(([, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => wear(i); $('#looks').append(b); });
wear(0);

// The notch at the top of the page drops a note, once for each kind.
const notes = { claude: ['✳', 'Claude needs your input', 'Asks for permission in order-service', 'Go to terminal'], meeting: ['▸', 'Design review', 'Starts in 4:59', 'Join'] };
const drop = $('#drop'); let timer;
const tell = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { tell.unobserve(e.target); const k = e.target.dataset.alert, [i, b, s, em] = notes[k]; drop.className = 'drop ' + k; $('i', drop).textContent = i; $('b', drop).textContent = b; $('span', drop).textContent = s; $('em', drop).textContent = em; requestAnimationFrame(() => drop.classList.add('on')); clearTimeout(timer); timer = setTimeout(() => drop.classList.remove('on'), 4200); } }, { threshold: 0.35 });
all('[data-alert]').forEach(s => tell.observe(s));

// Copy buttons.
all('.cmd button').forEach(b => b.onclick = async () => { const code = b.previousElementSibling; try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); b.textContent = 'Press ⌘C'; } setTimeout(() => b.textContent = 'Copy', 1800); });
}
