// たくさんの同じキャラ(手下)を、骨のアニメを前もって絵(テクスチャ)に焼き込んで、1回でまとめて描く。
// 読み込んだときに、GLB の骨のアニメを1コマずつ計算して、頂点の位置と向きを絵に書き込む(VAT)。
// 1体ずつは set(i, 行列, アニメ名, 時間, 光り具合) で動かす。右手の行列は hand() で取れるので、武器を後から付けられる。
export function bakeVat(T, gltf, o = {}) {
  const fps = o.fps || 20, height = o.height || 1.2;
  let sm = null; gltf.scene.traverse(c => { if (c.isSkinnedMesh && !sm) sm = c; });
  if (!sm) throw new Error('骨つきの形がない');
  const g = sm.geometry, P = g.attributes.position, Nn = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = P.count;
  const sk = sm.skeleton, hips = sk.bones.find(b => /Hips$/.test(b.name)) || sk.bones[0], handB = sk.bones.find(b => /RightHand$/.test(b.name));
  const mixer = new T.AnimationMixer(gltf.scene), clips = o.clips ? o.clips.map(n => gltf.animations.find(c => c.name == n)).filter(Boolean) : gltf.animations;
  // 1コマ分:骨を動かして、全部の頂点の位置と向きを計算する
  const v = new T.Vector3(), n = new T.Vector3(), tmp = new T.Vector3(), tn = new T.Vector3(), bm = new T.Matrix4(), M = new T.Matrix4(), nm = new T.Matrix3();
  const frame = (clip, t) => {
    mixer.stopAllAction(); const a = mixer.clipAction(clip); a.reset().play(); mixer.setTime(t);
    gltf.scene.updateMatrixWorld(true); sk.update();
    const B = sk.boneMatrices, out = new Float32Array(N * 3), on = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(sm.bindMatrix); n.fromBufferAttribute(Nn, i);
      tmp.set(0, 0, 0); tn.set(0, 0, 0);
      for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (!w) continue; bm.fromArray(B, SI.getComponent(i, k) * 16); tmp.addScaledVector(v.clone().applyMatrix4(bm), w); nm.setFromMatrix4(bm); tn.addScaledVector(n.clone().applyMatrix3(nm), w); }
      tmp.applyMatrix4(sm.bindMatrixInverse).applyMatrix4(sm.matrixWorld); nm.getNormalMatrix(sm.matrixWorld); tn.applyMatrix3(nm).normalize();
      out[i * 3] = tmp.x; out[i * 3 + 1] = tmp.y; out[i * 3 + 2] = tmp.z; on[i * 3] = tn.x; on[i * 3 + 1] = tn.y; on[i * 3 + 2] = tn.z;
    }
    const hp = new T.Vector3().setFromMatrixPosition(hips.matrixWorld), hm = handB ? handB.matrixWorld.clone() : new T.Matrix4();
    return { out, on, hp, hm };
  };
  // 大きさ:最初のアニメの1コマ目の背の高さを height に合わせる
  const f0 = frame(clips[0], 0); let y0 = 1e9, y1 = -1e9; for (let i = 0; i < N; i++) { y0 = Math.min(y0, f0.out[i * 3 + 1]); y1 = Math.max(y1, f0.out[i * 3 + 1]); }
  const sc = height / (y1 - y0);
  const frames = [], info = {}, hands = [];
  for (const c of clips) {
    const cnt = Math.max(2, Math.round(c.duration * fps)), first = frame(c, 0), last = frame(c, c.duration), drift = last.hp.clone().sub(first.hp); drift.y = 0;
    info[c.name] = { f0: frames.length, n: cnt, dur: c.duration, move: drift.length() * sc / c.duration };
    for (let k = 0; k < cnt; k++) {
      const t = k / cnt * c.duration, f = frame(c, t), dx = first.hp.x + drift.x * t / c.duration, dz = first.hp.z + drift.z * t / c.duration;
      for (let i = 0; i < N; i++) { f.out[i * 3] = (f.out[i * 3] - dx) * sc; f.out[i * 3 + 1] = (f.out[i * 3 + 1] - y0) * sc; f.out[i * 3 + 2] = (f.out[i * 3 + 2] - dz) * sc; }
      frames.push(f);
      const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); f.hm.decompose(p, q, s); p.set((p.x - dx) * sc, (p.y - y0) * sc, (p.z - dz) * sc); hands.push({ p, q });
    }
  }
  mixer.stopAllAction();
  // 絵に書き込む(横 W マス。1コマは N 頂点ぶん)
  const W = Math.min(2048, N), F = frames.length, Hh = Math.ceil(F * N / W), toH = T.DataUtils.toHalfFloat;
  const dp = new Uint16Array(W * Hh * 4), dn = new Uint16Array(W * Hh * 4);
  frames.forEach((f, k) => { for (let i = 0; i < N; i++) { const j = (k * N + i) * 4; for (let c = 0; c < 3; c++) { dp[j + c] = toH(f.out[i * 3 + c]); dn[j + c] = toH(f.on[i * 3 + c]); } dp[j + 3] = dn[j + 3] = toH(1); } });
  const mk = d => { const t = new T.DataTexture(d, W, Hh, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; };
  return { tP: mk(dp), tN: mk(dn), N, W, info, hands, sc, raw: { out: frames.map(f => f.out), on: frames.map(f => f.on) }, geo: g, mat: sm.material };
}

