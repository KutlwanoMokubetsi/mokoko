const HI = !matchMedia('(pointer:coarse)').matches;
let seed = 7;
const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const HT = new Float32Array(65536); for (let i = 0; i < 65536; i++) HT[i] = R();
const h2 = (x, y, s = 0) => HT[(x * 157 + y * 1013 + s * 7919) & 65535];
function vn(u, v, p, s) { // tileable value noise, p = cells per tile
  const x = u * p, y = v * p, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % p) + p) % p, x1 = (x0 + 1) % p, y0 = ((yi % p) + p) % p, y1 = (y0 + 1) % p;
  const a = h2(x0, y0, s), b = h2(x1, y0, s), c = h2(x0, y1, s), d = h2(x1, y1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(u, v, p, o, s = 0) { let t = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { t += a * vn(u, v, p, s + i); n += a; a *= .5; p *= 2; } return t / n; }
function cell(u, v, p, s) { // nearest-pebble distance and id
  const x = u * p, y = v * p, xi = Math.floor(x), yi = Math.floor(y); let m = 9, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = ((xi + i) % p + p) % p, cy = ((yi + j) % p + p) % p, dx = xi + i + h2(cx, cy, s) - x, dy = yi + j + h2(cx, cy, s + 1) - y, d = dx * dx + dy * dy;
    if (d < m) { m = d; id = h2(cx, cy, s + 2); }
  } return [Math.sqrt(m), id];
}
// ───────────────────────── Real materials: photo-scanned textures (Poly Haven, CC0), models and skies, loaded from ./assets
const TX = {}, GLB = {}, KT = {}, SKY = {}; let CLIPS;
const man = new THREE.LoadingManager(), texL = new THREE.TextureLoader(man), glbL = new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder);
glbL.register(p => { p.textureLoader = new THREE.TextureLoader(man); return { name: 'plain-images' }; });
const SCANS = { soil: 2.6, sand: 3, tar: 3.2, brick: 2.4, precast: 1.9, zinc: 1.5, rust: 1.6, container: 2.2, plaster: 2.4, worn: 2.6, door: 1.5, conc: 2.6, pvc: 1.6, shutter: 1.6, roof: 1.9, bark: 1.2 };
const MODELS = ['plastic_crate_01', 'plastic_crate_02', 'plastic_crate_03', 'old_tyre', 'covered_car', 'bakkie', 'Barrel_01', 'Barrel_02', 'barrel_03', 'trashbag', 'plastic_monobloc_chair_01', 'cardboard_box_01', 'cement_bag', 'small_lpg_tank', 'utility_box_01', 'utility_box_02', 'dirty_football', 'hamburger_buns', 'wooden_ladder', 'boombox', 'wooden_crate_01', 'concrete_road_barrier', 'metal_trash_can', 'tree'];
const tex = (u, srgb, rep) => new Promise((ok, no) => texL.load('assets/' + u + '.webp', t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = HI ? 8 : 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / rep, 1 / rep); } ok(t); }, undefined, () => no(new Error('texture ' + u))));
const packs = {}, pack = n => packs[n] ||= fetch(`assets/${n}.json`).then(r => { if (!r.ok) throw new Error('model pack ' + n); return r.json(); }); // models travel as text inside two JSON files, so shared links can load them too
const glb = u => pack(u[0] == 'm' ? 'props' : 'people').then(p => new Promise((ok, no) => glbL.parse(Uint8Array.from(atob(p[u.slice(2)]), c => c.charCodeAt(0)).buffer, '', ok, e => no(new Error('model ' + u + ' ' + (e?.message || ''))))));
async function loadAll(onProgress) {
  const jobs = []; let done = 0; const add = p => jobs.push(p.then(() => onProgress(++done / jobs.length)));
  for (const k in SCANS) { const o = TX[k] = {}, r = SCANS[k]; add(tex(`t/${k}_c`, true, r).then(t => o.map = t)); add(tex(`t/${k}_n`, false, r).then(t => o.normalMap = t)); add(tex(`t/${k}_r`, false, r).then(t => o.roughnessMap = t)); }
  for (const k of ['day', 'eve', 'night']) add(tex('t/sky_' + k, true).then(t => { t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; SKY[k] = t; }));
  for (const k of MODELS) add(glb('m/' + k).then(g => GLB[k] = g.scene));
  for (const k of ['cf001', 'cf011', 'cm001', 'cm012', 'hen', 'rooster']) add(glb('k/' + k).then(g => { g.scene.traverse(o => { o.name = o.name.replace(/^Bip0\d/, 'Bip01'); }); GLB[k] = g.scene; }));
  for (const k of ['cf001', 'cf011', 'cm001', 'cm012']) for (const p of ['body', 'head']) add(tex(`k/${k}_${p}_n`).then(t => { t.flipY = false; KT[`${k}_${p}_n`] = t; }));
  for (const k of ['cf001_body', 'cf001_head', 'cf001b_body', 'cf001b_head', 'cf011_body', 'cf011_head', 'cm001_body', 'cm001_head', 'cm012_body', 'cm012g_body', 'cm012_head', 'chicken_brown', 'chicken_white', 'rooster_brown']) add(tex(`k/${k}_c`, true).then(t => { t.flipY = false; KT[k] = t; }));
  for (const k of ['chicken_brown', 'chicken_white', 'rooster_brown']) add(tex(`k/${k}_n`).then(t => { t.flipY = false; KT[k + '_n'] = t; }));
  for (const k of ['leaves', 'grass']) add(tex(`t/${k}_c`, true).then(t => KT[k] = t)); add(fetch('assets/t/cards.json').then(r => r.json()).then(j => KT.cards = j));
  add(loadLight()); add(fetch('assets/k/clips.json').then(r => r.json()).then(j => CLIPS = j)); await Promise.all(jobs);
}
// some models arrive off-centre or in odd units: put every one on the ground, centred, at its real size
const REAL = { bakkie: 5.2, covered_car: 4.6 }, BB = {};
function unskin(s) { // a parked car needs no skeleton: freeze it as it stands, one mesh per material
  s.updateMatrixWorld(true); const by = new Map(), v = new THREE.Vector3(), w = new THREE.Vector3(); s.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const g = o.geometry, n = g.attributes.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); w.fromBufferAttribute(g.attributes.normal, i).multiplyScalar(.01).add(v); o.applyBoneTransform(i, v); o.applyBoneTransform(i, w); v.applyMatrix4(o.matrixWorld); w.applyMatrix4(o.matrixWorld); w.sub(v).normalize(); v.toArray(P, i * 3); w.toArray(N, i * 3); if (g.attributes.uv) { U[i * 2] = g.attributes.uv.getX(i); U[i * 2 + 1] = g.attributes.uv.getY(i); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.BufferAttribute(U, 2)); q.setIndex(Array.from(g.index.array)); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(q); });
  if (!by.size) return s; const g = new THREE.Group(); for (const [m, l] of by) g.add(new THREE.Mesh(mergeGeometries(l), m)); g.updateMatrixWorld(true); return g; }
