// Physics: a rounded disc (the wheel) rolling on triangle meshes.
// Units are metres, seconds. The wheel has mass 1; other bodies give their inertia relative to it.
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const len=a=>Math.hypot(a[0],a[1],a[2]);
export const norm=a=>{const l=len(a);return l>1e-9?[a[0]/l,a[1]/l,a[2]/l]:[0,1,0]};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

// 3x3 row-major rotation matrices
export const I3=()=>[1,0,0,0,1,0,0,0,1];
export const rotAxis=(k,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=k;
  return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]};
export const mm=(a,b)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return o};
export const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
export const mtv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
export const rotV=(v,k,a)=>mv(rotAxis(k,a),v);

const CELL=1.6,KEY=(x,y,z)=>((x+1024)*2048+(y+1024))*2048+(z+1024);

export class Mesh{
  // tris: flat list, 9 numbers per triangle. sm: vertex normals (9 per tri) or null. tm: material index per tri or null.
  constructor(tris,sm=null,tm=null){
    const V=[],S=sm?[]:null,M=tm?[]:null,F=[];
    for(let i=0,t=0;i<tris.length;i+=9,t++){
      const ax=tris[i],ay=tris[i+1],az=tris[i+2],ux=tris[i+3]-ax,uy=tris[i+4]-ay,uz=tris[i+5]-az,wx=tris[i+6]-ax,wy=tris[i+7]-ay,wz=tris[i+8]-az;
      const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz);
      if(l<1e-7)continue;
      for(let k=0;k<9;k++){V.push(tris[i+k]);S&&S.push(sm[i+k])}
      M&&M.push(tm[t]);F.push(nx/l,ny/l,nz/l);
    }
    this.v=Float64Array.from(V);this.s=S&&Float32Array.from(S);this.m=M&&Uint8Array.from(M);this.f=Float32Array.from(F);
    this.n=F.length/3;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let r=0;
    for(let i=0;i<V.length;i+=3){for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],V[i+k]);hi[k]=Math.max(hi[k],V[i+k])}r=Math.max(r,Math.hypot(V[i],V[i+1],V[i+2]))}
    this.lo=lo;this.hi=hi;this.r=r;this.stamp=new Int32Array(this.n);this.tick=0;
    this.grid=this.n>24?this.build():null;
  }
  build(){
    const g=new Map(),v=this.v,f=this.f,C=CELL,h=C/2;
    for(let t=0;t<this.n;t++){const i=t*9,nx=f[t*3],ny=f[t*3+1],nz=f[t*3+2],d=nx*v[i]+ny*v[i+1]+nz*v[i+2],e=h*(Math.abs(nx)+Math.abs(ny)+Math.abs(nz))+1e-3;
      const m=k=>Math.floor((Math.min(v[i+k],v[i+3+k],v[i+6+k])-1e-3)/C),M=k=>Math.floor((Math.max(v[i+k],v[i+3+k],v[i+6+k])+1e-3)/C);
      for(let x=m(0),X=M(0);x<=X;x++)for(let y=m(1),Y=M(1);y<=Y;y++)for(let z=m(2),Z=M(2);z<=Z;z++){
        if(Math.abs(nx*(x*C+h)+ny*(y*C+h)+nz*(z*C+h)-d)>e)continue;
        const k=KEY(x,y,z),a=g.get(k);a?a.push(t):g.set(k,[t])}}
    return g}
  // triangle ids near a sphere
  near(x,y,z,r,out){
    out.length=0;if(x+r<this.lo[0]||x-r>this.hi[0]||y+r<this.lo[1]||y-r>this.hi[1]||z+r<this.lo[2]||z-r>this.hi[2])return out;
    if(!this.grid){for(let i=0;i<this.n;i++)out.push(i);return out}
    const C=CELL,st=this.stamp,k=++this.tick;
    for(let a=Math.floor((x-r)/C),A=Math.floor((x+r)/C);a<=A;a++)for(let b=Math.floor((y-r)/C),B=Math.floor((y+r)/C);b<=B;b++)for(let c=Math.floor((z-r)/C),D=Math.floor((z+r)/C);c<=D;c++){
      const l=this.grid.get(KEY(a,b,c));if(l)for(let i=0;i<l.length;i++){const t=l[i];if(st[t]!==k){st[t]=k;out.push(t)}}}
    return out}
  ray(o,d,max){ // nearest hit distance, or max
    let best=max,bt=-1;const v=this.v,test=t=>{const i=t*9,ax=v[i],ay=v[i+1],az=v[i+2],e1x=v[i+3]-ax,e1y=v[i+4]-ay,e1z=v[i+5]-az,e2x=v[i+6]-ax,e2y=v[i+7]-ay,e2z=v[i+8]-az;
      const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)return;
      const q=1/det,tx=o[0]-ax,ty=o[1]-ay,tz=o[2]-az,u=(tx*px+ty*py+tz*pz)*q;if(u<-1e-6||u>1+1e-6)return;
      const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,w=(d[0]*qx+d[1]*qy+d[2]*qz)*q;if(w<-1e-6||u+w>1+1e-6)return;
      const r=(e2x*qx+e2y*qy+e2z*qz)*q;if(r>1e-4&&r<best){best=r;bt=t}};
    if(!this.grid){for(let t=0;t<this.n;t++)test(t);return{t:best,tri:bt}}
    // clip to bounds, then walk the grid
    let t0=0,t1=max;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(o[k]<this.lo[k]-.01||o[k]>this.hi[k]+.01)return{t:max,tri:-1}}else{let a=(this.lo[k]-.01-o[k])/d[k],b=(this.hi[k]+.01-o[k])/d[k];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}}
    if(t0>t1)return{t:max,tri:-1};
    const C=CELL,p=add(o,d,t0),c=p.map(x=>Math.floor(x/C)),s=d.map(x=>x>0?1:-1),tm=[0,1,2].map(k=>Math.abs(d[k])<1e-9?1e9:((c[k]+(s[k]>0?1:0))*C-o[k])/d[k]),td=d.map(x=>Math.abs(x)<1e-9?1e9:C/Math.abs(x)),st=this.stamp,k0=++this.tick;
    for(let n=0;n<400;n++){const l=this.grid.get(KEY(c[0],c[1],c[2]));if(l)for(const t of l)if(st[t]!==k0){st[t]=k0;test(t)}
      const k=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);if(tm[k]>t1||tm[k]>best)break;c[k]+=s[k];tm[k]+=td[k]}
    return{t:best,tri:bt}}
}

