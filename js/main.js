// ------------------------------------------------------------
// Boots the page: loader, the 3D town and its project panel,
// day and night, scroll reveals, ribbons, the pipeline, the
// sticker board, the mini game, the journey road and contact.
// ------------------------------------------------------------
import { profile, heroWords, featured, cloud, filters, archive, pipeline, marquee, skills, journey, certs, bitLines, game } from './data.js';
import { initBoard } from './board.js';
import { play, setSound, soundWanted } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');
const typing = (e) => e.target instanceof Element && !!e.target.closest('input, textarea, select');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 899px)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lowPower = narrow.matches || (navigator.hardwareConcurrency || 8) <= 4;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const hasGsap = !!(gsap && ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

// localStorage can throw in private modes and sandboxed frames
const store = {
  get(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, v); } catch (e) { /* not saved, nothing breaks */ }
  },
};

// ---------- the stops of the tour ----------
const TINT = {
  tower: ['var(--red)', '#fff'],
  fort: ['var(--blue-d)', '#fff'],
  buckets: ['var(--yellow)', 'var(--ink)'],
  control: ['var(--navy)', '#fff'],
  observatory: ['var(--mint-d)', '#fff'],
  radar: ['#8a6fe8', '#fff'],
  farm: ['#3a7f2c', '#fff'],
  mast: ['#c2521f', '#fff'],
  cloud: ['var(--ink)', '#fff'],
};
const cloudStop = {
  id: 'cloud',
  building: 'cloud',
  repo: '',
  ...cloud,
  points: archive.filter((a) => a.cat === 'Cloud').map((a) => `${a.title}: ${a.text}`),
};
const STOPS = [...featured, cloudStop];
const keyIndex = (key) => STOPS.findIndex((s) => s.building === key);
const repoOf = (s) => s.repo || profile.github;
const nameOf = (s) => s.short || s.title;
const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const word = (n) => WORDS[n] || String(n);

