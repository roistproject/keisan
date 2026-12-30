// 城攻めステージのマップ(配置のデータと、3Dの組み立て、当たり判定、2Dの地図)
// 向き:x が東(+)、z が南(+)。味方の本陣は南、城は北。1 = 1m
// ゲーム本編からも import して使えるよう、画面やキャラには触らない

// ---------------- 配置のデータ ----------------
export const BOUNDS = { x0: -104, x1: 100, z0: -128, z1: 128 };
export const START = { x: 0, z: 108 };

// 城壁(壁の中心線)。外郭(二の丸を囲む)と本丸
export const OUTER = { x: 72, zS: 0, zN: -112, th: 3, h: 8 };
export const INNER = { x: 30, zS: -64, zN: -112, th: 2.6, h: 7 };
// 堀:外郭の壁の外側 GAP m 先から W m の幅
export const MOAT = { gap: 2, w: 11, water: -1.25 };

// 拠点。side: enemy(敵) / ally(味方)、kind: saku(木の柵の砦) / kuruwa(石の曲輪) / honjin(本陣) / boss(総大将)
// cond はゲームで使う予定の条件(いまは地図の説明だけ)
export const PLACES = [
  { id: 'honjin', name: '味方本陣', side: 'ally', kind: 'honjin', x: 0, z: 112, r: 13, note: 'ここから出発' },
  { id: 'mori', name: '西の森の砦', side: 'enemy', kind: 'saku', x: -62, z: 66, r: 10 },
  { id: 'seki', name: '中央の関所', side: 'enemy', kind: 'saku', x: 0, z: 60, r: 11, fence: 34 },
  { id: 'kawa', name: '東の川の砦', side: 'enemy', kind: 'saku', x: 60, z: 64, r: 10 },
  { id: 'oka', name: '物見の丘の砦', side: 'enemy', kind: 'saku', x: -40, z: 26, r: 9, hill: 6 },
  { id: 'fune', name: '舟着き場の砦', side: 'enemy', kind: 'saku', x: 88, z: 24, r: 9 },
  { id: 'musha', name: '大手の広場', side: 'enemy', kind: 'kuruwa', x: 0, z: -24, r: 11 },
  { id: 'nishi', name: '西の曲輪', side: 'enemy', kind: 'kuruwa', x: -48, z: -32, r: 10 },
  { id: 'higashi', name: '東の曲輪', side: 'enemy', kind: 'kuruwa', x: 48, z: -32, r: 10 },
  { id: 'hyoro', name: '兵糧庫', side: 'enemy', kind: 'kuruwa', x: -51, z: -90, r: 10 },
  { id: 'yumi', name: '弓の櫓', side: 'enemy', kind: 'kuruwa', x: 51, z: -90, r: 10 },
  { id: 'taisho', name: '敵の総大将', side: 'enemy', kind: 'boss', x: 0, z: -84, r: 12, note: '天守の前で待つ' },
];

// 城門。axis:z は南北に通る門(東西に伸びる壁にある)、x は東西に通る門
export const GATES = [
  { id: 'ote', name: '大手門', x: 0, z: OUTER.zS, axis: 'z', w: 9, cond: '中央の関所・西の森の砦・東の川の砦を落とすと開く' },
  { id: 'nishimon', name: '西門', x: -OUTER.x, z: -56, axis: 'x', w: 7, cond: '物見の丘の砦を落とすと開く' },
  { id: 'higashimon', name: '東門', x: OUTER.x, z: -56, axis: 'x', w: 7, cond: '舟着き場の砦を落とすと跳ね橋が下りる' },
  { id: 'honmaru', name: '本丸門', x: 0, z: INNER.zS, axis: 'z', w: 7, cond: '二の丸の拠点を3つ落とすと開く' },
];

// 道(折れ線)。拠点の中心を通る道は、その向きに柵の入り口ができる
export const ROADS = [
  // 中央:本陣 → 関所 → 大手橋 → 大手門 → 広場 → 本丸門 → 総大将
  [[0, 112], [0, 88], [0, 60], [0, 32], [0, 14], [0, 0], [0, -24], [0, -46], [0, -64], [0, -84]],
  // 西:本陣 → 西の森 → 物見の丘 → 堀の外 → 西の橋 → 西門 → 西の曲輪 → 兵糧庫
  [[0, 90], [-28, 92], [-62, 66], [-50, 44], [-40, 26], [-64, 14], [-94, 4], [-95, -40], [-94, -56], [-72, -56], [-48, -56], [-48, -32]],
  [[-48, -56], [-50, -72], [-51, -90]],
  // 東:本陣 → 東の川 → 舟着き場 → 堀の外 → 東の跳ね橋 → 東門 → 東の曲輪 → 弓の櫓
  [[0, 90], [28, 92], [60, 64], [76, 42], [88, 24], [93, 6], [94, -40], [94, -56], [72, -56], [48, -56], [48, -32]],
  [[48, -56], [50, -72], [51, -90]],
  // 丘と関所をつなぐ脇道
  [[-40, 26], [-18, 30], [0, 32]],
  // 二の丸の中の道
  [[-48, -32], [-30, -32], [-14, -24], [0, -24], [14, -24], [30, -32], [48, -32]],
];

// 堀にかかる橋(歩ける四角)
const FACE = OUTER.x + OUTER.th / 2; // 外郭の壁の外の面
const MO = FACE + MOAT.gap + MOAT.w;  // 堀の外のふち
export const BRIDGES = [
  { name: '大手橋', x0: -4.5, x1: 4.5, z0: OUTER.zS - 1, z1: OUTER.zS + MOAT.gap + MOAT.w + OUTER.th / 2 + 2 },
  { name: '西の橋', x0: -MO - 2, x1: -OUTER.x + 1, z0: -60, z1: -52 },
  { name: '東の跳ね橋', x0: OUTER.x - 1, x1: MO + 2, z0: -60, z1: -52 },
];

// ---------------- 形(高さ・水) ----------------
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz; let t = l ? ((x - a[0]) * dx + (z - a[1]) * dz) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const roadDist = (x, z) => { let d = 1e9; for (const r of ROADS) for (let i = 1; i < r.length; i++) d = Math.min(d, segD(x, z, r[i - 1], r[i])); return d; };
// 外郭の壁の外の面からの距離(内側は負)
const outerD = (x, z) => { const dx = Math.abs(x) - FACE, dz = Math.max(z - (OUTER.zS + OUTER.th / 2), (OUTER.zN - OUTER.th / 2) - z); if (dx <= 0 && dz <= 0) return Math.max(dx, dz); return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)); };
export const riverX = z => 114 + 4 * Math.sin(z * 0.03) + 2 * Math.sin(z * 0.071 + 1);
export const onBridge = (x, z) => BRIDGES.find(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) || null;
export const inMoat = (x, z) => { const d = outerD(x, z); return d > MOAT.gap + .6 && d < MOAT.gap + MOAT.w - .6; };
export const inRiver = (x, z) => Math.abs(x - riverX(z)) < 4.4;
export const isWater = (x, z) => (inMoat(x, z) || inRiver(x, z)) && !onBridge(x, z);
export const inCastle = (x, z) => outerD(x, z) < 0;

const hills = PLACES.filter(p => p.hill);
// 地面の高さ(橋の上は橋の板の高さ)
export function H(x, z) {
  const d = outerD(x, z);
  if (d < MOAT.gap) return 0; // 城の中と、堀のふちの道は平ら
  if (d < MOAT.gap + MOAT.w) { // 堀:まん中が深い
    const u = (d - MOAT.gap) / MOAT.w;
    return -3.2 * Math.min(1, Math.sin(u * Math.PI) * 1.6);
  }
  // 外の野:ゆるい起伏。道と拠点のまわりは平らに
  let k = sm(MOAT.gap + MOAT.w, MOAT.gap + MOAT.w + 10, d);
  k *= .25 + .75 * sm(2.5, 7, roadDist(x, z));
  for (const p of PLACES) if (!p.hill && !inCastle(p.x, p.z)) k *= sm(p.r + 1, p.r + 7, Math.hypot(x - p.x, z - p.z));
  const n = .55 * Math.sin(x * .09) + .5 * Math.cos(z * .08 + 1) + .4 * Math.sin((x + z) * .045) + .35 * Math.sin(x * .23 + z * .19);
  let h = k * (n + 1.4) * .7;
  // 丘(上は平ら)
  for (const p of hills) h += p.hill * sm(p.r + 10, p.r + 1, Math.hypot(x - p.x, z - p.z));
  // 関所の左右の小山(関所を通るしかない峠にする)
  for (const s of [-1, 1]) h += 4.5 * sm(13, 4, Math.hypot(x - s * 36, z - 58));
  // 川:浅い谷
  const rd = Math.abs(x - riverX(z));
  if (rd < 9) h = h * sm(5, 9, rd) - 2.6 * sm(7, 3, rd);
  // まわりの山
  const e = Math.max(0, BOUNDS.x0 - 2 - x) + Math.max(0, x - (riverX(z) + 12)) + Math.max(0, z - BOUNDS.z1 - 2) + Math.max(0, BOUNDS.z0 - 4 - z);
  return h + Math.min(e, 25) ** 2 * .1;
}
export const groundY = (x, z) => onBridge(x, z) ? .35 : H(x, z);

// ---------------- 当たり判定 ----------------
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const BOXES = [], CIRCS = [], RINGS = [];
const boxPush = (o, r, b) => {
  const cx = cl(o.x, b[0], b[1]), cz = cl(o.z, b[2], b[3]), dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
  if (d >= r) return;
  if (d > 1e-4) { o.x = cx + dx / d * r; o.z = cz + dz / d * r; return; }
  const l = [o.x - b[0], b[1] - o.x, o.z - b[2], b[3] - o.z], i = l.indexOf(Math.min(...l));
  if (i == 0) o.x = b[0] - r; else if (i == 1) o.x = b[1] + r; else if (i == 2) o.z = b[2] - r; else o.z = b[3] + r;
};
// o を (nx,nz) へ動かす。壁・柵・水に入らないように止める
// 近くの当たり判定だけ調べるための升目(12m四方)
let GRID = null; const GS = 12;
function grid() {
  const n = BOXES.length + CIRCS.length + RINGS.length;
  if (GRID && GRID.n == n) return GRID;
  const m = new Map(), put = (x0, x1, z0, z1, k, it) => { for (let gx = Math.floor((x0 - 2) / GS); gx <= Math.floor((x1 + 2) / GS); gx++) for (let gz = Math.floor((z0 - 2) / GS); gz <= Math.floor((z1 + 2) / GS); gz++) { const key = gx + ',' + gz; if (!m.has(key)) m.set(key, { b: [], c: [], r: [] }); m.get(key)[k].push(it); } };
  for (const b of BOXES) put(b[0], b[1], b[2], b[3], 'b', b);
  for (const c of CIRCS) put(c[0] - c[2], c[0] + c[2], c[1] - c[2], c[1] + c[2], 'c', c);
  for (const g of RINGS) put(g.x - g.r - 1, g.x + g.r + 1, g.z - g.r - 1, g.z + g.r + 1, 'r', g);
  return GRID = { m, n };
}
const EMPTY = { b: [], c: [], r: [] };
export function collide(o, nx, nz, r = .4) {
  const p = { x: nx, z: nz }, cell = grid().m.get(Math.floor(nx / GS) + ',' + Math.floor(nz / GS)) || EMPTY;
  for (let it = 0; it < 2; it++) {
    for (const b of cell.b) boxPush(p, r, b);
    for (const c of cell.c) { const dx = p.x - c[0], dz = p.z - c[1], d = Math.hypot(dx, dz), m = c[2] + r; if (d < m && d > 1e-4) { p.x = c[0] + dx / d * m; p.z = c[1] + dz / d * m; } }
    for (const g of cell.r) {
      const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz);
      if (d > 0 && Math.abs(d - g.r) < .3 + r) {
        const a = Math.atan2(dx, dz);
        if (!g.open.some(q => Math.abs(wrap(a - q)) < g.gap)) { const t = d < g.r ? g.r - .3 - r : g.r + .3 + r; p.x = g.x + dx / d * t; p.z = g.z + dz / d * t; }
      }
    }
  }
  p.x = cl(p.x, BOUNDS.x0, BOUNDS.x1); p.z = cl(p.z, BOUNDS.z0, BOUNDS.z1);
  // 水には入らない(東西・南北に分けて、すべるように)
  if (isWater(p.x, p.z)) {
    if (!isWater(p.x, o.z)) p.z = o.z; else if (!isWater(o.x, p.z)) p.x = o.x; else { p.x = o.x; p.z = o.z; }
  }
  o.x = p.x; o.z = p.z;
  return o;
}
export const colliders = { BOXES, CIRCS, RINGS };