// Closest points between a filled disc (centre p, unit axis s, radius Rc) and triangle at v[i..i+8].
// Writes disc point (0-2), triangle point (3-5), distance (6), barycentric (7-9) into Q.
const Q=new Float64Array(10);
function closestTri(px,py,pz,v,i){
  const ax=v[i],ay=v[i+1],az=v[i+2],bx=v[i+3],by=v[i+4],bz=v[i+5],cx=v[i+6],cy=v[i+7],cz=v[i+8];
  const abx=bx-ax,aby=by-ay,abz=bz-az,acx=cx-ax,acy=cy-ay,acz=cz-az,apx=px-ax,apy=py-ay,apz=pz-az;
  let u=0,w=0;const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz;
  if(d1<=0&&d2<=0){}else{
    const bpx=px-bx,bpy=py-by,bpz=pz-bz,d3=abx*bpx+aby*bpy+abz*bpz,d4=acx*bpx+acy*bpy+acz*bpz;
    if(d3>=0&&d4<=d3)u=1;else{const vc=d1*d4-d3*d2;
      if(vc<=0&&d1>=0&&d3<=0)u=d1/(d1-d3);else{
        const cpx=px-cx,cpy=py-cy,cpz=pz-cz,d5=abx*cpx+aby*cpy+abz*cpz,d6=acx*cpx+acy*cpy+acz*cpz;
        if(d6>=0&&d5<=d6)w=1;else{const vb=d5*d2-d1*d6;
          if(vb<=0&&d2>=0&&d6<=0)w=d2/(d2-d6);else{const va=d3*d6-d5*d4;
            if(va<=0&&d4-d3>=0&&d5-d6>=0){w=(d4-d3)/((d4-d3)+(d5-d6));u=1-w}
            else{const q=1/(va+vb+vc);u=vb*q;w=vc*q}}}}}}
  Q[3]=ax+abx*u+acx*w;Q[4]=ay+aby*u+acy*w;Q[5]=az+abz*u+acz*w;Q[7]=1-u-w;Q[8]=u;Q[9]=w}
