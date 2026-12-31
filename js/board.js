// The toolbox board: skill stickers you can pick up and throw.
// Stickers start in a tidy wrapped layout; once live they are
// absolutely positioned and moved with a little inertia physics.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const backOut = (t) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

export function initBoard(list, { reduced = false, onPick = () => {}, onDrop = () => {} } = {}) {
  const items = [...list.children];
  let bodies = [];
  let W = 0;
  let H = 0;
  let raf = 0;
  let visible = false;
  let last = 0;
  let popped = false;
  let z = 1;

  function apply(b) {
    b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.rot.toFixed(2)}deg) scale(${b.s.toFixed(3)})`;
  }

  // Measure the tidy flex layout, then switch to free positioning.
  function layout(pop) {
    list.classList.remove('is-live');
    list.style.height = '';
    items.forEach((el) => {
      el.style.transform = '';
      el.style.zIndex = '';
      list.append(el);
    });
    // offsets ignore transforms, so a board mid reveal-animation measures true
    const rects = items.map((el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }));
    const bottom = Math.max(...rects.map((r) => r.y + r.h));
    W = list.clientWidth;
    H = Math.max(list.clientHeight, bottom + 90);
    const now = performance.now();
    const old = bodies;
    bodies = items.map((el, i) => {
      const r = rects[i];
      const prev = old[i];
      return {
        el,
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        vx: 0,
        vy: 0,
        rot: prev ? prev.rot : (Math.random() - 0.5) * 12,
        held: false,
        // hidden until the board first scrolls into view, then they pop in
        s: (pop || !popped) && !reduced ? 0 : 1,
        born: now + i * 22,
      };
    });
    list.style.height = H + 'px';
    list.classList.add('is-live');
    bodies.forEach(apply);
    if (pop && !reduced) wake();
  }

  function wake() {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  function step(now) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    let busy = false;
    const drag = Math.pow(0.08, dt);
    for (const b of bodies) {
      if (b.s < 1) {
        const k = clamp((now - b.born) / 520, 0, 1);
        b.s = k >= 1 ? 1 : Math.max(0.0001, backOut(k));
        busy = true;
      }
      if (!b.held && (Math.abs(b.vx) > 4 || Math.abs(b.vy) > 4)) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vx * dt * 0.06;
        if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * 0.6; }
        if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * 0.6; }
        if (b.x + b.w > W) { b.x = W - b.w; b.vx = -Math.abs(b.vx) * 0.6; }
        if (b.y + b.h > H) { b.y = H - b.h; b.vy = -Math.abs(b.vy) * 0.6; }
        b.vx *= drag;
        b.vy *= drag;
        busy = true;
      } else if (!b.held) {
        b.vx = b.vy = 0;
      }
      apply(b);
    }
    if (busy) raf = requestAnimationFrame(step);
  }

  bodies = [];
  items.forEach((el, i) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const b = bodies[i];
      if (!b) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const box = list.getBoundingClientRect();
      b.held = true;
      b.gx = e.clientX - box.left - b.x;
      b.gy = e.clientY - box.top - b.y;
      b.samples = [[performance.now(), e.clientX, e.clientY]];
      b.vx = b.vy = 0;
      el.classList.add('is-held');
      el.style.zIndex = String(++z);
      onPick();
    });
    el.addEventListener('pointermove', (e) => {
      const b = bodies[i];
      if (!b || !b.held) return;
      const box = list.getBoundingClientRect();
      b.x = clamp(e.clientX - box.left - b.gx, -b.w * 0.3, W - b.w * 0.7);
      b.y = clamp(e.clientY - box.top - b.gy, -b.h * 0.3, H - b.h * 0.7);
      b.samples.push([performance.now(), e.clientX, e.clientY]);
      if (b.samples.length > 6) b.samples.shift();
      b.rot += (clamp((e.movementX || 0) * 0.8, -14, 14) - b.rot) * 0.08;
      apply(b);
    });
    const release = (e) => {
      const b = bodies[i];
      if (!b || !b.held) return;
      b.held = false;
      el.classList.remove('is-held');
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      const s = b.samples;
      const [t0, x0, y0] = s[0];
      const [t1, x1, y1] = s[s.length - 1];
      const span = Math.max(16, t1 - t0) / 1000;
      if (!reduced && performance.now() - t1 < 80) {
        b.vx = clamp((x1 - x0) / span, -2600, 2600);
        b.vy = clamp((y1 - y0) / span, -2600, 2600);
      }
      onDrop();
      wake();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  });

  let lastW = 0;
  const ro = new ResizeObserver(() => {
    const w = list.parentElement.getBoundingClientRect().width;
    if (Math.abs(w - lastW) < 2) return;
    lastW = w;
    layout(false);
  });
  ro.observe(list.parentElement);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !popped) appear();
    else if (visible) wake();
  }, { threshold: 0.25 });
  io.observe(list);

  // Pop the stickers in the first time the board is on screen
  function appear() {
    if (popped) return;
    popped = true;
    layout(true);
  }

  return {
    appear,
    tidy() {
      bodies.forEach((b) => (b.rot = (Math.random() - 0.5) * 12));
      layout(true);
    },
  };
}