// 拠点の入り口の向き(道がどちらから入ってくるか)
function openings(p) {
  const out = [];
  for (const r of ROADS) for (let i = 0; i < r.length; i++) {
    if (Math.hypot(r[i][0] - p.x, r[i][1] - p.z) > .5) continue;
    for (const j of [i - 1, i + 1]) if (r[j]) out.push(Math.atan2(r[j][0] - p.x, r[j][1] - p.z));
  }
  return out;
}

// ---------------- 模様(Geminiで描いた絵、tex/ に 512px で置いてある) ----------------
// 石垣=城壁と石垣、瓦=屋根、白壁=天守と門の壁、木の板=門と柵、石畳=城の中の地面、木の皮=木の幹、草地=野、土=道、水=堀と川
export const TEX_NAMES = ['ishigaki', 'kawara', 'shikkui', 'ita', 'ishidatami', 'kawa', 'kusa', 'tsuchi', 'mizu', 'kaya', 'itabuki', 'iwa', 'gake', 'suna', 'hari', 'nuno'];
// 繰り返さない1枚もの(窓)と、横にだけつながるもの(幕・空)
export const TEX_ONE = { mado: 0, maku: 1, sora: 1 };
// 背景を抜いた絵(葉・旗・草むら)。[名前, 横/縦]
export const SPR_NAMES = { ha1: 256 / 246, ha2: 256 / 247, matsu: 256 / 211, hata_r: 256 / 172, hata_b: 256 / 171, nobori_r: 105 / 256, nobori_b: 106 / 256, kusamura: 256 / 188, hana: 256 / 182 };
export function loadTextures(T) {
  const ld = new T.TextureLoader();
  const one = (k, url, rep) => new Promise(res => ld.load(new URL(url, import.meta.url).href,
    t => { if (k == 'sora') { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } if (rep) t.wrapS = T.RepeatWrapping; if (rep === true) t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; res([k, t]); }, undefined, () => res([k, null])));
  return Promise.all([...TEX_NAMES.map(k => one(k, `./tex/${k}.jpg?v=1`, true)), ...Object.entries(TEX_ONE).map(([k, x]) => one(k, `./tex/${k}.jpg?v=1`, x ? 'x' : false)), ...Object.keys(SPR_NAMES).map(k => one(k, `./tex/${k}.webp?v=1`, false))]).then(a => Object.fromEntries(a));
}
// 絵を板に貼って、いつもカメラの方を向かせる材質。cyl なら縦はまっすぐのまま(旗・松)。
// 光は上から当たる向きにして、地面と同じ明るさになるようにする
function bbMat(T, tex, time, o = {}) {
  const m = new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: 2, color: o.tint || '#ffffff' });
  m.onBeforeCompile = s => {
    s.uniforms.uT = time;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <project_vertex>', `
vec4 bbC=vec4(0.,0.,0.,1.);float bbS=1.;
#ifdef USE_INSTANCING
bbC=instanceMatrix*bbC;bbS=length(instanceMatrix[0].xyz);
#endif
bbC=modelMatrix*bbC;bbS*=length(modelMatrix[0].xyz);
vec2 off=transformed.xy*bbS;
${o.wave ? `off.y+=sin(uT*4.-uv.x*7.+bbC.x)*${o.wave.toFixed(3)}*max(uv.x-${(o.pole || 0).toFixed(3)},0.)*bbS;` : ''}
${o.sway ? `off.x+=sin(uT*1.4+bbC.x*.3+bbC.z*.2)*${o.sway.toFixed(3)}*uv.y*bbS;` : ''}
vec4 mvPosition;
${o.cyl ? `vec3 bbR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);bbR.y=0.;bbR=normalize(bbR+vec3(1e-5,0.,0.));
mvPosition=viewMatrix*vec4(bbC.xyz+bbR*off.x+vec3(0.,off.y,0.),1.);` : `mvPosition=viewMatrix*bbC;mvPosition.xy+=off;`}
gl_Position=projectionMatrix*mvPosition;`);
  };
  return m;
}
// 十字に組んだ板に貼る材質(草むら・花の茂み)。上の方を風でゆらす
function crossMat(T, tex, time) {
  const m = new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: 2 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = time;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>', 'vec3 transformed=position;vec4 iw=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uT*2.+iw.x*.6+iw.z*.4)*.08*position.y;');
  };
  return m;
}
// 位置から模様を貼る材質(箱をまとめても伸びない。上・横・前の3方向から投影)
function triMat(T, tex, tint, scale) {
  const m = new T.MeshLambertMaterial({ color: tint });
  m.onBeforeCompile = s => {
    s.uniforms.tTp = { value: tex }; s.uniforms.uTpS = { value: 1 / scale };
    s.vertexShader = 'varying vec3 vTpW;varying vec3 vTpN;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 tpw=vec4(transformed,1.);vec3 tpn=objectNormal;
#ifdef USE_INSTANCING
tpw=instanceMatrix*tpw;tpn=mat3(instanceMatrix)*tpn;
#endif
vTpW=(modelMatrix*tpw).xyz;vTpN=normalize(mat3(modelMatrix)*tpn);`);
    s.fragmentShader = 'uniform sampler2D tTp;uniform float uTpS;varying vec3 vTpW;varying vec3 vTpN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec3 bw=pow(abs(vTpN),vec3(4.));bw/=bw.x+bw.y+bw.z+1e-4;vec3 P=vTpW*uTpS;
