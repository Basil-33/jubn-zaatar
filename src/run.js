// One attempt at a level: progress, checkpoints, pickups, falling, finishing. No drawing here.
import{Wheel,SPECS,sub,len,dot,add,mul,clamp,norm}from'./phys.js';
export class Run{
  constructor(C,spec=SPECS.cheese,assist=.5){this.C=C;this.W=C.world;this.wh=new Wheel(this.W,spec);this.wh.assist=assist;this.restart()}
  restart(){const C=this.C;this.W.reset();this.t=0;this.time=0;this.falls=0;this.cp=-1;this.s=0;this.maxS=0;this.got=new Set();this.gold=new Set();this.state='play';this.ev=[];this.sT=0;this.started=false;this.spawn()}
  spawn(){const c=this.cp<0?this.C.st:this.C.cps[this.cp],n=[c.p[0],c.p[1]+this.wh.R+.03,c.p[2]];this.wh.place(n,c.yaw);this.s=this.cp<0?0:c.s;this.state='play';this.sT=0;for(const d of this.C.dyn)if(d.b.kind!=='kin'||d.b.touch)d.b.reset()}
  near(){ // closest place on the route, looking around the current one
    const P=this.C.path,p=this.wh.p,q=[p[0],p[1]-this.wh.R,p[2]];let bs=this.s,bd=1e9,bi=0;
    const scan=(lo,hi,k)=>{for(let i=0;i<P.length-1;i++){if(P[i+1].s<lo||P[i].s>hi)continue;const a=P[i].p,b=P[i+1].p,d=sub(b,a),l=dot(d,d),t=l?clamp(dot(sub(q,a),d)/l,0,1):0,c=len(sub(q,add(a,d,t)))+k*Math.abs(P[i].s+Math.sqrt(l)*t-this.s);if(c<bd){bd=c;bs=P[i].s+Math.sqrt(l)*t;bi=i}}};
    scan(this.s-7,this.s+12,.04);if(bd>5)scan(-1,1e9,.02);this.dist=bd;this.i=bi;return bs}
  step(dt,c){
    const w=this.wh;this.sT+=dt;this.t+=dt;
    if(this.state==='play'){if(!this.started&&(c.m>.1||c.jump))this.started=true;if(this.started)this.time+=dt}
    if(this.state==='fall'){w.st='gone';w.step(dt,{dx:0,dz:0,m:0,jump:false});if(this.sT>.75){this.spawn();this.ev.push({t:'spawn'})}return}
    w.step(dt,this.state==='win'?{dx:0,dz:0,m:0,jump:false}:c);
    for(const e of w.ev)this.ev.push(e);w.ev.length=0;
    if(this.state==='win'){ // come to rest by the trophy instead of rolling away
      const k=Math.exp(-4.5*dt),f=this.C.fin.p;w.v[0]=w.v[0]*k+(f[0]-w.p[0])*2.6*dt;w.v[2]=w.v[2]*k+(f[2]-w.p[2])*2.6*dt;w.w*=k;w.Om*=k}
    if(this.state!=='play')return;
    this.s=this.near();this.maxS=Math.max(this.maxS,this.s);
    const p=w.p,top=add(p,w.b,1.1);
    const hit=(q,r)=>{const d=sub(top,p),t=clamp(dot(sub(q,p),d)/dot(d,d),0,1);return len(sub(q,add(p,d,t)))<r};
    this.C.crumbs.forEach((q,i)=>{if(!this.got.has(i)&&Math.abs(q[0]-p[0])<2&&Math.abs(q[2]-p[2])<2&&hit(q,.72)){this.got.add(i);this.ev.push({t:'crumb',i,p:q})}});
    this.C.golds.forEach((q,i)=>{if(!this.gold.has(i)&&hit(q,.95)){this.gold.add(i);this.ev.push({t:'gold',i,p:q})}});
    for(let i=this.cp+1;i<this.C.cps.length;i++){const c=this.C.cps[i],d=sub(p,c.p);if(Math.hypot(d[0],d[2])<c.w/2+.7&&d[1]>-.4&&d[1]<3){this.cp=i;this.ev.push({t:'cp',i,p:c.p});break}}
    const f=this.C.fin,d=sub(p,f.p);if(Math.hypot(d[0],d[2])<1.7&&Math.abs(d[1])<2.6&&this.s>this.C.L*.8){this.state='win';this.sT=0;this.ev.push({t:'win'});return}
    if(this.C.traps){const tr=this.C.traps.some(([a,b])=>this.s>a.s+2&&this.s<b.s)&&Math.hypot(...w.v)<2.2;this.trT=tr?(this.trT||0)+dt:0;if(this.trT>1.1){this.trT=0;this.ev.push({t:'slow'});return this.fall()}}
    let lo=1e9;for(const q of this.C.path)if(Math.abs(q.s-this.s)<16)lo=Math.min(lo,q.p[1]);
    let dead=p[1]<lo-(this.C.killD||6.5);if(!dead&&this.C.kill)dead=this.C.kill(p);
    if(dead)this.fall()}
  fall(){if(this.state!=='play')return;this.state='fall';this.sT=0;this.falls++;this.ev.push({t:'fall',p:[...this.wh.p]})}
}
// small seeded random
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Test driver: follows the route with the same controls a player has. noise 0 = steady hands.
export class Bot{
  constructor(run,o={}){this.r=run;this.n=o.noise||0;this.R=rng(o.seed||1);this.lag=[];this.lagN=Math.round((o.delay||0)*60/(o.every||1));this.vk=o.speed||1;this.prep()}
  prep(){const P=this.r.C.path;for(let i=0;i<P.length;i++){const q=P[i];q.vl=q.v||(q.free?99:9);if(!q.free&&i&&i<P.length-1){const a=sub(q.p,P[i-1].p),b=sub(P[i+1].p,q.p);a[1]=b[1]=0;const la=len(a),lb=len(b);if(la>.05&&lb>.05&&!q.j&&!P[i-1].j){const c=clamp(dot(a,b)/la/lb,-1,1),th=Math.acos(c);if(th>.12){const R=Math.max(.35,Math.min(.45/(1/Math.cos(Math.min(th,2.9)/2)-1),Math.min(la,lb)/Math.tan(th/2)*1.3));q.vl=Math.min(q.vl,Math.max(1.4,Math.sqrt(6.2*R)))}}}}}
  pos(q){return q.dyn?q.dyn():q.p}
  on(q){const a=q.dyn(),p=this.r.wh.p;return Math.hypot(a[0]-p[0],a[2]-p[2])<2.3&&Math.abs(p[1]-this.r.wh.R-a[1])<1.4}
  back(s){const P=this.r.C.path,c=this.r.s;for(let k=0;k<P.length-1&&P[k+1].s<=c;k++)if(P[k].j!=null)s=Math.max(s,P[k+1].s+.9);const f=this.r.cp>=0?this.r.C.cps[this.r.cp].s-.5:0;if(f<c)s=Math.max(s,f);let b=P[0];for(const q of P){if(q.s>s)break;b=q}return b.p}
  ctrl(dt){const r=this.r,w=r.wh,P=r.C.path,s=r.s,v=w.v,hv=Math.hypot(v[0],v[2]),T=r.W.t;
    if(r.state!=='play'||w.st!=='ride'){this.err=undefined;this.bk=0;return this.out({dx:0,dz:0,m:0,jump:false})}
    let i=r.i||0;while(i<P.length-2&&P[i+1].s<=s+.02)i++;
    // next jump mark
    let j=-1;for(let k=Math.max(0,i-1);k<P.length;k++){if(P[k].s>s+14)break;if(P[k].j!=null&&P[k].s>=s-.45){j=k;break}}
    // passed a mark (in the gap now)?
    let gapTo=null;for(let k=Math.max(0,i-1);k<=i+1&&k<P.length-1;k++)if(P[k].j!=null&&s>P[k].s-.02&&s<P[k+1].s){gapTo=k+1}
    const fr=P[Math.min(P.length-1,i+1)].free,LA=fr?clamp(.9+.48*hv,1.1,6.4):clamp(.9+.3*hv,1.1,3);let tg=null;
    if(!w.gnd&&j>=0&&P[j].s-s<.6)gapTo=j+1;
    if(gapTo!=null)tg=this.pos(P[gapTo]);
    else{let want=s+LA;if(j>=0&&want>P[j].s){tg=this.pos(P[j]);if(P[j].s-s<1.2){const n=this.pos(P[j+1]),a=this.pos(P[j]);tg=add(a,norm(sub(n,a)),1.6)}}
      else for(let k=i;k<P.length;k++){if(P[k].dyn&&P[k].s<=want+.5&&P[k].s>=s-.6){tg=this.pos(P[k]);break}if(P[k].s>=want||k===P.length-1){const a=P[Math.max(0,k-1)],b=P[k],l=b.s-a.s,t=l?clamp((want-a.s)/l,0,1):1;tg=add(a.p,sub(b.p,a.p),t);break}}}
    let d=sub(tg,w.p);const dl=Math.hypot(d[0],d[2])||1;let dx=d[0]/dl,dz=d[2]/dl;
    if(w.loopT>0&&w.hd){const k=clamp(dot(sub(tg,w.p),w.s_)*.3,-.5,.5),z=[-w.hd[2],0,w.hd[0]];dx=w.hd[0]+z[0]*k;dz=w.hd[2]+z[2]*k;const l=Math.hypot(dx,dz);dx/=l;dz/=l}
    // speed plan
    let vd=7.2*this.vk,wt=99;for(let k=Math.max(0,i);k<P.length;k++){const q=P[k];let ds=q.s-s;if(ds>16)break;const on=q.wait&&q.dyn&&ds<.4&&this.on(q);if(ds<(on?-99:q.wait?-.9:-.3))continue;let vl=q.vl;if(q.wait&&!q.wait(T,r.W,w)){vl=0;wt=Math.min(wt,Math.abs(ds))}else if(ds<-.3)continue;if(on)ds=0;if(q.j!=null&&k!==gapTo-1)vl=Math.min(vl,q.v||9);vd=Math.min(vd,Math.sqrt(vl*vl+2*3.6*Math.max(0,ds-(vl?.25:.55))));}
    let m=clamp(vd/7.2*1.12+.04,0,1);const hx=w.h[0],hz=w.h[2],along=v[0]*hx+v[2]*hz;
    if((vd<.35&&hv<.6)||(wt<1.3&&hv<1.15)){m=0}else if(w.gnd&&along>vd+.7&&vd<7.1*this.vk&&gapTo==null&&!(w.loopT>0)){dx=-hx;dz=-hz;m=1}
    // jumping
    let jump=false;if(j>=0&&(w.gnd||w.air<.09*Math.sqrt(9.81/r.W.g))&&P[j].s-s<9){const q=P[j],c=q.j,ds=q.s-s;const err=this.n?(this.err??(this.err=(this.R()-.5)*2*this.n)):0;
      const ready=!q.hold||q.hold(T+Math.max(0,ds)/Math.max(hv,1),r.W);
      if(ds<Math.max(hv,1.2)*(c*.5+.03)+.2+err*hv&&(ready||w.ch>=0))jump=true;if(jump&&(ds<hv*.02+.12+err*hv*.6)&&(w.ch>=c*.93||(ds<-.1&&hv>1.5))){jump=false;this.err=undefined}}
    // caught on something: back off along the route and try again
    if(this.bk>0){this.bk-=dt;const a=this.back(s-5),q=sub(a,w.p),l=Math.hypot(q[0],q[2])||1;dx=q[0]/l;dz=q[2]/l;m=.8;jump=false;if(l<1)this.bk=0}
    else if(hv<.45&&w.gnd&&vd>1){this.st=(this.st||0)+dt;if(this.st>1){this.st=0;this.bk=1.5+this.R()*.6}}else this.st=0;
    // with thrusters: aim the flight at the landing spot
    if(r.W.airc&&!w.gnd&&gapTo!=null){const g=r.W.g,h=Math.max(.1,w.p[1]-w.R-tg[1]),tl=Math.max(.35,(v[1]+Math.sqrt(Math.max(.01,v[1]*v[1]+2*g*h)))/g),ax=(tg[0]-w.p[0])/tl-v[0],az=(tg[2]-w.p[2])/tl-v[2],l=Math.hypot(ax,az)||1;dx=ax/l;dz=az/l;m=clamp(l*1.6,0,1)}
    if(this.n){this.wob=(this.wob||0)*.96+(this.R()-.5)*this.n*1.1;const c=Math.cos(this.wob),q=Math.sin(this.wob);[dx,dz]=[dx*c-dz*q,dx*q+dz*c]}
    return this.out({dx,dz,m,jump})}
  out(c){if(!this.lagN)return c;this.lag.push(c);return this.lag.length>this.lagN?this.lag.shift():this.lag[0]}
}