const CAT = { Security: 'var(--red-d)', Cloud: 'var(--blue-d)', Web: 'var(--mint-d)', Mobile: '#8a6fe8', Tools: 'var(--ink-2)' };
const STOP_TINT = ['var(--red)', 'var(--blue-d)', 'var(--mint-d)', 'var(--navy)', '#8a6fe8', 'var(--red-d)', '#3a7f2c'];
const SHIP_TINT = ['card-blue', 'card-yellow', 'card-mint', 'card-red'];
const chips = (list, label = 'Built with') => `<ul class="chips" aria-label="${label}">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
const statList = (stats, cls) => `<ul class="${cls}" aria-label="In numbers">${stats.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join('')}</ul>`;

// ---------- render content ----------
function renderAll() {
  $('#dock').innerHTML = STOPS.map((s, i) => {
    const [c, ink] = TINT[s.building];
    return `<button type="button" data-stop="${i}" aria-pressed="false"><span class="d-num" style="--c:${c};color:${ink}">${pad(i + 1)}</span>${esc(nameOf(s))}</button>`;
  }).join('');

  $('#blueprints').innerHTML = featured.map((p, i) => {
    const [c] = TINT[p.building];
    return `<article class="bp felt rv${p.wide ? ' is-wide' : ''}" style="--c:${c}">
      <span class="tape" aria-hidden="true"></span>
      <span class="glare" aria-hidden="true"></span>
      <div class="bp-top"><span class="bp-num" aria-hidden="true">${pad(i + 1)}</span><span class="bp-place">${esc(p.place)} · ${esc(p.kind)}</span></div>
      ${p.badge ? `<p class="bp-badge"><span aria-hidden="true">★</span> ${esc(p.badge)}</p>` : ''}
      <h3>${esc(p.title)}</h3>
      <p class="bp-line">${esc(p.line)}</p>
      ${p.wide ? `<p class="bp-text">${esc(p.text)}</p>` : ''}
      ${p.stats ? statList(p.stats, 'bp-stats') : ''}
      ${chips(p.stack.slice(0, p.wide ? 8 : 5))}
      <div class="bp-act">
        <button class="btn btn-sm btn-yellow" type="button" data-visit="${i}">Visit in town <span aria-hidden="true">↑</span></button>
        <a class="link-arrow" href="${esc(repoOf(p))}" target="_blank" rel="noopener">${p.repo ? 'Code' : 'GitHub'} <span aria-hidden="true">↗</span></a>
      </div>
    </article>`;
  }).join('');

  $('#filters').innerHTML = filters.map((f, i) => `<button type="button" data-filter="${esc(f)}" aria-pressed="${i === 0}">${esc(f)}</button>`).join('');
  $('#workshop').innerHTML = archive.map((a) => `<li class="job rv" data-cat="${esc(a.cat)}" style="--c:${CAT[a.cat]}">
      <span class="job-cat">${esc(a.cat)}${a.lab ? ' · Lab' : ''}</span>
      <h4>${esc(a.title)}</h4>
      <p>${esc(a.text)}</p>
      ${chips(a.stack, a.lab ? 'Tools used' : 'Built with')}
      ${a.repo ? `<a class="job-link link-arrow" href="${esc(a.repo)}" target="_blank" rel="noopener" aria-label="${esc(a.title)} code on GitHub">Code ↗</a>` : ''}
    </li>`).join('');

  $('#ship-track').innerHTML = pipeline.map((p, i) => `<li class="station">
      <div class="station-card felt ${SHIP_TINT[i % SHIP_TINT.length]} rv">
        <span class="station-num" aria-hidden="true">${pad(i + 1)}</span>
        <h3>${esc(p.name)}</h3>
        <p class="station-verb">${esc(p.verb)}</p>
        <p class="station-text">${esc(p.text)}</p>
        ${chips(p.tools, 'Tools')}
      </div>
    </li>`).join('') + `<li class="station station-end">
      <div class="station-card felt rv">
        <span class="station-num" aria-hidden="true">↺</span>
        <h3>And round again.</h3>
        <p class="station-text">The last station is my favourite: the cloud fixes itself. It is running right now in the town, in the bucket yard.</p>
        <button class="btn btn-sm btn-ink" type="button" data-visit-key="buckets">Watch the Lambda <span aria-hidden="true">↑</span></button>
      </div>
    </li>`;

  $('#legend').innerHTML = `<button type="button" data-group="" aria-pressed="true"><i style="--c:conic-gradient(var(--blue) 0 25%, var(--mint) 0 50%, var(--red) 0 75%, var(--yellow) 0)"></i>Everything</button>` +
    skills.map((g) => `<button type="button" data-group="${g.key}" aria-pressed="false"><i style="--c:var(--${{ cloud: 'blue', devops: 'mint', security: 'red', code: 'yellow' }[g.key]})"></i>${esc(g.name)}</button>`).join('');
  $('#stickers').innerHTML = skills.flatMap((g) => g.items.map((t, i) => `<li class="sticker st-${g.key}${i === 0 ? ' is-lead' : ''}" data-group="${g.key}">${esc(t)}</li>`)).join('');

  $('#stops').innerHTML = journey.map((j, i) => `<li class="stop" style="--c:${STOP_TINT[i % STOP_TINT.length]}">
      <span class="space" aria-hidden="true">${i + 1}</span>
      <div class="stop-card felt rv">
        <span class="stop-when">${esc(j.when)}</span>
        <h3>${esc(j.title)}</h3>
        <p class="stop-place">${esc(j.place)}</p>
        <p>${esc(j.text)}</p>
      </div>
    </li>`).join('');

  $('#patches').innerHTML = certs.map((c) => `<li class="patch pt-${c.color} rv"><span>${esc(c.by)}</span><b>${esc(c.name)}</b></li>`).join('');

  const gh = profile.github.replace(/^https?:\/\/(www\.)?/, '');
  const li = profile.linkedin.replace(/^https?:\/\/(www\.)?/, '');
  $('#addr').innerHTML = `
    <li><a href="mailto:${esc(profile.email)}"><span>${esc(profile.email)}</span><small>Email</small></a></li>
    <li><a href="${esc(profile.github)}" target="_blank" rel="noopener"><span>${esc(gh)}</span><small>GitHub</small></a></li>
    <li><a href="${esc(profile.linkedin)}" target="_blank" rel="noopener"><span>${esc(li.replace(/\/$/, ''))}</span><small>LinkedIn</small></a></li>
    <li><span><span>${esc(profile.place)}</span><small>Town</small></span></li>`;
  $('#tickets').innerHTML = profile.resumes.map((r) => `<a class="ticket rv" href="${esc(r.file)}" target="_blank" rel="noopener">
      <span><small>Admit one · PDF</small><b>${esc(r.label)} resume</b></span><em>Open ↗</em></a>`).join('');
  $('#status-line').textContent = profile.status;

  // numbers that follow the data
  const built = featured.length + archive.filter((a) => !a.lab).length;
  $('#st-projects').dataset.count = String(built);
  $('#st-projects').textContent = String(built);
  $('#st-certs').dataset.count = String(certs.length);
  $('#st-certs').textContent = String(certs.length);
  $('#work-h').textContent = `${word(featured.length)} buildings, ${word(featured.length).toLowerCase()} things I'm proud of.`;
  $('#journey-h').textContent = `Roll the dice, move ${word(journey.length).toLowerCase()} squares.`;
  $('#year').textContent = $('#pm-year').textContent = String(new Date().getFullYear());
}

// The hero title: screen readers get one steady sentence, the eyes get
// chunky words and a last word that keeps changing.
function splitTitle() {
  const h = $('#title');
  const text = h.textContent.trim();
  const marks = { clouds: 'w-y', fix: 'w-r' };
  const vis = text.split(/\s+/).map((w) => {
    const k = w.replace(/[^a-z]/gi, '').toLowerCase();
    const inner = k === 'fix' ? `<span class="rot">${esc(w)}</span>` : esc(w);
    return `<span class="w${marks[k] ? ' ' + marks[k] : ''}">${inner}</span>`;
  }).join(' ');
  h.innerHTML = `<span class="sr">${esc(text)}</span><span aria-hidden="true">${vis}</span>`;
}

function initRotator() {
  const slot = $('#title .w-r');
  if (!slot || reduced || !hasGsap || heroWords.length < 2) return;
  let i = 0;
  setInterval(() => {
    // only while someone can see it
    if (document.hidden || scrollY > innerHeight * 0.8 || $('#town').classList.contains('is-open')) return;
    i = (i + 1) % heroWords.length;
    const old = $('.rot', slot);
    const w0 = slot.offsetWidth;
    const next = document.createElement('span');
    next.className = 'rot';
    next.textContent = heroWords[i];
    old.classList.add('is-out');
    slot.append(next);
    const w1 = slot.offsetWidth;
    gsap.fromTo(slot, { width: w0 }, { width: w1, duration: 0.55, ease: 'back.out(1.5)', clearProps: 'width' });
    gsap.to(old, { yPercent: -115, rotation: -12, opacity: 0, duration: 0.38, ease: 'power2.in', onComplete: () => old.remove() });
    gsap.fromTo(next, { yPercent: 115, rotation: 12, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.6, delay: 0.1, ease: 'back.out(1.8)' });
  }, 2800);
}

