/* =========================================================
   Akhilesh J — Portfolio interactions (vanilla JS, no deps)
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* ---------------- project data (modal) ---------------- */
  const PROJECTS = {
    copilot: {
      cat: "AI · Full-Stack",
      title: "AI-Powered Live Sales Copilot",
      points: [
        "Chrome extension overlay that assists sales reps live on Google Meet with real-time transcription, suggestions and verified answers.",
        "Real-time bilingual transcription (English and Malayalam) by streaming audio over WebSockets.",
        "Detects customer questions and answers them through a RAG pipeline over product knowledge, plus Exa, Tavily and Serper search.",
        "Generates automated post-call summaries, performance reports and coaching insights.",
      ],
      stack: ["React 18", "TypeScript", "Vite", "Tailwind", "Node.js", "WebSocket", "Claude Haiku 5.5", "OpenRouter", "ElevenLabs Scribe v2", "Sarvam Saaras v3", "Supabase", "pgvector", "Vitest"],
    },
    seamesh: {
      cat: "IoT · Full-Stack",
      title: "SeaMesh — LoRa-Based Fishing Boat Tracking & Emergency Alert System",
      award: "Best Innovation · RealmsHack 26 (National Level)",
      points: [
        "Boats relay GPS positions and SOS alerts boat-to-boat over a LoRa mesh — no cellular coverage needed.",
        "Live dashboard for coast guard and fisheries authorities showing boat trails, mesh relay routes and SOS alerts.",
        "Last-known-position tracking and estimated search areas for missing boats, with audio SOS notifications.",
      ],
      stack: ["React", "Vite", "TypeScript", "React-Leaflet", "OpenStreetMap", "LoRa Mesh", "WebSockets", "REST API"],
    },
    lifegame: {
      cat: "AI · Full-Stack · AI Engineering Internship",
      title: "Life as a Game",
      points: [
        "Built at Lifosys Digital Systems / AI Innovation Lab (aiilab.ai).",
        "Gamified habit tracker that turns tasks into RPG quests with XP, levels and streak tracking.",
        "Gemini 2.5 Flash powers personalised quest suggestions and a themed motivational coach.",
        "Secured with Google/Email auth, Row-Level Security (RLS) and user-scoped cloud storage.",
      ],
      stack: ["React", "TypeScript", "Tailwind", "PostgreSQL", "Gemini 2.5 Flash", "RLS"],
    },
    thirdeye: {
      cat: "Computer Vision · College Mini Project 2",
      title: "The Third Eye: Blind Assistance Assistant",
      points: [
        "Real-time YOLO obstacle detection with geometric distance estimation and voice alerts for nearby hazards.",
        "OCR pipeline that reads books and product labels aloud.",
      ],
      stack: ["Python", "OpenCV", "YOLO", "OCR", "Text-to-Speech"],
    },
    movies: {
      cat: "Full-Stack · College Mini Project 1",
      title: "Movie Recommendation System",
      points: [
        "Full-stack movie discovery app with server-side recommendation logic.",
        "Optimised MySQL queries for fast browsing and recommendations.",
      ],
      stack: ["Next.js", "TypeScript", "MySQL"],
    },
    revops: {
      cat: "Automation · Kaizen Hackathon",
      title: "Autonomous RevOps Engine",
      points: [
        "Automation pipeline that ingests inbound leads and auto-assigns them to teams.",
        "Books meetings through calendar APIs.",
        "Generates lead briefings so the team walks into every call prepared.",
      ],
      stack: ["n8n", "Node.js", "APIs", "PostgreSQL"],
    },
  };

  /* ---------------- year ---------------- */
  $$(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------------- split headings into chars ---------------- */
  $$(".split").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = "";
    let i = 0;
    words.forEach((w, wi) => {
      const word = document.createElement("span");
      word.className = "word";
      word.setAttribute("aria-hidden", "true");
      [...w].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "char";
        c.textContent = ch;
        c.style.transitionDelay = `${i++ * 0.035}s`;
        word.appendChild(c);
      });
      el.appendChild(word);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------------- counters ---------------- */
  const runCounter = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const to = +el.dataset.to;
    const pad = +(el.dataset.pad || 0);
    const fmt = (n) => String(n).padStart(pad, "0");
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t) => {
      const p = clamp((t - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$(".count", en.target).forEach(runCounter);
        io.unobserve(en.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
  );
  const startReveals = () => $$(".reveal, .split").forEach((el) => io.observe(el));

  /* ---------------- preloader ---------------- */
  const preloader = $(".preloader");
  const bar = $(".preloader__bar i");
  const countEl = $(".preloader__count");
  let loaded = false;
  window.addEventListener("load", () => (loaded = true));
  let finished = false;
  const finishLoading = () => {
    if (finished) return;
    finished = true;
    preloader.classList.add("done");
    document.body.classList.remove("is-loading");
    setTimeout(startReveals, 250);
    setTimeout(() => preloader.remove(), 1200);
    startTyping();
  };
  if (reduceMotion) {
    finishLoading();
  } else {
    let p = 0;
    const t0 = performance.now();
    const step = () => {
      const elapsed = performance.now() - t0;
      const target = loaded || elapsed > 2200 ? 100 : Math.min(90, elapsed / 14);
      p = Math.min(100, p + Math.max(0.6, (target - p) * 0.08));
      bar.style.width = p + "%";
      countEl.textContent = Math.floor(p);
      if (p >= 100) setTimeout(finishLoading, 250);
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(finishLoading, 4000); // safety net if rAF is throttled
  }

  /* ---------------- typed role ---------------- */
  function startTyping() {
    const el = $(".typed");
    if (!el || reduceMotion) return;
    const words = JSON.parse(el.dataset.words);
    let w = 0, i = words[0].length, deleting = true;
    const loop = () => {
      const word = words[w];
      if (deleting) {
        i--;
        el.textContent = word.slice(0, i);
        if (i === 0) { deleting = false; w = (w + 1) % words.length; }
        setTimeout(loop, 45);
      } else {
        const next = words[w];
        i++;
        el.textContent = next.slice(0, i);
        if (i === next.length) { deleting = true; setTimeout(loop, 2200); }
        else setTimeout(loop, 85);
      }
    };
    setTimeout(loop, 2600);
  }

  /* ---------------- nav: scroll state, spy, mobile ---------------- */
  const nav = $(".nav");
  const navLinks = $$(".nav__links a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const toggle = $(".nav__toggle");
  const mobileMenu = $(".mobile-menu");

  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    if (open) nav.classList.remove("hide");
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.setAttribute("aria-hidden", !open);
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$(".mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------------- scroll-driven effects ---------------- */
  const progress = $(".scroll-progress");
  const toTop = $(".to-top");
  const toTopCircle = $(".to-top circle");
  const scrollX = $$("[data-scroll-x]");
  const parallax = $$("[data-parallax]");
  const timeline = $(".timeline");
  const hero = $(".hero");
  const heroVisual = $(".hero__visual");
  const heroContent = $(".hero__content");
  let lastY = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const p = max > 0 ? y / max : 0;

    progress.style.transform = `scaleX(${p})`;
    toTop.classList.toggle("show", y > vh * 0.8);
    toTopCircle.style.setProperty("--off", 131.95 * (1 - p));

    nav.classList.toggle("scrolled", y > 30);
    if (!document.body.classList.contains("menu-open")) {
      nav.classList.toggle("hide", y > lastY && y > vh * 0.9);
    }
    lastY = y;

    // scroll spy
    let current = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= vh * 0.4) current = s; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current.id));

    if (!reduceMotion) {
      // horizontal marquee-text parallax
      scrollX.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const offset = (vh - r.top) * +el.dataset.scrollX;
        el.style.translate = `${offset}px 0`;
      });
      // vertical parallax
      parallax.forEach((el) => {
        const r = el.getBoundingClientRect();
        const d = r.top + r.height / 2 - vh / 2;
        el.style.translate = `0 ${d * +el.dataset.parallax}px`;
      });
      // hero exit: content drifts up and fades, visual scales slightly
      // (desktop only — on phones the text sits below the photo and must stay readable)
      if (window.innerWidth > 860 && y < vh * 1.2) {
        heroContent.style.translate = `0 ${y * 0.18}px`;
        heroContent.style.opacity = clamp(1 - y / (vh * 0.9), 0, 1);
        heroVisual.style.translate = `0 ${y * 0.08}px`;
      } else if (window.innerWidth <= 860) {
        heroContent.style.translate = heroContent.style.opacity = heroVisual.style.translate = "";
      }
    }

    // timeline fill
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const fill = clamp((vh * 0.6 - r.top) / r.height, 0, 1);
      timeline.style.setProperty("--tl", fill);
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------- hero mouse parallax ---------------- */
  if (!reduceMotion && finePointer) {
    const layers = $$("[data-depth]", hero);
    let mx = 0, my = 0, cx = 0, cy = 0;
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener("pointerleave", () => { mx = 0; my = 0; });
    const animate = () => {
      cx = lerp(cx, mx, 0.06);
      cy = lerp(cy, my, 0.06);
      layers.forEach((l) => {
        const d = +l.dataset.depth;
        l.style.translate = `${cx * d * -40}px ${cy * d * -40}px`;
      });
      requestAnimationFrame(animate);
    };
    animate();
  }

  /* ---------------- custom cursor ---------------- */
  if (finePointer && !reduceMotion) {
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    const label = $("span", ring);
    let x = -100, y = -100, rx = x, ry = y, seen = false;
    ring.classList.add("is-hidden");
    dot.style.opacity = 0;
    window.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; ring.classList.remove("is-hidden"); dot.style.opacity = 1; }
      dot.style.transform = `translate(${x}px, ${y}px)`;
    });
    document.addEventListener("pointerleave", () => ring.classList.add("is-hidden"));
    document.addEventListener("pointerenter", () => ring.classList.remove("is-hidden"));
    const follow = () => {
      rx = lerp(rx, x, 0.18); ry = lerp(ry, y, 0.18);
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener("pointerover", (e) => {
      const proj = e.target.closest(".project");
      const hov = e.target.closest("a, button, input, textarea, .service, .tl__card");
      ring.classList.toggle("is-view", !!proj);
      ring.classList.toggle("is-hover", !proj && !!hov);
      label.textContent = proj ? "VIEW" : "";
    });
  }

  /* ---------------- magnetic buttons ---------------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${dx * 0.3}px ${dy * 0.35}px`;
      });
      el.addEventListener("pointerleave", () => (el.style.translate = "0 0"));
    });
  }

  /* ---------------- 3D tilt + glare ---------------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt").forEach((el) => {
      const glare = document.createElement("span");
      glare.className = "glare";
      el.appendChild(glare);
      const max = el.classList.contains("award__card") ? 5 : 8;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transition = "border-color .4s, transform .15s ease-out";
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateY(-6px)`;
        el.style.setProperty("--gx", px * 100 + "%");
        el.style.setProperty("--gy", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "border-color .4s, transform .7s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
      });
    });
  }

  /* ---------------- service spotlight ---------------- */
  $$(".service").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------------- project filters ---------------- */
  const filterWrap = $(".filters");
  const pill = $(".filter__pill");
  const filters = $$(".filter");
  const cards = $$(".project");
  const movePill = (btn) => {
    pill.style.left = btn.offsetLeft + "px";
    pill.style.top = btn.offsetTop + "px";
    pill.style.width = btn.offsetWidth + "px";
    pill.style.height = btn.offsetHeight + "px";
  };
  movePill($(".filter.active"));
  window.addEventListener("resize", () => movePill($(".filter.active")));
  document.fonts && document.fonts.ready.then(() => movePill($(".filter.active")));
  filters.forEach((btn) => {
    btn.setAttribute("role", "tab");
    btn.addEventListener("click", () => {
      filters.forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", b === btn); });
      movePill(btn);
      const f = btn.dataset.filter;
      cards.forEach((c, i) => {
        const show = f === "all" || c.dataset.cat.split(" ").includes(f);
        c.classList.remove("is-entering");
        c.classList.toggle("is-hidden", !show);
        if (show) {
          c.classList.add("in");
          void c.offsetWidth;
          c.style.animationDelay = `${i * 0.05}s`;
          c.classList.add("is-entering");
        }
      });
    });
  });
  filterWrap.addEventListener("keydown", (e) => {
    const idx = filters.indexOf(document.activeElement);
    if (idx < 0) return;
    if (e.key === "ArrowRight") { filters[(idx + 1) % filters.length].focus(); }
    if (e.key === "ArrowLeft") { filters[(idx - 1 + filters.length) % filters.length].focus(); }
  });

  /* ---------------- modal ---------------- */
  const modal = $(".modal");
  let lastFocus = null;
  const openProject = (key) => {
    const p = PROJECTS[key];
    if (!p) return;
    lastFocus = document.activeElement;
    $(".modal__cat", modal).textContent = p.cat;
    $(".modal__title", modal).textContent = p.title;
    const aw = $(".modal__award", modal);
    aw.hidden = !p.award;
    if (p.award) $("span", aw).textContent = p.award;
    const ul = $(".modal__points", modal);
    ul.innerHTML = "";
    p.points.forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    const st = $(".modal__stack", modal);
    st.innerHTML = "";
    p.stack.forEach((t) => { const s = document.createElement("span"); s.textContent = t; st.appendChild(s); });
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal__close", modal).focus();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  };
  cards.forEach((c) => {
    c.addEventListener("click", () => openProject(c.dataset.project));
    c.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(c.dataset.project); }
    });
  });
  $$("[data-open-project]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.openProject)));
  $$("[data-close]", modal).forEach((b) => b.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      else if (document.body.classList.contains("menu-open")) setMenu(false);
    }
    if (e.key === "Tab" && !modal.hidden) {
      const f = $$("button, a, [tabindex]", modal).filter((x) => !x.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- contact form → mailto ---------------- */
  const form = $(".contact__form");
  const note = $(".form__note");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.closest(".field").classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      note.textContent = "Please fill in your name, a valid email and a message.";
      note.className = "form__note error";
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    const subject = d.subject.trim() || `Portfolio enquiry from ${d.name}`;
    const body = `${d.message}\n\n— ${d.name}\n${d.email}`;
    window.location.href = `mailto:akhileshj2025@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Opening your email app… thanks for reaching out!";
    note.className = "form__note ok";
  });
  $$("input, textarea", form).forEach((f) => f.addEventListener("input", () => f.closest(".field").classList.remove("invalid")));

  /* ---------------- hero mesh network (canvas) ---------------- */
  const canvas = $(".hero__mesh");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, nodes = [], dpr = 1, heroVisible = true;
  const mouse = { x: -9999, y: -9999 };
  const LINK = 140;

  const sizeCanvas = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(clamp((W * H) / 16000, 24, 80));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < 180) { n.x -= dx * 0.004; n.y -= dy * 0.004; }
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(253,111,0,${(1 - d / LINK) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 200) {
        ctx.strokeStyle = `rgba(255,154,61,${(1 - md / 200) * 0.6})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
  };
  const meshLoop = () => {
    if (heroVisible) draw();
    if (!reduceMotion) requestAnimationFrame(meshLoop);
  };
  sizeCanvas();
  meshLoop();
  let rT;
  window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { sizeCanvas(); if (reduceMotion) draw(); }, 200); });
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([en]) => (heroVisible = en.isIntersecting)).observe(hero);
})();