function discTri(px,py,pz,sx,sy,sz,Rc,v,i,nx,ny,nz){
  // start from the disc point that reaches furthest towards the triangle's plane
  let k=nx*(px-v[i])+ny*(py-v[i+1])+nz*(pz-v[i+2])>0?1:-1;
  const ns=nx*sx+ny*sy+nz*sz;let qx=nx-ns*sx,qy=ny-ns*sy,qz=nz-ns*sz,l=Math.hypot(qx,qy,qz);
  let x=px,y=py,z=pz;if(l>.02){l=-k*Rc/l;x+=qx*l;y+=qy*l;z+=qz*l}
  for(let n=0;n<10;n++){closestTri(x,y,z,v,i);
    let dx=Q[3]-px,dy=Q[4]-py,dz=Q[5]-pz;const h=dx*sx+dy*sy+dz*sz;dx-=h*sx;dy-=h*sy;dz-=h*sz;
    const m=Math.hypot(dx,dy,dz);if(m>Rc){const r=Rc/m;dx*=r;dy*=r;dz*=r}
    const X=px+dx,Y=py+dy,Z=pz+dz,e=Math.abs(X-x)+Math.abs(Y-y)+Math.abs(Z-z);x=X;y=Y;z=Z;if(e<2e-5)break}
  Q[0]=x;Q[1]=y;Q[2]=z;Q[6]=Math.hypot(x-Q[3],y-Q[4],z-Q[5])}

export const DEFMAT={mu:1,e:.12};

export class Body{
  // kinds: static, kin (fn(t,b)->[x,y,z,angle] about axis), hinge (one free rotation about axis through p)
  constructor(mesh,o={}){
    Object.assign(this,{mesh,kind:'static',p:[0,0,0],R0:I3(),axis:[0,1,0],mat:DEFMAT,mats:null,I:4,k:0,c:.4,lim:null,com:null,m:0,on:true,trig:-1},o);
    this.home=[...this.p];this.a=this.a0||0;this.w=0;this.vl=[0,0,0];this.wv=[0,0,0];this.R=this.a?mm(rotAxis(this.axis,this.a),this.R0):[...this.R0];
    this.sr=mesh.r;const q=this.R0;if(this.kind==='static'&&Math.abs(q[0]-1)+Math.abs(q[4]-1)+Math.abs(q[8]-1)>1e-6)this.turned=true; // a static thing set at an angle
    if(this.kind==='kin')this.pose(0,0)}
  reset(){this.a=this.a0||0;this.w=0;this.trig=-1;this.on=true;this.wv=[0,0,0];this.vl=[0,0,0];if(this.kind!=='kin'){this.p=[...this.home];this.R=mm(rotAxis(this.axis,this.a),this.R0)}}
  pose(t,h){const q=this.fn(t,this),a=q[3]||0;
    if(h>0){this.vl=[(q[0]-this.p[0])/h,(q[1]-this.p[1])/h,(q[2]-this.p[2])/h];const w=(a-this.a)/h;
      if(Math.abs(w)>60||len(this.vl)>60){this.vl=[0,0,0];this.wv=[0,0,0]}else this.wv=mul(this.axis,w)}
    this.p=[q[0],q[1],q[2]];if(a!==this.a||h===0){this.a=a;this.R=mm(rotAxis(this.axis,a),this.R0)}}
  step(t,h,g){
    if(this.trig>=0)this.trig+=h;
    if(this.kind==='kin')this.pose(t,h);
    else if(this.kind==='hinge'){let T=-this.k*(this.a-(this.rest||0))-this.c*this.w;
      if(this.com){const r=mv(this.R,this.com);T+=dot(cross(r,[0,-this.m*g,0]),this.axis)}
      this.w+=T/this.I*h;this.a+=this.w*h;
      if(this.lim){if(this.a<this.lim[0]){this.a=this.lim[0];this.w=Math.abs(this.w)*.2}if(this.a>this.lim[1]){this.a=this.lim[1];this.w=-Math.abs(this.w)*.2}}
      this.wv=mul(this.axis,this.w);this.R=mm(rotAxis(this.axis,this.a),this.R0)}}
  velAt(y){if(this.kind==='static')return[0,0,0];const r=sub(y,this.p),c=cross(this.wv,r);return[this.vl[0]+c[0],this.vl[1]+c[1],this.vl[2]+c[2]]}
  invAt(y,d){if(this.kind!=='hinge')return 0;const q=dot(cross(sub(y,this.p),d),this.axis);return q*q/this.I}
  push(y,J){if(this.kind!=='hinge')return;this.w+=dot(cross(sub(y,this.p),J),this.axis)/this.I;this.wv=mul(this.axis,this.w)}
}

