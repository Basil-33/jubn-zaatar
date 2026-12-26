// Level builder: a cursor that walks forward laying solid things, and remembers the route.
import{Mesh,Body,World,I3,mm,mv,add,sub,mul,len,norm,cross,dot,lerp,clamp}from'./phys.js';
import{G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ}from'./geo.js';
export const D=Math.PI/180;
export const PM={
  wood:{mu:1,sfx:'wood'},stone:{mu:1,sfx:'stone'},tile:{mu:.95,sfx:'tile'},metal:{mu:.85,sfx:'metal'},cloth:{mu:1.15,e:.04,sfx:'soft'},rubber:{mu:1.3,e:.3,sfx:'rubber'},
  ice:{mu:.13,sfx:'ice'},slick:{mu:.3,sfx:'ice'},snow:{mu:.8,sfx:'snow',visc:.12},cheese:{mu:1.15,sfx:'soft'},honey:{mu:1,visc:2.6,sfx:'honey'},sand:{mu:.9,visc:.35,sfx:'sand'},
  track:{mu:1.5,sfx:'track',loop:1},bank:{mu:1.4,sfx:'track',bank:.75},pipe:{mu:1.2,sfx:'metal',bank:.8},icebank:{mu:.16,sfx:'ice',bank:.8},glass:{mu:.8,sfx:'tile'},moon:{mu:1.7,sfx:'sand'},
};
// real pendulum: period from its length
export const pendT=(L,g=9.81)=>2*Math.PI*Math.sqrt(L/g);
const WALL={mu:.1,e:.12,sfx:'rubber'};
export const jelly=b=>({mu:1,bounce:b,sfx:'soft'});
// which physical surface each look has unless told otherwise
const LOOK={wood:'wood',woodD:'wood',woodL:'wood',ruler:'wood',marble:'stone',tile:'tile',checker:'tile',steel:'metal',brass:'metal',copper:'metal',china:'tile',plastic:'tile',paper:'wood',sadu:'cloth',sadu2:'cloth',velvet:'cloth',cloth:'cloth',rubber:'rubber',ice:'ice',snow:'snow',glass:'glass',plaster:'stone',coral:'stone',roshan:'wood',cheese:'cheese',moon:'moon',track:'track',stripe:'wood',spice:'sand',crate:'wood',glow:'tile',honey:'honey',jelly:'cloth',leaf:'cloth',matte:'stone',rope:'cloth',dial:'tile'};