diffuseColor.rgb*=texture2D(tTp,vec2(P.z,-P.y)).rgb*bw.x+texture2D(tTp,P.xz).rgb*bw.y+texture2D(tTp,vec2(P.x,-P.y)).rgb*bw.z;}`);
  };
  return m;
}

// ---------------- 3Dの組み立て ----------------
// opt.tex に loadTextures の結果を渡すと模様が付く(なければ色だけ)
export function buildMap(T, S, opt = {}) {
  const low = !!opt.low;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(91);
  const LM = new Map(), L = c => { if (!LM.has(c)) LM.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true })); return LM.get(c); };
  const D = new T.Object3D();
  const inst = (g, m, n, f, sh) => { const o = new T.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { D.position.set(0, 0, 0); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); f(D, i); D.updateMatrix(); o.setMatrixAt(i, D.matrix); } o.castShadow = !!sh; o.receiveShadow = true; S.add(o); return o; };
  const TX = opt.tex || {}, TPC = new Map(), TP = (k, tint, sc, fb) => { if (!TX[k]) return L(fb); const id = k + tint + sc; if (!TPC.has(id)) TPC.set(id, triMat(T, TX[k], tint, sc)); return TPC.get(id); };
  const STONE = TP('ishigaki', '#ffffff', 3, '#c2baad'), STONE2 = TP('ishigaki', '#d4d0c8', 3, '#a69e92'), STONE3 = TP('ishigaki', '#aea9a1', 2.4, '#8f887e'), WOOD = TP('ita', '#ffffff', 2, '#7a5233'), WOOD2 = TP('ita', '#ffd9b5', 2, '#9b7048'), ROOF = TP('kawara', '#ffffff', 2, '#3f5f96'), ROOF2 = TP('kawara', '#c4cde2', 2, '#344f7e'), WHITE = TP('shikkui', '#ffffff', 4, '#efe9de'), GOLD = L('#e2b64a'), RED = '#c8423a', BLUE = '#3f7fe0';
  const KAYA = TP('kaya', '#ffffff', 2.2, '#8f4a3a'), ITAB = TP('itabuki', '#ffffff', 2, '#8f4a3a'), ITAB2 = TP('itabuki', '#d9c8b8', 2, '#6e4a35'), HARI = TP('hari', '#ffffff', 2, '#7a5233'), IWA = TP('iwa', '#ffffff', 2.4, '#9b968c'), NUNO = TP('nuno', '#ffffff', 2.6, '#e9e3d4'), NUNO2 = TP('nuno', '#dfe6f2', 2.6, '#d8dfe9');
  const statics = [], WATER = [], time = { value: 0 };
  const SP = k => TX[k] || null;
  const add = (o, sh = true) => { o.castShadow = sh; o.receiveShadow = true; S.add(o); statics.push(o); return o; };
  // 四角(solid なら当たり判定も)
  const box = (w, h, d, x, y, z, m, solid = false, ry = 0) => { const o = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); o.position.set(x, y, z); o.rotation.y = ry; if (solid) BOXES.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); return o; };
  const cyl = (r1, r2, h, x, y, z, m, s = 12, solid = false) => { const o = add(new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), m)); o.position.set(x, y, z); if (solid) CIRCS.push([x, z, Math.max(r1, r2)]); return o; };
  const cone = (r, h, x, y, z, m, s = 12, ry = 0, sz = 1) => { const o = add(new T.Mesh(new T.ConeGeometry(r, h, s), m)); o.position.set(x, y, z); o.rotation.y = ry; o.scale.z = sz; return o; };
  const flags = [];
  const flagMat = { enemy: new T.MeshLambertMaterial({ color: RED, side: 2 }), ally: new T.MeshLambertMaterial({ color: BLUE, side: 2 }) };
  // のぼり(絵があるとき)。竿の根もとが (x,y,z)。拠点の旗は setSide('ally') で青に替わる
  const NOB = SP('nobori_r') && SP('nobori_b') ? { enemy: bbMat(T, SP('nobori_r'), time, { cyl: 1, wave: .05, pole: .16 }), ally: bbMat(T, SP('nobori_b'), time, { cyl: 1, wave: .05, pole: .16 }) } : null;
  const nobG = NOB && new T.PlaneGeometry(4.6 * SPR_NAMES.nobori_r, 4.6).translate(4.6 * SPR_NAMES.nobori_r * (.5 - .157), 2.3, 0);
  const flag = (x, y, z, side, s = 1) => {
    if (NOB) { const f = new T.Mesh(nobG, NOB[side]); f.position.set(x, y - .1, z); f.scale.setScalar(s); f.userData.bb = 1; f.userData.setSide = sd => { f.material = NOB[sd]; }; S.add(f); flags.push(f); return f; }
    cyl(.07 * s, .07 * s, 3.4 * s, x, y + 1.7 * s, z, L('#5a4a3a'), 6); const g = new T.PlaneGeometry(1.6 * s, 1 * s, 4, 1).translate(.8 * s, 0, 0); const f = new T.Mesh(g, flagMat[side]); f.position.set(x + .05, y + 2.9 * s, z); f.userData.ph = x * .3 + z * .2; f.userData.setSide = sd => { f.material.color.set(sd == 'ally' ? '#3f86f0' : RED); }; S.add(f); flags.push(f); return f; };
  // 横長の旗(門・本陣)。向き ry の正面に絵が見える
  const banner = (x, y, z, ry, k, w) => { if (!SP(k)) return; const m = new T.MeshLambertMaterial({ map: SP(k), alphaTest: .5 }); const b = new T.Mesh(new T.PlaneGeometry(w, w / SPR_NAMES[k]), m); b.position.set(x, y, z); b.rotation.y = ry; b.receiveShadow = true; S.add(b); return b; };

  // --- 地面 ---
  {
    const W = BOUNDS.x1 - BOUNDS.x0 + 80, Dd = BOUNDS.z1 - BOUNDS.z0 + 80, cx = (BOUNDS.x0 + BOUNDS.x1) / 2, cz = (BOUNDS.z0 + BOUNDS.z1) / 2;
    const sx = low ? 130 : 180, sz = low ? 150 : 210;
    const g = new T.PlaneGeometry(W, Dd, sx, sz).rotateX(-Math.PI / 2).translate(cx, 0, cz), p = g.attributes.position, c = [], sp = [], tex = TX.kusa && TX.tsuchi && TX.ishidatami, tint = new T.Color();
    const ga = new T.Color('#6fbf4f'), gb = new T.Color('#a6d65e'), dirt = new T.Color('#cdb98a'), dirt2 = new T.Color('#bca777'), st = new T.Color('#c4bcae'), st2 = new T.Color('#aea698'), bank = new T.Color('#7d6a4c'), mud = new T.Color('#5c5a44'), rock = new T.Color('#8d9a84'), k = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = H(x, z); p.setY(i, y);
      k.lerpColors(ga, gb, .5 + .5 * Math.sin(x * .19 + Math.cos(z * .15) * 2));
      const od = outerD(x, z);
      if (od < MOAT.gap) {
        // 城の中:石だたみ。本丸はひとまわり明るく
        k.copy(((Math.floor(x / 2.5) + Math.floor(z / 2.5)) & 1) ? st : st2);
        if (Math.abs(x) < INNER.x && z < INNER.zS) k.offsetHSL(0, 0, .03);
        const rd = roadDist(x, z); if (rd < 3.2) k.lerp(dirt2, .35);
      } else {
        const rd = roadDist(x, z); if (rd < 3.4) k.lerp(dirt, Math.min(1, (3.4 - rd) * .8));
        for (const q of PLACES) { if (inCastle(q.x, q.z)) continue; const d = Math.hypot(x - q.x, z - q.z); if (d < q.r - .5) k.lerp(dirt2, Math.min(.85, (q.r - .5 - d) * .4)); }
        if (y < -.4) k.lerp(y < -1.6 ? mud : bank, Math.min(1, (-.4 - y) * .9));
        if (y > 6) k.lerp(rock, Math.min(.8, (y - 6) * .08));
      }
      if (tex) {
        // 模様を使うとき:色は明るさの調整だけにして、草・土・石畳の混ぜ具合を決める
        let dw = 0, cw = 0, rw = 0, sw = 0; tint.setRGB(1, 1, 1);
        if (od < MOAT.gap) { cw = 1; if (Math.abs(x) < INNER.x && z < INNER.zS) tint.setRGB(1.06, 1.06, 1.04); const rd = roadDist(x, z); if (rd < 3.2) tint.multiplyScalar(.92); }
        else {
          const v = .93 + .1 * Math.sin(x * .19 + Math.cos(z * .15) * 2); tint.setRGB(v, v, v);
          const rd = roadDist(x, z); if (rd < 3.4) dw = Math.min(1, (3.4 - rd) * .8);
          for (const q of PLACES) { if (inCastle(q.x, q.z)) continue; const d = Math.hypot(x - q.x, z - q.z); if (d < q.r - .5) dw = Math.max(dw, Math.min(.85, (q.r - .5 - d) * .4)); }
          const nearRiver = Math.abs(x - riverX(z)) < 10, fune = PLACES.find(q => q.id == 'fune'), fd = fune ? Math.hypot(x - fune.x, z - fune.z) - fune.r : 99;
          if (y < -.4) { const u = Math.min(1, (-.4 - y) * .9);
            if (TX.gake && TX.suna) { if (nearRiver) sw = Math.max(sw, u); else rw = Math.max(rw, u); tint.lerp(y < -1.6 ? new T.Color(.62, .6, .55) : new T.Color(.9, .88, .84), u); }
            else { dw = Math.max(dw, u); tint.lerp(y < -1.6 ? new T.Color(.45, .42, .36) : new T.Color(.7, .62, .5), u); } }
          if (TX.suna && nearRiver) sw = Math.max(sw, Math.min(1, (10 - Math.abs(x - riverX(z))) * .35));
          if (TX.suna && fd < 3) sw = Math.max(sw, Math.min(.8, (3 - fd) * .3));
          if (y > 6) { const u = Math.min(.8, (y - 6) * .08); if (TX.gake) rw = Math.max(rw, u); else dw = Math.max(dw, u); tint.lerp(new T.Color(.75, .78, .76), u * (TX.gake ? .3 : 1)); }
        }
        c.push(tint.r, tint.g, tint.b); sp.push(dw, cw, rw, sw);
      } else c.push(k.r, k.g, k.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const gm = new T.MeshLambertMaterial({ vertexColors: true });
    if (tex) {
      g.setAttribute('aSp', new T.Float32BufferAttribute(sp, 4));
      gm.onBeforeCompile = s => {
        Object.assign(s.uniforms, { tG: { value: TX.kusa }, tD: { value: TX.tsuchi }, tC: { value: TX.ishidatami }, tK: { value: TX.gake || TX.tsuchi }, tS: { value: TX.suna || TX.tsuchi } });
        s.vertexShader = 'attribute vec4 aSp;varying vec4 vSp;varying vec2 vGP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSp=aSp;vGP=(modelMatrix*vec4(transformed,1.)).xz;');
        s.fragmentShader = 'uniform sampler2D tG;uniform sampler2D tD;uniform sampler2D tC;uniform sampler2D tK;uniform sampler2D tS;varying vec4 vSp;varying vec2 vGP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec3 gr=texture2D(tG,vGP/7.).rgb,dr=texture2D(tD,vGP/6.).rgb,cb=texture2D(tC,vGP/3.).rgb;
float n=texture2D(tD,vGP/23.).r;float dw=smoothstep(.0,1.,vSp.x+(n-.45)*.5*vSp.x*(1.-vSp.x)*4.);
vec3 gk=texture2D(tK,vGP/4.).rgb,sd=texture2D(tS,vGP/4.).rgb;
diffuseColor.rgb*=mix(mix(mix(mix(gr,dr,clamp(dw,0.,1.)),cb,vSp.y),gk,vSp.z),sd,vSp.w);}`);
      };
    }
    const m = new T.Mesh(g, gm); m.receiveShadow = true; S.add(m);
    // 水(堀と川):地図全体に1枚。地面より低いところだけ見える
    let wmat;
    if (TX.mizu) { const wt = TX.mizu.clone(); wt.needsUpdate = true; wt.repeat.set(W / 10, Dd / 10); wmat = new T.MeshLambertMaterial({ map: wt, transparent: true, opacity: .92 }); WATER.push(wt); }
    else wmat = new T.MeshLambertMaterial({ color: '#4f8fc4', transparent: true, opacity: .86 });
    const wm = new T.Mesh(new T.PlaneGeometry(W, Dd).rotateX(-Math.PI / 2).translate(cx, MOAT.water, cz), wmat);
    S.add(wm);
  }

  const MADO = TX.mado && new T.MeshLambertMaterial({ map: TX.mado });
  // --- 外郭の城壁:壁・胸壁・櫓・門 ---
  const O = OUTER, I = INNER, fy = -3.5; // 壁の根元は堀の底まで
  const wallZ = (x0, x1, z, th, h, gap, m) => { // 東西に伸びる壁(gap の中は門)
    const segs = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
    for (const [a, b] of segs) if (b - a > .1) box(b - a, h - fy, th, (a + b) / 2, (h + fy) / 2, z, m, true);
  };
  const wallX = (z0, z1, x, th, h, gap, m) => {
    const segs = gap ? [[z0, gap[0]], [gap[1], z1]] : [[z0, z1]];
    for (const [a, b] of segs) if (b - a > .1) box(th, h - fy, b - a, x, (h + fy) / 2, (a + b) / 2, m, true);
  };
  const gw = Object.fromEntries(GATES.map(g => [g.id, g]));
  const gapOf = (g, along) => [along - g.w / 2 - 2.2, along + g.w / 2 + 2.2];
  wallZ(-O.x, O.x, O.zS, O.th, O.h, gapOf(gw.ote, gw.ote.x), STONE);
  wallZ(-O.x, O.x, O.zN, O.th, O.h, null, STONE);
  wallX(O.zN, O.zS, -O.x, O.th, O.h, gapOf(gw.nishimon, gw.nishimon.z), STONE);
  wallX(O.zN, O.zS, O.x, O.th, O.h, gapOf(gw.higashimon, gw.higashimon.z), STONE);
  // 本丸の壁(北は外郭の壁を使う)
  wallZ(-I.x, I.x, I.zS, I.th, I.h, gapOf(gw.honmaru, 0), STONE2);
  wallX(I.zN, I.zS, -I.x, I.th, I.h, null, STONE2);
  wallX(I.zN, I.zS, I.x, I.th, I.h, null, STONE2);
  // 胸壁(壁の上のギザギザ)
  {
    const pts = [];
    const runZ = (x0, x1, z, h, gap) => { for (let x = x0 + 1; x <= x1 - 1; x += 1.8) if (!gap || x < gap[0] || x > gap[1]) pts.push([x, z, h, 0]); };
    const runX = (z0, z1, x, h, gap) => { for (let z = z0 + 1; z <= z1 - 1; z += 1.8) if (!gap || z < gap[0] || z > gap[1]) pts.push([x, z, h, Math.PI / 2]); };
    runZ(-O.x, O.x, O.zS + 1, O.h, gapOf(gw.ote, 0)); runZ(-O.x, O.x, O.zN - 1, O.h); runX(O.zN, O.zS, -O.x - 1, O.h, gapOf(gw.nishimon, -56)); runX(O.zN, O.zS, O.x + 1, O.h, gapOf(gw.higashimon, -56));
    runZ(-I.x, I.x, I.zS + .9, I.h, gapOf(gw.honmaru, 0)); runX(I.zN, I.zS, -I.x - .9, I.h); runX(I.zN, I.zS, I.x + .9, I.h);
    inst(new T.BoxGeometry(1, 1, .8), STONE3, pts.length, (d, i) => { const [x, z, h, ry] = pts[i]; d.position.set(x, h + .5, z); d.rotation.y = ry; }, 1);
  }
  // 丸い櫓(青いとんがり屋根)
  const tower = (x, z, r, h, solid = true) => { cyl(r, r * 1.08, h - fy, x, (h + fy) / 2, z, STONE, 14, solid); cyl(r * 1.12, r * 1.12, 1, x, h + .5, z, STONE3, 14); cone(r * 1.25, r * 1.4, x, h + 1 + r * .7, z, ROOF, 14); };
  for (const [x, z] of [[-O.x, O.zS], [O.x, O.zS], [-O.x, O.zN], [O.x, O.zN]]) tower(x, z, 4, O.h + 4);
  for (const [x, z] of [[-36, O.zS], [36, O.zS], [-O.x, -28], [O.x, -28], [-O.x, -86], [O.x, -86], [-36, O.zN], [36, O.zN]]) tower(x, z, 2.8, O.h + 2.5);
  for (const [x, z] of [[-I.x, I.zS], [I.x, I.zS]]) tower(x, z, 3.2, I.h + 3);
  // 門:両側の四角い塔、上の渡り、開いた扉
  const doors = {};
  const gate = (g, big) => {
    const along = g.axis == 'z' ? g.x : g.z, s1 = g.w / 2 + 1.6, th = big ? 4.6 : 3.8, h = big ? O.h + 3.5 : O.h + 2;
    for (const s of [-1, 1]) {
      const [x, z] = g.axis == 'z' ? [g.x + s * s1, g.z] : [g.x, g.z + s * s1];
      box(th, h - fy, th, x, (h + fy) / 2, z, STONE, true);
      cone(th * .82, 3, x, h + 1.5, z, ROOF2, 4, Math.PI / 4);
    }
    // 渡り(門の上の屋根つき通路)
    const span = g.w + 3.2;
    if (g.axis == 'z') { box(span, 2.4, th * .8, g.x, O.h + .4, g.z, HARI); box(span + 1, 1.2, th, g.x, O.h + 2.2, g.z, ROOF2); }
    else { box(th * .8, 2.4, span, g.x, O.h + .4, g.z, HARI); box(th, 1.2, span + 1, g.x, O.h + 2.2, g.z, ROOF2); }
    // 扉(左右2枚。いまは開いている)
    const ds = [];
    for (const s of [-1, 1]) {
      // 扉のつけ根は、塔の内側の角(開くと城の中側へ倒れる)
      const pv = new T.Group(), dw = s1 - th / 2, dh = Math.min(6, O.h - 1.6), inw = th / 2 - .25;
      if (g.axis == 'z') pv.position.set(g.x + s * dw, 0, g.z - inw); else pv.position.set(g.x + (g.x < 0 ? inw : -inw), 0, g.z + s * dw);
      const dm = new T.Mesh(new T.BoxGeometry(g.axis == 'z' ? dw : .45, dh, g.axis == 'z' ? .45 : dw), WOOD); dm.castShadow = true;
      if (g.axis == 'z') dm.position.set(-s * dw / 2, dh / 2, 0); else dm.position.set(0, dh / 2, -s * dw / 2);
      pv.add(dm);
      for (const y of [1.3, dh - 1.3]) { const b = new T.Mesh(new T.BoxGeometry(g.axis == 'z' ? dw - .1 : .55, .24, g.axis == 'z' ? .55 : dw - .1), L('#4b4b52')); b.position.copy(dm.position); b.position.y = y; pv.add(b); }
      const open = 1.45 * s * (g.axis == 'z' ? -1 : g.x < 0 ? -1 : 1);
      pv.rotation.y = open; pv.userData.open = open; S.add(pv); ds.push(pv);
    }
    doors[g.id] = ds;
    // 渡りの外側に竜の紋の旗
    { const out = g.axis == 'z' ? 1 : g.x < 0 ? -1 : 1, f = th * .4 + .07, bw = big ? 4.2 : 3.4;
      if (g.axis == 'z') banner(g.x, O.h + .3, g.z + out * f, 0, 'hata_r', bw); else banner(g.x + out * f, O.h + .3, g.z, out * Math.PI / 2, 'hata_r', bw); }
    flag(g.axis == 'z' ? g.x - s1 : g.x, h + 3, g.axis == 'z' ? g.z : g.z - s1, 'enemy', 1.1);
  };
  for (const g of GATES) gate(g, g.id == 'ote');
  // 橋
  for (const b of BRIDGES) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, alongZ = d > w;
    box(w, .4, d, cx, .15, cz, b.name.includes('跳ね') ? WOOD2 : WOOD);
    const n = Math.max(2, Math.round((alongZ ? d : w) / 3));
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
      const t = i / n, x = alongZ ? cx + s * (w / 2 - .15) : b.x0 + w * t, z = alongZ ? b.z0 + d * t : cz + s * (d / 2 - .15);
      cyl(.12, .12, 1.1, x, .9, z, WOOD, 6);
      cyl(.22, .22, 4, x, -1.6, z, WOOD, 6);
    }
    // 手すり(橋の外へは落ちない)
    for (const s of [-1, 1]) {
      if (alongZ) { box(.15, .12, d, cx + s * (w / 2 - .15), 1.35, cz, WOOD2); }
      else { box(w, .12, .15, cx, 1.35, cz + s * (d / 2 - .15), WOOD2); }
    }
  }
  // 跳ね橋の鎖
  { const g = gw.higashimon; for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.06, .06, 10, 4), L('#3a3a40')); c.position.set(g.x + 4, O.h - 1, g.z + s * 3.6); c.rotation.z = 1.0; S.add(c); } }

  // --- 天守(本丸の奥) ---
  {
    const x = 0, z = -100;
    box(26, 5, 16, x, 2.5, z, STONE2, true);                 // 石垣の台
    box(20, 6, 12, x, 8, z, WHITE); cone(15.5, 4.5, x, 13.2, z, ROOF, 4, Math.PI / 4, .62);
    box(14, 5, 9, x, 17, z, WHITE); cone(11, 4, x, 21.4, z, ROOF, 4, Math.PI / 4, .66);
    box(8, 4, 6, x, 25, z, WHITE); cone(6.6, 4.5, x, 29.2, z, ROOF, 4, Math.PI / 4, .8);
    cyl(.15, .15, 3, x, 32.6, z, GOLD, 6); { const b = add(new T.Mesh(new T.SphereGeometry(.55, 12, 8), GOLD)); b.position.set(x, 34.2, z); }
    for (const lv of [[8.6, 10], [17.6, 7], [25.4, 3.6]]) for (let i = 0; i < 3; i++) { const w = TX.mado ? new T.Mesh(new T.PlaneGeometry(1.5, 1.6), MADO) : add(new T.Mesh(new T.PlaneGeometry(1.2, 1.6), L('#3a3040')), false); if (TX.mado) S.add(w); w.position.set(x + (i - 1) * lv[1] / 1.6, lv[0], z + (lv[0] < 10 ? 6.02 : lv[0] < 20 ? 4.52 : 3.02)); }
    // 天守へ上がる石段(見た目だけ)
    for (let i = 0; i < 5; i++) box(8, 1, 1.2, x, i + .5, z + 8.6 + (4 - i) * 1.2, STONE3);
    BOXES.push([x - 4, x + 4, z + 8, z + 14.4]);
    for (const s of [-1, 1]) flag(x + s * 9, 5, z + 7, 'enemy', 1.4);
  }

  // --- 拠点 ---
  const markers = [];
  const posts = [];
  for (const p of PLACES) {
    const y = H(p.x, p.z), op = openings(p);
    p.y = y;
    if (p.kind == 'saku' || p.kind == 'honjin') {
      // 木の柵(本陣は青い幕)をぐるりと。道の向きは入り口
      const gap = p.kind == 'honjin' ? .42 : .38, R = p.r;
      RINGS.push({ x: p.x, z: p.z, r: R, open: op, gap });
      const n = Math.round(R * 2 * Math.PI / 1.05);
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832; if (op.some(q => Math.abs(wrap(a - q)) < gap)) continue; posts.push([p.x + Math.sin(a) * R, p.z + Math.cos(a) * R, a, p.kind == 'honjin']); }
      if (p.fence) {
        // 関所:左右に長い柵(峠をふさぐ)
        for (const s of [-1, 1]) {
          const x0 = p.x + s * (R + .3), x1 = p.x + s * p.fence;
          for (let x = x0; s > 0 ? x < x1 : x > x1; x += s * 1.05) posts.push([x, p.z, Math.PI / 2, false]);
          BOXES.push([Math.min(x0, x1), Math.max(x0, x1), p.z - .35, p.z + .35]);
        }
      }
    }
    if (p.kind == 'saku') {
      // 見張り台
      const tx = p.x + p.r * .45, tz = p.z - p.r * .45;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(.15, .15, 4.6, tx + a * .9, y + 2.3, tz + b * .9, HARI, 6);
      box(2.4, .25, 2.4, tx, y + 4.6, tz, HARI); cone(1.9, 1.4, tx, y + 6, tz, ITAB, 4, Math.PI / 4);
      CIRCS.push([tx, tz, 1.4]);
      if (p.id == 'fune') { // 川へ出る桟橋と小舟
        const px0 = p.x + p.r + .5, px1 = riverX(p.z) - 1.5; box(px1 - px0, .3, 3, (px0 + px1) / 2, .25, p.z, WOOD2);
        for (let x = px0; x < px1; x += 3) for (const s of [-1, 1]) cyl(.14, .14, 4, x, -1.4, p.z + s * 1.4, HARI, 6);
        for (const dz of [-5, 5]) { const b = box(5, .8, 1.8, px1 - 2, MOAT.water + .2, p.z + dz, WOOD); b.rotation.y = .1 * dz; }
      }
      // 小屋
      const hx = p.x - p.r * .5, hz = p.z - p.r * .35;
      box(3.4, 2.4, 2.6, hx, y + 1.2, hz, WOOD2, true); cone(2.7, 1.5, hx, y + 3.1, hz, KAYA, 4, Math.PI / 4, .8);
    }
    if (p.kind == 'kuruwa') {
      // 石の低い壁で囲った四角い曲輪。道の向きの辺に入り口
      const R = p.r, hh = 2.2, sides = { s: op.some(a => Math.abs(wrap(a)) < .79), n: op.some(a => Math.abs(wrap(a - Math.PI)) < .79), e: op.some(a => Math.abs(wrap(a - Math.PI / 2)) < .79), w: op.some(a => Math.abs(wrap(a + Math.PI / 2)) < .79) }, gp = 3.2;
      const side = (horiz, c, hasGap) => {
        const segs = hasGap ? [[-R, -gp], [gp, R]] : [[-R, R]];
        for (const [a, b] of segs) { const L2 = b - a, m = (a + b) / 2; if (horiz) box(L2, hh, 1.2, p.x + m, hh / 2, p.z + c, STONE2, true); else box(1.2, hh, L2, p.x + c, hh / 2, p.z + m, STONE2, true); }
      };
      side(true, R, sides.s); side(true, -R, sides.n); side(false, R, sides.e); side(false, -R, sides.w);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(2, hh + 1.2, 2, p.x + a * R, (hh + 1.2) / 2, p.z + b * R, STONE3, true); }
      if (p.id == 'hyoro') { for (const [dx, dz] of [[-4, -5], [4, -5], [-4, 4.5]]) { box(6, 3, 3.6, p.x + dx, 1.5, p.z + dz, WOOD2, true); cone(4.4, 1.8, p.x + dx, 3.9, p.z + dz, ITAB2, 4, Math.PI / 4, .6); } }
      else if (p.id == 'yumi') { const tx = p.x, tz = p.z - 3; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(.22, .22, 10, tx + a * 1.4, 5, tz + b * 1.4, HARI, 6); box(3.8, .3, 3.8, tx, 10, tz, HARI); box(3.8, 1, .2, tx, 10.6, tz + 1.8, WOOD2); box(3.8, 1, .2, tx, 10.6, tz - 1.8, WOOD2); cone(3.2, 2, tx, 12.2, tz, ROOF2, 4, Math.PI / 4); CIRCS.push([tx, tz, 2.2]); }
      else { box(7, 2.6, 3.6, p.x - R + 5, 1.3, p.z - R + 3, WOOD2, true); cone(5.2, 1.6, p.x - R + 5, 3.4, p.z - R + 3, ROOF2, 4, Math.PI / 4, .55); }
    }
    if (p.kind == 'honjin') {
      // 本陣:テントと味方の旗
      for (const [dx, dz, s] of [[-6, -2, 1.2], [6, -2, 1.2], [-5, 6, 1], [5, 6, 1], [0, 4, 1.5]]) { const t = cone(2.6 * s, 3.2 * s, p.x + dx, y + 1.6 * s, p.z + dz, dx == 0 ? NUNO : NUNO2, 6); CIRCS.push([p.x + dx, p.z + dz, 2.2 * s]); }
      for (const [dx, dz] of [[-9, -9], [9, -9], [-3, -11], [3, -11]]) flag(p.x + dx, y, p.z + dz, 'ally', 1.2);
      if (SP('hata_b')) { const bz = p.z + 9.5; for (const s of [-1, 1]) cyl(.12, .12, 5.4, p.x + s * 2.3, y + 2.7, bz, WOOD, 6, true); banner(p.x, y + 3.6, bz - .05, Math.PI, 'hata_b', 4.4); banner(p.x, y + 3.6, bz + .05, 0, 'hata_b', 4.4); }
      // 攻城のための丸太(破城槌)
      for (const s of [-1, 1]) { const rx = p.x + s * 17, rz = p.z - 10, ry = H(rx, rz); box(2.6, .4, 6, rx, ry + .9, rz, WOOD2, true); for (const a of [-1, 1]) for (const b of [-2, 2]) { const w = cyl(.55, .55, .3, rx + a * 1.4, ry + .55, rz + b, WOOD, 10); w.rotation.z = Math.PI / 2; } const lg = cyl(.5, .5, 7, rx, ry + 1.7, rz, WOOD, 10); lg.rotation.x = Math.PI / 2; cone(.55, 1, rx, ry + 1.7, rz - 4, L('#5a5a62'), 10).rotation.x = -Math.PI / 2; }
    } else if (p.kind != 'boss') {
      p.flag = flag(p.x, y, p.z, p.side, 1.3); if (!NOB) p.flag.material = p.flag.material.clone();
    }
    // 隊長がいる場所の印(赤い輪)。総大将は大きめの紫
    const mk = new T.Mesh(new T.RingGeometry(p.kind == 'boss' ? 3.4 : 1.9, p.kind == 'boss' ? 4 : 2.3, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: p.side == 'ally' ? '#3f86f0' : p.kind == 'boss' ? '#b04ae0' : '#ff4a3a', transparent: true, opacity: .75, depthWrite: false }));
    mk.position.set(p.kind == 'saku' || p.kind == 'kuruwa' ? p.x + 0 : p.x, y + .06, p.kind == 'saku' || p.kind == 'kuruwa' ? p.z + 2.6 : p.z); mk.userData.p = p; S.add(mk); markers.push(mk);
  }
  // 柵の杭(1回でまとめて描く)
  {
    const wood = posts.filter(q => !q[3]), maku = posts.filter(q => q[3]);
    const pg = new T.CylinderGeometry(.2, .2, 2.4, 6).translate(0, 1.2, 0), tg = new T.ConeGeometry(.2, .45, 6).translate(0, 2.62, 0);
    for (const g of [pg, tg]) inst(g, TP('kawa', '#e8d2b8', 1.2, '#8b6644'), wood.length, (d, i) => { const [x, z] = wood[i]; d.position.set(x, H(x, z) - .05, z); d.rotation.y = i; d.scale.set(1, .9 + (i * 7 % 5) * .05, 1); }, 1);
    // 本陣の幕(白地に青)
    if (TX.maku) inst(new T.BoxGeometry(1.12, 2.2, .08).translate(0, 1.4, 0), new T.MeshLambertMaterial({ map: TX.maku }), maku.length, (d, i) => { const [x, z, a] = maku[i]; d.position.set(x, H(x, z), z); d.rotation.y = a + Math.PI / 2; }); else {
    inst(new T.BoxGeometry(1.12, 2.2, .08).translate(0, 1.4, 0), L('#f2f0ea'), maku.length, (d, i) => { const [x, z, a] = maku[i]; d.position.set(x, H(x, z), z); d.rotation.y = a + Math.PI / 2; });
    inst(new T.BoxGeometry(1.14, .5, .1).translate(0, 1.6, 0), L(BLUE), maku.length, (d, i) => { const [x, z, a] = maku[i]; d.position.set(x, H(x, z), z); d.rotation.y = a + Math.PI / 2; }); }
  }

  // --- 自然:木・岩・草・花・遠くの山・雲 ---
  const nearSomething = (x, z, m) => roadDist(x, z) < m || PLACES.some(p => !inCastle(p.x, p.z) && Math.hypot(x - p.x, z - p.z) < p.r + m) || outerD(x, z) < MOAT.gap + MOAT.w + 3 || Math.abs(x - riverX(z)) < 7;
  const trees = [];
  let guard = 0;
  while (trees.length < (low ? 220 : 320) && guard++ < 20000) {
    // 西は森。ほかはまばら
    const west = rnd() < .55;
    const x = west ? BOUNDS.x0 + 2 + rnd() * 50 : BOUNDS.x0 + rnd() * (riverX(0) + 16 - BOUNDS.x0), z = west ? 28 + rnd() * (BOUNDS.z1 - 22) : BOUNDS.z0 - 6 + rnd() * (BOUNDS.z1 - BOUNDS.z0 + 12);
    if (!west && rnd() < .55 && x < riverX(z) - 6) continue;
    if (inCastle(x, z) || nearSomething(x, z, 4.5)) continue;
    if (x > riverX(z) - 6 && x < riverX(z) + 6) continue;
    trees.push([x, z, .85 + rnd() * .8]);
  }
  for (const [x, z, s] of trees) if (x > BOUNDS.x0 - 1 && x < BOUNDS.x1 + 1 && z > BOUNDS.z0 - 1 && z < BOUNDS.z1 + 1) CIRCS.push([x, z, .32 * s]);
  inst(new T.CylinderGeometry(.16, .28, 2.4, 7).translate(0, 1.2, 0), TP('kawa', '#ffffff', 1.2, '#8a5f42'), trees.length, (d, i) => { const [x, z, s] = trees[i]; d.position.set(x, H(x, z) - .1, z); d.rotation.y = i; d.scale.setScalar(s); }, 1);
  if (SP('ha1') && SP('ha2')) {
    // 葉は絵の板(いつもこちらを向く)。影だけは見えない玉で落とす
    const shade = new T.MeshLambertMaterial({ colorWrite: false, depthWrite: false });
    const pine = trees.map((t, i) => SP('matsu') && i % 7 == 3), bl = trees.filter((_, i) => !pine[i]), pn = trees.filter((_, i) => pine[i]);
    const cl = [[0, 3.15, 0, 3.7], [.95, 2.55, .35, 2.5], [-.85, 2.7, -.4, 2.6]], pg = new T.PlaneGeometry(1, 1);
    for (const [ti, k] of [[0, 'ha1'], [1, 'ha2']]) {
      const list = []; bl.forEach((t, i) => cl.forEach((c, j) => { if ((i + j) % 2 == ti) list.push([t, c]); }));
      const m = bbMat(T, SP(k), time, { sway: .06, tint: ti ? '#f2fff0' : '#ffffff' });
      const o = inst(pg, m, list.length, (d, i) => { const [[x, z, s], [a, b, c, w]] = list[i]; d.position.set(x + a * s, H(x, z) - .1 + b * s, z + c * s); d.scale.setScalar(w * s); }); o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false;
    }
    const sh = inst(new T.IcosahedronGeometry(1.6, 1).translate(0, 3, 0), shade, bl.length, (d, i) => { const [x, z, s] = bl[i]; d.position.set(x, H(x, z) - .1, z); d.scale.setScalar(s); }, 1); sh.receiveShadow = false;
    // 松(西の森にまじる分と、城の中)
    const ins = []; guard = 0;
    while (ins.length < (low ? 12 : 18) && guard++ < 4000) {
      const x = -66 + rnd() * 132, z = -106 + rnd() * 100;
      if (!inCastle(x, z) || roadDist(x, z) < 5.5 || PLACES.some(p => Math.hypot(x - p.x, z - p.z) < p.r + 3.5)) continue;
      if (Math.abs(x) > OUTER.x - 6 || z > -6 || z < OUTER.zN + 6) continue;
      if (z < INNER.zS + 5 && Math.abs(Math.abs(x) - INNER.x) < 6) continue; if (Math.abs(x) < INNER.x + 6 && Math.abs(z - INNER.zS) < 6) continue;
      if (BOXES.some(b => x > b[0] - 4 && x < b[1] + 4 && z > b[2] - 4 && z < b[3] + 4) || ins.some(q => Math.hypot(x - q[0], z - q[1]) < 8)) continue;
      ins.push([x, z, 1 + rnd() * .3]); CIRCS.push([x, z, .45]);
    }
    const allP = [...pn, ...ins];
    if (allP.length) {
      const pm = bbMat(T, SP('matsu'), time, { cyl: 1, sway: .04 }), pw = 6.2, ph = pw / SPR_NAMES.matsu;
      const o = inst(new T.PlaneGeometry(pw, ph).translate(0, ph / 2 + 1.3, 0), pm, allP.length, (d, i) => { const [x, z, s] = allP[i]; d.position.set(x, H(x, z) - .1, z); d.scale.setScalar(s); }); o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false;
      inst(new T.CylinderGeometry(.18, .3, 2.6, 7).translate(0, 1.3, 0), TP('kawa', '#ffffff', 1.2, '#8a5f42'), ins.length, (d, i) => { const [x, z, s] = ins[i]; d.position.set(x, H(x, z) - .1, z); d.scale.setScalar(s); }, 1);
      const s2 = inst(new T.IcosahedronGeometry(1, 1).translate(0, 3.3, 0), shade, allP.length, (d, i) => { const [x, z, s] = allP[i]; d.position.set(x, H(x, z) - .1, z); d.scale.set(2.6 * s, 1.1 * s, 2.6 * s); }, 1); s2.receiveShadow = false;
    }
  } else [[0, 3, 0, 1.5, '#4f9a49'], [.8, 2.6, .3, 1, '#5dab4d'], [-.7, 2.7, -.4, 1.05, '#469045']].forEach(([a, b, c, r, k]) => inst(new T.IcosahedronGeometry(r, 1).translate(a, b, c), L(k), trees.length, (d, i) => { const [x, z, s] = trees[i]; d.position.set(x, H(x, z) - .1, z); d.rotation.y = i; d.scale.setScalar(s); }, 1));
  // 岩
  { const rocks = []; guard = 0; while (rocks.length < 60 && guard++ < 5000) { const x = BOUNDS.x0 + rnd() * (BOUNDS.x1 - BOUNDS.x0), z = BOUNDS.z0 + rnd() * (BOUNDS.z1 - BOUNDS.z0); if (inCastle(x, z) || nearSomething(x, z, 3.5)) continue; rocks.push([x, z, .5 + rnd() * 1.1]); }
    inst(new T.DodecahedronGeometry(1, 0), IWA, rocks.length, (d, i) => { const [x, z, s] = rocks[i]; d.position.set(x, H(x, z) + s * .2, z); d.rotation.set(i, i * 2, 0); d.scale.set(s * 1.3, s * .7, s); }, 1);
    for (const [x, z, s] of rocks) CIRCS.push([x, z, s * .9]); }
  // 草(風でゆれる)
  const windy = m => { m.onBeforeCompile = s => { s.uniforms.uT = time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vec4 iw=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uT*2.+iw.x*.6+iw.z*.4)*.12*position.y;'); }; return m; };
  {
    const g = new T.BufferGeometry(), v = [], n = [], c = [];
    for (let b = 0; b < 4; b++) { const a = b * 1.7, x = Math.cos(a) * .09, z = Math.sin(a) * .09, h = .22 + b * .04, dx = Math.cos(a + 1.2) * .03, dz = Math.sin(a + 1.2) * .03; v.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 1.9, h, z * 1.9); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); c.push(...(k < 2 ? [.27, .52, .19] : [.62, .84, .32])); } }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const N = low ? 6000 : 11000, pts = []; guard = 0;
    while (pts.length < N && guard++ < N * 4) { const x = BOUNDS.x0 + rnd() * (BOUNDS.x1 - BOUNDS.x0), z = BOUNDS.z0 + rnd() * (BOUNDS.z1 - BOUNDS.z0); if (inCastle(x, z) || outerD(x, z) < MOAT.gap + MOAT.w + 1 || roadDist(x, z) < 2.6 || Math.abs(x - riverX(z)) < 6) continue; pts.push([x, z]); }
    inst(g, windy(new T.MeshLambertMaterial({ vertexColors: true, side: 2 })), pts.length, (d, i) => { const [x, z] = pts[i]; d.position.set(x, H(x, z) - .02, z); d.rotation.y = rnd() * 6; d.scale.setScalar(.8 + rnd() * .8); });
    ['#fff', '#f27a9a', '#ffd650'].forEach(k => { const fp = pts.filter((_, i) => i % 37 == k.length); inst(new T.IcosahedronGeometry(.06, 0).translate(0, .26, 0), windy(new T.MeshLambertMaterial({ color: k })), fp.length, (d, i) => { const [x, z] = fp[i]; d.position.set(x + .3, H(x, z), z + .2); d.scale.setScalar(.8 + rnd() * .6); }); });
  }
  // 草むらと花の茂み(十字の板)
  for (const [k, n, w] of [['kusamura', low ? 160 : 300, 1.5], ['hana', low ? 60 : 120, 1.6]]) {
    if (!SP(k)) continue;
    const h = w / SPR_NAMES[k], g0 = new T.PlaneGeometry(w, h).translate(0, h / 2 - .06, 0), g1 = g0.clone().rotateY(Math.PI / 2), pos = [];
    const g = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, new T.BufferAttribute(new Float32Array([...g0.attributes[a].array, ...g1.attributes[a].array]), a == 'uv' ? 2 : 3));
    g.setIndex([...g0.index.array, ...[...g1.index.array].map(v => v + 4)]);
    guard = 0;
    while (pos.length < n && guard++ < n * 30) { const x = BOUNDS.x0 + rnd() * (BOUNDS.x1 - BOUNDS.x0), z = BOUNDS.z0 + rnd() * (BOUNDS.z1 - BOUNDS.z0); if (inCastle(x, z) || nearSomething(x, z, 2) || isWater(x, z)) continue; pos.push([x, z, .7 + rnd() * .6]); }
    const o = inst(g, crossMat(T, SP(k), time), pos.length, (d, i) => { const [x, z, s] = pos[i]; d.position.set(x, H(x, z), z); d.rotation.y = i * 1.3; d.scale.setScalar(s); }); o.receiveShadow = false;
  }
  // 遠くの山と雲
  if (!TX.sora) inst(new T.ConeGeometry(1, 1, 7), L('#7d9a86'), 22, (d, i) => { const a = i / 22 * 6.28, r = 190 + rnd() * 20; d.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); d.scale.set(30 + rnd() * 20, 30 + rnd() * 34, 30 + rnd() * 20); d.rotation.y = rnd() * 3; });
  if (!TX.sora) { const cm = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, fog: false }); inst(new T.IcosahedronGeometry(1, 2), cm, 60, (d, i) => { const a = (i / 5 | 0) * .52, b = 170 + (i / 5 | 0) % 3 * 16; d.position.set(Math.cos(a) * b + (i % 5 - 2) * 9 * Math.sin(a), 60 + (i / 5 | 0) % 4 * 9 + rnd() * 3, Math.sin(a) * b - (i % 5 - 2) * 9 * Math.cos(a)); d.scale.set(10 + rnd() * 5, 3.5 + rnd() * 2.5, 8 + rnd() * 3); }); }
  // 空
  if (TX.sora) {
    // 空と遠くの山の絵を、ぐるりと3回くり返して巻く。絵より上は絵の一番上の色、地平線より下は霧の色
    const fogC = S.fog ? S.fog.color : new T.Color('#cfe0ea');
    S.add(new T.Mesh(new T.SphereGeometry(320, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { tS: { value: TX.sora }, uF: { value: fogC } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D tS;uniform vec3 uF;varying vec3 v;void main(){float u=atan(v.z,v.x)/6.2831853*3.;float e=asin(clamp(v.y,-1.,1.));
float t=clamp((e+.035)/.78,0.,1.);vec3 c=texture2D(tS,vec2(u,max(t,.004))).rgb;vec3 top=texture2D(tS,vec2(u,.995)).rgb;
c=mix(c,top,smoothstep(.97,1.,(e+.035)/.78));c=mix(uF,c,smoothstep(-.035,.0,e)*.85+.15*step(-.035,e));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })));
  } else   S.add(new T.Mesh(new T.SphereGeometry(320, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float h=clamp(v.y*1.6,0.,1.);gl_FragColor=vec4(mix(vec3(.86,.90,.93),vec3(.30,.55,.84),h),1.);}' })));

  // 動かない部品は、色ごとに1つにまとめる(描く回数を減らして iPhone でも軽く)
  {
    const byMat = new Map();
    for (const o of statics) { o.updateMatrixWorld(true); if (!byMat.has(o.material)) byMat.set(o.material, []); byMat.get(o.material).push(o); }
    for (const [m, list] of byMat) {
      if (list.length < 2) continue;
      let n = 0; const parts = list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); n += g.attributes.position.count; return g; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0;
      for (const g of parts) { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; g.dispose(); }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.computeBoundingSphere();
      const mm = new T.Mesh(G, m); mm.castShadow = list.some(o => o.castShadow); mm.receiveShadow = true; S.add(mm);
      for (const o of list) { S.remove(o); o.geometry.dispose(); }
    }
  }
  // 毎コマ:旗と草をゆらす
  const update = t => { time.value = t; for (const w of WATER) w.offset.set(t * .012, t * .007); for (const f of flags) if (!f.userData.bb) f.rotation.y = Math.sin(t * 2 + f.userData.ph) * .25; for (const m of markers) m.material.opacity = .5 + .3 * Math.sin(t * 3 + m.position.x); };
  return { update, doors, flags, markers, trees };
}

// ---------------- 2Dの地図 ----------------
// ctx に、(ox,oy) から幅 w・高さ h の中へ地図を描く。full なら名前も。戻り値は座標の変換
export function drawMap2D(ctx, ox, oy, w, h, opt = {}) {
  const full = !!opt.full, W = BOUNDS.x1 - BOUNDS.x0 + 8, Hh = BOUNDS.z1 - BOUNDS.z0 + 8;
  const s = Math.min(w / W, h / Hh), mx = x => ox + (w - W * s) / 2 + (x - BOUNDS.x0 + 4) * s, mz = z => oy + (h - Hh * s) / 2 + (z - BOUNDS.z0 + 4) * s;
  const c = ctx;
  c.save();
  c.fillStyle = '#3d6b35'; c.fillRect(mx(BOUNDS.x0 - 4), mz(BOUNDS.z0 - 4), W * s, Hh * s);
  // 森
  c.fillStyle = '#2f5a2c'; c.fillRect(mx(BOUNDS.x0 - 4), mz(28), (54) * s, (BOUNDS.z1 - 28 + 4) * s);
  // 川
  c.strokeStyle = '#5aa0d8'; c.lineWidth = Math.max(2, 8.8 * s); c.beginPath(); for (let z = BOUNDS.z0 - 4; z <= BOUNDS.z1 + 4; z += 4) { const x = Math.min(riverX(z), BOUNDS.x1 + 4); z == BOUNDS.z0 - 4 ? c.moveTo(mx(x), mz(z)) : c.lineTo(mx(x), mz(z)); } c.stroke();
  // 堀
  const g0 = FACE + MOAT.gap, g1 = g0 + MOAT.w;
  c.fillStyle = '#5aa0d8'; c.beginPath(); c.rect(mx(-g1), mz(OUTER.zN - OUTER.th / 2 - MOAT.gap - MOAT.w), (g1 * 2) * s, (OUTER.zS - OUTER.zN + OUTER.th + (MOAT.gap + MOAT.w) * 2) * s); c.fill();
  c.fillStyle = '#9b9384'; c.fillRect(mx(-g0), mz(OUTER.zN - OUTER.th / 2 - MOAT.gap), g0 * 2 * s, (OUTER.zS - OUTER.zN + OUTER.th + MOAT.gap * 2) * s);
  // 道
  c.strokeStyle = '#d9c393'; c.lineWidth = Math.max(1.5, 4.5 * s); c.lineJoin = c.lineCap = 'round';
  for (const r of ROADS) { c.beginPath(); r.forEach(([x, z], i) => i ? c.lineTo(mx(x), mz(z)) : c.moveTo(mx(x), mz(z))); c.stroke(); }
  // 橋
  c.fillStyle = '#a0764a'; for (const b of BRIDGES) c.fillRect(mx(b.x0), mz(b.z0), (b.x1 - b.x0) * s, (b.z1 - b.z0) * s);
  // 城壁
  c.strokeStyle = '#efe8da'; c.lineWidth = Math.max(1.5, 3 * s);
  c.strokeRect(mx(-OUTER.x), mz(OUTER.zN), OUTER.x * 2 * s, (OUTER.zS - OUTER.zN) * s);
  c.beginPath(); c.moveTo(mx(-INNER.x), mz(INNER.zN)); c.lineTo(mx(-INNER.x), mz(INNER.zS)); c.lineTo(mx(INNER.x), mz(INNER.zS)); c.lineTo(mx(INNER.x), mz(INNER.zN)); c.stroke();
  // 天守
  c.fillStyle = '#3f5f96'; c.fillRect(mx(-13), mz(-108), 26 * s, 16 * s);
  // 門
  for (const g of GATES) { c.fillStyle = opt.gateOpen ? (opt.gateOpen[g.id] ? '#5fe08a' : '#ff5a4a') : '#ffd35c'; const a = g.w / 2 + 1; if (g.axis == 'z') c.fillRect(mx(g.x - a), mz(g.z) - Math.max(2, 2 * s), 2 * a * s, Math.max(4, 4 * s)); else c.fillRect(mx(g.x) - Math.max(2, 2 * s), mz(g.z - a), Math.max(4, 4 * s), 2 * a * s); }
  // 拠点
  for (const p of PLACES) {
    const st = opt.state?.[p.id], side = st || p.side;
    c.fillStyle = side == 'ally' ? '#3f86f0' : p.kind == 'boss' ? '#b04ae0' : '#e0443a'; c.globalAlpha = opt.units && p.kind != 'boss' ? .55 : 1;
    c.strokeStyle = '#fff'; c.lineWidth = full ? 2 : 1;
    const r = Math.max(full ? 6 : 2.6, p.r * s * (p.kind == 'boss' ? .6 : 1));
    c.beginPath();
    if (p.kind == 'kuruwa') c.rect(mx(p.x) - r, mz(p.z) - r, r * 2, r * 2); else if (p.kind == 'boss') { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, l = i % 2 ? r * .5 : r * 1.25; c.lineTo(mx(p.x) + Math.sin(a) * l, mz(p.z) - Math.cos(a) * l); } c.closePath(); } else c.arc(mx(p.x), mz(p.z), r, 0, Math.PI * 2);
    c.fill(); c.globalAlpha = 1; c.stroke();
  }
  // 本陣への奇襲の道すじ(赤い点線と矢印)
  if (opt.raids) {
    c.save(); c.strokeStyle = '#ff5a4a'; c.lineWidth = Math.max(1.5, 1.2 * s); c.setLineDash([Math.max(4, 3 * s), Math.max(3, 2 * s)]);
    ATTACKS.forEach((a, n) => {
      const off = (n - 1.5) * 1.6, P2 = a.route.map(([x, z]) => [mx(x + off), mz(z + off)]);
      c.beginPath(); P2.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      const [x1, y1] = P2[P2.length - 1], [x0, y0] = P2[P2.length - 2], an = Math.atan2(y1 - y0, x1 - x0), ah = Math.max(6, 3 * s);
      c.save(); c.setLineDash([]); c.fillStyle = '#ff5a4a'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(an - .45) * ah, y1 - Math.sin(an - .45) * ah); c.lineTo(x1 - Math.cos(an + .45) * ah, y1 - Math.sin(an + .45) * ah); c.fill(); c.restore();
    });
    c.restore();
  }
  if (opt.raidUnits) for (const u of opt.raidUnits) { if (u.dead) continue; c.fillStyle = u.k == 'cap' ? '#ffd35c' : '#ff5a4a'; c.beginPath(); c.arc(mx(u.x), mz(u.z), u.k == 'cap' ? Math.max(3, 1.5 * s) : Math.max(2, .9 * s), 0, 6.2832); c.fill(); }
  // 敵ひとりひとり(小さな点)
  if (opt.units) for (const u of opt.units) {
    c.fillStyle = u.k == 'boss' ? '#d08af0' : u.k == 'cap' ? '#ffd35c' : u.k == 'yumi' ? '#7fd068' : u.k == 'tate' ? '#c4c6e0' : u.k == 'mikata' ? '#7ab8ff' : '#c9a6ff';
    const r = u.k == 'cap' || u.k == 'boss' ? Math.max(3, 1.5 * s) : Math.max(1.6, .7 * s); c.beginPath(); c.arc(mx(u.x), mz(u.z), r, 0, 6.2832); c.fill(); if (full) { c.lineWidth = .8; c.strokeStyle = '#1b1630'; c.stroke(); }
  }
  if (full) {
    const fs = Math.max(11, Math.min(15, w / 30));
    c.font = `700 ${fs}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top';
    const label = (t, x, y, col = '#fff') => { c.lineWidth = 3.5; c.strokeStyle = '#0b1c2ae0'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    for (const p of PLACES) { const r = Math.max(6, p.r * s); label(p.name, mx(p.x), mz(p.z) + r + 2, p.side == 'ally' ? '#bfe0ff' : '#fff'); }
    if (opt.units) { c.font = `600 ${fs - 3}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`; for (const p of PLACES) { const t = forceLine(p.id); if (t) label(t, mx(p.x), mz(p.z) + Math.max(6, p.r * s) + fs + 3, '#ffd9a0'); } c.font = `700 ${fs}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`; }
    c.font = `600 ${fs - 1}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`;
    for (const g of GATES) { const off = g.id == 'honmaru' ? [0, 10] : g.axis == 'z' ? [0, 8] : [g.x < 0 ? -fs * 1.6 : fs * 1.6, -fs / 2]; label(g.name, mx(g.x) + off[0], mz(g.z) + off[1], '#ffe28a'); }
    label('天守', mx(0), mz(-108) - fs - 2, '#cfe0ff');
    if (opt.raids) { c.font = `700 ${fs - 2}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`; for (const a of ATTACKS) { const [x, z] = a.route[a.id == 'kiba' ? 2 : 0]; label('奇襲 ' + mmss(a.at), mx(x) + (a.id == 'kiba' ? fs * 1.2 : 0), mz(z) - fs * 2.6, '#ff9a8a'); } c.font = `700 ${fs}px "Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif`; }
    label('堀', mx(-FACE - MOAT.gap - MOAT.w / 2), mz(-20), '#d6ecff');
    label('川', mx(riverX(-60)), mz(-60), '#d6ecff');
    label('森', mx(BOUNDS.x0 + 18), mz(100), '#cfe8c8');
  }
  // 自分
  if (opt.me) {
    const { x, z, yaw } = opt.me, px = mx(x), pz = mz(z), r = full ? 9 : 5;
    c.save(); c.translate(px, pz); c.rotate(-yaw + Math.PI); c.fillStyle = '#fff'; c.strokeStyle = '#1b1f38'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -r); c.lineTo(r * .7, r * .7); c.lineTo(0, r * .35); c.lineTo(-r * .7, r * .7); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  c.restore();
  return { s, mx, mz, toWorld: (px, py) => ({ x: (px - ox - (w - W * s) / 2) / s + BOUNDS.x0 - 4, z: (py - oy - (h - Hh * s) / 2) / s + BOUNDS.z0 - 4 }) };
}

