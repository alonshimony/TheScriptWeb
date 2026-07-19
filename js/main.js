/* ═════════════════════════════════════════════
   THE BALANCE — interactions & ambient magic
   ═════════════════════════════════════════════ */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── preloader ─────────────────────────────── */
  const preloader = document.getElementById("preloader");
  const finishLoad = () => preloader.classList.add("is-done");
  if (reduceMotion) finishLoad();
  else setTimeout(finishLoad, 1900);

  /* ── hero title letters ────────────────────── */
  const heroWord = document.getElementById("heroWord");
  "BALANCE".split("").forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = "ltr";
    s.style.setProperty("--i", i);
    s.textContent = ch;
    heroWord.appendChild(s);
  });

  /* ── hero poster video ─────────────────────── */
  const heroVideo = document.getElementById("heroVideo");
  if (heroVideo) {
    if (reduceMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    } else {
      const goLive = () => heroVideo.classList.add("is-live");
      if (heroVideo.readyState >= 3 && !heroVideo.paused) goLive();
      heroVideo.addEventListener("playing", goLive, { once: true });
      const tryPlay = () => {
        const p = heroVideo.play();
        if (p) p.catch(() => {});
      };
      // some browsers block autoplay until first interaction / tab focus
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && heroVideo.paused) tryPlay();
      });
      window.addEventListener("pointerdown", () => {
        if (heroVideo.paused) tryPlay();
      }, { once: true });
      tryPlay();
    }
  }

  /* ── nav ───────────────────────────────────── */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");

  burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      document.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* ── scroll: nav state + progress beam ─────── */
  const progressFill = document.getElementById("progressFill");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    progressFill.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── reveal on scroll ──────────────────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ── cursor orb (fine pointers only) ───────── */
  const orb = document.getElementById("cursorOrb");
  if (matchMedia("(pointer: fine)").matches && !reduceMotion) {
    let ox = innerWidth / 2, oy = innerHeight / 2, tx = ox, ty = oy;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add("has-cursor");
    }, { passive: true });
    (function orbLoop() {
      ox += (tx - ox) * 0.08;
      oy += (ty - oy) * 0.08;
      orb.style.transform = `translate(${ox}px, ${oy}px)`;
      requestAnimationFrame(orbLoop);
    })();
  }

  /* ── ambient particles: sand-embers & relic wisps ── */
  const canvas = document.getElementById("fx");
  if (!reduceMotion && canvas) {
    const ctx = canvas.getContext("2d");
    let W, H, parts = [];
    // keep the particle budget tiny on touch devices — iOS GPU memory is scarce
    const COUNT = matchMedia("(pointer: coarse), (max-width: 680px)").matches ? 16 : 80;

    const resize = () => {
      W = canvas.width = innerWidth;
      H = canvas.height = innerHeight;
    };
    resize();
    addEventListener("resize", resize, { passive: true });

    const spawn = (i) => {
      const warm = Math.random() < 0.62; // desert leans warm
      return {
        x: Math.random() * W,
        y: H + Math.random() * H * 0.4,
        r: 0.6 + Math.random() * (warm ? 2.1 : 2.6),
        vy: -(0.18 + Math.random() * (warm ? 0.55 : 0.3)),
        vx: (Math.random() - 0.5) * 0.25,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.004 + Math.random() * 0.01,
        warm,
        alpha: 0.15 + Math.random() * 0.5,
        seed: i,
      };
    };
    for (let i = 0; i < COUNT; i++) {
      const p = spawn(i);
      p.y = Math.random() * H;
      parts.push(p);
    }

    let mouseX = -9999, mouseY = -9999;
    addEventListener("pointermove", (e) => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });

    let last = 0;
    const tick = (t) => {
      if (t - last > 12) {
        last = t;
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < parts.length; i++) {
          let p = parts[i];
          p.drift += p.driftSpeed;
          p.x += p.vx + Math.sin(p.drift) * 0.35;
          p.y += p.vy;

          const dx = p.x - mouseX, dy = p.y - mouseY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000) {
            const d = Math.sqrt(d2) || 1;
            p.x += (dx / d) * 1.4;
            p.y += (dy / d) * 1.4;
          }

          if (p.y < -20 || p.x < -30 || p.x > W + 30) parts[i] = spawn(i);

          const tw = 0.6 + 0.4 * Math.sin(t * 0.002 + p.seed);
          ctx.globalAlpha = p.alpha * tw;
          ctx.fillStyle = p.warm ? "#e8b25c" : "#7fc4e8";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ── duality slider ────────────────────────── */
  const duality = document.querySelector(".duality");
  const handle = document.getElementById("dualityHandle");
  const equilibrium = document.getElementById("equilibrium");
  let split = 50;

  const setSplit = (pct) => {
    split = Math.max(4, Math.min(96, pct));
    duality.style.setProperty("--split", split + "%");
    handle.setAttribute("aria-valuenow", Math.round(split));
    equilibrium.classList.toggle("is-on", Math.abs(split - 50) < 2.5);
  };
  setSplit(50);

  let dragging = false;
  const posToPct = (clientX) => {
    const r = duality.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * 100;
  };
  handle.addEventListener("pointerdown", (e) => {
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  addEventListener("pointermove", (e) => { if (dragging) setSplit(posToPct(e.clientX)); }, { passive: true });
  addEventListener("pointerup", () => { dragging = false; });
  duality.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".duality-handle")) return;
    setSplit(posToPct(e.clientX));
  });
  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { setSplit(split - 3); e.preventDefault(); }
    if (e.key === "ArrowRight") { setSplit(split + 3); e.preventDefault(); }
    if (e.key === "Home") { setSplit(4); e.preventDefault(); }
    if (e.key === "End") { setSplit(96); e.preventDefault(); }
  });

  /* ── gemstones ─────────────────────────────── */
  const GEMS = [
    { name: "The Ember Stone", virtue: "Courage", color: "#e07b2f",
      text: "Forged where the mountain first moved. It answers only to those who act while afraid — the first stone David must claim, and the first time he chooses to stand." },
    { name: "The Tide Stone", virtue: "Truth", color: "#6db8e8",
      text: "Hidden beneath a city that vanished from every map. In its light, no lie survives — not even the ones we tell ourselves." },
    { name: "The Root Stone", virtue: "Legacy", color: "#9db873",
      text: "Buried with the guardians of old, it carries every promise a father ever made. David's bloodline sleeps inside it — waiting." },
    { name: "The Crown Stone", virtue: "Sacrifice", color: "#a888d8",
      text: "The heaviest of the five. It grants nothing — it only asks. Whoever holds it must give up what they treasure most." },
    { name: "The Balance Stone", virtue: "Equilibrium", color: "#efe3c8",
      text: "The quiet, powerful force that could remake the world — or unravel it. It cannot be taken. It can only be deserved." },
  ];
  const gemBtns = document.querySelectorAll(".gem-btn");
  const gemLore = document.getElementById("gemLore");
  const gemName = document.getElementById("gemName");
  const gemVirtue = document.getElementById("gemVirtue");
  const gemText = document.getElementById("gemText");

  gemBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = GEMS[+btn.dataset.gem];
      gemBtns.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", b === btn);
      });
      gemLore.classList.remove("is-swap");
      void gemLore.offsetWidth;
      gemLore.classList.add("is-swap");
      gemName.textContent = g.name;
      gemVirtue.textContent = "✦ " + g.virtue;
      gemVirtue.style.color = g.color;
      gemText.textContent = g.text;
      gemLore.style.borderColor = g.color + "44";
    });
  });

  /* ── filmstrip arrows ──────────────────────── */
  const strip = document.getElementById("filmstrip");
  const stripStep = () => {
    const card = strip.querySelector(".frame-card");
    return card ? card.getBoundingClientRect().width + 20 : 400;
  };
  document.getElementById("stripPrev").addEventListener("click", () => strip.scrollBy({ left: -stripStep(), behavior: "smooth" }));
  document.getElementById("stripNext").addEventListener("click", () => strip.scrollBy({ left: stripStep(), behavior: "smooth" }));

  /* ── storyboard tome ───────────────────────── */
  const book = document.getElementById("book");
  const sheets = [...book.querySelectorAll(".sheet")];
  const FLIPPABLE = sheets.length - 1; // last sheet (end page) never flips
  const bookPrev = document.getElementById("bookPrev");
  const bookNext = document.getElementById("bookNext");
  const bookCaption = document.getElementById("bookCaption");
  let page = 0; // number of flipped sheets

  const CAPTIONS = [
    "A tome bound in shadow. Open it.",
    "Scene 1 — The Old Man Reaches the Hidden Cave",
    "Scene 2 · Parts 1–2 — Inside the Hidden Cave",
    "Scene 2 · Parts 3–4 — Inside the Hidden Cave",
    "Scene 3 · Parts 1–2 — The Cave Erupts",
    "Scene 3 · Part 3 — The Cave Erupts",
  ];

  const renderBook = (movingIdx = -1) => {
    sheets.forEach((sheet, i) => {
      const flipped = i < page;
      sheet.classList.toggle("flipped", flipped);
      sheet.style.zIndex = flipped ? i + 1 : sheets.length - i;
      // Only rasterize the sheets that can be seen: the top of each stack
      // plus the one mid-turn. 12 big 3D layers at once black-screens
      // Chrome's compositor on some GPUs.
      const seen = i === page || i === page - 1 || i === movingIdx;
      sheet.style.visibility = seen ? "" : "hidden";
    });
    book.classList.toggle("is-open", page > 0 && page < FLIPPABLE);
    book.classList.toggle("is-ended", page >= FLIPPABLE);
    bookPrev.disabled = page === 0;
    bookNext.disabled = page >= FLIPPABLE;
    bookCaption.textContent = CAPTIONS[page] || "";
    bookNext.querySelector("span").textContent = page === 0 ? "open the tome" : "turn";
  };
  const flipTo = (next) => {
    const target = Math.max(0, Math.min(FLIPPABLE, next));
    if (target === page) return;
    // lift the sheet in motion above its neighbours for the turn
    const movingIdx = target > page ? page : target;
    const moving = sheets[movingIdx];
    page = target;
    renderBook(movingIdx);
    if (moving) {
      moving.style.zIndex = sheets.length + 2;
      setTimeout(() => renderBook(), 1150);
    }
  };
  renderBook();
  bookNext.addEventListener("click", () => flipTo(page + 1));
  bookPrev.addEventListener("click", () => flipTo(page - 1));
  document.getElementById("storyboard").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") flipTo(page + 1);
    if (e.key === "ArrowLeft") flipTo(page - 1);
  });

  /* ── original score player ─────────────────── */
  const scoreAudio = new Audio();
  scoreAudio.preload = "none";
  let currentTrack = null;

  const fmt = (s) => {
    if (!isFinite(s)) return "–:––";
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return m + ":" + String(sec).padStart(2, "0");
  };

  document.querySelectorAll(".track").forEach((track) => {
    const btn = track.querySelector(".track-play");
    const bar = track.querySelector(".track-bar");
    const fill = track.querySelector(".track-fill");
    const time = track.querySelector(".track-time");

    btn.addEventListener("click", () => {
      if (currentTrack === track && !scoreAudio.paused) {
        scoreAudio.pause();
        track.classList.remove("is-playing");
        return;
      }
      if (currentTrack !== track) {
        document.querySelectorAll(".track.is-playing").forEach((t) => t.classList.remove("is-playing"));
        document.querySelectorAll(".track .track-fill").forEach((f) => { if (f !== fill) f.style.width = "0%"; });
        scoreAudio.src = track.dataset.src;
        currentTrack = track;
      }
      scoreAudio.play().catch(() => {});
      track.classList.add("is-playing");
    });

    const seek = (clientX) => {
      if (currentTrack !== track || !isFinite(scoreAudio.duration)) return;
      const r = bar.getBoundingClientRect();
      scoreAudio.currentTime = Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * scoreAudio.duration;
    };
    bar.addEventListener("pointerdown", (e) => seek(e.clientX));
    bar.addEventListener("keydown", (e) => {
      if (currentTrack !== track || !isFinite(scoreAudio.duration)) return;
      if (e.key === "ArrowRight") { scoreAudio.currentTime += 10; e.preventDefault(); }
      if (e.key === "ArrowLeft") { scoreAudio.currentTime -= 10; e.preventDefault(); }
    });

    track._ui = { fill, time, bar };
  });

  scoreAudio.addEventListener("timeupdate", () => {
    if (!currentTrack) return;
    const { fill, time, bar } = currentTrack._ui;
    const pct = scoreAudio.duration ? (scoreAudio.currentTime / scoreAudio.duration) * 100 : 0;
    fill.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", Math.round(pct));
    time.textContent = fmt(scoreAudio.currentTime) + " / " + fmt(scoreAudio.duration);
  });
  scoreAudio.addEventListener("ended", () => {
    if (currentTrack) currentTrack.classList.remove("is-playing");
  });
  scoreAudio.addEventListener("pause", () => {
    if (currentTrack) currentTrack.classList.remove("is-playing");
  });
  scoreAudio.addEventListener("play", () => {
    if (currentTrack) currentTrack.classList.add("is-playing");
  });

  /* ── teaser player ─────────────────────────── */
  const teaserVideo = document.getElementById("teaserVideo");
  const teaserPlay = document.getElementById("teaserPlay");
  if (teaserVideo && teaserPlay) {
    teaserPlay.addEventListener("click", () => {
      scoreAudio.pause();
      teaserVideo.controls = true;
      teaserVideo.play().catch(() => {});
    });
    teaserVideo.addEventListener("play", () => {
      scoreAudio.pause();
      teaserPlay.classList.add("is-hidden");
      teaserVideo.controls = true;
    });
    teaserVideo.addEventListener("ended", () => {
      teaserPlay.classList.remove("is-hidden");
      teaserVideo.controls = false;
    });
  }

  /* ── lightbox (video + image) ──────────────── */
  const lightbox = document.getElementById("lightbox");
  const lbVideo = document.getElementById("lightboxVideo");
  const lbImg = document.getElementById("lightboxImg");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbClose = document.getElementById("lightboxClose");
  let lastFocus = null;

  const openLightbox = ({ video, image, title }) => {
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    if (video) {
      lbImg.hidden = true;
      lbVideo.hidden = false;
      lbVideo.src = video;
      lbVideo.play().catch(() => {});
      scoreAudio.pause();
      if (teaserVideo) teaserVideo.pause();
    } else {
      lbVideo.hidden = true;
      lbImg.hidden = false;
      lbImg.src = image;
      lbImg.alt = title || "";
    }
    lbTitle.textContent = title || "";
    document.body.style.overflow = "hidden";
    lbClose.focus();
  };
  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    lbVideo.pause();
    setTimeout(() => {
      lightbox.hidden = true;
      lbVideo.removeAttribute("src");
      lbVideo.load();
      lbImg.removeAttribute("src");
    }, 380);
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-video], [data-image]");
    if (!trigger) return;
    openLightbox({
      video: trigger.dataset.video,
      image: trigger.dataset.image,
      title: trigger.dataset.title,
    });
  });
  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  /* ── hero parallax (ring drifts with pointer) ── */
  const hero = document.getElementById("hero");
  if (matchMedia("(pointer: fine)").matches && !reduceMotion) {
    let hx = 0, hy = 0, hgx = 0, hgy = 0;
    hero.addEventListener("pointermove", (e) => {
      hgx = (e.clientX / innerWidth - 0.5) * 26;
      hgy = (e.clientY / innerHeight - 0.5) * 18;
    }, { passive: true });
    (function heroLoop() {
      hx += (hgx - hx) * 0.05;
      hy += (hgy - hy) * 0.05;
      hero.style.setProperty("--px", hx.toFixed(2) + "px");
      hero.style.setProperty("--py", hy.toFixed(2) + "px");
      requestAnimationFrame(heroLoop);
    })();
  }
})();
