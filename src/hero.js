// Zaatar the mouse, his wheels and hats. All modelled in code.
import*as T from'three';
import{G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,bez,rotX,rotY,rotZ,mm}from'./course.js';
import{clamp,lerp,smooth,I3}from'./phys.js';
import{mk,T2,normalMap,speck,grain,texOf}from'./tex.js';
import{rng}from'./run.js';
const V=T.Vector3,C=h=>new T.Color(h);
export function geom(g,col){const n=g.p.length/3,b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));
  const c=new Float32Array(n*3);if(typeof col==='function')for(let i=0;i<n;i++){const q=C(col(g.p[i*3],g.p[i*3+1],g.p[i*3+2]));c.set([q.r,q.g,q.b],i*3)}else{const q=C(col||'#ffffff');for(let i=0;i<n;i++)c.set([q.r,q.g,q.b],i*3)}
  b.setAttribute('color',new T.Float32BufferAttribute(c,3));return b}
export const parts=(l)=>{const g=new G(),cs=[];for(const[q,c,M]of l){const n=q.count;g.add(q,M);for(let i=0;i<n*3;i++)cs.push(c)}const b=geom(g,'#ffffff'),a=b.attributes.color;const m={};cs.forEach((c,i)=>{const q=m[c]||(m[c]=C(c));a.setXYZ(i,q.r,q.g,q.b)});return b};
const FUR=13;
function furMat(len,dens,uni){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.55});
  m.onBeforeCompile=s=>{s.uniforms.uBend=uni.bend;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform vec3 uBend;varying float vS;varying vec3 vB;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vS=float(gl_InstanceID)/${(FUR-1).toFixed(1)};vB=position;transformed+=normal*(vS*${len.toFixed(4)})+(vec3(0.,-.35,.25)+uBend)*(vS*vS*${len.toFixed(4)});`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vS;varying vec3 vB;
uint hh(uvec3 x){x=((x>>8U)^x.yzx)*1103515245U;x=((x>>8U)^x.yzx)*1103515245U;x=((x>>8U)^x.yzx)*1103515245U;return x.x;}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=vB*${dens.toFixed(1)};float h=float(hh(uvec3(ivec3(floor(c))+1000))&0xffffU)/65535.;vec3 q=fract(c)-.5;if(vS>0.001&&(h*1.15<vS||length(q)>.66*(1.-vS*.7)))discard;diffuseColor.rgb*=mix(.58,1.1,vS)*(.93+.14*h);}`)};
  m.customProgramCacheKey=()=>'fur'+len+dens;return m}
const furry=(bg,mat)=>{const g=new T.InstancedBufferGeometry();for(const k in bg.attributes)g.setAttribute(k,bg.attributes[k]);g.instanceCount=FUR;bg.computeBoundingSphere();g.boundingSphere=bg.boundingSphere;const m=new T.Mesh(g,mat);m.frustumCulled=false;return m};

