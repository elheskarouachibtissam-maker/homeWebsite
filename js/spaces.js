/* ============================================================
   ALL SPACES — 3D Cover Flow carousel (GSAP)
   Center card active/forward/bright; side cards rotateY in perspective.
   Arrows · dots · drag/swipe · click-to-focus · keyboard. Responsive.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- shared chrome: mobile menu + back-to-top ---------- */
  initChrome();

  function initChrome() {
    var toggle = document.querySelector(".menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (toggle && menu) {
      var open = false;
      var leaks = Array.prototype.slice.call(document.querySelectorAll(".header-tel, .header-cta"));
      var setOpen = function (state) {
        open = state;
        toggle.setAttribute("aria-expanded", String(state));
        toggle.setAttribute("aria-label", state ? "Close menu" : "Open menu");
        menu.hidden = !state;
        document.body.style.overflow = state ? "hidden" : "";
        document.documentElement.style.overflow = state ? "hidden" : "";
        leaks.forEach(function (el) {
          if (state) { el.setAttribute("tabindex", "-1"); el.setAttribute("aria-hidden", "true"); }
          else { el.removeAttribute("tabindex"); el.removeAttribute("aria-hidden"); }
        });
        if (state) { var f = menu.querySelector("a, button"); if (f) f.focus(); }
        else { toggle.focus(); }
      };
      toggle.addEventListener("click", function () { setOpen(!open); });
      document.addEventListener("keydown", function (e) {
        if (!open) return;
        if (e.key === "Escape") { setOpen(false); return; }
        if (e.key === "Tab") {
          var f = Array.prototype.slice.call(menu.querySelectorAll("a, button")).concat([toggle]);
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      Array.prototype.slice.call(menu.querySelectorAll("a")).forEach(function (l) {
        l.addEventListener("click", function () { setOpen(false); });
      });
    }
    var toTop = document.querySelector(".footer-toplink");
    if (toTop) {
      toTop.addEventListener("click", function (e) {
        e.preventDefault();
        var reduceM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceM ? "auto" : "smooth" });
      });
    }
  }

  var stage = document.querySelector(".coverflow");
  if (!stage) return;

  var viewport = stage.querySelector(".cf-viewport");
  var track = stage.querySelector(".cf-track");
  var cards = Array.prototype.slice.call(stage.querySelectorAll(".cf-card"));
  var prevBtn = stage.querySelector(".cf-prev");
  var nextBtn = stage.querySelector(".cf-next");
  var dotsWrap = stage.querySelector(".cf-dots");
  var N = cards.length;
  var active = 0;
  var dots = [];

  var hasGsap = !!window.gsap;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- dots (built in all modes) ---------- */
  function buildDots() {
    cards.forEach(function (card, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cf-dot";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Project " + (i + 1));
      b.addEventListener("click", function () { setActive(i); });
      dotsWrap.appendChild(b);
      dots.push(b);
    });
  }

  /* ---------- No GSAP → CSS swipe-row fallback ---------- */
  if (!hasGsap) {
    document.body.classList.add("no-gsap");
    return;
  }

  buildDots();

  var metrics;
  function computeMetrics() {
    var w = window.innerWidth;
    if (w <= 600) return { gap: Math.min(w * 0.76, 360), rot: 0, baseScale: 0.84, depth: 130, maxVisible: 1 };
    if (w <= 1024) return { gap: 248, rot: 36, baseScale: 0.8, depth: 180, maxVisible: 2 };
    return { gap: 268, rot: 42, baseScale: 0.78, depth: 210, maxVisible: 2 };
  }

  function layout(animate) {
    var m = metrics;
    var dur = (animate && !reduce) ? 0.7 : 0;
    cards.forEach(function (card, i) {
      var off = i - active;
      var abs = Math.abs(off);
      var sign = off < 0 ? -1 : (off > 0 ? 1 : 0);
      var vis = abs <= m.maxVisible;
      var x = off * m.gap;
      var rotY = -sign * m.rot;
      var z = abs === 0 ? 60 : -(m.depth + (abs - 1) * 70);
      var scale = abs === 0 ? 1 : Math.max(0.62, m.baseScale - (abs - 1) * 0.08);

      gsap.to(card, {
        xPercent: -50, yPercent: -50,
        x: x, z: z, rotationY: rotY, scale: scale,
        autoAlpha: vis ? 1 : 0,
        duration: dur, ease: "power3.out", overwrite: "auto"
      });
      var dim = card.querySelector(".cf-dim");
      if (dim) gsap.to(dim, { opacity: abs === 0 ? 0 : Math.min(0.55, 0.3 + (abs - 1) * 0.12), duration: dur, overwrite: "auto" });

      card.style.zIndex = String(100 - abs);
      card.classList.toggle("is-active", abs === 0);
      card.setAttribute("aria-hidden", abs === 0 ? "false" : "true");
      var link = card.querySelector(".cf-view");
      if (link) link.tabIndex = abs === 0 ? 0 : -1;
    });

    dots.forEach(function (d, i) {
      var on = i === active;
      d.classList.toggle("is-active", on);
      d.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (prevBtn) prevBtn.classList.toggle("is-disabled", active === 0);
    if (nextBtn) nextBtn.classList.toggle("is-disabled", active === N - 1);
  }

  function setActive(i, animate) {
    var clamped = Math.max(0, Math.min(N - 1, i));
    if (clamped === active && animate !== false) { layout(true); return; }
    active = clamped;
    layout(animate !== false);
  }

  /* ---------- controls ---------- */
  if (prevBtn) prevBtn.addEventListener("click", function () { setActive(active - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { setActive(active + 1); });

  var suppressClick = false;
  cards.forEach(function (card, i) {
    card.addEventListener("click", function (e) {
      if (suppressClick) { e.preventDefault(); return; }
      if (i !== active) { e.preventDefault(); setActive(i); }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { setActive(active - 1); }
    else if (e.key === "ArrowRight") { setActive(active + 1); }
  });

  /* ---------- drag / swipe ---------- */
  var dragging = false, moved = false, startX = 0, startY = 0, lastDx = 0;

  viewport.addEventListener("pointerdown", function (e) {
    dragging = true; moved = false; startX = e.clientX; startY = e.clientY; lastDx = 0;
  });
  viewport.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (!moved) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { dragging = false; return; } // vertical → let page scroll
      moved = true;
      try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add("is-grabbing");
    }
    lastDx = dx;
    gsap.to(track, { x: dx * 0.18, duration: 0.12, overwrite: true });
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-grabbing");
    gsap.to(track, { x: 0, duration: 0.5, ease: "power3.out", overwrite: true });
    if (moved) {
      var threshold = 48;
      if (lastDx <= -threshold) setActive(active + 1);
      else if (lastDx >= threshold) setActive(active - 1);
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 60);
    }
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  /* ---------- resize ---------- */
  var rT = null, lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      metrics = computeMetrics();
      layout(false);
      lastW = window.innerWidth;
    }, 160);
  });

  /* ---------- language change → re-measure (text height differs) ---------- */
  document.addEventListener("i18n:applied", function () {
    setTimeout(function () { layout(false); }, 30);
  });

  /* ---------- init + entrance ---------- */
  metrics = computeMetrics();
  gsap.set(cards, { transformOrigin: "50% 50%" });
  layout(false);

  if (!reduce) {
    var introBits = document.querySelectorAll(".spaces-intro > *");
    gsap.from(introBits, { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" });
    gsap.from(viewport, { autoAlpha: 0, y: 34, duration: 0.9, ease: "power3.out", delay: 0.15 });
    gsap.from([dotsWrap, stage.querySelector(".cf-hint")], { autoAlpha: 0, duration: 0.8, delay: 0.7 });
  }
})();
