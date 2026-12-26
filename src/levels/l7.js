import{Course,D,PM,jelly,pendT,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false},R=i=>Math.abs(Math.sin(i*33.71+2.3)*43758.5453)%1;
// 7. Funfair: circular motion
export default function(){
  const C=new Course({w:4.6,x:[0,14,0]});const PK='#ff5d8f',CY='#27c4d6',YE='#ffc93c',PU='#7a5cff',WH='#fff4ea';const BU=['#ffe08a','#ff8fb1','#8fe9f2','#ffffff'];
  const bulbs=(F,w,every=9)=>{for(let i=2;i<F.length;i+=every)for(const s of[-1,1])C.deco(sphere(.12,8,6),'glow',{t:add(add(F[i].p,F[i].r,s*(w/2+.2)),F[i].u,.56)},BU[(i/every|0)%4])};
  const W2=2.3,dish=[...Array.from({length:9},(_,i)=>{const x=-W2+i*W2/4;return[x,.36*(x/W2)**2]}),[W2,-.24],[-W2,-.24]];const track=(segs,o={})=>{const i0=C.path.length;C.ribbon(segs,{free:1,w:4.6,sec:dish,smooth:true,mat:'track',tint:o.t||PK,h:.28,rail:1,wall:.62,railMat:'plastic',railTint:o.r||WH,step:.3,every:1.5,...o});bulbs(C.last,4.6);const F=C.last;for(let i=6;i<F.length-4;i+=o.ce||15)C.crumbs.push(add(F[i].p,F[i].u,.62));if(o.trap)C.trap(Math.max(0,i0-1));
    for(let i=0;i<F.length;i+=22){const y=F[i].p[1];if(F[i].u[1]>.8&&y>-6)C.deco(cyl(.2,y+13,10),'steel',{t:[F[i].p[0],(y-13.4)/2-.3,F[i].p[2]]},'#e9d9ef')}return F};
  const pod=(l,w,c,o={})=>{C.put(box(w,.5,l,.12),'plastic',C.T(l/2,o.r||0,-.25),{tint:c,col:box(w,.5,l,0)});C.deco(box(w+.16,.16,l+.16,.05),'glow',C.T(l/2,o.r||0,-.45),YE);C.deco(cyl(Math.min(l,w)*.24,C.x[1]+13,20),'stripe',C.T(l/2,o.r||0,-(C.x[1]+13)/2-.5))};
  const arch=(f,c=PU,w=6.4,h=5.2)=>{const p=Array.from({length:17},(_,i)=>{const a=Math.PI*i/16;return add(C.at(f,0,0),add(mul(C.rgt(),-Math.cos(a)*w/2),[0,Math.sin(a)*h,0]))});C.deco(tube(p,.24,8,{up:C.fwd()}),'plastic',{},c);p.forEach((q,i)=>i&&i<16&&C.deco(sphere(.17,8,6),'glow',{t:add(q,mul(C.fwd(),-.26))},BU[i%4]))};
  C.start();pod(12,9,CY);C.sign('للّفة الكاملة تحتاج سرعة: لا تفرمل!',5.6,-3.2,0,{yaw:.35});arch(9.4);C.crs(3,3,8);C.pt(5).pt(11);C.go(11.7);
  // -- first drop and first loop
  const r1=2.9;track([{l:5,pitch:-32},{l:11},{l:6,pitch:32},{l:5},{l:2*Math.PI*r1,pitch:360,side:5},{l:7}],{t:PK,trap:1});
  track([{l:14,yaw:-88,bank:-27},{l:14,yaw:-88,bank:-27},{l:4,bank:0}],{t:PU,r:YE});
  // -- camel humps
  pod(7,7,YE);C.cp({f:2,w:5});C.pt(6);C.go(6.8);track([{l:3,pitch:17},{l:6,pitch:-34},{l:7,pitch:34},{l:6,pitch:-34},{l:4,pitch:17},{l:3}],{t:CY,ce:8});{const q=C.last[Math.round(C.last.length*19/29)];C.golds.push(add(q.p,[0,1,0],2.3))}
  // -- bumper table
  pod(19,11,PU);C.cp({f:1.8,w:5});C.sign('المصدّات ترجّعك بنفس قوتك',3.4,-4,0,{yaw:.35,k:.85});for(const s of[-1,1])C.put(box(.5,.9,19,.1),'plastic',C.T(9.5,s*5.3,.4),{tint:WH,ph:{mu:.4,e:.75,sfx:'rubber'}});
  const bm=(f,r,c)=>C.prop([[lathe([[0,0],[1.05,0],[1.1,.15],[.86,.35],[.86,.85],[1.1,1.05],[1.05,1.25],[.5,1.45],[0,1.5]],30),'plastic',{tint:c,ph:{mu:.4,e:1,sfx:'rubber'}}],[torus(.98,.13,30,8),'glow',{t:[0,.6,0],tint:YE,...no}]],C.T(f,r,0));bm(6.4,-1.3,PK);bm(8.6,2.6,CY);bm(10.4,-3.6,YE);bm(12,.6,PK);bm(14.4,-2.4,CY);bm(15.4,3.3,YE);
  C.pt(4).pt(6.6,1.2).pt(9.4,-.5).pt(12,-1.6).pt(14.6,.8).pt(18);C.crs(3,5.6,8,1.3,.9);C.crs(3,10.8,13.2,-1.5);C.gold(10.2,4.3,.8);C.go(18.8);
  // -- lift
  const TL=7.4;const lf=C.shuttle([[box(5,.4,5,.1),'plastic',{t:[0,-.2,0],tint:PK,col:box(5,.4,5,0)}],...[-1,1].map(s=>[cyl(.12,3.4,10),'plastic',{t:[s*2.4,1.6,2.3],tint:WH,...no}]),[torus(2.3,.09,36,6),'glow',{t:[0,.02,0],tint:YE,...no}]],C.T(2.9,0,-.05),[0,11,0],TL,{rest:.2});for(const s of[-1,1])for(const f of[.1,5.7])C.deco(cyl(.16,16,10),'stripe',C.T(f,s*2.9,4.5));
  C.path[C.path.length-1].wait=t=>{const q=(t/TL)%1;return q<.05||q>.92};C.pt(2.8,0,0,{dyn:()=>[lf.p[0],lf.p[1],lf.p[2]],wait:t=>{const q=(t/TL)%1;return q>.41&&q<.54}});for(let i=0;i<4;i++)C.cr(2.9,0,2+i*2.6);C.go(5.7,10.95);
  pod(9,8,CY);C.cp({f:1.8,w:5});arch(6.4,PK);C.pt(8);C.go(8.7);
  // -- the big one: larger loop, then a falling spiral
  const r2=3.7;track([{l:5,pitch:-38},{l:12},{l:7,pitch:38},{l:4},{l:2*Math.PI*r2,pitch:360,side:-5},{l:6}],{t:YE,r:PK,ce:17,trap:1});
  track([{l:6,yaw:25,bank:42},{l:46,yaw:375,bank:42},{l:7,yaw:20,bank:0},{l:2.5}],{t:PK,r:CY,p0:-9,helix:-6.2});
  // -- booster and the great leap
  pod(12,8,PU);C.cp({f:1.8,w:5});C.wind(3.2,9.4,2.6,-1,3,mul(C.fwd(),13),{c:'#ffe08a'});C.fx.push({t:'arrows',p:C.at(6.4),yaw:C.yaw,w:3,l:6.4,v:3,c:'#ffc93c'});C.crs(4,3.4,9.4);C.pt(4).pt(11.4);C.go(11.8);
  C.ribbon([{l:4,pitch:24},{l:1.6}],{w:4.6,mat:'track',tint:CY,h:.28,rail:1,wall:1,railMat:'plastic',railTint:WH,every:1.4});C.path[C.path.length-1].j=.05;const y0=C.x[1];for(let i=0;i<5;i++)C.cr(1.6+i*1.7,0,1.2+i*.62-i*i*.16);
  for(const[f,u,c]of[[4,2.3,YE],[8.4,2,PK]]){C.deco(torus(2.3,.16,40,8),'plastic',C.T(f,0,u,{R:rotX(90*D)}),c);for(let i=0;i<12;i++){const a=i/12*6.283;C.deco(sphere(.13,8,6),'glow',{t:add(C.at(f-.2,Math.cos(a)*2.3,u+Math.sin(a)*2.3),[0,0,0])},BU[i%4])}}
  C.go(9.4,-1.6);C.put(cyl(9,1,60,.2),'plastic',C.T(8.6,0,-.5),{tint:YE});C.deco(cyl(8.2,.05,60,0),'stripe',C.T(8.6,0,.02));C.deco(cyl(3,14,24),'stripe',C.T(8.6,0,-8));C.prop(P.cushion(9,3.6,2.2,0,{mat:'velvet',tint:PK}),C.T(16.6,0,1.2));C.pt(1).pt(6).pt(9);C.crs(3,2,6);C.gold(9,-5.6,.8);C.finish(11);
  // ---- the fair
  C.far(cyl(220,1,60,0),'plaster',{t:[0,-14,-60]},'#e08a7a');
  const fw=(x,z,r,yaw)=>{const M={R:rotY(yaw),t:[x,r-10,z]};C.spin([[torus(r,.35,60,8),'plastic',{R:rotX(90*D),tint:WH}],[torus(r*.62,.22,50,8),'plastic',{R:rotX(90*D),tint:PK}],...Array.from({length:12},(_,i)=>[box(.3,r*2,.3,0),'plastic',{R:rotZ(i*15*D),tint:i%2?CY:WH}]),...Array.from({length:24},(_,i)=>[sphere(.42,8,6),'glow',{t:[Math.cos(i*.2618)*r,Math.sin(i*.2618)*r,.4],tint:BU[i%4]}])].map(([g,m,o])=>[g,m,{...o,...no}]),M,.12,{axis:[0,0,1],ghost:true});
    for(let i=0;i<12;i++)C.orbit([[lathe([[0,-2.6],[1.5,-2.5],[1.7,-1.2],[1.6,-1.1]],12),'plastic',{tint:[PK,CY,YE,PU][i%4]}],[lathe([[1.9,-.2],[0,.7]],12,{sm:false}),'plastic',{tint:WH}],[cyl(.08,2.4,6,0),'steel',{t:[0,-.8,0]}]].map(([g,m,o={}])=>[g,m,{...o,...no}]),M,r,.12,{phase:i*.5236,dirA:mv(rotY(yaw),[1,0,0]),ghost:true});C.deco(prism([[-r*.55,0],[r*.55,0],[.6,r],[-.6,r]],.8),'plastic',{R:mm(rotY(yaw),rotX(-90*D)),t:[x-Math.sin(yaw)*1.6,-12,z-Math.cos(yaw)*1.6]},PU)};
  fw(44,-70,19,-.7);fw(-64,-16,14,.9);
  for(let i=0;i<20;i++){const a=i/20*6.283,x=Math.cos(a)*(62+R(i)*28)-10,z=Math.sin(a)*(62+R(i)*30)-45,k=5+R(i+4)*4,c=[PK,CY,YE,PU][i%4];for(let j=0;j<12;j++)C.far(lathe([[k,0],[k*1.05,k*.9],[0,k*1.9]],1,{a0:j/12*6.283,a1:(j+1)/12*6.283,sm:false}),'cloth',{t:[x,-13.5,z]},j%2?WH:c);C.far(sphere(.6,8,6),'glow',{t:[x,-13.5+k*1.95,z]},YE)}
  for(let i=0;i<22;i++){const x=(R(i)-.5)*120,z=-R(i+30)*140+20,y=4+R(i+8)*30,s=1.2+R(i+2);if(Math.abs(x)<9&&z>-60)continue;C.shuttle([[lathe([[0,-1.2],[.5,-.9],[.95,-.1],[.9,.6],[.5,1.1],[0,1.25]].map(q=>q.map(v=>v*s)),16),'plastic',{tint:[PK,CY,YE,PU,WH][i%5],...no}],[tube([[0,-1.2*s,0],[.1,-2.4*s,0],[-.1,-3.6*s,0]],.025,4),'rope',no]],{R:rotY(0),t:[x,y,z]},[0,1.6,0],5+R(i)*4,{rest:0,phase:R(i+3),ghost:true})}
  C.fx.push({t:'orb',p:[-120,46,-250],r:20,look:'moon',halo:'#ffd9c2',ho:.4,c:'#fff0dc'});C.cam={d:1.12,p:.02};C.killD=9;
  return Object.assign(C.done(),{id:7,name:'مدينة الألعاب',law:'القوة المركزية',tip:'في اللفة، سرعتك هي اللي تلصقك بالمسار. أقل ارتفاع تنطلق منه = 2.75 × نصف القطر.',par:80,
    theme:{sky:['#4b3b9c','#ff9f8a','#c4567c'],fog:['#ee9a92',60,300],sun:[[.45,.62,.42],'#ffd2a8',3.7],hemi:['#c9b6ff','#d9667f',.85],exp:.95,envi:.6,glow:.5,mood:'fair'}})}
