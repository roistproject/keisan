// 弓の持ち方。w=1 は弓の構え(手に付いた向き)、w=0 は待機などで手に握って持つ
// 待機などでは指を握り、こぶしの中に握りが来るように置く。弓は縦に立てて上を少し前へ傾け、弦は後ろ(正面から正面の絵が見える)
export function makeBow(T,g,bone){
  const bowN=g.scene.getObjectByName('part_bow');if(!bowN)return()=>{};
  const base={p:bowN.position.clone(),q:bowN.quaternion.clone()};
  const FG=[];for(const f of['Index','Middle','Ring','Pinky'])[1,2,3].forEach(i=>{const b=bone['LeftHand'+f+i];if(b)FG.push([b,i==1?1.05:i==2?1.25:.9])});
  const ZA=new T.Vector3(0,0,1),UP=new T.Vector3(0,1,0),qz=new T.Quaternion(),qa=new T.Quaternion(),qc=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),
    a=new T.Vector3(),b=new T.Vector3(),y=new T.Vector3(),x=new T.Vector3(),z=new T.Vector3(),M=new T.Matrix4();
  return function(w){
    bowN.position.copy(base.p);bowN.quaternion.copy(base.q);if(w>.999)return;const c=1-w;
    for(const[bn,k]of FG){qz.setFromAxisAngle(ZA,k*c);bn.quaternion.multiply(qz)}
    g.scene.updateMatrixWorld(true);bowN.getWorldQuaternion(qa);
    bone.Hips.getWorldQuaternion(q1);x.set(0,0,1).applyQuaternion(q1);x.y=0;x.normalize();y.copy(UP).addScaledVector(x,.45).normalize();x.set(0,0,-1).applyQuaternion(q1);x.addScaledVector(y,-x.dot(y)).normalize();z.crossVectors(x,y);
    M.makeBasis(x,y,z);qc.setFromRotationMatrix(M).slerp(qa,w);bowN.parent.getWorldQuaternion(q2);bowN.quaternion.copy(q2.invert().multiply(qc));
    bone.LeftHandMiddle1.getWorldPosition(a);bone.LeftHandThumb1.getWorldPosition(b);a.lerp(b,.5);
    bowN.getWorldPosition(b);b.lerp(a,c);bowN.parent.worldToLocal(b);bowN.position.copy(b);g.scene.updateMatrixWorld(true)}
}