// ---------------- 敵の配置 ----------------
// 兵の種類。model には3Dモデル(GLB)ができたらファイル名を書く(空なら仮の人形)
export const UNITS = {
  hei: { name: 'こん棒のゴブリン', hp: 2, body: '#7d8fb3', helm: '#7a5a3a', sc: 1, model: 'models/goblin_hei.glb' },
  tate: { name: '剣と盾のゴブリン', hp: 5, body: '#7d8fb3', helm: '#8a8f99', sc: 1.1, model: '', note: '前からの攻撃をはじく。横や後ろから' },
  yumi: { name: '弓のゴブリン', hp: 2, body: '#7d8fb3', helm: '#4e6b3f', sc: 1, range: 14, model: '', note: '遠くから矢を撃つ' },
  okami: { name: '狼', hp: 2, body: '#8a8f98', helm: '#6d7179', sc: 1, model: '', note: '足が速く、飛びかかってくる' },
  komori: { name: 'コウモリ', hp: 1, body: '#5a4470', helm: '#5a4470', sc: .75, model: '', note: '空を飛ぶ。弱いが数が多い' },
  mikata: { name: '味方の兵', hp: 3, body: '#4f8fe8', helm: '#d8dfe9', sc: 1, model: '' },
};
// 隊長(拠点を守る。たおすとその拠点を落とせる)。strong の付いた隊長は「将」で、体力が1.5倍
export const CAPTAINS = {
  orc: { name: '大槌のオーク', hp: 18, model: '', note: '大槌をふり上げてたたきつける' },
  ookami: { name: '大狼', hp: 16, model: '', note: '遠くから一直線に突進してくる' },
  harpy: { name: 'ハーピー', hp: 14, model: '', note: '空を飛び、羽を3本まとめて飛ばす。急降下もする' },
  golem: { name: 'ゴーレム', hp: 28, model: '', note: '動きはおそいが、かたくて地面をたたく範囲が広い' },
  dragon: { name: 'ドラゴン', hp: 120, model: '', note: '敵の総大将。たたきつけ・突進。体力が減ると手下を呼ぶ' },
};
// 配置。at は拠点、x,z は野や城壁の上。cap は隊長の種類、strong は将(強い隊長)
// spawn は隊長が生きているあいだ、兵がわいてくる間隔(秒)と上限
export const FORCES = [
  // 城の外の砦
  { at: 'seki', cap: 'orc', hei: 8, tate: 6, spawn: [7, 12], note: '中央の道をふさぐ。左右の砦から回ってもよい' },
  { at: 'mori', cap: 'ookami', hei: 6, okami: 4, yumi: 2, spawn: [8, 12], note: '森の中から弓兵が狙ってくる' },
  { at: 'kawa', cap: 'golem', hei: 12, spawn: [8, 12] },
  { at: 'oka', cap: 'harpy', hei: 6, yumi: 6, spawn: [9, 10], note: '丘の上から下の道へ矢を撃つ' },
  { at: 'fune', cap: 'orc', hei: 8, komori: 4, spawn: [6, 14], note: '舟で兵がどんどん来る。早めに落とす' },
  // 二の丸
  { at: 'musha', cap: 'golem', strong: true, hei: 10, tate: 8, spawn: [6, 14], note: '大手門を入ってすぐの大きな戦い' },
  { at: 'nishi', cap: 'ookami', strong: true, hei: 8, okami: 4, spawn: [7, 12] },
  { at: 'higashi', cap: 'orc', strong: true, hei: 12, spawn: [7, 12] },
  { at: 'hyoro', cap: 'orc', hei: 10, spawn: [8, 10], note: '落とすと食べ物が出て体力が戻る' },
  { at: 'yumi', cap: 'harpy', strong: true, hei: 4, yumi: 8, komori: 4, spawn: [8, 10], note: '櫓の上から二の丸に矢がふる。落とすと止まる' },
  // 本丸
  { at: 'taisho', cap: 'dragon', guards: ['golem', 'orc'], hei: 6, tate: 6, komori: 6, note: '総大将のドラゴンと護衛の将2人' },
  // 野の見回り
  { name: '本陣前の見回り', x: 0, z: 80, R: 7, hei: 4, okami: 2, note: '最初の小さな戦い' },
  { name: '西の道の見回り', x: -44, z: 82, R: 6, hei: 6 },
  { name: '東の道の見回り', x: 44, z: 82, R: 6, hei: 6 },
  { name: '大手橋の守り', x: 0, z: 24, R: 6, hei: 6, tate: 6 },
  { name: '堀の外の西', x: -95, z: -18, R: 5, hei: 6 },
  { name: '堀の外の東', x: 94, z: -18, R: 5, hei: 6 },
  { name: '本丸門の守り', x: 0, z: -52, R: 6, hei: 6, tate: 4 },
  // 城壁の上の弓兵(壁の上に立つ)
  { name: '大手門の上の弓兵', wall: [[-16, 0.2], [-10, 0.2], [10, 0.2], [16, 0.2]], h: OUTER.h, yumi: 4 },
  { name: '西門の上の弓兵', wall: [[-OUTER.x - .2, -66], [-OUTER.x - .2, -46]], h: OUTER.h, yumi: 2 },
  { name: '東門の上の弓兵', wall: [[OUTER.x + .2, -66], [OUTER.x + .2, -46]], h: OUTER.h, yumi: 2 },
  { name: '本丸の壁の弓兵', wall: [[-14, INNER.zS], [-8, INNER.zS], [8, INNER.zS], [14, INNER.zS]], h: INNER.h, yumi: 4 },
  // 味方
  { name: '味方の兵', x: 0, z: 98, R: 5, mikata: 8, side: 'ally' },
];
// 隊長が立つ場所(柵の砦は旗の少し南、曲輪も同じ)
export const capSpot = p => p.kind == 'boss' || p.kind == 'honjin' ? { x: p.x, z: p.z } : { x: p.x, z: p.z + 2.6 };
// 一人ひとりの位置を決める(毎回同じ並びになる)
export function placeForces() {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1234);
  const byId = Object.fromEntries(PLACES.map(p => [p.id, p]));
  const out = [];
  const free = (x, z) => { const o = { x, z }; collide(o, x, z, .45); return o; };
  for (const f of FORCES) {
    const p = f.at ? byId[f.at] : null, cx = p ? capSpot(p).x : f.x, cz = p ? capSpot(p).z : f.z, R = p ? p.r - 2 : f.R, group = p ? p.name : f.name, side = f.side || 'enemy';
    if (p && f.cap) {
      if (f.cap == 'dragon') {
        out.push({ k: 'boss', cap: 'dragon', x: cx, z: cz, group, side, sc: 3.1 });
        (f.guards || []).forEach((g, i) => out.push({ k: 'cap', cap: g, strong: true, x: cx + (i ? 5 : -5), z: cz + 3, group, side, sc: 1.9 }));
      } else out.push({ k: 'cap', cap: f.cap, strong: !!f.strong, x: cx, z: cz, group, side, sc: f.strong ? 1.95 : 1.75 });
    }
    for (const type of ['tate', 'yumi', 'hei', 'okami', 'komori', 'mikata']) {
      const n = f[type] || 0;
      for (let i = 0; i < n; i++) {
        if (f.wall) { // 壁の上:決めた点のあいだに等間隔
          const w = f.wall, t = n == 1 ? .5 : i / (n - 1), seg = Math.min(w.length - 2, Math.floor(t * (w.length - 1))), u = t * (w.length - 1) - seg;
          const x = w[seg][0] + (w[seg + 1][0] - w[seg][0]) * u, z = w[seg][1] + (w[seg + 1][1] - w[seg][1]) * u;
          out.push({ k: type, x, z, y: f.h, group, side, wall: true }); continue;
        }
        // 盾兵は前(南)に並べ、ほかはまわりに散らす
        let x, z;
        if (type == 'tate') { const a = (i / Math.max(1, n - 1) - .5) * 1.6; x = cx + Math.sin(a) * R * .8; z = cz + Math.cos(a) * R * .8; }
        else if (f.at == 'yumi' && type == 'yumi' && i < 3) { out.push({ k: type, x: p.x - 1 + i, z: p.z - 3, y: 10.15, group, side, wall: true }); continue; }
        else { const a = rnd() * 6.283, r = 2.6 + rnd() * Math.max(.5, R - 2.6); x = cx + Math.sin(a) * r; z = cz + Math.cos(a) * r; }
        const o = free(x, z); if (isWater(o.x, o.z)) continue;
        out.push({ k: type, x: o.x, z: o.z, group, side });
      }
    }
  }
  for (const u of out) if (u.y == null) u.y = groundY(u.x, u.z);
  return out;
}
// 拠点の守りを短い文に(例:槍の隊長・兵12)
export function forceLine(id) {
  const f = FORCES.find(f => f.at == id); if (!f) return '';
  const n = (f.hei || 0) + (f.yumi || 0) + (f.tate || 0) + (f.okami || 0) + (f.komori || 0), cap = f.cap == 'dragon' ? 'ドラゴン+護衛の将2' : CAPTAINS[f.cap].name + (f.strong ? 'の将' : '');
  return `${cap}・手下${n}`;
}
// 数のまとめ(地図の説明用)
export function forceSummary() {
  const s = { hei: 0, yumi: 0, tate: 0, okami: 0, komori: 0, cap: 0 };
  for (const f of FORCES) { if (f.side == 'ally') continue; for (const k of ['hei', 'yumi', 'tate', 'okami', 'komori']) s[k] += f[k] || 0; if (f.cap) s.cap += 1 + (f.guards?.length || 0); }
  return s;
}