// ---------- loader ----------
function runLoader(work, reveal) {
  const loader = $('#loader');
  const fill = $('#load-fill');
  const pct = $('#load-pct');
  const step = $('#load-step');
  const t0 = performance.now();
  let shown = 0;
  let target = 0.06;
  let done = false;
  let finished = false;
  const set = (p, label) => {
    target = Math.max(target, p);
    if (label) step.textContent = label;
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    fill.style.width = '100%';
    pct.textContent = '100%';
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    removeEventListener('keydown', onKey);
    setTimeout(() => loader.remove(), 1200);
    reveal();
  };
  const onKey = (e) => e.key === 'Enter' && finish();
  addEventListener('keydown', onKey);
  $('#skip').addEventListener('click', finish);
  const tick = () => {
    if (finished) return;
    if (!done) target = Math.min(0.9, target + 0.002);
    shown = done ? Math.min(1, shown + Math.max(0.012, (target - shown) * 0.16)) : shown + (target - shown) * 0.1;
    const v = Math.min(100, Math.round(shown * 100));
    fill.style.width = v + '%';
    pct.textContent = v + '%';
    if (done && shown > 0.985 && performance.now() - t0 > (reduced ? 200 : 1700)) finish();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // never keep someone waiting on a slow network
  setTimeout(finish, 12000);
  return work(set).finally(() => {
    done = true;
    target = 1;
    step.textContent = 'Welcome to town!';
  });
}

// ---------- the town ----------
let town = null;
let lenis = null;
let ticker = null;
let night = null;

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

async function buildTown(progress) {
  try {
    if (!webglOK()) throw new Error('WebGL is not available');
    progress(0.3, 'Raising the towers');
    const { createTown } = await import('./town.js');
    progress(0.65, 'Filling the buckets');
    await new Promise((r) => requestAnimationFrame(() => r()));
    town = createTown($('#town-canvas'), $('#tags'), {
      lowPower,
      reduced,
      labels: STOPS.map((s) => [s.building, nameOf(s)]),
      bitLines,
      onSelect: (key) => openStop(keyIndex(key)),
      onBit: () => play('boop'),
      onHover: (key) => {
        $$('#dock button').forEach((b) => b.classList.toggle('is-hot', !!key && STOPS[+b.dataset.stop].building === key));
        if (key) play('tick');
      },
      onEvent: (type) => ticker && ticker(type),
      // Bit's speech bubble stays below the floating nav
      safeTop: () => (narrow.matches ? 72 : 84),
      bubbleLayer: $('#town'),
    });
    town.setNight(night.isOn());
    $$('#tags .tag').forEach((t) => (t.tabIndex = -1));
    progress(0.95, 'Waking up Bit');
  } catch (err) {
    console.warn('[town] falling back to the flat version:', err);
    document.body.classList.add('no-webgl');
    town = null;
  }
}

function homeShift() {
  if (!town) return;
  const open = $('#panel').classList.contains('is-open');
  if (narrow.matches) town.setShift(0, open ? 0.27 : -0.1);
  else town.setShift(open ? 0.17 : -0.13, open ? 0 : 0.07);
}

function startTown() {
  if (!town) return;
  town.intro();
  homeShift();
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? town.start() : town.stop()), { threshold: 0.01 });
  io.observe($('#town'));
  narrow.addEventListener('change', homeShift);
  if (ticker) $('#ticker').hidden = false;
  if (!reduced) setTimeout(() => town.say("Hi, I'm Bit! Click any building to look inside."), 2600);
}

