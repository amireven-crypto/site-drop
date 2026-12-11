/* PIXELPOP candy kit: shared by the live background and the logo render.
   Glossy physical material, procedural swirl and stripe textures, lathe-built
   rounded candy discs and sticks. No external assets. */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export { THREE };

export const PALETTE = {
  pink: [255, 45, 138], blue: [43, 123, 255], mint: [32, 224, 192],
  orange: [255, 138, 31], violet: [191, 90, 242], white: [255, 253, 250], cream: [243, 230, 212]
};

function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function mix(c1, c2, t) { return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; }

/* Two-colour swirl on a white ground: a three-arm-free Archimedean spiral with
   a thin cream rim, like a hard-boiled swirl lollipop. */
export function swirlTexture(colA, colB, size, aniso) {
  size = size || 512;
  var cv = document.createElement("canvas");
  cv.width = cv.height = size;
  var ctx = cv.getContext("2d");
  var img = ctx.createImageData(size, size);
  var d = img.data;
  var turns = 2.3;
  for (var y = 0; y < size; y++) {
    for (var x = 0; x < size; x++) {
      var px = (x + 0.5) / size * 2 - 1, py = (y + 0.5) / size * 2 - 1;
      var r = Math.sqrt(px * px + py * py);
      var th = Math.atan2(py, px);
      /* two interleaved spiral arms: phase 0..1 repeating */
      var ph = (th / (2 * Math.PI)) * 2 + r * turns;
      var f = ph - Math.floor(ph);
      var edge = 0.012 + 0.02 * (1 - r);
      /* band layout: colA, white, colB, white (each ~ quarter) */
      var wA = smooth(0.0, 0.0 + 0.2, f) - smooth(0.3, 0.3 + 0.0001, f);
      var cA = smooth(0.02, 0.02 + edge * 4, f) * (1 - smooth(0.25, 0.25 + edge * 4, f));
      var cB = smooth(0.5, 0.5 + edge * 4, f) * (1 - smooth(0.75, 0.75 + edge * 4, f));
      var col = PALETTE.white;
      col = mix(col, colA, cA);
      col = mix(col, colB, cB);
      /* tiny tonal shift toward the centre so the swirl does not read flat */
      var rim = smooth(0.9, 0.955, r);
      col = mix(col, PALETTE.cream, rim * 0.85);
      var a = 1;
      var i = (y * size + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255 * a;
    }
  }
  ctx.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso || 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* Helical candy-cane stripes; tiles cleanly in u (m whole turns) and v. */
export function stripeTexture(col, size, aniso) {
  size = size || 256;
  var cv = document.createElement("canvas");
  cv.width = cv.height = size;
  var ctx = cv.getContext("2d");
  var img = ctx.createImageData(size, size);
  var d = img.data;
  var m = 2;
  for (var y = 0; y < size; y++) {
    for (var x = 0; x < size; x++) {
      var u = (x + 0.5) / size, v = (y + 0.5) / size;
      var s = m * u + v; s = s - Math.floor(s);
      var k = smooth(0.0, 0.04, s) * (1 - smooth(0.46, 0.5, s));
      var c = mix(PALETTE.white, col, k);
      var i = (y * size + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = aniso || 8;
  tex.needsUpdate = true;
  return tex;
}

/* Rounded candy disc (ri = 0) or ring (ri > 0). Radius R, faces +Z/-Z. UVs are
   planar so the swirl sits on both faces. */
export function candyDisc(R, ri, h0, seg) {
  ri = ri || 0; h0 = h0 || 0.3; seg = seg || 72;
  var k = 0.07, N = 14;
  var b = Math.min(0.24, (R - ri) * 0.3);
  function top(x) { var t = (x - ri) / (R - ri); return h0 - k * t * t; }
  var xs = ri > 0 ? ri + b : 0;
  var prof = [], i, x;
  for (i = 0; i <= N; i++) { x = xs + (R - b - xs) * i / N; prof.push(new THREE.Vector2(x, -top(x))); }
  var yb = top(R - b);
  for (i = 1; i < 12; i++) { var t = -Math.PI / 2 + (i / 12) * Math.PI; prof.push(new THREE.Vector2(R - b + b * Math.cos(t), yb * Math.sin(t))); }
  for (i = N; i >= 0; i--) { x = xs + (R - b - xs) * i / N; prof.push(new THREE.Vector2(x, top(x))); }
  if (ri > 0) {
    var yi = top(ri + b);
    for (i = 1; i < 12; i++) { var t2 = Math.PI / 2 + (i / 12) * Math.PI; prof.push(new THREE.Vector2(ri + b + b * Math.cos(t2), yi * Math.sin(t2))); }
    prof.push(prof[0].clone());
  }
  var g = new THREE.LatheGeometry(prof, seg);
  var pos = g.attributes.position, uv = g.attributes.uv;
  for (var j = 0; j < pos.count; j++) uv.setXY(j, pos.getX(j) / (2 * R) + 0.5, pos.getZ(j) / (2 * R) + 0.5);
  uv.needsUpdate = true;
  g.rotateX(Math.PI / 2);
  return g;
}

export function stickGeometry(radius, length) {
  var g = new THREE.CapsuleGeometry(radius, length, 6, 18);
  return g; /* along Y, centred */
}

export function candyMaterial(map, opts) {
  opts = opts || {};
  return new THREE.MeshPhysicalMaterial(Object.assign({
    map: map || null,
    color: 0xffffff,
    roughness: 0.3,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.55,
    sheen: 0
  }, opts));
}

export function candyEnvironment(renderer) {
  var pm = new THREE.PMREMGenerator(renderer);
  var env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return env;
}

export function addLights(scene) {
  var key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(-3, 5, 6);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xffd9ee, 0.5);
  rim.position.set(4, -2, -3);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8dcff, 0.25));
}
