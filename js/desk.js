/* home desk: draggable scraps with inertia + parallax + reset */
(() => {
  const scraps = [...document.querySelectorAll("[data-drag]")];
  if (!scraps.length) return;

  const state = new Map();

  scraps.forEach((el) => {
    state.set(el, { dx: 0, dy: 0, vx: 0, vy: 0, dragging: false, px: 0, py: 0 });

    el.addEventListener("pointerdown", (e) => {
      const s = state.get(el);
      s.dragging = true;
      s.px = e.clientX;
      s.py = e.clientY;
      s.vx = 0; s.vy = 0;
      el.classList.add("is-dragging");
      document.body.classList.add("cursor-drag");
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    el.addEventListener("pointermove", (e) => {
      const s = state.get(el);
      if (!s.dragging) return;
      const nx = e.clientX - s.px;
      const ny = e.clientY - s.py;
      s.vx = nx; s.vy = ny;
      s.dx += nx; s.dy += ny;
      s.px = e.clientX; s.py = e.clientY;
      apply(el, s);
    });

    const release = () => {
      const s = state.get(el);
      if (!s.dragging) return;
      s.dragging = false;
      el.classList.remove("is-dragging");
      document.body.classList.remove("cursor-drag");
      inertia(el, s);
    };
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  });

  function apply(el, s, extraX = 0, extraY = 0) {
    el.style.transform = `translate(${s.dx + extraX}px, ${s.dy + extraY}px)`;
  }

  function inertia(el, s) {
    (function step() {
      if (s.dragging) return;
      s.vx *= 0.92;
      s.vy *= 0.92;
      if (Math.abs(s.vx) < 0.3 && Math.abs(s.vy) < 0.3) return;
      s.dx += s.vx;
      s.dy += s.vy;
      keepOnScreen(el, s);
      apply(el, s);
      requestAnimationFrame(step);
    })();
  }

  function keepOnScreen(el, s) {
    const r = el.getBoundingClientRect();
    if (r.left < -r.width * 0.6) { s.vx = Math.abs(s.vx); }
    if (r.right > innerWidth + r.width * 0.6) { s.vx = -Math.abs(s.vx); }
    if (r.top < -r.height * 0.4) { s.vy = Math.abs(s.vy); }
    if (r.bottom > innerHeight + r.height * 0.6) { s.vy = -Math.abs(s.vy); }
  }

  /* ——— subtle mouse parallax when idle ——— */
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
    let mx = 0, my = 0;
    addEventListener("pointermove", (e) => {
      mx = (e.clientX / innerWidth - 0.5) * 2;
      my = (e.clientY / innerHeight - 0.5) * 2;
    });
    (function drift() {
      scraps.forEach((el) => {
        const s = state.get(el);
        if (s.dragging) return;
        const depth = parseFloat(el.dataset.depth || 1);
        apply(el, s, mx * -7 * depth, my * -7 * depth);
      });
      requestAnimationFrame(drift);
    })();
  }

  /* ——— reset desk ——— */
  const reset = document.getElementById("reset-desk");
  if (reset) {
    reset.addEventListener("click", () => {
      scraps.forEach((el) => {
        const s = state.get(el);
        s.vx = 0; s.vy = 0;
        el.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)";
        s.dx = 0; s.dy = 0;
        apply(el, s);
        setTimeout(() => (el.style.transition = ""), 750);
      });
    });
  }
})();