// Live counters in the hero: the town reports every deploy, lock and ping
function makeTicker() {
  if (reduced) return null;
  const el = $('#ticker');
  const counts = {};
  const nums = {};
  $$('[data-k]', el).forEach((b) => {
    nums[b.dataset.k] = b;
    counts[b.dataset.k] = 0;
  });
  const dirty = new Set();
  let queued = false;
  const flush = () => {
    queued = false;
    dirty.forEach((k) => {
      const b = nums[k];
      const lbl = b.nextElementSibling;
      b.textContent = counts[k];
      lbl.textContent = counts[k] === 1 ? lbl.dataset.one : lbl.dataset.many;
      b.animate([{ transform: 'translateY(-3px) scale(1.2)', color: 'var(--red-d)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    });
    dirty.clear();
  };
  return (type) => {
    if (!(type in counts)) return;
    counts[type]++;
    dirty.add(type);
    if (!queued) {
      queued = true;
      requestAnimationFrame(flush);
    }
  };
}

// Day or night: always starts in day, unless the visitor picked night before
function initNight() {
  const btn = $('#night');
  let on = store.get('town-night') === '1';
  const set = (v, byUser) => {
    on = v;
    $('#town').classList.toggle('is-night', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Switch the town to day' : 'Switch the town to night';
    if (town) town.setNight(on);
    if (!byUser) return;
    store.set('town-night', on ? '1' : '0');
    play('chime');
    if (town && !reduced && scrollY < innerHeight * 0.5) town.say(on ? 'Lights on! The town looks cosy at night.' : 'Good morning, town!');
  };
  set(on, false);
  btn.addEventListener('click', () => set(!on, true));
  return { isOn: () => on };
}

// ---------- project panel ----------
let openIdx = -1;
let returnFocus = null;

function countUp(el, value, delay = 0.15) {
  const m = /^(\D*)(\d+)(.*)$/.exec(value);
  if (!m || reduced || !hasGsap || +m[2] === 0) {
    el.textContent = value;
    return;
  }
  const [, pre, num, post] = m;
  const o = { v: 0 };
  el.textContent = pre + '0' + post;
  gsap.to(o, { v: +num, duration: 1, delay, ease: 'power2.out', onUpdate: () => (el.textContent = pre + Math.round(o.v) + post) });
}

function openStop(i, opener) {
  if (i < 0) return;
  const panel = $('#panel');
  const wasOpen = openIdx >= 0;
  openIdx = (i + STOPS.length) % STOPS.length;
  const s = STOPS[openIdx];
  const [c, ink] = TINT[s.building];
  if (opener) returnFocus = opener;
  const card = $('.panel-card', panel);
  card.style.setProperty('--pc', c);
  card.style.setProperty('--pci', ink);
  $('#p-place').textContent = s.place;
  $('#p-place').style.cssText = `--c:${c};color:${ink}`;
  $('#p-count').textContent = `${pad(openIdx + 1)} / ${pad(STOPS.length)}`;
  $('#p-kind').textContent = s.kind;
  $('#p-title').textContent = s.title;
  const badge = $('#p-badge');
  badge.hidden = !s.badge;
  badge.innerHTML = s.badge ? `<span aria-hidden="true">★</span> ${esc(s.badge)}` : '';
  $('#p-line').textContent = s.line;
  const stats = $('#p-stats');
  stats.hidden = !s.stats;
  stats.innerHTML = (s.stats || []).map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join('');
  $$('b', stats).forEach((b, k) => countUp(b, s.stats[k][0], 0.25));
  $('#p-text').textContent = s.text;
  $('#p-how').hidden = !s.flow;
  $('#p-flow').innerHTML = (s.flow || []).map((f, k) => `<li style="--i:${k}"><span>${k + 1}</span>${esc(f)}</li>`).join('');
  $('#p-points').innerHTML = s.points.map((p) => `<li>${esc(p)}</li>`).join('');
  $('#p-stack').innerHTML = s.stack.map((t) => `<li>${esc(t)}</li>`).join('');
  const repo = $('#p-repo');
  repo.href = repoOf(s);
  repo.textContent = s.repo ? 'View the code' : 'See my GitHub';
  card.scrollTop = 0;
  panel.classList.add('is-open');
  panel.removeAttribute('inert');
  panel.setAttribute('aria-hidden', 'false');
  $('#town').classList.add('is-open');
  $$('#dock button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.stop === openIdx)));
  // keep the active chip in view inside the dock without moving the page
  const dock = $('#dock');
  const dockBtn = $(`[data-stop="${openIdx}"]`, dock);
  if (dockBtn && dock.scrollWidth > dock.clientWidth) {
    dock.scrollTo({ left: dockBtn.offsetLeft - dock.clientWidth / 2 + dockBtn.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  }
  if (town) {
    town.focus(s.building);
    homeShift();
  }
  if (hasGsap && !reduced) {
    // clear only what GSAP set: the flow steps keep their --i for the CSS animation
    if (wasOpen) gsap.fromTo('#panel .panel-card > *', { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.fromTo('#p-stats li', { y: 18, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.07, delay: wasOpen ? 0.12 : 0.3, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    gsap.fromTo('#p-flow li', { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.06, delay: wasOpen ? 0.2 : 0.4, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  play(wasOpen ? 'pop' : 'whoosh');
  if (opener && opener.matches(':focus-visible')) $('#p-close').focus({ preventScroll: true });
}

function closePanel() {
  if (openIdx < 0) return;
  const panel = $('#panel');
  openIdx = -1;
  panel.classList.remove('is-open');
  panel.setAttribute('inert', '');
  panel.setAttribute('aria-hidden', 'true');
  $('#town').classList.remove('is-open');
  $$('#dock button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (town) {
    town.unfocus();
    homeShift();
  }
  play('back');
  if (returnFocus && panel.contains(document.activeElement)) returnFocus.focus({ preventScroll: true });
}

function initTownUI() {
  const dock = $('#dock');
  dock.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-stop]');
    if (!b) return;
    const i = +b.dataset.stop;
    if (i === openIdx) closePanel();
    else openStop(i, b);
  });
  // fade whichever end of the dock still has chips hidden behind it
  const edges = () => {
    const max = dock.scrollWidth - dock.clientWidth;
    dock.style.setProperty('--fl', dock.scrollLeft > 2 ? '26px' : '0px');
    dock.style.setProperty('--fr', dock.scrollLeft < max - 2 ? '26px' : '0px');
  };
  dock.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(dock);
  $('#tags').addEventListener('click', (e) => {
    const t = e.target.closest('.tag');
    if (t) openStop(keyIndex(t.dataset.key));
  });
  $('#tour').addEventListener('click', (e) => openStop(0, e.currentTarget));
  $('#p-close').addEventListener('click', closePanel);
  $('#p-prev').addEventListener('click', () => openStop(openIdx - 1));
  $('#p-next').addEventListener('click', () => openStop(openIdx + 1));
  $$('[data-turn]').forEach((b) => b.addEventListener('click', () => {
    if (town) town.turn(+b.dataset.turn);
    play('tick');
  }));
  $('#town-canvas').addEventListener('pointerdown', () => $('#town').classList.add('is-touched'), { once: true });
  addEventListener('keydown', (e) => {
    if (openIdx < 0 || typing(e)) return;
    if (e.key === 'Escape') closePanel();
    if (e.key === 'ArrowRight') openStop(openIdx + 1);
    if (e.key === 'ArrowLeft') openStop(openIdx - 1);
  });
  // "Visit" buttons anywhere on the page fly back up to the town
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-visit], [data-visit-key]');
    if (!b) return;
    const i = b.dataset.visit !== undefined ? +b.dataset.visit : keyIndex(b.dataset.visitKey);
    scrollToY(0, () => openStop(i));
  });
}

// ---------- scrolling ----------
function scrollToY(target, done) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, onComplete: () => done && done() });
  } else {
    const el = typeof target === 'number' ? null : target;
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    else scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    if (done) setTimeout(done, reduced ? 0 : 800);
  }
}

function initNav() {
  const nav = $('#nav');
  const burger = $('#burger');
  const setMenu = (open) => {
    nav.classList.toggle('is-menu', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-menu')));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    if (id === 'town') closePanel();
    scrollToY(id === 'town' ? 0 : el);
  });
  // highlight the section in view
  const links = $$('.nav-links a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-on', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach((s) => io.observe(s));
  // tuck the nav away while scrolling down through the content
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const down = y > lastY + 2;
    const up = y < lastY - 2;
    if (down && y > innerHeight * 0.7 && !nav.classList.contains('is-menu')) nav.classList.add('is-tucked');
    else if (up || y < innerHeight * 0.5) nav.classList.remove('is-tucked');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });

  // sound toggle
  const btn = $('#sound');
  const label = (on) => {
    btn.setAttribute('aria-pressed', String(on));
    $('.sound-txt', btn).textContent = on ? 'Sound on' : 'Sound off';
  };
  if (soundWanted()) {
    label(true);
    addEventListener('pointerdown', () => btn.getAttribute('aria-pressed') === 'true' && setSound(true), { once: true });
  }
  btn.addEventListener('click', () => {
    const on = setSound(btn.getAttribute('aria-pressed') !== 'true');
    label(on);
    play('chime');
  });
}

// ---------- work filters, card tilt, magnetic buttons ----------
function initFilters() {
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-filter]');
    if (!b) return;
    const f = b.dataset.filter;
    $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const shown = [];
    $$('#workshop .job').forEach((j) => {
      const on = f === 'All' || j.dataset.cat === f;
      j.classList.toggle('is-out', !on);
      if (on) shown.push(j);
    });
    play('filter');
    if (hasGsap && !reduced) gsap.fromTo(shown, { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.04, ease: 'back.out(1.6)', clearProps: 'all' });
    if (hasGsap) ScrollTrigger.refresh();
  });
}

function initTilt() {
  if (reduced || !finePointer) return;
  $$('.bp').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

function initMagnets() {
  if (reduced || !finePointer) return;
  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => (b.style.translate = ''));
  });
}

