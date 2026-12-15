(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Theme ---------------- */

  var toggle = document.querySelector(".theme-toggle");
  function syncThemeLabel() {
    var light = root.getAttribute("data-theme") === "light";
    toggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  }
  toggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("samagr-theme", next);
    syncThemeLabel();
  });
  syncThemeLabel();

  /* ---------------- Mobile menu ---------------- */

  var nav = document.querySelector(".nav");
  var burger = document.querySelector(".nav-burger");
  function setMenu(open) {
    nav.setAttribute("data-open", String(open));
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () {
    setMenu(nav.getAttribute("data-open") !== "true");
  });

  /* ---------------- FAQ accordion ---------------- */

  var accItems = Array.prototype.slice.call(document.querySelectorAll(".acc-item"));
  accItems.forEach(function (item) {
    var btn = item.querySelector("button");
    btn.addEventListener("click", function () {
      var open = !item.classList.contains("is-open");
      accItems.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
  if (accItems[0]) accItems[0].querySelector("button").click();

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Smooth scrolling ---------------- */

  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({
      duration: 1.25,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 2.2 });
    else window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* ---------------- Elements ---------------- */

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var journey = $("#journey");
  var stage = $("#stage");
  var phone = $("#phone");
  var phoneTilt = $(".phone-tilt");
  var phoneBody = $(".phone-body");
  var heroVideo = $("#hero");
  var heroScene = $("#scene");
  var sceneMan = $("#scene-man");
  var sceneDesk = $("#scene-desk");
  var hvChapters = $$(".hv-chapter");
  var storyPhone = $("#story-phone");
  var storyCaption = $("#story-caption");
  var howLayer = $(".how-layer");
  var howHead = $(".how-head");
  var steps = $$(".step-box");
  var cardsLayer = $(".cards-layer");
  var cardsStrip = $(".cards-strip");
  var captionsLayer = $(".captions-layer");
  var captionsStrip = $(".captions-strip");
  var cards = $$(".feature-card");
  var cardImgs = cards.map(function (c) { return c.querySelector("img"); });
  var captions = $$(".caption");
  var whyLeft = $(".why-left");
  var whyItems = $$(".why-item");
  var rings = $(".rings");
  var chapterRail = $(".chapter-rail");
  var scr = {};
  $$(".scr").forEach(function (el) { scr[el.getAttribute("data-screen")] = el; });
  var ideasImg = $(".scr-scroll img");

  // Phone geometry in its own (unscaled) pixels; matches styles.css
  var PW = 320, PH = 667, BEZEL = 12;
  var SW = PW - BEZEL * 2, SH = PH - BEZEL * 2, SR = 39;
  var IDEAS_SCROLL = 1250;

  /* ---------------- Layout ---------------- */

  var L = {};

  function phonePos(cx, cy, h) {
    return { x: cx - PW / 2, y: cy - PH / 2, scale: h / PH };
  }

  function measure() {
    var vw = stage.clientWidth;
    var vh = stage.clientHeight;
    var mobile = vw < 820;
    L = { vw: vw, vh: vh, mobile: mobile };

    // How it works: phone sits bottom-centre under the heading
    var headTop = mobile ? 96 : Math.max(100, vh * 0.12);
    howHead.style.setProperty("--how-head-top", headTop + "px");
    var headH = howHead.offsetHeight;
    var phoneTop, phoneH;
    if (mobile) {
      var bandTop = headTop + headH + 14;
      var bandH = Math.max.apply(null, steps.map(function (s) { return s.offsetHeight; }));
      steps.forEach(function (s) {
        s.style.left = (vw - s.offsetWidth) / 2 + "px";
        s.style.top = bandTop + "px";
      });
      phoneTop = bandTop + bandH + 18;
      phoneH = Math.max(260, vh - phoneTop - 14);
    } else {
      phoneTop = headTop + headH + 26;
      phoneH = Math.min(vh - phoneTop - 28, 700);
    }
    var howCx = vw / 2;
    var howCy = phoneTop + phoneH / 2;
    L.how = phonePos(howCx, howCy, phoneH);
    rings.style.top = howCy + "px";

    if (!mobile) {
      var pw = phoneH * (PW / PH);
      var gapX = Math.max(40, vw * 0.04);
      var leftEdge = howCx - pw / 2 - gapX;
      var rightEdge = howCx + pw / 2 + gapX;
      var b1 = steps[0], b2 = steps[1], b3 = steps[2];
      b1.style.left = leftEdge - b1.offsetWidth + "px";
      b1.style.top = phoneTop + phoneH * 0.06 + "px";
      b2.style.left = rightEdge + "px";
      b2.style.top = howCy - b2.offsetHeight / 2 + "px";
      b3.style.left = leftEdge - b3.offsetWidth + "px";
      b3.style.top = phoneTop + phoneH * 0.94 - b3.offsetHeight + "px";
    }

    // Feature cards: four phone-screen-shaped panels side by side
    var gap = mobile ? 18 : Math.max(18, vw * 0.018);
    var ch, cwid;
    if (mobile) {
      ch = Math.min(vh - 170, (vw * 0.78) * (SH / SW));
      cwid = ch * (SW / SH);
    } else {
      var maxW = Math.min(vw * 0.92, 1260);
      ch = Math.min(vh - 190, 740);
      cwid = ch * (SW / SH);
      if (cwid * 4 + gap * 3 > maxW) {
        cwid = (maxW - gap * 3) / 4;
        ch = cwid * (SH / SW);
      }
    }
    var total = cwid * 4 + gap * 3;
    var left0 = (vw - total) / 2;
    var top0 = (vh - ch) / 2 + 34;
    var s = cwid / SW;
    stage.style.setProperty("--cw", cwid + "px");
    stage.style.setProperty("--ch", ch + "px");
    stage.style.setProperty("--cr", SR * s + "px");
    L.cards = [];
    L.offsets = [];
    for (var i = 0; i < 4; i++) {
      var x = left0 + i * (cwid + gap);
      cards[i].style.left = captions[i].style.left = x + "px";
      cards[i].style.top = captions[i].style.top = top0 + "px";
      var cx = x + cwid / 2;
      if (mobile) {
        L.offsets.push(vw / 2 - cx);
        L.cards.push(phonePos(vw / 2, top0 + ch / 2, SH * s + BEZEL * 2 * s));
      } else {
        L.offsets.push(0);
        L.cards.push(phonePos(cx, top0 + ch / 2, SH * s + BEZEL * 2 * s));
      }
    }

    // Why Samagr: phone back in the middle, copy either side
    if (mobile) {
      var wlBottom = 96 + whyLeft.offsetHeight + 16;
      var itemH = Math.max.apply(null, whyItems.map(function (w) { return w.offsetHeight; }));
      var wpTop = wlBottom;
      var wpBottom = vh - 24 - itemH - 16;
      var wph = Math.max(200, wpBottom - wpTop);
      L.why = phonePos(vw / 2, wpTop + wph / 2, wph);
    } else {
      var why_h = Math.min(vh * 0.74, 700);
      var why_pw = why_h * (PW / PH);
      var side = (vw - why_pw) / 2;
      var gutter = Math.max(36, vw * 0.035);
      var col = Math.min(400, side - gutter - Math.max(24, vw * 0.04));
      stage.style.setProperty("--why-col", col + "px");
      stage.style.setProperty("--why-left", side - gutter - col + "px");
      stage.style.setProperty("--why-right", side - gutter - col + "px");
      L.why = phonePos(vw / 2, vh * 0.54, why_h);
    }

    // Story length: one timeline unit ≈ 75% of a screen of scrolling
    L.unit = vh * 0.75;
  }

  /* ---------------- Timeline ---------------- */

  var tl, st;

  function build(mobile) {
    measure();

    tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });

    var P = function (key, i) {
      return function () { return (i === undefined ? L[key] : L[key][i]); };
    };
    var to = function (key, i, extra) {
      var get = P(key, i);
      var o = {
        x: function () { return get().x; },
        y: function () { return get().y; },
        scale: function () { return get().scale; },
      };
      for (var k in extra) o[k] = extra[k];
      return o;
    };

    // starting state (kept outside the timeline so rewinding to 0 doesn't undo it)
    gsap.set(phone, {
      transformOrigin: "50% 50%",
      x: function () { return L.how.x; },
      y: function () { return L.how.y; },
      scale: function () { return L.how.scale; },
      autoAlpha: 0,
      rotationY: 0,
      rotationX: 0,
      rotationZ: 0,
    });
    gsap.set([howHead].concat(steps, captions, [whyLeft], whyItems, [cardsLayer, captionsLayer, rings]), { autoAlpha: 0 });
    gsap.set(cardImgs, { clipPath: "inset(100% 0% 0% 0%)" });

    function slideScreen(from, toKey, at) {
      tl.fromTo(scr[toKey], { autoAlpha: 1, xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: "power3.inOut", immediateRender: false }, at);
      tl.to(scr[from], { xPercent: -30, duration: 0.45, ease: "power3.inOut" }, at);
      tl.set(scr[from], { autoAlpha: 0 }, at + 0.45);
    }
    function flipScreen(from, toKey, at) {
      tl.set(scr[from], { autoAlpha: 0 }, at);
      tl.set(scr[toKey], { autoAlpha: 1, xPercent: 0 }, at);
    }
    function showBox(el, at, fromX) {
      tl.fromTo(el,
        { autoAlpha: 0, x: fromX, y: 24, scale: 0.96 },
        { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.5, ease: "power3.out", immediateRender: false },
        at);
    }
    function hideBox(el, at) {
      tl.to(el, { autoAlpha: 0, y: -16, duration: 0.3, ease: "power2.in" }, at);
    }

    /* 1. Phone rises into the how section */
    tl.to(phone, { autoAlpha: 1, duration: 0.2, ease: "none" }, 0);
    tl.fromTo(phone,
      { y: function () { return L.how.y + L.vh * 0.08; } },
      { y: function () { return L.how.y; }, duration: 0.9, ease: "power2.out" }, 0);
    tl.fromTo(howHead, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, 0.35);
    tl.to(rings, { autoAlpha: 1, duration: 0.6 }, 0.25);
    tl.addLabel("how", 1.25);

    /* 2. Three steps: screen changes, boxes appear around the phone */
    slideScreen("home", "login", 1.0);
    showBox(steps[0], 1.3, mobile ? 0 : -50);

    slideScreen("login", "experts", 2.3);
    if (mobile) hideBox(steps[0], 2.3);
    showBox(steps[1], 2.55, mobile ? 0 : 50);

    slideScreen("experts", "ideas", 3.6);
    if (mobile) hideBox(steps[1], 3.6);
    showBox(steps[2], 3.85, mobile ? 0 : -50);
    tl.to(ideasImg, { y: -IDEAS_SCROLL, duration: 1.5, ease: "power1.inOut" }, 4.0);

    /* 3. Page lifts away, phone drops and moves to the first feature panel */
    var T = 5.6;
    tl.to(howLayer, { y: function () { return -L.vh * 0.55; }, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, T);
    tl.to(rings, { autoAlpha: 0, duration: 0.5 }, T);
    tl.to(phone, { y: function () { return L.how.y + L.vh * 0.16; }, duration: 0.5, ease: "power1.inOut" }, T);
    tl.to(phone, { "--float-y": "0px", "--float-r": "0deg", duration: 0.6 }, T + 0.4);
    tl.fromTo([cardsLayer, captionsLayer], { autoAlpha: 0, y: function () { return L.vh * 0.8; } }, { autoAlpha: 1, y: 0, duration: 1.0, ease: "power2.out", immediateRender: false }, T + 0.2);
    tl.set([cardsStrip, captionsStrip], { x: function () { return L.offsets[0]; } }, T);
    tl.to(phone, to("cards", 0, { duration: 0.9, ease: "power3.inOut" }), T + 0.5);
    tl.fromTo(scr.c0, { autoAlpha: 0, xPercent: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: false }, T + 0.6);
    tl.to(scr.ideas, { autoAlpha: 0, duration: 0.35 }, T + 0.6);
    tl.to(cardImgs[0], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.out" }, T + 1.2);
    tl.fromTo(captions[0], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", immediateRender: false }, T + 1.25);
    tl.addLabel("features", T + 1.4);

    /* 4. Phone spins from panel to panel */
    function travel(i, at, spin) {
      tl.to(phone, to("cards", i, { duration: 1.0, ease: "power2.inOut" }), at);
      tl.to([cardsStrip, captionsStrip], { x: function () { return L.offsets[i]; }, duration: 1.0, ease: "power2.inOut" }, at);
      if (spin) {
        tl.to(phone, { rotationY: "+=360", duration: 1.0, ease: "power2.inOut" }, at);
        flipScreen("c" + (i - 1), "c" + i, at + 0.5);
      } else {
        // the last hop dips down and back up instead of spinning
        tl.to(phone, { y: function () { return L.cards[i].y + L.vh * 0.14; }, duration: 0.5, ease: "sine.out" }, at);
        tl.to(phone, { y: function () { return L.cards[i].y; }, duration: 0.5, ease: "sine.in" }, at + 0.5);
        tl.fromTo(scr["c" + i], { autoAlpha: 0, xPercent: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, at + 0.3);
        tl.set(scr["c" + (i - 1)], { autoAlpha: 0 }, at + 0.7);
      }
      tl.to(cardImgs[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.out" }, at + 0.7);
      tl.fromTo(captions[i], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", immediateRender: false }, at + 0.8);
    }
    travel(1, T + 2.0, true);
    travel(2, T + 3.7, true);
    travel(3, T + 5.4, false);

    /* 5. Panels lift away, phone comes down to the middle for Why Samagr */
    T = T + 7.1;
    tl.to([cardsLayer, captionsLayer], { y: function () { return -L.vh * 0.7; }, autoAlpha: 0, duration: 0.9, ease: "power2.in" }, T);
    tl.to(phone, to("why", undefined, { duration: 1.2, ease: "power3.inOut" }), T + 0.1);
    tl.to(phone, { "--float-y": "-14px", "--float-r": "0.6deg", duration: 0.6 }, T + 0.9);
    tl.fromTo(scr.experts2, { autoAlpha: 0, xPercent: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, T + 0.5);
    tl.set(scr.c3, { autoAlpha: 0 }, T + 0.9);
    tl.to(rings, { autoAlpha: 1, duration: 0.6 }, T + 0.8);
    tl.fromTo(whyLeft, { autoAlpha: 0, x: mobile ? 0 : -60, y: mobile ? 20 : 0 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.6, ease: "power3.out", immediateRender: false }, T + 0.85);
    whyItems.forEach(function (item, i) {
      var at = mobile ? T + 1.0 + i * 0.8 : T + 1.0 + i * 0.25;
      if (mobile && i > 0) hideBox(whyItems[i - 1], at - 0.1);
      tl.fromTo(item, { autoAlpha: 0, x: mobile ? 0 : 60, y: mobile ? 20 : 0 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false }, at);
    });
    tl.addLabel("why", T + 1.5);
    tl.to({}, { duration: 1.0 }, mobile ? T + 3.0 : T + 1.8);

    st = ScrollTrigger.create({
      trigger: journey,
      start: "top top",
      end: "bottom bottom",
      scrub: reduceMotion ? true : 1.1,
      animation: tl,
      invalidateOnRefresh: true,
      onUpdate: updateActiveLink,
    });

    return function () {
      st.kill();
      tl.kill();
      gsap.set([phone, howLayer, howHead, cardsLayer, captionsLayer, cardsStrip, captionsStrip, whyLeft, rings].concat(steps, captions, whyItems, cardImgs, Object.keys(scr).map(function (k) { return scr[k]; }), [ideasImg]), { clearProps: "all" });
    };
  }

  function setHeights() {
    measure();
    if (tl) journey.style.height = L.vh + tl.duration() * L.unit + "px";
  }
  ScrollTrigger.addEventListener("refreshInit", setHeights);
  // re-draw the story at the current scroll position (the playhead may not have moved)
  ScrollTrigger.addEventListener("refresh", function () {
    if (!tl) return;
    var p = tl.progress();
    tl.progress(p > 0.5 ? p - 0.001 : p + 0.001).progress(p);
  });

  var mm = gsap.matchMedia();
  mm.add({ mobile: "(max-width: 819px)", desktop: "(min-width: 820px)" }, function (ctx) {
    var cleanup = build(ctx.conditions.mobile);
    setHeights();
    ScrollTrigger.refresh();
    return cleanup;
  });

  /* ---------------- Hero story (illustrated room + scroll camera + phone) ---------------- */

  var heroChapters = null;
  if (heroVideo && heroScene && storyPhone && !reduceMotion) {
    heroChapters = (function () {
      // phase thresholds across the locked scroll (0..1)
      var INTRO = 0.12;   // opening copy lifts away
      var A1 = 0.30;      // camera has travelled round to his face
      var Z1 = 0.42;      // camera has pushed in on the phone on the table
      var H1 = 0.54;      // camera has pulled back behind him, phone in hand
      var TAP = 0.575;    // notification opens the authorise sheet
      var QTY0 = 0.59, QTY1 = 0.625;
      var SW0 = 0.635, SW1 = 0.665;
      var CONF = 0.672;   // confirmation screen
      var H2 = 0.80;      // the camera is parked behind him for the whole phone story
      var E1 = 0.95;      // camera has swung back round to his face
      var BACK = 0.95;
      var filmDur = 16;

      var segs = $$(".chapter-seg i");
      var scrollCue = $(".hv-scroll");
      var lockEl = hvChapters[0];
      var win = $(".rm-window");
      var city = $(".rm-city");
      var board = $(".rm-board");
      var plant = $(".rm-plant");
      var lamp = $(".rm-lamp");
      var film = $("#hv-fwd");
      var lapBack = $(".lap-back");
      var lapScreen = $(".lap-screen");
      var laptopEl = $(".ds-laptop");
      var handPhone = $("#scene-handphone");
      var vig = $(".rm-vig");
      var poses = { back: $(".pose-back"), side: $(".pose-side"), front: $(".pose-front") };
      var screens = {
        lock: $('.pscreen[data-screen="lock"]'),
        auth: $('.pscreen[data-screen="auth"]'),
        confirm: $('.pscreen[data-screen="confirm"]')
      };
      var authNums = $$('.pscreen-auth b[data-count]');
      var qtyEl = $("#story-qty");
      var plT1 = $("#story-pl-t1");
      var plSl = $("#story-pl-sl");
      var swipeEl = $("#story-swipe");
      var swipeKnob = $("#story-swipe-knob");
      var swipeFill = $("#story-swipe-fill");

      var locked = false, finished = false;
      var progress = 0, target = 0, range = 4200, swipeTrack = 200;
      var touchLast = null, rafId = 0, screen = "", phase = -1, smiled = false;

      function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
      function s01(a, b, x) { return clamp01((x - a) / (b - a)); }
      function lerp(a, b, t) { return a + (b - a) * t; }

      function measure() { range = Math.max(window.innerHeight * 2.6, 1900); }
      function readDur() { if (film && film.duration && isFinite(film.duration)) filmDur = film.duration; }
      if (film) { film.addEventListener("loadedmetadata", readDur); readDur(); }
      function measureSwipe() { swipeTrack = swipeEl ? Math.max(1, swipeEl.clientWidth - 54) : 200; }

      function setSeg(el, f) { if (el) el.style.transform = "scaleY(" + f.toFixed(3) + ")"; }

      function fmt(v, dec) {
        var s = (+v).toFixed(dec);
        var parts = s.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return parts.join(".");
      }
      function showNum(el, v) {
        var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
        var suf = el.getAttribute("data-suffix") || "";
        el.textContent = fmt(v, dec) + suf;
      }
      function setOpacity(el, v) { if (el) el.style.opacity = String(v); }

      var CAPTIONS = [
        [INTRO, "The meeting ran long. He's exhausted."],
        [A1, "Then his phone buzzes on the desk — a new idea from an analyst he follows."],
        [Z1, "He opens it: a full recommendation, every level spelled out."],
        [TAP, "He sets his quantity and swipes to authorise."],
        [CONF, "Sent to his Authorised Person in a single swipe."],
        [H2, "He sets the phone down and leans back."]
      ];

      function setCaption(p) {
        var txt = "";
        for (var i = 0; i < CAPTIONS.length; i++) if (p >= CAPTIONS[i][0]) txt = CAPTIONS[i][1];
        if (!storyCaption) return;
        if (storyCaption.textContent !== txt) storyCaption.textContent = txt;
        storyCaption.classList.toggle("is-on", !!txt && p >= INTRO - 0.02);
      }

      function setScreen(name) {
        if (screen === name) return;
        screen = name;
        Object.keys(screens).forEach(function (k) {
          if (screens[k]) screens[k].classList.toggle("is-on", k === name);
        });
      }

      // the film is one continuous 360 pass: behind -> his face -> behind -> back to his face
      // full 360 spin: round to his face, then behind him while he swipes, then back to his face
      function filmTime(p) {
        if (p < A1) return lerp(0, filmDur * 0.45, s01(INTRO, A1, p));
        if (p < TAP) return lerp(filmDur * 0.45, filmDur * 0.97, s01(A1, TAP, p));
        if (p < H2) return filmDur * 0.97;
        return lerp(filmDur * 0.97, filmDur * 0.45, s01(H2, 1, p));
      }

      function draw(p) {
        var W = window.innerWidth, H = window.innerHeight;

        // 1. opening copy lifts away
        var intro = clamp01(p / INTRO);
        if (lockEl) {
          var lockFade = clamp01((INTRO - p) / (INTRO * 0.6));
          lockEl.style.opacity = lockFade.toFixed(3);
          lockEl.style.visibility = lockFade > 0.001 ? "visible" : "hidden";
          lockEl.style.transform = "translateY(" + (-190 * intro).toFixed(1) + "px)";
        }
        if (scrollCue) scrollCue.style.opacity = String(1 - s01(INTRO, A1, p));

        // 2. scrub the real footage — the camera walks round him, no cuts
        if (film && film.readyState >= 1) {
          try { film.currentTime = Math.min(filmDur - 0.05, Math.max(0, filmTime(p))); } catch (err) {}
        }

        // a gentle push-in while the camera settles on the phone, and a breathe at the end
        if (film) {
          var push = s01(A1, Z1, p) * (1 - s01(Z1, H2, p));
          var settle = s01(H2, 1, p);
          film.style.transform = "scale(" + (1 + 0.08 * push + 0.04 * settle).toFixed(3) + ")";
        }

        // 3. the phone: dollies in on the desk, then sits in his hand while he swipes
        var zoom = s01(A1 + 0.01, Z1, p);
        var reveal = s01(A1, A1 + 0.06, p);
        var putDown = s01(E1 - 0.06, 0.995, p);
        var held = clamp01(s01(H1 - 0.02, H1 + 0.04, p) - s01(H2 - 0.01, E1, p));
        var ps = (0.36 + 0.64 * zoom) * (1 - 0.30 * putDown) * (1 - 0.34 * held);
        var fit = Math.min(1, (H - 230) / 700);
        var py = 0.16 * (1 - zoom) + 0.30 * putDown;
        var px = held * W * 0.20;
        storyPhone.style.transform = "translateX(" + px.toFixed(1) + "px) translateY(" + (py * H).toFixed(1) +
          "px) rotate(" + (held * 6).toFixed(2) + "deg) scale(" + (ps * fit).toFixed(3) + ")";
        storyPhone.style.opacity = (reveal * (1 - putDown)).toFixed(3);

        if (handPhone) {
          var hold = clamp01(s01(H1 - 0.03, H1 + 0.03, p) - s01(E1 - 0.05, E1, p));
          handPhone.style.opacity = (hold * 0.55).toFixed(3);
        }

        // 4. the phone story while the camera is parked behind him
        if (p < TAP) setScreen("lock");
        else if (p < CONF) setScreen("auth");
        else setScreen("confirm");

        var cf = s01(TAP + 0.005, TAP + 0.05, p);
        for (var i = 0; i < authNums.length; i++) showNum(authNums[i], (parseFloat(authNums[i].getAttribute("data-count")) || 0) * cf);
        var qty = Math.round(s01(QTY0, QTY1, p) * 100);
        if (qtyEl) qtyEl.textContent = fmt(qty, 0);
        if (plT1) plT1.textContent = fmt(qty * 125, 0);
        if (plSl) plSl.textContent = fmt(qty * 60, 0);

        var sf = s01(SW0, SW1, p);
        if (swipeKnob) swipeKnob.style.transform = "translateX(" + (swipeTrack * sf).toFixed(1) + "px)";
        if (swipeFill) swipeFill.style.width = ((swipeTrack * sf + 44) / (swipeTrack + 44) * 100).toFixed(1) + "%";

        setCaption(p);

        setSeg(segs[0], s01(INTRO, A1, p));
        setSeg(segs[1], s01(Z1, SW1, p));
        setSeg(segs[2], s01(H2, 1, p));

        var ph = p < Z1 ? 0 : p < CONF ? 2 : 3;
        if (ph !== phase) { phase = ph; chapterRail.setAttribute("aria-valuenow", String(ph)); }
      }

      function loop() {
        rafId = 0;
        var diff = target - progress;
        if (Math.abs(diff) < 0.0006) progress = target;
        else progress += diff * 0.2;
        draw(progress);
        if (progress !== target) rafId = requestAnimationFrame(loop);
      }
      function kick() { if (!rafId) rafId = requestAnimationFrame(loop); }
      function nudge(d) { target = clamp01(target + d / range); kick(); }

      function onWheel(e) {
        if (!locked) return;
        if (e.ctrlKey) return;
        var d = e.deltaY;
        if (e.deltaMode === 1) d *= 16;
        else if (e.deltaMode === 2) d *= window.innerHeight;
        if (target >= 0.999 && d > 0) { finish(false); return; }
        if (target <= 0.001 && d < 0) return;
        e.preventDefault();
        nudge(d);
      }

      function onTouchStart(e) { if (locked) touchLast = e.touches.length === 1 ? e.touches[0].clientY : null; }
      function onTouchMove(e) {
        if (!locked || e.touches.length !== 1 || touchLast === null) return;
        var y = e.touches[0].clientY;
        var dy = (touchLast - y) * 2.2;
        touchLast = y;
        if (target >= 0.999 && dy > 0) { finish(false); return; }
        if (target <= 0.001 && dy < 0) return;
        e.preventDefault();
        nudge(dy);
      }
      function onTouchEnd() { touchLast = null; }

      function onKey(e) {
        if (!locked) return;
        if (e.key === "Escape") { e.preventDefault(); finish(false); return; }
        if (e.target && e.target.closest && e.target.closest("a, button, input, textarea, select")) return;
        var step = window.innerHeight * 0.5;
        if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); if (target >= 0.999) finish(false); else nudge(step); }
        else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); nudge(-step); }
      }

      function onScroll() { if (locked && window.scrollY > 6) finish(true); }

      function bind(on) {
        var fn = on ? "addEventListener" : "removeEventListener";
        window[fn]("wheel", onWheel, { passive: false });
        window[fn]("touchstart", onTouchStart, { passive: true });
        window[fn]("touchmove", onTouchMove, { passive: false });
        window[fn]("touchend", onTouchEnd, { passive: true });
        window[fn]("keydown", onKey);
        window[fn]("scroll", onScroll, { passive: true });
        window[fn]("resize", onResize);
      }
      function onResize() { measure(); measureSwipe(); if (!rafId) draw(progress); }

      function finish(silent) {
        if (finished) return;
        finished = true;
        locked = false;
        bind(false);
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        root.classList.remove("chapters-locked");
        if (lenis) lenis.start();
        gsap.to(chapterRail, { autoAlpha: 0, duration: 0.35, overwrite: "auto" });
        if (scrollCue) gsap.to(scrollCue, { autoAlpha: 0, duration: 0.3, overwrite: "auto" });
        if (storyCaption) storyCaption.classList.remove("is-on");
        if (!silent) {
          var y;
          if (tl && st && tl.labels && isFinite(tl.labels.how)) {
            y = st.start + (tl.labels.how / tl.duration()) * (st.end - st.start);
          }
          if (!y || !isFinite(y) || y <= window.scrollY) y = window.scrollY + Math.round(window.innerHeight * 0.16);
          if (lenis) lenis.scrollTo(y, { duration: 1.1 });
          else window.scrollTo({ top: y, behavior: "smooth" });
        }
      }

      function rearm() {
        if (locked || !finished) return;
        measure();
        measureSwipe();
        phase = -1;
        screen = "";
        progress = 0;
        target = 0;
        finished = false;
        smiled = false;
        if (sceneMan) sceneMan.classList.remove("is-smile");
        gsap.set(chapterRail, { autoAlpha: 1 });
        if (scrollCue) gsap.set(scrollCue, { autoAlpha: 1 });
        chapterRail.style.display = "";
        draw(0);
        locked = true;
        root.classList.add("chapters-locked");
        if (lenis) lenis.stop();
        bind(true);
      }

      function init() {
        measure();
        measureSwipe();
        draw(0);
        if (window.scrollY > 2) {
          finished = true;
          chapterRail.style.display = "none";
          if (scrollCue) scrollCue.style.display = "none";
          if (storyCaption) storyCaption.classList.remove("is-on");
          return;
        }
        locked = true;
        root.classList.add("chapters-locked");
        if (lenis) lenis.stop();
        bind(true);
      }

      if (scrollCue) {
        scrollCue.addEventListener("click", function () {
          if (locked) { nudge(window.innerHeight * 0.6); return; }
          var t = document.getElementById("journey");
          if (!t) return;
          var y = t.getBoundingClientRect().top + window.scrollY;
          if (lenis) lenis.scrollTo(y, { duration: 0.9 });
          else window.scrollTo({ top: y, behavior: "smooth" });
        });
      }

      window.addEventListener("scroll", function () {
        if (!locked && finished && window.scrollY <= 2) rearm();
      }, { passive: true });

      document.addEventListener("click", function (e) {
        if (!locked) return;
        if (e.target.closest && e.target.closest('a[href^="#"]')) finish(true);
      }, true);

      init();

      return {
        finish: finish,
        isLocked: function () { return locked; }
      };
    })();
  }

  /* ---------------- Hero entrance + pointer tilt ---------------- */

  var canTilt = !reduceMotion && window.matchMedia("(pointer: fine)").matches;
  gsap.fromTo(phoneBody,
    { autoAlpha: 0, y: 120, rotationY: -40, rotationX: 10 },
    {
      autoAlpha: 1, y: 0, rotationY: 0, rotationX: 0, duration: 1.8, ease: "expo.out", delay: 0.25,
      onComplete: function () { if (canTilt) enableTilt(); },
    });

  function enableTilt() {
    var tiltY = gsap.quickTo(phoneBody, "rotationY", { duration: 1.2, ease: "power3.out" });
    var tiltX = gsap.quickTo(phoneBody, "rotationX", { duration: 1.2, ease: "power3.out" });
    window.addEventListener("pointermove", function (e) {
      tiltY((e.clientX / window.innerWidth - 0.5) * 10);
      tiltX((0.5 - e.clientY / window.innerHeight) * 8);
    }, { passive: true });
  }

  /* ---------------- Nav links ---------------- */

  var links = {};
  $$("[data-scroll]").forEach(function (a) {
    var key = a.getAttribute("data-scroll");
    if (a.closest(".nav-links")) links[key] = a;
    a.addEventListener("click", function (e) {
      e.preventDefault();
      setMenu(false);
      if (heroChapters) heroChapters.finish(true);
      if (key === "top") return scrollToY(0);
      if (key === "faqs") return scrollToY($("#faqs").getBoundingClientRect().top + window.scrollY);
      if (!st || !tl) return;
      var t = tl.labels[key] || 0;
      scrollToY(st.start + (t / tl.duration()) * (st.end - st.start));
    });
  });

  var faqActive = false;
  function updateActiveLink() {
    var current = null;
    if (faqActive) current = "faqs";
    else if (tl && st) {
      var t = st.progress * tl.duration();
      if (t >= tl.labels.why - 0.8) current = "why";
      else if (t >= tl.labels.features - 1.2) current = "features";
      else if (t >= tl.labels.how - 0.6) current = "how";
    }
    Object.keys(links).forEach(function (k) {
      links[k].classList.toggle("is-active", k === current);
    });
  }

  ScrollTrigger.create({
    trigger: "#faqs",
    start: "top 55%",
    end: "bottom top",
    onToggle: function (self) { faqActive = self.isActive; updateActiveLink(); },
  });

  /* ---------------- FAQ entrance ---------------- */

  gsap.from(".faq-left > *", {
    autoAlpha: 0,
    y: 40,
    duration: 1,
    ease: "power3.out",
    stagger: 0.08,
    scrollTrigger: { trigger: ".faq", start: "top 75%" },
  });
})();
