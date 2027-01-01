// ため攻撃:低くかまえて矢をつがえ、力をためて大きな氷の矢を放ち、立ち上がる(見本は mihon のGIF)
// 上半身は「弓の構え」の1コマを止めて使い、脚は足の置き場所から曲げ方を計算する(2本の骨のIK)
export function makeTame(T,g,bone,MX,S){
  const aimC=T.AnimationClip.findByName(g.animations,'Walk_Forward_with_Bow_Aimed').clone();
  // 止めた構えでは腰の位置の動きはいらない
  aimC.tracks=aimC.tracks.filter(t=>!/Hips\.position/.test(t.name));
  const aimS=MX.clipAction(aimC);aimS.timeScale=0;aimS.time=.3;aimS.setEffectiveWeight(0).play();
  const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
  const A=v(),B=v(),C=v(),K=v(),d=v(),p=v(),cur=v(),des=v(),qw=q(),qp=q(),qd=q(),qi=q(),tmp=v(),hq=q();
  function aimBone(b,child,target,w){b.getWorldPosition(A);child.getWorldPosition(B);cur.subVectors(B,A).normalize();des.subVectors(target,A).normalize();
    qd.setFromUnitVectors(cur,des);qd.slerp(qi.identity(),1-w);b.getWorldQuaternion(qw);qw.premultiply(qd);b.parent.getWorldQuaternion(qp);b.quaternion.copy(qp.invert().multiply(qw));b.updateMatrixWorld(true)}
  function ik(s,target,pole,w){const up=bone[s+'UpLeg'],lo=bone[s+'Leg'],ft=bone[s+'Foot'];
    up.getWorldPosition(A);lo.getWorldPosition(B);ft.getWorldPosition(C);const L1=A.distanceTo(B),L2=B.distanceTo(C);
    d.subVectors(target,A);const D=Math.min(Math.max(d.length(),.05),L1+L2-.002);d.normalize();
    const ca=(L1*L1+D*D-L2*L2)/(2*L1*D),sa=Math.sqrt(Math.max(0,1-ca*ca));p.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
    K.copy(A).addScaledVector(d,L1*ca).addScaledVector(p,L1*sa);aimBone(up,lo,K,w);tmp.copy(A).addScaledVector(d,D);aimBone(lo,ft,tmp,w)}
  // 光と氷:ためる光の玉、まわりの氷のかけら、放つ大きな氷の矢、広がる輪
  const add=(o)=>{o.frustumCulled=false;S.add(o);o.visible=false;return o};
  const glowM=new T.MeshBasicMaterial({color:'#7fd3ff',transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false});
  const glow=add(new T.Mesh(new T.SphereGeometry(1,16,12),glowM)),glow2=add(new T.Mesh(new T.SphereGeometry(1,16,12),glowM.clone()));glow2.material.opacity=.35;
  const shardM=new T.MeshBasicMaterial({color:'#bfe9ff',transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}),shards=[];
  for(let i=0;i<18;i++){const m=add(new T.Mesh(new T.OctahedronGeometry(.018,0),shardM));m.scale.set(1,2.2,1);m.userData={a:Math.random()*6.28,r:.25+Math.random()*.25,y:(Math.random()-.5)*.5,sp:1.5+Math.random()*2};shards.push(m)}
  const bigM=new T.MeshBasicMaterial({color:'#9fe0ff',transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});
  const big=new T.Group();{const c=new T.Mesh(new T.ConeGeometry(.07,.5,6),bigM);c.position.y=.25;big.add(c);const s=new T.Mesh(new T.CylinderGeometry(.03,.012,1.2,6),bigM);s.position.y=-.6;big.add(s)}add(big);
  const ring=add(new T.Mesh(new T.TorusGeometry(1,.04,6,40),new T.MeshBasicMaterial({color:'#bfe9ff',transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false})));
  const tip=v(),dir=v(),bp=v(),bd=v(),hips0=v(),hipsW=v(),ft=v(),pole=v(),fw=v(),side=v(),up=new T.Vector3(0,1,0);
  let t=0,fired=false;const DUR=4.2;
  const ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
  function reset(){t=0;fired=false;[glow,glow2,big,ring,...shards].forEach(o=>o.visible=false)}
  // 毎コマ:ミキサーのあとに呼ぶ。s=かまえの深さ(0〜1)と、弓へのたのみ(ctl)を返す
  function update(dt,idleAct,bowF){
    t+=dt;if(t>DUR){reset()}
    const s=ss(0,.6,t)*(1-ss(2.9,3.5,t));idleAct.setEffectiveWeight(1-s);aimS.setEffectiveWeight(s);
    return {s,ctl:{draw:ss(.65,1.2,t),arrow:t>.6&&t<2.3,fire:t>=2.3&&!fired?(fired=true):false}}}
  // ミキサーの結果の上に、腰を下げて脚を曲げる
  function pose(s){if(s<.001)return;g.scene.updateMatrixWorld(true);
    bone.Hips.getWorldPosition(hips0);bone.Hips.getWorldQuaternion(hq);fw.set(0,0,1);side.set(1,0,0);
    hipsW.copy(hips0);hipsW.y+=(.66-hips0.y)*s;tmp.copy(hipsW);bone.Hips.parent.worldToLocal(tmp);bone.Hips.position.lerp(tmp,1);bone.Hips.updateMatrixWorld(true);
    // 左足(前):矢の向きへ大きく出して伸ばす。右足(後ろ):体の下で深く曲げる
    ft.set(hipsW.x+.06,.085,hipsW.z+.62);pole.set(-.7,.25,.3);ik('Left',ft,pole,s);
    ft.set(hipsW.x-.10,.085,hipsW.z-.16);pole.set(-.55,0,.85);ik('Right',ft,pole,s)}
  // 光と氷
  function fx(dt,bowF,s){
    if(!bowF.tip)return;bowF.tip(tip);bowF.dir(dir);
    const c=ss(1.2,2.25,t)*(t<2.3?1:0);
    glow.visible=glow2.visible=c>.01;glow.position.copy(tip);glow2.position.copy(tip);glow.scale.setScalar(.02+.06*c+.01*Math.sin(t*40)*c);glow2.scale.setScalar(.05+.16*c);
    shards.forEach((m,i)=>{const u=m.userData;const k=ss(1.0+i*.02,2.2,t);m.visible=t>1.0&&t<2.3;u.a+=dt*u.sp;const r=u.r*(1-.8*k);
      m.position.set(tip.x+Math.cos(u.a)*r,tip.y+u.y*(1-k)+Math.sin(u.a*1.3)*r*.3,tip.z+Math.sin(u.a)*r);m.rotation.set(u.a,u.a*.7,0)});
    if(t>=2.3&&t<2.95){const k=(t-2.3)/.65;if(!big.visible){bp.copy(tip);bd.copy(dir);big.visible=ring.visible=true}
      big.position.copy(bp).addScaledVector(bd,k*9);big.quaternion.setFromUnitVectors(up,bd);big.scale.setScalar(1+k*.6);bigM.opacity=.9*(1-k*.6);
      ring.position.copy(bp).addScaledVector(bd,.15);ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),bd);ring.scale.setScalar(.1+k*1.1);ring.material.opacity=.8*(1-k)}
    else{big.visible=false;ring.visible=false}}
  return {update,pose,fx,reset,aimS}
}
