// Geometry as triangle soup: used both for drawing and for collision. No library needed.
import{add,sub,mul,cross,dot,norm,len,mv,mm,rotAxis,I3,lerp}from'./phys.js';

export class G{
  constructor(){this.p=[];this.n=[];this.u=[];this.s=[]} // s: 1 per triangle if its normals are safe to interpolate for physics
  tri(a,b,c,na,nb,nc,ua=[0,0],ub=[0,0],uc=[0,0],sm=0){
    const g=cross(sub(b,a),sub(c,a));if(dot(g,g)<1e-14)return this;
    if(dot(g,add(add(na,nb),nc))<0){[b,c]=[c,b];[nb,nc]=[nc,nb];[ub,uc]=[uc,ub]}
    this.p.push(...a,...b,...c);this.n.push(...na,...nb,...nc);this.u.push(...ua,...ub,...uc);this.s.push(sm);return this}
  quad(a,b,c,d,na,nb,nc,nd,ua,ub,uc,ud,sm=0){this.tri(a,b,c,na,nb,nc,ua,ub,uc,sm);return this.tri(a,c,d,na,nc,nd,ua,uc,ud,sm)}
  flat(a,b,c,d,ua,ub,uc,ud){const n=norm(cross(sub(b,a),sub(c,a)));return this.quad(a,b,c,d,n,n,n,n,ua,ub,uc,ud)}
  add(g,M=null){const n=g.p.length;if(!M){for(let i=0;i<n;i++){this.p.push(g.p[i]);this.n.push(g.n[i])}}
    else{const{R=I3(),t=[0,0,0],k=1}=M,K=Array.isArray(k)?k:[k,k,k],un=K[0]===K[1]&&K[1]===K[2];
      for(let i=0;i<n;i+=3){const a=mv(R,[g.p[i]*K[0],g.p[i+1]*K[1],g.p[i+2]*K[2]]);this.p.push(a[0]+t[0],a[1]+t[1],a[2]+t[2]);
        let q=[g.n[i],g.n[i+1],g.n[i+2]];if(!un)q=norm([q[0]/K[0],q[1]/K[1],q[2]/K[2]]);this.n.push(...mv(R,q))}}
    for(const x of g.u)this.u.push(x);for(const x of g.s)this.s.push(x);return this}
  get count(){return this.s.length}
}
export const rotY=a=>rotAxis([0,1,0],a),rotX=a=>rotAxis([1,0,0],a),rotZ=a=>rotAxis([0,0,1],a);

// box centred on origin; b = bevel for looks
export function box(w,h,d,b=.05){
  const g=new G(),H=[w/2,h/2,d/2];b=Math.min(b,H[0]*.45,H[1]*.45,H[2]*.45);
  if(b<=0.001){for(let k=0;k<3;k++)for(const s of[-1,1]){const i=(k+1)%3,j=(k+2)%3,P=(a,c)=>{const q=[0,0,0];q[k]=s*H[k];q[i]=a*H[i];q[j]=c*H[j];return q},n=[0,0,0];n[k]=s;const U=q=>uvFor(q,n);
      const A=P(-1,-1),B=P(1,-1),C=P(1,1),D=P(-1,1);g.quad(A,B,C,D,n,n,n,n,U(A),U(B),U(C),U(D))}return g}
  const pt=(k,s)=>{const q=[s[0]*(H[0]-b),s[1]*(H[1]-b),s[2]*(H[2]-b)];q[k]=s[k]*H[k];return q},nr=(k,s)=>{const n=[0,0,0];n[k]=s[k];return n};
  for(let k=0;k<3;k++)for(const sk of[-1,1]){const i=(k+1)%3,j=(k+2)%3,S=(a,c)=>{const s=[0,0,0];s[k]=sk;s[i]=a;s[j]=c;return s};
    const c=[S(-1,-1),S(1,-1),S(1,1),S(-1,1)],n=nr(k,c[0]),P=c.map(s=>pt(k,s));g.quad(...P,n,n,n,n,...P.map(q=>uvFor(q,n)))}
  for(let k=0;k<3;k++){const i=(k+1)%3,j=(k+2)%3;for(const a of[-1,1])for(const c of[-1,1]){const s0=[0,0,0],s1=[0,0,0];s0[i]=s1[i]=a;s0[j]=s1[j]=c;s0[k]=-1;s1[k]=1;
    const A=pt(i,s0),B=pt(i,s1),C=pt(j,s1),D=pt(j,s0),ni=nr(i,s0),nj=nr(j,s0);g.quad(A,B,C,D,ni,ni,nj,nj,uvFor(A,ni),uvFor(B,ni),uvFor(C,ni),uvFor(D,ni))}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z];g.tri(pt(0,s),pt(1,s),pt(2,s),nr(0,s),nr(1,s),nr(2,s))}
  return g}
