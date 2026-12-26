import{Course,D,PM,jelly,pendT,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false};
// 2. Grandfather's majlis: bounce
export default function(){
  const C=new Course({w:4});
  // floor and a rug with folds in it
  C.put(box(60,.5,64,0),'wood',{t:[0,-.27,-20]},{});
  const wave=(x,z)=>{const q=-z;const a=Math.max(0,Math.sin((q-11)*.9));return .03+(q>11&&q<28?.62*a*a*Math.min(1,(4.4-Math.abs(x))*1.4):0)};
  C.put(grid(7.4,34,10,120,(x,z)=>Math.max(.03,wave(x,z-13)),{uk:1}),'sadu',{t:[0,0,-13]},{ph:{mu:1.15,e:.04,sfx:'soft'}});
  C.start();C.sign('السجادة فيها موج: خذها بزخم',6,-5,0,{yaw:.35});C.crs(4,3,9);
  for(let i=0;i<5;i++)C.cr(12.8+i*3.5,0,1.25);C.pt(5).pt(10).pt(16).pt(22).pt(28);C.go(29.5);
  C.prop(P.dallah(1.35),C.T(-19,-6.6,0,{yaw:.8}));C.prop(P.finjan(),C.T(-17,-4.9,0));C.prop(P.finjan('#fff',{c2:'#2f8f6a'}),C.T(-16,-6,0));C.prop(P.plate(2.2,'#b8862d'),C.T(-22,6.4,0));for(let i=0;i<13;i++){const a=i*2.4,r=.38*Math.sqrt(i);C.prop([[sphere(.36,10,8),'matte',{k:[.72,.72,1.25],tint:i%3?'#5b2c12':'#7c4119',...no}]],C.T(-22+Math.cos(a)*r,6.4+Math.sin(a)*r,.45+(i<4?.32:0),{yaw:a}))}
  C.prop(P.cushion(7,3.4,1.9,0),C.T(-8,-8.6,1.7,{yaw:90*D}));C.prop(P.cushion(7,3.4,1.9,0,{mat:'sadu2'}),C.T(-10,8.8,1.7,{yaw:-90*D}));
  // -- cushions that throw you up
  C.cp({f:-1.5,w:6});C.sign('المخدة ترميك لفوق',2,-4.2,0,{yaw:.3});C.go(1.2);C.ramp(2.8,.95,4.4,{mat:'velvet',tint:'#7d1f2b'});C.path[C.path.length-1].v=5;
  C.prop(P.cushion(5,1.1,4.2,6.6),C.T(2.1,0,-.55));C.pt(1.8,0,0,{v:4.8});for(let i=0;i<4;i++)C.cr(2.6+i*.8,0,1.1+i*.5-(i*i)*.07);
  C.go(4.8,1.15);C.prop(P.cushion(6,1.9,4.6,0,{mat:'velvet',tint:'#7d1f2b'}),C.T(2.3,0,-.95));C.pt(1).pt(3.4,0,0,{v:4.6});
  C.prop(P.cushion(4.6,1,3.6,6.7,{mat:'sadu2'}),C.T(6.7,0,-.5));C.pt(6.6,0,0,{v:4.6});C.crs(3,7,8.8,0,0,1.9);
  // -- along the top of the backrests
  C.go(9.3,1.5);C.cp({f:1.6,w:4});const seat=(l,m,tint)=>{C.prop(P.cushion(5.7,1.5,l,0,{mat:m,tint}),C.T(l/2,0,-.75));C.prop(P.cushion(5.7,4,l,0,{mat:'velvet',tint:'#5e1722'}),C.T(l/2,0,-3.3),{col:false})};
  seat(8,'sadu');C.pt(1).pt(3.2,.5);C.prop(P.cushion(1.5,1.1,1.5,0,{mat:'velvet',tint:'#c9962f'}),C.T(4,-1.75,.4));C.crs(3,3,5.4,.5);C.pt(5,.4).pt(7.6);C.go(7.8);C.gap(.6,0,.3);
  seat(8,'sadu2');C.pt(.5).pt(3.2,-.5);C.prop(P.cushion(1.5,1.1,1.5,0,{mat:'velvet',tint:'#c9962f'}),C.T(4,1.75,.4));C.crs(3,3,5.4,-.5);C.pt(5,-.4).pt(7.6);C.go(7.8);C.gap(.65,.12,.35);
  seat(6.4,'sadu');C.pt(.5).pt(5.8);C.gold(3.2,1.9,.9);C.go(6.1);
  // -- coffee trays that never stop turning
  C.gap(1.2,-.2,.35,{cr:1});C.cp({f:1,w:5});const tray=(r,rate,n)=>{const p=[[lathe([[0,-.16],[r-.4,-.16],[r-.05,.02],[r,.06],[r-.08,.08],[r-.45,-.02],[0,-.02]],52),'brass',{ph:'metal'}],[lathe([[r*.5,-.012],[r*.55,-.012]],44),'copper',no],[lathe([[r*.2,-.012],[r*.23,-.012]],30),'copper',no]];for(let i=0;i<n;i++){const a=i/n*6.283+.7;for(const q of P.finjan('#fffaf0',{c2:i%2?'#b3202c':'#2f7f8f'}))p.push([q[0],q[1],{...(q[2]||{}),t:add((q[2]||{}).t||[0,0,0],[Math.cos(a)*r*.62,0,Math.sin(a)*r*.62])}])}for(let i=0;i<12;i++){const a=i/12*6.283;p.push([sphere(.13,8,6),'copper',{t:[Math.cos(a)*(r-.62),.0,Math.sin(a)*(r-.62)],...no}])}return p};
  C.pt(.2).go(.1);C.spin(tray(4.7,.5,2),C.T(4.7,0,0),.45);C.deco(cyl(.7,5,20),'woodD',C.T(4.7,0,-2.7));C.pt(4.7,0);C.crs(5,2,7.4,.0);C.pt(9);C.go(9.2);C.gap(1,.2,.35);C.spin(tray(4.7,-.6,2),C.T(4.7,0,0),-.55,{phase:1});C.deco(cyl(.7,6,20),'woodD',C.T(4.7,0,-3.2));C.pt(.4).pt(4.7).pt(9);C.crs(4,2.4,7);C.gold(4.7,3.6,.8);C.go(9.2);
  // -- library stairs
  C.gap(.5,.02,.3);const bk=['#7a2430','#1f5b66','#b07a24','#3c4f86','#5e7a35','#8a3f6d'];const step=(i,l,W=5.2)=>{C.prop(P.book(W,.7,l,bk[i%6],{flip:i%2}),C.T(l/2,0,-.7));C.prop(P.book(W-.3,1.5,l-.2,bk[(i+3)%6],{flip:i%2?0:1}),C.T(l/2,.1,-2.22))};
  step(0,5.2);C.cp({f:1.1,w:5});C.pt(4.2);C.go(4.2);C.gap(1.1,.48,.5);step(1,5);C.pt(.5).pt(3.9);C.crs(2,1.6,3);C.go(3.9);C.gap(1.2,.48,.5);step(2,6,6);C.pt(.5).pt(3,0,0,{v:2.6});C.cp({f:2.9,w:5});C.go(3).turn(90);C.pt(1.7);C.go(1.8);C.gap(1.3,.48,.5);step(3,5);C.pt(.5).pt(3.9);C.crs(2,1.6,3);C.go(3.9);C.gap(1.2,.48,.5);step(4,5.2);C.pt(.6).pt(4.8);C.go(5.1);
  // -- top shelf with swinging lanterns
  C.cp({f:1,w:3.6});C.put(box(3.6,.5,20,.07),'woodD',C.T(10,0,-.25),{tint:'#8a5433',col:box(3.6,.5,20,0)});C.deco(box(4.4,9,20,.08),'woodD',C.T(10,-.4,-5.2),'#6d3f26');for(let i=0;i<22;i++)C.prop(P.book(1.5,.55+.12*(i%3),2.6+.4*(i%4),bk[i*5%6]),C.T(1+i*.85,2.2,-3.6+.2*(i%4),{R:mm(rotX(90*D),rotY(0))}),no);
  C.sign('عدّ لين تروح الفوانيس، وبعدها امشِ',2.2,1.25,0,{yaw:-.5,k:.8});
  for(let i=0;i<2;i++){const M=C.T(6.5+i*6,0,5.6);C.swing([[cyl(.05,3.6,8,0),'brass',{t:[0,-1.8,0],...no}],...P.lantern(1.05,i?'#ff9a3c':'#ffd06a').map(([g,m,o={}])=>[g,m,{...o,t:add(o.t||[0,0,0],[0,-5.45,0]),ph:{mu:.6,hit:1,sfx:'metal'}}])],M,.85,pendT(5.4),{phase:i*.31});C.deco(box(.2,.2,3.4,.04),'woodD',C.T(6.5+i*6,0,5.6,{yaw:0}))}
  C.pt(3.6,0,0,{wait:Course.aside([[pendT(5.4),0,1.15],[pendT(5.4),.31,2.15]])}).pt(9.5).pt(15.6);C.crs(3,8,11);C.crs(3,15,18.4);C.go(19.6);
  // -- the long rug slide, and a leap at the bottom
  C.cp({f:-1.4,w:3.6});C.ribbon([{l:4,pitch:-17},{l:5,pitch:0},{l:13,yaw:56,bank:24},{l:3,bank:0},{l:12,yaw:-52,bank:-22},{l:5,bank:0,pitch:17},{l:3},{l:4,pitch:15}],{w:5,mat:'sadu',ph:{mu:1.2,bank:.6,sfx:'soft'},h:.18,rail:1,wall:1,railMat:'velvet',railTint:'#c9962f',every:1.7});
  for(const k of[12,26,42,56,72,88,104]){const q=C.last[Math.min(C.last.length-1,k)];C.crumbs.push(add(q.p,q.u,.6))}
  C.path[C.path.length-1].j=.15;C.x=C.at(3.6,0,-.1);
  C.prop(P.dallah(1.2,'brass'),C.T(-1.6,-6,-3));for(let i=0;i<4;i++)C.cr(-3+i*1.05,0,1+Math.sin((i+.5)/5*Math.PI)*.8);
  C.prop([[lathe([[0,-.5],[5.8,-.5],[6.4,-.1],[6.5,.02],[6.3,.05],[5.9,-.08],[0,-.08]],60),'brass'],[lathe([[3.9,-.07],[4.1,-.07]],50),'copper',no],[cyl(1.4,6,28),'woodD',{t:[0,-3.5,0]}]],C.T(4.6,0,0));C.pt(.6).pt(4).pt(6.4);
  C.prop(P.dallah(1),C.T(5.6,-3.7,-.08,{yaw:2.2}));C.prop(P.finjan(),C.T(3.4,-3.6,-.08));C.prop(P.finjan('#fff',{c2:'#2f8f6a'}),C.T(3.2,3.7,-.08));C.prop(P.finjan(),C.T(4.4,4.1,-.08));C.gold(6.4,3.6,.8);C.crs(3,2.4,5.4);
  C.prop(P.cushion(8,3.2,1.9,0,{mat:'sadu2'}),C.T(12.2,0,.9));C.finish(7.4);C.kill=p=>p[1]<.75&&p[1]>-3&&p[2]<-35.2&&p[2]>-60;
  // ---- the room
  const W=[4,-40],wall=(w,h,x,y,z,yaw,t)=>C.far(box(w,h,.6,0),'plaster',{R:rotY(yaw),t:[x,y,z]},t);
  wall(150,46,-34,14,-60,90*D,'#c98d5e');wall(170,46,112,14,-60,90*D,'#b9805a');wall(150,46,39,14,-134,0,'#c08a62');wall(150,46,39,14,18,0,'#b9805a');C.far(box(150,.4,160,0),'wood',{t:[39,-9,-60]},'#a9764c');C.far(box(150,.6,160,0),'woodD',{t:[39,37,-60]},'#6d4128');C.far(box(60,.12,34,0),'sadu2',{t:[62,-8.7,-96]});C.far(box(146,3.4,.9,.05),'sadu',{t:[39,27,-133.4]});C.far(box(.9,3.4,150,.05),'sadu',{t:[111.4,27,-60]});C.far(box(146,1.6,1,.1),'woodD',{t:[39,-2,-133.3]},'#5a3320');C.far(box(1,1.6,150,.1),'woodD',{t:[111.3,-2,-60]},'#5a3320');
  C.put(box(60.4,9,64.4,0),'woodD',{t:[0,-5,-20]},{tint:'#7a4a2e',col:false,ns:1});for(let z=8;z>-124;z-=11)C.far(box(150,1.1,1.1,.1),'woodD',{t:[39,35.6,z]},'#5a3320');
  for(const[x,s]of[[-33.5,1],[111.4,-1]])for(let z=-4;z>-126;z-=22){C.far(prism([[-4,-7],[4,-7],[4,4],[2.8,7],[0,9],[-2.8,7],[-4,4]],.5),'woodD',{R:mm(rotY(90*D),rotX(90*D)),t:[x+s*.2,14,z]},'#5a3320');for(let i=0;i<3;i++)for(let j=0;j<4;j++)C.far(box(.3,2.4,1.9,.05),'glow',{t:[x+s*.75,8.9+j*2.9,z-2.3+i*2.3]},['#ff9d4a','#ffd27a','#e8573c','#4fb0a5','#ffbf5e'][(i*2+j*3+(z/22|0)*-1+20)%5]);C.far(box(.5,2.6,22,.05),'sadu',{t:[x+s*.3,24.5,z-11]});}
  for(let x=-22;x<106;x+=19){C.far(prism([[-4,-7],[4,-7],[4,4],[2.8,7],[0,9],[-2.8,7],[-4,4]],.5),'woodD',{R:rotX(-90*D),t:[x,12,-133.4]},'#5a3320');for(let i=0;i<3;i++)for(let j=0;j<4;j++)C.far(box(1.9,2.4,.3,.05),'glow',{t:[x-2.3+i*2.3,6.9+j*2.9,-132.7]},['#ff9d4a','#ffd27a','#e8573c','#4fb0a5','#ffbf5e'][(i*2+j*3+x+40)%5])}
  for(let z=-12;z>-126;z-=26)for(const x of[-14,40,88]){C.far(cyl(.06,9,6,0),'brass',{t:[x,31,z]});C.prop(P.lantern(2.6,'#ffb84d'),{R:rotY(z),t:[x,21.4,z]},no)}
  for(const[x,z,y]of[[-26,-20,0],[-26,-36,.2],[27,-12,-.1],[27,-30,.1]])C.prop(P.cushion(13,4.6,2.6,0,{mat:z%4?'sadu2':'sadu'}),{R:rotY(90*D+y*.2),t:[x,2.1,z]},no);
  return Object.assign(C.done(),{id:2,name:'مجلس الجد',law:'الارتداد',tip:'كل ما نزلت على المخدة، ترجّع لك الطاقة وترميك لفوق.',par:70,
    theme:{sky:['#5a3423','#e0a066','#5c3420'],fog:['#c98a57',40,210],sun:[[-.5,.72,.42],'#ffc98a',3.5],hemi:['#ffd9ae','#7a3f28',.95],exp:.95,envi:.6,glow:0,mood:'majlis'}})}
