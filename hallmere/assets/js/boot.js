/* Hallmere demo · boot (runs in <head>, before first paint). No dynamic HTML. */
(function () {
  'use strict';
  var d = document.documentElement;
  /* Frame-busting fallback for hosts that cannot send frame-ancestors / X-Frame-Options. */
  if (window.top !== window.self) {
    d.className += ' framed';
    try { window.top.location = window.self.location.href; } catch (e) { /* cross-origin: stay hidden */ }
  }
  var store = {};
  try { store = JSON.parse(window.localStorage.getItem('hallmere-prefs') || window.localStorage.getItem('hm-prefs') || '{}') || {};
    if (!store || typeof store !== 'object' || Array.isArray(store)) store = {}; } catch (e) { store = {}; }
  var langs = { en: 'ltr', de: 'ltr', he: 'rtl' };
  var lang = Object.prototype.hasOwnProperty.call(langs, store.lang) ? store.lang : 'en';
  d.lang = lang;
  d.dir = langs[lang];
  if (lang !== 'en') d.className += ' i18n-pending';
  if (store.theme === 'light' || store.theme === 'dark') d.setAttribute('data-theme', store.theme);
  var a = store.a11y || {};
  ['contrast', 'links', 'font', 'spacing', 'motion', 'focus'].forEach(function (k) {
    if (a[k] === true) d.className += ' a11y-' + k;
  });
  var fs = Number(a.size);
  if (fs > 1 && fs <= 1.5) d.style.setProperty('--fs', String(fs));
  if (fs > 1) d.className += ' a11y-large';
  if (lang === 'he' && document.head) {
    var l = document.createElement('link');
    l.rel = 'preload'; l.as = 'font'; l.type = 'font/woff2'; l.crossOrigin = 'anonymous';
    var me = document.currentScript;
    var base = (me && me.src) ? new URL('.', me.src) : new URL('assets/js/', location.href);
    l.href = new URL('../fonts/ibm-plex-sans-hebrew-hebrew-700-normal.woff2', base).href;
    document.head.appendChild(l);
  }
  d.className += ' js';
})();