export const uvFor=(q,n)=>{const a=Math.abs(n[0]),b=Math.abs(n[1]),c=Math.abs(n[2]);return b>=a&&b>=c?[q[0],q[2]]:a>=c?[q[2],q[1]]:[q[0],q[1]]};

// surface of revolution around y. pr: [[r,y],...] from bottom to top (outside on the right). sm: smooth across profile when angle is small
export function lathe(pr,seg=28,o={}){
  const g=new G(),{a0=0,a1=Math.PI*2,sm=true,uk=1}=o,n=pr.length,sn=[];
  for(let i=0;i<n-1;i++){const dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy)||1;sn.push([dy/l,-dr/l])}
  const vn=(i,k)=>{const a=sn[i],b=sn[k];if(!b||!sm||a[0]*b[0]+a[1]*b[1]<.75)return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[x/l,y/l]};
  let acc=0;const rm=Math.max(...pr.map(q=>q[0]));
  for(let i=0;i<n-1;i++){const[ra,ya]=pr[i],[rb,yb]=pr[i+1],L=Math.hypot(rb-ra,yb-ya);if(L<1e-6)continue;const na=vn(i,i-1),nb=vn(i,i+1),planar=Math.abs(sn[i][1])>.9;
    for(let j=0;j<seg;j++){const t0=a0+(a1-a0)*j/seg,t1=a0+(a1-a0)*(j+1)/seg,P=(r,y,t)=>[r*Math.cos(t),y,r*Math.sin(t)],N=(m,t)=>[m[0]*Math.cos(t),m[1],m[0]*Math.sin(t)];
      const A=P(ra,ya,t0),B=P(ra,ya,t1),C=P(rb,yb,t1),D=P(rb,yb,t0),U=(p,t,v)=>planar?[p[0],p[2]]:[t*rm*uk,v];
      g.quad(A,B,C,D,N(na,t0),N(na,t1),N(nb,t1),N(nb,t0),U(A,t0,acc),U(B,t1,acc),U(C,t1,acc+L),U(D,t0,acc+L),planar?0:1)}
    acc+=L}
  return g}
export const cyl=(r,h,seg=28,b=.03)=>{b=Math.min(b,r*.4,h*.4);return lathe([[0,-h/2],[r-b,-h/2],[r,-h/2+b],[r,h/2-b],[r-b,h/2],[0,h/2]],seg,{sm:true})};
export const sphere=(r,seg=20,rows=12,ky=1)=>{const p=[];for(let i=0;i<=rows;i++){const a=-Math.PI/2+Math.PI*i/rows;p.push([Math.max(0,Math.cos(a)*r),Math.sin(a)*r*ky])}return lathe(p,seg)};
export const torus=(R,r,seg=32,rows=12)=>{const p=[];for(let i=0;i<=rows;i++){const a=-Math.PI/2+Math.PI*2*i/rows;p.push([R+Math.cos(a)*r,Math.sin(a)*r])}return lathe(p,seg)};

