// Nezeriya site: header state, mobile menu, scroll reveal, 3D tilt, particles, tabs.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".progress");

  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle("scrolled", y > 20);
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const burger = document.querySelector(".burger");
  burger && burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  // Reveal on scroll + rings + counters
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  document.querySelectorAll(".reveal, .ring, [data-count]").forEach((el) => io.observe(el));

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split(".")[1] || "").length;
    const suffix = el.innerHTML.replace(/^[\d.,\s]+/, "");
    if (reduce) return;
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 3));
      el.innerHTML = v.toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Spotlight on tiles
  document.querySelectorAll(".tile").forEach((t) => {
    t.addEventListener("pointermove", (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", `${e.clientX - r.left}px`);
      t.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  const coarse = matchMedia("(hover: none), (pointer: coarse)").matches;

  // Pause CSS animations of sections that are off screen (phones: battery + smooth scroll)
  if ("IntersectionObserver" in window) {
    const aio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("anim-off", !e.isIntersecting)), { rootMargin: "150px 0px" });
    document.querySelectorAll("main > section, main > div > section").forEach((s) => aio.observe(s));
  }

  // 3D tilt for cards marked [data-tilt] (mouse only: on touch it fights with scrolling)
  if (!reduce && !coarse) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const base = el.style.transform || "";
      const max = parseFloat(el.dataset.tilt) || 14;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `${base} rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
        el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
      });
      el.addEventListener("pointerleave", () => { el.style.transform = base; });
    });
  }

  // Phone screen: scale the 390px-wide app layout to the phone's screen
  const fitOne = (sc) => { const w = sc.clientWidth; if (w > 0) sc.style.setProperty("--k", (w / 390).toFixed(5)); };
  const screens = document.querySelectorAll(".screen.app");
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver((es) => es.forEach((e) => fitOne(e.target)));
    screens.forEach((sc) => ro.observe(sc));
  } else {
    addEventListener("resize", () => screens.forEach(fitOne));
    screens.forEach(fitOne);
  }

  // MacBook screen: scale the 1440px-wide desktop layout to the lid
  const macs = document.querySelectorAll(".mac-screen");
  const fitMac = (sc) => { const w = sc.clientWidth; if (w > 0) sc.style.setProperty("--k", (w / 1440).toFixed(5)); };
  if ("ResizeObserver" in window) { const mro = new ResizeObserver((es) => es.forEach((e) => fitMac(e.target))); macs.forEach((sc) => mro.observe(sc)); }
  else { addEventListener("resize", () => macs.forEach(fitMac)); macs.forEach(fitMac); }

  // Tabs
  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const buttons = root.querySelectorAll(".tabs button");
    const panels = root.querySelectorAll(".tab-panel");
    buttons.forEach((b, i) => b.addEventListener("click", () => {
      buttons.forEach((x) => x.classList.toggle("on", x === b));
      panels.forEach((p, j) => p.classList.toggle("on", j === i));
    }));
  });

  // Table of contents highlight
  const tocLinks = [...document.querySelectorAll(".toc a")];
  if (tocLinks.length) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          tocLinks.forEach((a) => a.classList.remove("on"));
          const a = map.get(e.target.id);
          a && a.classList.add("on");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); s && tio.observe(s); });
  }

  // Particle network behind the hero word
  const canvas = document.getElementById("particles");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, pts = [];
    const mouse = { x: -9999, y: -9999 };
    const resize = () => {
      dpr = Math.min(coarse ? 1.5 : 2, devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(coarse ? 40 : 110, (w * h) / (coarse ? 20000 : 14000)));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.4, lime: Math.random() < 0.25,
      }));
    };
    resize();
    let lastW = innerWidth;
    addEventListener("resize", () => { if (coarse && innerWidth === lastW) return; lastW = innerWidth; resize(); }); // phones fire resize when the URL bar hides
    let pOn = true, pRaf = 0, pLast = 0;
    new IntersectionObserver(([e]) => { pOn = e.isIntersecting; if (pOn && !pRaf) pRaf = requestAnimationFrame(tick); }).observe(canvas);
    // listen on the window: works even if another layer of the page sits above the hero (2026-12-08)
    addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { mouse.x = mouse.y = -9999; return; }
      mouse.x = x; mouse.y = y;
    }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    const tick = (t) => {
      pRaf = 0;
      if (!pOn || document.hidden) { if (document.hidden && pOn) setTimeout(() => { if (!pRaf) pRaf = requestAnimationFrame(tick); }, 500); return; }
      if (coarse && t - pLast < 32) { pRaf = requestAnimationFrame(tick); return; } // ~30 fps on phones
      pLast = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - d / 130) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = p.lime ? "rgba(255,255,255,.85)" : "rgba(160,165,175,.45)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      pRaf = requestAnimationFrame(tick);
    };
    pRaf = requestAnimationFrame(tick);
  }

  // Hero letters: subtle parallax with the pointer
  const word = document.querySelector(".hero-word");
  if (word && !reduce && !coarse) {
    const letters = [...word.children];
    document.querySelector(".hero").addEventListener("pointermove", (e) => {
      if (word.classList.contains("is-sliced")) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      letters.forEach((l, i) => {
        const k = (i - letters.length / 2) / letters.length;
        l.style.translate = `${x * 30 * (1 + k)}px ${y * 22 * (1 - k)}px`;
      });
    });
  }

  const year = document.querySelector("[data-year]");
  year && (year.textContent = new Date().getFullYear());
})();

// Language switcher: close on outside click / Escape
(() => {
  const d = document.querySelector("details.lang");
  if (!d) return;
  document.addEventListener("click", (e) => { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") d.open = false; });
})();

// Card page: rotating sphere of service pills
(() => {
  const root = document.querySelector(".sphere");
  if (!root) return;
  const names = root.dataset.items.split("|");
  const n = names.length, golden = Math.PI * (3 - Math.sqrt(5));
  const pts = names.map((name, i) => {
    const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
    const el = document.createElement("span"); el.textContent = name; root.appendChild(el);
    return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r };
  });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ay = 0, ax = -0.28, vy = 0.0026, target = 0.0026, R = 300, RX = 300, running = false;
  const size = () => { const box = root.parentElement, w = root.clientWidth || box.clientWidth, h = root.clientHeight || box.clientHeight || 600; R = Math.min(h * 0.44, 380); RX = Math.min(w * (w < 560 ? 0.33 : 0.44), R * 1.45); };
  size(); addEventListener("resize", size);
  if ("ResizeObserver" in window) new ResizeObserver(() => { size(); draw(); }).observe(root);
  root.parentElement.addEventListener("pointermove", (e) => {
    const r = root.getBoundingClientRect();
    target = 0.0026 + ((e.clientX - r.left) / r.width - 0.5) * 0.012;
  });
  root.parentElement.addEventListener("pointerleave", () => { target = 0.0026; });
  const draw = () => {
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    for (const p of pts) {
      const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy;
      const y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx;
      const d = (z2 + 1) / 2, s = 0.55 + d * 0.75;
      p.el.style.transform = `translate(-50%,-50%) translate3d(${x1 * RX}px,${y2 * R}px,0) scale(${s})`;
      p.el.style.opacity = (0.18 + d * 0.82).toFixed(3);
      p.el.style.filter = d < 0.45 ? `blur(${((0.45 - d) * 4).toFixed(2)}px)` : "none";
      p.el.style.zIndex = Math.round(d * 100);
    }
  };
  const tick = () => { if (!running) return; vy += (target - vy) * 0.04; ay += vy; draw(); requestAnimationFrame(tick); };
  draw();
  if (reduce) return;
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) requestAnimationFrame(tick); }).observe(root);
})();

// TON Connect demo "video": five scenes with chapters, play/pause and autoplay while visible.
(() => {
  const root = document.querySelector("[data-tcv]");
  if (!root) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SCENE = 5200, N = 5;
  const chapters = [...root.querySelectorAll(".tcv-chapters button")];
  const bars = chapters.map((b) => b.querySelector("u"));
  const time = root.querySelector(".tcv-time");
  const playBtn = root.querySelector(".tcv-play");
  let scene = 0, elapsed = 0, last = 0, playing = !reduce, visible = false, raf = 0;

  const fmt = (ms) => { const s = Math.floor(ms / 1000); return `00:${String(s).padStart(2, "0")}`; };
  const paint = () => {
    chapters.forEach((b, i) => {
      b.classList.toggle("on", i === scene);
      b.classList.toggle("done", i < scene);
      bars[i].style.width = i < scene ? "100%" : i === scene ? `${(elapsed / SCENE) * 100}%` : "0%";
    });
    time.textContent = fmt(scene * SCENE + elapsed);
  };
  const go = (i) => {
    scene = (i + N) % N; elapsed = 0;
    root.removeAttribute("data-scene");
    void root.offsetWidth; // restart the scene's CSS animations
    root.dataset.scene = scene;
    paint();
  };
  const tick = (t) => {
    raf = 0;
    if (!playing || !visible) return;
    elapsed += Math.min(100, t - (last || t)); last = t;
    if (elapsed >= SCENE) go(scene + 1); else paint();
    raf = requestAnimationFrame(tick);
  };
  const run = () => { if (playing && visible && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const setPlaying = (p) => {
    playing = p;
    root.classList.toggle("paused", !p);
    playBtn.setAttribute("aria-label", p ? "Pause" : "Play");
    run();
  };

  playBtn.addEventListener("click", () => setPlaying(!playing));
  chapters.forEach((b, i) => b.addEventListener("click", () => { go(i); run(); }));
  root.querySelector(".tcv-screen").addEventListener("click", () => setPlaying(!playing));
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; run(); }, { threshold: 0.35 }).observe(root);
  setPlaying(playing);
  go(0);
})();

// Cursor FX (2026-11-26): floating particles light up around the cursor and get blown away and swirled by
// it, plus a short silver tail with sparks when the mouse moves. No ring. Desktop only.
(() => {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  const cv = document.createElement("canvas");
  cv.className = "cfx-canvas";
  cv.setAttribute("aria-hidden", "true");
  document.body.append(cv);
  const ctx = cv.getContext("2d");

  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  const TAIL = 140;                      // ms of movement kept in the tail
  const P = { x: -99, y: -99, in: false };
  const S = { x: -99, y: -99, a: 0 };          // smoothed lens position and visibility
  const R = 170;
  const motes = [], field = { w: 0, h: 0, sy: scrollY, lx: -99, ly: -99 };
  const seed = () => {
    field.w = W; field.h = H; motes.length = 0;
    const n = Math.min(1400, Math.round(W * H / 620));
    for (let i = 0; i < n; i++) {
      const hx = Math.random() * W, hy = Math.random() * H;
      motes.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, ph: Math.random() * 6.28, sp: .01 + Math.random() * .025,
        am: 4 + Math.random() * 10, r: .7 + Math.random() * 1.5, b: Math.random() });
    }
  };
  const pts = [], sparks = [];
  let raf = 0, last = 0, px = 0, py = 0;
  const rand = (a, b) => a + Math.random() * (b - a);

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (!P.in) { P.in = true; px = S.x = field.lx = e.clientX; py = S.y = field.ly = e.clientY; }
    P.x = e.clientX; P.y = e.clientY;
    pts.push({ x: P.x, y: P.y, t: now });
    const sp = Math.hypot(P.x - px, P.y - py);
    if (sp > 14 && sparks.length < 30 && Math.random() < Math.min(.7, sp / 60)) {
      sparks.push({ x: P.x, y: P.y, vx: (px - P.x) * .05 + rand(-.6, .6), vy: (py - P.y) * .05 + rand(-.6, .6), life: 1, r: rand(.6, 1.4) });
    }
    px = P.x; py = P.y;
    wake();
  }, { passive: true });
  const leave = () => { P.in = false; };
  document.documentElement.addEventListener("pointerleave", leave);
  addEventListener("blur", leave);
  addEventListener("scroll", () => wake(), { passive: true });


  function frame(t) {
    raf = 0;
    const dt = Math.min(3, (t - (last || t)) / 16.67); last = t;
    const ease = (k) => 1 - Math.pow(1 - k, dt);

    ctx.clearRect(0, 0, W, H);
    const now = performance.now();

    // particles: a loose field of motes that drift on their own, light up near the cursor,
    // get blown away from it and swirled along its motion, then float back
    S.x += (P.x - S.x) * ease(.25); S.y += (P.y - S.y) * ease(.25);
    S.a += ((P.in ? 1 : 0) - S.a) * ease(.1);
    if (field.w !== W || field.h !== H) seed();
    const sx = scrollY - field.sy; field.sy = scrollY;
    const mvx = (S.x - field.lx) / dt, mvy = (S.y - field.ly) / dt; field.lx = S.x; field.ly = S.y;
    ctx.fillStyle = "#fff";
    for (const q of motes) {
      q.hy -= sx; if (q.hy < -30) q.hy += H + 60; else if (q.hy > H + 30) q.hy -= H + 60;
      q.ph += q.sp * dt;
      const tx = q.hx + Math.cos(q.ph) * q.am, ty = q.hy + Math.sin(q.ph * 1.3) * q.am;
      const dx = q.x - S.x, dy = q.y - S.y, d2 = dx * dx + dy * dy;
      if (d2 < R * R && S.a > .01) {
        const d = Math.sqrt(d2) + 1, k = 1 - d / R;
        const f = k * k * 2.2 * S.a;
        q.vx += (dx / d * f + mvx * k * .05 + -dy / d * k * .35) * dt;   // push out + drag along + slight swirl
        q.vy += (dy / d * f + mvy * k * .05 + dx / d * k * .35) * dt;
      }
      q.vx = (q.vx + (tx - q.x) * .012 * dt) * Math.pow(.9, dt);
      q.vy = (q.vy + (ty - q.y) * .012 * dt) * Math.pow(.9, dt);
      q.x += q.vx * dt; q.y += q.vy * dt;
      const ex = q.x - S.x, ey = q.y - S.y, e = Math.sqrt(ex * ex + ey * ey);
      if (e > R * 1.1) continue;
      const k = Math.max(0, 1 - e / (R * 1.1)), kk = k * k * (3 - 2 * k);
      const spd = Math.min(1, Math.hypot(q.vx, q.vy) / 4);
      ctx.globalAlpha = Math.min(1, kk * (.55 + q.b * .45) + spd * .4 * kk) * S.a;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (.6 + kk * .9), 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;

    while (pts.length && now - pts[0].t > TAIL) pts.shift();

    // tail: tapered silver ribbon, thin at the end, ~5px at the cursor
    if (pts.length > 1) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const k = 1 - (now - b.t) / TAIL;            // 1 = newest
        if (k <= 0) continue;
        ctx.strokeStyle = `rgba(255,255,255,${.08 * k})`; ctx.lineWidth = 9 * k;   // soft glow
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = `rgba(240,242,248,${.85 * k})`; ctx.lineWidth = .5 + 3.5 * k;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    // sparks: tiny glints that fall off the tail
    ctx.fillStyle = "#fff";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .94; s.vy *= .94;
      s.life -= .035 * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (P.in || pts.length > 1 || sparks.length || S.a > .01) wake();   // motes keep drifting while the pointer is on the page
  }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  document.addEventListener("visibilitychange", () => { last = 0; wake(); });
})();

// Hero grains (2026-11-28): after the intro, "NEZERIYA" is made of thousands of small shaded grains that are always
// alive (each one floats a little around its place, a slow light wave runs through them). Wherever the cursor
// passes, the grains are blown apart along its path, drift like in space, then slowly snap back into place.
(() => {
  const word = document.querySelector(".hero-word");
  const hero = word && word.closest(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
  const PAD = 200, MAXG = 8500, born = performance.now(), INTRO = hero.classList.contains("sec-hero") ? 3000 : 2300; // section pages: "NEZERIYA <SECTION>" lands later
  let cv = null, cx = null, grains = [], sprites = [], raf = 0, last = 0, rect = null, dpr = 1, prev = null, seen = true;

  const box = () => { const h = hero.getBoundingClientRect(), r = word.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height, hx: h.left, hy: h.top, sx: r.left, sy: r.top }; };
  const ramp = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  // shaded ball sprites in a few brightness levels
  const makeSprites = () => {
    sprites = []; const S = Math.ceil(8 * dpr);
    for (let i = 0; i < 8; i++) {
      const b = 0.5 + (i / 7) * 0.5, c = document.createElement("canvas"); c.width = c.height = S;
      const g = c.getContext("2d"), gr = g.createRadialGradient(S * 0.36, S * 0.32, S * 0.04, S * 0.5, S * 0.5, S * 0.5);
      const v = (f) => Math.round(255 * b * f);
      gr.addColorStop(0, `rgb(${v(1.05)},${v(1.05)},${Math.min(255, v(1.1))})`); gr.addColorStop(0.45, `rgb(${v(0.82)},${v(0.83)},${v(0.88)})`);
      gr.addColorStop(0.85, `rgb(${v(0.45)},${v(0.46)},${v(0.52)})`); gr.addColorStop(1, `rgba(${v(0.3)},${v(0.3)},${v(0.36)},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.fill();
      sprites.push(c);
    }
  };

  // sample the heading (drawn exactly where the DOM letters are) into grains
  const start = () => {
    rect = box(); dpr = Math.min(2, devicePixelRatio || 1); makeSprites();
    const W = rect.w + 2 * PAD, H = rect.h + 2 * PAD;
    const t = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    t.canvas.width = Math.ceil(rect.w); t.canvas.height = Math.ceil(rect.h);
    for (const s of word.children) {
      const r = s.getBoundingClientRect(), cs = getComputedStyle(s);
      t.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; t.textBaseline = "alphabetic";
      const m = t.measureText(s.textContent), asc = m.fontBoundingBoxAscent, des = m.fontBoundingBoxDescent;
      const x = r.left - rect.sx, top = r.top - rect.sy, y = top + (r.height - (asc + des)) / 2 + asc;
      const g = t.createLinearGradient(0, top, 0, top + r.height); g.addColorStop(0.25, "#fff"); g.addColorStop(1, "#9c9c9c");
      t.fillStyle = g; t.fillText(s.textContent, x, y);
    }
    const d = t.getImageData(0, 0, t.canvas.width, t.canvas.height).data, w = t.canvas.width;
    // grain size grows on big two-line titles so every page draws about as many grains as the home name (smooth on any PC)
    let filled = 0;
    for (let k = 3; k < d.length; k += 4 * 4) if (d[k] >= 120) filled++;
    const STEP = Math.max(4, Math.sqrt(filled * 4 / (MAXG * 0.87)));
    grains = [];
    for (let y = STEP / 2; y < rect.h; y += STEP * 0.87) {
      const off = (Math.round(y / (STEP * 0.87)) % 2) * STEP / 2; // hex packing
      for (let x = STEP / 2 + off; x < rect.w; x += STEP) {
        const jx = x + (Math.random() - 0.5) * 1.6, jy = y + (Math.random() - 0.5) * 1.6;
        const i = (Math.round(jy) * w + Math.round(jx)) * 4;
        if (!(d[i + 3] >= 120)) continue; // also skips samples that fall outside the image (undefined -> NaN level)
        const br = d[i] / 255, lv = Math.max(0, Math.min(7, Math.round(((br - 0.55) / 0.45) * 7 + (Math.random() - 0.5) * 2.5)));
        grains.push({ hx: jx, hy: jy, x: jx, y: jy, vx: 0, vy: 0, r: (STEP * 0.62) * (0.8 + Math.random() * 0.45), lv, loose: false, t0: 0, dl: 0,
          p1: Math.random() * 6.28, p2: Math.random() * 6.28, w1: 0.6 + Math.random() * 0.9, w2: 0.5 + Math.random() * 0.9 });
      }
    }
    cv = document.createElement("canvas"); cv.className = "hero-grains"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    Object.assign(cv.style, { left: rect.x - PAD + "px", top: rect.y - PAD + "px", width: W + "px", height: H + "px" });
    cx = cv.getContext("2d"); hero.appendChild(cv);
    requestAnimationFrame(() => cv && cv.classList.add("on"));
    setTimeout(() => cv && word.classList.add("is-sliced"), 360); // grains fade in over the crisp name, then it hides
  };
  const stop = () => { cv && cv.remove(); cv = cx = null; grains = []; word.classList.remove("is-sliced"); };
  const run = () => { if (!raf && cv) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  // blow grains apart along the cursor segment a→b (word-local), speed in px/ms
  const blow = (a, b, speed) => {
    const now = performance.now(), k = Math.min(1, Math.max(0, (speed - 0.2) / 2.2)), R = 16 + 22 * k;
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, l = Math.sqrt(l2) || 1, tx = dx / l, ty = dy / l;
    const x0 = Math.min(a[0], b[0]) - R, x1 = Math.max(a[0], b[0]) + R, y0 = Math.min(a[1], b[1]) - R, y1 = Math.max(a[1], b[1]) + R;
    for (const g of grains) {
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      const t = l2 ? Math.max(0, Math.min(1, ((g.x - a[0]) * dx + (g.y - a[1]) * dy) / l2)) : 0;
      const px = g.x - a[0] - dx * t, py = g.y - a[1] - dy * t, dist = Math.hypot(px, py);
      if (dist > R) continue;
      const f = 1 - dist / R, side = Math.sign(px * -ty + py * tx) || (Math.random() < 0.5 ? 1 : -1);
      const sp = (22 + 80 * k) * (0.4 + f) * (0.6 + Math.random() * 0.8);
      const nx = dist > 0.01 ? px / dist : -ty * side, ny = dist > 0.01 ? py / dist : tx * side;
      g.vx += nx * sp + tx * sp * 0.6 * Math.random() + (Math.random() - 0.5) * 20;
      g.vy += ny * sp + ty * sp * 0.6 * Math.random() + (Math.random() - 0.5) * 20;
      g.loose = true; g.t0 = now; g.dl = 0.2 + Math.random() * 0.5; // each grain starts heading home at its own moment
    }
  };

  const tick = (now) => {
    const DT = Math.min(0.1, (now - last) / 1000); last = now;
    const ns = Math.max(1, Math.ceil(DT / 0.012)), dt = DT / ns;
    let loose = 0;
    for (const g of grains) {
      if (!g.loose) continue;
      for (let s = 0; s < ns; s++) {
        const age = (now - g.t0) / 1000 - (ns - 1 - s) * dt, pull = ramp((age - g.dl) / 1.1);
        const dx = g.hx - g.x, dy = g.hy - g.y, dist = Math.hypot(dx, dy);
        let k = 6.5 * pull, c = 0.45 + 2 * Math.sqrt(k) * 0.95;
        if (pull > 0.6 && dist < 8) { k += 50 * (1 - dist / 8); c = 2 * Math.sqrt(k) * 0.9; } // magnetic snap
        g.vx += (k * dx - c * g.vx) * dt; g.vy += (k * dy - c * g.vy) * dt;
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (pull > 0.9 && dist < 0.5 && Math.hypot(g.vx, g.vy) < 6) { g.loose = false; g.x = g.hx; g.y = g.hy; g.vx = g.vy = 0; break; }
      }
      if (g.loose) loose++;
    }
    if (!seen && !loose) { raf = 0; return; } // hero scrolled away: rest
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    cx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    const T = now / 1000, A = 1.1;
    for (const g of grains) {
      // alive at rest: a small float around home + a slow diagonal light wave across the word
      const fx = Math.sin(T * g.w1 + g.p1) * A, fy = Math.cos(T * g.w2 + g.p2) * A;
      const wave = Math.sin((g.hx + g.hy * 0.6) * 0.012 - T * 1.6);
      const x = g.loose ? g.x + fx * 0.5 : g.hx + fx, y = g.loose ? g.y + fy * 0.5 : g.hy + fy;
      const lv = Math.max(0, Math.min(7, g.lv + Math.round(wave * 1.6 + 0.3))), r = g.r * (1 + wave * 0.07);
      cx.drawImage(sprites[lv], x - r, y - r, r * 2, r * 2);
    }
    raf = requestAnimationFrame(tick);
  };

  const near = (p, r, m) => p[0] >= r.x - m && p[0] <= r.x + r.w + m && p[1] >= r.y - m && p[1] <= r.y + r.h + m;
  addEventListener("pointermove", (e) => {
    if (e.timeStamp - born < INTRO - 100) return; // let the intro animation finish
    if (!cv && seen && word.isConnected) go(); // safety: grains were not built yet (slow fonts), build them now
    const r0 = box(), r = cv ? rect : r0;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) {
      const p = [ev.clientX - r0.hx, ev.clientY - r0.hy], t = ev.timeStamp;
      if (cv && near(p, r, 40)) {
        run();
        if (prev) {
          const ms = Math.max(4, t - prev.t), len = Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1]);
          if (len > 0.5) blow([prev.p[0] - rect.x, prev.p[1] - rect.y], [p[0] - rect.x, p[1] - rect.y], len / ms);
        }
      }
      prev = { p, t };
    }
  });
  document.addEventListener("pointerleave", () => { prev = null; });
  let rz = 0;
  addEventListener("resize", () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } stop(); clearTimeout(rz); rz = setTimeout(() => { start(); run(); }, 250); });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) run(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) run(); });
  // hand the heading over to the grains once the letters have flown in
  function go() { if (cv) return; start(); run(); }
  document.fonts && document.fonts.ready ? document.fonts.ready.then(() => setTimeout(go, Math.max(0, INTRO - (performance.now() - born)))) : setTimeout(go, INTRO);
})();