function bounds(n) { if (BB[n]) return BB[n]; const s = unskin(GLB[n]), b = new THREE.Box3(); s.updateMatrixWorld(true); b.setFromObject(s, true); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), k = REAL[n] ? REAL[n] / Math.max(z.x, z.z) : 1, g = new THREE.Group(); s.scale.multiplyScalar(k); s.position.multiplyScalar(k).sub(new THREE.Vector3(c.x * k, b.min.y * k, c.z * k)); g.add(s); g.updateMatrixWorld(true); GLB[n] = g; return BB[n] = new THREE.Box3().setFromObject(g, true); }
// many copies of one scanned model, drawn in one go: list of [x, z, turn, scale, y, tiltX, tiltZ]
function props(name, list, tint) {
  if (name != 'tree') bounds(name); const src = GLB[name]; src.updateMatrixWorld(true); const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  src.traverse(o => { if (!o.isMesh) return; const mat = tint ? o.material.clone() : o.material; const im = new THREE.InstancedMesh(o.geometry, mat, list.length); im.castShadow = im.receiveShadow = true;
    list.forEach((p, i) => { const s = p[3] || 1; M4.compose(new THREE.Vector3(p[0], p[4] || 0, p[1]), q.setFromEuler(e.set(p[5] || 0, p[2] || 0, p[6] || 0, 'YXZ')), new THREE.Vector3(s, s, s)).multiply(o.matrixWorld); im.setMatrixAt(i, M4); if (tint) im.setColorAt(i, new THREE.Color(tint[i % tint.length])); }); im.computeBoundingSphere(); world.add(im); });
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const FONT = '"Rammetto One", "Arial Black", sans-serif';