// 隊長の仮の色 [体, 頭]
export const CAPLOOK = { orc: ['#b0674e', '#6e4a35'], ookami: ['#8a8f98', '#5d6168'], harpy: ['#9a62b8', '#c9c9d6'], golem: ['#8d8a82', '#6f6c66'], dragon: ['#7a2e34', '#4a1e24'] };
// 敵を3Dで立たせる(地図を見るための人形。動きはゲームで付ける)
export function buildForces(T, S) {
  const list = placeForces();
  const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  const sg = new T.SphereGeometry(.42, 12, 8); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.2) p.setY(i, -.2); sg.translate(0, .2, 0); sg.computeVertexNormals(); }
  const hg = new T.SphereGeometry(.34, 10, 5, 0, 6.2832, 0, 1.45).translate(0, .33, 0), eg = new T.SphereGeometry(.05, 6, 4).scale(1, 1.5, 1).translate(0, .32, .37);
  const n = list.length;
  const body = new T.InstancedMesh(sg, new T.MeshToonMaterial({ gradientMap: ramp }), n), helm = new T.InstancedMesh(hg, new T.MeshToonMaterial({ gradientMap: ramp }), n);
  const eyeL = new T.InstancedMesh(eg.clone().translate(-.13, 0, 0), new T.MeshBasicMaterial({ color: '#1b1630' }), n), eyeR = new T.InstancedMesh(eg.clone().translate(.13, 0, 0), new T.MeshBasicMaterial({ color: '#1b1630' }), n);
  const c = new T.Color();
  list.forEach((u, i) => {
    let b, h, e = '#1b1630';
    if (u.k == 'boss') { b = '#7a2e34'; h = '#4a1e24'; e = '#ffcc33'; }
    else if (u.k == 'cap') { [b, h] = CAPLOOK[u.cap]; e = '#ffd24a'; }
    else { const U = UNITS[u.k]; b = U.body; h = U.helm; u.sc = U.sc; }
    body.setColorAt(i, c.set(b)); helm.setColorAt(i, c.set(h)); eyeL.setColorAt(i, c.set(e)); eyeR.setColorAt(i, c.set(e));
    u.ph = i * 1.7; u.yaw = Math.atan2(START.x - u.x, START.z - u.z);
  });
  for (const o of [body, helm, eyeL, eyeR]) { o.castShadow = o !== eyeL && o !== eyeR; o.frustumCulled = false; S.add(o); }
  // 隊長のしるし:角、総大将は冠、盾兵の盾、弓兵の弓
  const extras = new T.Group(); S.add(extras);
  const gold = new T.MeshToonMaterial({ color: '#f2c24a', gradientMap: ramp }), bone = new T.MeshToonMaterial({ color: '#fff4d0', gradientMap: ramp }), wood = new T.MeshToonMaterial({ color: '#8a5f42', gradientMap: ramp }), shield = new T.MeshToonMaterial({ color: '#b9bcd0', gradientMap: ramp });
  for (const u of list) {
    const g = new T.Group();
    if (u.k == 'cap' && u.cap == 'orc') { for (const s of [-1, 1]) { const m = new T.Mesh(new T.ConeGeometry(.05, .18, 5), bone); m.position.set(s * .12, .12, .38); m.rotation.x = -.6; g.add(m); } const h = new T.Mesh(new T.BoxGeometry(.28, .22, .22), shield); h.position.set(.5, .75, .1); g.add(h); const st = new T.Mesh(new T.CylinderGeometry(.03, .03, .8, 5), wood); st.position.set(.5, .38, .1); g.add(st); }
    if (u.k == 'cap' && u.cap == 'ookami' || u.k == 'okami') for (const s of [-1, 1]) { const m = new T.Mesh(new T.ConeGeometry(.09, .22, 4), new T.MeshToonMaterial({ color: '#5d6168', gradientMap: ramp })); m.position.set(s * .18, .66, 0); g.add(m); }
    if (u.k == 'cap' && u.cap == 'harpy' || u.k == 'komori') for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(.9, .45), new T.MeshToonMaterial({ color: u.k == 'komori' ? '#3f2f52' : '#7d4a9a', gradientMap: ramp, side: 2 })); m.position.set(s * .6, .45, -.05); m.rotation.z = s * .35; g.add(m); }
    if (u.k == 'cap' && u.cap == 'golem') { const m = new T.Mesh(new T.OctahedronGeometry(.1, 0), new T.MeshBasicMaterial({ color: '#c060ff' })); m.position.set(0, .2, .41); g.add(m); }
    if (u.k == 'boss') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, m = new T.Mesh(new T.ConeGeometry(.05, .18, 5), gold); m.position.set(Math.sin(a) * .2, .7, Math.cos(a) * .2); g.add(m); }
    if (u.k == 'tate') { const m = new T.Mesh(new T.BoxGeometry(.62, .7, .08), shield); m.position.set(0, .22, .46); g.add(m); }
    if (u.k == 'yumi') { const m = new T.Mesh(new T.TorusGeometry(.32, .025, 4, 10, Math.PI), wood); m.position.set(.4, .25, .15); m.rotation.set(0, Math.PI / 2, Math.PI / 2); g.add(m); }

    if (g.children.length) { u.g = g; extras.add(g); }
  }
  const D = new T.Object3D();
  // 毎コマ:近くの敵はこちらを向いて、少しはねる
  const update = (t, me) => {
    for (let i = 0; i < n; i++) {
      const u = list[i], s = (u.sc || 1) * (u.k == 'boss' ? 1 : 1), d = me ? Math.hypot(me.x - u.x, me.z - u.z) : 99;
      if (me && d < 30 && u.side != 'ally') { const a = Math.atan2(me.x - u.x, me.z - u.z); u.yaw += Math.atan2(Math.sin(a - u.yaw), Math.cos(a - u.yaw)) * .08; }
      const hop = Math.abs(Math.sin(t * 3 + u.ph)) * .06 * s;
      D.position.set(u.x, u.y + hop + (u.k == 'komori' ? 1.5 : u.cap == 'harpy' ? 1.6 : 0), u.z); D.rotation.set(0, u.yaw, 0); D.scale.set(s, s * (1 - hop * .5), s); D.updateMatrix();
      body.setMatrixAt(i, D.matrix); helm.setMatrixAt(i, D.matrix); eyeL.setMatrixAt(i, D.matrix); eyeR.setMatrixAt(i, D.matrix);
      if (u.g) { u.g.position.copy(D.position); u.g.rotation.y = u.yaw; u.g.scale.copy(D.scale); }
    }
    for (const o of [body, helm, eyeL, eyeR]) o.instanceMatrix.needsUpdate = true;
  };
  update(0, null);
  return { list, update };
}