export const HATS={none:'بدون',chef:'طاقية الشيف',shmagh:'شماغ',helmet:'خوذة فضاء',crown:'تاج',cap:'كاب',grad:'قبعة تخرّج'};
export class Mouse{
  constructor(){
    const S=this.g=new T.Group(),uni=this.uni={bend:{value:new V}};
    const grey='#8892a8',dark='#6f7890',cream='#fff1dd',pink='#ffb0ad';
    const std=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,...o});const skin=std({roughness:.55}),clothM=std({roughness:.85,side:T.DoubleSide}),gloss=std({roughness:.08,envMapIntensity:1.6});this.skin=skin;
    const mesh=(g,m,p,cast=true)=>{const q=new T.Mesh(g,m);q.castShadow=cast;q.receiveShadow=false;p.add(q);return q};
    const fur=furMat(.031,76,uni);
    // body
    const bd=this.body=new T.Group();S.add(bd);
    const bp=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+Math.PI*i/16,y=Math.sin(a),r=Math.cos(a);bp.push([Math.max(0,r*(.205-.045*y-.02*y*y)),y*.245])}
    const bg=geom(new G().add(lathe(bp,30),{k:[1,1,.94]}),(x,y,z)=>z<-.03&&Math.abs(x)<.13-y*y*.9&&y<.17?cream:y<-.05?grey:grey);
    const bm=furry(bg,fur);bm.position.y=.3;bd.add(bm);mesh(bg,std(),bd).position.y=.3;
    // scarf in thyme green with white dots
    const sc=parts([[new G().add(torus(.145,.043,26,10),{k:[1,1.05,.95]}),'#3c9a55'],...Array.from({length:12},(_,i)=>[sphere(.012,6,4),'#eafff0',{t:[Math.cos(i*.5236)*.186,.012+(i%2?.016:-.012),Math.sin(i*.5236)*.178]}]),[sphere(.05,10,8),'#2f8246',{t:[.05,.0,.165],k:[1,.8,.8]}]]);
    this.scarf=mesh(sc,clothM,bd);this.scarf.position.y=.5;
    this.flaps=[-1,1].map(s=>{const p=new T.Group();p.position.set(.05+s*.02,.5,.212);bd.add(p);const g=new T.PlaneGeometry(.11,.27,2,5);g.translate(0,-.135,0);const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=-a.getY(i)/.27;a.setX(i,a.getX(i)*(.7+.55*t))}g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:a.count},()=>{const c=C(s<0?'#3c9a55':'#46ab61');return[c.r,c.g,c.b]}).flat(),3));g.computeVertexNormals();const m=mesh(g,clothM,p);p.userData={a:.3,v:0,s,base:Float32Array.from(a.array)};m.userData.g=g;return p});
    // head
    const hd=this.head=new T.Group();hd.position.set(0,.66,-.02);bd.add(hd);
    const hp=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+Math.PI*i/16;hp.push([Math.max(0,Math.cos(a)*.232),Math.sin(a)*.205])}
    const hg0=new G().add(lathe(hp,32),{k:[1.04,1,1]}).add(sphere(.12,20,12),{k:[1.05,.78,1.15],t:[0,-.055,-.165]});
    const hg=geom(hg0,(x,y,z)=>(z<-.1&&y<.0-.25*Math.max(0,Math.abs(x)-.05))||(z<-.17&&Math.abs(x)<.03&&y<.12)?cream:grey);
    const hm=furry(hg,fur);hd.add(hm);mesh(hg,std(),hd);
    // ears with their own spring
    this.ears=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.165,.135,.03);hd.add(p);const e=parts([[sphere(.155,22,12),grey,{k:[1,1,.2],t:[s*.055,.105,0]}],[sphere(.122,20,10),pink,{k:[1,1,.16],t:[s*.055,.1,-.02]}]]);const m=mesh(e,std({roughness:.8}),p);p.userData={a:0,v:0,s};p.rotation.set(0,-s*.28,-s*.18);return p});
    // face
    this.eyes=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.098,.028,-.2);p.rotation.y=-s*.3;hd.add(p);mesh(parts([[sphere(.05,18,14),'#17110f',{k:[.92,1.12,.62]}],[sphere(.0165,8,6),'#ffffff',{t:[s*-.014+.006,.024,-.026]}],[sphere(.008,8,6),'#ffffff',{t:[.014,-.02,-.028]}]]),gloss,p,false);return p});
    this.brows=[-1,1].map(s=>{const m=mesh(parts([[sphere(.03,10,6),dark,{k:[1.25,.34,.5]}]]),skin,hd,false);m.position.set(s*.1,.102,-.196);m.rotation.z=-s*.16;return m});
    mesh(parts([[sphere(.03,14,10),'#f27b84',{k:[1.1,.85,.9],t:[0,-.018,-.302]}]]),std({roughness:.2}),hd,false);
    this.mouth=mesh(parts([[sphere(.028,12,8),'#7a2f35',{k:[1,.5,.4]}],[sphere(.014,8,6),'#fffdf4',{k:[1.1,1,.5],t:[0,.012,-.008]}]]),skin,hd,false);this.mouth.position.set(0,-.088,-.272);
    const wh=[];for(const s of[-1,1])for(let i=-1;i<2;i++)wh.push([tube([[s*.05,-.045+i*.012,-.26],[s*.16,-.04+i*.035,-.255],[s*.25,-.055+i*.06,-.215]],.0026,4),'#f5f0ea']);mesh(parts(wh),skin,hd,false);
    // sprig of thyme behind the ear
    const sp=[];sp.push([tube([[.12,.16,.0],[.18,.26,-.02],[.21,.37,-.02]],.0065,5),'#6b7a3a']);for(let i=0;i<9;i++){const t=.15+i*.1,x=.12+.09*t,y=.16+.21*t,a=i*2.2;sp.push([sphere(.024,7,5),i%2?'#5fae52':'#7cc463',{k:[1,.45,.6],R:mm(rotY(a),rotZ(.6)),t:[x+Math.cos(a)*.024,y,-.01+Math.sin(a)*.024]}])}this.sprig=mesh(parts(sp),std({roughness:.7}),hd);
    this.hat=new T.Group();this.hat.position.set(0,.16,0);hd.add(this.hat);
    // limbs
    this.arms=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.15,.44,-.02);bd.add(p);mesh(parts([[tube([[0,0,0],[s*.07,-.06,0],[s*.145,-.075,-.02]],.034,9),grey],[sphere(.036,10,8),grey],[sphere(.037,10,8),'#ffc3bd',{t:[s*.165,-.078,-.025]}],...[-1,0,1].map(i=>[sphere(.014,6,5),'#ffc3bd',{t:[s*.196,-.075+i*.018,-.03+Math.abs(i)*.006]}])]),std({roughness:.8}),p);p.userData.s=s;return p});
    this.feet=[-1,1].map(s=>{const p=new T.Group();S.add(p);mesh(parts([[sphere(.06,12,8),'#ffb9b3',{k:[.8,.5,1.4],t:[0,.03,-.03]}],...[-1,0,1].map(i=>[sphere(.018,6,5),'#ffb9b3',{t:[i*.028,.024,-.115]}])]),skin,p);p.userData={s};return p});
    this.legs=[-1,1].map(s=>{const m=mesh(parts([[cyl(.05,1,10,.0),grey,{t:[0,.5,0]}]]),std({roughness:.9}),S);return m});
    // tail
    const tn=this.tn=12,tr=6;this.tail=mesh(new T.BufferGeometry(),std({roughness:.7}),S);const tg=this.tail.geometry,pc=C('#ff9f9f');tg.setAttribute('position',new T.BufferAttribute(new Float32Array(tn*tr*3),3));tg.setAttribute('normal',new T.BufferAttribute(new Float32Array(tn*tr*3),3));const tc=new Float32Array(tn*tr*3);for(let i=0;i<tn*tr;i++)tc.set([pc.r,pc.g,pc.b],i*3);tg.setAttribute('color',new T.BufferAttribute(tc,3));const ix=[];for(let i=0;i<tn-1;i++)for(let j=0;j<tr;j++){const a=i*tr+j,b=i*tr+(j+1)%tr;ix.push(a,a+tr,b,b,a+tr,b+tr)}tg.setIndex(ix);this.tail.frustumCulled=false;this.tq=Array.from({length:tn},()=>[0,0]);
    // dizzy stars
    this.stars=new T.Group();S.add(this.stars);for(let i=0;i<4;i++){const m=mesh(parts([[prism(Array.from({length:10},(_,k)=>{const a=k/10*6.283,r=k%2?.022:.052;return[Math.cos(a)*r,Math.sin(a)*r]}),.02),'#ffd23f']]),new T.MeshBasicMaterial({vertexColors:true}),this.stars,false);m.rotation.x=1.57}this.stars.visible=false;
    this.ph=0;this.t=0;this.blink=2;this.sq=0;this.sqv=0;this.cr=0;this.armA=0;this.hy=0;this.hl=0}
  setHat(k){if(k===this.hatK)return;this.hat.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});this.hat.clear();const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});let l=null,p=[0,0,0],r=[0,0,0],ears=1,sprig=true;
    if(k==='chef'){l=[[cyl(.135,.1,22,.01),'#ffffff',{t:[0,.03,0]}],[sphere(.17,18,10),'#ffffff',{k:[1,.62,1],t:[0,.14,0]}],...[0,1,2,3,4].map(i=>[sphere(.085,12,8),'#ffffff',{t:[Math.cos(i*1.257)*.1,.17,Math.sin(i*1.257)*.1]}])];p=[0,.02,.02];r=[.12,0,.1]}
    if(k==='crown'){l=[[lathe([[.12,0],[.135,.0],[.145,.09],[.13,.09]],24),'#ffc93c'],...Array.from({length:6},(_,i)=>[lathe([[.03,0],[0,.075]],6),'#ffc93c',{t:[Math.cos(i*1.047)*.137,.085,Math.sin(i*1.047)*.137]}]),...Array.from({length:6},(_,i)=>[sphere(.016,8,6),i%2?'#e5484d':'#3fa7d6',{t:[Math.cos(i*1.047)*.146,.045,Math.sin(i*1.047)*.146]}])];p=[0,.02,0];m.metalness=.6;m.roughness=.3;r=[.1,0,-.08]}
    if(k==='cap'){l=[[sphere(.2,20,10),'#2f7fd1',{k:[1,.62,1.05]}],[sphere(.17,18,6),'#2567ad',{k:[.95,.1,1],t:[0,-.01,-.17]}],[sphere(.02,8,6),'#fff',{t:[0,.125,0]}]];p=[0,.0,.02];r=[-.05,0,0]}
    if(k==='grad'){l=[[cyl(.13,.09,20,.01),'#1f2430',{t:[0,.02,0]}],[box(.36,.022,.36,.005),'#1f2430',{t:[0,.075,0]}],[sphere(.018,8,6),'#ffc93c',{t:[0,.093,0]}],[tube([[0,.092,0],[.15,.092,.05],[.185,.0,.06]],.006,5),'#ffc93c'],[cyl(.014,.06,8),'#ffc93c',{t:[.186,-.03,.061]}]];p=[0,.02,0];r=[.05,.5,.06]}
    if(k==='shmagh'){const s=[];const dome=new G(),sq=sphere(.292,34,22);for(let i=0;i<sq.count;i++){const c=[0,1,2].map(k=>(sq.p[i*9+k]+sq.p[i*9+3+k]+sq.p[i*9+6+k])/3);if((c[2]>-.05&&c[1]>-.2)||c[1]>.135){for(let k=0;k<9;k++){dome.p.push(sq.p[i*9+k]);dome.n.push(sq.n[i*9+k])}for(let k=0;k<6;k++)dome.u.push(sq.u[i*6+k]);dome.s.push(0)}}s.push([dome,'#ffffff',{k:[1.03,.97,1.03],t:[0,-.155,.005]}],[torus(.2,.021,30,8),'#17120f',{t:[0,.045,.02],R:rotX(-.12)}],[torus(.196,.021,30,8),'#17120f',{t:[0,.083,.02],R:rotX(-.12)}]);const f=new G().add(tube([[-.1,-.1,.24],[-.13,-.3,.27],[-.12,-.5,.24]],.075,8),{k:[1,1,.45],t:[0,0,.12]}).add(tube([[.1,-.1,.24],[.13,-.3,.27],[.12,-.5,.24]],.075,8),{k:[1,1,.45],t:[0,0,.12]}).add(tube([[0,-.1,.25],[0,-.3,.28],[0,-.5,.25]],.09,8),{k:[1,1,.4],t:[0,0,.14]});s.push([f,'#ffffff']);l=s;p=[0,.0,0];ears=.78;sprig=false;m.map=shmaghTex();}
    if(k==='helmet'){const gl=new T.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.2,roughness:.03,envMapIntensity:2.4,depthWrite:false});const b=new T.Mesh(new T.SphereGeometry(.37,28,18),gl);b.position.set(0,-.1,-.03);b.scale.set(1.08,1.02,1);b.renderOrder=5;this.hat.add(b);l=[[torus(.2,.035,28,10),'#e9edf2',{t:[0,-.36,0]}],[tube([[.27,.14,.02],[.29,.3,.02]],.008,5),'#c9d2dc'],[sphere(.03,10,8),'#ff5a4e',{t:[.29,.32,.02]}]];sprig=false}
    this.sprig.visible=sprig;for(const e of this.ears)e.scale.setScalar(ears);if(l){const q=new T.Mesh(parts(l),m);q.castShadow=true;q.position.set(...p);q.rotation.set(...r);this.hat.add(q)}this.hatK=k}
  // s: {speed, spin, lean, charge, gnd, vy, turn, state, sT, acc, wind}
  pose(dt,s,R){this.t+=dt;const t=this.t,ride=s.state==='ride'||s.state==='mount',fall=s.state==='gone',cr=s.state==='crash';
    const sp=clamp(Math.abs(s.spin)/7,0,1.4);this.ph+=s.spin*dt/.4*(s.gnd?1:.35);
    this.sqv+=((-this.sq)*320-this.sqv*20)*dt;this.sq+=this.sqv*dt;this.sq=clamp(this.sq,-.35,.35);
    this.cr+=((s.charge>=0?.55+.45*s.charge:0)-this.cr)*Math.min(1,18*dt);const air=!s.gnd&&!cr;
    const bob=ride&&s.gnd?Math.abs(Math.sin(this.ph*Math.PI))*.026*Math.min(1,sp*2):0,crouch=this.cr*.13;
    const idle=1-clamp(sp*4,0,1),wob=ride?Math.sin(t*2.3)*.06*idle+Math.sin(t*3.7)*.03*idle:0;
    const b=this.body;b.position.set(wob*.25,.05+bob-crouch+(air?.03:0),0);const sy=1+this.sq-this.cr*.12+(air?clamp(s.vy*.018,-.05,.09):0);b.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));
    b.rotation.set(clamp(-s.acc*.022,-.22,.22)-sp*.1-this.cr*.16+(air?clamp(s.vy*.035,-.25,.2):0),0,-s.lean*.22+wob);
    // head stays level and looks into the turn
    this.hy+=(clamp(-s.turn*.22,-.7,.7)-this.hy)*Math.min(1,8*dt);this.hl+=((s.lean*.75+wob*-1)-this.hl)*Math.min(1,9*dt);
    this.head.rotation.set(sp*.08+this.cr*.12+(air?clamp(-s.vy*.05,-.3,.35):0)+(s.look?.12:0)+Math.sin(t*1.4)*.02,this.hy+(s.look?Math.sin(t*.7)*.35:0),this.hl);
    // ears: springs driven by speed and vertical motion
    for(const e of this.ears){const u=e.userData,tg=-clamp(sp*.5+(air?-s.vy*.07:0),-.5,.95);u.v+=((tg-u.a)*150-u.v*11)*dt;u.a+=u.v*dt;e.rotation.x=-u.a+(Math.sin(t*9+u.s)*.03*sp);e.rotation.z=-u.s*(.18+Math.abs(u.a)*.25)}
    // blinking and mood
    this.blink-=dt;if(this.blink<-.13)this.blink=1.6+Math.random()*3;const cl=this.blink<0?.08:cr?.18:1,wide=air||fall?1.18:1;for(const e of this.eyes)e.scale.set(wide,cl*wide,1);
    const worry=clamp(Math.abs(s.lean)*1.3+(fall?1:0),0,1);this.brows.forEach((m,i)=>{const q=i?1:-1;m.rotation.z=q*(-.16-worry*.6+this.cr*.75);m.position.y=.102+worry*.02});this.mouth.scale.set(1+(air?.4:0),fall||cr?3.2:air?2.3:.75+this.cr*.4,1);
    // arms out for balance
    const up=air||fall?1.25+Math.sin(t*22)*(fall?.5:.16):this.cr>.1?-.35:clamp(.25+Math.abs(s.lean)*1.4+sp*.3,0,1.15);this.armA+=(up-this.armA)*Math.min(1,14*dt);
    for(const a of this.arms){const q=a.userData.s;a.rotation.set(this.cr*.9+(air?-.2:0),-q*(this.cr*.7),q*(this.armA*.95+(ride?Math.sin(t*5.2+q)*.07:0))+(-s.lean*.5))}
    // feet step backwards exactly as fast as the rim passes under them
    for(let i=0;i<2;i++){const f=this.feet[i],q=f.userData.s,p=((this.ph/2+i*.5)%1+1)%1;let z,y=0;if(s.gnd&&ride){if(p<.5){z=lerp(.1,-.1,p*2)}else{z=lerp(-.1,.1,(p-.5)*2);y=Math.sin((p-.5)*2*Math.PI)*.06*clamp(sp*3,.0,1)}z*=clamp(sp*3,0,1)}else{z=q*(air?.05:0);y=air?.0:0}
      const h=Math.sqrt(Math.max(0,R*R-z*z))-R;f.position.set(q*.066,h+y-.004,z);f.rotation.x=-z/R*1+(y>0?.35:0);
      const L=this.legs[i],hip=[q*.085,.15-crouch*.8+bob,.0],d=[f.position.x-hip[0],f.position.y+.03-hip[1],z-hip[2]],l=Math.hypot(...d)||.01;L.position.set(...hip);L.quaternion.setFromUnitVectors(new V(0,1,0),new V(d[0]/l,d[1]/l,d[2]/l));L.scale.set(1,l,1)}
    // scarf ends and tail follow the wind
    for(const f of this.flaps){const u=f.userData,tg=clamp(.12+sp*1.15+(air?-s.vy*.09:0),.02,1.75);u.v+=((tg-u.a)*70-u.v*7)*dt;u.a+=u.v*dt;f.rotation.set(-u.a,0,u.s*.16+Math.sin(t*11+u.s)*.08*sp);const g=f.children[0].geometry,a=g.attributes.position;for(let i=0;i<a.count;i++){const k=-u.base[i*3+1]/.27;a.setZ(i,Math.sin(t*13+k*4+u.s)*.028*k*(.25+sp))}a.needsUpdate=true}
    this.uni.bend.value.set(clamp(s.turn*.25,-.6,.6),air?-s.vy*.05:0,sp*.9);
    this.tailPose(dt,s,sp,air,cr);
    this.stars.visible=cr&&s.sT>.25;if(this.stars.visible)this.stars.children.forEach((m,i)=>{const a=t*5+i*1.571;m.position.set(Math.cos(a)*.27,1.02+Math.sin(a*2)*.03,Math.sin(a)*.27);m.rotation.z=t*4})}
  tailPose(dt,s,sp,air,cr){const n=this.tn,tr=6,t=this.t,P=[];let x=0,y=.13-this.cr*.08,z=.15,yaw=0,pit=.25+(air?clamp(-s.vy*.06,-.5,.6):0)+sp*.1;const sg=.072;
    for(let i=0;i<n;i++){P.push([x,y,z]);const q=this.tq[i],k=i/n,ty=Math.sin(t*(2.2+sp*5)-i*.55)*.13*(1+k)-clamp(s.turn,-3,3)*.075,tp=(k<.55?.13:-.2)+Math.sin(t*1.7-i*.4)*.03;q[0]+=(ty-q[0])*Math.min(1,(12-7*k)*dt);q[1]+=(tp-q[1])*Math.min(1,(12-7*k)*dt);yaw+=q[0];pit+=q[1];x+=Math.sin(yaw)*sg;y+=Math.sin(pit)*sg;z+=Math.cos(yaw)*Math.cos(pit)*sg}
    const a=this.tail.geometry.attributes.position,m=this.tail.geometry.attributes.normal;for(let i=0;i<n;i++){const A=P[Math.max(0,i-1)],B=P[Math.min(n-1,i+1)];let d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];const l=Math.hypot(...d);d=d.map(v=>v/l);const r=[d[2],0,-d[0]],rl=Math.hypot(...r)||1;r[0]/=rl;r[2]/=rl;const u=[d[1]*r[2],d[2]*r[0]-d[0]*r[2],-d[1]*r[0]],w=.024*(1-.78*i/n);for(let j=0;j<tr;j++){const q=j/tr*6.283,c=Math.cos(q),e=Math.sin(q),nx=r[0]*c+u[0]*e,ny=r[1]*c+u[1]*e,nz=r[2]*c+u[2]*e;a.setXYZ(i*tr+j,P[i][0]+nx*w,P[i][1]+ny*w,P[i][2]+nz*w);m.setXYZ(i*tr+j,nx,ny,nz)}}a.needsUpdate=m.needsUpdate=true}
}
let _sh;function shmaghTex(){if(_sh)return _sh;const[c,g]=mk(256);g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#c62836';for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=16){if((x+y)/16%2)continue;g.fillRect(x+2,y+2,12,12);g.fillStyle='#fff';g.fillRect(x+6,y+6,4,4);g.fillStyle='#c62836'}_sh=T2(c,true,.35,2);return _sh}

// ---- wheels. Local axis of rotation = x
const face=(r,holes,x,s)=>{const sh=new T.Shape();sh.absarc(0,0,r,0,Math.PI*2,false);for(const[hx,hy,hr]of holes){const p=new T.Path();p.absarc(hx,hy,hr,0,Math.PI*2,true);sh.holes.push(p)}const g=new T.ShapeGeometry(sh,36);g.rotateY(s>0?Math.PI/2:-Math.PI/2);g.translate(x*s,0,0);return g};
function soup(bg){const g=bg.index?bg.toNonIndexed():bg,o=new G();o.p=Array.from(g.attributes.position.array);o.n=Array.from(g.attributes.normal.array);o.u=g.attributes.uv?Array.from(g.attributes.uv.array):new Array(o.p.length/3*2).fill(0);o.s=new Array(o.p.length/9).fill(0);return o}
const RX=rotZ(-Math.PI/2);
export function wheelMesh(k,S){const R=S.R,hw=S.w/2,grp=new T.Group(),add=(l,o={})=>{const m=new T.Mesh(parts(l),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,...o}));m.castShadow=true;m.receiveShadow=true;grp.add(m);return m};
  const rim=(r,h,c,n=5)=>{const p=[[0,-h]];for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI/2;p.push([r-c+Math.cos(a)*c,-h+c+Math.sin(a)*c])}for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;p.push([r-c+Math.cos(a)*c,h-c+Math.sin(a)*c])}p.push([0,h]);return p};
  if(k==='cheese'||k==='moon'){const m=k==='moon',c=.095,H=[[.17,.12,.085],[-.16,.17,.06],[-.08,-.17,.1],[.2,-.12,.055],[.02,.04,.045],[-.26,-.02,.05],[.06,.3,.04],[.1,-.3,.045],[-.24,-.22,.035],[.31,.02,.035]];
    const pr=rim(R,hw-.005,c).slice(1,-1);add([[lathe(pr,48),m?'#e9dcae':'#f3a62f',{R:RX}]],m?{roughness:.95,map:T2(texOf('moon'),true,1.2,2),normalMap:T2(normalMap(texOf('moon'),5,256),false,1.2,2)}:{roughness:.42,normalMap:T2(rind(),false,.42,2),normalScale:new T.Vector2(.5,.5)});
    const L=[];for(const s of[-1,1]){L.push([soup(face(R-c+.004,H,hw-.005,s)),m?'#f3e7bf':'#ffd65c']);for(const[hx,hy,hr]of H){const p=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;p.push([Math.cos(a)*hr,-Math.sin(a)*Math.min(hr*.8,hw*.7)])}const b=lathe(p.reverse(),16);b.n=b.n.map(v=>-v);const z=s>0?-hx:hx;L.push([b,m?'#c9b67c':'#e9ab35',{R:rotZ(s>0?-Math.PI/2:Math.PI/2),t:[(hw-.005)*s,hy,z]}])}}
    add(L,{roughness:.55,side:T.DoubleSide});if(m)grp.children.forEach(q=>{q.material.emissive=new T.Color('#ffe9a8');q.material.emissiveIntensity=.12})}
  if(k==='kleija'){const L=[[lathe(rim(R,hw-.01,.075),44),'#b9743a',{R:RX}]];for(const s of[-1,1]){const f=(g,c,M={})=>L.push([g,c,{R:mm(rotZ(-Math.PI/2*s),M.R||I3()),t:[s*(hw-.012),0,0]}]);f(torus(.36,.022,40,8),'#9c5a28');f(torus(.12,.018,28,8),'#9c5a28');for(let i=0;i<10;i++){const g=new G().add(sphere(.055,10,6),{k:[1.55,.35,.6],t:[.24,0,0]});f(g,'#a5642f',{R:rotY(i*.6283)})}for(let i=0;i<26;i++)f(new G().add(sphere(.012,6,4),{t:[Math.cos(i*2.4)*(.06+i*.013),.004,Math.sin(i*2.4)*(.06+i*.013)]}),'#fff3d6')}add(L,{roughness:.78,normalMap:T2(normalMap(texOf('spice'),2,256),false,.5,2)})}
  if(k==='coin'){const n=64,L=[];const poly=[];for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=R-(i%2?.014:0);poly.push([Math.cos(a)*r,Math.sin(a)*r])}L.push([prism(poly,hw*1.9),'#f2b632',{R:RX,t:[-hw*.95,0,0]}]);for(const s of[-1,1]){const M=g=>L.push([g,'#ffd266',{R:rotZ(-Math.PI/2*s),t:[s*hw*.95,0,0]}]);M(torus(R-.045,.018,48,6));for(let i=0;i<4;i++)M(new G().add(sphere(.09,14,8),{k:[1,.22,1.5],t:[0,0,.18],R:I3()}).add(new G(),{}) );for(let i=0;i<5;i++)M(new G().add(sphere(.075,12,6),{k:[.62,.2,1.5],t:[Math.sin(i*1.2566)*.17,0,Math.cos(i*1.2566)*.17],R:rotY(i*1.2566)}));M(sphere(.055,12,6,.35));for(let i=0;i<30;i++)M(new G().add(sphere(.011,5,4),{t:[Math.sin(i*.2094)*.38,0,Math.cos(i*.2094)*.38]}))}add(L,{metalness:.95,roughness:.24,envMapIntensity:1.4})}
  if(k==='tire'){const L=[],p=[];for(let i=0;i<=14;i++){const a=-Math.PI*.62+i/14*Math.PI*1.24;p.push([R-hw*.98+Math.cos(a)*hw*.98,Math.sin(a)*hw*.98])}p.push([.24,hw*.5],[.24,-hw*.5],p[0]);L.push([lathe(p,46),'#2a2c33',{R:RX}]);for(let i=0;i<30;i++)for(const s of[-1,1])L.push([box(hw*.8,.03,.05,.008),'#1b1c21',{R:mm(rotX(i/30*6.2832+(s>0?.1:0)),rotY(s*.35)),t:[s*hw*.42,Math.cos(i/30*6.2832+(s>0?.1:0))*(R-.012),Math.sin(i/30*6.2832+(s>0?.1:0))*(R-.012)]}]);add(L,{roughness:.86});
    const H=[[lathe([[0,-.05],[.25,-.05],[.27,-.08],[.27,.08],[.25,.05],[0,.05]],30),'#ff6b3d',{R:RX}],[cyl(.07,.2,16),'#ffe3a3',{R:RX}]];for(let i=0;i<5;i++)H.push([cyl(.025,.13,8),'#fff',{R:RX,t:[0,Math.cos(i*1.2566)*.15,Math.sin(i*1.2566)*.15]}]);add(H,{roughness:.35,metalness:.15})}
  if(k==='spool'){const L=[];for(const s of[-1,1])L.push([cyl(R,.1,40,.03),'#d9a869',{R:RX,t:[s*(hw-.05),0,0]}]);L.push([cyl(.16,S.w,20),'#c08f52',{R:RX}]);const p=[];const n=16;p.push([.1,-hw+.1]);for(let i=0;i<=n;i++){const y=lerp(-hw+.1,hw-.1,i/n);p.push([R-.075+(i%2?.014:0),y])}p.push([.1,hw-.1]);L.push([lathe(p,40,{sm:false}),'#e2475e',{R:RX}]);add(L,{roughness:.7,normalMap:T2(normalMap(texOf('cloth'),1.4,256),false,.5,2)})}
  if(k==='ice'){const L=[[lathe(rim(R,hw-.005,.09),44),'#d4f1ff',{R:RX}]];add(L,{roughness:.05,map:T2(texOf('ice'),true,1.1,2),emissive:new T.Color('#5cc3ea'),emissiveIntensity:.22,envMapIntensity:2});const F=[];for(const s of[-1,1])for(let i=0;i<6;i++)F.push([box(.02,.03,.3,.005),'#ffffff',{R:mm(rotX(i*1.0472),I3()),t:[s*(hw-.004),Math.sin(i*1.0472)*-.16,Math.cos(i*1.0472)*.16]}]);add(F,{roughness:.3})}
  return grp}
let _r;const rind=()=>{if(_r)return _r;const[c,g]=mk(128);g.fillStyle='#888';g.fillRect(0,0,128,128);g.strokeStyle='#333';g.lineWidth=5;for(let i=-128;i<256;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke();g.beginPath();g.moveTo(i+128,0);g.lineTo(i,128);g.stroke()}return _r=normalMap(c,1.4,128)};
