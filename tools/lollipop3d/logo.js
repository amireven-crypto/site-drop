/* Offline render of the PIXELPOP wordmark and mark in real 3D (same candy kit as the live background). */
import { THREE, PALETTE, swirlTexture, stripeTexture, candyDisc, candyMaterial, candyEnvironment, addLights } from "./candy.js";

function rgb(a) { return new THREE.Color(a[0] / 255, a[1] / 255, a[2] / 255); }

function build(opts) {
  var zi = 0;
  var root = new THREE.Group();
  var SR = 0.2; /* stroke radius */
  var swirls = {
    a: swirlTexture(PALETTE.pink, PALETTE.blue, 1024, 16),
    b: swirlTexture(PALETTE.mint, PALETTE.pink, 1024, 16),
    c: swirlTexture(PALETTE.orange, PALETTE.blue, 1024, 16),
    d: swirlTexture(PALETTE.violet, PALETTE.mint, 1024, 16)
  };
  var stickMat = candyMaterial(null, { color: 0xeedbbf, roughness: 0.34, clearcoat: 0.9 });
  function cap(x1, y1, x2, y2, tex, z) {
    var len = Math.hypot(x2 - x1, y2 - y1);
    var g = new THREE.CapsuleGeometry(SR, len, 10, 28);
    var circ = 2 * Math.PI * SR, pos = g.attributes.position, uv = g.attributes.uv;
    for (var vi = 0; vi < pos.count; vi++) uv.setY(vi, (pos.getY(vi) + len / 2 + SR) / (circ / 2));
    uv.needsUpdate = true;
    var m = candyMaterial(tex, { roughness: 0.2, envMapIntensity: 1.0, clearcoatRoughness: 0.03 });
    var mesh = new THREE.Mesh(g, m);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z || 0) + (zi += 0.004));
    mesh.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
    root.add(mesh);
    return mesh;
  }
  function plain(x1, y1, x2, y2, z) {
    var len = Math.hypot(x2 - x1, y2 - y1);
    var mesh = new THREE.Mesh(new THREE.CapsuleGeometry(SR * 0.82, len, 10, 28), stickMat);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, z || 0);
    mesh.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
    root.add(mesh);
  }
  function disc(cx, cy, R, ri, tex, z, rot) {
    var m = new THREE.Mesh(candyDisc(R, ri, 0.34 * R / 0.62, 96), candyMaterial(tex, { roughness: 0.18, envMapIntensity: 1.0, clearcoatRoughness: 0.03 }));
    m.position.set(cx, cy, z || 0);
    m.rotation.z = rot || 0;
    root.add(m);
  }
  var stripe = {
    pink: stripeTexture(PALETTE.pink, 256, 16), orange: stripeTexture(PALETTE.orange, 256, 16),
    mint: stripeTexture(PALETTE.mint, 256, 16), blue: stripeTexture(PALETTE.blue, 256, 16), violet: stripeTexture(PALETTE.violet, 256, 16)
  };
  if (opts.mode === "mark") {
    plain(0, -1.3, 0, 0.1, -0.05);
    disc(0, 0.5, 0.88, 0, swirls.a, 0.05, 0.6);
    var mw = new THREE.Group(); mw.add(root); root.position.y = 0.05;
    return { group: mw, width: 2.9 };
  }
  var x = 0, gap = 0.26, Y = 1.0, Yb = -1.0;
  var DR = 0.68; /* P disc radius */
  function P(tex, rot) {
    plain(x, Yb + SR * 0.82, x, 0.5, -0.06);
    disc(x + DR - 0.2, Y - DR - 0.02, DR, 0, tex, 0.04, rot);
    x += DR * 2 - 0.2 + SR * 0.5 + gap;
  }
  var startX = 0;
  P(swirls.a, 0.3);
  /* I */
  x += 0.0; cap(x + SR, Yb + SR, x + SR, Y - SR, stripe.pink); x += SR * 2 + gap + 0.04;
  /* X */
  cap(x + SR, Yb + SR, x + 1.15 + SR, Y - SR, stripe.orange, -0.05);
  cap(x + SR, Y - SR, x + 1.15 + SR, Yb + SR, stripe.mint, 0.05);
  x += 1.15 + SR * 2 + gap;
  /* E */
  cap(x + SR, Yb + SR, x + SR, Y - SR, stripe.blue);
  cap(x + SR, Y - SR, x + 1.0, Y - SR, stripe.blue);
  cap(x + SR, 0, x + 0.82, 0, stripe.blue);
  cap(x + SR, Yb + SR, x + 1.0, Yb + SR, stripe.blue);
  x += 1.0 + SR + gap;
  /* L */
  cap(x + SR, Yb + SR, x + SR, Y - SR, stripe.violet);
  cap(x + SR, Yb + SR, x + 1.0, Yb + SR, stripe.violet);
  x += 1.0 + SR + gap;
  x += 0.08;
  P(swirls.b, -0.2);
  /* O ring */
  var OR = 1.0;
  disc(x + OR, 0, OR, 0.42, swirls.c, 0.0, 0.5);
  x += OR * 2 + gap;
  P(swirls.d, 0.9);
  var total = x - gap;
  root.position.x = -total / 2;
  var wrap = new THREE.Group(); wrap.add(root);
  return { group: wrap, width: total };
}

window.renderLogo = function (o) {
  o = o || {};
  var W = o.width || 1600, H = o.height || 400;
  var canvas = document.createElement("canvas");
  document.body.appendChild(canvas);
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  var scene = new THREE.Scene();
  scene.environment = candyEnvironment(renderer);
  addLights(scene);
  var built = build(o);
  built.group.rotation.set(o.rx != null ? o.rx : 0.07, o.ry != null ? o.ry : -0.1, 0);
  scene.add(built.group);
  var cam = new THREE.PerspectiveCamera(10, W / H, 1, 200);
  var viewH = 2.0 + 1.55 * 1.0 + 0.3;
  var dist = (built.width * 1.07 / (W / H)) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  var needW = Math.max(dist, 20);
  cam.position.set(0, 0, dist);
  cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
  return { url: canvas.toDataURL("image/png"), width: built.width, dist: dist };
};
window.logoReady = true;
