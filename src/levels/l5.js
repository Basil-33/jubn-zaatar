import{Course,D,PM,jelly,pendT,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false},R=i=>Math.abs(Math.sin(i*91.17+3.1)*43758.5453)%1;
// 5. Night on the old town roofs: wind
export default function(){
  const C=new Course({w:4.4});let bn=0;
  const roshan=(M,w=3,h=4.4,t='#3f8f8a',lit=1)=>C.prop([[box(w,h,1.1,.06),'roshan',{t:[0,0,.5],tint:t}],[box(w+.4,.22,1.5,.04),'woodD',{t:[0,h/2+.1,.55],tint:'#5b3a28'}],[prism([[-w/2-.2,0],[w/2+.2,0],[0,.9]],1.3),'woodD',{R:rotX(-90*D),t:[0,h/2+.2,1.25],tint:'#6b4530'}],[box(w+.3,.25,1.4,.04),'woodD',{t:[0,-h/2-.1,.55],tint:'#5b3a28'}],...(lit?[[box(w*.36,h*.3,.1,.02),'glow',{t:[-w*.24,h*.12,1.06],tint:'#ffb65c'}],[box(w*.36,h*.3,.1,.02),'glow',{t:[w*.24,h*.12,1.06],tint:'#ffcf86'}]]:[])],M,no);
  // a house: its roof is at the cursor
  const house=(l,w,o={})=>{const h=o.h||20,i=bn++,tc=['#f4e8d2','#ead8bc','#f1dfc8','#e6d6c2'][i%4];C.put(box(w,h,l,.1),'coral',C.T(l/2,o.r||0,-h/2),{tint:tc,col:box(w,h,l,0)});C.deco(box(w-.8,.03,l-.8,0),'plaster',C.T(l/2,o.r||0,.012),['#b39a78','#a98f74','#b8a17f','#a08a78'][i%4]);if(l>9&&w>7){C.deco(box(3.2,.03,l*.42,0),i%2?'sadu2':'sadu',C.T(l*.5,(o.r||0)+(i%3-1)*.4,.03));for(let k=0;k<3;k++)C.prop([[lathe([[0,0],[.34,0],[.46,.55],[.42,.6],[0,.55]],14),'plaster',{tint:'#b5623c'}],...[0,1,2,3,4].map(q=>[sphere(.24,7,5),'leaf',{t:[Math.sin(q*1.3)*.24,.8+.14*(q%3),Math.cos(q*1.3)*.24],tint:q%2?'#4f8f45':'#6aa957',...no}])],C.T(1+k*l*.4,(o.r||0)+(k%2?1:-1)*(w/2-.95),0))}
    for(const s of[-1,1])if(o.side!==0&&!(o.open===s))C.put(box(.45,.75,l,.08),'plaster',C.T(l/2,(o.r||0)+s*(w/2-.22),.37),{tint:'#f7eedd',col:box(.45,.75,l,0)});
    const t=['#3f8f8a','#8a5433','#3d7a55','#a3683a'][i%4];for(let k=0;k<Math.max(1,Math.floor(w/4.4));k++){const x=(o.r||0)-w/2+2.3+k*4.3;for(let y=0;y<2;y++)roshan({R:rotY(C.yaw),t:C.at(-.02,x,-4.2-y*7)},2.9,4.6,t,R(i*7+k+y*3)>.25)}
    for(const s of[-1,1])for(let k=0;k<Math.floor(l/6);k++)roshan({R:rotY(C.yaw+s*90*D),t:C.at(3+k*6,(o.r||0)+s*(w/2),-4.6)},2.9,4.6,t,R(i*5+k)>.3)};
  const ac=(f,r,yaw=0)=>C.prop([[box(2.2,1.7,1.2,.08),'steel',{t:[0,.95,0],tint:'#dfe3e4'}],[torus(.62,.05,26,6),'steel',{t:[-.3,.95,.62],R:rotX(90*D),tint:'#59636b',...no}],[torus(.36,.04,20,6),'steel',{t:[-.3,.95,.62],R:rotX(90*D),tint:'#59636b',...no}],[box(2.4,.12,1.4,.02),'steel',{t:[0,.06,0],tint:'#59636b'}]],C.T(f,r,0,{yaw}));
  const tank=(f,r,k=1)=>C.prop([[lathe([[0,.5],[1.4,.5],[1.5,.7],[1.5,2.6],[1.3,3],[.5,3.2],[.5,3.45],[0,3.5]].map(q=>[q[0]*k,q[1]*k]),28),'plastic',{tint:'#f3f3ee'}],[box(2.6*k,.5*k,2.6*k,.05),'plaster',{t:[0,.25*k,0],tint:'#bba98b'}]],C.T(f,r,0));
  const lights=(a,b,n,c)=>{const p=Array.from({length:n+1},(_,i)=>{const t=i/n;return add(add(mul(a,1-t),b,t),[0,-Math.sin(t*Math.PI)*1.3,0])});C.deco(tube(p,.025,4),'rope',{});p.forEach((q,i)=>{if(i&&i<n)C.deco(sphere(.13,8,6),'glow',{t:add(q,[0,-.16,0])},['#ffd36b','#ff8f5a','#7fe0d0','#ffe9b0'][i%4])})};
  C.start();house(15,10);C.sign('من سطح لسطح، لين القمر!',5,-3.4,0,{yaw:.35});ac(8,3,-.4);tank(12,-3.2);C.crs(3,3,7);C.crs(3,9,13,-.2);lights(C.at(1,-4.6,3.4),C.at(14,4.6,4),12);C.pt(5).pt(10,.2).pt(14);C.go(15);
  // -- plank over the alley
  C.path[C.path.length-1].v=5;C.put(box(2,.16,7.4,.03),'wood',C.T(3,0,.04),{col:box(2,.16,7.4,0)});C.crs(3,1.4,4.8,0,0,.7);C.pt(.2).pt(5.9);C.go(6);
  house(12,10);C.cp({f:2,w:5});C.put(box(3,.3,4,.06),'wood',C.T(8.6,7.6,-.15),{col:box(3,.3,4,0)});for(const s of[-1,1])C.deco(tube([[0,0,0],[0,-2.2,0]],.08,7),'woodD',C.T(8.6+s*1.6,6.4,-.3,{roll:-.6}));C.prop(P.lantern(.8,'#ffb44d'),C.T(10.2,8.8,0));C.gold(8.6,7.7,.75);ac(5,-3.3,.3);ac(5.2,3.3,-.2);C.pt(5).pt(11);C.crs(2,5,8);C.go(11.6);
  // -- washing lines you can bounce on
  C.sign('الغسيل ينططك',-2.2,3,0,{yaw:-.4,k:.8});const cloth=(c,b=7.2)=>{const w=5,l=4.4;C.put(box(w,.12,l,.05),'cloth',C.T(l/2,0,-.06),{tint:c,ph:jelly(b),col:box(w,.12,l,0)});for(const s of[-1,1]){C.deco(cyl(.1,9,8),'woodD',C.T(l/2-1.9,s*(w/2+.15),-3.9));C.deco(cyl(.1,9,8),'woodD',C.T(l/2+1.9,s*(w/2+.15),-3.9));for(let i=0;i<5;i++)C.deco(box(.1,.3,.16,.03),'woodL',C.T(.5+i*.85,s*(w/2-.02),.05),'#f1d9a8')}};
  C.path[C.path.length-1].v=4.8;C.go(.6);cloth('#e8685a');C.pt(1.2,0,0,{v:4.8});C.crs(2,2.4,3.6,0,0,2.4);C.go(6,1.25);cloth('#4aa3a2');C.pt(1.2,0,0,{v:4.8});C.crs(2,2.4,3.6,0,0,2.4);C.go(6,1.25);cloth('#f0b54a');C.pt(1.2,0,0,{v:4.8});C.crs(2,2.4,3.6,0,0,2.4);C.go(6,1.25);
  house(13,11,{h:26});C.pt(.8);C.cp({f:2.4,w:5});tank(10,-3.6,.9);ac(6,3.7,-1.3);lights(C.at(2,-5,3.6),C.at(12,5,4),12);C.pt(6).pt(12.4,0,0,{v:4.6});C.crs(3,5,9);C.go(12.6);
  // -- air shaft: rides you up to the next roof
  C.sign('هوا المكيفات يرفعك',-3,-3.2,0,{yaw:.4,k:.85});const shaft=(l,up)=>{C.deco(box(6.4,1.6,l+.6,.1),'steel',C.T(l/2,0,-3.2),'#66717a');for(let i=0;i<Math.floor(l/.7);i++)C.deco(box(5.8,.1,.12,0),'steel',C.T(.4+i*.7,0,-2.36),'#2f363c');C.put(box(6,.3,l,.05),'steel',C.T(l/2,0,-2.6),{tint:'#3a4249'});C.wind(-.4,l+.4,3.2,-3,up,add([0,27,0],mul(C.fwd(),2.2)),{cap:7.2,c:'#cfeaff'});for(const s of[-1,1])C.put(box(.3,2.8,l,.06),'steel',C.T(l/2,s*3.2,-1.5),{tint:'#7c8790'});for(let i=0;i<4;i++)C.cr(l*.25+i*l*.17,0,.9+i*up*.23)};
  shaft(6,6.2);C.pt(.4,0,-.2).pt(3,0,2.6).pt(5.8,0,5.4);C.go(6.3,4.9);
  // -- the big dish
  house(4,11,{h:30});C.cp({f:1.6,w:5});C.pt(3.6);C.go(4);const RD=6.6;C.put(lathe([[0,-1.75],[1.4,-1.67],[2.8,-1.42],[4.2,-1.0],[5.4,-.47],[RD,.02],[RD+.12,.04],[RD+.1,-.12],[5.4,-.72],[0,-2.05]],56),'plastic',C.T(RD-.1,0,0),{tint:'#e6eaec',ph:'pipe'});C.deco(torus(RD+.05,.11,64,8),'steel',C.T(RD-.1,0,0));C.put(box(2*RD+.6,20,2*RD-.4,.1),'coral',C.T(RD,0,-12.1),{tint:'#ead8bc'});
  C.deco(tube([[-RD+.3,-.2,0],[-2.2,3.6,0],[0,4.4,0]],.09,8),'steel',C.T(RD-.1,0,0));C.deco(tube([[RD-.3,-.2,0],[2.2,3.6,0],[0,4.4,0]],.09,8),'steel',C.T(RD-.1,0,0));C.deco(lathe([[0,0],[.45,.1],[.35,.9],[0,1]],16),'plastic',C.T(RD-.1,0,3.7),'#d9574a');
  C.pt(.4).pt(3,0,-1).pt(RD,0,-1.7).pt(2*RD-3.4,0,-1).pt(2*RD-.5);C.crs(5,2.4,2*RD-2.6,0,0,-.55);C.gold(RD,4.4,.2);C.go(2*RD-.1);
  // -- somebody is asleep
  house(23,12,{h:28});C.cp({f:1.8,w:5});C.sign('لا تصحّي القطوة!',4,3.9,0,{yaw:-.4});cat(C,C.T(12.6,-2.5,0,{yaw:-.5}));C.pt(5,1).pt(8,3.1).pt(12.5,3.7).pt(16.6,3.4).pt(20,.8).pt(22.4);C.crs(3,6.4,9,2.4,3.2);C.crs(4,11,17,3.7,3.3);C.gold(20.6,-4.4,.8);for(const s of[-1,1]){C.put(box(4.3,.7,.42,.08),'plaster',C.T(22.72,s*3.55,.35),{tint:'#f7eedd',col:box(4.3,.7,.42,0)});C.prop(P.lantern(.7,'#ffb44d'),C.T(22.72,s*1.72,.7))}C.go(23);
  // -- narrow planks between little towers
  const plank=l=>{C.path[C.path.length-1].v=4.4;C.put(box(2.15,.16,l+.8,.03),'wood',C.T(l/2,0,.03),{col:box(2.15,.16,l+.8,0)});C.pt(.2,0,0,{v:5}).pt(l-.2,0,0,{v:5});C.crs(2,l*.35,l*.65,0,0,.7);C.go(l)};
  const tower=(turn,o={})=>{house(5,5,{h:24,side:0});C.pt(.5,0,0,{v:3.4}).pt(2.5,0,0,{v:2.2});for(const[f,r]of[[.35,-2.15],[.35,2.15],[4.65,-2.15],[4.65,2.15]])C.prop(P.lantern(.8,'#ffb44d'),C.T(f,r,0));if(o.cp)C.cp({f:2.4,w:3.6});C.go(2.5);if(turn)C.turn(turn);C.pt(2.1);C.go(2.5)};
  plank(6);tower(-90,{cp:1});plank(6);tower(90);plank(7);tower(0,{cp:1});
  // -- run, and up to the last terrace
  C.go(.0);house(15,8,{h:26,r:0});ac(5,-2.9,.2);C.pt(1).pt(8).pt(13.6);C.fx.push({t:'arrows',p:C.at(9,0,0),yaw:C.yaw});C.crs(4,4,12);C.go(13.6);C.ramp(4.6,3.7,3.6,{mat:'wood'});
  house(17,12,{h:32});C.cp({f:1.6,w:5});C.prop(P.cushion(5,1.6,2.2,0),C.T(6,-4.4,.8,{yaw:.5}));C.prop(P.cushion(5,1.6,2.2,0,{mat:'sadu2'}),C.T(6,4.4,.8,{yaw:-.5}));C.prop(P.dallah(.8),C.T(8.6,-3.9,0,{yaw:1}));C.prop(P.finjan(),C.T(9.8,-3.2,0));lights(C.at(1,-5.4,4),C.at(16,5.4,4.4),14);lights(C.at(1,5.4,4),C.at(16,-5.4,4.4),14);
  C.prop([[tube([[-.9,0,.7],[0,1.9,0]],.08,8),'woodD'],[tube([[.9,0,.7],[0,1.9,0]],.08,8),'woodD'],[tube([[0,0,-1],[0,1.9,0]],.08,8),'woodD'],[lathe([[0,0],[.3,0],[.32,.2],[.34,2.6],[.42,2.7],[.42,3.3],[0,3.3]],22),'brass',{R:rotX(-58*D),t:[0,1.6,.9]}]],C.T(14,2.6,0,{yaw:-.25}));
  C.pt(3).pt(8);C.crs(4,3,9);C.finish(12);
  // ---- the town
  const far=[];for(let i=0;i<74;i++){const s=i%2?1:-1,z=30-R(i)*250,x=s*(26+R(i+50)*70)+(z<-60?-18:0),w=9+R(i+9)*9,h=14+R(i+3)*22,l=9+R(i+5)*8,y=-22;C.far(box(w,h,l,0),'coral',{t:[x,y+h/2,z]},['#6d6a86','#7a6f80','#5f6484','#85748a'][i%4]);for(let k=0;k<13;k++){const q=R(i*9+k),yy=y+h*(.25+.7*R(i*3+k));if(q>.3)C.far(box(k%2?.12:1.2,1.9,k%2?1.2:.12,0),'glow',{t:k%2?[x-s*(w/2+.02),yy,z+(R(k+i)-.5)*l*.8]:[x+(R(k+i*2)-.5)*w*.8,yy,z+l/2+.02]},q>.75?'#ffb760':'#ffd899')}if(i%6===0)C.far(sphere(w*.34,16,8),'coral',{t:[x,y+h,z]},'#7f7f9c')}
  for(let i=0;i<9;i++)C.prop(P.palm(15,1.5),{R:rotY(i*2),t:[(i%2?16:-17)+R(i)*4,-22,8-i*24],k:1.2},no);C.far(box(400,.5,400,0),'plaster',{t:[0,-22,-100]},'#3b3a52');
  C.fx.push({t:'orb',p:[-34,74,-250],r:23,look:'moon',halo:'#ffeebb'});
  return Object.assign(C.done(),{id:5,name:'سطوح البلد',law:'الرياح والدفع',tip:'الهوا قوة مثل غيرها: يرفعك لو كان أقوى من وزنك.',par:75,
    theme:{sky:['#0b1030','#4a3a72','#1a1638'],fog:['#3a3160',36,215],sun:[[-.32,.72,-.38],'#c9d4ff',1.9],hemi:['#8f9cff','#8a5a4a',.95],exp:1.12,envi:.6,envk:1.5,stars:1,glow:0,mood:'night'}})}
