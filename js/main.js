/* shared: cursor, reveals, page transitions, hover previews */
(() => {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ——— custom cursor ——— */
  if (fine) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;

    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll("a, button, [data-drag]").forEach((el) => {
      el.addEventListener("pointerenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("pointerleave", () => document.body.classList.remove("cursor-hover"));
    });
  }

  /* ——— reveal on load / scroll ——— */
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }),
    { threshold: 0.12 }
  );
  reveals.forEach((el) => io.observe(el));

  /* ——— split hero title into letters ——— */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "ltr";
      s.textContent = ch;
      el.appendChild(s);
    });
  });

  /* ——— page transitions ——— */
  document.querySelectorAll('a[href$=".html"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const url = a.getAttribute("href");
      if (a.target === "_blank") return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => (location.href = url), 320);
    });
  });
  addEventListener("pageshow", () => document.body.classList.remove("is-leaving"));

  /* ——— copy buttons ——— */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
      } catch (e) {
        const r = document.createRange();
        r.selectNodeContents(btn);
      }
      const orig = btn.textContent;
      btn.textContent = "copied ✶";
      setTimeout(() => (btn.textContent = orig), 1600);
    });
  });

  /* ——— projects hover preview ——— */
  const preview = document.getElementById("preview");
  if (preview && fine) {
    const cards = preview.querySelectorAll("[data-preview-card]");
    let px = 0, py = 0, tx = 0, ty = 0, on = false;

    document.querySelectorAll("[data-preview]").forEach((row) => {
      row.addEventListener("pointerenter", () => {
        cards.forEach((c) =>
          c.classList.toggle("is-active", c.dataset.previewCard === row.dataset.preview)
        );
        preview.classList.add("is-on");
        on = true;
      });
      row.addEventListener("pointerleave", () => {
        preview.classList.remove("is-on");
        on = false;
      });
    });

    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });

    (function follow() {
      px += (tx - px) * 0.12;
      py += (ty - py) * 0.12;
      if (on || preview.classList.contains("is-on")) {
        preview.style.left = px + 24 + "px";
        preview.style.top = py - 100 + "px";
      }
      requestAnimationFrame(follow);
    })();
  }
})();
