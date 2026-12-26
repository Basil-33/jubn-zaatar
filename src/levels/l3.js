import{Course,D,PM,jelly,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false};
// 3. The freezer: friction
export default function(){
  const C=new Course({w:4.4});
  const snowbank=(l,w,r)=>{for(const s of[-1,1])C.put(new G().add(cyl(.42,l,14,.2),{R:rotX(90*D),k:1}),'snow',C.T(l/2,r+s*(w/2-.1),.08))};
  const ice=(l,w,o={})=>{C.put(box(w,.7,l,.14),'ice',C.T(l/2,o.r||0,-.35),{col:box(w,.7,l,0),tint:o.tint});if(o.bank!==false)snowbank(l,w,o.r||0)};
  const snow=(l,w,o={})=>C.put(box(w,.7,l,.2),'snow',C.T(l/2,o.r||0,-.35),{col:box(w,.7,l,0)});
  const patch=(f,r,a,b)=>C.put(new G().add(cyl(1,.09,22,.04),{k:[a,1,b]}),'snow',C.T(f,r,.03),{col:new G().add(cyl(1,.09,16,0),{k:[a,1,b]})});
  const cube=(f,r,k=1.2,yaw=0,t)=>C.prop(P.cube(k,k,k,'ice',t||'#bfe8fb',.16),C.T(f,r,0,{yaw}));
  C.start();
  // -- snow, then the first sheet of ice
  snow(9,8.4);C.sign('الثلج يمسك، والجليد يزلق!',5.4,-3.3,0,{yaw:.3});C.crs(3,3,6);C.pt(4);C.go(9);
  ice(20,8.4);patch(6.4,-1.5,1.9,1.5);patch(12,1.6,1.9,1.5);patch(17.6,0,1.9,1.5);cube(5.6,1.8,1.4,.4);cube(9.4,-2.2,1.6,.2);cube(14.6,-1.6,1.3,.6);cube(17,2.7,1.2,.1);C.crs(2,5.6,7,-1.5);C.crs(2,11.4,12.8,1.6);C.crs(2,17,18.2);
  C.pt(1,0,0,{v:5}).pt(6.4,-1.4,0,{v:4.4}).pt(12,1.4,0,{v:4.4}).pt(17.6,0,0,{v:4.6});C.go(20);
  // -- ice slide
  snow(4,6);C.cp({f:1.6,w:5});C.pt(3.2);C.go(3.6);
  const half=(R,a,n=14)=>Array.from({length:n+1},(_,i)=>{const q=(i/n*2-1)*a*D;return[Math.sin(q)*R,R*(1-Math.cos(q))]});
  C.ribbon([{l:4,pitch:-8},{l:5},{l:15,yaw:-58},{l:4},{l:18,yaw:76},{l:4},{l:10,yaw:-28,pitch:5},{l:4,pitch:3}],{w:5.6,sec:half(2.9,86,18),open:true,smooth:true,mat:'ice',ph:'icebank',mat2:'snow',every:1.8});{const q=C.last[Math.round(C.last.length*.585)];C.golds.push(add(add(q.p,q.r,-1.84),q.u,1.36))}
  C.last.forEach((q,i)=>{if(i%14===8)C.crumbs.push(add(q.p,q.u,.6))});
  // -- lolly-stick bridges
  snow(6,7);C.cp({f:3,w:5});C.pt(5);C.go(5.7);
  const lolly=(l,r,c,o={})=>{C.prop(P.slab(4.1,l,.24,1.9,'woodL','#efcf9f'),C.T(l/2,r,-.24));C.deco(new G().add(prism(P.rpoly(3.6,5,1.7,8),.9)),'ice',C.T(l/2+(o.f||0),r+(o.s||1)*5.4,-.8,{yaw:.3}),c);C.deco(box(.5,.18,2.4,.09),'woodL',C.T(l/2+(o.f||0),r+(o.s||1)*5.1-.2,-.5,{yaw:90*D+.3}))};
  lolly(6.4,0,'#ff7a8a');C.pt(.2).pt(6.1);C.crs(3,2,5);C.go(6.4);C.gap(.8,0,.3);lolly(6.4,.3,'#ffb347',{s:-1});C.pt(.3,.3).pt(6.1,.3);C.crs(3,2,5,.3);C.gold(3.4,-5.1,.95);C.x=C.at(6.4,.3,0);C.gap(.85,.12,.35);lolly(6.4,0,'#9be15d');C.pt(.3).pt(6.1);C.crs(2,2.4,4.6);C.go(6.4);
  // -- floes that crack under you
  C.gap(.8,-.2,.25);snow(4.4,5.4);C.cp({f:1.6,w:4.4});C.sign('لا توقف! الجليد ينكسر',3,-2.1,0,{yaw:.4,k:.85});C.pt(3.8);C.go(4.2);
  const fl=(f,r,u)=>{const p=P.ngon(2.85,8,f).map(([x,z],i)=>[x*(1+.12*Math.sin(i*2.7)),z*(1+.1*Math.cos(i*3.1))]);C.faller([[prism(p,.5),'ice',{t:[0,-.5,0],ph:'snow'}],[prism(p.map(q=>[q[0]*.86,q[1]*.86]),.06),'snow',{t:[0,-.02,0]}]],C.T(f,r,u),{wait:1.4})};
  [[.65,0,.0],[.7,.4,0],[.75,0,.05],[.75,-.4,.05]].forEach(([g,r,u])=>{C.gap(g,0,.28);fl(2.5,r,u);C.pt(.5,r*.7,u).pt(4.4,r*.8,u);C.cr(2.5,r,u+.6);C.go(4.9)});
  C.gap(.75,.1,.3);
  // -- the fan
  snow(5,7);C.cp({f:1.5,w:5});C.sign('المروحة تدفّك يمين',3.2,-2.9,0,{yaw:.35,k:.9});C.pt(4.4);C.go(5);
  C.put(box(6.4,.7,17,.14),'ice',C.T(8.5,0,-.35),{col:box(6.4,.7,17,0),ph:'slick'});for(const f of[3,8.5,14])patch(f,-.8+.4*(f%3),2.2,1.3);C.wind(1.5,15.5,3.6,-1,4,mul(C.rgt(),3.6),{gust:1.35});
  for(const f of[4.6,12.4]){C.deco(torus(3,.28,40,8),'steel',C.T(f,-7.4,2.4,{R:rotZ(90*D)}),'#5a6b78');C.spin([[cyl(.5,.7,16),'steel',{tint:'#5a6b78',R:rotZ(90*D),...no}],...[0,1,2,3].map(i=>[box(.12,2.5,1.1,.05),'plastic',{R:mm(rotX(i*90*D),rotY(.5)),t:mv(rotX(i*90*D),[0,1.45,0]),tint:'#cfe3ee',...no}])],C.T(f,-7.4,2.4),7,{axis:[1,0,0],ghost:true});C.deco(box(.5,9,.6,.1),'steel',C.T(f,-7.6,-3.4),'#5a6b78')}
  C.pt(1).pt(3,-.7,0,{v:5}).pt(8.5,-.9,0,{v:5}).pt(14,-.5,0,{v:5});C.crs(6,2.6,14.4,-.8,-.4);C.go(17);
  // -- up the ice trays
  snow(4.6,6);C.cp({f:1.6,w:4.6});C.pt(3.9);C.go(4.3);const tray=c=>[[box(4,.5,4,.16),'plastic',{t:[0,-.25,0],tint:c,col:box(4,.5,4,0),ph:'snow'}],...[-1,0,1].flatMap(x=>[-1,0,1].map(z=>[box(1,.1,1,.05),'ice',{t:[x*1.24,.0,z*1.24],...no}]))];
  const T1=7,up=(M,d,ph)=>C.shuttle(tray('#3d9bd1'),M,[0,d,0],T1,{phase:ph,rest:.22});
  const a=up(C.T(2.7,0,-.1),2.6,0);C.path[C.path.length-1].wait=(t,W)=>a.p[1]<a.home[1]+.12&&((t/T1)%1)>.89||((t/T1)%1)<.06;C.pt(2.6,0,-.1,{wait:(t)=>((t/T1)%1)>.4&&((t/T1)%1)<.56,dyn:()=>[a.p[0],a.p[1],a.p[2]]});C.cr(2.7,0,1.6);C.cr(2.7,0,2.8);C.go(5.4,2.5);
  C.put(box(4.4,.6,4,.16),'snow',C.T(2,0,-.3),{col:box(4.4,.6,4,0)});C.pt(.4).pt(3.4);C.go(4);const b=up(C.T(2.7,0,-.1),2.6,.5);C.path[C.path.length-1].wait=t=>{const q=((t/T1+.5)%1);return q>.89||q<.06};C.pt(2.6,0,-.1,{wait:t=>{const q=((t/T1+.5)%1);return q>.4&&q<.56},dyn:()=>[b.p[0],b.p[1],b.p[2]]});C.cr(2.7,0,1.6);C.cr(2.7,0,2.8);C.go(5.4,2.5);
  // -- last slide into the ice cream
  snow(6,6);C.cp({f:2,w:5});C.gold(3.6,2.2,.8);C.pt(5);C.go(5.6);
  C.ribbon([{l:4,pitch:-12},{l:7},{l:16,yaw:42},{l:5},{l:16,yaw:-42},{l:6},{l:5,pitch:12},{l:4,pitch:12}],{w:5.6,sec:half(2.9,92,20),open:true,smooth:true,mat:'ice',ph:'icebank',mat2:'snow',every:1.8});
  C.last.forEach((q,i)=>{if(i%12===8)C.crumbs.push(add(q.p,q.u,.6))});C.path[C.path.length-1].j=.1;C.x=C.at(1.7,0,-.25);
  C.put(lathe([[0,-5],[6.6,-5],[8,.0],[8.25,.05],[8.2,.32],[7.9,.32],[7.7,-.4],[0,-.4]].map(([r,y])=>[r,y]),52),'paper',C.T(7.6,0,-.1),{tint:'#ff8fa3',ph:'snow'});C.put(new G().add(cyl(7.7,.5,48,.1)),'snow',C.T(7.6,0,-.25),{tint:'#fff3e6'});
  for(const[f,r,k,c]of[[11.8,-3.4,2.3,'#ffd3dd'],[12.6,2.9,2.6,'#fff0c9'],[7,5.4,1.8,'#d7b48c']])C.put(sphere(k,24,14),'snow',C.T(f,r,.1),{tint:c});C.prop([[cyl(.45,5.4,14,.1),'crate',{R:mm(rotZ(-.6),rotX(.3)),t:[0,2.4,0],tint:'#c98a4b',...no}]],C.T(4.4,-5.6,0));
  C.pt(1.2).pt(5);C.crs(3,3,7);C.finish(8.6);
  // ---- the freezer itself
  C.far(box(170,.6,250,0),'ice',{t:[-6,-24,-120]},'#6fb0cf');for(const[x,w]of[[-62,0],[58,0]])C.far(box(1,60,260,0),'ice',{t:[x,10,-120]},'#7fb9d6');C.far(box(130,60,1,0),'ice',{t:[-2,10,-248]},'#8cc3dd');C.far(box(130,.8,260,0),'ice',{t:[-2,34,-120]},'#7db5d2');
  for(let i=0;i<16;i++)C.far(box(118,.35,.35,0),'steel',{t:[-2,-19.6,-4-i*16]},'#dfeef5');for(const x of[-50,-26,26,48])C.far(box(.35,.35,250,0),'steel',{t:[x,-19.9,-120]},'#dfeef5');
  const R=i=>Math.abs(Math.sin(i*12.9898)*43758.5453)%1;for(let i=0;i<34;i++){const s=i%2?1:-1,x=s*(24+R(i)*26)-3,z=-8-i*7;const q=i%5;if(q<2)C.prop(P.cube(6+R(i+9)*5,5+R(i+3)*7,6+R(i+5)*4,q?'paper':'plastic',['#4aa3df','#f2784b','#7bc96f','#ffd166','#b388eb'][i%5]),{R:rotY(R(i)*.9),t:[x,-19.4,z],k:1.5},no);else if(q===2)for(let k=0;k<9;k++)C.deco(sphere(1.1,12,8),'leaf',{t:[x+R(i+k)*6-3,-18.4+(k>5?1.6:0),z+R(k*3+i)*6-3]},'#6fbf57');else C.prop(P.crystal(9+R(i)*9,'#d6f1ff'),{R:rotY(i),t:[x,-20,z],k:2.6},no)}
  for(let i=0;i<60;i++)C.far(lathe([[0,-(2+R(i)*5)],[.5+R(i+4)*.3,0]],6,{sm:false}),'ice',{t:[-50+R(i+11)*100,33.6,-6-i*4]},'#dff5ff');
  C.fx.push({t:'fn',u:v=>{let a=0;return dt=>{a+=dt*9;while(a>1){a--;const c=v.cam.position;v.puff([c.x+(Math.random()-.5)*16,c.y+4+Math.random()*3,c.z-4-Math.random()*14],[.4,-1.1,.2],.09,3.4,'#ffffff',.8,.2)}}}});
  return Object.assign(C.done(),{id:3,name:'بلاد الثلج',law:'الاحتكاك',tip:'على الجليد ما فيه شي يمسكك: لِف بدري، ولا تفرمل متأخر.',par:90,
    theme:{sky:['#5fa9cf','#cdeefc','#6fb4d6'],fog:['#8cc9e4',38,200],sun:[[.45,.8,.35],'#fff6e6',3.3],hemi:['#c4ebfb','#3f7fa6',.62],exp:.84,envi:.55,mood:'ice',glow:.2}})}
