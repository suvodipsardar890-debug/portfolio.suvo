/* ==========================================================
   SUVODIP SARDAR — Portfolio Interactions
   - Smooth scroll & active navbar highlight
   - Hero mouse-opposite drift + scroll parallax/fade
   - Services single-open accordion (Enter/Space accessible)
   - IntersectionObserver scroll reveals (70ms stagger)
   - Contact form inline validation + mailto + confirmation
   - Respects prefers-reduced-motion
   ========================================================== */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  /* --------------------------------------------------------
     0. Preloader — SUVODIP + lime waterFill bar
     -------------------------------------------------------- */
  const preloader = document.getElementById("preloader");
  if (preloader) {
    if (prefersReduced) {
      preloader.classList.add("go");
    } else {
      window.setTimeout(() => preloader.classList.add("go"), 1550);
    }
  }

  /* --------------------------------------------------------
     1. Active Navigation Link Tracking
     -------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[data-nav]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("data-nav")))
    .filter(Boolean);

  function syncNav() {
    const y = window.scrollY;
    const probe = y + window.innerHeight * 0.35;
    let activeId = "home";
    for (let i = 0; i < sections.length; i++) {
      if (probe >= sections[i].offsetTop) activeId = sections[i].id;
    }
    if (y < 100) activeId = "home";
    if (y + window.innerHeight >= document.documentElement.scrollHeight - 24) {
      activeId = "contact";
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === activeId);
    });
  }
  syncNav();
  window.addEventListener("scroll", syncNav, { passive: true });
  window.addEventListener("resize", syncNav, { passive: true });

  /* --------------------------------------------------------
     2. Smooth Anchor Scrolling
     -------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    });
  });

  /* --------------------------------------------------------
     3. Hero Mouse Parallax & Scroll Parallax/Fade
     -------------------------------------------------------- */
  const heroSection = document.getElementById("home");
  const heroWord = document.getElementById("heroWord");
  const heroTitle = document.getElementById("heroTitle");
  const heroPortraitWrap = document.getElementById("heroPortraitWrap");

  if (!prefersReduced) {
    // Mouse move: PORTFOLIO drifts slightly opposite cursor
    if (heroSection && heroWord && isFinePointer) {
      heroSection.addEventListener(
        "pointermove",
        (e) => {
          const r = heroSection.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          heroWord.style.transform = `translate3d(${(-nx * 28).toFixed(1)}px, ${(-ny * 16).toFixed(1)}px, 0)`;
        },
        { passive: true }
      );
      heroSection.addEventListener("pointerleave", () => {
        heroWord.style.transform = "translate3d(0, 0, 0)";
      });
    }

    // Scroll: portrait drifts down slowly, PORTFOLIO title fades out
    let ticking = false;
    function updateHeroScroll() {
      ticking = false;
      if (!heroSection) return;
      const y = window.scrollY;
      const h = heroSection.offsetHeight || window.innerHeight;
      const p = Math.min(Math.max(y / h, 0), 1);

      if (heroPortraitWrap) {
        heroPortraitWrap.style.transform = `translate3d(0, ${(p * 68).toFixed(1)}px, 0)`;
      }
      if (heroTitle) {
        heroTitle.style.opacity = String(Math.max(0, 1 - p * 1.45).toFixed(3));
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateHeroScroll);
        }
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------
     4. Services Accordion (single open, Enter/Space accessible)
     -------------------------------------------------------- */
  const rows = Array.from(document.querySelectorAll(".acc-row"));

  function setRow(row, open) {
    const panel = row.querySelector(".acc-panel");
    const trigger = row.querySelector(".acc-trigger");
    if (!panel || !trigger) return;
    row.classList.toggle("is-open", open);
    trigger.setAttribute("aria-expanded", String(open));
    panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
  }

  function syncHeights() {
    rows.forEach((row) => setRow(row, row.classList.contains("is-open")));
  }

  rows.forEach((row) => {
    const trigger = row.querySelector(".acc-trigger");
    if (!trigger) return;

    function toggle() {
      const wasOpen = row.classList.contains("is-open");
      rows.forEach((other) => setRow(other, false));
      if (!wasOpen) setRow(row, true);
    }

    trigger.addEventListener("click", toggle);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  syncHeights();
  window.addEventListener("resize", syncHeights, { passive: true });

  /* --------------------------------------------------------
     5. IntersectionObserver Scroll Reveals (70ms stagger)
        + scroll safety sweep so fast jumps never skip items
     -------------------------------------------------------- */
  const reveals = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    document
      .querySelectorAll(".accordion, .work-list, .intro-grid, .contact-grid")
      .forEach((group) => {
        Array.from(group.querySelectorAll(".reveal")).forEach((el, idx) => {
          el.style.transitionDelay = `${idx * 70}ms`;
        });
      });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );

    reveals.forEach((el) => io.observe(el));

    function revealPassed() {
      const limit = window.innerHeight + 20;
      reveals.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < limit) {
          el.classList.add("is-visible");
          io.unobserve(el);
        }
      });
    }
    revealPassed();
    window.addEventListener("scroll", revealPassed, { passive: true });
  }

  /* --------------------------------------------------------
     6. Get in touch Form — Inline validation + mailto:
     -------------------------------------------------------- */
  const form = document.getElementById("contactForm");
  const fName = document.getElementById("fName");
  const fEmail = document.getElementById("fEmail");
  const fPhone = document.getElementById("fPhone");
  const fSubject = document.getElementById("fSubject");
  const fMessage = document.getElementById("fMessage");
  const feedback = document.getElementById("formFeedback");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setMsg(text, kind) {
    if (!feedback) return;
    feedback.textContent = text;
    feedback.classList.remove("is-error", "is-success");
    if (kind) feedback.classList.add(kind);
  }

  if (form && fName && fEmail && fMessage) {
    [fName, fEmail, fMessage].forEach((input) => {
      input.addEventListener("input", () => {
        input.classList.remove("is-invalid");
        if (feedback && feedback.classList.contains("is-error")) setMsg("", "");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = fName.value.trim();
      const email = fEmail.value.trim();
      const phone = fPhone ? fPhone.value.trim() : "";
      const subj = fSubject ? fSubject.value.trim() : "";
      const message = fMessage.value.trim();

      [fName, fEmail, fMessage].forEach((el) => el.classList.remove("is-invalid"));

      if (!name) {
        fName.classList.add("is-invalid");
        setMsg("Please enter your name.", "is-error");
        fName.focus();
        return;
      }
      if (!emailRegex.test(email)) {
        fEmail.classList.add("is-invalid");
        setMsg("Please enter a valid email address.", "is-error");
        fEmail.focus();
        return;
      }
      if (!message) {
        fMessage.classList.add("is-invalid");
        setMsg("Please enter a message.", "is-error");
        fMessage.focus();
        return;
      }

      const subjectEnc = encodeURIComponent(subj || `Portfolio enquiry from ${name}`);
      const details = [message, "", `— ${name}`, `Email: ${email}`];
      if (phone) details.push(`Phone: ${phone}`);
      const bodyEnc = encodeURIComponent(details.join("\n"));

      const a = document.createElement("a");
      a.href = `mailto:suvodipsardar890@gmail.com?subject=${subjectEnc}&body=${bodyEnc}`;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setMsg(`Thanks ${name}!`, "is-success");
      form.reset();
    });
  }

  /* --------------------------------------------------------
     7. Rotating Dot-Matrix Earth Canvas (Fibonacci Sphere,
        ~11,000 points, real 180x90 land bitmask, zero 3D libs)
     -------------------------------------------------------- */
  const earthCanvas = document.getElementById("earthCanvas");
  const contactSection = document.getElementById("contact");

  if (earthCanvas && earthCanvas.getContext) {
    const ctx = earthCanvas.getContext("2d");
    const MASK_W = 180;
    const MASK_H = 90;
    const MASK_B64 =
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAf+AAAAAAAAAAAAAAAAAAAAAAAAAAAf//8AAAAAAAAAAAAAAAAAAAAAAAAAB///8AAAAAAAAAAAAAAAAAAAAAAAAAP///4AAAAAAAAAAQAAAAAAAAAAAAAAD///4AAAAAAAD///4AAAAACAAAAAAAA///4AAAQAAAf////+AAAAH//8AAgAAP//AAAf/gAH////////wAf/////8AAP/8AAA/////////////8A///////gAH/gAAB//////////////Af//////wAH/AAAD/////////////4Af//////4AD8AAAP/////////////gAP///////+D4AAAD////////////8AAPAD//////AAAAGB////////////4AAEAB//////gAAAHh////////////wAAAAA//////wAAAHj////////////wAAAAAP/////4AAAH/////////////gAAAAAH/////wAAAF///////////8AAAAAAAH/////wAAAH///////////4AAAAAAAD/////gAAAD///////////4AAAAAAAD////4AAAAf///////////zAAAAAAAD////gAAAAfw/////////+HAAAAAAAB////AAAAAfgTj///////+GAAAAAAAB///+AAAAAePAg///////uOAAAAAAAA///8AAAAAH/AAf//////ieAAAAAAAA///4AAAAAP/AAP//////x4AAAAAAAAf//wAAAAAP//+H//////xAAAAAAAAAD//wAAAAAf//////////wAAAAAAAAAB/g4AAAAA///////////gAAAAAAAAAB/g4AAAAA/////4H////gAAAAAAAAAB/AAAAAAB//////D///+AAAAAAAAAAA/CAAAAAD/////+B///8AAAAAAAAAAAfmAAAAAD/////+A/x/gAAAAAAAAAAAD+AAAAAH/////8A/h/ggAAAAAAAAAAAeAAAAAH/////gAfA/gwAAAAAAAAAAAHgAAAAD////6AAeAPg4AAAAAAAAAAABxAAAAD/////wAOAPAYAAAAAAAAAAAA//AAAB/////wAMAOAcAAAAAAAAAAAAv/gAAAf////gAEAGAcAAAAAAAAAAAAP/4AAAP////gAAAkBAAAAAAAAAAAAAP/8AAAAD///gAAA0HAAAAAAAAAAAAAP//AAAAD///AAAB0/AAAAAAAAAAAAAP//wAAAB//+AAAA4fAAAAAAAAAAAAAP//4AAAB//8AAAAcfAAAAAAAAAAAAAP//+AAAA//4AAAAMAAAAAAAAAAAAAAP///gAAA//4AAAAGAAAAAAAAAAAAAAH///gAAA//4AAAAAAAAAAAAAAAAAAAH///AAAA//4AAAAAAABAAAAAAAAAAAD///AAAA//4gAAAAAB5gAAAAAAAAAAB///AAAA//xgAAAAAH/gAAAAAAAAAAB//+AAAA//jgAAAAAf/wAAAAAAAAAAA//+AAAA//jgAAAAA//4AAAAAAAAAAA//8AAAAf/DAAAAAD//4AAAAAAAAAAA//8AAAAf/DAAAAAH//8AAAAAAAAAAA//4AAAAf+DAAAAAH//8AAAAAAAAAAA//wAAAAf+AAAAAAH//+AAAAAAAAAAA//gAAAAP8AAAAAAH//+AAAAAAAAAAA//AAAAAP4AAAAAAH//8AAAAAAAAAAA/+AAAAAHwAAAAAAH//8AAAAAAAAAAA/8AAAAAEAAAAAAAHwH8AEAAAAAAAAA/4AAAAAAAAAAAAAAAB4APAAAAAAAAB/gAAAAAAAAAAAAAAAAQAMAAAAAAAAB/AAAAAAAAAAAAAAAAAAAYAAAAAAAAB+AAAAAAAAAAAAAAAAAAAwAAAAAAAAB+AAAAAAAAAAAAAAAAAABwAAAAAAAAB8AAAAAAAAAAAAAAAAAAAgAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAgAAAAAAAAAAAAAAAAAP////////////////gAAAAgAAAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////";

    // Decode compact bitmask into fast Uint8Array
    const rawBin = window.atob(MASK_B64);
    const maskBytes = new Uint8Array(rawBin.length);
    for (let i = 0; i < rawBin.length; i++) maskBytes[i] = rawBin.charCodeAt(i);

    function isLand(lonDeg, latDeg) {
      let x = Math.floor(((lonDeg + 180) / 360) * MASK_W);
      let y = Math.floor(((90 - latDeg) / 180) * MASK_H);
      if (x < 0) x = 0;
      if (x >= MASK_W) x = MASK_W - 1;
      if (y < 0) y = 0;
      if (y >= MASK_H) y = MASK_H - 1;
      const idx = y * MASK_W + x;
      return (maskBytes[idx >> 3] & (1 << (7 - (idx & 7)))) !== 0;
    }

    // Generate regular latitude-longitude dotted grid (matches sleek parallel horizontal rows!)
    // Step ~2.4 deg latitude; longitude step scales by 1/cos(lat) for uniform visual spacing.
    const latPts = [];
    const latStep = 2.4;
    for (let latDeg = -84; latDeg <= 84; latDeg += latStep) {
      const latRad = (latDeg * Math.PI) / 180;
      const cosLat = Math.max(0.18, Math.cos(latRad));
      const sinLat = Math.sin(latRad);
      const count = Math.max(8, Math.round((360 / latStep) * cosLat));
      for (let j = 0; j < count; j++) {
        const lonDeg = -180 + (j / count) * 360;
        const lonRad = (lonDeg * Math.PI) / 180;
        const x = cosLat * Math.cos(lonRad);
        const y = sinLat;
        const z = cosLat * Math.sin(lonRad);
        latPts.push(x, y, z, isLand(lonDeg, latDeg) ? 1 : 0);
      }
    }
    const N = latPts.length / 4;
    const pts = new Float32Array(N * 3);
    const landFlag = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      pts[i * 3] = latPts[i * 4];
      pts[i * 3 + 1] = latPts[i * 4 + 1];
      pts[i * 3 + 2] = latPts[i * 4 + 2];
      landFlag[i] = latPts[i * 4 + 3];
    }

    // Subtle axial tilt (~17 deg) so Africa, Europe, and northern rim curve like reference
    const tilt = 0.29;
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);

    let size = 960;
    let radius = 420;

    function resizeGlobe() {
      const rect = earthCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const side = Math.max(320, Math.round(rect.width || 960));
      size = side;
      radius = side * 0.43;
      earthCanvas.width = Math.round(side * dpr);
      earthCanvas.height = Math.round(side * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Center Africa + Europe + Middle East front-and-center at initial load:
    // rz0 peaks at lonRad - angle = PI/2  =>  angle = lonRad(18 deg) - PI/2 = -1.257
    let angle = -1.25;
    let visible = true;
    let rafId = null;

    function drawFrame() {
      ctx.clearRect(0, 0, size, size);
      const cx = size * 0.5;
      const cy = size * 0.5;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // 1) Soft dreamy atmospheric outer haze (NO hard ring border!)
      const topAura = ctx.createRadialGradient(
        cx + radius * 0.14, cy - radius * 0.88, radius * 0.08,
        cx, cy, radius * 1.16
      );
      topAura.addColorStop(0, "rgba(182, 245, 138, 0.28)");
      topAura.addColorStop(0.28, "rgba(96, 178, 128, 0.18)");
      topAura.addColorStop(0.58, "rgba(32, 62, 68, 0.09)");
      topAura.addColorStop(0.84, "rgba(10, 16, 20, 0.02)");
      topAura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = topAura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // 2) Clipped volumetric dark planet interior (deep navy-slate ocean + soft northern lime-mint wash + subtle bottom glow)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Base deep ocean sphere shading
      const bodyGrad = ctx.createRadialGradient(
        cx + radius * 0.08, cy - radius * 0.22, radius * 0.08,
        cx, cy, radius
      );
      bodyGrad.addColorStop(0, "rgba(20, 28, 40, 0.62)");
      bodyGrad.addColorStop(0.58, "rgba(10, 14, 22, 0.86)");
      bodyGrad.addColorStop(1, "rgba(2, 4, 7, 0.96)");
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Soft upper-right / north emerald-lime atmospheric wash INSIDE sphere edge (exact reference look!)
      const northGlow = ctx.createRadialGradient(
        cx + radius * 0.34, cy - radius * 0.72, radius * 0.04,
        cx + radius * 0.18, cy - radius * 0.42, radius * 0.85
      );
      northGlow.addColorStop(0, "rgba(195, 255, 130, 0.44)");
      northGlow.addColorStop(0.32, "rgba(112, 195, 118, 0.22)");
      northGlow.addColorStop(0.68, "rgba(42, 86, 82, 0.08)");
      northGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = northGlow;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Subtle upper-left soft sage-mint rim bounce
      const nwGlow = ctx.createRadialGradient(
        cx - radius * 0.74, cy - radius * 0.56, radius * 0.02,
        cx - radius * 0.52, cy - radius * 0.36, radius * 0.62
      );
      nwGlow.addColorStop(0, "rgba(138, 222, 132, 0.26)");
      nwGlow.addColorStop(0.45, "rgba(56, 118, 86, 0.10)");
      nwGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = nwGlow;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Subtle bottom atmospheric crescent haze (seen behind "Write something...")
      const southGlow = ctx.createRadialGradient(
        cx + radius * 0.06, cy + radius * 0.96, radius * 0.02,
        cx, cy + radius * 0.78, radius * 0.58
      );
      southGlow.addColorStop(0, "rgba(150, 210, 108, 0.24)");
      southGlow.addColorStop(0.45, "rgba(62, 105, 92, 0.10)");
      southGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = southGlow;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // 3) Crisp horizontal latitude-longitude round dot-matrix continents!
      const dotRBase = Math.max(1.15, size * 0.0021);
      for (let i = 0; i < N; i++) {
        const px = pts[i * 3];
        const py = pts[i * 3 + 1];
        const pz = pts[i * 3 + 2];

        // Rotate west -> east around Y axis
        const rx = px * cosA + pz * sinA;
        const rz0 = -px * sinA + pz * cosA;
        // Axial tilt around X axis
        const ry = py * cosTilt - rz0 * sinTilt;
        const rz = py * sinTilt + rz0 * cosTilt;

        if (rz < -0.02) continue;

        const sx = cx + rx * radius;
        const sy = cy - ry * radius;
        const depth = Math.max(0, Math.min(1, rz));
        const edgeFade = Math.pow(depth, 0.55); // smoothly softens dots right at sphere horizon

        // Blend cool slate-silver-blue continents with warm mint/lime atmospheric light near top & bottom rims
        const upperLight = Math.max(0, Math.min(1, (ry + 0.08) / 0.92));
        const topRightBias = Math.max(0, Math.min(1, (rx * 0.55 + ry * 0.85 - 0.12) / 0.95));
        const fresnel = Math.pow(1 - depth, 1.85);
        const lowerRim = Math.max(0, (-ry - 0.58) / 0.42) * fresnel;
        const greenMix = Math.min(1, topRightBias * 0.72 + upperLight * fresnel * 0.88 + lowerRim * 0.95);

        if (landFlag[i]) {
          // Cool blue-silver dots in mid-globe transitioning smoothly into luminous mint-lime on northern rim!
          const rr = Math.round(148 + (196 - 148) * greenMix + depth * 22);
          const gg = Math.round(170 + (248 - 170) * greenMix + depth * 18);
          const bb = Math.round(202 + (142 - 202) * greenMix + depth * 14);
          const alpha = (0.14 + edgeFade * 0.62 + fresnel * upperLight * 0.24);
          const dr = dotRBase * (0.72 + depth * 0.42);
          ctx.fillStyle = `rgba(${Math.min(255, rr)},${Math.min(255, gg)},${Math.min(255, bb)},${Math.min(0.95, alpha).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, dr, 0, Math.PI * 2);
          ctx.fill();
        } else if (depth > 0.04) {
          // Ultra-subtle cool blue-grey ocean grid dots (adds authentic reference texture!)
          const oAlpha = (0.025 + depth * 0.045 + fresnel * upperLight * 0.075);
          ctx.fillStyle = greenMix > 0.42
            ? `rgba(145,220,140,${oAlpha.toFixed(3)})`
            : `rgba(115,140,175,${oAlpha.toFixed(3)})`;
          ctx.fillRect(sx - 0.55, sy - 0.55, 1.1, 1.1);
        }
      }

      // Soft feathered dark inner edge vignette so the sphere melts gently into #000 (no hard cutout line!)
      const edgeMask = ctx.createRadialGradient(
        cx, cy, radius * 0.72,
        cx, cy, radius * 1.01
      );
      edgeMask.addColorStop(0, "rgba(0, 0, 0, 0)");
      edgeMask.addColorStop(0.76, "rgba(0, 0, 0, 0.16)");
      edgeMask.addColorStop(1, "rgba(0, 0, 0, 0.78)");
      ctx.fillStyle = edgeMask;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      ctx.restore();
    }

    function loop() {
      if (!visible || prefersReduced) {
        rafId = null;
        return;
      }
      angle += 0.0022; // smooth continuous west -> east spin
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    }

    resizeGlobe();
    drawFrame();
    window.addEventListener(
      "resize",
      () => {
        resizeGlobe();
        drawFrame();
      },
      { passive: true }
    );

    if (!prefersReduced) {
      if ("IntersectionObserver" in window && contactSection) {
        const gio = new IntersectionObserver(
          (entries) => {
            visible = entries[0].isIntersecting;
            if (visible && !rafId) {
              rafId = window.requestAnimationFrame(loop);
            }
          },
          { threshold: 0.02 }
        );
        gio.observe(contactSection);
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    }
  }

  /* ==========================================================
     7. INTERACTIVE ACTION FIGURE (click / Enter / Space burst wave)
     ========================================================== */
  const actionFigure = document.getElementById("actionFigure");
  if (actionFigure && !prefersReduced) {
    let waveTimer = null;
    const triggerFastWave = () => {
      actionFigure.classList.add("is-waving-fast");
      if (waveTimer) window.clearTimeout(waveTimer);
      waveTimer = window.setTimeout(() => {
        actionFigure.classList.remove("is-waving-fast");
      }, 2200);
    };
    actionFigure.addEventListener("click", triggerFastWave);
    actionFigure.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerFastWave();
      }
    });
  }

  /* ==========================================================
     8. INTRO BIO SCROLL-SCRUBBED WORD REVEAL + "Intro" EMERGE
        FROM BEHIND BIO BOX (fully reversible on scroll up/down)
     ========================================================== */
  const introHeading = document.getElementById("introHeading");
  const bioCard = document.querySelector(".bio-glass");
  const bioParagraph = bioCard ? bioCard.querySelector("p") : null;

  if (bioCard && bioParagraph && !prefersReduced) {
    const wordSpans = [];

    // Recursively wrap every word in <span class="sr-word">, preserving <strong> tags & whitespace
    function wrapTextNodes(parent) {
      const nodes = Array.from(parent.childNodes);
      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          if (!text || !text.trim()) return;
          const frag = document.createDocumentFragment();
          const parts = text.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "sr-word";
              span.textContent = part;
              frag.appendChild(span);
              wordSpans.push(span);
            }
          });
          parent.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          wrapTextNodes(node);
        }
      });
    }

    wrapTextNodes(bioParagraph);

    if (wordSpans.length > 0) {
      bioCard.classList.add("is-scrub-ready");
      const total = wordSpans.length;
      const spread = 5.5; // soft illumination feather width in words
      const minOpacity = 0.16;
      let bioTicking = false;

      function updateBioReveal() {
        bioTicking = false;
        const rect = bioCard.getBoundingClientRect();
        const vh = window.innerHeight || 900;

        // Big "Intro" heading emerges smoothly UP from behind .bio-glass (z-index 1 < 3)
        // when scrolling down into #about, and tucks BACK behind it when scrolling back up!
        if (introHeading) {
          const hStart = vh * 0.94;
          const hEnd = vh * 0.48;
          const hp = Math.min(Math.max((hStart - rect.top) / Math.max(hStart - hEnd, 120), 0), 1);
          const hEased = hp * hp * (3 - 2 * hp);
          const tyPct = (1 - hEased) * 128; // tucked cleanly behind top edge of .bio-glass
          const sc = 0.94 + 0.06 * hEased;
          const hOp = 0.15 + 0.85 * hEased;
          introHeading.style.transform = `translate3d(0, ${tyPct.toFixed(1)}%, 0) scale(${sc.toFixed(3)})`;
          introHeading.style.opacity = hOp.toFixed(3);
        }

        // Starts illuminating words when card enters bottom 94% of viewport;
        // reaches 100% illuminated when card top arrives around 44% of viewport.
        const startY = vh * 0.94;
        const endY = vh * 0.44;
        const denom = Math.max(startY - endY, 120);
        const progress = Math.min(Math.max((startY - rect.top) / denom, 0), 1);

        const cursor = progress * (total + spread);
        for (let i = 0; i < total; i++) {
          const local = Math.min(Math.max((cursor - i) / spread, 0), 1);
          const eased = local * local * (3 - 2 * local); // smoothstep feather
          const op = minOpacity + (1 - minOpacity) * eased;
          wordSpans[i].style.opacity = op.toFixed(3);
        }
      }

      function onBioScroll() {
        if (!bioTicking) {
          bioTicking = true;
          window.requestAnimationFrame(updateBioReveal);
        }
      }

      updateBioReveal();
      window.addEventListener("scroll", onBioScroll, { passive: true });
      window.addEventListener("resize", onBioScroll, { passive: true });
    }
  }
})();
