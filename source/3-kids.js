// ───────────────────────── Characters: realistic rigged children and chickens (Microsoft Rocketbox, MIT) moved by motion capture
const CAST = [
  { name: 'Thabo', m: 'cm012', body: 'cm012_body', head: 'cm012_head', top: '#c8643a', run: 'run' },
  { name: 'Lerato', m: 'cf001', body: 'cf001b_body', head: 'cf001b_head', top: '#e0b41c', run: 'frun' },
  { name: 'Sipho', m: 'cm012', body: 'cm012g_body', head: 'cm012_head', top: '#2f8a58', run: 'run' },
  { name: 'Amina', m: 'cf011', body: 'cf011_body', head: 'cf011_head', top: '#7a2a45', run: 'frun' },
  { name: 'Ryan', m: 'cm001', body: 'cm001_body', head: 'cm001_head', top: '#1f64a8', run: 'run' },
  { name: 'Kayla', m: 'cf001', body: 'cf001_body', head: 'cf001_head', top: '#c21fb4', run: 'frun' },
];
const KS = 1.1, clipCache = {};
function makeClips(ratio) {
  if (clipCache[ratio]) return clipCache[ratio]; const out = {};
  for (const n in CLIPS) { const c = CLIPS[n], raw = atob(c.q), u8 = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i); const q = new Int16Array(u8.buffer), T = Array.from({ length: c.n }, (_, i) => i / (c.n - 1) * c.d), tr = []; let o = 0;
    for (const [bone, k] of c.tr) { const v = new Float32Array(k * 4); for (let i = 0; i < v.length; i++) v[i] = q[o++] / 32767; tr.push(new THREE.QuaternionKeyframeTrack(('Bip01' + (bone ? ' ' + bone : '')).replace(/ /g, '_') + '.quaternion', k == 1 ? [0] : T, v)); }
    const p = new Float32Array(c.p.length), dz = c.pp ? 0 : c.p[c.p.length - 1] - c.p[2]; for (let i = 0; i < c.n; i++) { p[i * 3] = c.p[i * 3] * ratio; p[i * 3 + 1] = c.p[i * 3 + 1] * ratio; p[i * 3 + 2] = (c.p[i * 3 + 2] - (c.pp ? 0 : c.p[2] + dz * i / (c.n - 1))) * ratio; }
    tr.push(new THREE.VectorKeyframeTrack('Bip01.position', T, p)); const clip = new THREE.AnimationClip(n, c.d, tr); clip.pp = c.pp; out[n] = clip; }
  return clipCache[ratio] = out;
}
let CM; // small hand-built parts: egg, shell, basin
function kidMats() { CM = { gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12 }), shell: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }), white: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, transparent: true, opacity: .72, clearcoat: 1 }) }; }
const J = (p, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); p.add(o); return o; };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0), Y1 = new THREE.Vector3(0, 1, 0), Z1 = new THREE.Vector3(0, 0, 1);
function makeKid(d) {
  const root = new THREE.Group(), sc = cloneSkinned(GLB[d.m]); sc.scale.setScalar(KS); root.add(sc); const k = { root, d, b: {}, throwT: 0, blink: rr(1, 4), w: 0, cr: 0 };
  sc.traverse(o => { if (o.isBone || /^Bip01/.test(o.name)) k.b[o.name.replace('Bip01_', '')] = o; if (o.isMesh) { const hd = /head/.test(o.material.name), n = hd ? d.head : d.body; o.material = new THREE.MeshStandardMaterial({ map: KT[n], normalMap: KT[`${d.m}_${hd ? 'head' : 'body'}_n`], roughness: hd ? .62 : .82, envMapIntensity: 1 }); patch(o.material, hd ? 'skin' : 'body', null, hd ? skinLight : null); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  k.mix = new THREE.AnimationMixer(sc); k.act = {}; const hip = k.b.Bip01.position.y, clips = makeClips(+(hip / .9).toFixed(3)); for (const n in clips) { const a = k.act[n] = k.mix.clipAction(clips[n]); if (clips[n].pp) a.setLoop(THREE.LoopPingPong, Infinity); a.time = R() * clips[n].duration; }
  k.lidQ = {}; for (const n of ['REyeBlinkTop', 'LEyeBlinkTop', 'REyeBlinkBottom', 'LEyeBlinkBottom']) if (k.b[n]) k.lidQ[n] = k.b[n].position.clone();
  k.yolk = J(k.b.Head, .172, .022, 0); k.yolk.rotation.set(0, 0, -Math.PI / 2); { const K = new Kit(), bl = (r, s) => { const g = new THREE.SphereGeometry(r, 24, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + .22 * Math.sin(a * 3 + s) + .13 * Math.sin(a * 5 + s * 2), y = p.getY(i); p.setXYZ(i, p.getX(i) * f, y * .16 - (p.getX(i) ** 2 + p.getZ(i) ** 2) * 3.4, p.getZ(i) * f); } g.computeVertexNormals(); return g; };
    K.add('white', bl(.082, 1), '#fffbee').add('gloss', new THREE.SphereGeometry(.03, 20, 14).scale(1, .62, 1), '#ff9d00', .012, .014, .01); for (const [x, y, z, l] of [[-.075, -.075, .03, .07], [-.05, -.07, -.06, .05], [.07, -.065, .045, .055]]) K.add('white', cap(.011, l, 8), '#fffbee', x, y, z); for (let i = 0; i < 4; i++) K.add('shell', new THREE.SphereGeometry(.024, 7, 4, 0, 4 + i * .4, 0, 1.1), '#e2c09a', Math.cos(i * 1.7) * .055, .006, Math.sin(i * 1.7) * .055, i, i * 2, 0); K.build(k.yolk, CM); } k.yolk.visible = false;
  k.cur = null; play(k, 'idle', 0, 1); return k;
}
function play(k, n, fade = .2, ts = 1) { const a = k.act[n]; a.timeScale = ts; if (k.cur == n) return; a.enabled = true; a.setEffectiveWeight(1); a.play(); if (k.cur && fade) { const o = k.act[k.cur]; o.fadeOut(fade); a.reset(); a.time = n == 'run' || n == 'jog' || n == 'frun' || n == 'walk' ? 0 : a.getClip().duration * Math.random(); a.fadeIn(fade).play(); } else if (k.cur) k.act[k.cur].stop(); k.cur = n; }
// turn a bone so it points along dir, given in the character's own space (x left, y up, z forward)
function aim(k, bone, x, y, z, w = 1) { const b = k.b[bone]; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_q); _v.copy(X1).applyQuaternion(_q); _w.set(x, y, z).normalize().applyAxisAngle(Y1, k.root.rotation.y); _q2.setFromUnitVectors(_v, _w); _q2.multiply(_q); b.parent.getWorldQuaternion(_p); b.quaternion.slerp(_p.invert().multiply(_q2), w); }
const bend = (k, n, a, ax = Z1) => k.b[n].quaternion.multiply(_q.setFromAxisAngle(ax, a));
function pose(k, mode, dt, sp = 0) { // mode: stand run crouch count sit cheer dazed
  const fem = k.d.run == 'frun'; let n = 'idle', ts = 1;
  if (mode == 'cheer') n = fem ? 'cheer2' : k.d.name == 'Ryan' ? 'cheer3' : 'cheer1'; else if (mode == 'sit') n = 'sit'; else if (mode == 'dazed') n = 'dazed'; else if (mode == 'crouch' && sp < .25) n = 'crouch';
  else if (mode == 'crouch') { n = 'walk'; ts = clamp(sp / 1.15, .6, 1.7); }
  else if (sp > 3.7) { n = fem ? 'run' : 'run'; ts = sp / 5.1; } else if (sp > 1.5) { n = fem ? 'frun' : 'jog'; ts = sp / 2.6; } else if (sp > .2) { n = 'walk'; ts = Math.max(.7, sp / .95); }
  play(k, n, .18, ts);
  // hand every bone back as the animation left it before moving on: the mixer skips bones that did not change, so leans added below would otherwise pile up
  for (const [b, q, p] of k.base ||= Object.values(k.b).map(b => [b, b.quaternion.clone(), b.position.clone()])) { b.quaternion.copy(q); b.position.copy(p); }
  k.mix.update(dt); for (const [b, q, p] of k.base) { q.copy(b.quaternion); p.copy(b.position); } const e = 1 - Math.exp(-dt * 12); k.cr += ((mode == 'crouch' && sp >= .25 ? 1 : 0) - k.cr) * (1 - Math.exp(-dt * 8));
  if (k.cr > .02) { const c = k.cr; bend(k, 'Spine', .5 * c); bend(k, 'Spine1', .34 * c); bend(k, 'Neck', -.48 * c); for (const s of ['L', 'R']) { bend(k, s + '_Thigh', .8 * c); bend(k, s + '_Calf', -1.4 * c); bend(k, s + '_Foot', .58 * c); }
    k.root.updateMatrixWorld(true); const lo = Math.min(k.b.L_Foot.getWorldPosition(_v).y, k.b.R_Foot.getWorldPosition(_v).y); k.b.Bip01.position.y -= (lo - .09) * c / KS; }
  if (mode == 'count') { bend(k, 'Neck', .2); bend(k, 'Head', .16); }
  if (k.carry) { aim(k, 'L_UpperArm', .42, -.9, .28); aim(k, 'L_Forearm', -.62, .12, .78); aim(k, 'L_Hand', -.95, .05, .25); if (mode == 'count') { aim(k, 'R_UpperArm', -.4, -.88, .42); aim(k, 'R_Forearm', .5, .3, .8); aim(k, 'R_Hand', .9, .1, .3); } }
  if (k.throwT > 0) { k.throwT -= dt; const q = 1 - k.throwT / .42, a = smooth(0, .32, q), b = smooth(.36, .62, q), w = Math.min(1, a * 1.2) * (1 - smooth(.85, 1, q)); bend(k, 'Spine1', (.18 * a - .42 * b), Z1); bend(k, 'Spine1', (-.5 * a + .8 * b) * w, X1); aim(k, 'R_UpperArm', mix(-.8, -.35, b), mix(.45, .1, b), mix(-.45, .9, b), w); aim(k, 'R_Forearm', mix(-.15, -.05, b), mix(.95, -.35, b), mix(-.35, .9, b), w); aim(k, 'R_Hand', mix(-.1, 0, b), mix(.8, -.6, b), mix(-.6, .7, b), w); }
  if (k.hit) { const h = k.hit; h.t += dt; const q = Math.exp(-h.t * 3.2) * Math.cos(h.t * 7.5) * Math.min(1, h.t * 14); for (const [n, a] of [['Spine', .3], ['Spine1', .35], ['Neck', .5], ['Head', .35]]) { bend(k, n, h.f * q * a); bend(k, n, h.b * q * a, Y1); } if (h.t > 1.6) k.hit = null; }
  if (k.lookY) { bend(k, 'Neck', k.lookY * .5, X1); bend(k, 'Head', k.lookY * .5, X1); }
  k.blink -= dt; const shut = mode == 'count' || k.blink < .12 || mode == 'dazed' ? 1 : 0; if (k.blink < 0) k.blink = rr(1.5, 5); k.lid = shut; for (const n in k.lidQ) { k.b[n].position.copy(k.lidQ[n]); if (shut) k.b[n].position.x += /Top/.test(n) ? LID[0] : LID[1]; }
}
const LID = [-.0175, .004];
const HENS = { brown: ['hen', 'chicken_brown'], white: ['hen', 'chicken_white'], rooster: ['rooster', 'rooster_brown'] };
function makeChicken(kind = 'brown') {
  const root = new THREE.Group(), sc = cloneSkinned(GLB[HENS[kind][0]]), k = { root, sc, b: {}, r: {}, t: R() * 9, squash: 0 }; root.add(sc);
  sc.traverse(o => { if (/^chicken_|^rooster_|^Bip01/.test(o.name) && !o.isMesh) { const n = o.name.replace(/^(chicken|rooster)_/, ''); k.b[n] = o; k.r[n] = o.quaternion.clone(); } if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ map: KT[HENS[kind][1]], roughness: .78, bumpMap: KT[HENS[kind][1] + '_n'], bumpScale: 1.2, side: THREE.DoubleSide }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); return k;
}
function poseChicken(c, dt, sp = 0, flap = 0) {
  c.t += dt * (1 + sp * 2.6); c.squash = Math.max(0, c.squash - dt * 3.2); const q = Math.sin(c.squash * Math.PI), set = (n, a, ax = Z1) => { if (c.b[n]) c.b[n].quaternion.copy(c.r[n]).multiply(_q.setFromAxisAngle(ax, a)); }; c.sc.scale.set(1 + q * .14, 1 - q * .12, 1 + q * .1);
  const s = Math.sin(c.t * 6), am = Math.min(.75, sp * .45), f = Math.max(flap, q); if (c.held) { for (const s of ['L', 'R']) { set(s + '_Thigh', .9); set(s + '_Calf', -.7); set(s + '_Foot', -1.1); } } else { set('L_Thigh', s * am); set('R_Thigh', -s * am); set('L_Calf', -Math.max(0, Math.cos(c.t * 6)) * am); set('R_Calf', -Math.max(0, -Math.cos(c.t * 6)) * am); }
  const pk = !sp && !c.held ? Math.max(0, Math.sin(c.t * .55 - 1) - .7) * 3.3 : 0, bob = Math.sin(c.t * (sp ? 12 : 1.7)) * (sp ? .13 : .07); set('Neck', bob - pk * 1.1); set('Neck1', -pk * .7); set('Head', -bob + q * .3); if (!sp) { c.b.Neck1.quaternion.multiply(_q.setFromAxisAngle(X1, Math.sin(c.t * .9) * .45)); }
  for (const [n, z] of [['L_UpperArm', 1], ['R_UpperArm', -1]]) set(n, f * z * (.7 + Math.sin(c.t * 40) * .7), Y1);
}

// ───────────────────────── Sound: real recordings (see Credits), placed in the street around you. Nothing here is synthesised
const Snd = (() => {
  let ac, out, amb, room, buf, idx, loading, on = true, last = {}, at = null, beds = {}, calm = false, timer = 0; try { on = localStorage.getItem('mokoko-sound') != '0'; } catch { }
  const get = () => loading ||= Promise.all([fetch('assets/sounds.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }), fetch('assets/sounds.json').then(r => r.json())]);
  const init = () => { if (ac) { if (ac.state != 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? 1 : 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3; out.connect(cp).connect(ac.destination); amb = ac.createGain(); amb.gain.value = 1; amb.connect(out);
    // the soft slap a sound gets back from house walls: early echoes, then a short tail
    const n = ac.sampleRate * .7 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (const [t, g] of [[.031, .5], [.047, .38], [.074, .3], [.103, .2], [.151, .13]]) d[(t + c * .004) * ac.sampleRate | 0] = g; for (let i = 0; i < n; i++) d[i] += (Math.random() * 2 - 1) * .035 * Math.exp(-i / n * 6.5); } room = ac.createConvolver(); room.normalize = false; room.buffer = ir; const rg = ac.createGain(); rg.gain.value = .55; room.connect(rg).connect(out);
    get().then(([b, j]) => { idx = j; ac.decodeAudioData(b, d => { buf = d; scene_(); }, () => { }); }).catch(() => { loading = null; }); };
  const choose = n => { const l = idx[n]; let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i == last[n]) i = (i + 1) % l.length; last[n] = i; return l[i]; };
  // one take, never twice the same: a random recording, tiny pitch and level changes, further away = quieter, duller, more echo
  function one(n, { g = 1, rate = 1, vary = .06, d = 0, pan = 0, when = 0, to = out, wet = .22 } = {}) { const own = Own.take(n); if (!own && (!buf || !idx?.[n])) return; const [s, l] = own ? [0, own.duration] : choose(n), t = ac.currentTime + when + .004, src = ac.createBufferSource(), gn = ac.createGain(), near = 1 / (1 + Math.pow(d / 6.5, 1.6)); src.buffer = own || buf; src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); const lv = g * near * (.86 + Math.random() * .28); if (lv < .008) return; gn.gain.value = lv; let tail = gn; src.connect(gn); if (d > 5) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(900, 15000 / (1 + d * .16)); gn.connect(f); tail = f; } if (ac.createStereoPanner && pan) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -.85, .85); tail.connect(p); tail = p; } tail.connect(to); if (wet) { const w = ac.createGain(); w.gain.value = wet * (.5 + Math.min(1.4, d / 12)); tail.connect(w).connect(room); } src.start(t, s, l); return src; }
  function bed(n, vol) { if (!buf || !idx['~' + n]) return; let b = beds[n]; if (!b) { const [s, l] = idx['~' + n][0], src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; src.loop = true; src.loopStart = s; src.loopEnd = s + l; g.gain.value = 0; src.connect(g).connect(amb); src.start(0, s + Math.random() * l); b = beds[n] = g; } b.gain.setTargetAtTime(vol, ac.currentTime, 1.6); }
  function scene_() { const nt = skyU.night.value, g = skyU.g.value, k = calm ? .6 : 1; bed('kids', (nt ? .05 : mix(.16, .1, g)) * k); bed('birds', nt ? 0 : mix(.12, .05, g)); bed('birds2', nt ? 0 : mix(.1, .03, g)); bed('crickets', nt ? .16 : smooth(.55, 1, g) * .1); }
  // life elsewhere in the section: a dog, a hooter, a far-off cock, and the loose hens talking to themselves
  setInterval(() => { if (!buf || ac.state != 'running' || !on || paused || document.hidden) return; scene_(); if (--timer > 0) return; timer = 3 + Math.random() * 6; const r = Math.random(), pan = Math.random() * 1.6 - .8, nt = skyU.night.value; if (r < .5 && hens.length) { const h = hens[Math.floor(Math.random() * hens.length)]; at = [h.x, h.z]; if (h.fear <= 0) one(Math.random() < .55 ? 'chat' : 'bok', { g: .5, ...place3(D(h.x - camera.position.x, h.z - camera.position.z)) }); } else if (r < .72) one('dog', { g: 1, d: 17 + Math.random() * 10, pan, wet: .7 }); else if (r < .86 && !nt) one('hoot', { g: .8, d: 20 + Math.random() * 10, pan, wet: .7 }); else if (r > .93) one('crow', { g: .9, d: 22, pan, wet: .8 }); }, 1000);
  const place3 = d => { if (d == null || !at) return { d: d || 0, pan: 0 }; const x = at[0] - camera.position.x, z = at[1] - camera.position.z, l = D(x, z) || 1, e = camera.matrixWorld.elements; return { d, pan: (x * e[0] + z * e[2]) / l * Math.min(1, l / 3) * .8 }; };
  const P = {
    pop: p => { one('bok', { ...p, g: .75, vary: .09 }); one('clink', { ...p, g: .6, when: .3, vary: .12 }); }, cluck: p => one('bagawk', { ...p, g: .65, when: .12 }), squawk: p => one('squawk', { ...p, g: .95 }), throw: p => one('swish', { ...p, g: .75, vary: .12 }),
    splat: p => { one('crack', { ...p, g: 1.35, vary: .1 }); one('shell', { ...p, g: .4, when: .16 + Math.random() * .1, vary: .2 }); }, step: p => one('dirt', { ...p, g: .3, vary: .14, wet: .1 }), tar: p => one('road', { ...p, g: .5, vary: .12, wet: .14 }),
    spot: p => { one('squawk', { ...p, g: .9 }); }, home: p => { for (let i = 0; i < 4; i++) one('clap', { ...p, g: .95, when: i * .17 + Math.random() * .03 }); Own.has('home') || one('laugh', { ...p, g: .45, when: .25, vary: .1 }); }, cheer: p => { one('cheer', { ...p, g: 1.1 }); one('laugh', { ...p, g: .5, when: .3, vary: .1 }); }, lose: p => one('laugh', { g: .6, d: 5, when: .45, vary: .1 }),
    laugh: p => one('laugh', { ...p, g: .5, when: .35, vary: .12 }), eat: p => { one('eat', { g: .6 }); }, go: p => one('crow', { ...p, g: .6, wet: .4 }), thump: p => one('ball', { ...p, g: .55 }), clatter: p => one('plastic', { ...p, g: .6 }), box: p => one('box', { ...p, g: .5 }), bag: p => one('bag', { ...p, g: 1.5 }), tyre: p => one('ball', { ...p, g: .65, rate: .72 }), lamp: p => { for (let i = 0; i < 4; i++) one('lamp', { g: .5, d: 3 + i * 4, pan: i * .4 - .6, when: i * .19 }); },
  };
  return { init, preload: get, mark: (x, z) => { at = [x, z]; }, play: (n, d) => { if (!ac || ac.state != 'running' || !on || !buf) return; P[n]?.(place3(d)); },
    // a recorded line, in the mouth of one kid: each has a slightly different pitch, and shouting carries further than a footstep
    say: (n, d, k, when = 0, wet = .25) => { if (!ac || ac.state != 'running' || !on || !Own.has(n)) return false; const p = place3(d); one(n, { ...p, d: p.d * .55, g: 1, when, wet, vary: .015, rate: k ? [.97, 1.06, 1, 1.09, .94, 1.03][kids.indexOf(k)] || 1 : 1 }); return true; },
    hush: h => { if (out) out.gain.value = h || !on ? 0 : 1; }, toggle: () => { on = !on; if (out) out.gain.value = on ? 1 : 0; try { localStorage.setItem('mokoko-sound', on ? '1' : '0'); } catch { } return on; }, get on() { return on; }, get ready() { return !!buf; }, get ctx() { return ac; }, quiet: q => { calm = q; if (buf) scene_(); } };
})();
