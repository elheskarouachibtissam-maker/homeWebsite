/* ============================================================
   AMINE KAROUACH — scroll experience
   Boot gate → loader → canvas scrub hero → section system →
   slider → counters → process pin → marquees → chrome
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 0. Boot gate ---------- */

  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  var html = document.documentElement;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 768px)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var hasLenis = !!window.Lenis;
  var lowCapability =
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    window.innerWidth < 360 ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

  var SCRUB_MODE = hasGsap && !prefersReduced && !lowCapability;

  var FRAME_DIR = isMobile ? "frames-mobile/" : "frames/";
  var FRAME_COUNT = isMobile ? 120 : 240;
  var IMAGE_SCALE = 1.0; // full-bleed cover (no padded border)
  var ACTIVE_START = 0.14;
  var ACTIVE_END = 0.86;
  var CANVAS_SPEED = 1.2;
  var IVORY = { r: 236, g: 223, b: 206 };

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  /* ---------- Always-on chrome (works in every mode) ---------- */

  initMobileMenu();
  initSlider();
  initFloatingButton();

  if (!SCRUB_MODE) {
    bootStatic();
  } else {
    bootScrub();
  }

  /* ============================================================
     STATIC MODE — reduced motion / no GSAP / low capability
     ============================================================ */

  function bootStatic() {
    html.classList.add("static-hero");
    // Counters show final values
    qa(".stat-number").forEach(function (el) {
      el.textContent = el.dataset.value;
    });
    initHeaderBasic();
    initAnchorsNative();

    // Gentle opacity-only entrances if GSAP made it but motion is reduced
    if (hasGsap && prefersReduced) {
      gsap.registerPlugin(ScrollTrigger);
      qa(".section[data-animation]").forEach(function (section) {
        gsap.from(section, {
          opacity: 0,
          duration: 0.4,
          scrollTrigger: { trigger: section, start: "top 85%" }
        });
      });
    }
  }

  /* ============================================================
     SCRUB MODE — the full experience
     ============================================================ */

  function bootScrub() {
    gsap.registerPlugin(ScrollTrigger);
    html.classList.add("is-animatable");

    /* Pre-paint initial states (loader covers the page anyway) */
    gsap.set(".hero-heading .line-inner", { yPercent: 110, visibility: "visible" });
    gsap.set([".hero-eyebrow", ".hero-sub", ".hero-intro .cta-row", ".hero-tagline-mobile"], { autoAlpha: 0, y: 24 });
    gsap.set(".eyebrow-rule", { scaleX: 0 });
    gsap.set([".scroll-indicator", ".hero-locations"], { autoAlpha: 0 });
    gsap.set(".site-header", { yPercent: -110 });

    /* ---------- Lenis ---------- */
    var lenis = null;
    var lenisRaf = null;
    if (hasLenis) {
      lenis = new Lenis({
        duration: 1.2,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true
      });
      lenis.on("scroll", ScrollTrigger.update);
      lenisRaf = function (time) { lenis.raf(time * 1000); };
      gsap.ticker.add(lenisRaf);
      gsap.ticker.lagSmoothing(0);
    }
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Language switches change text length / font / direction → re-measure
    // all scroll positions (pins, triggers). Refresh again once the newly
    // requested font (e.g. Arabic) has swapped in. The persistent .line-inner
    // elements keep their GSAP transforms, so the hero reveal stays intact.
    var i18nRefresh = null;
    document.addEventListener("i18n:applied", function () {
      clearTimeout(i18nRefresh);
      i18nRefresh = setTimeout(function () {
        ScrollTrigger.refresh();
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
        }
      }, 60);
    });

    initAnchorsLenis(lenis);
    initHeaderScrub();

    /* ---------- Canvas renderer ---------- */
    var canvas = q("#canvas");
    var ctx = canvas.getContext("2d");
    var canvasWrap = q(".canvas-wrap");
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var frames = new Array(FRAME_COUNT).fill(null);
    var loadedFlags = new Array(FRAME_COUNT).fill(false);
    var edgeColors = {};
    var currentFrame = 0;

    function framePath(i) {
      var n = String(i + 1);
      while (n.length < 4) n = "0" + n;
      return FRAME_DIR + "frame_" + n + ".webp";
    }

    function sizeCanvas() {
      canvas.width = Math.round(window.innerWidth * DPR);
      canvas.height = Math.round(window.innerHeight * DPR);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      drawFrame(currentFrame);
    }

    function sampleEdge(img, idx) {
      try {
        var s = 12;
        var off = document.createElement("canvas");
        off.width = s; off.height = s;
        var octx = off.getContext("2d");
        octx.drawImage(img, 0, 0, s, s);
        var data = octx.getImageData(0, 0, s, s).data;
        var r = 0, g = 0, b = 0, n = 0;
        for (var y = 0; y < s; y++) {
          for (var x = 0; x < s; x++) {
            if (x === 0 || y === 0 || x === s - 1 || y === s - 1) {
              var i = (y * s + x) * 4;
              r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
            }
          }
        }
        edgeColors[idx] = {
          r: 0.65 * (r / n) + 0.35 * IVORY.r,
          g: 0.65 * (g / n) + 0.35 * IVORY.g,
          b: 0.65 * (b / n) + 0.35 * IVORY.b
        };
      } catch (e) {
        edgeColors[idx] = IVORY;
      }
    }

    function bgFor(index) {
      var cp = Math.floor(index / 20) * 20;
      if (!edgeColors[cp] && frames[cp]) sampleEdge(frames[cp], cp);
      while (cp >= 0 && !edgeColors[cp]) cp -= 20;
      return edgeColors[cp] || IVORY;
    }

    function nearestLoaded(index) {
      var i = index;
      while (i >= 0 && !loadedFlags[i]) i--;
      return i;
    }

    function drawFrame(index) {
      var i = nearestLoaded(index);
      if (i < 0) return;
      var img = frames[i];
      var cw = canvas.width, ch = canvas.height;
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
      var dw = iw * scale, dh = ih * scale;
      var dx = (cw - dw) / 2, dy = (ch - dh) / 2;
      var bg = bgFor(i);
      ctx.fillStyle = "rgb(" + (bg.r | 0) + "," + (bg.g | 0) + "," + (bg.b | 0) + ")";
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function loadFrame(i) {
      return new Promise(function (resolve) {
        var img = new Image();
        img.onload = function () {
          frames[i] = img;
          loadedFlags[i] = true;
          resolve(true);
        };
        img.onerror = function () { resolve(false); };
        img.src = framePath(i);
      });
    }

    /* ---------- Loader / preloader ---------- */
    var loader = q("#loader");
    var loaderBar = q("#loader-bar");
    var loaderPercent = q("#loader-percent");
    var started = false;

    var PHASE1_FRAMES = 12;
    var phase1Total = PHASE1_FRAMES + 4; // + hero-cover, before, after, fonts
    var phase1Done = 0;

    function tickPhase1() {
      phase1Done++;
      var p = clamp01(phase1Done / phase1Total);
      loaderBar.style.transform = "scaleX(" + p + ")";
      loaderPercent.textContent = Math.round(p * 100);
    }

    function preloadStill(src) {
      return new Promise(function (resolve) {
        var img = new Image();
        img.onload = img.onerror = function () { resolve(); };
        img.src = src;
      });
    }

    var escapeTimer = setTimeout(function () {
      if (!started) {
        // Network stalled — bail out to the static page. The pre-paint
        // gsap.set states (shifted headline lines, hidden header) must be
        // cleared or the fallback page renders headless and headline-less.
        html.classList.remove("is-animatable");
        html.classList.add("static-hero");
        loader.style.display = "none";
        gsap.set([
          ".hero-heading .line-inner", ".hero-eyebrow", ".eyebrow-rule",
          ".hero-sub", ".hero-intro .cta-row", ".hero-tagline-mobile",
          ".hero-locations", ".scroll-indicator", ".site-header"
        ], { clearProps: "all" });
        qa(".stat-number").forEach(function (el) { el.textContent = el.dataset.value; });
        if (lenis) {
          if (lenisRaf) gsap.ticker.remove(lenisRaf);
          lenis.destroy();
        }
        started = true;
      }
    }, 10000);

    var phase1 = [];
    for (var f = 0; f < Math.min(PHASE1_FRAMES, FRAME_COUNT); f++) {
      phase1.push(loadFrame(f).then(tickPhase1));
    }
    phase1.push(preloadStill("assets/hero-cover.webp").then(tickPhase1));
    phase1.push(preloadStill("assets/before.webp").then(tickPhase1));
    phase1.push(preloadStill("assets/after.webp").then(tickPhase1));
    phase1.push(
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve())
        .then(tickPhase1)
    );

    Promise.all(phase1).then(function () {
      if (started) return;
      started = true;
      clearTimeout(escapeTimer);
      startExperience();
      loadPhase2();
    });

    function loadPhase2() {
      var bar = document.createElement("div");
      bar.style.cssText = "position:fixed;top:0;left:0;right:0;height:2px;z-index:160;background:#3F2B12;transform:scaleX(0);transform-origin:left center;pointer-events:none;";
      document.body.appendChild(bar);
      var next = PHASE1_FRAMES;
      var done = PHASE1_FRAMES;
      var CONCURRENCY = 4;

      function pump() {
        if (next >= FRAME_COUNT) return Promise.resolve();
        var i = next++;
        return loadFrame(i).then(function () {
          done++;
          bar.style.transform = "scaleX(" + clamp01(done / FRAME_COUNT) + ")";
          return pump();
        });
      }

      var lanes = [];
      for (var l = 0; l < CONCURRENCY; l++) lanes.push(pump());
      Promise.all(lanes).then(function () { bar.remove(); });
    }

    /* ---------- Start: loader out, intro in, build triggers ---------- */

    function startExperience() {
      sizeCanvas();
      drawFrame(0);

      buildHeroTrigger();
      buildSections();
      buildProcess();
      buildMarquees();
      buildCounters();
      buildSliderEntrance();

      var tl = gsap.timeline();
      tl.to(loader, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.9,
        ease: "power4.inOut",
        onComplete: function () { loader.style.display = "none"; }
      });
      tl.to(".hero-eyebrow", { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.3);
      tl.to(".eyebrow-rule", { scaleX: 1, duration: 0.9, ease: "power3.out" }, 0.45);
      tl.to(".hero-heading .line-inner", { yPercent: 0, duration: 1.0, stagger: 0.09, ease: "power3.out" }, 0.5);
      tl.to(".hero-sub", { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 1.05);
      tl.to(".hero-intro .cta-row", { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 1.25);
      tl.to(".hero-tagline-mobile", { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 1.3);
      tl.to(".site-header", { yPercent: 0, duration: 0.8, ease: "power3.out" }, 0.2);
      tl.to([".hero-locations", ".scroll-indicator"], { autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 1.5);
      tl.call(function () { ScrollTrigger.refresh(); });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
      }
    }

    /* ---------- Hero scrub ---------- */

    var heroIntro = q(".hero-intro");
    var scrollIndicator = q(".scroll-indicator");
    var heroLocations = q(".hero-locations");
    var beats = [];

    function buildBeat(sel, enter, leave, type) {
      var el = q(sel);
      var children = qa(".beat-label, .beat-heading, .beat-body, .beat-link", el);
      var tl = gsap.timeline({ paused: true });
      tl.set(el, { autoAlpha: 1 });
      var fromVars = { autoAlpha: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" };
      if (type === "slide-left") fromVars.x = -80;
      else if (type === "slide-right") fromVars.x = 80;
      else fromVars.y = 50;
      tl.from(children, fromVars);
      beats.push({ el: el, tl: tl, enter: enter, leave: leave, active: false });
    }

    buildBeat(".beat-a", 0.22, 0.38, "slide-left");
    buildBeat(".beat-b", 0.42, 0.58, "slide-right");
    buildBeat(".beat-c", 0.66, 0.92, "fade-up");

    function heroProgress(p) {
      // Circle wipe (0.08 → 0.18)
      var wp = clamp01((p - 0.08) / 0.10);
      var radius = wp * 75;
      var cy = 55 - wp * 5;
      canvasWrap.style.clipPath = "circle(" + radius + "% at 50% " + cy + "%)";

      // Intro lifts out (0.08 → 0.14)
      var ip = clamp01((p - 0.08) / 0.06);
      heroIntro.style.opacity = String(1 - ip);
      heroIntro.style.transform = "translateY(" + (-60 * ip) + "px)";
      heroIntro.style.pointerEvents = ip >= 0.99 ? "none" : "";

      // Corner annotations fade early; below the threshold the intro
      // timeline owns their opacity (inline style cleared)
      if (p > 0.001) {
        var cornerFade = String(1 - clamp01(p / 0.05));
        scrollIndicator.style.opacity = cornerFade;
        if (heroLocations) heroLocations.style.opacity = cornerFade;
      } else {
        scrollIndicator.style.opacity = "";
        if (heroLocations) heroLocations.style.opacity = "";
      }

      // Frame scrub (windowed)
      var fp = clamp01(((p - ACTIVE_START) / (ACTIVE_END - ACTIVE_START)) * CANVAS_SPEED);
      var index = Math.min(Math.floor(fp * FRAME_COUNT), FRAME_COUNT - 1);
      if (index !== currentFrame) {
        currentFrame = index;
        requestAnimationFrame(function () { drawFrame(currentFrame); });
      }

      // Beats
      beats.forEach(function (b) {
        var active = p >= b.enter && p <= b.leave;
        if (active && !b.active) { b.active = true; b.tl.play(); }
        else if (!active && b.active) { b.active = false; b.tl.reverse(); }
      });
    }

    function buildHeroTrigger() {
      ScrollTrigger.create({
        trigger: "#hero-stage",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: function (self) { heroProgress(self.progress); }
      });
    }

    /* ---------- Section entrance system ---------- */

    var CHILD_SELECTOR = [
      ".section-label", ".section-heading", ".section-body", ".section-note",
      ".cta-row", ".ba-frame", ".service-row", ".project-item",
      ".stat", ".quote-glyph", ".quote", ".contact-phone", ".process-step"
    ].join(", ");

    function buildSections() {
      qa(".section[data-animation]").forEach(function (section) {
        if (section.id === "process" && !isMobile) return; // pinned — custom build
        var type = section.dataset.animation;
        var persist = section.dataset.persist === "true";
        var children = qa(CHILD_SELECTOR, section);
        if (!children.length) return;

        var st = {
          trigger: section,
          start: "top 72%",
          toggleActions: persist ? "play none none none" : "play none none reverse"
        };
        var tl = gsap.timeline({ scrollTrigger: st });

        switch (type) {
          case "fade-up":
            tl.from(children, { y: 50, autoAlpha: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });
            break;
          case "slide-left":
            tl.from(children, { x: -80, autoAlpha: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" });
            break;
          case "slide-right":
            tl.from(children, { x: 80, autoAlpha: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" });
            break;
          case "scale-up":
            tl.from(children, { scale: 0.92, y: 30, autoAlpha: 0, stagger: 0.12, duration: 1.0, ease: "power2.out" });
            break;
          case "rotate-in":
            tl.from(children, { y: 40, rotation: 3, autoAlpha: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" });
            break;
          case "stagger-up":
            tl.from(children, { y: 60, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" });
            break;
          case "clip-reveal":
            // clearProps removes the inline clip-path once revealed — otherwise
            // inset(0%) keeps clipping overflowing children (e.g. the
            // contact-phone hover underline at bottom:-6px). On reverse GSAP
            // re-applies it from the tween's recorded values.
            tl.fromTo(children,
              { clipPath: "inset(100% 0 0 0)", autoAlpha: 0 },
              { clipPath: "inset(0% 0 0 0)", autoAlpha: 1, stagger: 0.15, duration: 1.2, ease: "power4.inOut", clearProps: "clipPath" });
            break;
        }

        // Hairline label rules draw in
        var rule = q(".label-rule", section);
        if (rule) tl.from(rule, { scaleX: 0, duration: 0.6, ease: "power3.out" }, 0.1);
      });

      // Project images settle from a gentle inner zoom
      qa(".project-media img").forEach(function (img) {
        gsap.from(img, {
          scale: 1.12,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: img.closest(".project-item"), start: "top 78%" }
        });
      });
    }

    /* ---------- Process pin ---------- */

    function buildProcess() {
      if (isMobile) return;
      var section = q("#process");
      var steps = qa(".process-step", section);
      var nums = qa(".process-num .num", section);
      var stepsWrap = q(".process-steps", section);

      section.classList.add("is-pinned");

      // Absolute-stack steps at equal height
      var maxH = 0;
      steps.forEach(function (s) { maxH = Math.max(maxH, s.offsetHeight); });
      stepsWrap.style.position = "relative";
      stepsWrap.style.height = maxH + "px";
      steps.forEach(function (s, i) {
        s.style.position = "absolute";
        s.style.top = "0";
        s.style.left = "0";
        if (i > 0) gsap.set(s, { autoAlpha: 0 });
      });
      nums.forEach(function (n, i) {
        if (i > 0) gsap.set(n, { autoAlpha: 0 });
      });

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: true,
          anticipatePin: 1
        }
      });

      tl.fromTo(".process-rule-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 4 }, 0);
      tl.to({}, { duration: 0.8 }, 0); // dwell on step 1

      steps.forEach(function (step, i) {
        if (i === 0) return;
        var at = 0.8 + (i - 1) * 1.0;
        tl.to(steps[i - 1], { y: -40, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, at);
        tl.fromTo(step,
          { y: 40, rotation: 3, autoAlpha: 0 },
          { y: 0, rotation: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" }, at + 0.3);
        tl.to(nums[i - 1], { autoAlpha: 0, y: -16, duration: 0.3 }, at);
        tl.fromTo(nums[i],
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.4 }, at + 0.25);
        tl.to({}, { duration: 0.55 }, at + 0.75); // dwell
      });

      // Label entrance (pin starts at top, so animate label separately)
      gsap.from(q(".section-label", section), {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 80%" }
      });
    }

    /* ---------- Marquees ---------- */

    function buildMarquees() {
      var a = q(".marquee-a .marquee-text");
      var b = q(".marquee-b .marquee-text");
      if (a) {
        gsap.fromTo(a, { xPercent: 0 }, {
          xPercent: -22,
          ease: "none",
          scrollTrigger: { trigger: ".marquee-a", start: "top bottom", end: "bottom top", scrub: true }
        });
      }
      if (b) {
        gsap.fromTo(b, { xPercent: -25 }, {
          xPercent: -7,
          ease: "none",
          scrollTrigger: { trigger: ".marquee-b", start: "top bottom", end: "bottom top", scrub: true }
        });
      }
    }

    /* ---------- Counters ---------- */

    function buildCounters() {
      qa(".stat-number").forEach(function (el) {
        var target = parseFloat(el.dataset.value);
        var decimals = parseInt(el.dataset.decimals || "0", 10);
        el.textContent = target;
        gsap.from(el, {
          textContent: 0,
          duration: 2,
          ease: "power1.out",
          snap: { textContent: decimals === 0 ? 1 : 0.01 },
          scrollTrigger: {
            trigger: el.closest(".section"),
            start: "top 70%",
            toggleActions: "play none none reverse"
          }
        });
      });
    }

    /* ---------- Slider entrance sweep ---------- */

    function buildSliderEntrance() {
      var frame = q(".ba-frame");
      if (!frame) return;
      gsap.fromTo(frame,
        { "--ba": "100%" },
        {
          "--ba": "50%",
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: frame, start: "top 70%", once: true },
          onComplete: function () {
            var handle = q(".ba-handle", frame);
            if (handle) handle.setAttribute("aria-valuenow", "50");
          }
        });
    }

    /* ---------- Header (scrub mode) ---------- */

    function initHeaderScrub() {
      var header = q("#site-header");
      var lastY = 0;
      var hidden = false;
      var headerY = gsap.quickTo(header, "yPercent", { duration: 0.4, ease: "power3.out" });

      // The hero is a dark photo/canvas for the whole hero stage, so the
      // header stays light until the ivory content sheet (#page) arrives.
      ScrollTrigger.create({
        trigger: "#page",
        start: "top top",
        onEnter: function () { header.classList.add("is-scrolled"); },
        onLeaveBack: function () { header.classList.remove("is-scrolled"); }
      });

      // Hide on scroll-down, reveal on scroll-up
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: function (self) {
          var y = self.scroll();
          var goingDown = y > lastY + 2;
          var goingUp = y < lastY - 2;
          if (goingDown && y > window.innerHeight * 1.5 && !hidden) { hidden = true; headerY(-110); }
          else if (goingUp && hidden) { hidden = false; headerY(0); }
          lastY = y;
        }
      });
    }

    /* ---------- Resize ---------- */

    var resizeTimer = null;
    var lastWidth = window.innerWidth;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCanvas();
        // Height-only changes are mobile address-bar churn — a full
        // refresh there causes mid-scroll jumps
        if (window.innerWidth !== lastWidth) {
          lastWidth = window.innerWidth;
          ScrollTrigger.refresh();
        }
      }, 200);
    });
  }

  /* ============================================================
     SHARED MODULES (no GSAP required)
     ============================================================ */

  /* ---------- Before/After slider ---------- */

  function initSlider() {
    var frame = q(".ba-frame");
    if (!frame) return;
    var handle = q(".ba-handle", frame);
    var dragging = false;
    var intent = false;
    var startX = 0, startY = 0;
    var raf = null;

    function setBa(clientX) {
      var rect = frame.getBoundingClientRect();
      var v = clamp01((clientX - rect.left) / rect.width) * 100;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        frame.style.setProperty("--ba", v + "%");
        handle.setAttribute("aria-valuenow", String(Math.round(v)));
        raf = null;
      });
    }

    frame.addEventListener("pointerdown", function (e) {
      startX = e.clientX;
      startY = e.clientY;
      intent = false;
      if (e.target === handle || handle.contains(e.target)) {
        dragging = true;
        frame.setPointerCapture(e.pointerId);
        setBa(e.clientX);
      } else if (e.pointerType === "mouse") {
        dragging = true;
        frame.setPointerCapture(e.pointerId);
        setBa(e.clientX);
      } else {
        dragging = true; // touch: wait for horizontal intent before capturing
      }
    });

    frame.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      if (!intent) {
        var dx = Math.abs(e.clientX - startX);
        var dy = Math.abs(e.clientY - startY);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { dragging = false; return; } // vertical pan — let the page scroll
        intent = true;
        try { frame.setPointerCapture(e.pointerId); } catch (err) { /* already captured */ }
      }
      setBa(e.clientX);
    });

    ["pointerup", "pointercancel"].forEach(function (evt) {
      frame.addEventListener(evt, function () { dragging = false; intent = false; });
    });

    handle.addEventListener("keydown", function (e) {
      var current = parseFloat(handle.getAttribute("aria-valuenow")) || 50;
      var step = e.shiftKey ? 10 : 2;
      var next = null;
      if (e.key === "ArrowLeft") next = current - step;
      else if (e.key === "ArrowRight") next = current + step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 100;
      if (next === null) return;
      e.preventDefault();
      next = Math.min(100, Math.max(0, next));
      frame.style.setProperty("--ba", next + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(next)));
    });
  }

  /* ---------- Floating WhatsApp ---------- */

  function initFloatingButton() {
    var btn = q(".float-whatsapp");
    if (!btn) return;
    var visible = false;
    window.addEventListener("scroll", function () {
      var show = window.scrollY > window.innerHeight;
      if (show !== visible) {
        visible = show;
        btn.classList.toggle("is-visible", show);
      }
    }, { passive: true });
  }

  /* ---------- Mobile menu ---------- */

  function initMobileMenu() {
    var toggle = q(".menu-toggle");
    var menu = q("#mobile-menu");
    if (!toggle || !menu) return;
    var open = false;

    // The fixed header sits above the overlay (z-index 100 vs 90), so its
    // tel/CTA links stay tabbable behind the open menu. Pull them out of the
    // tab order while the menu is open so the focus trap can't leak to them.
    var headerLeaks = qa(".header-tel, .header-cta");

    function setOpen(state) {
      open = state;
      toggle.setAttribute("aria-expanded", String(state));
      toggle.setAttribute("aria-label", state ? "Close menu" : "Open menu");
      menu.hidden = !state;
      document.body.style.overflow = state ? "hidden" : "";
      document.documentElement.style.overflow = state ? "hidden" : "";
      headerLeaks.forEach(function (el) {
        if (state) { el.setAttribute("tabindex", "-1"); el.setAttribute("aria-hidden", "true"); }
        else { el.removeAttribute("tabindex"); el.removeAttribute("aria-hidden"); }
      });
      if (state) {
        var first = q("a, button", menu);
        if (first) first.focus();
      } else {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () { setOpen(!open); });

    document.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "Tab") {
        var focusables = qa("a, button", menu).concat([toggle]);
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    qa("a", menu).forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });
  }

  /* ---------- Anchor scrolling ---------- */

  // Move keyboard focus to the destination so the skip-link and nav anchors
  // actually relocate keyboard / screen-reader users — not just the viewport.
  // preventScroll keeps focus() from fighting the smooth scroll.
  function focusTarget(el) {
    if (!el) return;
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
      el.addEventListener("blur", function handler() {
        el.removeAttribute("tabindex");
        el.removeEventListener("blur", handler);
      });
    }
    el.focus({ preventScroll: true });
  }

  function initAnchorsLenis(lenis) {
    qa('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (id === "#") return;
        var target = q(id);
        if (!target) return;
        e.preventDefault();
        var top = id === "#top"; // sticky hero rect reads as "stuck"
        try {
          if (lenis && typeof lenis.scrollTo === "function") {
            lenis.scrollTo(top ? 0 : target, top ? {} : { offset: -80 });
          } else {
            throw new Error("no-lenis");
          }
        } catch (err) {
          // Escape-hatch path may have destroyed Lenis — fall back to native
          if (top) window.scrollTo({ top: 0, behavior: "smooth" });
          else target.scrollIntoView({ behavior: "smooth" });
        }
        focusTarget(top ? q(".hero-sticky") : target);
      });
    });
  }

  function initAnchorsNative() {
    qa('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (id === "#") return;
        var target = q(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
        focusTarget(target);
      });
    });
  }

  /* ---------- Header (static mode) ---------- */

  function initHeaderBasic() {
    var header = q("#site-header");
    // Static mode: hero photo is ~100vh, so go ivory once past it
    window.addEventListener("scroll", function () {
      header.classList.toggle("is-scrolled", window.scrollY > window.innerHeight - 84);
    }, { passive: true });
  }

})();
