// 弓の持ち方と、弓の構えでの矢・弦の動き
// w=1 は弓の構え(手に付いた向き)、w=0 は待機などで手に握って持つ
// 構えでは:矢をつがえて弦を右手まで引く → 放つ(弦がふるえ、矢が飛ぶ)→ 次の矢、をくり返す
export function makeBow(T,g,bone){
  const bowN=g.scene.getObjectByName('part_bow');if(!bowN)return()=>{};
  const base={p:bowN.position.clone(),q:bowN.quaternion.clone()};
  const FG=[];for(const f of['Index','Middle','Ring','Pinky'])[1,2,3].forEach(i=>{const b=bone['LeftHand'+f+i];if(b)FG.push([b,i==1?1.05:i==2?1.25:.9])});
  const ZA=new T.Vector3(0,0,1),UP=new T.Vector3(0,1,0),qz=new T.Quaternion(),qa=new T.Quaternion(),qc=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),
    a=new T.Vector3(),b=new T.Vector3(),y=new T.Vector3(),x=new T.Vector3(),z=new T.Vector3(),M=new T.Matrix4();
  // 弦の両端(弓の中の位置)を、元の弦から取る
  const st=bowN.getObjectByName('part_string');let sm=null;st&&st.traverse(o=>{if(o.isMesh)sm=o});
  const tipA=new T.Vector3(),tipB=new T.Vector3();
  if(sm){bowN.updateMatrixWorld(true);const inv=new T.Matrix4().copy(bowN.matrixWorld).invert(),P=sm.geometry.attributes.position,n=P.count,v=new T.Vector3();
    for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(sm.matrixWorld).applyMatrix4(inv);(i<n/2?tipA:tipB).add(v)}tipA.divideScalar(n/2);tipB.divideScalar(n/2);st.visible=false}
  const rest=tipA.clone().add(tipB).multiplyScalar(.5);
  // 動く弦:2本の細い円柱(上の先→引く点→下の先)
  const sMat=new T.MeshBasicMaterial({color:'#eef4ff'}),cyl=new T.CylinderGeometry(.0016,.0016,1,5);
  const s1=new T.Mesh(cyl,sMat),s2=new T.Mesh(cyl,sMat);s1.frustumCulled=s2.frustumCulled=false;bowN.add(s1,s2);
  // 矢:銀の柄、青い水晶のやじり、青い羽
  const arrow=new T.Group(),AL=.78;{const sh=new T.Mesh(new T.CylinderGeometry(.0045,.0045,AL,6),new T.MeshToonMaterial({color:'#d9dee8'}));sh.position.y=AL/2;arrow.add(sh);
    const hd=new T.Mesh(new T.ConeGeometry(.013,.06,4),new T.MeshToonMaterial({color:'#5fb4ff',emissive:'#1d4d8a'}));hd.position.y=AL+.025;arrow.add(hd);
    const fm=new T.MeshToonMaterial({color:'#2f6fd6',side:T.DoubleSide});for(let k=0;k<3;k++){const f=new T.Mesh(new T.PlaneGeometry(.028,.09),fm);f.position.set(Math.cos(k*2.094)*.014,.07,Math.sin(k*2.094)*.014);f.rotation.y=-k*2.094;arrow.add(f)}}
  arrow.traverse(o=>o.frustumCulled=false);bowN.add(arrow);arrow.visible=false;
  const nock=new T.Vector3(),hand=new T.Vector3(),dir=new T.Vector3(),fly=new T.Vector3(),flyD=new T.Vector3();let tc=0,vib=0;const aimD=new T.Vector3(-1,0,0);
  function seg(m,p0,p1){m.position.copy(p0).add(p1).multiplyScalar(.5);dir.subVectors(p1,p0);const L=dir.length();m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(UP,dir.divideScalar(L||1))}
  const CY=2.6,DRAW=.55,REL=1.9;
  const qr=new T.Quaternion(),xr=new T.Vector3(),yr=new T.Vector3(),zr=new T.Vector3();
  const f=function(w,dt=0,ctl=null,rw=0){
    bowN.position.copy(base.p);bowN.quaternion.copy(base.q);
    const c=1-w;
    if(w<.999){
      for(const[bn,k]of FG){qz.setFromAxisAngle(ZA,k*c);bn.quaternion.multiply(qz)}
      g.scene.updateMatrixWorld(true);bowN.getWorldQuaternion(qa);
      bone.Hips.getWorldQuaternion(q1);x.set(0,0,1).applyQuaternion(q1);x.y=0;x.normalize();y.copy(UP).addScaledVector(x,.45).normalize();x.set(0,0,-1).applyQuaternion(q1);
      x.addScaledVector(y,-x.dot(y)).normalize();z.crossVectors(x,y);
      M.makeBasis(x,y,z);qc.setFromRotationMatrix(M);
      // 走るときは体の前で横に寝かせて持つ(前の先を少し上げ、弦は上)
      if(rw>.001){bone.Hips.getWorldQuaternion(q1);yr.set(0,0,1).applyQuaternion(q1);yr.y=0;yr.normalize().addScaledVector(UP,.35).normalize();xr.copy(UP).addScaledVector(yr,-UP.dot(yr)).normalize();zr.crossVectors(xr,yr);M.makeBasis(xr,yr,zr);qr.setFromRotationMatrix(M);qc.slerp(qr,rw)}
      qc.slerp(qa,w);bowN.parent.getWorldQuaternion(q2);bowN.quaternion.copy(q2.invert().multiply(qc));
      bone.LeftHandMiddle1.getWorldPosition(a);bone.LeftHandThumb1.getWorldPosition(b);a.lerp(b,.5);
      bowN.getWorldPosition(b);b.lerp(a,c);bowN.parent.worldToLocal(b);bowN.position.copy(b)}
    g.scene.updateMatrixWorld(true);
    // 構えのときだけ矢を引いて放つ
    bone.RightHandMiddle1.getWorldPosition(hand).lerp(bone.RightHandThumb1.getWorldPosition(a),.5);bowN.worldToLocal(hand);
    if(ctl){ // ため攻撃から引き具合をもらう
      if(ctl.fire)vib=1;vib*=Math.exp(-dt*9);tc+=dt;
      nock.copy(rest).lerp(hand,ctl.arrow?ctl.draw:0).addScaledVector(dir.set(1,0,0),.012*vib*Math.sin(tc*90));seg(s1,tipA,nock);seg(s2,nock,tipB);
      arrow.visible=ctl.arrow&&ctl.draw>.02;if(arrow.visible){dir.subVectors(new T.Vector3(0,0,0),nock).normalize();arrow.position.copy(nock);arrow.quaternion.setFromUnitVectors(UP,dir);aimD.copy(dir)}
      g.scene.updateMatrixWorld(true);return}
    const aim=w>.9;if(aim)tc=(tc+dt)%CY;else{tc=0;vib=0}
    if(aim&&tc<REL){const k=Math.min(1,tc/DRAW),e=k*k*(3-2*k);nock.copy(rest).lerp(hand,e)}
    else{if(aim&&tc-dt<REL)vib=1;vib*=Math.exp(-dt*9);nock.copy(rest).addScaledVector(dir.set(1,0,0),.012*vib*Math.sin(tc*90))}
    seg(s1,tipA,nock);seg(s2,nock,tipB);
    if(aim&&tc<REL){arrow.visible=tc>.05;dir.subVectors(new T.Vector3(0,0,0),nock).normalize();arrow.position.copy(nock);arrow.quaternion.setFromUnitVectors(UP,dir);fly.copy(nock);flyD.copy(dir)}
    else if(aim&&tc<REL+.4){arrow.visible=true;fly.addScaledVector(flyD,dt*22);arrow.position.copy(fly);arrow.quaternion.setFromUnitVectors(UP,flyD)}
    else arrow.visible=false;
    g.scene.updateMatrixWorld(true)};
  // 矢の先と向き(世界の座標)
  f.tip=o=>{o.set(0,AL+.03,0);if(arrow.visible)return arrow.localToWorld(o);o.set(0,0,0).addScaledVector(aimD,.35);return bowN.localToWorld(o)};
  f.dir=o=>{const q0=new T.Quaternion();bowN.getWorldQuaternion(q0);return o.copy(aimD).applyQuaternion(q0).normalize()};
  return f
}