// ---------------- 勝ち負けと、本陣への奇襲 ----------------
export const RULES = {
  win: '敵の総大将をたおす',
  lose: '本陣の体力が0になる(本陣に入った敵が減らしていく)',
  down: 'ステラリアが倒れたら、落とした拠点からやり直し(時間は進む)',
  honjinHP: 100,
};
// 本陣をねらう奇襲隊。at は出てくる時刻(秒)、unless の拠点を先に落としていれば来ない
// when はゲーム本編での出てくるきっかけ(マップのページでは at の時刻で試す)
export const ATTACKS = [
  { id: 'mori', name: '西の森の奇襲隊', at: 90, unless: 'mori', cap: 'ookami', hei: 4, okami: 4, route: [[-62, 66], [-28, 92], [0, 90], [0, 108]], note: '西の森の砦を先に落とせば来ない' },
  { id: 'kawa', name: '東の川の奇襲隊', at: 180, unless: 'kawa', cap: 'orc', hei: 8, tate: 2, route: [[60, 64], [28, 92], [0, 90], [0, 108]], note: '東の川の砦を先に落とせば来ない' },
  { id: 'fune', name: 'コウモリの群れ', at: 300, unless: 'fune', when: '大手門が開いたとき', cap: 'harpy', komori: 10, route: [[88, 24], [76, 42], [60, 64], [28, 92], [0, 90], [0, 108]], note: '城に入ったころに後ろから本陣をねらう' },
  { id: 'kiba', name: '西門の狼の群れ', at: 420, when: '総大将の体力が半分になったとき', cap: 'ookami', okami: 8, fast: true, route: [[-72, -56], [-94, -56], [-95, -40], [-94, 4], [-64, 14], [-40, 26], [-50, 44], [-62, 66], [-28, 92], [0, 90], [0, 108]], note: '足が速い。最後のあせる場面' },
];
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// 奇襲の動き(本編でも使えるよう、見た目と分けてある)。speedUp はマップのページで早めに試すための倍率
export function raidSim(opt = {}) {
  const k = opt.speedUp || 1, units = [];
  const S = { t: 0, hp: RULES.honjinHP, fired: new Set(), units, lost: false, events: [] };
  const honjin = PLACES.find(p => p.id == 'honjin');
  const say = m => S.events.push(m);
  S.fire = a => {
    S.fired.add(a.id); say(`${a.name}が本陣へ向かっている!`);
    const kinds = ['tate', 'hei', 'okami', 'komori'].flatMap(t => Array(a[t] || 0).fill(t));
    const [sx, sz] = a.route[0];
    units.push({ k: 'cap', cap: a.cap, a, x: sx, z: sz, hp: 6, i: 1, ox: 0, oz: 0, sp: a.fast ? 6.5 : 2.6 });
    kinds.forEach((kd, j) => { const ang = j * 2.4, r = 1.4 + (j % 3) * .9; units.push({ k: kd, a, x: sx + Math.sin(ang) * r, z: sz + Math.cos(ang) * r, hp: UNITS[kd].hp, i: 1, ox: Math.sin(ang) * r, oz: Math.cos(ang) * r, sp: (a.fast ? 6.5 : 2.6) * (.95 + (j % 4) * .03) }); });
  };
  S.next = () => ATTACKS.filter(a => !S.fired.has(a.id)).sort((p, q) => p.at - q.at)[0] || null;
  S.step = (dt, me) => {
    if (S.lost) return;
    S.t += dt; const h0 = S.hp;
    for (const a of ATTACKS) if (!S.fired.has(a.id) && S.t >= a.at / k) S.fire(a);
    let inside = 0;
    for (const u of units) {
      if (u.dead) { u.dead += dt; continue; }
      const pt = u.a.route[Math.min(u.i, u.a.route.length - 1)], tx = pt[0] + u.ox, tz = pt[1] + u.oz, dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
      const inHon = Math.hypot(u.x - honjin.x, u.z - honjin.z) < honjin.r - 1;
      if (u.i >= u.a.route.length - 1 && d < 1.5 || inHon) { // 本陣の中:体力を減らす
        inside++; S.hp -= dt * (u.k == 'cap' ? .7 : .18);
        if (Math.random() < dt * .12) u.hp -= 1; // 本陣の守りの兵がすこしずつ押し返す
      } else {
        if (d < 1.2) u.i++;
        const st = Math.min(d, u.sp * dt); u.x += dx / (d || 1) * st; u.z += dz / (d || 1) * st; u.yaw = Math.atan2(dx, dz);
      }
      // 体当たり(マップのページでは、ぶつかると倒せる)
      if (me && !u.dead) { const ex = u.x - me.x, ez = u.z - me.z, e = Math.hypot(ex, ez); if (e < 1.4) { u.hit = (u.hit || 0) - dt; if (u.hit <= 0) { u.hp--; u.hit = .25; u.x += ex / (e || 1) * 1.2; u.z += ez / (e || 1) * 1.2; } } }
      if (u.hp <= 0 && !u.dead) u.dead = .01;
    }
    S.hp = Math.max(0, S.hp);
    if (h0 > 50 && S.hp <= 50) say('本陣が危ない! もどって守ろう');
    if (S.hp <= 0) { S.lost = true; say('本陣が落ちた…(本番ならここで負け)'); }
    for (let i = units.length - 1; i >= 0; i--) if (units[i].dead > .4) units.splice(i, 1);
    S.inside = inside;
  };
  S.reset = () => { S.t = 0; S.hp = RULES.honjinHP; S.fired.clear(); units.length = 0; S.lost = false; };
  return S;
}

