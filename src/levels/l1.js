import{Course,D,PM,jelly,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false};
// 1. Kitchen: momentum
export default function(){
  const C=new Course({w:4});const w=C.w;
  const counter=(l,W=13,r=-1.6,o={})=>{C.put(box(W,.7,l,.12),'marble',C.T(l/2,r,-.35),{col:box(W,.7,l,0)});C.deco(box(W-.8,7,l-.3,.05),'woodD',C.T(l/2,r-.1,-4.2),o.c||'#8fb3a0');
    for(let i=0;i<Math.floor(l/4.4);i++){C.deco(box(.12,5.6,3.7,.05),'woodD',C.T(2.4+i*4.4,r+W/2-.44,-4.3),o.c2||'#a7c8b5');C.deco(sphere(.16,10,8),'brass',C.T(1.1+i*4.4,r+W/2-.28,-2.6))}};
  C.start();
  // -- morning counter: weave between breakfast things
  C.x=C.at(-4);counter(34);C.x=C.at(4);C.prop(P.slab(6.4,6.2,.1,.8,'woodL'),C.T(1.2,0,0),{col:false});
  // a towel rail keeps the first metres safe
  const rail=(M,l)=>{const ph={mu:.2,e:.25,sfx:'metal'};C.put(cyl(.075,l,12,.03),'brass',{R:mm(M.R,rotX(90*D)),t:add(M.t,[0,.62,0])},{ph,col:false});C.deco(cyl(.05,l,10,.02),'brass',{R:mm(M.R,rotX(90*D)),t:add(M.t,[0,.32,0])});for(let i=0,n=Math.round(l/4.2);i<=n;i++)C.deco(lathe([[0,0],[.16,0],[.16,.05],[.06,.09],[.06,.6],[.11,.66],[0,.74]],14),'brass',{R:M.R,t:add(M.t,mv(M.R,[0,0,-l/2+.1+i*(l-.2)/n]))});C.put(box(.05,.05,.05,0),'brass',{R:M.R,t:add(M.t,[0,.05,0])},{ph,col:box(.14,.78,l,0)})};
  rail(C.T(14.6,4.72,0),30.4);rail(C.T(-3.8,-1.6,0,{yaw:90*D}),12.4);
  C.sign('حرّك إصبعك يسار عشان تمشي',5.2,-3.2,0,{yaw:.35});
  C.crs(5,3,8);C.prop(P.mug('#e4573d',1.15),C.T(10.5,.9,0,{yaw:2.4}));C.pt(5).pt(10.5,-1.5);C.crs(3,9.5,11.5,-1.5);
  C.prop(P.egg(1.1),C.T(16,-1.5,0));C.prop(P.egg(1,'#fff3e2'),C.T(16.6,-2.9,0,{roll:.1}));C.pt(16,1.6);C.crs(3,15,17,1.6);C.prop(P.jar('#e0a021',.9),C.T(16,4,0));
  C.prop(P.can('#3d7fb8',.85,2.1),C.T(20.8,-4.6,0));C.prop(P.milk(),C.T(8,-6.3,0,{yaw:.4}));C.prop(P.tomato(1),C.T(21.5,3.7,0));C.prop(P.tomato(.8),C.T(22.6,2.5,0));C.prop(P.pot(1.9,2,'#2f8f83',{lid:1}),C.T(25,-6,0));
  C.pt(21,.2).go(23);
  // -- cook books: first climb, first hop
  C.ramp(5.2,1.1,3,{mat:'woodL',tint:'#e2b277'});C.crs(3,-4,-.6,0,0,.75);
  C.prop(P.book(4.4,1.1,4.6,'#b8412f'),C.T(2.3,0,-1.1));C.pt(.6);C.sign('اضغط مطوّل، ثم اترك عشان تنط',1.6,-3,0,{yaw:.3,post:false});
  C.pt(3.4);C.go(3.4);C.gap(1.2,.5,.5);C.prop(P.book(4.4,.5,4.6,'#2f6d8f',{flip:1}),C.T(2.3,0,-.5));C.prop(P.book(5,1.1,5,'#d8a02d'),C.T(2.3,.1,-1.6));C.cr(-.5,0,1.3);C.pt(.6).pt(2.3).pt(4.3);C.crs(2,1.6,3);C.go(4.6);
  C.gap(2.2,-1,.5,{cr:3});
  // -- stove: kettle blowing steam across the way
  C.cp({f:1});C.put(box(12,.6,17,.15),'china',C.T(8.5,-1.2,-.3),{tint:'#1d2026',col:box(12,.6,17,0)});C.deco(box(11.4,8,16.6,.1),'steel',C.T(8.5,-1.2,-4.8),'#5b626d');
  for(const[f,r,k]of[[4.4,-4,1.7],[12.4,-4,1.9],[12.8,2,1.5]]){for(const q of[.55,.75,.95])C.deco(torus(k*q,.05,40,6),'glow',C.T(f,r,.03),f<5?'#ff5a26':'#4a2b28')}
  const kettle=[[lathe([[0,0],[1.5,0],[1.65,.15],[1.6,.9],[1.1,1.8],[.6,2.1],[.6,2.2],[0,2.3]],36),'copper'],[sphere(.2,12,8),'woodD',{t:[0,2.45,0]}],[tube(bez([1.2,.7,0],[2.1,.9,0],[2,1.3,0],[2.7,1.25,0],10),.2,10,{up:[0,0,1]}),'copper'],[tube(bez([-.8,1.9,0],[-1.1,3.4,0],[1.1,3.4,0],[.8,1.9,0],14),.12,8,{up:[0,0,1]}),'woodD',no]];
  C.prop(kettle,C.T(4.4,-4,.1,{yaw:0}));C.wind(3.1,5.7,3.4,-1,3,mul(C.rgt(),7.5),{r:1.4,gust:1.5,look:'steam',from:-1.6,dir:'r'});C.sign('انتبه من البخار!',1.4,3.2,0,{yaw:-.4});
  C.pt(3).pt(8);C.crs(4,2.5,8);C.prop(P.pan(1.7,'#2b2d33',3.4),C.T(12.8,2.6,0,{yaw:1.9}));C.prop(P.pot(1.7,1.7,'#c43d2c'),C.T(12.4,-4.2,0));C.pt(11,-.5).pt(14,-.5);C.crs(3,11,14,-.5);C.gold(12.8,2.4,1.1);C.x=C.at(13.4,-.5,0);C.cp({f:.4});C.x=C.at(3.6,0,0);
  // -- sink: soft sponges on the water
  C.gap(1.4,-.4,.35);
  const sink0=C.at(7.5,0,-1.6);C.deco(box(13,.3,17,.1),'steel',C.T(7.6,-1.2,-3.2),'#aeb8c2');for(const s of[-1,1])C.put(box(.5,3.2,17,.12),'steel',C.T(7.6,-1.2+s*6.5,-1.3),{tint:'#c3ccd4'});
  C.fx.push({t:'water',p:C.at(7.6,-1.2,-1.75),w:12.6,l:16.6,yaw:C.yaw,c:'#7fc4d8'});const wy=C.at(0,0,-1.75)[1],wz=[C.at(-1)[2],C.at(16.6)[2]];C.kill=p=>p[1]<wy+.35&&p[2]<wz[0]&&p[2]>wz[1]&&p[1]>wy-6;
  const sp=(l,wd,c)=>[[box(wd,.55,l,.14),'cloth',{t:[0,-.27,0],tint:c,col:box(wd,.55,l,0)}],[box(wd,.22,l,.08),'cloth',{t:[0,-.65,0],tint:'#3f9b52'}]];
  const bob=(M,l,wd,c,ph)=>{const p=M.t;return C.body(sp(l,wd,c),M,{kind:'kin',fn:t=>[p[0],p[1]+Math.sin(t*1.6+ph)*.14,p[2],Math.sin(t*1.1+ph)*.035],axis:[0,0,1]})};
  bob(C.T(1.8,0,0),3.6,4.4,'#ffd23f',0);C.pt(.3).pt(3.3);C.go(3.6);C.gap(1.2,0,.3,{cr:1});bob(C.T(1.8,-.2,0),3.8,4.4,'#ff9fb2',1.7);C.pt(.3).pt(3.3);C.go(3.6);C.gap(1.2,.2,.35,{cr:1});bob(C.T(1.8,.2,0),3.8,4.4,'#ffd23f',3.1);C.pt(.3).pt(3.3);C.go(3.6);
  C.deco(tube(bez([0,0,0],[0,6,0],[0,6.4,-3],[0,3.4,-3.2],18),.34,12,{up:[1,0,0]}),'steel',{R:rotY(C.yaw-90*D),t:C.at(-4,-7,0)});
  C.gap(1.2,0.20,.45,{cr:1});
  // -- the long run-up
  C.cp({f:1.2});counter(24,13,-1.6,{c:'#8fb3a0'});C.prop(P.slab(4.6,12,.08,.6,'woodL'),C.T(8,0,0),{col:false});C.sign('خذ سرعة! إذا وقفت ما تطلع',5,-3,0,{yaw:.3});C.crs(8,3,14.5);
  C.prop(P.orange(.9),C.T(4,4,0));C.prop(P.orange(.8,'#f3a52b'),C.T(5.6,3.7,0));C.prop(P.orange(.85),C.T(4.9,5,0));C.prop(P.jar('#7a9b3a',1.1),C.T(12,-5.6,0));C.prop(P.jar('#b5452c',1.1,'#2f6d8f'),C.T(14.6,-5.7,0));C.prop(P.mug('#f2e6cf',1.2),C.T(11.5,4.2,0,{yaw:.6}));
  C.pt(4).pt(9).go(14.5);C.ramp(4.7,3.5,3.4,{mat:'woodL',tint:'#e8bd84'});C.fx.push({t:'arrows',p:C.at(-6.8,0,-3.45),yaw:C.yaw});
  // -- spice shelf with rolling pins to cross
  const shelf=(l,W=5)=>{C.put(box(W,.45,l,.06),'wood',C.T(l/2,-.5,-.225),{col:box(W,.45,l,0)});for(const f of[1.2,l-1.2])C.deco(prism([[-.2,0],[2.4,0],[-.2,2.2]],.25),'brass',{R:mm(rotY(C.yaw),mm(rotX(-90*D),rotZ(0))),t:C.at(f,-2.6,-.45)})};
  shelf(13);C.cp({f:1.4});for(const[f,r,c]of[[4,-1.9,'#e0a021'],[6.6,1.4,'#b5452c'],[9.4,-1.7,'#6d8c3a']])C.prop(P.jar(c,.62),C.T(f,r,0));C.pt(4,.5).pt(6.6,-.8).pt(9.4,.6);C.crs(3,3.4,4.6,.6);C.crs(2,6,7.2,-.8);C.pt(12.6);C.go(13);
  for(let i=0;i<2;i++){const f=.75+i*1.75;C.body([[cyl(.62,3.6,26,.1),'woodL',{R:rotZ(90*D),tint:'#d9a869',col:cyl(.62,3.6,30,0)}],[cyl(.2,5.2,12,.08),'woodD',{R:rotZ(90*D),col:false}]],C.T(f,0,-.72),{kind:'hinge',axis:[1,0,0],I:.55,c:.35})}
  C.slat(-.02,0,.38,-.11);C.slat(1.13,-.11,2.12,-.11);C.slat(2.87,-.11,3.32,0);
  C.deco(box(.3,.3,4,.05),'brass',C.T(1.6,2.5,-.72));C.deco(box(.3,.3,4,.05),'brass',C.T(1.6,-2.5,-.72));C.pt(.75,0,-.1).pt(2.5,0,-.1);C.crs(2,.9,2.4,0,0,.8);C.go(3.3);
  shelf(9);C.prop(P.egg(.9),C.T(4.5,-2.2,0));C.gold(4.6,-1.2,.9);C.crs(3,2,6,.4);C.pt(3).pt(7);C.go(9);
  // -- toaster throws you on top of the fridge
  C.path[C.path.length-1].v=4.6;C.pt(2.9,0,-1.5,{v:4.6});
  const toaster=[[box(4.2,2.6,4.6,.5),'plastic',{t:[0,-1.32,0],tint:'#e85d3a',col:box(4.2,2.6,4.6,0)}],[box(3,.1,3.4,.04),'steel',{t:[0,-.01,0]}],[box(2.5,.24,2.9,.1),'cloth',{t:[0,.12,0],tint:'#c98d4a',ph:jelly(10.4)}],[box(.35,.3,.7,.08),'brass',{t:[2.25,-1,1]}],[cyl(.28,.12,16),'steel',{t:[2.12,-1.9,-.8],R:rotZ(90*D),...no}]];
  C.prop(toaster,C.T(3.2,0,-1.7));C.deco(box(13,.7,12,.1),'marble',C.T(4,-1.6,-4.65));C.sign('المحمصة ترميك فوق!',7.6,-2.6,0,{post:false,yaw:.3});
  for(let i=0;i<5;i++)C.cr(4.6+i*.9,0,1.2+i*.65);
  C.x=C.at(8.2,0,2.6);C.put(box(9,16,12,.5),'plastic',C.T(6,0,-8),{tint:'#eef3f2',col:box(9,16,12,0)});C.deco(box(.2,5,.3,.08),'steel',C.T(1.2,4.62,-3));
  C.pt(1.2).pt(5);C.prop(P.cube(2.4,1.6,1.8,'crate','#caa06a'),C.T(5.5,-3,0,{yaw:.3}));C.prop(P.can('#d2503c',.7,1.7),C.T(8.4,3.2,0));C.crs(4,2.5,8);C.gold(9.6,3.4,.8);
  C.finish(9.2);C.go(10);
  // ---- the room
  C.far(box(.4,30,230,0),'tile',{R:rotY(0),t:[-9.7,4,-78]},'#cfe5dc');
  for(const z of[-34,-96]){C.far(box(.5,13,17,.2),'woodL',{R:rotY(0),t:[-9.5,11.5,z]},'#f6efe0');C.far(box(.55,11.6,7.4,.1),'glow',{R:rotY(0),t:[-9.45,11.5,z-4]},'#dff4ff');C.far(box(.55,11.6,7.4,.1),'glow',{R:rotY(0),t:[-9.45,11.5,z+4]},'#eaf8ff');
    C.prop([[lathe([[0,0],[.9,0],[1.2,1.5],[1.1,1.6],[0,1.5]],20),'plaster',{tint:'#c96b45'}],...Array.from({length:14},(_,i)=>[sphere(.55,8,6),'leaf',{t:[Math.sin(i*2.4)*.8,2+i%4*.45,Math.cos(i*2.4)*.8],k:[1,.7,1],tint:i%2?'#5d9e4a':'#78b45a'}])],{R:rotY(0),t:[-7.9,5.1,z+5]},no)}
  for(const z of[-12,-58,-118]){C.far(box(4,8,15,.15),'woodD',{R:rotY(0),t:[-7.6,13,z]},'#9cc2ae');for(const s of[-1,1]){C.far(box(.15,7,6.8,.1),'woodD',{R:rotY(0),t:[-5.55,13,z+s*3.6]},'#b5d6c4');C.deco(sphere(.2,10,8),'brass',{R:rotY(0),t:[-5.35,10.5,z+s*.8]})}}
  C.deco(tube([[-6.5,7.8,-66],[-6.5,7.8,-40]],.12,8),'brass',{});for(let i=0;i<5;i++)C.prop(i%2?P.spoon(4,.55):P.fork(4,.6),{R:mm(rotX(90*D),rotY(0)),t:[-6.5,6.2,-43-i*4.8]},no);
  C.far(box(120,.4,260,0),'checker',{t:[30,-18,-80]});C.far(box(.6,50,260,0),'plaster',{t:[58,6,-80]},'#f3e3c4');C.far(box(130,50,.6,0),'plaster',{t:[30,6,-196]},'#f0dcb8');
  C.deco(box(26,.8,34,.2),'wood',{t:[34,-6,-70]});for(const[x,z]of[[24,-56],[44,-56],[24,-84],[44,-84]])C.deco(cyl(.9,12,14),'woodD',{t:[x,-12,z]});C.prop(P.pot(2.6,2.6,'#e3a53a',{lid:1}),{t:[33,-5.6,-72]},no);C.prop(P.plate(3),{t:[29,-5.6,-62]},no);C.prop(P.plate(3,'#c2513a'),{t:[39,-5.6,-80]},no);
  return Object.assign(C.done(),{id:1,name:'مطبخ الصباح',law:'الزخم',tip:'كل ما زادت سرعتك، زاد زخمك. الطلعة القوية تبغى مسافة تجري فيها.',par:60,
    theme:{sky:['#8fd0e8','#d9f1f4','#fff1d6'],fog:['#e9f1e6',45,190],sun:[[-.62,.7,.3],'#ffe2b0',4.2],hemi:['#cfe6f5','#b98d63',.55],exp:.92,envi:.42,mood:'kitchen'}})}