// ---------- ribbons that speed up with the scroll ----------
function initRibbons() {
  const unit = (items) => items.map((t) => `<span>${esc(t)}</span><i>✦</i>`).join('');
  const rows = [[$('#rb-1'), marquee.tools, -1], [$('#rb-2'), marquee.words, 1]].map(([el, items, dir]) => ({ el, items, dir, x: 0, w: 1 }));
  const measure = () => {
    rows.forEach((r) => {
      r.el.innerHTML = `<div class="rb-unit">${unit(r.items)}</div>`;
      const u = r.el.firstElementChild;
      // one unit must be wider than the screen so two of them can loop
      for (let n = 1; u.offsetWidth < r.el.parentElement.offsetWidth * 1.05 && n < 12; n++) u.insertAdjacentHTML('beforeend', unit(r.items));
      r.el.append(u.cloneNode(true));
      r.w = u.offsetWidth || 1;
      r.x = r.dir > 0 ? -r.w * 0.5 : -r.w * 0.25;
      r.el.style.transform = `translate3d(${r.x}px,0,0)`;
    });
  };
  measure();
  if (reduced || !hasGsap) return measure;
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe($('.ribbons'));
  let lastW = innerWidth;
  let timer = 0;
  addEventListener('resize', () => {
    if (innerWidth === lastW) return;
    lastW = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(measure, 150);
  });
  let lastY = scrollY;
  let sign = 1;
  let boost = 0;
  let skew = 0;
  gsap.ticker.add((time, dtMs) => {
    const dt = Math.min(0.05, dtMs / 1000);
    const y = scrollY;
    const v = (y - lastY) / Math.max(dt, 0.001);
    lastY = y;
    if (Math.abs(v) > 30) sign = v > 0 ? 1 : -1;
    boost += (Math.min(3000, Math.abs(v)) - boost) * 0.08;
    skew += (gsap.utils.clamp(-9, 9, -v / 260) - skew) * 0.1;
    if (!visible) return;
    rows.forEach((r) => {
      r.x += r.dir * sign * (55 + boost * 0.14) * dt;
      if (r.x <= -r.w) r.x += r.w;
      else if (r.x > 0) r.x -= r.w;
      r.el.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0)`;
      r.el.style.setProperty('--sk', skew.toFixed(2) + 'deg');
    });
  });
  return measure;
}

// ---------- "How I ship": pinned, sideways on big screens ----------
function initShip() {
  const sec = $('#ship');
  const track = $('#ship-track');
  const parcel = $('#parcel');
  const stations = $$('.station', track);
  if (!hasGsap || reduced) return;
  gsap.matchMedia().add('(min-width: 900px)', () => {
    sec.classList.add('is-pinned');
    let lit = -1;
    const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const light = (self) => {
      const p = parcel.getBoundingClientRect();
      const x = p.left + p.width / 2;
      let n = -1;
      stations.forEach((st, i) => {
        const on = st.getBoundingClientRect().left < x + 12;
        st.classList.toggle('is-on', on);
        if (on) n = i;
      });
      if (n > lit && self) play('tick');
      lit = n;
      if (self && self.getVelocity) parcel.style.rotate = `${gsap.utils.clamp(-14, 14, self.getVelocity() / 240).toFixed(1)}deg`;
    };
    // light() runs on every rendered frame of the tween, so stations keep
    // lighting up while the scrub is still catching up with the scroll
    gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      // `this` is the tween; it can render before gsap.to() returns
      onUpdate() {
        light(this.scrollTrigger);
      },
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => light(),
      },
    });
    return () => {
      sec.classList.remove('is-pinned');
      stations.forEach((s) => s.classList.remove('is-on'));
      parcel.style.rotate = '';
    };
  });
}

// ---------- toolbox ----------
function initToolbox() {
  const list = $('#stickers');
  const board = initBoard(list, { reduced, onPick: () => play('pick'), onDrop: () => play('drop') });
  $('#board-reset').addEventListener('click', () => {
    board.tidy();
    play('chime');
  });
  $('#legend').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-group]');
    if (!b) return;
    const g = b.dataset.group;
    $$('#legend button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#board').classList.toggle('is-filtered', !!g);
    $$('.sticker', list).forEach((s) => s.classList.toggle('is-match', s.dataset.group === g));
    play('filter');
  });
}

// ---------- "Beat my Lambda" ----------
function initGame() {
  const grid = $('#g-grid');
  const N = 9;
  grid.innerHTML = Array.from({ length: N }, (_, i) => `<li><button class="bkt" type="button" data-i="${i}" disabled aria-label="Bucket ${i + 1}, private">
      <span class="bkt-n" aria-hidden="true">${i + 1}</span>
      <span class="bkt-art" aria-hidden="true"><i class="bkt-lid"></i><i class="bkt-body"></i></span>
      <span class="bkt-tag" aria-hidden="true">private</span>
    </button></li>`).join('');
  const btns = $$('.bkt', grid);
  const tags = btns.map((b) => $('.bkt-tag', b));
  const cells = btns.map(() => ({ s: 'idle', at: 0, until: 0 }));
  const box = $('#game');
  const startBtn = $('#g-start');
  const msg = $('#g-msg');
  const fill = $('#g-fill');
  const secEl = $('#g-sec');
  const out = { locked: $('#g-locked'), leaked: $('#g-leaked'), best: $('#g-best') };
  const ROUND = game.seconds * 1000;
  const LABEL = { idle: 'private', public: 'public!', locked: 'locked', leak: 'leaked' };
  let best = +store.get('town-lambda-best') || 0;
  let running = false;
  let countdown = 0;
  let t0 = 0;
  let raf = 0;
  let nextAt = 0;
  let locked = 0;
  let leaked = 0;
  let reacts = [];
  out.best.textContent = best;
  secEl.textContent = (ROUND / 1000).toFixed(1);

  const set = (i, s, now = performance.now()) => {
    const c = cells[i];
    c.s = s;
    c.at = now;
    const b = btns[i];
    b.classList.toggle('is-public', s === 'public');
    b.classList.toggle('is-locked', s === 'locked');
    b.classList.toggle('is-leak', s === 'leak');
    tags[i].textContent = LABEL[s];
    b.setAttribute('aria-label', `Bucket ${i + 1}, ${s === 'public' ? 'public, lock it' : LABEL[s]}`);
  };
  const bump = (el, v) => {
    el.textContent = v;
    if (!reduced) el.animate([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  };

  function begin() {
    running = true;
    locked = 0;
    leaked = 0;
    reacts = [];
    out.locked.textContent = '0';
    out.leaked.textContent = '0';
    const hadFocus = document.activeElement === startBtn;
    btns.forEach((b, i) => {
      b.disabled = false;
      set(i, 'idle');
    });
    startBtn.disabled = true;
    startBtn.textContent = 'Round on…';
    if (hadFocus) btns[4].focus();
    box.classList.add('is-on');
    msg.textContent = 'Go! Lock every bucket that goes public.';
    t0 = performance.now();
    nextAt = t0 + 250;
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || countdown) return;
    let n = 3;
    msg.textContent = 'Ready… 3';
    play('tick');
    countdown = setInterval(() => {
      n--;
      if (n > 0) {
        msg.textContent = `Ready… ${n}`;
        play('tick');
        return;
      }
      clearInterval(countdown);
      countdown = 0;
      begin();
    }, 650);
  }

  function loop(now) {
    if (!running) return;
    const el = now - t0;
    const k = Math.min(1, el / ROUND);
    fill.style.transform = `scaleX(${(1 - k).toFixed(4)})`;
    secEl.textContent = (Math.max(0, ROUND - el) / 1000).toFixed(1);
    let pub = 0;
    cells.forEach((c, i) => {
      if (c.s === 'public') {
        if (now > c.until) {
          set(i, 'leak', now);
          leaked++;
          bump(out.leaked, leaked);
          play('drop');
        } else pub++;
      } else if ((c.s === 'locked' && now - c.at > 420) || (c.s === 'leak' && now - c.at > 700)) set(i, 'idle', now);
    });
    // it gets busier as the clock runs down
    if (now >= nextAt && pub < (k < 0.35 ? 2 : 3) && el < ROUND - 400) {
      const free = cells.map((c, i) => (c.s === 'idle' ? i : -1)).filter((i) => i >= 0);
      if (free.length) {
        const i = free[(Math.random() * free.length) | 0];
        set(i, 'public', now);
        cells[i].until = now + 1800 - 850 * k;
      }
      nextAt = now + (950 - 500 * k) * (0.7 + Math.random() * 0.6);
    }
    if (el >= ROUND) end(false);
    else raf = requestAnimationFrame(loop);
  }

  function lock(i) {
    if (!running || !cells[i] || cells[i].s !== 'public') return;
    const now = performance.now();
    reacts.push(now - cells[i].at);
    set(i, 'locked', now);
    locked++;
    bump(out.locked, locked);
    play('pop');
  }

  function end(stopped) {
    running = false;
    cancelAnimationFrame(raf);
    box.classList.remove('is-on');
    const hadFocus = grid.contains(document.activeElement);
    btns.forEach((b, i) => {
      set(i, 'idle');
      b.disabled = true;
    });
    startBtn.disabled = false;
    startBtn.textContent = 'Play again';
    if (hadFocus) startBtn.focus();
    if (stopped) {
      fill.style.transform = '';
      secEl.textContent = (ROUND / 1000).toFixed(1);
      msg.textContent = 'The round stopped while you were away. Try again?';
      return;
    }
    secEl.textContent = '0.0';
    const avg = reacts.length ? Math.round(reacts.reduce((a, b) => a + b, 0) / reacts.length) : 0;
    const isBest = locked > best;
    if (isBest) {
      best = locked;
      store.set('town-lambda-best', String(best));
      bump(out.best, best);
    }
    let verdict = 'Some data got out.';
    if (!locked) verdict = 'The buckets won this round.';
    else if (!leaked) verdict = 'Zero leaks. You would make a great Lambda.';
    else if (locked >= leaked * 3) verdict = 'Quick hands!';
    msg.textContent = `${isBest ? 'New best! ' : ''}You locked ${locked} and leaked ${leaked}${avg ? `, about ${avg} ms per lock` : ''}. ${verdict} ${game.lambda}`;
    play(isBest ? 'chime' : 'back');
  }

  // pointerdown is quicker than click on touch screens; keyboard clicks have detail 0
  grid.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.bkt');
    if (b) lock(+b.dataset.i);
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.bkt');
    if (b && e.detail === 0) lock(+b.dataset.i);
  });
  addEventListener('keydown', (e) => {
    if (!running || e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= N) {
      e.preventDefault();
      lock(n - 1);
    }
  });
  startBtn.addEventListener('click', start);
  document.addEventListener('visibilitychange', () => document.hidden && running && end(true));
}

// ---------- journey road ----------
function initRoad() {
  const road = $('#road');
  const svg = $('#road-svg');
  const base = $('#road-base');
  const done = $('#road-done');
  const token = $('#token');
  const stops = $$('.stop', road);
  let len = 0;
  let progress = reduced || !hasGsap ? 1 : 0;
  let marks = [];

  function place() {
    if (!len) return;
    const at = Math.max(0.001, progress) * len;
    done.style.strokeDashoffset = String(len - at);
    const p = done.getPointAtLength(at);
    token.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    stops.forEach((s, i) => s.classList.toggle('is-here', at >= marks[i] - 4));
  }

  function draw() {
    const box = road.getBoundingClientRect();
    if (!box.width) return;
    const pts = $$('.space', road).map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    if (!pts.length) return;
    svg.setAttribute('viewBox', `0 0 ${box.width.toFixed(0)} ${box.height.toFixed(0)}`);
    // stay inside the middle column so the road never runs under a card
    const bulge = narrow.matches ? 18 : 62;
    // one gentle S-bend between each pair of squares, alternating sides
    const parts = [`M${pts[0][0]} ${pts[0][1] - 70} L${pts[0][0]} ${pts[0][1]}`];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const side = i % 2 ? 1 : -1;
      const dy = y1 - y0;
      parts.push(`C${x0 + side * bulge} ${y0 + dy * 0.35} ${x1 + side * bulge} ${y1 - dy * 0.35} ${x1} ${y1}`);
    }
    const last = pts[pts.length - 1];
    const d = `${parts.join(' ')} L${last[0]} ${last[1] + 70}`;
    base.setAttribute('d', d);
    done.setAttribute('d', d);
    len = done.getTotalLength();
    // distance along the road at which each square is reached
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.append(probe);
    marks = pts.map((_, i) => {
      probe.setAttribute('d', parts.slice(0, i + 1).join(' '));
      return probe.getTotalLength();
    });
    probe.remove();
    done.style.strokeDasharray = String(len);
    place();
  }

  new ResizeObserver(draw).observe(road);
  draw();
  if (hasGsap && !reduced) {
    ScrollTrigger.create({
      trigger: road,
      start: 'top 65%',
      end: 'bottom 55%',
      scrub: 0.6,
      onUpdate: (self) => {
        progress = self.progress;
        place();
      },
    });
  }
  return draw;
}

// ---------- reveals ----------
// Big headings arrive word by word; <mark> highlights travel as one word.
function splitHeadings() {
  if (!hasGsap || reduced) return;
  $$('.big').forEach((h) => {
    const parts = [];
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) {
            parts.push(document.createTextNode(t));
            return;
          }
          const s = document.createElement('span');
          s.className = 'sw';
          s.textContent = t;
          parts.push(s);
        });
      } else if (n.nodeType === 1) {
        n.classList.add('sw');
        parts.push(n);
      }
    });
    h.replaceChildren(...parts);
    h.classList.remove('rv');
    const words = $$('.sw', h);
    gsap.set(words, { yPercent: 80, opacity: 0, rotation: () => gsap.utils.random(-12, 12) });
    ScrollTrigger.create({
      trigger: h,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.75, stagger: 0.045, ease: 'back.out(1.9)', clearProps: 'transform,opacity' }),
    });
  });
}

function initMotion() {
  if (!hasGsap || reduced) return;
  const rv = $$('.rv');
  gsap.set(rv, { opacity: 0, y: 46, rotation: () => gsap.utils.random(-4, 4) });
  ScrollTrigger.batch(rv, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, rotation: 0, duration: 0.8, stagger: 0.07, ease: 'back.out(1.5)', clearProps: 'transform,opacity' }),
  });
  $$('.stat b[data-count]').forEach((b) => {
    const n = +b.dataset.count;
    const suffix = b.dataset.suffix || '';
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: b,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => (b.textContent = Math.round(o.v) + suffix) }),
    });
    b.textContent = '0' + suffix;
  });
  $$('.bp-stats').forEach((list) => {
    const bs = $$('b', list);
    const vals = bs.map((b) => b.textContent);
    ScrollTrigger.create({
      trigger: list,
      start: 'top 92%',
      once: true,
      onEnter: () => bs.forEach((b, i) => countUp(b, vals[i], 0.35 + i * 0.1)),
    });
  });
}

function heroIntro() {
  if (!hasGsap || reduced) return;
  const tl = gsap.timeline({ defaults: { ease: 'back.out(1.7)' } });
  tl.from('#title .w', { y: 80, opacity: 0, rotation: () => gsap.utils.random(-14, 14), scale: 0.6, duration: 0.8, stagger: 0.07, clearProps: 'transform,opacity' }, 0.25)
    .from('.kicker', { y: -20, opacity: 0, duration: 0.6, clearProps: 'transform,opacity' }, 0.2)
    .from('.lede, .cta, .ticker', { y: 24, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.75)
    .from('.bar', { y: 60, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' }, 0.9)
    .from('.nav', { autoAlpha: 0, duration: 0.6, ease: 'power2.out', clearProps: 'opacity,visibility' }, 0.4);
}

// ---------- contact ----------
function initContact() {
  const form = $('#msg-form');
  const status = $('#msg-status');
  const card = $('#postcard');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = ['msg-body', 'msg-name', 'msg-email'].map((id) => $('#' + id));
    let bad = null;
    fields.forEach((f) => {
      const ok = f.value.trim() && f.checkValidity();
      f.setAttribute('aria-invalid', String(!ok));
      if (!ok && !bad) bad = f;
    });
    if (bad) {
      status.textContent = bad.id === 'msg-email' && bad.value.trim() ? 'That email address looks off. Mind checking it?' : 'A postcard needs a message, your name and an email to reply to.';
      status.classList.add('is-bad');
      bad.focus();
      return;
    }
    status.classList.remove('is-bad');
    const [body, name, email] = fields.map((f) => f.value.trim());
    const subject = `Postcard from ${name}`;
    const text = `${body}\n\nFrom: ${name}\nReply to: ${email}`;
    const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    card.classList.remove('is-sent');
    void card.offsetWidth;
    card.classList.add('is-sent');
    play('stamp');
    status.textContent = `Stamped! Your mail app should open now. If it doesn't, write to ${profile.email}.`;
    setTimeout(() => {
      try { location.href = href; } catch (err) { /* the link above still works */ }
    }, reduced ? 0 : 450);
  });
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
}

function initClock() {
  const el = $('#ist');
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return;
  }
  const tick = () => (el.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 30000);
}

// ---------- boot ----------
function boot() {
  renderAll();
  splitTitle();
  night = initNight();
  ticker = makeTicker();
  initTownUI();
  initNav();
  initFilters();
  initToolbox();
  initGame();
  initContact();
  initClock();
  // the pin goes first so every trigger below it measures with its spacer
  initShip();
  const redraw = initRoad();
  splitHeadings();
  initMotion();
  const remeasure = initRibbons();
  initTilt();
  initMagnets();
  initRotator();

  if (hasGsap && !reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  const ready = runLoader(buildTown, () => {
    if (lenis) lenis.start();
    heroIntro();
    ready.then(startTown);
  });

  document.fonts?.ready.then(() => {
    redraw();
    remeasure();
    if (hasGsap) ScrollTrigger.refresh();
  });
}

boot();