// Futures demo terminal (2026-12-01): pairs, timeframes, order types, margin + leverage, demo positions with live PnL.
(() => {
  const FEE = 0.0005, sp = (v, d) => v.toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const PAIRS = { BTC: { p: 96412.5, d: 1, ic: "₿", c: "#f7931a", chg: 2.14 }, ETH: { p: 3412.8, d: 2, ic: "Ξ", c: "#627eea", chg: 1.32 }, TON: { p: 5.418, d: 3, ic: "◆", c: "#0098ea", chg: -0.84 } };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  function candles(seed, n) { let s = seed, p = 100; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const cs = []; for (let i = 0; i < n; i++) { const o = p, c = o + (r() - .46) * 5; cs.push([o, Math.max(o, c) + r() * 1.8, Math.min(o, c) - r() * 1.8, c]); p = c; } return cs; }
  function draw(svg, cs) {
    const W = 364, H = 150, lo = Math.min(...cs.map((x) => x[2])) - 2, hi = Math.max(...cs.map((x) => x[1])) + 2, Y = (v) => H - (v - lo) / (hi - lo) * (H - 10) - 5, st = (W - 12) / cs.length, bw = st * .58;
    let h = [30, 75, 120].map((y) => `<line class="grid" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`).join("");
    const ma = (n) => cs.map((_, i) => i < n - 1 ? null : `${(6 + i * st + bw / 2).toFixed(1)},${Y(cs.slice(i - n + 1, i + 1).reduce((a, x) => a + x[3], 0) / n).toFixed(1)}`).filter(Boolean).join(" ");
    h += `<polyline class="ma7" points="${ma(7)}"/><polyline class="ma25" points="${ma(20)}"/>`;
    cs.forEach(([o, hh, l, c], i) => { const x = 6 + i * st; h += `<g class="${c >= o ? "u" : "d"}" style="--i:${i}"><line x1="${(x + bw / 2).toFixed(1)}" x2="${(x + bw / 2).toFixed(1)}" y1="${Y(hh).toFixed(1)}" y2="${Y(l).toFixed(1)}"/><rect x="${x.toFixed(1)}" y="${Y(Math.max(o, c)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1.2, Math.abs(Y(o) - Y(c))).toFixed(1)}" rx="1"/></g>`; });
    const last = Y(cs[cs.length - 1][3]); h += `<line class="now" x1="0" x2="${W}" y1="${last}" y2="${last}"/>`;
    svg.innerHTML = h; return last;
  }
  document.querySelectorAll("[data-fx]").forEach((st) => {
    const q = (s) => st.querySelector(s), qa = (s) => st.querySelectorAll(s);
    const pe = q("[data-fx-price]"), tag = q("[data-fx-tag]"), chg = q("[data-fx-chg]"), cd = q("[data-fx-cd]"), svg = q(".fx-chart svg");
    const marginIn = q("[data-fx-margin]"), lev = q("[data-fx-lev]"), pin = q("[data-fx-pin]");
    let pair = "BTC", P = PAIRS[pair], price = P.p, tf = 2, ot = "market", pos = null, left = 42 * 60 + 17;
    const num = (s) => parseFloat(String(s).replace(/\s/g, "").replace(",", ".")) || 0;
    function calc() {
      const m = num(marginIn.value), l = +lev.value, size = m * l;
      q("[data-fx-levv]").textContent = l + "x"; lev.style.setProperty("--p", ((l - 1) / 24 * 100) + "%");
      q("[data-fx-size]").textContent = sp(size, 2) + " USDT"; q("[data-fx-fee]").textContent = sp(size * FEE, 2) + " USDT";
    }
    function chart() { const last = draw(svg, candles(pair.charCodeAt(0) * 7 + tf * 131, 34)); if (tag) tag.style.top = `calc(${last}/150*100% - 9px)`; }
    function showPrice() { pe.textContent = sp(price, P.d); if (tag) tag.textContent = sp(price, P.d); const c = P.chg + (price - P.p) / P.p * 100; chg.textContent = (c >= 0 ? "+" : "") + c.toFixed(2) + "%"; chg.classList.toggle("dn", c < 0); }
    function setPair(k) { pair = k; P = PAIRS[k]; price = P.p; q("[data-fx-coin]").textContent = P.ic; q("[data-fx-coin]").style.background = P.c; q("[data-fx-name]").textContent = k + "USDT"; if (pin) pin.value = sp(P.p * .995, P.d); qa("[data-pair]").forEach((b) => b.classList.toggle("on", b.dataset.pair === k)); showPrice(); chart(); }
    qa("[data-pair]").forEach((b) => b.addEventListener("click", () => setPair(b.dataset.pair)));
    qa("[data-tf]").forEach((b) => b.addEventListener("click", () => { tf = +b.dataset.tf; qa("[data-tf]").forEach((x) => x.classList.toggle("on", x === b)); chart(); }));
    qa("[data-ot]").forEach((b) => b.addEventListener("click", () => { ot = b.dataset.ot; qa("[data-ot]").forEach((x) => x.classList.toggle("on", x === b)); const box = q(".fx-pricein"); box.hidden = ot === "market"; q("[data-fx-plabel]").textContent = ot === "stop" ? b.dataset.trig || "Тригер-ціна" : b.dataset.plabel || q("[data-fx-plabel]").dataset.base || q("[data-fx-plabel]").textContent; }));
    const pl = q("[data-fx-plabel]"); pl.dataset.base = pl.textContent;
    qa("[data-ot]").forEach((b) => b.addEventListener("click", () => { pl.textContent = ot === "stop" ? (st.dataset.trig || pl.dataset.base) : pl.dataset.base; }));
    [marginIn, lev].forEach((el) => el.addEventListener("input", calc));
    function render() {
      if (!pos) return;
      const dir = pos.side === "long" ? 1 : -1, pnl = (price - pos.entry) / pos.entry * pos.size * dir, roe = pnl / pos.m * 100;
      const pb = q("[data-fx-pnl]"), rb = q("[data-fx-roe]");
      pb.textContent = (pnl >= 0 ? "+" : "") + pnl.toFixed(2); rb.textContent = (roe >= 0 ? "+" : "") + roe.toFixed(2) + "%";
      pb.className = rb.className = pnl >= 0 ? "up" : "dn"; pos.roe = roe;
    }
    qa("[data-side]").forEach((b) => b.addEventListener("click", () => {
      const m = num(marginIn.value); if (m <= 0) { marginIn.focus(); return; }
      st.classList.add("used", "has-pos");
      pos = { side: b.dataset.side, entry: price, m, l: +lev.value, size: m * +lev.value, pair };
      q("[data-fx-pos]").hidden = false; q("[data-fx-pos-pair]").textContent = pair + "USDT";
      const se = q("[data-fx-pos-side]"); se.textContent = (pos.side === "long" ? "Long " : "Short ") + pos.l + "x"; se.classList.toggle("dn", pos.side !== "long");
      q("[data-fx-entry]").textContent = sp(pos.entry, P.d); render();
    }));
    q("[data-fx-close]").addEventListener("click", () => {
      if (!pos) return; const card = q("[data-fx-card]");
      q("[data-fx-card-pair]").textContent = pos.pair + "/USDT";
      const cs = q("[data-fx-card-side]"); cs.textContent = (pos.side === "long" ? "Long " : "Short ") + pos.l + "x"; cs.classList.toggle("dn", pos.side !== "long");
      const r = q("[data-fx-card-roe]"); r.textContent = (pos.roe >= 0 ? "+" : "") + pos.roe.toFixed(2) + "%"; r.classList.toggle("dn", pos.roe < 0);
      card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
      pos = null; q("[data-fx-pos]").hidden = true; st.classList.remove("has-pos");
    });
    calc();
    if (reduce) return;
    setInterval(() => {
      if (document.hidden) return;
      const bias = pos ? (pos.side === "long" ? .58 : .42) : .52, d = (Math.random() - (1 - bias)) * P.p * .00025;
      price = Math.max(P.p * .985, Math.min(P.p * 1.02, price + d));
      pe.classList.toggle("up", d >= 0); pe.classList.toggle("dn", d < 0); showPrice(); render();
    }, 1200);
    setInterval(() => { left = left > 0 ? left - 1 : 8 * 3600; if (cd) cd.textContent = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map((v) => String(v).padStart(2, "0")).join(":"); }, 1000);
  });
  // device mockups: tick the price
  const fm = document.querySelectorAll("[data-fm-price]");
  if (fm.length && !reduce) { let p = 96412.5; setInterval(() => { if (document.hidden) return; p += (Math.random() - .48) * 20; fm.forEach((e) => (e.textContent = sp(p, 1))); }, 1500); }
})();