// 奇襲隊を3Dで描く(最大60人)
export function buildRaids(T, S) {
  const N = 60;
  const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  const sg = new T.SphereGeometry(.42, 12, 8); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.2) p.setY(i, -.2); sg.translate(0, .2, 0); sg.computeVertexNormals(); }
  const hg = new T.SphereGeometry(.34, 10, 5, 0, 6.2832, 0, 1.45).translate(0, .33, 0);
  const body = new T.InstancedMesh(sg, new T.MeshToonMaterial({ gradientMap: ramp }), N), helm = new T.InstancedMesh(hg, new T.MeshToonMaterial({ gradientMap: ramp }), N);
  for (const o of [body, helm]) { o.castShadow = true; o.frustumCulled = false; S.add(o); }
  const D = new T.Object3D(), M0 = new T.Matrix4().makeScale(0, 0, 0), c = new T.Color();
  for (let i = 0; i < N; i++) { body.setMatrixAt(i, M0); helm.setMatrixAt(i, M0); body.setColorAt(i, c.set('#fff')); helm.setColorAt(i, c.set('#fff')); }
  return (sim, t) => {
    for (let i = 0; i < N; i++) {
      const u = sim.units[i];
      if (!u) { body.setMatrixAt(i, M0); helm.setMatrixAt(i, M0); continue; }
      const s = (u.k == 'cap' ? 1.75 : UNITS[u.k].sc) * (u.dead ? Math.max(0, 1 - u.dead / .4) : 1), hop = Math.abs(Math.sin(t * 9 + i)) * .12;
      D.position.set(u.x, groundY(u.x, u.z) + hop + (u.k == 'komori' ? 1.5 : 0), u.z); D.rotation.set(0, u.yaw || 0, 0); D.scale.setScalar(Math.max(1e-3, s)); D.updateMatrix();
      body.setMatrixAt(i, D.matrix); helm.setMatrixAt(i, D.matrix);
      body.setColorAt(i, c.set(u.hit > .15 ? '#ffffff' : u.k == 'cap' ? CAPLOOK[u.cap][0] : UNITS[u.k].body));
      helm.setColorAt(i, c.set(u.k == 'cap' ? CAPLOOK[u.cap][1] : UNITS[u.k].helm));
    }
    for (const o of [body, helm]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
  };
}
