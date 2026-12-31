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

// Themes, filmed in the app.
const looks = [
  ['potter', 'Harry Potter', 'Parchment and ink. The star circle turns as you stroke it, a click splashes ink, and its own music can play along.'],
  ['doom', 'Doomsday', 'A green storm. Nearly two thousand pieces of debris drift, dodge your pointer and fly from a click.'],
  ['iron', 'Iron Man', 'Hot metal and sparks. A clip loops behind the cards and gives every icon its colours.'],
  ['film', 'My video', 'Any video you choose plays behind the cards, and the colours and icons are taken from it. This aurora is ours; yours can be anything.'],
  ['dock', 'Dock', 'Plain black, or white by day. Nothing moves unless you do.'],
];
const wear = i => {
  const [id, name, text] = looks[i], b = document.createElement('b'); b.textContent = name; $('#themes').dataset.look = id;
  all('button', $('#looks')).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); $('#note').replaceChildren(b, text);
  const scene = $('#scene'), v = document.createElement('video'), src = id === 'dock' ? 'media/home' : 'media/theme-' + id; all('video', scene).forEach(old => watch.unobserve(old));
  v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.poster = src + '.jpg'; v.dataset.src = src + '.mp4'; v.setAttribute('aria-label', name + ' theme'); film(v); scene.replaceChildren(v);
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
