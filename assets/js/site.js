(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bot = !!navigator.webdriver;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var wide = window.matchMedia && window.matchMedia("(min-width: 900px)").matches;
  var lite = reduce || !wide || !fine;

  var yr = document.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ——— Loader: ring counts, then the mark folds into the nav logo ——— */
  var loader = document.getElementById("loader");
  var countEl = document.getElementById("loader-count");
  /* The 3D wordmark is wide; the loader and the plate fold into its first letter (the P lollipop). */
  function firstLetterRect(el) {
    var r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.height, height: r.height };
  }
  function ready() { root.classList.add("is-ready"); }

  if (reduce || bot || lite || !loader) {
    ready();
  } else {
    var start = performance.now();
    var dur = 1200;
    function tick(now) {
      var t = Math.max(0, Math.min(1, (now - start) / dur));
      if (countEl) countEl.textContent = String(Math.round(t * 100));
      if (t < 1) requestAnimationFrame(tick);
      else fold();
    }
    requestAnimationFrame(tick);
  }

  function fold() {
    var core = document.getElementById("loader-core");
    var mark = document.querySelector(".nav .logo-3d");
    loader.classList.add("is-fold");
    if (!core || !mark || typeof core.animate !== "function") {
      ready();
      return;
    }
    var a = core.getBoundingClientRect();
    var b = firstLetterRect(mark);
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var scale = Math.max(0.12, b.width / Math.max(1, a.width));
    try {
      var anim = core.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + scale.toFixed(3) + ")", opacity: 0.2 }
        ],
        { duration: 720, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
      );
      anim.onfinish = ready;
      setTimeout(ready, 900);
    } catch (err) {
      ready();
    }
  }

  /* Background: the 3D lollipop field lives in lollipop-bg.js (one fixed-quality WebGL renderer). */

  /* ——— Focus-settle ——— */
  var settleNodes = [].slice.call(document.querySelectorAll(".settle"));
  if (reduce || !("IntersectionObserver" in window)) {
    settleNodes.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.22, rootMargin: "0px 0px -8% 0px" });
    settleNodes.forEach(function (el) { io.observe(el); });
  }

  /* ——— Logo plate opens from the nav mark and folds back ——— */
  var plate = document.querySelector(".plate-section");
  var plateCard = plate ? plate.querySelector(".plate-card") : null;
  var plateLogo = document.querySelector(".nav .logo-3d");
  if (plate && plateCard && !lite && !bot) {
    var ticking = false;
    function plateFrame() {
      ticking = false;
      var rect = plate.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var center = rect.top + Math.min(rect.height * 0.45, vh * 0.45);
      var dist = Math.abs(center - vh * 0.48) / (vh * 0.58);
      var t = Math.max(0, Math.min(1, 1 - dist));
      var eased = t * t * (3 - 2 * t);
      var wrap = plate.querySelector(".wrap");
      var box = wrap ? wrap.getBoundingClientRect() : rect;
      var l = plateLogo ? firstLetterRect(plateLogo) : { left: 0, top: 0, width: 0, height: 0 };
      var dx = (l.left + l.width / 2) - (box.left + box.width / 2);
      var dy = (l.top + l.height / 2) - (box.top + box.height / 2);
      var scale = 0.07 + eased * 0.93;
      var x = dx * (1 - eased);
      var y = dy * (1 - eased);
      var opacity = eased < 0.08 ? 0 : 1;
      plate.classList.toggle("is-live", eased > 0.82);
      plateCard.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + scale.toFixed(3) + ")";
      plateCard.style.opacity = String(opacity);
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(plateFrame);
      }
    }
    plateFrame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", plateFrame, { passive: true });
  } else if (plate) {
    plate.setAttribute("data-open", "10");
    plate.classList.add("is-live");
    if (plateCard) {
      plateCard.style.transform = "none";
      plateCard.style.opacity = "1";
    }
  }

  /* ——— Tilting glass ——— */
  var glass = document.getElementById("glass");
  if (glass && fine && wide && !reduce && typeof glass.animate === "function") {
    var stage = glass.parentElement;
    var tx = 6;
    var ty = -10;
    var curX = 6;
    var curY = -10;
    function apply() {
      curX += (tx - curX) * 0.12;
      curY += (ty - curY) * 0.12;
      try {
        glass.animate(
          [{ transform: "rotateX(" + curX.toFixed(2) + "deg) rotateY(" + curY.toFixed(2) + "deg)" }],
          { duration: 180, fill: "forwards", easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      } catch (err) { return; }
      if (Math.abs(tx - curX) > 0.05 || Math.abs(ty - curY) > 0.05) requestAnimationFrame(apply);
    }
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      ty = px * 16;
      tx = -py * 10 + 4;
      apply();
    });
    stage.addEventListener("pointerleave", function () {
      tx = 6; ty = -10; apply();
    });
  }

  /* ——— Live flow inside the glass ——— */
  var nodes = [].slice.call(document.querySelectorAll(".node"));
  if (nodes.length && !reduce) {
    var step = 0;
    setInterval(function () {
      nodes.forEach(function (n, i) { n.classList.toggle("is-on", i === step); });
      step = (step + 1) % nodes.length;
    }, 1200);
    nodes[0].classList.add("is-on");
  } else if (nodes[0]) {
    nodes[0].classList.add("is-on");
  }

  /* ——— Scope meter ——— */
  var scope = document.getElementById("scope");
  var meter = document.getElementById("meter");
  var T = window.__t || function (s) { return s; };
  var names = ["Redesign", "New website", "Online store"];
  var ctaLabels = ["Start a Redesign", "Start a new website", "Start an online store"];
  var cta = document.getElementById("scope-cta");
  var picks = document.querySelectorAll("input[name='scope-pick']");
  function setScope(index) {
    var i = Math.max(0, Math.min(2, index));
    if (scope) scope.setAttribute("data-scope", ["redesign", "new", "store"][i]);
    if (meter) {
      meter.value = String(i);
      meter.setAttribute("aria-valuenow", String(i));
      meter.setAttribute("aria-valuetext", T(names[i] + ". Quoted after a preview."));
    }
    for (var r = 0; r < picks.length; r++) {
      picks[r].checked = Number(picks[r].value) === i;
    }
    if (cta) cta.textContent = T(ctaLabels[i]);
  }
  if (meter) {
    setScope(Number(meter.value || 1));
    meter.addEventListener("input", function () { setScope(Number(meter.value)); });
  } else if (picks.length) {
    var start = 1;
    for (var r = 0; r < picks.length; r++) if (picks[r].checked) start = Number(picks[r].value);
    setScope(start);
  }
  for (var r = 0; r < picks.length; r++) {
    picks[r].addEventListener("change", function () { setScope(Number(this.value)); });
  }

  /* ——— Contact form opens the visitor's mail with the note ——— */
  var form = document.getElementById("contact-form");
  var err = document.getElementById("form-error");
  if (form) {
    /* Field hints in the page language (the browser's own bubble text follows the browser, not the site). */
    var hints = {
      business: "Please enter your business name.",
      email: "Please enter a valid email address.",
      site: "Please enter a full web address, starting with https://"
    };
    [].forEach.call(form.querySelectorAll("input[name]"), function (inp) {
      var msg = hints[inp.name];
      if (!msg) return;
      inp.addEventListener("invalid", function () {
        inp.setCustomValidity("");
        if (!inp.validity.valid) inp.setCustomValidity(T(msg));
      });
      inp.addEventListener("input", function () { inp.setCustomValidity(""); });
    });
  }
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (err) err.textContent = "";
      if (!form.checkValidity()) {
        if (err) err.textContent = T("Add a business name and an email so the note can be sent.");
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var scopeName = "New website";
      if (scope) {
        var key = scope.getAttribute("data-scope");
        scopeName = key === "redesign" ? "Redesign" : key === "store" ? "Online store" : "New website";
      }
      scopeName = T(scopeName);
      var business = String(data.get("business") || "").trim();
      var email = String(data.get("email") || "").trim();
      var site = String(data.get("site") || "").trim();
      var body = [
        T("Business:") + " " + business,
        T("Email:") + " " + email,
        T("Current website:") + " " + (site || T("none yet")),
        T("Scope:") + " " + scopeName
      ].join("\n");
      var href = "mailto:pixelpopsite@gmail.com?subject=" +
        encodeURIComponent(T("Website for") + " " + business) +
        "&body=" + encodeURIComponent(body);
      window.location.href = href;
    });
  }

  /* ——— Mobile menu ——— */
  var btn = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  if (btn && menu) {
    var behind = [document.getElementById("main"), document.querySelector(".foot")].filter(Boolean);
    function setOpen(open, restore) {
      var was = document.body.classList.contains("menu-open");
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? T("Close menu") : T("Open menu"));
      behind.forEach(function (el) {
        if (open) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
      if (open && !was) {
        var first = menu.querySelector("a") || menu.querySelector("button");
        if (first) first.focus();
      } else if (!open && was && restore) btn.focus();
    }
    btn.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("menu-open"), true);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false, false);
    });
    document.addEventListener("keydown", function (e) {
      if (!document.body.classList.contains("menu-open")) return;
      if (e.key === "Escape") setOpen(false, true);
      if (e.key === "Tab") {
        var items = [btn].concat([].slice.call(menu.querySelectorAll("a, button")));
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var mq = window.matchMedia("(min-width: 980px)");
    function onMq(e) { if (e.matches) setOpen(false, false); }
    if (mq.addEventListener) mq.addEventListener("change", onMq);
  }
})();