// extrude a simple polygon given in x,z (any winding) from y=0 to y=h
export function prism(poly,h,b=0){
  let ar=0;const n=poly.length;for(let i=0;i<n;i++){const a=poly[i],c=poly[(i+1)%n];ar+=a[0]*c[1]-c[0]*a[1]}if(ar<0)poly=[...poly].reverse();
  const g=new G(),up=[0,1,0],dn=[0,-1,0],tri=ear(poly);
  for(const[a,c,d]of tri){const A=poly[a],B=poly[c],C=poly[d];g.tri([A[0],h,A[1]],[B[0],h,B[1]],[C[0],h,C[1]],up,up,up,A,B,C);g.tri([A[0],0,A[1]],[B[0],0,B[1]],[C[0],0,C[1]],dn,dn,dn,A,B,C)}
  let acc=0;for(let i=0;i<n;i++){const a=poly[i],c=poly[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1,nn=[dz/l,0,-dx/l];
    g.quad([a[0],0,a[1]],[c[0],0,c[1]],[c[0],h,c[1]],[a[0],h,a[1]],nn,nn,nn,nn,[acc,0],[acc+l,0],[acc+l,h],[acc,h]);acc+=l}
  return g}
function ear(P){const id=P.map((_,i)=>i),out=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=0;
  while(id.length>3&&guard++<2000){let ok=false;for(let i=0;i<id.length;i++){const a=id[(i+id.length-1)%id.length],b=id[i],c=id[(i+1)%id.length];if(cr(P[a],P[b],P[c])<=1e-9)continue;
      let inside=false;for(const q of id){if(q===a||q===b||q===c)continue;if(cr(P[a],P[b],P[q])>=0&&cr(P[b],P[c],P[q])>=0&&cr(P[c],P[a],P[q])>=0){inside=true;break}}
      if(inside)continue;out.push([a,b,c]);id.splice(i,1);ok=true;break}if(!ok)break}
  if(id.length===3)out.push([...id]);return out}

// sweep a section [[x,y],...] along frames {p,r,u}. Edges between consecutive section points become surfaces; the outside is on the left when walking the section.
export function sweep(fr,sec,o={}){
  const g=new G(),{closed=false,caps=true,smooth=false,uvk=1}=o,m=sec.length,E=closed?m:m-1,en=[];
  for(let i=0;i<E;i++){const a=sec[i],b=sec[(i+1)%m],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;en.push([-dy/l,dx/l,l])}
  const vn=(i,k)=>{const a=en[i],b=en[(k+E)%E];if(!smooth||(!closed&&(k<0||k>=E))||a[0]*b[0]+a[1]*b[1]<.7)return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[x/l,y/l]};
  const P=(f,s)=>[f.p[0]+f.r[0]*s[0]+f.u[0]*s[1],f.p[1]+f.r[1]*s[0]+f.u[1]*s[1],f.p[2]+f.r[2]*s[0]+f.u[2]*s[1]],N=(f,n)=>norm([f.r[0]*n[0]+f.u[0]*n[1],f.r[1]*n[0]+f.u[1]*n[1],f.r[2]*n[0]+f.u[2]*n[1]]);
  let L=0;for(let k=0;k<fr.length-1;k++){const f=fr[k],q=fr[k+1],dl=len(sub(q.p,f.p));let acc=0;
    for(let i=0;i<E;i++){const a=sec[i],b=sec[(i+1)%m],na=vn(i,i-1),nb=vn(i,i+1),l=en[i][2];
      g.quad(P(f,a),P(q,a),P(q,b),P(f,b),N(f,na),N(q,na),N(q,nb),N(f,nb),[acc*uvk,-L*uvk],[acc*uvk,-(L+dl)*uvk],[(acc+l)*uvk,-(L+dl)*uvk],[(acc+l)*uvk,-L*uvk],1);acc+=l}
    L+=dl}
  if(caps&&closed)for(const[f,s]of[[fr[0],-1],[fr[fr.length-1],1]]){const n=norm(mul(cross(f.u,f.r),s)),pp=sec.map(x=>[x[0],x[1]]);let ar=0;for(let i=0;i<m;i++){const a=pp[i],b=pp[(i+1)%m];ar+=a[0]*b[1]-b[0]*a[1]}
    const id=ar<0?pp.map((_,i)=>m-1-i):pp.map((_,i)=>i),Q=id.map(i=>pp[i]);for(const[a,b,c]of ear(Q))g.tri(P(f,Q[a]),P(f,Q[b]),P(f,Q[c]),n,n,n,Q[a],Q[b],Q[c])}
  return g}
// frames along a polyline or function; up hint given
export function frames(pts,up=[0,1,0]){
  return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=norm(sub(b.p||b,a.p||a)),q=p.p||p,U0=p.up||up,r=norm(cross(t,U0));return{p:q,r,u:cross(r,t),t}})}
export const circ=(r,n=10,cx=0,cy=0)=>Array.from({length:n},(_,i)=>{const a=-i/n*Math.PI*2;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
export const tube=(pts,r,n=10,o={})=>sweep(frames(pts,o.up),circ(r,n),{closed:true,smooth:true,...o});
// round rectangle section, clockwise so that outside is on the left
export const rrect=(w,h,r=.06,n=3)=>{const o=[];r=Math.min(r,w/2-.001,h/2-.001);for(const[cx,cy,a]of[[w/2-r,h/2-r,Math.PI/2],[w/2-r,-h/2+r,0],[-w/2+r,-h/2+r,-Math.PI/2],[-w/2+r,h/2-r,-Math.PI]])for(let i=0;i<=n;i++){const t=a-i/n*Math.PI/2;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return o};
export const bez=(a,b,c,d,n=16)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1,2].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
// sheet of cloth or terrain from a height function
export function grid(w,d,nx,nz,f,o={}){const g=new G(),P=(i,j)=>{const x=(i/nx-.5)*w,z=(j/nz-.5)*d;return[x,f(x,z),z]},N=(i,j)=>{const a=P(i-1,j),b=P(i+1,j),c=P(i,j-1),e=P(i,j+1);return norm(cross(sub(e,c),sub(b,a)))};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1),U=q=>[q[0]*(o.uk||1),q[2]*(o.uk||1)];g.quad(A,B,C,D,N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1),U(A),U(B),U(C),U(D),1);
    if(o.back){const m=q=>mul(q,-1);g.quad(add(A,[0,-o.back,0]),add(B,[0,-o.back,0]),add(C,[0,-o.back,0]),add(D,[0,-o.back,0]),m(N(i,j)),m(N(i+1,j)),m(N(i+1,j+1)),m(N(i,j+1)),U(A),U(B),U(C),U(D),0)}}
  return g}