// 焼いた結果から、たくさん描く InstancedMesh を作る
export function makeVatMesh(T, V, count, o = {}) {
  const g = new T.BufferGeometry(); g.setIndex(V.geo.index); g.setAttribute('position', V.geo.attributes.position); g.setAttribute('normal', V.geo.attributes.normal); g.setAttribute('uv', V.geo.attributes.uv);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.6, 0), 2);
  const aF = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4); aF.setUsage(T.DynamicDrawUsage); g.setAttribute('aVf', aF);
  const map = o.map || V.mat.map; if (map) map.colorSpace = T.SRGBColorSpace;
  const mat = o.gradientMap ? new T.MeshToonMaterial({ map, gradientMap: o.gradientMap }) : new T.MeshLambertMaterial({ map });
  const U = { tVP: { value: V.tP }, tVN: { value: V.tN } }, defs = `uniform highp sampler2D tVP;uniform highp sampler2D tVN;attribute vec4 aVf;varying float vFl;
vec3 vatT(highp sampler2D t,float f){int id=int(f+.5)*${V.N}+gl_VertexID;return texelFetch(t,ivec2(id%${V.W},id/${V.W}),0).xyz;}\n`;
  const patchV = s => { Object.assign(s.uniforms, U); s.vertexShader = defs + s.vertexShader
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(vatT(tVN,aVf.x),vatT(tVN,aVf.y),aVf.z));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.,0.,0.);\n#endif')
    .replace('#include <begin_vertex>', 'vec3 transformed=mix(vatT(tVP,aVf.x),vatT(tVP,aVf.y),aVf.z);vFl=aVf.w;'); };
  mat.onBeforeCompile = s => { patchV(s); s.fragmentShader = 'varying float vFl;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),vFl);'); };
  const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dm.onBeforeCompile = s => { patchV(s); s.vertexShader = s.vertexShader.replace('vFl=aVf.w;', ''); };
  const m = new T.InstancedMesh(g, mat, count); m.customDepthMaterial = dm; m.frustumCulled = false;
  const Z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < count; i++) m.setMatrixAt(i, Z);
  // i 番目を動かす。loop=false のアニメは最後のコマで止まる
  const fr = (name, t, loop = true) => { const c = V.info[name] || Object.values(V.info)[0]; let u = t / c.dur * c.n; if (loop) u = ((u % c.n) + c.n) % c.n; else u = Math.min(Math.max(u, 0), c.n - 1); const a = Math.floor(u); return [c.f0 + a, c.f0 + (loop ? (a + 1) % c.n : Math.min(a + 1, c.n - 1)), u - a]; };
  m.userData.vat = {
    V, Z,
    set(i, mat4, name, t, flash = 0, loop = true) { const [a, b, k] = fr(name, t, loop); aF.setXYZW(i, a, b, k, flash); m.setMatrixAt(i, mat4); },
    hide(i) { m.setMatrixAt(i, Z); },
    // 右手の行列(キャラの足もと基準)。武器の形を掛けて使う
    hand(name, t, out, loop = true) { const [a, b, k] = fr(name, t, loop), A = V.hands[a], B = V.hands[b]; return out.compose(A.p.clone().lerp(B.p, k), A.q.clone().slerp(B.q, k), new T.Vector3(1, 1, 1)); },
    done() { m.instanceMatrix.needsUpdate = true; aF.needsUpdate = true; },
  };
  return m;
}
