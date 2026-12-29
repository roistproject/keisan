// 天球儀の杖。makeTsue(T) → {root, spin(秒), H:長さなど}。原点=握る所、上=+Y
export function makeTsue(T){
const root=new T.Group(),LOW=1.13,UP=.50,R=.150;   // 握る所から下端、輪の土台まで、いちばん外の輪の半径
// 金属の見え方(アニメ風の縦すじの光)
const mat=stops=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=1-(y+.5)/n*2,k=u*.86-v*.42;let i=0;while(i<stops.length-2&&k>stops[i+1][0])i++;const[a,A]=stops[i],[b,B]=stops[i+1],t=Math.max(0,Math.min(1,(k-a)/(b-a))),s=t*t*(3-2*t),o=(y*n+x)*4,l=1+v*.10;for(let j=0;j<3;j++)d.data[o+j]=Math.min(255,(A[j]+(B[j]-A[j])*s)*l);d.data[o+3]=255}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshMatcapMaterial({matcap:t})};
const gold=mat([[-1,[150,88,30]],[-.72,[214,146,52]],[-.45,[255,214,120]],[-.33,[255,246,205]],[-.2,[246,186,82]],[.15,[212,138,46]],[.45,[140,78,28]],[.62,[118,62,26]],[.8,[206,134,54]],[1,[236,176,86]]]);
const silver=mat([[-1,[128,126,160]],[-.6,[196,196,220]],[-.38,[255,255,255]],[-.15,[226,226,242]],[.2,[184,184,212]],[.5,[128,126,164]],[.75,[176,172,208]],[1,[222,220,240]]]);
const line=new T.MeshBasicMaterial({color:'#3a2114',side:T.BackSide});
const inkOf=(g,w)=>{const m=line.clone();m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w.toFixed(5)};`)};return new T.Mesh(g,m)};
const add=(p,g,m,w=.0016)=>{const a=new T.Mesh(g,m);a.frustumCulled=false;p.add(a);if(w){const i=inkOf(g,w);i.frustumCulled=false;p.add(i)}return a};
const lathe=(p,q,m,seg=28)=>{q=q.slice().sort((a,b)=>a[1]-b[1]);const c=new T.CatmullRomCurve3(q.map(([r,y])=>new T.Vector3(r,y,0)),false,'centripetal');return add(p,new T.LatheGeometry((q.length<5?c.points:c.getPoints(q.length*4)).map(v=>new T.Vector2(Math.max(v.x,.0001),v.y)),seg),m)};
// 柄(銀)
lathe(root,[[.0112,-LOW+.30],[.0118,-.2],[.0118,.2],[.0112,UP-.155]],silver);
// 上の細工(金)
lathe(root,[[.0135,UP-.170],[.021,UP-.166],[.0225,UP-.158],[.017,UP-.150],[.0165,UP-.128],[.024,UP-.120],[.027,UP-.113],[.019,UP-.104],[.0155,UP-.085],[.0165,UP-.066],[.026,UP-.055],[.030,UP-.048],[.020,UP-.038],[.013,UP-.020],[.0125,UP-.008],[.018,UP+.002],[.012,UP+.012],[0,UP+.014]],gold);
// 下の細工と石突き
const B=-LOW;lathe(root,[[.0130,B+.318],[.020,B+.314],[.0215,B+.306],[.0165,B+.298],[.0155,B+.272],[.021,B+.262],[.033,B+.252],[.034,B+.246],[.021,B+.238],[.0155,B+.215],[.0165,B+.196],[.031,B+.183],[.0325,B+.177],[.020,B+.168],[.0145,B+.146],[.0155,B+.130],[.027,B+.118],[.028,B+.112],[.018,B+.104],[.013,B+.086],[.020,B+.074],[.0205,B+.068],[.0145,B+.058],[0,B]],gold);
// 細工から出る小さな腕(先に玉)
const arm=(p,y,a,r,h)=>{const c=new T.QuadraticBezierCurve3(new T.Vector3(.014,y,0),new T.Vector3(r*.95,y-.004,0),new T.Vector3(r,y+h,0)),g=new T.Group();g.rotation.y=a;add(g,new T.TubeGeometry(c,10,.0032,7),gold,.0013);const s=new T.SphereGeometry(.0065,10,8);s.translate(r,y+h+.003,0);add(g,s,gold,.0013);p.add(g)};
for(let i=0;i<4;i++){arm(root,UP-.100,i*Math.PI/2+.4,.046,.026);arm(root,UP-.028,i*Math.PI/2+1.2,.040,.022)}
for(let i=0;i<3;i++)arm(root,B+.200,i*Math.PI*2/3,.044,.030);
// 天球儀
const orb=new T.Group();orb.position.y=UP+.008+R;root.add(orb);
const band=(r,w,t,stud)=>{const h=w/2,q=[[r-t,-h],[r,-h],[r,h],[r-t,h],[r-t,-h]].map(a=>new T.Vector2(...a)),pt=[];for(let i=0;i<4;i++)pt.push(q[i].clone(),q[i+1].clone());const g=new T.Group();   // 角のはっきりした平たい輪
const G=new T.BufferGeometry(),P=[],N=[],I=[],n=72,nr=[[0,-1],[1,0],[0,1],[-1,0]];for(let f=0;f<4;f++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const v of[pt[f*2],pt[f*2+1]]){P.push(v.x*c,v.y,v.x*s);N.push(nr[f][0]*c,nr[f][1],nr[f][0]*s)}if(i<n){const b=(f*(n+1)+i)*2;I.push(b,b+2,b+1,b+1,b+2,b+3)}}
G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setIndex(I);G.computeBoundingSphere();const m=gold.clone();m.side=T.DoubleSide;add(g,G,m,0);
const o=.0016,G2=new T.BufferGeometry(),P2=[];for(let i=0;i<P.length;i+=3){const l=Math.hypot(P[i],P[i+2]),e=l>r-t/2?1:-1,k=(l+e*o)/l;P2.push(P[i]*k,P[i+1]+Math.sign(P[i+1])*o,P[i+2]*k)}G2.setAttribute('position',new T.Float32BufferAttribute(P2,3));G2.setIndex(I);const L=line.clone();L.side=T.FrontSide;g.add(new T.Mesh(G2,L));
for(let i=0;i<stud;i++){const s=new T.SphereGeometry(.0032,8,6),a=(i+.5)/stud*Math.PI*2;s.translate(Math.cos(a)*r,0,Math.sin(a)*r);add(g,s,gold,.0009)}return g};
// 輪の先の飾り(とがった星)
const fin=(p,a,r)=>{const g=new T.Group();const q=(x,y,z)=>{const o=new T.OctahedronGeometry(1,0);o.scale(x,y,z);return o};const A=q(.034,.0065,.0065);A.translate(r+.024,0,0);const B1=q(.0065,.022,.0055);B1.translate(r+.020,0,0);const C=q(.0055,.0055,.016);C.translate(r+.020,0,0);for(const o of[A,B1,C]){o.computeVertexNormals();add(g,o,gold,.0014)}g.rotation.y=a;p.add(g)};
const g1=new T.Group(),g2=new T.Group(),g3=new T.Group(),g4=new T.Group();orb.add(g1,g2,g3,g4);
const b1=band(R,.024,.007,20);b1.rotation.x=Math.PI/2;for(const a of[0,Math.PI,-Math.PI/2])fin(b1,a,R);g1.add(b1);                       // たての大きな輪
const b2=band(R*.90,.020,.006,18);b2.rotation.set(1.25,0,.5);fin(b2,.6,R*.90);fin(b2,.6+Math.PI,R*.90);g2.add(b2);     // ななめの輪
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
let s=0;return{root,orb,LOW,spin(dt,pw=0){s+=dt*(1+pw*4);g1.rotation.y=s*.25;g2.rotation.y=-s*.55;g3.rotation.set(0,s*.8,Math.sin(s*.4)*.25);g4.rotation.y=-s*1.1;core.material.uniforms.t.value=s;core.rotation.y=0;const b=.5+.5*Math.sin(s*2.1);halo.material.opacity=.62+.22*b+pw*.2;halo.scale.setScalar(R*(2.55+.25*b+pw));flare.scale.setScalar(R*(.95+.25*b+pw*.8));flare.material.rotation=Math.sin(s*.5)*.12}}}