// a sleeping cat: breathing body, twitching ear, a tail that sweeps the floor
function cat(C,M){const o='#e8944a',d='#c9702c',w='#fff1dd',st=(g,m,t,p={})=>[g,m,{tint:t,...p}];const B=[];
  B.push(st(sphere(1,30,18),'velvet',o,{k:[3.3,1.75,2.3],t:[0,1.35,0],ph:'cloth'}),st(sphere(1,20,12),'velvet',w,{k:[1.5,.9,.9],t:[-1.7,.75,1.75],...no}),st(sphere(1,18,10),'velvet',o,{k:[1.35,1.05,1.15],t:[1.7,1.1,1.2],...no}));
  for(let i=0;i<6;i++)B.push(st(torus(1,.09,30,6),'velvet',d,{k:[2.32*Math.sqrt(1-((i-2.5)/3.9)**2)*.98,1,1.77*Math.sqrt(1-((i-2.5)/3.9)**2)],R:rotZ(90*D),t:[(i-2.5)*.8,1.35,0],...no}));
  const p=[...M.t];C.body(B.map(q=>{const z={...q[2]};if(z.R&&z.k){z.k=[z.k[0],z.k[1],z.k[2]]}return[q[0],q[1],z]}),M,{kind:'kin',fn:t=>[p[0],p[1]+Math.sin(t*1.5)*.06,p[2],0]});
  // head
  const H=[st(sphere(1,26,16),'velvet',o,{k:[1.28,1.1,1.15],t:[0,1.05,0],ph:'cloth'}),st(sphere(1,18,10),'velvet',w,{k:[.62,.42,.45],t:[0,.72,.98],...no}),st(sphere(.13,10,8),'plastic','#e8788a',{t:[0,.92,1.36],k:[1.2,.8,.8],...no})];
  for(const s of[-1,1]){H.push(st(lathe([[.42,0],[0,.85]],12),'velvet',o,{t:[s*.72,1.72,0],R:rotZ(-s*.32),...no}),st(lathe([[.26,0],[0,.6]],10),'velvet','#f3a9a5',{t:[s*.7,1.76,.14],R:rotZ(-s*.32),...no}),[tube([[s*.72,1.12,.92],[s*.5,1.02,1.08],[s*.28,1.12,1.06]],.04,6),'matte',{tint:'#4a2412',...no}]);for(let i=-1;i<2;i++)H.push([tube([[s*.4,.76,1.2],[s*1.6,.8+i*.22,1.25]],.014,4),'matte',{tint:'#fff',...no}])}
  for(let i=-1;i<2;i++)H.push(st(box(.16,.05,.6,.02),'velvet',d,{t:[i*.32,2.05-Math.abs(i)*.06,.15],R:rotX(.35),...no}));
  C.prop(H,{R:mm(M.R,rotY(.5)),t:add(M.t,mv(M.R,[2.9,0,1.5]))});
  // tail
  const T=[];const q=bez([0,.42,0],[1.4,.5,.4],[2.9,.42,.2],[4.1,.45,-.7],16);T.push([tube(q,.36,12),'velvet',{tint:o,ph:'cloth'}]);T.push([sphere(.4,14,10),'velvet',{tint:w,t:q[16],ph:'cloth'}]);for(const i of[4,7,10,13])T.push([torus(.37,.05,16,6),'velvet',{tint:d,t:q[i],R:rotZ(90*D),...no}]);
  C.swing(T,{R:mm(M.R,rotY(-.1)),t:add(M.t,mv(M.R,[-2.7,0,.2]))},.5,5.2,{axis:[0,1,0]});
  const z=add(M.t,mv(M.R,[3.4,2.8,2]));C.fx.push({t:'fn',u:v=>{let a=0;return dt=>{a+=dt*.9;while(a>1){a--;v.puff(z,[.25,.9,0],.35,2.2,'#dfe6ff',.55,1.4)}}}})}