export class World{
  constructor(){this.bodies=[];this.g=9.81;this.t=0;this.zones=[];this.tmp=[]}
  add(b){this.bodies.push(b);return b}
  reset(){this.t=0;for(const b of this.bodies)b.reset(),b.kind==='kin'&&b.pose(0,0)}
  step(h){this.t+=h;for(const b of this.bodies)if(b.kind!=='static')b.step(this.t,h,this.g)}
  contacts(p,s,Rc,rho,skin,out){
    out.length=0;const reach=Rc+rho+skin;
    for(const b of this.bodies){if(!b.on||b.ghost)continue;const st=b.kind==='static'&&!b.turned;
      let q,sl;if(st){q=[p[0]-b.p[0],p[1]-b.p[1],p[2]-b.p[2]];sl=s}
      else{const d=sub(p,b.p);if(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]>(b.sr+reach)**2)continue;q=mtv(b.R,d);sl=mtv(b.R,s)}
      const M=b.mesh,ids=M.near(q[0],q[1],q[2],reach,this.tmp),v=M.v,f=M.f;
      for(let j=0;j<ids.length;j++){const t=ids[j],i=t*9,nx=f[t*3],ny=f[t*3+1],nz=f[t*3+2];
        const pd=nx*(q[0]-v[i])+ny*(q[1]-v[i+1])+nz*(q[2]-v[i+2]);if(pd>reach||pd<-reach)continue;
        discTri(q[0],q[1],q[2],sl[0],sl[1],sl[2],Rc,v,i,nx,ny,nz);const d=Q[6];if(d>rho+skin)continue;
        let n;if(d>1e-5)n=[(Q[0]-Q[3])/d,(Q[1]-Q[4])/d,(Q[2]-Q[5])/d];else n=pd>0?[nx,ny,nz]:[-nx,-ny,-nz];
        const mat=M.m?b.mats[M.m[t]]:b.mat;let sm=false,ns=n;
        if(mat.bounce){const w=st?n:mv(b.R,n);if(w[1]>.4){const fw=st?[nx,ny,nz]:mv(b.R,[nx,ny,nz]);if(Math.abs(fw[1])<.5)continue;const k=fw[1]<0?-1:1;n=ns=[nx*k,ny*k,nz*k]}} // springy tops push along their face, not off their edge
        if(M.s){const S=M.s,a=Q[7],u=Q[8],w=Q[9];ns=[S[i]*a+S[i+3]*u+S[i+6]*w,S[i+1]*a+S[i+4]*u+S[i+7]*w,S[i+2]*a+S[i+5]*u+S[i+8]*w];
          const l=len(ns);if(l>.5&&dot(ns,n)/l>.8){ns=mul(ns,1/l);sm=true}else ns=n}
        let y=[Q[3],Q[4],Q[5]];if(!st){n=mv(b.R,n);ns=sm?mv(b.R,ns):n;y=mv(b.R,y)}
        out.push({n:ns,g:n,y:[y[0]+b.p[0],y[1]+b.p[1],y[2]+b.p[2]],d:rho-d,b,mat,sm,jn:0})}}
    if(out.length>1){out.sort((a,b)=>b.d-a.d);const k=[];
      for(const c of out){let ok=k.length<6;for(const e of k){if(!ok)break;const dn=dot(c.g,e.g);
          if(dn>.995&&c.b===e.b){ok=false;break}
          if(dn>.3&&dot(sub(c.y,e.y),e.g)<.014)ok=false}
        if(ok)k.push(c)}
      out.length=0;out.push(...k)}
    return out}
  ray(o,d,max,skip){let t=max,b=null,tri=-1;
    for(const B of this.bodies){if(!B.on||B.ghost||(skip&&skip(B)))continue;let O,D;if(B.kind==='static'&&!B.turned){O=sub(o,B.p);D=d}
      else{const c=sub(B.p,o),q=clamp(dot(c,d),0,t),e=add(c,d,-q);if(dot(e,e)>B.sr*B.sr)continue;O=mtv(B.R,mul(c,-1));D=mtv(B.R,d)}
      const r=B.mesh.ray(O,D,t);if(r.t<t){t=r.t;b=B;tri=r.tri}}
    if(!b)return null;const i=tri*3,f=b.mesh.f;let n=[f[i],f[i+1],f[i+2]];if(b.kind!=='static'||b.turned)n=mv(b.R,n);if(dot(n,d)>0)n=mul(n,-1);
    return{t,p:add(o,d,t),n,b,mat:b.mesh.m?b.mats[b.mesh.m[tri]]:b.mat}}
}