// USDT staking (2026-12-01): live accrual in the vault card + profit calculator.
(() => {
  const sp = (v, d) => { const [i, f] = v.toFixed(d).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (f ? "." + f : ""); }, sg = (v, d) => "+" + sp(v, d);
  document.querySelectorAll("[data-sk-vault]").forEach((v) => {
    const r = +v.dataset.rate / 100, amt = +v.dataset.amt || 1000, perSec = amt * r / 365 / 86400, live = v.querySelector("[data-sk-live]");
    v.querySelector("[data-sk-d]").textContent = sg(amt * r / 365, 2); v.querySelector("[data-sk-m]").textContent = sg(amt * r / 12, 2); v.querySelector("[data-sk-y]").textContent = sg(amt * r, 2);
    let acc = amt * r / 365 * 123.4; const t0 = performance.now();
    const tick = () => { live.textContent = "+" + sp(acc + perSec * (performance.now() - t0) / 1000, amt >= 10000 ? 4 : 7); };
    tick(); setInterval(tick, 100);
  });
  document.querySelectorAll("[data-sk-calc]").forEach((c) => {
    const r = +c.dataset.rate / 100, min = +c.dataset.min, inp = c.querySelector("[data-sk-amount]"), rng = c.querySelector("[data-sk-range]"), err = c.querySelector("[data-sk-err]");
    const bars = [...c.querySelectorAll("[data-sk-bars] span")];
    // slider is logarithmic: 10 .. 1 000 000 USDT
    const toV = (s) => Math.round(Math.pow(10, 1 + s / 1000 * 5)), toS = (v) => Math.max(0, Math.min(1000, (Math.log10(Math.max(v, 10)) - 1) / 5 * 1000));
    const num = (s) => parseFloat(String(s).replace(/\s/g, "").replace(",", ".")) || 0;
    function upd(a, fromRange) {
      err.hidden = a >= min || a === 0;
      const x = Math.max(a, 0), y = x * r;
      c.querySelector("[data-c-d]").textContent = sg(y / 365, 2); c.querySelector("[data-c-m]").textContent = sg(y / 12, 2); c.querySelector("[data-c-y]").textContent = sg(y, 2);
      c.querySelector("[data-c-t]").textContent = sp(x + y, 2); c.querySelector("[data-sk-peak]").textContent = sp(x + y, 2) + " USDT";
      const top = x + y || 1;
      bars.forEach((b, i) => { const val = x + y * (i + 1) / 12; b.style.setProperty("--h", Math.max(8, 40 + (val - x) / (y || 1) * 60) + "%"); b.dataset.tip = sp(val, 2); });
      if (!fromRange) { rng.value = toS(x); }
      rng.style.setProperty("--p", rng.value / 10 + "%");
      c.querySelectorAll(".sk-quick button").forEach((b) => b.classList.toggle("on", +b.dataset.v === x));
    }
    inp.addEventListener("input", () => upd(num(inp.value)));
    rng.addEventListener("input", () => { const v = toV(+rng.value); inp.value = sp(v, 0); upd(v, true); });
    c.querySelectorAll(".sk-quick button").forEach((b) => b.addEventListener("click", () => { inp.value = sp(+b.dataset.v, 0); upd(+b.dataset.v); }));
    upd(num(inp.value));
  });
})();

