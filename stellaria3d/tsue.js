// 天球儀の杖。makeTsue(T) → {root, spin(秒), H:長さなど}。原点=握る所、上=+Y
// k: ''=金と銀、'a'=枝が抱える、'b'=三日月の枝、'c'=2本よりの枝、'd'=Geminiの絵(三日月+金のつる+宝石)
export function makeTsue(T,k=''){
const root=new T.Group(),LOW=1.13,UP=k=='d'||k=='m'?.166:k?.162:.50,R=k=='m'?.172:k=='d'?.162:k?.175:.150;   // 握る所から下端、輪の土台まで、いちばん外の輪の半径
// 金属の見え方(アニメ風の縦すじの光)
const mat=stops=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=1-(y+.5)/n*2,k=u*.86-v*.42;let i=0;while(i<stops.length-2&&k>stops[i+1][0])i++;const[a,A]=stops[i],[b,B]=stops[i+1],t=Math.max(0,Math.min(1,(k-a)/(b-a))),s=t*t*(3-2*t),o=(y*n+x)*4,l=1+v*.10;for(let j=0;j<3;j++)d.data[o+j]=Math.min(255,(A[j]+(B[j]-A[j])*s)*l);d.data[o+3]=255}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshMatcapMaterial({matcap:t})};
const gold=mat([[-1,[150,88,30]],[-.72,[214,146,52]],[-.45,[255,214,120]],[-.33,[255,246,205]],[-.2,[246,186,82]],[.15,[212,138,46]],[.45,[140,78,28]],[.62,[118,62,26]],[.8,[206,134,54]],[1,[236,176,86]]]);
const silver=mat([[-1,[128,126,160]],[-.6,[196,196,220]],[-.38,[255,255,255]],[-.15,[226,226,242]],[.2,[184,184,212]],[.5,[128,126,164]],[.75,[176,172,208]],[1,[222,220,240]]]);
const line=new T.MeshBasicMaterial({color:'#3a2114',side:T.BackSide});
const inkOf=(g,w)=>{const m=line.clone();m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w.toFixed(5)};`)};return new T.Mesh(g,m)};
const add=(p,g,m,w=.0016)=>{const a=new T.Mesh(g,m);a.frustumCulled=false;p.add(a);if(w){const i=inkOf(g,w);i.userData.w=w;i.frustumCulled=false;p.add(i)}return a};
const lathe=(p,q,m,seg=28)=>{q=q.slice().sort((a,b)=>a[1]-b[1]);const c=new T.CatmullRomCurve3(q.map(([r,y])=>new T.Vector3(r,y,0)),false,'centripetal');return add(p,new T.LatheGeometry((q.length<5?c.points:c.getPoints(q.length*4)).map(v=>new T.Vector2(Math.max(v.x,.0001),v.y)),seg),m)};
let sage=null,sagari=[],lamp=null;const g1p=new T.Group();
if(!k){// 柄(銀)
lathe(root,[[.0112,-LOW+.30],[.0118,-.2],[.0118,.2],[.0112,UP-.155]],silver);
// 上の細工(金)
lathe(root,[[.0135,UP-.170],[.021,UP-.166],[.0225,UP-.158],[.017,UP-.150],[.0165,UP-.128],[.024,UP-.120],[.027,UP-.113],[.019,UP-.104],[.0155,UP-.085],[.0165,UP-.066],[.026,UP-.055],[.030,UP-.048],[.020,UP-.038],[.013,UP-.020],[.0125,UP-.008],[.018,UP+.002],[.012,UP+.012],[0,UP+.014]],gold);
// 下の細工と石突き
const B=-LOW;lathe(root,[[.0130,B+.318],[.020,B+.314],[.0215,B+.306],[.0165,B+.298],[.0155,B+.272],[.021,B+.262],[.033,B+.252],[.034,B+.246],[.021,B+.238],[.0155,B+.215],[.0165,B+.196],[.031,B+.183],[.0325,B+.177],[.020,B+.168],[.0145,B+.146],[.0155,B+.130],[.027,B+.118],[.028,B+.112],[.018,B+.104],[.013,B+.086],[.020,B+.074],[.0205,B+.068],[.0145,B+.058],[0,B]],gold);
// 細工から出る小さな腕(先に玉)
const arm=(p,y,a,r,h)=>{const c=new T.QuadraticBezierCurve3(new T.Vector3(.014,y,0),new T.Vector3(r*.95,y-.004,0),new T.Vector3(r,y+h,0)),g=new T.Group();g.rotation.y=a;add(g,new T.TubeGeometry(c,10,.0032,7),gold,.0013);const s=new T.SphereGeometry(.0065,10,8);s.translate(r,y+h+.003,0);add(g,s,gold,.0013);p.add(g)};
for(let i=0;i<4;i++){arm(root,UP-.100,i*Math.PI/2+.4,.046,.026);arm(root,UP-.028,i*Math.PI/2+1.2,.040,.022)}
for(let i=0;i<3;i++)arm(root,B+.200,i*Math.PI*2/3,.044,.030);
}else ki();
// 天球儀
const orb=new T.Group();orb.position.y=UP+.008+R;root.add(orb);
const band=(r,w,t,stud)=>{const h=w/2,q=[[r-t,-h],[r,-h],[r,h],[r-t,h],[r-t,-h]].map(a=>new T.Vector2(...a)),pt=[];for(let i=0;i<4;i++)pt.push(q[i].clone(),q[i+1].clone());const g=new T.Group();   // 角のはっきりした平たい輪
const G=new T.BufferGeometry(),P=[],N=[],I=[],n=72,nr=[[0,-1],[1,0],[0,1],[-1,0]];for(let f=0;f<4;f++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const v of[pt[f*2],pt[f*2+1]]){P.push(v.x*c,v.y,v.x*s);N.push(nr[f][0]*c,nr[f][1],nr[f][0]*s)}if(i<n){const b=(f*(n+1)+i)*2;I.push(b,b+2,b+1,b+1,b+2,b+3)}}
G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setIndex(I);G.computeBoundingSphere();const m=gold.clone();m.side=T.DoubleSide;add(g,G,m,0);
const o=.0016,G2=new T.BufferGeometry(),P2=[];for(let i=0;i<P.length;i+=3){const l=Math.hypot(P[i],P[i+2]),e=l>r-t/2?1:-1,k=(l+e*o)/l;P2.push(P[i]*k,P[i+1]+Math.sign(P[i+1])*o,P[i+2]*k)}G2.setAttribute('position',new T.Float32BufferAttribute(P2,3));G2.setIndex(I);const L=line.clone();L.side=T.FrontSide;g.add(new T.Mesh(G2,L));
for(let i=0;i<stud;i++){const s=new T.SphereGeometry(.0032,8,6),a=(i+.5)/stud*Math.PI*2;s.translate(Math.cos(a)*r,0,Math.sin(a)*r);add(g,s,gold,.0009)}return g};
// 輪の先の飾り(とがった星)
const fin=(p,a,r)=>{const g=new T.Group();const q=(x,y,z)=>{const o=new T.OctahedronGeometry(1,0);o.scale(x,y,z);return o};const A=q(.034,.0065,.0065);A.translate(r+.024,0,0);const B1=q(.0065,.022,.0055);B1.translate(r+.020,0,0);const C=q(.0055,.0055,.016);C.translate(r+.020,0,0);for(const o of[A,B1,C]){o.computeVertexNormals();add(g,o,gold,.0014)}g.rotation.y=a;p.add(g)};
const g1=new T.Group(),g2=new T.Group(),g3=new T.Group(),g4=new T.Group();orb.add(g1,g2,g3,g4);g1.add(g1p);
const b1=band(R,.024,.007,20);b1.rotation.x=Math.PI/2;if(!k)for(const a of[0,Math.PI,-Math.PI/2])fin(b1,a,R);g1.add(b1);                       // たての大きな輪
const b2=band(R*.90,.020,.006,18);b2.rotation.set(1.25,0,.5);if(k!='d'&&k!='m')fin(b2,.6,R*.90);if(k!='d'&&k!='m')fin(b2,.6+Math.PI,R*.90);g2.add(b2);     // ななめの輪
const b3=band(R*.79,.016,.0055,14);b3.rotation.set(.30,0,-.45);g3.add(b3);
const b4=band(R*.66,.012,.005,0);b4.rotation.set(1.0,.4,.9);g4.add(b4);
// 軸と光る玉
const ax=new T.CylinderGeometry(.0028,.0028,R*2-.01,8);add(orb,ax,gold,.0011);
const core=new T.Mesh(new T.SphereGeometry(R*.40,32,24),new T.ShaderMaterial({uniforms:{t:{value:0},k:{value:1}},vertexShader:'varying vec3 n;varying vec3 v;varying vec3 p;void main(){p=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
fragmentShader:'uniform float t,k;varying vec3 n;varying vec3 v;varying vec3 p;void main(){float f=clamp(dot(n,v),0.,1.);float a=atan(p.z,p.x)+t*.35;float w=smoothstep(.06,.02,abs(fract(a*6./6.2831853)-.5))*step(abs(p.y),.93)+smoothstep(.05,.02,abs(abs(p.y)-.45));vec3 c=mix(vec3(.93,.55,.16),vec3(1.,.86,.46),smoothstep(.05,.62,f));c=mix(c,vec3(1.,.985,.88),smoothstep(.62,.97,f));c=mix(c,vec3(.86,.50,.16),clamp(w,0.,1.)*.55*(1.-smoothstep(.7,.98,f)));gl_FragColor=vec4(c*mix(1.,1.06,k),1.);\\n#include <colorspace_fragment>\\n}'.replace(/\\\\n/g,'\n').replace(/\\n/g,'\n')}));
orb.add(core);
const tex=dr=>{const c=document.createElement('canvas');c.width=c.height=256;dr(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const halo=new T.Sprite(new T.SpriteMaterial({map:tex(g=>{const r=g.createRadialGradient(128,128,8,128,128,128);r.addColorStop(0,'rgba(255,246,205,.95)');r.addColorStop(.25,'rgba(255,214,120,.55)');r.addColorStop(.6,'rgba(255,186,80,.16)');r.addColorStop(1,'rgba(255,180,70,0)');g.fillStyle=r;g.fillRect(0,0,256,256)}),transparent:true,depthWrite:false}));halo.scale.setScalar(R*2.7);orb.add(halo);
const flare=new T.Sprite(new T.SpriteMaterial({map:tex(g=>{g.translate(128,128);g.fillStyle='rgba(255,253,235,1)';for(const[n,L,w]of[[4,124,9],[4,58,7]]){g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n+(L<100?Math.PI/4:0),r=i%2?w:L;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}}),transparent:true,depthWrite:false,depthTest:false}));flare.scale.setScalar(R*1.1);orb.add(flare);

// 木の杖
function ki(){const V=(x,y,z=0)=>new T.Vector3(x,y,z),cv=document.createElement('canvas');cv.width=256;cv.height=1024;const g=cv.getContext('2d');let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#fff';g.fillRect(0,0,256,1024);
for(let i=0;i<120;i++){const x=rn()*256,y=rn()*1024,l=90+rn()*330,a=rn();g.strokeStyle=a<.62?`rgba(92,52,40,${.18+rn()*.42})`:`rgba(255,236,196,${.3+rn()*.4})`;g.lineWidth=1+rn()*4.5;for(const o of[-256,0,256])for(const q of[-1024,0]){g.beginPath();g.moveTo(x+o,y+q);g.bezierCurveTo(x+o+rn()*0+10,y+q+l*.3,x+o-12,y+q+l*.7,x+o+4,y+q+l);g.stroke()}}
const mp=new T.CanvasTexture(cv);mp.colorSpace=T.SRGBColorSpace;mp.wrapS=mp.wrapT=T.RepeatWrapping;mp.anisotropy=8;
let wood=mat([[-1,[150,96,66]],[-.55,[196,138,92]],[-.3,[232,184,128]],[-.05,[206,150,100]],[.3,[158,104,74]],[.6,[104,64,58]],[.85,[122,80,72]],[1,[150,104,86]]]);wood.map=mp;
// 太さの変わる枝。r(t)=太さ、しわと節つき
const eda=(c,r,o={})=>{const n=o.n||90,m=o.m||12,fr=c.computeFrenetFrames(n,false),L=c.getLength(),P=[],U=[],I=[],q=V(),d=V(),ph=rn()*9;for(let i=0;i<=n;i++){const t=i/n;c.getPointAt(t,q);const w=r(t)*(1+.10*Math.sin(t*L*46+ph)+.06*Math.sin(t*L*97+ph*2));for(let j=0;j<=m;j++){const a=j/m*Math.PI*2,b=w*(o.rib?1+.075*Math.sin(a*3+t*L*13+ph)+.055*Math.abs(Math.sin(a*3.5-t*L*9+Math.sin(t*L*21)))-.03:1+.13*Math.sin(a*3+t*L*20+ph)+.05*Math.sin(a*5-t*L*31));d.copy(fr.normals[i]).multiplyScalar(Math.cos(a)*b).addScaledVector(fr.binormals[i],Math.sin(a)*b).add(q);P.push(d.x,d.y,d.z);U.push(j/m+t*L*1.2,t*L*2.2);if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}}
const e=P.length/3;for(const[i,s]of[[0,-1],[n,1]]){c.getPointAt(i/n,q);const f=fr.tangents[i],w=r(i/n);P.push(q.x+f.x*s*w,q.y+f.y*s*w,q.z+f.z*s*w);U.push(0,0);const z=P.length/3-1,b=i*(m+1);for(let j=0;j<m;j++)s<0?I.push(z,b+j+1,b+j):I.push(z,b+j,b+j+1)}
const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const N=G.attributes.normal;for(let i=0;i<=n;i++){const a=i*(m+1),b=a+m,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return add(root,G,wood,o.ink||.0016)};
const S=(...p)=>new T.CatmullRomCurve3(p,false,'centripetal'),B=-LOW,cy=UP+.008+R,le=(a,b,t)=>a+(b-a)*t;
const hosi=(x,y,z,r,rz=0,to=root)=>{const q=[],pt=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,l=i%2?r*.45:r;pt.push([Math.sin(a)*l,Math.cos(a)*l,0])}for(let i=0;i<10;i++){const a=pt[i],b=pt[(i+1)%10];q.push(0,0,r*.32,...b,...a,0,0,-r*.32,...a,...b)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(q,3));G.computeVertexNormals();G.rotateZ(rz);G.translate(x,y,z);const m=add(to,G,gold,0),o=G.clone();o.translate(-x,-y,-z);o.scale(1.16,1.16,1.3);o.translate(x,y,z);to.add(new T.Mesh(o,line));return m};
const wa=(y,r,x=0,z=0)=>{const a=[[r*.8,y-.012],[r*1.12,y-.010],[r*1.12,y-.004],[r,y-.002],[r,y+.002],[r*1.12,y+.004],[r*1.12,y+.010],[r*.8,y+.012]].map(q=>new T.Vector2(...q)),G=new T.LatheGeometry(a,24);G.translate(x,0,z);add(root,G,gold,.0013)};
const ha=(x,y,z,r,ry,rz)=>{const G=new T.SphereGeometry(1,10,8);G.scale(r*.42,r,r*.12);G.translate(0,r,0);G.rotateZ(rz);G.rotateY(ry);G.translate(x,y,z);add(root,G,leaf,.0011)};
const leaf=mat([[-1,[70,150,120]],[-.4,[150,226,190]],[0,[104,196,158]],[.5,[52,130,116]],[1,[84,164,140]]]);

if(k=='m'){// 月のゆりかご。中心が原点、外の半径1m。H=絵の画素の位置
const Q=.0036,ZS=1.25,H=(x,y,z=0)=>V((x-355)*Q,(355-y)*Q,z);
const RT=mat([[-1,[128,78,58]],[-.6,[186,122,88]],[-.32,[226,166,124]],[-.08,[190,126,92]],[.25,[142,88,66]],[.55,[96,58,50]],[.85,[112,70,62]],[1,[138,90,76]]]);RT.map=mp;wood=RT;
const em=mat([[-1,[20,110,90]],[-.5,[70,200,160]],[-.3,[220,255,240]],[-.1,[60,186,146]],[.3,[24,130,104]],[.7,[10,82,72]],[1,[50,160,130]]]),lf=mat([[-1,[86,150,70]],[-.45,[150,206,110]],[-.2,[122,186,92]],[.25,[84,148,74]],[.7,[52,108,62]],[1,[80,140,74]]]);lf.side=T.DoubleSide;const ll=line.clone();ll.polygonOffset=true;ll.polygonOffsetFactor=2;ll.polygonOffsetUnits=500;ll.side=T.DoubleSide;

const D=Math.PI/180,A0=83*D,A1=375*D,wt=t=>.215*Math.max(0,Math.cos((t*2-1)*Math.PI/2))+.006;
class Arc extends T.Curve{getPoint(t,o=V()){const a=A0+(A1-A0)*t,r=1-wt(t);return o.set(Math.cos(a)*r,Math.sin(a)*r,0)}}
const arc=new Arc();arc.arcLengthDivisions=400;const u2t=u=>arc.getUtoTmapping(u);
{const n=260,m=36,P=[],U=[],I=[],q=V(),t=V(),e=V();for(let i=0;i<=n;i++){const u=i/n;arc.getPoint(u,q);arc.getTangent(u,t);e.set(t.y,-t.x,0);const w=wt(u);for(let j=0;j<=m;j++){const a=j/m*Math.PI*2,b=w*(1+.045*Math.sin(a*3+u*17)+.05*(Math.abs(Math.sin(a*4.0-u*15+Math.sin(u*31)*.8))-.6)+.03*Math.sin(u*47+a));P.push(q.x+e.x*Math.cos(a)*b,q.y+e.y*Math.cos(a)*b,Math.sin(a)*b*ZS);U.push(j/m*3+u*4,u*3.2);if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}}
const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const N=G.attributes.normal;for(let i=0;i<=n;i++){const a=i*(m+1),b=a+m,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
const c=V();arc.getPoint(.1,c);const p0=G.attributes.position,ii=26*(m+1);if((p0.getX(ii)-c.x)*N.getX(ii)+(p0.getY(ii)-c.y)*N.getY(ii)<0){for(let i=0;i<I.length;i+=3){const x=I[i];I[i]=I[i+1];I[i+1]=x}G.setIndex(I);for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}add(root,G,wood,.0028)}
const ko=(r,...p)=>eda(S(...p),t=>r*(1-t*.8)*Q,{n:24,m:10,rib:1,ink:.0022});
ko(18,H(212,170),H(226,142),H(240,120),H(250,97));ko(18,H(128,470),H(98,446),H(76,424),H(62,393));ko(13,H(596,440),H(618,424),H(630,410),H(636,392));ko(10,H(330,118),H(334,104),H(330,92));ko(12,H(560,515),H(590,520),H(604,508));
let li=0;const ha2=(x0,y0,x1,y1,z=0)=>{const a=H(x0,y0,z),b=H(x1,y1,z+((li++%3)-1)*.012),L=a.distanceTo(b),n=8,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,w=L*.27*Math.sin(Math.PI*u**.75)**.85,y=u*L,z=Math.sin(u*Math.PI)*L*.10;P.push(-w,y,z+w*.35, 0,y,z+.0007, w,y,z+w*.35, 0,y,z-.0012);if(i<n)for(let j=0;j<4;j++){const p=i*4+j,q=i*4+(j+1)%4;I.push(p,p+4,q,q,p+4,q+4)}}
let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);const dy=b.clone().sub(a).normalize(),dz=V(0,0,1).addScaledVector(dy,-dy.z).normalize(),dx=V().crossVectors(dy,dz);G.applyMatrix4(new T.Matrix4().makeBasis(dx,dy,dz).setPosition(a));G.computeVertexNormals();const K=G.clone();{const p=G.attributes.position,X=[],J=[];for(const[a,b]of[[0,1],[1,2],[2,3],[3,0]]){const o=X.length/3;for(let i=0;i<=n;i++)for(const c of[a,b])X.push(p.getX(i*4+c),p.getY(i*4+c),p.getZ(i*4+c));for(let i=0;i<n;i++){const k=o+i*2;J.push(k,k+2,k+1,k+1,k+2,k+3)}}G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(X,3));G.setIndex(J);G.computeVertexNormals();add(root,G,lf,0)}
const kp=K.attributes.position,kn=K.attributes.normal,mid=a.clone().lerp(b,.5);for(let i=0;i<kp.count;i++){const v=V(kp.getX(i),kp.getY(i),kp.getZ(i)),e=v.clone().sub(mid);e.addScaledVector(dz,-e.dot(dz)).normalize();kp.setXYZ(i,v.x+e.x*.0017+kn.getX(i)*.0004,v.y+e.y*.0017+kn.getY(i)*.0004,v.z+e.z*.0017+kn.getZ(i)*.0004)}root.add(new T.Mesh(K,ll))};
const F=t=>wt(t)*ZS;
for(const q of[[190,150,158,136],[188,150,190,122],[186,152,160,158,.05],[330,100,344,90],[262,168,280,152],[182,228,164,186,.16],[182,230,214,226,.18],[184,232,198,250,.18],[118,232,116,208,.10],[96,250,68,238,.08],[94,254,64,276,.08],[98,250,92,282,.10],[112,318,92,312,.24],[126,316,134,306,.25],[146,464,146,440,.27],[108,486,90,522,.18],[106,484,88,488,.18],[152,574,148,586,.10],[216,592,198,566,.20],[218,596,198,614,.18],[222,598,232,622,.18],[284,558,304,566,.26],[280,556,262,542,.26],[372,632,368,654,.06],[402,590,394,582,.24],[414,586,438,578,.24],[456,620,444,632,.10],[466,620,480,650,.08],[472,618,494,622,.08],[588,452,628,442,.12],[596,380,582,368,.05],[632,378,636,366,.0],[634,384,650,388,.0],[602,506,610,514,.06]]){// 根元を木の表面へ寄せる
let[x0,y0,x1,y1,z=0]=q;const X=(x0-355)*Q,Y=(355-y0)*Q;let a=Math.atan2(Y,X);if(a<30*D)a+=Math.PI*2;const t=Math.max(.02,Math.min(.98,(a-A0)/(A1-A0))),w=wt(t),rr=Math.hypot(X,Y),dr=Math.max(-w*.93,Math.min(w*.93,rr-(1-w))),kk=(1-w+dr)/rr,nx=X*kk/Q+355,ny=355-Y*kk/Q;z=(z>0?1:-1)*Math.sqrt(Math.max(0,1-(dr/w)**2))*w*ZS*.98;ha2(nx,ny,x1+nx-x0,y1+ny-y0,z);if(Math.abs(dr)<w*.6)ha2(nx,ny,x1+nx-x0,y1+ny-y0,-z)}
const tsuru=(c,r,t0,t1,a0,tn,w,n)=>{const p=[],q=V(),t=V(),z=V(0,0,1),e=V(),f=V();for(let i=0;i<=n;i++){const u=i/n,k=t0+(t1-t0)*u,a=a0+u*tn*Math.PI*2;c.getPointAt(k,q);c.getTangentAt(k,t);e.crossVectors(t,z).normalize();f.crossVectors(e,t);const l=r(k)*1.03+w*.35;p.push(q.clone().addScaledVector(e,Math.cos(a)*l).addScaledVector(f,Math.sin(a)*l*ZS))}const C=S(...p),G=new T.TubeGeometry(C,n*5,w,8);{const P=G.attributes.position,N=G.attributes.normal,m=9,k=n*5;for(let i=0;i<P.count;i++){const u=Math.floor(i/m)/k,s=.25+.75*Math.min(1,Math.min(u,1-u)*9);P.setXYZ(i,P.getX(i)-N.getX(i)*w*(1-s),P.getY(i)-N.getY(i)*w*(1-s),P.getZ(i)-N.getZ(i)*w*(1-s))}}add(root,G,gold,.0013)};
tsuru(arc,t=>wt(u2t(t)),.03,.97,1.2,3.2,.0115,110);tsuru(arc,t=>wt(u2t(t)),.16,.88,3.9,2.5,.0085,90);
const okta=(x,y,z,w,h,d,rz,m,i)=>{const G=new T.OctahedronGeometry(1,0);G.scale(w,h,d);G.rotateZ(rz);G.translate(x,y,z);G.computeVertexNormals();add(root,G,m,0);if(i){const O=new T.OctahedronGeometry(1,0);O.scale(w+i*1.5,h+i*1.8,d+i);O.rotateZ(rz);O.translate(x,y,z);root.add(new T.Mesh(O,line))}};
const ishi=(t,h)=>{const p=arc.getPoint(t),z=wt(t)*ZS*.985,a=A0+(A1-A0)*t+Math.PI/2;for(const s of[1,-1]){okta(p.x,p.y,s*z,h*.62,h,.022,a-Math.PI/2,gold,.0024);okta(p.x,p.y,s*(z+.012),h*.36,h*.58,.022,a-Math.PI/2,em,.001)}};
ishi(.20,.062);ishi(.335,.075);ishi(.50,.085);ishi(.665,.075);ishi(.80,.060);
for(const s of[1,-1])for(const[t,r]of[[.265,.062],[.415,.070],[.59,.066],[.735,.056]]){const p=arc.getPoint(t);hosi(p.x,p.y,s*(wt(t)*ZS+.004),r,.3)}
const by=new Map();for(const o of[...root.children]){if(!o.isMesh)continue;const w=o.userData.w||0,M=w?line:o.material;if(!by.has(M))by.set(M,[]);by.get(M).push([o.geometry,w]);root.remove(o)}
for(const[M,l]of by){const P=[],N=[],UV=[];for(let[G,w]of l){if(G.index)G=G.toNonIndexed();const p=G.attributes.position,n=G.attributes.normal||(G.computeVertexNormals(),G.attributes.normal),q=G.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);N.push(n.getX(i),n.getY(i),n.getZ(i));UV.push(q?q.getX(i):0,q?q.getY(i):0)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));const m=new T.Mesh(G,M);m.frustumCulled=false;root.add(m)}

// ぶら下がる小さな星と、天球儀のランプ
sagari=[];const ku=(x,y,l,r)=>{const p=new T.Group();p.position.copy(H(x,y));{let a=Math.atan2(p.position.y,p.position.x);if(a<30*D)a+=Math.PI*2;const w=wt((a-A0)/(A1-A0)),rr=p.position.length(),dr=Math.max(-w*.9,Math.min(w*.9,rr-(1-w)));p.position.multiplyScalar((1-w+dr)/rr)}const G=new T.CylinderGeometry(.0022,.0022,l*Q,6);G.translate(0,-l*Q/2,0);add(p,G,gold,.0012);const B=new T.SphereGeometry(.009,10,8);B.translate(0,-l*Q*.5,0);add(p,B,gold,.0013);hosi(0,-l*Q-r*.8,0,r,0,p);root.add(p);sagari.push(p)};
ku(249,166,24,.032);ku(588,486,46,.028);ku(180,572,26,.028);ku(98,470,34,.028);
lamp=new T.Group();lamp.position.copy(H(318,120));{const l=(230-120)*Q-R-.012;for(let i=0;i<9;i++){const G=new T.TorusGeometry(.0105,.0034,6,14);G.scale(.75,1.25,1);G.rotateY(i%2*Math.PI/2);G.translate(0,-(i+.5)*l/9,0);add(lamp,G,gold,.0013)}const W=new T.TorusGeometry(wt(.055)+.012,.008,8,24);W.rotateY(Math.PI/2);W.translate(0,wt(.055)*.6,0);add(lamp,W,gold,.0015)}root.add(lamp);
return}
if(k=='d'){const Q=R/222,H=(x,y,z=0)=>V((x-1143)*Q,cy+(437-y)*Q,z);   // H=絵の画素の位置
const RT=mat([[-1,[128,78,58]],[-.6,[186,122,88]],[-.32,[226,166,124]],[-.08,[190,126,92]],[.25,[142,88,66]],[.55,[96,58,50]],[.85,[112,70,62]],[1,[138,90,76]]]);RT.map=mp;wood=RT;
const em=mat([[-1,[20,110,90]],[-.5,[70,200,160]],[-.3,[220,255,240]],[-.1,[60,186,146]],[.3,[24,130,104]],[.7,[10,82,72]],[1,[50,160,130]]]),lf=mat([[-1,[86,150,70]],[-.45,[150,206,110]],[-.2,[122,186,92]],[.25,[84,148,74]],[.7,[52,108,62]],[1,[80,140,74]]]);lf.side=T.DoubleSide;const ll=line.clone();ll.polygonOffset=true;ll.polygonOffsetFactor=2;ll.polygonOffsetUnits=500;ll.side=T.DoubleSide;
// 三日月の幹
const mk=S(H(1128,815),H(1105,770),H(1040,712),H(942,656),H(866,556),H(828,440),H(843,325),H(894,236),H(975,170),H(1080,125),H(1190,108),H(1290,128),H(1372,172),H(1444,232)),mr=t=>{const p=[[0,34],[.05,40],[.16,52],[.30,54],[.42,49],[.55,44],[.68,36],[.80,25],[.92,12],[1,2]];let i=0;while(i<p.length-2&&t>p[i+1][0])i++;const u=(t-p[i][0])/(p[i+1][0]-p[i][0]);return(p[i][1]+(p[i+1][1]-p[i][1])*u*u*(3-2*u))*Q};
eda(mk,mr,{n:230,m:22,rib:1});
eda(S(H(1128,808),H(1160,756),H(1215,716),H(1290,686),H(1338,642),H(1368,592),H(1384,548)),t=>(27*(1-t)**.8+1.5)*Q,{n:70,m:16,rib:1});
// 小枝
const ko=(r,...p)=>eda(S(...p),t=>(r*(1-t*.82))*Q,{n:20,m:8,ink:.0013});
ko(17,H(1085,112),H(1072,82),H(1056,56),H(1052,16));ko(9,H(1058,60),H(1035,52),H(1014,56));ko(13,H(1112,100),H(1130,68),H(1166,50));ko(17,H(815,470),H(775,440),H(752,418),H(738,390));ko(11,H(1130,140),H(1160,176),H(1174,204));ko(17,H(890,225),H(905,176),H(930,148),H(947,110));ko(15,H(858,300),H(838,262),H(832,218));
// 若葉:根元→先(絵の位置)
let li=0;const ha2=(x0,y0,x1,y1,z=0)=>{const a=H(x0,y0,z),b=H(x1,y1,z+((li++%3)-1)*.012),L=a.distanceTo(b),n=8,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,w=L*.27*Math.sin(Math.PI*u**.75)**.85,y=u*L,z=Math.sin(u*Math.PI)*L*.10;P.push(-w,y,z+w*.35, 0,y,z+.0007, w,y,z+w*.35, 0,y,z-.0012);if(i<n)for(let j=0;j<4;j++){const p=i*4+j,q=i*4+(j+1)%4;I.push(p,p+4,q,q,p+4,q+4)}}
let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);const dy=b.clone().sub(a).normalize(),dz=V(0,0,1).addScaledVector(dy,-dy.z).normalize(),dx=V().crossVectors(dy,dz);G.applyMatrix4(new T.Matrix4().makeBasis(dx,dy,dz).setPosition(a));G.computeVertexNormals();const K=G.clone();{const p=G.attributes.position,X=[],J=[];for(const[a,b]of[[0,1],[1,2],[2,3],[3,0]]){const o=X.length/3;for(let i=0;i<=n;i++)for(const c of[a,b])X.push(p.getX(i*4+c),p.getY(i*4+c),p.getZ(i*4+c));for(let i=0;i<n;i++){const k=o+i*2;J.push(k,k+2,k+1,k+1,k+2,k+3)}}G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(X,3));G.setIndex(J);G.computeVertexNormals();add(root,G,lf,0)}
const kp=K.attributes.position,kn=K.attributes.normal,mid=a.clone().lerp(b,.5);for(let i=0;i<kp.count;i++){const v=V(kp.getX(i),kp.getY(i),kp.getZ(i)),e=v.clone().sub(mid);e.addScaledVector(dz,-e.dot(dz)).normalize();kp.setXYZ(i,v.x+e.x*.0017+kn.getX(i)*.0004,v.y+e.y*.0017+kn.getY(i)*.0004,v.z+e.z*.0017+kn.getZ(i)*.0004)}root.add(new T.Mesh(K,ll))};
for(const q of[[945,114,910,64],[945,116,988,68],[950,126,986,128],[902,172,852,98],[832,226,777,178],[832,226,849,190],[836,244,762,240,.01],[928,540,880,500,.040],[930,532,925,484,.040],[936,556,973,516,.040],[948,684,904,692,.034],[942,690,938,753,.034],[1258,676,1293,632,.008],[1250,682,1247,643,-.008],[1240,730,1284,766,.006],[1296,694,1320,721,-.004],[1180,762,1221,770,.012],[905,440,872,398,-.040],[860,600,820,640,-.034],[1010,150,1050,176,-.030]])ha2(...q);
// 金のつる:枝のまわりを回る
const tsuru=(c,r,t0,t1,a0,tn,w,n)=>{const p=[],q=V(),t=V(),z=V(0,0,1),e=V(),f=V();for(let i=0;i<=n;i++){const u=i/n,k=t0+(t1-t0)*u,a=a0+u*tn*Math.PI*2;c.getPointAt(k,q);c.getTangentAt(k,t);e.crossVectors(t,z).normalize();f.crossVectors(e,t);const l=r(k)*1.03+w*.35;p.push(q.clone().addScaledVector(e,Math.cos(a)*l).addScaledVector(f,Math.sin(a)*l))}const C=S(...p),G=new T.TubeGeometry(C,n*5,w,8);{const P=G.attributes.position,N=G.attributes.normal,m=9,k=n*5;for(let i=0;i<P.count;i++){const u=Math.floor(i/m)/k,s=.25+.75*Math.min(1,Math.min(u,1-u)*9);P.setXYZ(i,P.getX(i)-N.getX(i)*w*(1-s),P.getY(i)-N.getY(i)*w*(1-s),P.getZ(i)-N.getZ(i)*w*(1-s))}}add(root,G,gold,.0013)};
tsuru(mk,mr,.02,.62,.3,1.75,.0056,34);tsuru(mk,mr,.05,.93,3.3,2.6,.0050,44);
// くるっと巻いた金の先
const kuru=(...p)=>add(root,new T.TubeGeometry(S(...p),24,.0045,8),gold,.0013);
kuru(H(1010,738,.030),H(1045,742,.036),H(1082,756,.034));kuru(H(1010,738,.030),H(1016,776,.030),H(1040,794,.030),H(1056,780,.030),H(1046,768,.030));kuru(H(1070,712,.036),H(1112,690,.034),H(1140,690,.030),H(1140,706,.028),H(1128,704,.028));
// 宝石(金のひし形の台+緑の石)。表と裏
const okta=(x,y,z,w,h,d,rz,m,i)=>{const G=new T.OctahedronGeometry(1,0);G.scale(w,h,d);G.rotateZ(rz);G.translate(x,y,z);G.computeVertexNormals();add(root,G,m,0);if(i){const O=new T.OctahedronGeometry(1,0);O.scale(w+i*1.5,h+i*1.8,d+i);O.rotateZ(rz);O.translate(x,y,z);root.add(new T.Mesh(O,line))}};
const ishi=(p,w,h,z,rz=0)=>{for(const s of[1,-1]){okta(p.x,p.y,s*z,w,h,.0085,rz,gold,.0018);okta(p.x,p.y,s*(z+.0048),w*.58,h*.58,.0088,rz,em,.0007)}};
ishi(H(953,234),.0225,.0225,.034,-.1);ishi(H(858,446),.0185,.0265,.040);
for(const s of[1,-1]){const st=(x,y,r,z)=>{const p=H(x,y);hosi(p.x,p.y,s*z,r,.15)};st(805,378,.027,.040);st(870,604,.027,.041);const p=H(1076,728);okta(p.x,p.y,s*.034,.0062,.024,.006,.2,gold,.0014);okta(p.x,p.y,s*.034,.020,.0062,.006,.2,gold,.0014)}
// 首輪
const ky=H(0,812).y,kx=H(1128,0).x;{const a=[[.014,-.019],[.034,-.017],[.036,-.012],[.031,-.009],[.030,.006],[.034,.009],[.038,.013],[.037,.018],[.014,.020]].map(q=>new T.Vector2(...q)),G=new T.LatheGeometry(a,32);G.translate(kx,ky,0);add(root,G,gold,.0016)}
ishi(V(kx,ky+.008),.0165,.034,.034);
// 柄。握る所(-.09〜.03)は細くなめらかに
const y0=B+.105,e2=S(V(0,y0-.02),V(.007,B+.24,.005),V(-.012,B+.42,-.006),V(.010,B+.62,.007),V(-.006,B+.82,-.004),V(0,-.15),V(0,-.06),V(-.001,.02),V(kx,ky)),L2=e2.getLength(),r2=t=>{const y=y0-.02+t*L2;return y>-.10?.0132+Math.max(0,y+.005)*.16:.0132+.0052*Math.min(1,(-.10-y)/.10)+.0016*Math.sin(y*31)};
eda(e2,r2,{n:240,m:18,rib:1});const at=y=>(y-(y0-.02))/L2;
tsuru(e2,r2,at(B+.11),at(-.125),0,4.6,.0040,84);tsuru(e2,r2,at(B+.11),at(-.125),Math.PI,4.6,.0034,84);
{const G=new T.LatheGeometry([[.012,-.012],[.0195,-.010],[.0205,-.005],[.0175,-.002],[.0175,.002],[.0205,.005],[.0195,.010],[.012,.012]].map(q=>new T.Vector2(...q)),28);G.translate(0,-.118,0);add(root,G,gold,.0014)}
for(const[y,s]of[[-.33,1],[-.62,1],[-.47,-1]]){const p=e2.getPointAt(at(y));for(const d of[s,-s]){okta(p.x,p.y,p.z+d*.0185,.0085,.0145,.006,0,gold,.0013);okta(p.x,p.y,p.z+d*.0215,.005,.0085,.006,0,em,.0005)}}
{const F=(y,s,z)=>{const p=e2.getPointAt(at(y)),X=1143+p.x/Q,Y=437-(p.y-cy)/Q;ha2(X+s*18,Y,X+s*46,Y-26,z);ha2(X+s*18,Y+4,X+s*50,Y+8,-z)};F(-.26,1,.004);F(-.40,-1,.006);F(-.56,1,-.004);F(-.71,-1,.004);F(-.84,1,.004)}
// 石突き:木の根がつかむ金の穂先
for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.3,c=Math.cos(a),z=Math.sin(a);eda(S(V(c*.010,B+.180,z*.010),V(c*.020,B+.140,z*.020),V(c*.0275,B+.106,z*.0275),V(c*.021,B+.078,z*.021)),t=>.0078*(1-t*.6),{n:20,m:8,ink:.0013})}
{const G=new T.CylinderGeometry(.030,.0001,.098,4,1);G.rotateY(0);G.translate(0,B+.049,0);const K=G.toNonIndexed();K.computeVertexNormals();add(root,K,gold,0);const O=new T.CylinderGeometry(.0325,.0001,.106,4,1);O.translate(0,B+.049,0);root.add(new T.Mesh(O,line));const U=new T.ConeGeometry(.030,.030,4,1).toNonIndexed();U.translate(0,B+.113,0);U.computeVertexNormals();add(root,U,gold,0)}
ishi(V(0,B+.088),.010,.021,.0215);
// 先からぶら下がる星(ゆれる)
sage=new T.Group();sage.position.copy(H(1396,196));const u=y=>-(y-196)*Q;for(const y of[228,273]){const G=new T.SphereGeometry(.0082,14,10);G.translate(0,u(y),0);add(sage,G,gold,.0013)}{const G=new T.CylinderGeometry(.0016,.0016,.075,6);G.translate(0,-.036,0);add(sage,G,gold,.0010);hosi(0,u(326),0,.029,0,sage)}
root.add(sage);
// 輪の星
hosi(-R,0,0,.017,0,g1p);hosi(R,0,0,.017,0,g1p);
// 同じ材質をまとめる(軽くする)
const by=new Map();for(const o of[...root.children]){if(!o.isMesh)continue;const w=o.userData.w||0,M=w?line:o.material;if(!by.has(M))by.set(M,[]);by.get(M).push([o.geometry,w]);root.remove(o)}
for(const[M,l]of by){const P=[],N=[],UV=[];for(let[G,w]of l){if(G.index)G=G.toNonIndexed();const p=G.attributes.position,n=G.attributes.normal||(G.computeVertexNormals(),G.attributes.normal),q=G.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w);N.push(n.getX(i),n.getY(i),n.getZ(i));UV.push(q?q.getX(i):0,q?q.getY(i):0)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));const m=new T.Mesh(G,M);m.frustumCulled=false;root.add(m)}
return}
// 石突き(金)
lathe(root,[[0,B],[.0075,B+.030],[.0125,B+.052],[.019,B+.060],[.0195,B+.066],[.0135,B+.076],[.0135,B+.100],[.0185,B+.108],[.0185,B+.114],[.012,B+.120]],gold);
const kuki=(x,z,a)=>S(V(0,B+.09),V(x*.012,B+.26,z*.012),V(-x*.020,B+.46,-z*.010),V(x*.016,B+.70,z*.010),V(x*.004,-.16,0),V(0,-.05),V(0,.06),V(0,.12));
if(k=='a'){// 1本の幹から3本の枝が天球儀を抱く
eda(kuki(1,1),t=>le(.0135,.0150,t)+(t>.93?(t-.93)*.12:0),{n:170});
for(let i=0;i<3;i++){const a0=i*Math.PI*2/3+.5,p=[V(0,.085)];for(let j=0;j<=9;j++){const u=j/9,la=-Math.PI/2+.30+u*2.05,a=a0+u*1.5,r=R+.020+(u>.85?(u-.85)*.22:0);p.push(V(Math.cos(a)*Math.cos(la)*r,cy+Math.sin(la)*r,Math.sin(a)*Math.cos(la)*r))}const c=S(...p);eda(c,t=>.0125*(1-t*.72)+.001,{n:80});
const e=c.getPointAt(1),m=c.getPointAt(.56),d=m.clone().sub(V(0,cy)).normalize();eda(S(m,m.clone().addScaledVector(d,.030).add(V(0,.012)),m.clone().addScaledVector(d,.050).add(V(0,.040))),t=>.0055*(1-t*.7),{n:16,ink:.0013});hosi(e.x,e.y+.016,e.z,.017);ha(m.x+d.x*.04,m.y+.034,m.z+d.z*.04,.020,-Math.atan2(d.z,d.x),-.9);ha(c.getPointAt(.30).x*1.06,c.getPointAt(.30).y,c.getPointAt(.30).z*1.06,.017,-Math.atan2(c.getPointAt(.3).z,c.getPointAt(.3).x),-1.5)}
wa(.082,.020);wa(-.115,.0185);}
else if(k=='b'){// 幹が大きな三日月に曲がり、中に天球儀が浮く
const r0=R+.040,p=[V(0,B+.09),V(.012,B+.26,.010),V(-.018,B+.46,-.008),V(.014,B+.70,.006),V(.004,-.16),V(0,-.05),V(0,.05),V(-.018,.105)];for(let j=0;j<=12;j++){const a=-Math.PI*.60-j/12*Math.PI*1.22,r=r0+(j>9?(j-9)*.012:0);p.push(V(Math.cos(a)*r,cy+Math.sin(a)*r,Math.sin(j*.7)*.006))}
const c=S(...p),L=c.getLength();eda(c,t=>{const s=t*L;return s<1.15?.0140:.0140+.012*Math.sin(Math.min(1,(s-1.15)/(L-1.15))*Math.PI)**.8*(1-(s-1.15)/(L-1.15)*.35)-.011*Math.max(0,(s-L+.28)/.28)},{n:260});
eda(S(V(0,.075),V(.040,.125,.008),V(.100,.170,.012),V(.150,.225,.006),V(.165,.262,-.004)),t=>.0100*(1-t*.75),{n:36});hosi(.166,.284,-.004,.018,-.2);
const e=c.getPointAt(1);hosi(e.x+.004,e.y-.040,e.z,.020);add(root,(()=>{const G=new T.CylinderGeometry(.0012,.0012,.028,6);G.translate(e.x+.004,e.y-.012,e.z);return G})(),gold,.0009);
for(const[t,l,w]of[[.80,.05,.3],[.88,.040,.1]]){const m=c.getPointAt(t),d=m.clone().sub(V(0,cy)).normalize();eda(S(m,m.clone().addScaledVector(d,l*.6).add(V(0,.012)),m.clone().addScaledVector(d,l).add(V(0,.038))),q=>.007*(1-q*.75),{n:16});ha(m.x+d.x*l*.8,m.y+d.y*l*.8+.02,.004,.022,0,d.x<0?.9:-.9);ha(m.x+d.x*l*.5,m.y+d.y*l*.5+.004,-.004,.017,0,d.x<0?1.7:-1.7)}
wa(.060,.0195);wa(-.115,.0180);}
else{// 2本の枝がより合い、上で開いて天球儀をはさむ
for(const s of[1,-1]){const p=[];for(let i=0;i<=26;i++){const u=i/26,y=le(B+.085,.075,u),w=(.0085+.013*Math.sin(Math.min(1,u/.80)*Math.PI)**2*(u<.80?1:0)),a=u*Math.PI*5.2+(s<0?Math.PI:0);p.push(V(Math.cos(a)*w,y,Math.sin(a)*w))}
for(let j=1;j<=9;j++){const u=j/9,la=-Math.PI/2+.12+u*2.45,r=R+.028+(u>.8?(u-.8)*.30:0);p.push(V(s*Math.cos(la)*r,cy+Math.sin(la)*r,s*.018*Math.sin(u*6)))}
const c=S(...p),L=c.getLength();eda(c,t=>{const q=Math.max(0,(t*L-1.13)/(L-1.13));return .0098+.0045*Math.sin(q*Math.PI)-.0068*q*q},{n:240});const e=c.getPointAt(1);hosi(e.x,e.y+.018,e.z,.018,-s*.3);
const m=c.getPointAt(.84);ha(m.x+s*.010,m.y,m.z,.022,0,-s*1.0);ha(m.x+s*.008,m.y-.02,m.z,.017,0,-s*1.8);const h=new T.SphereGeometry(.011,14,10);h.translate(m.x-s*.020,cy,0)}
wa(.082,.0225);wa(-.115,.0215);wa(B+.33,.024);}
}
let s=0;if(lamp){orb.position.set(0,-(230-120)*.0036,0);lamp.add(orb)}
return{root,sagari,lamp,orb,LOW,spin(dt,pw=0){s+=dt*(1+pw*4);if(sage){sage.rotation.z=Math.sin(s*1.7)*.10;sage.rotation.x=Math.sin(s*1.3+1)*.10}g1.rotation.y=s*.25;g2.rotation.y=-s*.55;g3.rotation.set(0,s*.8,Math.sin(s*.4)*.25);g4.rotation.y=-s*1.1;core.material.uniforms.t.value=s;core.rotation.y=0;const b=.5+.5*Math.sin(s*2.1);halo.material.opacity=.62+.22*b+pw*.2;halo.scale.setScalar(R*(2.55+.25*b+pw));flare.scale.setScalar(R*(.95+.25*b+pw*.8));flare.material.rotation=Math.sin(s*.5)*.12}}}