export const SPECS={ // k = inertia / (m R^2): solid disc 0.5, ring 1.0. mu grip, e bounce, F leg force, tip how far it can lean
  cheese:{R:.5,w:.3,k:.5,mu:1,e:0,vmax:7.2,F:6.6,jump:1,tip:1.02},
  kleija:{R:.5,w:.24,k:.5,mu:.95,e:0,vmax:7,F:8.2,jump:1.06,tip:.96},
  tire:{R:.5,w:.36,k:.9,mu:1.35,e:.32,vmax:6.9,F:8,jump:1.12,tip:1.12},
  spool:{R:.5,w:.56,k:.36,mu:1.05,e:0,vmax:6.4,F:7.6,jump:.97,tip:1.3},
  coin:{R:.5,w:.14,k:.5,mu:.85,e:.05,vmax:8.4,F:6.8,jump:1,tip:.86},
  ice:{R:.5,w:.3,k:.5,mu:.56,e:0,vmax:8.6,F:6.8,jump:1.02,tip:1.1},
  moon:{R:.5,w:.32,k:.5,mu:1.15,e:.1,vmax:7.7,F:7.8,jump:1.22,tip:1.12},
};

const UP=[0,1,0];
export class Wheel{
  constructor(world,spec=SPECS.cheese){this.W=world;this.cs=[];this.ev=[];this.assist=.5;this.spec(spec);this.place([0,1,0],0)}
  spec(s){this.s=s;this.R=s.R;this.rho=s.w/2;this.Rc=s.R-this.rho;this.I=s.k*s.R*s.R}
  place(p,yaw){ // yaw 0 looks along -z
    this.p=[...p];this.v=[0,0,0];this.U=[...UP];this.h=[-Math.sin(yaw),0,-Math.cos(yaw)];this.phi=0;this.dphi=0;this.Om=0;this.w=0;this.st='ride';this.sT=0;this.air=0;this.gnd=false;this.gn=[...UP];this.gm=DEFMAT;this.gb=null;
    this.ch=-1;this.buf=0;this.wasJ=false;this.smL=false;this.N=9.81;this.alat=0;this.safe=.6;this.frame();this.rot=0;this.hitT=0;this.thr=0;this.loopT=0}
  frame(){const{U,h,phi}=this;this.r=cross(h,U);const c=Math.cos(phi),s=Math.sin(phi);this.b=[U[0]*c+this.r[0]*s,U[1]*c+this.r[1]*s,U[2]*c+this.r[2]*s];this.s_=[this.r[0]*c-U[0]*s,this.r[1]*c-U[1]*s,this.r[2]*c-U[2]*s]}
  crash(why){if(this.st!=='ride'||this.safe>0)return false;this.st='crash';this.sT=0;this.ch=-1;if(Math.abs(this.dphi)<1)this.dphi=(this.phi>=0?1:-1)*1.6;this.ev.push({t:'crash',why});return true}
  step(dt,c){
    const n=Math.max(4,Math.ceil(dt*240),Math.ceil(len(this.v)*dt/(this.rho*.45))),h=dt/n;
    for(let i=0;i<n;i++){this.W.step(h);this.sub(h,c)}}
  sub(h,c){
    const W=this.W,g=W.g,S=this.s,A=this.assist;this.sT+=h;if(this.safe>0)this.safe-=h;if(this.hitT>0)this.hitT-=h;
    let v=this.v,p=this.p;const ride=this.st==='ride';this.frame();
    // 1. contacts at the current place
    const cs=W.contacts(p,this.s_,this.Rc,this.rho,.006,this.cs);if(!ride||this.safe>0)for(let i=cs.length-1;i>=0;i--)if(cs[i].mat.hit)cs.splice(i,1); // a hazard strikes once
    let gc=null,best=.34;for(const q of cs){const u=dot(q.n,this.U);if(u>best){best=u;gc=q}}
    const wasG=this.gnd;
    if(gc){ // follow curved surfaces without losing speed (a normal force does no work)
      if(wasG&&this.smL&&gc.sm){const vn=dot(v,gc.n)-dot(gc.b.velAt(gc.y),gc.n),sp=len(v);if(vn<0&&-vn<.25*sp){const t=add(v,gc.n,-vn),l=len(t);if(l>1e-6)v=mul(t,sp/l);gc.jc=-vn}}
      this.gnd=true;this.gn=gc.n;this.gm=gc.mat;this.gb=gc.b;this.smL=gc.sm}
    else{this.gnd=false;this.smL=false;this.gb=null}
    // 2. reference up: vertical, or the surface normal on loops and banked track
    let ut=UP,ur=5;if(gc){const m=gc.mat;if(m.loop){ut=gc.n;ur=26;if(gc.n[1]<.86)this.loopT=.25}else if(m.bank){ut=norm(mix(UP,gc.n,m.bank));ur=9}else ur=10}
    if(this.loopT>0){this.loopT-=h;if(!gc)ur=2.2}
    let U=this.U,du=dot(U,ut);if(du<.99999){let q=ut;if(du<-.98)q=add(ut,this.h,.4);U=norm(mix(U,q,Math.min(1,ur*h)));let hh=add(this.h,U,-dot(this.h,U));if(len(hh)<.05)hh=cross(U,this.r);this.h=norm(hh);this.U=U;this.frame()}
    const{h:H,r}=this,vb=gc?gc.b.velAt(gc.y):[0,0,0],rel=sub(v,vb);let vf=dot(rel,H);
    // 3. what the player wants
    let e=0,thr=0,brake=0;const m=ride?c.m:0;
    // on a loop the ground direction flips over, so the stick keeps the meaning it had on the way in
    if(U[1]>.86&&!(this.loopT>0)){const l=Math.hypot(H[0],H[2])||1;this.hd=[H[0]/l,0,H[2]/l]}const lp=this.hd&&(U[1]<=.86||this.loopT>0);
    if(m>.08){const q=lp?this.hd:H,z=lp?[-q[2],0,q[0]]:r;const df=c.dx*q[0]+c.dz*q[2],dr=c.dx*z[0]+c.dz*z[2];e=Math.atan2(dr,df);if(lp)e=clamp(e,-.6,.6);if(Math.abs(e)>2.1&&vf>1.1){brake=1;e=0}else thr=m*clamp(Math.cos(e)*1.35+.12,0,1)}
    this.thr=thr;this.brake=brake;
    // 4. gravity, air, zones
    v=[v[0],v[1]-g*h,v[2]];const sp=len(v),dr=1-.0035*sp*h;v=mul(v,dr);
    for(const z of W.zones){if(z.on===false)continue;const q=z.f(p,v,W.t);if(q)v=add(v,q,h)}
    const gN=gc?this.N:0,mu=(gc?gc.mat.mu??1:0)*S.mu;
    // 5. drive: torque on the axle; friction turns it into motion
    if(gc&&ride){const vm=S.vmax*Math.max(m,.25);let D=0;
      if(thr>0)D=S.F*thr*clamp(1.12-Math.max(vf,-1)/vm*1.12,0,1);
      if(brake)D=-9.5*Math.sign(vf);
      else if(m<=.08&&S.F>0){const pull=dot([0,-g,0],sub(H,mul(gc.n,dot(H,gc.n))));if(Math.abs(vf)<.5&&Math.abs(pull)<1.9)D=clamp(-vf*30-pull*1.5,-4,4);else D=-1.1*Math.sign(vf)}
      if(this.ch>=0)D*=.85;
      if(gc.mat.visc)v=add(v,rel,-Math.min(1,gc.mat.visc*h));
      this.w+=D*h/(S.k*this.R)}
    else if(!gc&&ride&&thr>0){this.w+=S.F*.35*thr*h/(S.k*this.R)*clamp(1-this.w*this.R/S.vmax,0,1)}
    this.w=clamp(this.w,-46,46);
    // 6. normal impulses
    for(const q of cs){q.vb=q.b.velAt(q.y);q.vn0=dot(sub(v,q.vb),q.n);q.jn=0}
    let hit=0,hc=null;this.jt=ride&&cs.some(q=>q.mat.bounce&&dot(q.n,this.U)>.55)?(this.jt||0)+h:0; // rolling onto a spring sets it off too
    for(let it=0;it<6;it++)for(const q of cs){const vr=dot(sub(v,it?q.b.velAt(q.y):q.vb),q.n),gap=q.d<0?-q.d/h:0;let tgt=-gap;
      if(q.vn0<-.9){const e0=q.mat.bounce?0:Math.max(q.mat.e??.12,S.e*Math.sqrt(Math.min(1,W.g/9.81))*clamp((-q.vn0-1)/2.6,0,1));tgt=Math.max(tgt,-e0*q.vn0)}
      if(q.mat.bounce&&(q.vn0<-.4||this.jt>.07)&&dot(q.n,this.U)>.55)tgt=Math.max(tgt,q.mat.bounce*Math.sqrt(W.g/9.81+.0));
      let J=(tgt-vr)/(1+q.b.invAt(q.y,q.n));const j0=q.jn;q.jn=Math.max(0,j0+J);J=q.jn-j0;if(J){v=add(v,q.n,J);q.b.push(q.y,mul(q.n,-J))}}
    let Nsum=0;
    for(const q of cs){if(-q.vn0>hit){hit=-q.vn0;hc=q}if(q.jn>0){if(q.b.trig<0&&q.b.touch)q.b.trig=0;if(q===gc)Nsum+=(q.jn+(q.jc||0))/h}
      if(q.mat.hit&&ride&&len(sub(q.vb,this.v))>1.6&&this.crash('hit')){v=add(mul(v,.35),[q.n[0],0,q.n[2]],3.4);v[1]+=2.2;break}}
    if(gc){const nn=Math.min(Nsum,g*4);this.N+=(nn-this.N)*Math.min(1,16*h)}
    // impacts: tipping torque when hit away from the wheel's plane, and events
    if(hc&&hit>.9){const q=hc,rc=sub(q.y,p),tq=dot(cross(rc,q.n),H),wall=dot(q.n,this.U)<.5;
      if(hit>1.3)this.dphi+=clamp(tq*(hit-.9)*(wall?1.5:.9)*(1-.45*A),-7,7);
      if(this.hitT<=0&&!q.mat.bounce){this.ev.push({t:wall?'bump':'land',v:hit,mat:q.mat,n:q.n,y:q.y});this.hitT=.09}
      if(q.mat.bounce&&q.jn>0&&this.hitT<=0&&dot(q.n,this.U)>.55){this.ev.push({t:'boing',v:q.mat.bounce,y:q.y,b:q.b});this.hitT=.2;this.air=.2}
      if(ride){if(wall&&hit>6.4+3*A)this.crash('wall');else if(!wall&&Math.abs(this.phi)>.92+.25*A&&hit>2.6)this.crash('land')}}
    // 7. friction: rolling along the wheel, grip across it, both inside one friction circle
    let al=0;
    for(const q of cs){const jn=q.jn+(q.jc||0);if(jn<=0)continue;const t=cross(q.n,this.s_),tl=len(t);if(tl<.05){ // lying flat: plain sliding friction
        const u=sub(v,q.b.velAt(q.y)),ut2=add(u,q.n,-dot(u,q.n)),l=len(ut2);if(l>1e-6){const J=Math.min(l,(q.mat.mu??1)*.5*jn);v=add(v,ut2,-J/l)}continue}
      const tf=mul(t,1/tl),tr=cross(tf,q.n);let u=sub(v,q.b.velAt(q.y));if(q.mat.conv)u=sub(u,q.mat.convL?mv(q.b.R,q.mat.conv):q.mat.conv);
      const rc=sub(q.y,p),ax=dot(rc,this.s_),Re=Math.hypot(...add(rc,this.s_,-ax)),sf=dot(u,tf)-this.w*Re,sl=dot(u,tr);
      let Jf=-sf/(1+Re*Re/this.I+q.b.invAt(q.y,tf)),Jl=-sl/(1+q.b.invAt(q.y,tr));const lim=(q.mat.mu??1)*S.mu*jn*(this.st==='ride'?1:.55),l=Math.hypot(Jf,Jl);
      q.slip=l>lim*1.02;if(l>lim){const k=lim/l;Jf*=k;Jl*=k}
      v=[v[0]+tf[0]*Jf+tr[0]*Jl,v[1]+tf[1]*Jf+tr[1]*Jl,v[2]+tf[2]*Jf+tr[2]*Jl];this.w-=Jf*Re/this.I;q.b.push(q.y,[-(tf[0]*Jf+tr[0]*Jl),-(tf[1]*Jf+tr[1]*Jl),-(tf[2]*Jf+tr[2]*Jl)]);
      if(q===gc){al+=Jl/h*dot(tr,r);this.slip=q.slip?l/Math.max(lim,1e-6):0}}
    this.alat+=(al-this.alat)*Math.min(1,20*h);
    // 8. balance. The mouse leans the wheel; the lean, not the stick, is what turns it.
    vf=dot(sub(v,vb),H);const av=Math.abs(vf),ga=Math.max(gc?Math.min(this.N,g*2.2):g,g*.35);
    if(this.st==='ride'){
      if(gc){const gl=Math.min(9.2,.92*mu*ga+.25*(1-A)*ga),Omx=Math.min(5.4,gl/Math.max(av,.35)),Od=clamp(e*6.5,-Omx,Omx)*(this.loopT>0?.35:1);
        const pt=clamp(Math.atan(vf*Od/ga),-.74,.74),wn=lerp(7.5,11,smooth(0,3,av));
        const fall=(ga*Math.sin(this.phi)-this.alat*Math.cos(this.phi))/.8;
        this.dphi+=(clamp(wn*wn*(pt-this.phi)-2*.82*wn*this.dphi,-46-40*A,46+40*A)+clamp(fall,-14,14)*(1-.6*A)*smooth(.5,2,av))*h;
        const k=smooth(1.2,3.2,av),Ol=ga*Math.tan(clamp(this.phi,-1,1))/(vf||.01),Oc=lerp(Od,clamp(Ol,-5.4,5.4),k);this.Om+=(Oc-this.Om)*Math.min(1,16*h);
        const wb=dot(gc.b.wv,U);this.turn((this.Om-wb)*h);
        const lim=S.tip+.28*A;if(Math.abs(this.phi)>lim&&!this.crash('tip'))this.phi=clamp(this.phi,-lim,lim)}
      else{this.dphi+=(-(4+20*A)*this.phi-(1.6+3.4*A)*this.dphi)*h;this.Om*=1-2.2*h;const ac=(W.airc||0)+lerp(.5,2.6,A);
        if(m>.08){const slow=clamp((1.8-v[0]*c.dx-v[2]*c.dz)/.6,0,1),q=Math.max(ac*Math.min(1,Math.abs(e)*2),2.4*slow);/* a hop from a standstill can still be steered onto a ledge */this.turn(clamp(e,-1,1)*lerp(.7,2.2,A)*h);v=[v[0]+c.dx*m*h*q,v[1],v[2]+c.dz*m*h*q];if(W.airc){v[0]+=c.dx*m*W.airc*h;v[2]+=c.dz*m*W.airc*h}}
        this.turn(this.Om*h*.4)}
      this.phi+=this.dphi*h}
    else if(this.st==='crash'){ // the wheel drops flat like a coin
      if(this.sT<.25){const l=len(v);if(l>7.5)v=mul(v,7.5/l)}
      this.dphi+=(9.81*Math.sin(this.phi||.01)/.55-this.dphi*.5)*h;this.phi+=this.dphi*h;const L=1.5;if(Math.abs(this.phi)>L){this.phi=L*Math.sign(this.phi);this.dphi*=-.38}
      this.w*=1-3*h;this.Om+=(3*Math.sign(this.phi)-this.Om)*h;if(gc){v=add(v,sub(v,vb),-Math.min(1,1.8*h));this.turn(this.Om*h)}
      if(this.sT>1.05&&gc){this.st='mount';this.sT=0;this.phi0=this.phi;this.ev.push({t:'mount'})}}
    else if(this.st==='mount'){const k=smooth(0,.42,this.sT);this.phi=this.phi0*(1-k);this.dphi=0;this.w*=1-8*h;if(gc)v=add(v,sub(v,vb),-Math.min(1,9*h));
      if(this.sT>.42){this.st='ride';this.sT=0;this.phi=0;this.safe=.8;this.Om=0;this.alat=0}}
    // 9. jump: hold to charge, let go to hop
    const jam=!gc&&cs.length>1&&len(v)<.6; // jammed between two walls: pushing off them works like the ground
    this.air=gc||jam?0:this.air+h;if(this.buf>0)this.buf-=h;
    if(ride){if(c.jump){if(this.ch<0){this.ch=0;this.ev.push({t:'charge'})}this.ch=Math.min(1,this.ch+h/.5)}
      else if(this.ch>=0){this.buf=.14*Math.sqrt(9.81/g);this.bufC=this.ch;this.ch=-1}
      if(this.buf>0&&this.air<(.1+.09*A)*Math.sqrt(9.81/g)&&this.sinceJ>.2){const j=lerp(3,5.15,this.bufC)*S.jump,u=norm(add(mul(this.U,.8),this.gn,.2)),vu=dot(v,u)-dot(vb,u);v=add(v,u,j-Math.min(0,vu)-Math.max(0,vu)*.35);this.buf=0;this.sinceJ=0;this.air=.12;this.gnd=false;this.ev.push({t:'jump',v:j})}}
    this.sinceJ=(this.sinceJ??1)+h;
    // 10. move, then ease out of any overlap
    p=add(p,v,h);for(const q of cs)if(q.d>.0015)p=add(p,q.g,Math.min((q.d-.0015)*.35,.02));
    this.v=v;this.p=p;this.rot+=this.w*h}
  turn(a){if(!a)return;const c=Math.cos(a),s=Math.sin(a),{h,r}=this;this.h=norm([h[0]*c+r[0]*s,h[1]*c+r[1]*s,h[2]*c+r[2]*s]);this.r=cross(this.h,this.U)}
}
