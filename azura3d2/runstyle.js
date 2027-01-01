// 走りを見本(mihon/run_ken.gif)に寄せる:上半身を前へ倒し、弓を持つ左腕の振りを小さくして体の前で持つ
export function makeRun(T,g,bone){
  const clip=T.AnimationClip.findByName(g.animations,'Running');const avg={};
  for(const n of['LeftArm','LeftForeArm','LeftHand']){const b=bone[n];if(!b)continue;const tr=clip.tracks.find(t=>t.name===b.name+'.quaternion');if(!tr)continue;
    const v=tr.values,s=new T.Vector4(),f=new T.Vector4(v[0],v[1],v[2],v[3]);for(let i=0;i<v.length;i+=4){const q=new T.Vector4(v[i],v[i+1],v[i+2],v[i+3]);if(q.dot(f)<0)q.multiplyScalar(-1);s.add(q)}
    s.normalize();avg[n]=new T.Quaternion(s.x,s.y,s.z,s.w)}
  const q1=new T.Quaternion(),q2=new T.Quaternion(),ax=new T.Vector3();
  function lean(b,deg){bone.Hips.getWorldQuaternion(q1);ax.set(1,0,0).applyQuaternion(q1);q2.setFromAxisAngle(ax,deg*Math.PI/180);b.getWorldQuaternion(q1);q1.premultiply(q2);b.parent.getWorldQuaternion(q2);b.quaternion.copy(q2.invert().multiply(q1));b.updateMatrixWorld(true)}
  return function(rw){if(rw<.001)return;
    for(const n in avg)bone[n].quaternion.slerp(avg[n],.75*rw);
    g.scene.updateMatrixWorld(true);lean(bone.Spine,11*rw);lean(bone.Spine1,5*rw);lean(bone.Neck||bone.Head,-8*rw)}
}
