// ===== محرك حركة الرانواي والتنقل التلقائي =====
window.RunwayEngine = (function () {
  const KX = [1.2, .744, .496, .346, .235, .15, .085];
  const KF = [1.14, .89, .777, .704, .651, .616, .59];
  const KH = [1.18, .832, .574, .436, .334, .258, .19];
  const KB = [0, 0, 1.5, 4, 8, 12, 17];
  const KO = [1, 1, 1, 1, .86, .5, 0];

  const wrap = (x, n) => ((x % n) + n) % n;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  let W = 0, H = 0, base = 0, cardS = 0, side = false, dirty = true, p = 0, target = 0, last = 0;
  let stage, rail, roll, ring, wait, autoBtn, views, sizeModal, bagDrawer;
  let people = [], cards = [], N = 0;
  let calm = false, autoPlay = true, autoTimer = 0;
  let mx = 0, my = 0, cx = 0, cy = 0, down = false, sx = 0, st = 0, moved = 0, wheelT = 0;

  const first = () => roll.firstElementChild;
  const ratio = (i) => LOOKS[i].box[2] / LOOKS[i].box[3];

  function size() {
    if (!stage) return;
    W = stage.clientWidth;
    H = stage.clientHeight;
    if (!W || !H) return;
    base = H * 1.2;
    side = innerWidth <= 820;
    people.forEach((m, i) => {
      m.r = ratio(i);
      m.e.style.width = base * m.r + 'px';
      m.e.style.height = base + 'px';
    });
    cardS = side ? 160 : rail.clientHeight / 3;
    cards.forEach((c) => (c.style.height = side ? '100%' : cardS + 'px'));
    dirty = true;
  }

  function paint() {
    people.forEach((m, i) => {
      let d = wrap(i - p, N);
      if (d > N - 1) d -= N;
      const k = clamp(d + 1, 0, 6);
      const a = Math.floor(k), b = Math.min(6, a + 1), t = k - a;
      const mix = (A) => A[a] + (A[b] - A[a]) * t;

      const h = mix(KH) * H, s = h / base, w = h * m.r;
      const x = (1 - mix(KX)) * W - w / 2, y = mix(KF) * H - h;

      m.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      const f = mix(KB) / s, fs = f < .2 ? 'none' : `blur(${f.toFixed(1)}px)`, o = mix(KO).toFixed(3);
      if (fs !== m.f) { m.f = fs; m.e.style.filter = fs; }
      if (o !== m.o) { m.o = o; m.e.style.opacity = o; }
      m.e.style.zIndex = String(100 - Math.round(d * 10));
    });

    const all = cardS * cards.length;
    cards.forEach((c, i) => {
      let y = wrap(i * cardS - p * 2 * cardS, all);
      if (y > all - cardS) y -= all;
      c.style.transform = side ? `translate3d(${y.toFixed(1)}px,0,0)` : `translate3d(0,${y.toFixed(1)}px,0)`;
    });

    if (first()) {
      roll.style.transform = `translate3d(0,${(-wrap(p, N) * first().offsetHeight).toFixed(1)}px,0)`;
    }
  }

  function frame(now) {
    const dt = Math.min(50, now - last) || 16;
    last = now;
    const was = p;
    if (calm) p = target;
    else p += (target - p) * (1 - Math.exp(-dt * .0072));
    if (Math.abs(target - p) < .0004) p = target;
    if (p !== was || dirty) { dirty = false; paint(); }
    cx += (mx - cx) * .32;
    cy += (my - cy) * .32;
    ring.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    requestAnimationFrame(frame);
  }

  function restartAuto() {
    clearInterval(autoTimer);
    if (autoPlay) {
      autoTimer = setInterval(() => {
        if (!down && views.runway.classList.contains('active') && !sizeModal.classList.contains('open') && !bagDrawer.classList.contains('open')) {
          target = Math.round(target) + 1;
        }
      }, 4500);
    }
  }

  function init(refs) {
    stage = refs.stage;
    rail = refs.rail;
    roll = refs.roll;
    ring = refs.ring;
    wait = refs.wait;
    autoBtn = refs.autoBtn;
    views = refs.views;
    sizeModal = refs.sizeModal;
    bagDrawer = refs.bagDrawer;

    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    autoPlay = !calm;
    people = [...stage.querySelectorAll('.m')].map((e) => ({ e, r: 0, f: '', o: '' }));
    cards = [...rail.querySelectorAll('.card')];
    N = people.length;

    autoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      autoPlay = !autoPlay;
      autoBtn.textContent = autoPlay ? 'Pause' : 'Play';
      restartAuto();
    });

    const PULL = () => Math.max(150, W * .2);
    stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ring.classList.add('show'); });
    stage.addEventListener('pointerleave', () => ring.classList.remove('show'));
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      target = st - dx / PULL();
    });
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      down = true; sx = e.clientX; st = target; moved = 0;
      stage.setPointerCapture(e.pointerId); ring.classList.add('drag');
    });

    const release = (e) => {
      if (!down) return; down = false; ring.classList.remove('drag');
      if (moved < 6) {
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList && x.classList.contains('m'));
        if (hit) {
          let d = wrap(+(hit.dataset.i ?? 0) - target, N);
          d = Math.round(d);
          if (d > 0 && d < N) target = Math.round(target) + d;
        }
      } else {
        target = Math.round(target);
      }
      restartAuto();
    };

    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      target += clamp(e.deltaY + e.deltaX, -120, 120) / 420;
      clearTimeout(wheelT);
      wheelT = setTimeout(() => { target = Math.round(target); restartAuto(); }, 150);
    }, { passive: false });

    addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); target = Math.round(target) + 1; restartAuto(); }
      if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); target = Math.round(target) - 1; restartAuto(); }
    });

    addEventListener('resize', size);

    Promise.all(
      [SHEETS.models.src, SHEETS.pieces.src].map((src) => {
        const img = new Image(); img.src = src;
        return img.decode().catch(() => {});
      })
    ).then(() => document.fonts.ready).then(() => {
      size(); paint(); wait.classList.add('gone'); restartAuto();
    });

    size();
    requestAnimationFrame(frame);
  }

  return {
    init,
    size,
    getCurrentLookIndex: () => Math.round(wrap(target, N))
  };
})();