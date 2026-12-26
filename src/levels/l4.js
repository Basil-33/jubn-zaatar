import{Course,D,PM,jelly,pendT,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false};
// 4. Inside the clock: turning and torque
export default function(){
  const C=new Course({w:4.4});
  const deck=(l,w=5,o={})=>{C.put(box(w,.5,l,.08),'woodD',C.T(l/2,o.r||0,-.25),{tint:'#7b4a2d',col:box(w,.5,l,0)});for(const s of[-1,1])C.deco(box(.22,.3,l-.1,.05),'brass',C.T(l/2,(o.r||0)+s*(w/2-.12),-.02));for(let f=.6;f<l;f+=1.6)for(const s of[-1,1])C.deco(sphere(.09,8,5),'copper',C.T(f,(o.r||0)+s*(w/2-.12),.14))};
  const leg=(f,r,h,k=.5)=>{C.deco(cyl(k,h,16),'brass',C.T(f,r,-h/2-.4));C.deco(torus(k+.05,.12,20,8),'copper',C.T(f,r,-1.2))};
  C.start();deck(9,6);leg(4,0,18,.7);C.sign('السيور تمشي عكسك: لا توقف',5.4,-2.4,0,{yaw:.3});C.crs(3,3,7);C.pt(4).pt(8);C.go(9);
  // -- belts
  const belt=(l,w,v,c)=>{C.body([[box(w,.3,l,.1),'rubber',{tint:'#2c2f36',col:box(w,.3,l,0),ph:{mu:1.2,conv:mul(C.fwd(),v),sfx:'rubber'}}],...[-1,1].map(s=>[cyl(.32,w+.3,18,.05),'brass',{R:rotZ(90*D),t:[0,-.2,s*(l/2-.2)],...no}])],C.T(l/2,0,-.15));C.fx.push({t:'arrows',p:C.at(l/2,0,.0),yaw:C.yaw+(v<0?Math.PI:0),w:w*.5,l:l-.6,c,v:Math.abs(v)*.5});for(const s of[-1,1])C.put(box(.24,.5,l,.06),'brass',C.T(l/2,s*(w/2+.14),-.05))};
  belt(11,4.4,-2.4,'#ff6b4a');C.crs(5,1.5,9.5);C.pt(.4).pt(5.5).pt(10.6);C.go(11);deck(2.4,5);C.pt(1.2);C.go(2.4);
  belt(9,4.4,4,'#5ad17a');C.pt(.4).pt(4.5).pt(8.7);C.crs(3,2,7);C.go(9);C.gap(3.6,.0,.45,{cr:4});
  // -- lying gears
  deck(5,6);C.cp({f:1.6,w:5});leg(2.5,0,20,.7);C.pt(4.4);C.go(4.9);const gr=(r,n,rate,ph,t)=>{C.spin(P.gear(r,n,.55,{tooth:.55,tint:t}),C.T(r+.1,0,0),rate,{phase:ph});C.deco(cyl(.45,16,16),'steel',C.T(r+.1,0,-8.6))};
  C.gap(1.2,.2,.35);gr(4.5,15,.34,0,'#ffd58a');C.pt(.6).pt(4.6).pt(8.6);C.crs(3,2.4,6.8);C.go(9.1);C.gap(1.25,.42,.5);gr(4.5,15,-.4,.2,'#ffb36b');C.pt(.7).pt(4.6).pt(8.6);C.crs(3,2.4,6.8);C.gold(4.6,3.5,.8);C.go(9.1);C.gap(1.25,.42,.5);gr(4.2,14,.46,.1,'#ffd58a');C.pt(.7).pt(4.3).pt(8);C.crs(2,2.8,5.8);C.go(8.5);
  // -- pendulums
  C.gap(1.2,.2,.4);deck(22,4);for(const s of[-1,1]){C.put(box(1.7,.5,3.6,.08),'woodD',C.T(1.8,s*2.85,-.25),{tint:'#7b4a2d',col:box(1.7,.5,3.6,0)});C.deco(box(.22,.3,3.5,.05),'brass',C.T(1.8,s*3.6,-.02))}C.cp({f:1.4,w:4});leg(3,0,22,.6);leg(19,0,22,.6);C.sign('اعبر لمّا يبعد البندول',3.2,-1.5,0,{yaw:.45,k:.8});const TP=pendT(7.1);
  for(let i=0;i<3;i++){const f=7+i*5.6;C.swing([[cyl(.07,6.4,10,0),'steel',{t:[0,-3.2,0],...no}],[lathe([[0,-.22],[.95,-.2],[1.05,-.1],[1.05,.1],[.95,.2],[0,.22]],32),'brass',{R:rotX(90*D),t:[0,-7.1,0],ph:{mu:.4,hit:1,sfx:'metal'}}],[torus(.62,.05,30,6),'copper',{R:rotX(90*D),t:[0,-7.1,.23],...no}]],C.T(f,0,8.2),.8,TP,{phase:i*.27});C.deco(box(.3,.4,.3,.05),'brass',C.T(f,0,8.3))}C.deco(box(.5,.5,20,.08),'woodD',C.T(12.4,0,8.6),'#5e3821');
  const go1=Course.aside([[TP,0,1.05],[TP,.27,1.95],[TP,.54,2.8]]);C.pt(3.4,0,0,{wait:go1}).pt(9.8).pt(15.4).pt(21);C.crs(2,9.2,10.4);C.crs(2,14.8,16);C.crs(2,19.6,21);C.go(21.6);
  // -- pistons
  deck(3.4,5);C.cp({f:1.4,w:4.4});C.pt(2.9);C.go(3.2);const TT=4.2;const pis=(f,ph,c)=>C.shuttle([[cyl(2.7,.6,36,.1),'copper',{t:[0,-.3,0]}],[cyl(.7,6,18),'steel',{t:[0,-3.6,0],...no}],[torus(2.1,.06,40,6),'brass',{t:[0,.0,0],...no}]],C.T(f,0,-.3),[0,1.6,0],TT,{phase:ph,rest:.2});
  // each piston is low when the wheel arrives if it leaves on time
  const low=(ph,dt)=>t=>{const q=(((t+dt)/TT+ph)%1+1)%1;return q<.13||q>.87},hi=(ph,dt)=>t=>{const q=(((t+dt)/TT+ph)%1+1)%1;return q>.36&&q<.64};
  const p1=pis(3.5,0),p2=pis(9.7,.5),p3=pis(15.9,0);const top=b=>()=>[b.p[0],b.p[1],b.p[2]];
  C.path[C.path.length-1].wait=t=>low(0,.5)(t);C.gap(.8,-.3,.25);
  for(const[b,ph,last]of[[p1,0],[p2,.5],[p3,0,1]]){C.pt(2.7,0,0,{dyn:top(b),wait:t=>hi(ph,0)(t)});C.cr(2.7,0,2.4);if(!last){C.pt(4.9,0,1.6);C.gap(6.2,0,.2)}}
  C.pt(4.9,0,1.6);C.go(5,1.6);C.gap(1.1,-.1,.3);
  // -- up the coil, against the rolling balls of the clock
  deck(6,5);C.cp({f:1.8,w:4.4});leg(3,0,24,.6);C.sign('الكور تنزل من الجهة اليمين',3.6,-2.1,0,{yaw:.4,k:.8});C.pt(5.4);C.go(5.8);
  const rad=7.2,h0=C.x[1],cx=C.at(1.5,-rad,0);C.ribbon([{l:1.5},{l:rad*2*Math.PI,yaw:-360,pitch:0},{l:1.5}],{w:4.4,mat:'track',tint:'#d9a45c',h:.3,p0:0,flatYaw:true,helix:6.5,rail:1,railMat:'brass',railTint:'#ffd58a',every:1.6});
  const F=C.last,N=F.length;const lane=C.path.splice(C.path.length-Math.ceil((N-1)/Math.round(1.6/.35))-1);for(const q of lane){let f=F[0],bd=1e9;for(const k of F){const d=add(k.p,q.p,-1),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];if(l<bd){bd=l;f=k}}C.path.push({...q,p:add(q.p,f.r,-.75)})}
  for(let i=6;i<N-4;i+=9)C.crumbs.push(add(add(F[i].p,F[i].r,-.75),[0,.6,0]));C.golds.push(add(add(F[Math.round(N*.55)].p,F[Math.round(N*.55)].r,1.4),[0,.9,0]));
  const TB=11;for(let i=0;i<3;i++)C.body([[sphere(.62,22,14),'steel',{t:[0,0,0]}],[torus(.6,.05,26,6),'brass',no]],{R:C.T().R,t:add(F[N-1].p,[0,.6,0])},{kind:'kin',fn:(t,B)=>{const u=((t/TB+i/3)%1+1)%1,k=Math.min(1,u/.9)*(N-1),a=F[N-1-Math.floor(k)],b=F[Math.max(0,N-2-Math.floor(k))],q=k-Math.floor(k),L=(x,y)=>x+(y-x)*q;const e=u>.9?(u-.9)*TB:0;if(B){B.sc=Math.min(1,u*TB/.45);B.ghost=B.sc<1}return[L(a.p[0],b.p[0])+L(a.r[0],b.r[0])*1.25,L(a.p[1],b.p[1])+.62-4.9*e*e,L(a.p[2],b.p[2])+L(a.r[2],b.r[2])*1.25+e*4,-u*60]},axis:[1,0,0]});
  C.deco(cyl(1.1,20,28),'brass',{R:rotX(0),t:[cx[0],h0-2,cx[2]]});for(let i=0;i<5;i++)C.spin(P.gear(3.2+(i%2)*1.1,14+(i%2)*4,.4,{tooth:.5,tint:i%2?'#c9ccd1':'#e79a5c'}).map(([g,m,o={}])=>[g,m,{...o,...no}]),{R:rotY(0),t:[cx[0],h0-6+i*4.2,cx[2]]},(i%2?-1:1)*.9,{ghost:true});
  C.gap(.6,-.1,.15);
  // -- the great dial
  deck(4.6,5.4);C.cp({f:1.8,w:4.4});C.pt(4);C.go(4.4);C.gap(.8,0,.25);const RD=8.4;const dm=C.T(RD,0,0);C.put(cyl(RD,.7,64,.12),'dial',C.T(RD,0,-.35),{});C.deco(torus(RD-.12,.2,72,8),'brass',C.T(RD,0,0));for(let i=0;i<60;i++){const a=i/60*2*Math.PI,b=i%5===0;C.deco(box(b?.34:.12,.02,b?1.3:.5,0),'matte',{R:mm(dm.R,rotY(a)),t:add(dm.t,mv(mm(dm.R,rotY(a)),[0,.012,-(RD-1.2)]))},b?'#7a2b1d':'#4a3a2c')}
  for(const[l,w,rate,ph]of[[6.6,.4,.36,.6],[4.6,.55,-.25,2.4]])C.spin([[prism([[-w,0],[-w*.7,-l*.75],[0,-l],[w*.7,-l*.75],[w,0],[w*.6,1.2],[-w*.6,1.2]],.24),'woodD',{t:[0,.02,0],tint:l>5?'#1f2733':'#7a2b1d',ph:'metal'}]],dm,rate,{phase:ph});C.put(cyl(.62,1,24),'brass',C.T(RD,0,.4));
  C.sign('انتبه من العقارب',1.5,-3,0,{yaw:.3,post:true,k:.8});C.gold(RD,5.6,.8);C.pt(.6).pt(3,2.4).pt(RD-1,3.1).pt(2*RD-5.6,2).pt(2*RD-3,.5).pt(2*RD-.6);C.crs(4,3.4,2*RD-6,2.7);C.crs(2,2*RD-4,2*RD-1.6,.4);C.go(2*RD-.7,-.03);
  // -- springs to the bell
  deck(4.7,6.4);for(const s of[-1,1])C.put(box(.24,.75,3.4,.06),'brass',C.T(2.95,s*3.3,.12));C.cp({f:2.1,w:5});C.path[C.path.length-1].v=4.6;C.go(4.7);const spr=(b)=>{C.prop([[cyl(2.45,.24,38,.08),'velvet',{t:[0,-.12,0],tint:'#b3262e',ph:jelly(b)}],[tube(Array.from({length:60},(_,i)=>[Math.cos(i*.52)*1.1,-.3-i*.05,Math.sin(i*.52)*1.1]),.11,7),'steel',no],[cyl(1.5,.3,24),'brass',{t:[0,-3.4,0],...no}]],C.T(1.9,0,0))};
  spr(9.7);C.pt(1.5,0,0,{v:4.8});C.crs(3,2.4,4.6,0,0,2.4);C.go(5.5,3.2);deck(6,6.4);leg(2.2,0,14);C.pt(.7).pt(5.6,0,0,{v:4.8});C.go(6);spr(9.7);C.pt(1.5,0,0,{v:4.8});C.crs(3,2.4,4.6,0,0,2.4);C.go(5.5,3.2);
  C.put(cyl(6,.6,52,.12),'woodD',C.T(5.8,0,-.3),{tint:'#8a5433'});C.deco(torus(5.8,.14,60,8),'brass',C.T(5.8,0,.0));leg(5.8,0,30,1);C.pt(1).pt(5);C.crs(3,1.6,4.4);C.finish(6.6);
  C.prop([[lathe([[2.7,0],[2.9,.05],[2.8,.3],[2.2,1.2],[1.8,2.6],[1.1,3.5],[0,3.7]],44),'brass'],[lathe([[2.6,.05],[2.1,1.1],[1.7,2.5],[0,3.5]],40),'copper'],[sphere(.5,18,12),'steel',{t:[0,-.15,0]}],[torus(.45,.12,22,8),'brass',{t:[0,4,0],R:rotX(90*D)}]],C.T(6,0,6.2),no);C.deco(box(9,.5,.6,.1),'woodD',C.T(6,0,10.7),'#5e3821');for(const s of[-1,1])C.deco(cyl(.25,11,14),'brass',C.T(6,s*4.2,5.3));
  // ---- the clockwork around
  const L=[-3,-55];for(const x of[-30,32])C.far(box(1,120,200,0),'woodD',{t:[x,24,-84]},'#2c5148');C.far(box(70,120,1,0),'woodD',{t:[1,24,-186]},'#2c5148');C.far(box(70,120,1,0),'woodD',{t:[1,24,18]},'#2c5148');C.far(box(70,.6,210,0),'woodD',{t:[1,-22,-84]},'#3b2417');
  const R=i=>Math.abs(Math.sin(i*78.233)*43758.5453)%1;for(let i=0;i<26;i++){const s=i%2?1:-1,x=s*(29-R(i)*2)+1,y=-8+R(i+40)*52,z=2-i*6.8,r=3.2+R(i+7)*5;C.spin(P.gear(r,Math.round(r*3.4),.7,{tooth:.7,tint:['#ffd58a','#e79a5c','#c9ccd1'][i%3],dots:5}).map(([g,m,o={}])=>[g,m,{...o,...no}]),{R:rotZ(s*90*D),t:[x,y,z]},(i%2?1:-1)*(1.6/r),{ghost:true})}
  for(let i=0;i<9;i++)C.prop(P.lantern(2.2,'#ffc06a'),{R:rotY(i),t:[(i%2?22:-20),12+i*3.2,-10-i*19]},no);
  C.far(cyl(13,.5,60,0),'glow',{R:rotX(90*D),t:[1,34,-184.6]},'#ffe7ae');for(let i=0;i<12;i++){const a=i/12*6.283;C.far(box(1,3,.3,0),'matte',{R:rotZ(a),t:[1-Math.sin(a)*10.6,34+Math.cos(a)*10.6,-184]},'#33211a')}C.far(box(.8,9,.3,0),'matte',{R:rotZ(-.9),t:[4.4,36.6,-183.8]},'#33211a');C.far(box(1.1,6,.3,0),'matte',{R:rotZ(1.2),t:[-1.6,35,-183.7]},'#33211a');
  return Object.assign(C.done(),{id:4,name:'قلب الساعة',law:'العزم والدوران',tip:'الترس يدور بسرعة أكبر عند الطرف من الوسط. خلّك قريب من المركز.',par:95,
    theme:{sky:['#24423c','#c9a062','#1b1510'],fog:['#6d5a3c',36,175],sun:[[-.42,.84,.34],'#ffd9a0',3.9],hemi:['#ffe0b4','#33453c',.8],exp:.95,envi:.75,glow:0,mood:'clock'}})}
