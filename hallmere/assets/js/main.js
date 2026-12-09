/* Hallmere demo · main script. textContent only – no innerHTML, eval or document.write. Nothing is sent anywhere. */
(function () {
  'use strict';
  var d = document.documentElement;
  var DICT = self.HM_I18N || {};
  var LANGS = { en: 0, de: 1, he: 2 };
  var DIRS = { en: 'ltr', de: 'ltr', he: 'rtl' };
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var lightMQ = window.matchMedia('(prefers-color-scheme: light)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- preferences (localStorage, this browser only) ---------- */
  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('hallmere-prefs') || localStorage.getItem('hm-prefs') || '{}') || {};
    if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) prefs = {}; } catch (e) { prefs = {}; }
  if (typeof prefs !== 'object' || Array.isArray(prefs)) prefs = {};
  prefs.a11y = (prefs.a11y && typeof prefs.a11y === 'object') ? prefs.a11y : {};
  function save() { try { localStorage.setItem('hallmere-prefs', JSON.stringify(prefs)); } catch (e) { /* storage unavailable */ } }
  var lang = Object.prototype.hasOwnProperty.call(LANGS, prefs.lang) ? prefs.lang : 'en';

  function t(key, vars) {
    var row = DICT[key];
    var s = row ? (row[LANGS[lang]] || row[0]) : '';
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }
  var motionOff = function () { return reduceMQ.matches || d.classList.contains('a11y-motion'); };

  /* ---------- i18n ---------- */
  var onLang = [];
  function applyLang(next, persist) {
    if (!Object.prototype.hasOwnProperty.call(LANGS, next)) next = 'en';
    lang = next;
    d.lang = lang; d.dir = DIRS[lang];
    $$('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v && el.textContent !== v) el.textContent = v;
    });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 1) return;
        var attr = pair.slice(0, i), v = t(pair.slice(i + 1));
        if (/^(aria-label|alt|placeholder|content|title)$/.test(attr) && v) el.setAttribute(attr, v);
      });
    });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    onLang.forEach(function (fn) { fn(); });
    d.classList.remove('i18n-pending');
    if (persist) { prefs.lang = lang; save(); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (!b) return;
    applyLang(b.getAttribute('data-lang'), true);
  });

  /* ---------- theme ---------- */
  var themeBtn = $('[data-theme-toggle]');
  function currentTheme() {
    var f = d.getAttribute('data-theme');
    return f === 'light' || f === 'dark' ? f : (lightMQ.matches ? 'light' : 'dark');
  }
  function themeLabel() {
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-label', t(currentTheme() === 'dark' ? 'ui.themeLight' : 'ui.themeDark'));
    var dark = currentTheme() === 'dark';
    $('.sun', themeBtn).style.setProperty('display', dark ? 'block' : 'none');
    $('.moon', themeBtn).style.setProperty('display', dark ? 'none' : 'block');
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    d.setAttribute('data-theme', next); prefs.theme = next; save(); themeLabel();
  });
  if (lightMQ.addEventListener) lightMQ.addEventListener('change', themeLabel);
  onLang.push(themeLabel);

  /* ---------- mobile menu ---------- */
  var menuBtn = $('[data-menu-btn]'), sheet = $('#sheet');
  function setMenu(open, returnFocus) {
    if (!menuBtn || !sheet) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', t(open ? 'ui.menuClose' : 'ui.menuOpen'));
    menuBtn.setAttribute('data-i18n-attr', 'aria-label:' + (open ? 'ui.menuClose' : 'ui.menuOpen'));
    var use = $('use', menuBtn); if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
    document.body.classList.toggle('no-scroll', open);
    if (open) {
      sheet.hidden = false;
      requestAnimationFrame(function () { sheet.classList.add('is-open'); var f = $('a,button', sheet); if (f) f.focus(); });
    } else {
      sheet.classList.remove('is-open');
      setTimeout(function () { if (menuBtn.getAttribute('aria-expanded') === 'false') sheet.hidden = true; }, motionOff() ? 0 : 170);
      if (returnFocus) menuBtn.focus();
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true', true); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, false); });
  window.addEventListener('resize', function () { if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true' && getComputedStyle(menuBtn).display === 'none') setMenu(false, false); });

  /* simple focus trap for modal sheet */
  function trap(container, e) {
    var f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', container).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- accessibility menu ---------- */
  var fabs = $$('[data-a11y-open]'), panel = $('#a11y-panel'), opener = null;
  var A11Y = ['contrast', 'links', 'font', 'spacing', 'motion', 'focus'];
  function a11yRender() {
    A11Y.forEach(function (k) {
      var on = prefs.a11y[k] === true;
      d.classList.toggle('a11y-' + k, on);
      var b = $('[data-a11y="' + k + '"]'); if (b) b.setAttribute('aria-pressed', String(on));
    });
    var size = Number(prefs.a11y.size) || 1;
    if (size < 1 || size > 1.5) size = 1;
    d.style.setProperty('--fs', String(size));
    d.classList.toggle('a11y-large', size > 1);
    var out = $('[data-a11y-val]'); if (out) out.textContent = Math.round(size * 100) + '%';
  }
  function shown(el) { return el.offsetParent !== null || getComputedStyle(el).position === 'fixed' && getComputedStyle(el).display !== 'none'; }
  function placePanel() {
    /* QA tomer: line the panel up with the visible trigger (inline-end edge), kept inside the viewport */
    var t = (opener && shown(opener)) ? opener : fabs.filter(shown)[0]; if (!t || panel.hidden) return;
    var vw = d.clientWidth, r = t.getBoundingClientRect(), pw = panel.offsetWidth, m = 16;
    var end = d.dir === 'rtl' ? r.left : vw - r.right;
    end = Math.max(m, Math.min(end, vw - pw - m));
    panel.style.setProperty('--a11y-end', Math.round(end) + 'px');
  }
  function setPanel(open, from, noFocus) {
    if (!fabs.length || !panel) return;
    panel.hidden = !open;
    if (from) opener = from;
    fabs.forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
    if (open) { placePanel(); var f = $('button', panel); if (f) f.focus(); }
    else if (!noFocus) { var o = (opener && shown(opener)) ? opener : fabs.filter(shown)[0]; if (o) o.focus(); }
  }
  window.addEventListener('resize', function () { if (panel && !panel.hidden) placePanel(); });
  function nextAfter(el) {
    var all = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])').filter(function (x) { return !panel.contains(x) && x.offsetParent !== null; });
    var i = all.indexOf(el); return i > -1 ? all[i + 1] : null;
  }
  if (panel) {
    /* Tab order follows the visual order: Shift+Tab from the first control goes back to the trigger,
       Tab from the last control closes the panel and continues after the trigger. */
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('a[href],button:not([disabled])', panel).filter(function (x) { return x.offsetParent !== null; });
      var t = (opener && shown(opener)) ? opener : fabs.filter(shown)[0];
      if (!f.length || !t) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); t.focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); setPanel(false, null, true); var n = nextAfter(t); (n || t).focus(); }
    });
    /* non-modal panel: close it when focus moves somewhere else on the page (not to a trigger) */
    panel.addEventListener('focusout', function (e) {
      var to = e.relatedTarget;
      if (!to || panel.hidden || panel.contains(to) || fabs.some(function (x) { return x === to || x.contains(to); })) return;
      setPanel(false, null, true);
    });
  }
  fabs.forEach(function (b) { b.addEventListener('click', function () { setPanel(panel.hidden, b); }); });
  if (panel) panel.addEventListener('click', function (e) {
    var el = e.target.closest('button'); if (!el) return;
    if (el.hasAttribute('data-a11y-close')) { setPanel(false); return; }
    if (el.hasAttribute('data-a11y-reset')) { prefs.a11y = {}; save(); a11yRender(); return; }
    var sz = el.getAttribute('data-a11y-size');
    if (sz) {
      var cur = Number(prefs.a11y.size) || 1;
      cur = Math.min(1.5, Math.max(1, Math.round((cur + Number(sz) * 0.1) * 10) / 10));
      prefs.a11y.size = cur; save(); a11yRender(); return;
    }
    var k = el.getAttribute('data-a11y');
    if (A11Y.indexOf(k) > -1) { prefs.a11y[k] = !(prefs.a11y[k] === true); save(); a11yRender(); if (k === 'motion') liftNow(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (panel && !panel.hidden) { setPanel(false); }
      else if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false, true); }
    }
    if (e.key === 'Tab' && sheet && !sheet.hidden && menuBtn.getAttribute('aria-expanded') === 'true') trap(sheet, e);
  });
  document.addEventListener('click', function (e) {
    if (panel && !panel.hidden && !panel.contains(e.target) && !fabs.some(function (f) { return f.contains(e.target); })) { panel.hidden = true; fabs.forEach(function (f) { f.setAttribute('aria-expanded', 'false'); }); }
  });

  /* ---------- reveal items already on screen (the recipe's observer waits for 15% + a -10% bottom margin) ---------- */
  if ('IntersectionObserver' in window) {
    var visIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); visIO.unobserve(en.target); } });
    }, { threshold: 0 });
    $$('[data-reveal]').forEach(function (el) { visIO.observe(el); });
    /* QA tomer #8: a fast jump (End key, anchor, scrollbar drag) can skip elements between two observer frames;
       reveal everything at or above the viewport bottom on scroll so nothing stays at opacity 0 behind the reader */
    var revTick = false;
    function revealPassed() {
      revTick = false;
      var h = window.innerHeight || d.clientHeight;
      $$('[data-reveal]:not(.is-in)').forEach(function (el) { if (el.getBoundingClientRect().top < h) { el.classList.add('is-in'); visIO.unobserve(el); } });
    }
    window.addEventListener('scroll', function () { if (!revTick) { revTick = true; requestAnimationFrame(revealPassed); } }, { passive: true });
  }

  /* ---------- hero redaction lift: the single attention moment ---------- */
  var heroRedact = $('.redact--hero'), heroStamp = $('.stamp--settle');
  function liftNow() { if (heroRedact) heroRedact.classList.add('is-lifted'); if (heroStamp) heroStamp.classList.add('is-in'); }
  if (motionOff()) liftNow();
  else {
    setTimeout(function () { if (heroRedact) heroRedact.classList.add('is-lifted'); }, 660);
    setTimeout(function () { if (heroStamp) heroStamp.classList.add('is-in'); }, 1180);
  }

  /* ---------- method: step at 50% of the viewport gets the accent LED ---------- */
  var steps = $$('[data-step]');
  if (steps.length && 'IntersectionObserver' in window) {
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { steps.forEach(function (s) { s.classList.toggle('is-active', s === en.target); }); }
      });
    }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
    steps.forEach(function (s) { stepIO.observe(s); });
  }

  /* ---------- nav: mark current section ---------- */
  var navLinks = $$('[data-nav]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('data-nav') === en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = document.getElementById(a.getAttribute('data-nav')); if (s) navIO.observe(s); });
  }

  /* ---------- sector examples: show / hide redaction ---------- */
  function exLabels() { $$('[data-ex]').forEach(function (b) { var on = b.getAttribute('aria-pressed') === 'true'; b.textContent = t(on ? 'sec.hide' : 'sec.show'); b.setAttribute('data-i18n', on ? 'sec.hide' : 'sec.show'); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ex]'); if (!b) return;
    var card = b.closest('.sector'); var on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on)); card.classList.toggle('is-open', on); exLabels();
  });

  /* ---------- demo strip: visitor's own local time (never "live") ---------- */
  var clocks = $$('.clock'), clockTimer = null;
  function tick() {
    var n = new Date(), s = ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2);
    clocks.forEach(function (c) { if (c.textContent !== s) c.textContent = s; });
  }
  function startClock() { tick(); if (!clockTimer) clockTimer = setInterval(tick, 15000); }
  function stopClock() { clearInterval(clockTimer); clockTimer = null; }
  if (clocks.length) {
    startClock();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopClock(); else startClock(); });
  }

  /* ---------- forms: client-side validation only, nothing is sent ---------- */
  var EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  var PHONE = /^\+?[0-9 ()./-]{6,22}$/;
  var CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
  function clean(v) { return String(v || '').replace(CTRL, '').trim(); }
  function check(el) {
    var rule = el.getAttribute('data-v') || '';
    var max = Number(el.getAttribute('maxlength')) || 0;
    var v = el.type === 'checkbox' ? '' : clean(el.value);
    if (el.type === 'checkbox') return el.required && !el.checked ? 'e.consent' : '';
    if (max && el.value.length > max) return ['e.long', { max: max }];
    if (CTRL.test(el.value)) return 'e.required';
    if (!v) return el.required ? (rule === 'select' ? 'e.select' : 'e.required') : '';
    if (rule === 'email' && !EMAIL.test(v)) return 'e.email';
    if (rule === 'phone' && (!PHONE.test(v) || v.replace(/\D/g, '').length < 6)) return 'e.phone';
    if (rule === 'name' && v.length < 2) return 'e.required';
    if (rule.indexOf('min:') === 0 && v.length < Number(rule.slice(4))) return 'e.message';
    return '';
  }
  function showErr(el, res) {
    var box = document.getElementById(el.id + '-e'); if (!box) return;
    var key = Array.isArray(res) ? res[0] : res, vars = Array.isArray(res) ? res[1] : null;
    var span = $('span', box);
    if (key) {
      span.textContent = t(key, vars);
      box.setAttribute('data-err', key); if (vars) box.setAttribute('data-err-max', vars.max);
      box.classList.add('is-on'); el.setAttribute('aria-invalid', 'true');
    } else {
      span.textContent = ''; box.removeAttribute('data-err'); box.classList.remove('is-on'); el.removeAttribute('aria-invalid');
    }
  }
  function counters(form) {
    $$('[data-count]', form).forEach(function (ta) {
      var hint = document.getElementById(ta.getAttribute('data-count')); if (!hint) return;
      var out = $('[data-count-text]', hint), max = Number(out.getAttribute('data-max'));
      out.textContent = t('f.count', { n: ta.value.length, max: max });
    });
  }
  $$('form[data-form]').forEach(function (form) {
    var started = Date.now(), tried = false;
    var fields = $$('input:not([name="website"]),select,textarea', form);
    var summary = $('.summary-err', form);
    var card = form.parentNode, ok = $('.ok-panel', card);
    counters(form);
    form.addEventListener('input', function (e) {
      if (e.target.hasAttribute('data-count')) counters(form);
      if (tried && fields.indexOf(e.target) > -1) showErr(e.target, check(e.target));
    });
    form.addEventListener('change', function (e) { if (tried && fields.indexOf(e.target) > -1) showErr(e.target, check(e.target)); });
    fields.forEach(function (el) { el.addEventListener('blur', function () { if (tried || el.value) showErr(el, check(el)); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      tried = true;
      var first = null;
      fields.forEach(function (el) { var r = check(el); showErr(el, r); if (r && !first) first = el; });
      if (first) { summary.classList.add('is-on'); first.focus(); return; }
      summary.classList.remove('is-on');
      var hp = $('input[name="website"]', form);
      var bot = (hp && hp.value !== '') || (Date.now() - started < 1500);
      /* Demo: nothing is transmitted or stored – with or without the honeypot. */
      form.reset(); counters(form); started = Date.now(); tried = false;
      if (bot) return;
      form.hidden = true; ok.hidden = false;
      var p = $('p', ok); if (p) p.focus();
    });
    var again = $('[data-again]', card);
    if (again) again.addEventListener('click', function () { ok.hidden = true; form.hidden = false; started = Date.now(); var f = $('input,select,textarea', form); if (f) f.focus(); });
  });
  onLang.push(function () {
    $$('.err.is-on').forEach(function (box) {
      var key = box.getAttribute('data-err'); if (!key) return;
      var max = box.getAttribute('data-err-max');
      $('span', box).textContent = t(key, max ? { max: max } : null);
    });
    $$('form[data-form]').forEach(counters);
    exLabels();
    if (menuBtn) menuBtn.setAttribute('aria-label', t(menuBtn.getAttribute('aria-expanded') === 'true' ? 'ui.menuClose' : 'ui.menuOpen'));
  });

  a11yRender();
  applyLang(lang, false);
})();