// NEZI wardrobe (2026-12-08): buttons dress NEZI in a look; looks cycle on their own until the visitor picks one.
(() => {
  document.querySelectorAll("[data-nw]").forEach((w) => {
    const btns = [...w.querySelectorAll("[data-look]")], bull = w.querySelector(".nw-bull"), spark = w.querySelector(".nw-spark");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0, auto = 0, seen = false;
    const wear = (i) => {
      cur = i; const on = new Set(btns[i].dataset.look.split(" ").filter(Boolean));
      btns.forEach((b, k) => b.classList.toggle("on", k === i));
      w.querySelectorAll(".nw-acc").forEach((a) => a.classList.toggle("on", [...a.classList].some((c) => on.has(c))));
      if (reduce) return;
      bull.classList.remove("pop"); spark.classList.remove("go"); void bull.offsetWidth; bull.classList.add("pop"); spark.classList.add("go");
    };
    const stop = () => { clearInterval(auto); auto = 0; };
    btns.forEach((b, i) => b.addEventListener("click", () => { stop(); wear(i); }));
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !auto && !w.dataset.picked && !reduce) auto = setInterval(() => !document.hidden && wear((cur + 1) % btns.length), 2600);
      if (!seen) stop();
    }).observe(w);
    btns.forEach((b) => b.addEventListener("click", () => (w.dataset.picked = "1")));
  });
})();
// Wallet hero (2026-12-23): 3D silver coins (cylinders with reeded rims) + twinkling sparkles around the tilted phone.
(() => {
  const hero = document.querySelector("[data-wh]");
  if (!hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none), (pointer: coarse)").matches;
  const tilt = hero.querySelector(".wh-tilt");
  const cvs = [...hero.querySelectorAll(".wh-coins")];
  const ctxs = cvs.map((c) => c.getContext("2d"));
  const S = 256, H2 = S / 2;
  const mk = (fn) => { const c = document.createElement("canvas"); c.width = c.height = S; fn(c.getContext("2d")); return c; };
  const circle = (g, r) => { g.beginPath(); g.arc(H2, H2, r, 0, 7); };
  // coin face: graphite disc, silver bevel, embossed Nezeriya rhombus
  const face = mk((g) => {
    let gr = g.createRadialGradient(H2 * .7, H2 * .6, 10, H2, H2, H2);
    gr.addColorStop(0, "#41454e"); gr.addColorStop(.55, "#17191e"); gr.addColorStop(1, "#08090b");
    circle(g, H2); g.fillStyle = gr; g.fill();
    gr = g.createLinearGradient(0, 0, S, S);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(.3, "#9a9fa9"); gr.addColorStop(.55, "#2c2f36"); gr.addColorStop(.8, "#d6d9df"); gr.addColorStop(1, "#5d616a");
    circle(g, H2 - 9); g.lineWidth = 16; g.strokeStyle = gr; g.stroke();
    circle(g, H2 - 25); g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,.28)"; g.stroke();
    const rh = (dx, dy) => { g.beginPath(); g.moveTo(H2 + dx, H2 - 58 + dy); g.lineTo(H2 + 46 + dx, H2 + dy); g.lineTo(H2 + dx, H2 + 58 + dy); g.lineTo(H2 - 46 + dx, H2 + dy); g.closePath(); };
    g.lineJoin = "round"; g.lineWidth = 12;
    rh(3, 4); g.strokeStyle = "rgba(0,0,0,.7)"; g.stroke();
    gr = g.createLinearGradient(H2 - 50, H2 - 60, H2 + 50, H2 + 60);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(.5, "#9ca1ab"); gr.addColorStop(1, "#e9ebef");
    rh(0, 0); g.strokeStyle = gr; g.stroke();
    g.beginPath(); g.arc(H2 + 2, H2 + 3, 11, 0, 7); g.fillStyle = "rgba(0,0,0,.6)"; g.fill();
    g.beginPath(); g.arc(H2, H2, 11, 0, 7); g.fillStyle = gr; g.fill();
    gr = g.createRadialGradient(H2 * .62, H2 * .45, 4, H2 * .62, H2 * .45, H2 * .9);
    gr.addColorStop(0, "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    circle(g, H2 - 2); g.fillStyle = gr; g.fill();
  });
  // rim slice: silver disc with dark notches at the edge, stacked to build the reeded side
  const rim = mk((g) => {
    const gr = g.createLinearGradient(0, 0, 0, S);
    gr.addColorStop(0, "#f2f3f6"); gr.addColorStop(.45, "#8b909a"); gr.addColorStop(.7, "#3b3e45"); gr.addColorStop(1, "#a5aab3");
    circle(g, H2); g.fillStyle = gr; g.fill();
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 3;
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; g.beginPath(); g.moveTo(H2 + Math.cos(a) * (H2 - 7), H2 + Math.sin(a) * (H2 - 7)); g.lineTo(H2 + Math.cos(a) * H2, H2 + Math.sin(a) * H2); g.stroke(); }
  });
  const spark = mk((g) => {
    let gr = g.createRadialGradient(H2, H2, 0, H2, H2, H2);
    gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(.25, "rgba(255,255,255,.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.beginPath(); g.moveTo(H2, 8);
    [[S - 8, H2], [H2, S - 8], [8, H2], [H2, 8]].forEach(([x, y]) => g.quadraticCurveTo(H2, H2, x, y));
    g.fillStyle = "#fff"; g.fill();
  });

  const L = [-.45, -.7, .55], ln = Math.hypot(...L); L.forEach((v, i) => (L[i] = v / ln));
  // [x, y (fractions of the hero), radius px, canvas 0 back / 1 front]
  const DESK = [[.13, .6, 62, 0], [.29, .69, 44, 0], [.2, .87, 56, 0], [.045, .79, 30, 0], [.36, .52, 20, 0], [.76, .57, 52, 0], [.9, .67, 72, 0], [.71, .83, 38, 0], [.965, .9, 32, 0], [.63, .49, 22, 0], [.35, .9, 34, 1], [.655, .94, 46, 1]];
  const MOB = [[.07, .6, 30, 0], [.93, .56, 28, 0], [.9, .8, 38, 0], [.1, .88, 30, 0], [.25, .5, 14, 0], [.78, .47, 16, 0], [.16, .74, 22, 1], [.86, .95, 26, 1]];
  const SPK = [[.07, .66, 26], [.24, .78, 18], [.31, .58, 14], [.12, .95, 20], [.83, .6, 24], [.68, .7, 14], [.95, .76, 18], [.8, .92, 22], [.42, .62, 10], [.58, .6, 12]];
  let W = 0, Hh = 0, dpr = 1, coins = [], sparks = [], t0 = 0;
  const layout = () => {
    W = hero.clientWidth; Hh = hero.clientHeight; dpr = Math.min(coarse ? 1.5 : 2, devicePixelRatio || 1);
    cvs.forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(Hh * dpr); });
    const small = W < 720, k = small ? 1 : Math.min(1.15, Math.max(.75, W / 1400));
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    coins = (small ? MOB : DESK).map(([x, y, r, f], i) => ({ x: x * W, y: y * Hh, r: r * k, f, ax: (rnd() - .5) * 1.4, ay: rnd() * 6.28, az: (rnd() - .5) * 1.2,
      base: (.35 + rnd() * .5) * (rnd() < .5 ? -1 : 1), w: 0, wx: .2 + rnd() * .3, ph: rnd() * 6.28, ox: 0, oy: 0, vx: 0, vy: 0, d: .25 + i * .07 }));
    coins.forEach((c) => (c.w = c.base));
    sparks = SPK.slice(0, small ? 6 : 10).map(([x, y, s], i) => ({ x: x * W, y: y * Hh, s: s * (small ? .75 : 1), ph: i * 1.7, w: 1.1 + (i % 3) * .45 }));
  };
  const rotv = (p, ax, ay, az) => {
    let [x, y, z] = p, c = Math.cos(ay), s = Math.sin(ay);
    [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const drawCoin = (g, c, cx, cy, R, ax) => {
    const u = rotv([1, 0, 0], ax, c.ay, c.az), v = rotv([0, 1, 0], ax, c.ay, c.az), n = rotv([0, 0, 1], ax, c.ay, c.az);
    const sc = R / H2 * dpr, T = R * .17, sg = n[2] >= 0 ? 1 : -1;
    const K = Math.max(1, Math.min(28, Math.ceil(Math.hypot(n[0], n[1]) * T / 1.1)));
    const at = (o) => g.setTransform(u[0] * sc, u[1] * sc, v[0] * sc, v[1] * sc, (cx + n[0] * o) * dpr, (cy + n[1] * o) * dpr);
    for (let i = 0; i <= K; i++) { at(sg * (-1 + 2 * i / K) * T / 2); g.drawImage(rim, -H2, -H2); }
    at(sg * T / 2); g.drawImage(face, -H2, -H2);
    const lit = Math.abs(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
    g.beginPath(); g.arc(0, 0, H2, 0, 7);
    g.fillStyle = `rgba(0,0,0,${((1 - lit) * .5).toFixed(3)})`; g.fill();
    const p = .5 + (n[0] * 1.1 - n[1] * .6) * sg;
    if (p > -.3 && p < 1.3) {
      const gr = g.createLinearGradient(-H2, -H2, H2, H2), cl = (x) => Math.min(1, Math.max(0, x));
      gr.addColorStop(cl(p - .22), "rgba(255,255,255,0)"); gr.addColorStop(cl(p), "rgba(255,255,255,.32)"); gr.addColorStop(cl(p + .22), "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fill();
    }
  };
  const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, mx: .5, my: .5 }, tl = { rx: 0, ry: 0 };
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; ptr.x = x; ptr.y = y; ptr.mx = x / r.width; ptr.my = y / r.height;
  });
  hero.addEventListener("pointerleave", () => { ptr.x = ptr.y = -1e4; ptr.mx = ptr.my = .5; });
  hero.addEventListener("pointerdown", (e) => {
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    coins.forEach((c) => { const d = Math.hypot(c.x + c.ox - x, c.y + c.oy - y); if (d < c.r * 2.4) { c.w += 14 * Math.sign(c.w || 1); c.vy -= 220; } });
  });
  let last = 0, raf = 0, on = false, lastF = 0;
  const frame = (now) => {
    raf = 0;
    if (!on) return;
    if (coarse && now - lastF < 32) { raf = requestAnimationFrame(frame); return; }
    lastF = now;
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    const t = (now - t0) / 1000;
    const r = hero.getBoundingClientRect(), sp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    tl.rx += ((coarse ? 0 : (.5 - ptr.my) * 7) - tl.rx) * .06; tl.ry += ((coarse ? 0 : (ptr.mx - .5) * 10) - tl.ry) * .06;
    tilt.style.setProperty("--rx", tl.rx.toFixed(2) + "deg"); tilt.style.setProperty("--ry", tl.ry.toFixed(2) + "deg"); tilt.style.setProperty("--sy", (-sp * 110).toFixed(1) + "px");
    ctxs.forEach((g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); });
    const g0 = ctxs[0];
    sparks.forEach((s) => {
      const a = Math.max(0, Math.sin(t * s.w + s.ph)), k = Math.min(1, Math.max(0, (t - .9 - s.ph * .08) / .6)), z = s.s * (.35 + .65 * a * a) * k;
      if (z < .5) return;
      const ang = t * .4 + s.ph, c = Math.cos(ang) * z / H2 * dpr, sn = Math.sin(ang) * z / H2 * dpr;
      g0.globalAlpha = .35 + .65 * a; g0.setTransform(c, sn, -sn, c, s.x * dpr, (s.y - sp * Hh * .15) * dpr); g0.drawImage(spark, -H2, -H2);
    });
    g0.globalAlpha = 1;
    coins.forEach((c) => {
      const k = Math.min(1, Math.max(0, (t - .5 - c.d) / 1.1)), e = k === 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
      if (e <= 0.01) return;
      const bx = c.x + c.ox, by = c.y + c.oy + Math.sin(t * .9 + c.ph) * c.r * .14 - sp * Hh * (c.f ? .45 : .22);
      const dx = bx - ptr.x, dy = by - ptr.y, dd = Math.hypot(dx, dy);
      if (dd < c.r * 1.9 && dd > 1) { const f = (1 - dd / (c.r * 1.9)); c.vx += dx / dd * f * 900 * dt; c.vy += dy / dd * f * 900 * dt; c.w += (ptr.vx * .02 + ptr.vy * .01) * f; }
      c.vx += -c.ox * 9 * dt; c.vy += -c.oy * 9 * dt; c.vx *= 1 - 3.2 * dt; c.vy *= 1 - 3.2 * dt;
      c.ox += c.vx * dt; c.oy += c.vy * dt;
      c.w += (c.base - c.w) * Math.min(1, dt * 1.2); c.w = Math.max(-25, Math.min(25, c.w));
      c.ay += c.w * dt + (1 - e) * .3;
      const ax = c.ax + Math.sin(t * c.wx + c.ph) * .35;
      drawCoin(ctxs[c.f], c, bx, by + (1 - k) * 80, c.r * e, ax);
    });
    ptr.vx *= .8; ptr.vy *= .8;
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  layout(); t0 = performance.now();
  if (reduce) { on = true; t0 -= 4000; frame(performance.now()); on = false; return; }
  let lw = innerWidth;
  addEventListener("resize", () => { if (coarse && innerWidth === lw) return; lw = innerWidth; layout(); });
  new IntersectionObserver(([en]) => { on = en.isIntersecting; last = 0; if (on) start(); }).observe(hero);
})();
