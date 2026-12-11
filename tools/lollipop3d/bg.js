/* PIXELPOP live background: instanced 3D swirl lollipops.
   One renderer, one fixed pixel ratio, no adaptive quality. Pauses when the
   tab is hidden. Falls back to a static picture without WebGL. */
import { THREE, PALETTE, swirlTexture, candyDisc, stickGeometry, candyMaterial, candyEnvironment, addLights } from "./candy.js";

(function () {
  "use strict";
  var canvas = document.getElementById("stream");
  if (!canvas) return;
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fallback() { canvas.classList.add("is-static"); root.classList.add("no-gl"); }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "default", premultipliedAlpha: true });
  } catch (e) { fallback(); return; }
  if (!renderer || !renderer.getContext()) { fallback(); return; }

  /* Fixed quality: the device's own pixel ratio, read once, capped at 2. Never changed afterwards. */
  var PR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  var scene = new THREE.Scene();
  scene.environment = candyEnvironment(renderer);
  addLights(scene);
  var camera = new THREE.PerspectiveCamera(32, 1, 1, 80);
  camera.position.set(0, 0, 24);

  var R = 1, STICK = 2.1, SR = 0.075;
  var discGeo = candyDisc(R, 0, 0.3, 56);
  var stickGeo = stickGeometry(SR, STICK);
  stickGeo.translate(0, -(R + STICK / 2) + 0.12, 0);
  var stickMat = candyMaterial(null, { color: 0xe9d6ba, roughness: 0.4, clearcoat: 0.6 });

  var pal = [
    [PALETTE.pink, PALETTE.blue], [PALETTE.mint, PALETTE.pink],
    [PALETTE.orange, PALETTE.blue], [PALETTE.violet, PALETTE.mint]
  ];
  var maps = pal.map(function (p) { return swirlTexture(p[0], p[1], 512, 8); });
  var mats = maps.map(function (m) { return candyMaterial(m); });

  /* x,y in -1..1 of the viewport, z depth, s size, r roll (deg), sp spin rad/s, k palette, ph phase.
     Layout keeps the middle calmer and the edges busier. */
  var L = [
    { x: -0.88, y: 0.62, z: -1.5, s: 1.15, r: 18, sp: 0.22, k: 0, ph: 0.0, v: 0.55 },
    { x: -0.62, y: -0.78, z: -5, s: 0.9, r: -24, sp: -0.18, k: 2, ph: 1.1, v: 0.35 },
    { x: -0.3, y: 0.92, z: -7, s: 0.8, r: 12, sp: 0.15, k: 3, ph: 2.0, v: 0.3 },
    { x: 0.08, y: -0.96, z: -10, s: 0.9, r: -10, sp: 0.12, k: 1, ph: 0.6, v: 0.25 },
    { x: 0.18, y: 0.45, z: -8.5, s: 0.7, r: 28, sp: -0.14, k: 0, ph: 2.6, v: 0.3 },
    { x: 0.4, y: -0.9, z: -3, s: 1.0, r: -15, sp: 0.2, k: 3, ph: 3.1, v: 0.5 },
    { x: 0.62, y: 0.95, z: -4, s: 0.85, r: 22, sp: -0.24, k: 1, ph: 0.3, v: 0.45 },
    { x: 0.9, y: 0.1, z: -0.5, s: 1.3, r: -20, sp: 0.17, k: 2, ph: 4.0, v: 0.6 },
    { x: 0.78, y: -0.55, z: -7, s: 0.7, r: 14, sp: -0.2, k: 0, ph: 1.7, v: 0.3 },
    { x: -0.95, y: -0.15, z: -6, s: 0.8, r: -30, sp: 0.19, k: 3, ph: 5.0, v: 0.4 },
    { x: -0.46, y: 0.97, z: -12, s: 0.9, r: 8, sp: -0.1, k: 2, ph: 2.2, v: 0.2 },
    { x: 0.2, y: 0.05, z: -13, s: 0.9, r: -18, sp: 0.1, k: 0, ph: 3.7, v: 0.2 },
    { x: 1.0, y: 0.78, z: -9, s: 0.65, r: 20, sp: 0.16, k: 1, ph: 0.9, v: 0.3 },
    { x: -1.02, y: 0.4, z: -9.5, s: 0.6, r: -12, sp: -0.13, k: 1, ph: 4.4, v: 0.25 }
  ];
  var n = L.length;
  var groups = pal.map(function () { return []; });
  L.forEach(function (o, i) { groups[o.k].push(i); });
  var discMeshes = groups.map(function (idx, k) {
    var m = new THREE.InstancedMesh(discGeo, mats[k], Math.max(1, idx.length));
    m.count = idx.length; m.frustumCulled = false; scene.add(m); return m;
  });
  var sticks = new THREE.InstancedMesh(stickGeo, stickMat, n);
  sticks.frustumCulled = false; scene.add(sticks);

  var W = 1, H = 1, visH = 1, visW = 1;
  function size() {
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    visW = visH * camera.aspect;
  }
  size();
  var lastW = W, lastH = H;
  window.addEventListener("resize", function () {
    /* ignore the small height changes of mobile browser bars */
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 140) return;
    lastW = window.innerWidth; lastH = window.innerHeight;
    size(); if (!running) draw(lastT);
  }, { passive: true });

  var scrollY = window.scrollY || 0;
  if (!reduce) window.addEventListener("scroll", function () { scrollY = window.scrollY || 0; }, { passive: true });

  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  var qs = new THREE.Quaternion(), ax = new THREE.Vector3(0, 1, 0);
  var counters = [0, 0, 0, 0];

  function draw(t) {
    /* world scale relative to the narrower side so phones keep sensible sizes */
    var unit = Math.min(1, visW / 14);
    var range = visH + 6;
    counters[0] = counters[1] = counters[2] = counters[3] = 0;
    for (var i = 0; i < n; i++) {
      var o = L[i];
      var depth = (o.z - -13) / 13; /* 0 far .. 1 near */
      var par = 0.0016 * (0.35 + 0.65 * (1 - depth)) * 0 + 0.00030 + depth * 0.00055;
      var wob = Math.sin(t * 0.00031 + o.ph) * 0.5, wob2 = Math.cos(t * 0.00023 + o.ph * 1.7) * 0.4;
      var wx = o.x * visW * 0.5 * (1 + (-o.z) * 0.035) + wob;
      var wy0 = o.y * visH * 0.5 * (1 + (-o.z) * 0.035) + wob2 * 1.3 + scrollY * par * visH / H * 6;
      /* wrap vertically so the field never empties while scrolling */
      var wy = ((wy0 + range / 2) % range + range) % range - range / 2;
      p.set(wx, wy, o.z);
      e.set(0.28 + Math.sin(t * 0.00027 + o.ph) * 0.12, 0, THREE.MathUtils.degToRad(o.r) + Math.sin(t * 0.00021 + o.ph) * 0.07, "ZXY");
      q.setFromEuler(e);
      qs.setFromAxisAngle(ax, o.ph + t * 0.001 * o.sp);
      q.multiply(qs);
      var s = o.s * unit * 1.25;
      sc.set(s, s, s);
      m4.compose(p, q, sc);
      sticks.setMatrixAt(i, m4);
      var gi = o.k;
      discMeshes[gi].setMatrixAt(counters[gi]++, m4);
    }
    sticks.instanceMatrix.needsUpdate = true;
    for (var k = 0; k < 4; k++) discMeshes[k].instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  var running = false, lastT = 1800;
  function loop(now) {
    if (!running) return;
    lastT = now; draw(now);
    requestAnimationFrame(loop);
  }
  function start() { if (running || reduce) return; running = true; requestAnimationFrame(loop); }
  function stop() { running = false; }

  canvas.classList.add("is-live");
  if (reduce) { draw(lastT); }
  else {
    start();
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  }
  canvas.addEventListener("webglcontextlost", function (ev) { ev.preventDefault(); stop(); fallback(); });
  window.__lolli = { draw: draw, stop: stop };
})();