const DT={woodL:'#e9bf88',woodD:'#8d5c3e',crate:'#e2b67c',rope:'#cda56a',leaf:'#5d9e4a'};
export class Course{
  constructor(o={}){Object.assign(this,{g:9.81,airc:0,x:[0,0,0],yaw:0,w:3},o);
    this.vis=new Map();this.cp_=[];this.cP=[];this.cS=[];this.cM=[];this.mats=[];this.dyn=[];this.path=[];this.cps=[];this.crumbs=[];this.golds=[];this.zones=[];this.signs=[];this.debris=[];this.fx=[];this.lights=[]}
  // ---- frames of reference
  fwd(){return[-Math.sin(this.yaw),0,-Math.cos(this.yaw)]}
  rgt(){return[Math.cos(this.yaw),0,-Math.sin(this.yaw)]}
  at(f=0,r=0,u=0){const a=this.fwd(),b=this.rgt(),x=this.x;return[x[0]+a[0]*f+b[0]*r,x[1]+u,x[2]+a[2]*f+b[2]*r]}
  T(f=0,r=0,u=0,o={}){let R=rotY(this.yaw+(o.yaw||0));if(o.pitch)R=mm(R,rotX(o.pitch));if(o.roll)R=mm(R,rotZ(o.roll));if(o.R)R=mm(R,o.R);return{R,t:this.at(f,r,u),k:o.k||1}}
  // ---- solids
  mi(m){let i=this.mats.indexOf(m);if(i<0){i=this.mats.length;this.mats.push(m)}return i}
  put(g,mat,M,o={}){const vk=o.ns?mat+'~':mat;let v=this.vis.get(vk);if(!v)this.vis.set(vk,v={g:new G(),c:[],a:[]});v.g.add(g,M);for(let i=0;i<g.count;i++)v.c.push(o.tint||DT[mat]||'');
    let lo=1e9,hi=-1e9;for(let i=1;i<g.p.length;i+=3){if(g.p[i]<lo)lo=g.p[i];if(g.p[i]>hi)hi=g.p[i]}const tall=hi-lo>.7&&hi-lo<9;for(let i=1;i<g.p.length;i+=3)v.a.push(tall?.66+.34*Math.min(1,(g.p[i]-lo)/.55):1);
    if(o.col!==false){const c=new G().add(o.col||g,M),pm=o.ph?(typeof o.ph==='string'?PM[o.ph]:o.ph):PM[LOOK[mat]]||PM.wood,id=this.mi(pm);
      for(const x of c.p)this.cP.push(x);for(let i=0;i<c.s.length;i++){this.cM.push(id);for(let k=0;k<9;k++)this.cS.push(c.s[i]&&!o.hard?c.n[i*9+k]:0)}}
    return this}
  deco(g,mat,M,tint,ns){return this.put(g,mat,M,{tint,col:false,ns})}
  far(g,mat,M,tint){return this.put(g,mat,M,{tint,col:false,ns:true})} // scenery that must not shade the course
  // parts: [[g,mat,{tint,t,R,k,col,ph}],...]  M: where its origin sits
  body(parts,M,o={}){const vis=[],P=[],S=[],K=[],mats=[];
    for(const[g,mat,q={}]of parts){vis.push({g:new G().add(g,{R:q.R||I3(),t:q.t||[0,0,0],k:q.k||1}),mat,tint:q.tint||DT[mat]||''});if(q.col===false)continue;
      const c=new G().add(q.col||g,{R:q.R||I3(),t:q.t||[0,0,0],k:q.k||1}),pm=q.ph?(typeof q.ph==='string'?PM[q.ph]:q.ph):o.ph?(typeof o.ph==='string'?PM[o.ph]:o.ph):PM[LOOK[mat]]||PM.wood;let id=mats.indexOf(pm);if(id<0){id=mats.length;mats.push(pm)}
      for(const x of c.p)P.push(x);for(let i=0;i<c.s.length;i++){K.push(id);for(let k=0;k<9;k++)S.push(c.s[i]?c.n[i*9+k]:0)}}
    const ax=o.axis?norm(mv(M.R,o.axis)):[0,1,0],me=P.length?new Mesh(P,S,K):new Mesh([0,0,0,.01,0,0,0,.01,0]);
    const b=new Body(me,{...o,R0:M.R,p:[...M.t],axis:ax,mats,ghost:o.ghost||!P.length});this.dyn.push({b,vis,o});return b}
  spin(parts,M,rate,o={}){const p=[...M.t],ph=o.phase||0;return this.body(parts,M,{axis:[0,1,0],...o,kind:'kin',fn:t=>[p[0],p[1],p[2],ph+(o.turnAt?o.turnAt(t):rate*t)]})}
  swing(parts,M,amp,T,o={}){const p=[...M.t],ph=o.phase||0;return this.body(parts,M,{axis:[0,0,1],...o,kind:'kin',fn:t=>[p[0],p[1],p[2],amp*Math.sin(Math.PI*2*(t/T+ph))]})}
  // slides between M and M+d (world vector) and back, resting at each end
  shuttle(parts,M,d,T,o={}){const p=[...M.t],ph=o.phase||0,rest=o.rest??.18;return this.body(parts,M,{...o,kind:'kin',fn:t=>{let q=((t/T+ph)%1+1)%1,s=q<.5?q*2:2-q*2;s=clamp((s-rest)/(1-2*rest),0,1);s=s*s*(3-2*s);return[p[0]+d[0]*s,p[1]+d[1]*s,p[2]+d[2]*s,0]}})}
  // moves in a circle without turning (ferris cabin)
  orbit(parts,M,rad,rate,o={}){const p=[...M.t],f=o.dirA||this.fwd(),u=[0,1,0],ph=o.phase||0;return this.body(parts,M,{...o,kind:'kin',fn:t=>{const a=ph+(o.turnAt?o.turnAt(t):rate*t),c=Math.cos(a)*rad,s=Math.sin(a)*rad;return[p[0]+f[0]*c+u[0]*s,p[1]+f[1]*c+u[1]*s,p[2]+f[2]*c+u[2]*s,0]}})}
  // drops after being touched, comes back later
  faller(parts,M,o={}){const p=[...M.t],wait=o.wait??.8,back=o.back??4.2;return this.body(parts,M,{...o,kind:'kin',touch:true,fn:(t,b)=>{const q=b?b.trig:-1;if(q<0)return[p[0],p[1],p[2],0];if(q<wait){const s=Math.sin(q*55)*.03;return[p[0]+s,p[1]-q*.05,p[2],0]}
    const f=q-wait;if(q>back){b.trig=-1;return[p[0],p[1],p[2],0]}return[p[0]+Math.sin(wait*55)*.03,p[1]-wait*.05-Math.min(40,4.9*f*f),p[2],0]}})} // carries on from where the shaking left it: any jump here would fling the wheel
  // for the test driver: true when swinging things (period T, phase ph) will be aside after dt seconds
  static aside(l){return t=>l.every(([T,ph,dt])=>Math.abs(Math.sin(Math.PI*2*((t+dt)/T+ph)))>.62)}
  hinge(parts,M,o={}){return this.body(parts,M,{axis:[1,0,0],...o,kind:'hinge'})}
  // ---- route
  pt(f=0,r=0,u=0,o={}){const p=this.at(f,r,u);this.path.push({p,...o});return this}
  go(f,u=0){this.x=this.at(f,0,u);return this}
  turn(deg){this.yaw-=deg*D;return this} // positive = right
  // flat slab under the cursor, then move to its end
  plat(l,w=this.w,o={}){const h=o.h||.4;this.pt(Math.min(.3,l/2));const n=Math.max(1,Math.round(l/5));for(let i=1;i<n;i++)this.pt(l*i/n);
    this.put(o.g||box(w,h,l,o.b??.06),o.mat||'wood',this.T(l/2,o.r||0,-h/2),{...o,col:o.g?o.col:box(w,h,l,0)});this.pt(l-Math.min(.3,l/2));return this.go(l)}
  ramp(run,rise,w=this.w,o={}){const h=o.h||.3,L=Math.hypot(run,rise),a=Math.atan2(rise,run);this.pt(.05);
    const n=[Math.sin(a)*-1,Math.cos(a)];this.put(box(w,h,L,o.b??.05),o.mat||'wood',this.T(run/2+Math.sin(a)*h/2,o.r||0,rise/2-Math.cos(a)*h/2,{pitch:a}),{...o,col:box(w,h,L,0)});
    this.pt(run/2,0,rise/2,o.v?{v:o.v}:{});this.pt(run-.05,0,rise);return this.go(run,rise)}
  // empty space to jump. c = charge 0..1
  // a thin board from one height to another: covers cracks a slow wheel could sink into
  slat(f0,u0,f1,u1,w=3.5,o={}){const h=.1,a=Math.atan2(u1-u0,f1-f0),l=Math.hypot(f1-f0,u1-u0);return this.put(box(w,h,l,.03),o.mat||'woodL',this.T((f0+f1)/2+Math.sin(a)*h/2,0,(u0+u1)/2-Math.cos(a)*h/2,{pitch:a}),{tint:o.t,col:box(w,h,l,0)})}
  gap(d,dy=0,c=.5,o={}){const q=this.path[this.path.length-1];q.j=c;if(o.v)q.v=o.v;if(o.hold)q.hold=o.hold;if(o.need)q.need=o.need;if(o.cr){for(let i=1;i<=o.cr;i++){const t=i/(o.cr+1);this.cr(d*t,0,dy*t+4*t*(1-t)*(.5+c*.9)+.55)}}return this.go(d,dy)}
  // round platform: enter at the edge, leave from the far edge after an optional turn
  round(r,o={}){const h=o.h||.4;this.pt(.3);this.pt(r);const M=this.T(r,0,-h/2);if(o.g)this.put(o.g,o.mat||'wood',M,o);else this.put(cyl(r,h,o.seg||36,.06),o.mat||'wood',M,o);this.go(r);if(o.turn)this.turn(o.turn);this.pt(r-.3);return this.go(r)}
  // from path point a to the current one: if the wheel dies here it is sent back to the checkpoint
  trap(a){(this.traps=this.traps||[]).push([this.path[a],this.path[this.path.length-1]]);return this}
  // general ribbon: each piece {l, yaw, pitch, bank, side} in metres and degrees
  ribbon(segs,o={}){const w=o.w||this.w,h=o.h||.25,st=o.step||.35;let p=[...this.x],f=this.fwd(),u=[0,1,0],bk=0,pit=0;if(o.p0){pit=o.p0*D;}
    const F=[];const LP=[];const push=()=>{const c=Math.cos(bk),s=Math.sin(bk);const r0=norm(cross(f,u));const r=add(mul(r0,c),u,-s),uu=add(mul(u,c),r0,s);F.push({p:[...p],r,u:uu,t:[...f]})};
    push();for(const q of segs){const n=Math.max(2,Math.ceil(q.l/st)),ds=q.l/n,b0=bk,b1=(q.bank??(bk/D))*D;if(q.pitch===360)LP.push({i:F.length-1,j:F.length-1+n,c:add(F[F.length-1].p,F[F.length-1].u,q.l/2/Math.PI),h:norm([f[0],0,f[2]])});
      for(let i=0;i<n;i++){const e=q.ease?Math.sin((i+.5)/n*Math.PI)*Math.PI/2:1;const a=(q.pitch||0)*D/n*e,y=-(q.yaw||0)*D/n*e;if(a){const r=norm(cross(f,u)),c=Math.cos(a),s=Math.sin(a),f2=add(mul(f,c),u,s);u=norm(add(mul(u,c),f,-s));f=norm(f2)}
        if(y){const c=Math.cos(y),s=Math.sin(y);const ax=o.flatYaw===false?u:[0,1,0];const rt=v=>{const d=dot(ax,v),cr=cross(ax,v);return[v[0]*c+cr[0]*s+ax[0]*d*(1-c),v[1]*c+cr[1]*s+ax[1]*d*(1-c),v[2]*c+cr[2]*s+ax[2]*d*(1-c)]};f=norm(rt(f));u=norm(rt(u))}
        const r=norm(cross(f,u));p=add(p,f,ds);if(q.side){const z=(i+.5)/n;p=add(p,r,q.side/n*6*z*(1-z))}if(o.helix){const tot=segs.reduce((a,b)=>a+b.l,0);p[1]+=o.helix*ds/tot}bk=lerp(b0,b1,(i+1)/n);push()}
      q.end=F.length-1}
    const sec=o.sec||[[-w/2,0],[w/2,0],[w/2,-h],[-w/2,-h]];this.put(sweep(F,sec,{closed:!o.open,smooth:!!o.smooth,caps:!o.open}),o.mat||'track',{},{...o});
    if(o.open){const back=sec.map(s=>[s[0],s[1]]).reverse();const g=sweep(F,back,{smooth:!!o.smooth,caps:false});this.put(g,o.mat2||o.mat||'track',{},{...o,col:false,tint:o.tint2||o.tint})}
    if(o.rail){const wh=o.wall===1?.42:o.wall||0;for(const s of[-1,1]){const pts=F.filter((_,i)=>i%2===0||i===F.length-1).map(q=>({p:add(add(q.p,q.r,s*(w/2+(wh>.5?.12:.03))),q.u,wh>.5?wh:.1),up:q.u}));this.put(sweep(frames(pts),circ(.11,8),{closed:true,smooth:true}),o.railMat||'plastic',{},{tint:o.railTint||'#fff',col:false});
      if(o.wall)this.put(sweep(F.map(q=>({...q,p:add(q.p,q.r,s*(w/2+.06))})),s>0?[[0,-.1],[-.0,wh],[.12,wh],[.12,-.1]]:[[-.12,-.1],[-.12,wh],[0,wh],[0,-.1]],{closed:true}),o.railMat||'plastic',{},{tint:o.railTint||'#fff',ph:WALL})}}
    const every=Math.max(1,Math.round((o.every||1.6)/st)),P0=this.path.length;for(let i=0;i<F.length;i+=every)this.path.push({p:F[i].p,...(o.v?{v:o.v}:{}),...(o.free?{free:1}:{}),...(i===0&&o.p0o||{})});const E=F[F.length-1];this.path.push({p:E.p,...(o.end||{})});for(const q of LP)(this.loops=this.loops||[]).push({a:this.path[P0+Math.floor(q.i/every)],b:this.path[Math.min(this.path.length-1,P0+Math.ceil(q.j/every))],c:q.c,h:q.h}); // where full loops are, for the camera
    
    this.x=[...E.p];this.yaw=Math.atan2(-E.t[0],-E.t[2]);this.last=F;return this}
  cp(o={}){this.pt(o.f||0);this.cps.push({p:this.at(o.f||0),yaw:this.yaw,i:this.path.length-1,w:o.w||this.w});return this}
  start(){this.pt(.2);this.st={p:this.at(.2),yaw:this.yaw};return this}
  finish(f=0){this.pt(f);this.fin={p:this.at(f),yaw:this.yaw};return this}
  // ---- things to pick up
  cr(f,r=0,u=.55){this.crumbs.push(this.at(f,r,u));return this}
  crs(n,f0,f1,r0=0,r1=r0,u=.55){for(let i=0;i<n;i++){const t=n<2?.5:i/(n-1);this.cr(lerp(f0,f1,t),lerp(r0,r1,t),u)}return this}
  gold(f,r=0,u=.8){this.golds.push(this.at(f,r,u));return this}
  sign(txt,f=0,r=0,u=0,o={}){this.signs.push({txt,p:this.at(f,r,u),yaw:this.yaw+(o.yaw||0),k:o.k||1,post:o.post!==false});return this}
  zone(fn,o={}){this.zones.push({f:fn,...o});return this}
  // column of moving air: box in the cursor's frame, a = acceleration (world)
  wind(f0,f1,r,u0,u1,a,o={}){const F=this.fwd(),R=this.rgt(),x=[...this.x];const z={a,on:true,f:(p,v,t)=>{const d=sub(p,x),q=d[0]*F[0]+d[2]*F[2],s=d[0]*R[0]+d[2]*R[2],y=d[1];if(q<f0||q>f1||Math.abs(s-(o.r||0))>r||y<u0||y>u1)return null;const k=o.gust?Math.max(0,Math.sin(t*o.gust)):1;if(o.cap){const vy=v[1],q=o.drag||0;return[a[0]*k-v[0]*q,a[1]*k*clamp(1.4-vy/o.cap,0,1.4),a[2]*k-v[2]*q]}return[a[0]*k,a[1]*k,a[2]*k]}};
    this.zones.push(z);this.fx.push({t:'wind',f0,f1,r,u0,u1,a,x,yaw:this.yaw,o});return this}
  done(){const W=this.world=new World();W.g=this.g;W.airc=this.airc;W.zones=this.zones;
    const m=new Mesh(this.cP,this.cS,this.cM);W.add(new Body(m,{mats:this.mats}));for(const d of this.dyn)W.add(d.b);
    let s=0;const raw=this.path;this.path=this.path.filter((q,i,a)=>{if(!i)return true;const l=len(sub(q.p,a[i-1].p));if(l<.02){Object.assign(a[i-1],{...q,p:a[i-1].p});q.dead=a[i-1];return false}return true});
    this.path.forEach((q,i,a)=>{if(i)s+=len(sub(q.p,a[i-1].p));q.s=s});this.L=s;
    if(this.mods){const sOf=q=>{while(q.dead)q=q.dead;return q.s};this.modS=this.mods.map(([k,a,b])=>[k,sOf(raw[a]),sOf(raw[b])])}
    for(const c of this.cps){let b=0,bd=1e9;this.path.forEach((q,i)=>{const d=len(sub(q.p,c.p));if(d<bd){bd=d;b=i}});c.s=this.path[b].s;c.i=b}
    this.cps.sort((a,b)=>a.s-b.s);this.cP=this.cS=this.cM=null;return this}
}
export{G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,sub,mul,len,norm,cross,dot,lerp,clamp};
