import{Course,D,PM,jelly,pendT,G,box,lathe,cyl,sphere,torus,prism,sweep,frames,tube,circ,rrect,bez,grid,rotX,rotY,rotZ,mm,mv,add,mul}from'../course.js';
import*as P from'../props.js';
const no={col:false},R=i=>Math.abs(Math.sin(i*71.93+5.1)*43758.5453)%1;
// 8. The moon: one sixth of the gravity, same mouse, same jump
export default function(){
  const C=new Course({w:8,g:1.62,airc:2.1});
  // ground with craters
  const cr=[[5,-34,6.5,1.5],[-9,-20,4,1],[11,-16,3.4,.8],[-13,-44,6,1.6],[16,-40,5,1.2],[-4,-8,2.4,.5],[9,2,3,.7],[-16,-4,5,1.2],[20,-10,4,1],[-22,-28,5,1.2]];
  const H=(x,z)=>{let y=.35*Math.sin(x*.11+1)*Math.cos(z*.09)+.12*Math.sin(x*.5)*Math.sin(z*.43);for(const[a,b,r,d]of cr){const q=Math.hypot(x-a,z-b)/r;if(q<1.5)y+=q<1?-d*(1-q*q)+.42*d*Math.max(0,q-.7)*3.3:.42*d*Math.max(0,1-(q-1)/.5)}const e=Math.max(0,Math.hypot(x/30,(z+20)/38)-.78);return y-e*e*60};
  const gz=-20;C.put(grid(64,82,44,56,(x,z)=>H(x,z+gz),{uk:1}),'moon',{t:[0,0,gz]});C.x=[0,H(0,6),6];const gp=(f,r=0,o={})=>{const q=C.at(f,r);C.path.push({p:[q[0],H(q[0],q[2]),q[2]],...o})},gc=(f,r=0,u=.6)=>{const q=C.at(f,r);C.crumbs.push([q[0],H(q[0],q[2])+u,q[2]])};
  C.start();C.path.pop();gp(.3);C.st.p=[...C.path[0].p];C.sign('هنا وزنك سدس وزنك على الأرض!',7,-4.4,H(-4.4,-1)-C.x[1],{yaw:.4,k:1.15});
  for(const f of[4,7,10,13,16])gc(f,Math.sin(f*.5)*.8);gp(6);gp(14,-.6);gp(22,-1);gp(28,-1,{j:.12});for(let i=0;i<5;i++)gc(31+i*3.6,-1,2.2+Math.sin((i+.5)/5*Math.PI)*2.4);gp(47,-1);
  // lander behind the start
  C.prop([[lathe([[0,2.2],[2,2.2],[2.3,2.8],[2.1,4],[1.3,4.9],[0,5.1]],8,{sm:false}),'brass'],[cyl(1.1,1.2,14),'steel',{t:[0,1.6,0],tint:'#5b6470'}],[sphere(.9,16,10),'glass',{t:[0,4.1,-1.5],tint:'#9fe0ff',...no}],...[45,135,225,315].flatMap(a=>{const c=Math.cos(a*D),s=Math.sin(a*D);return[[tube([[c*1.7,2.6,s*1.7],[c*3.4,.3,s*3.4]],.12,7),'steel'],[cyl(.6,.16,14),'steel',{t:[c*3.4,.12,s*3.4]}]]})],{R:rotY(.4),t:[4.6,H(4.6,10)-.1,10]});
  C.x=C.at(47,-1);C.x[1]=H(C.x[0],C.x[2]);
  // floating rocks: rounded cheese islands
  const rock=(r,f,rr=0,u=0,o={})=>{const sd=C.path.length*3.7;const p=[[0,-r*.95],[r*.25,-r*.85],[r*.55,-r*.55],[r*.86,-r*.26],[r*1.0,-.35],[r*.97,-.08],[r*.9,0],[r*.55,-(o.bowl||.05)],[0,-(o.bowl||.05)*1.3]];const g=lathe(p,30);for(let i=0;i<g.p.length;i+=3)if(g.p[i+1]<-.36){const a=Math.atan2(g.p[i+2],g.p[i]),k=1+.13*Math.sin(a*3+sd)+.08*Math.sin(a*7+sd*2)+.05*Math.sin(g.p[i+1]*3+sd);g.p[i]*=k;g.p[i+2]*=k}return o.kin?g:C.put(g,'moon',C.T(f,rr,u),{tint:o.c})};
  // jump distance d to the next rock centre
  const hop=(d,dy,c,r,o={})=>{C.path[C.path.length-1].j=c;const q=C.x;C.x=C.at(d,o.side||0,dy);rock(r,0,0,0,o);C.pt(-r*.25).pt(r*.62);const n=5;for(let i=1;i<=n;i++){const t=i/(n+1);C.crumbs.push([q[0]+(C.x[0]-q[0])*t,q[1]+(C.x[1]-q[1])*t+4*t*(1-t)*(2.4+c*3.4)+.6,q[2]+(C.x[2]-q[2])*t])}};
  const mark=f=>C.cps.push({p:C.at(f),yaw:C.yaw,w:6});
  // leave the ground from its edge
  gp(4,0);const e=C.at(9,0);C.x=[e[0],H(e[0],e[2]),e[2]];C.pt(0);C.cps.push({p:C.at(-4.6,0,H(C.x[0],C.x[2]+4.6)-C.x[1]),yaw:C.yaw,w:6});C.sign('الدائرة تبيّن وين بتنزل',-3,-4.2,H(C.x[0]-4.2,C.x[2]+3)-C.x[1],{yaw:.4});
  hop(19,.6,.1,6.2);hop(21,2.4,.3,5.8,{side:2.4});mark(-.5);hop(20,-1,.1,6,{side:-3});C.gold(1.5,-4.4,.9);
  // a satellite that turns
  hop(22,2.2,.3,5.4,{side:1});mark(-.4);C.path[C.path.length-1].j=.12;C.x=C.at(21,0,.4);C.spin([[cyl(4.4,.9,8,.12),'brass',{t:[0,-.45,0],col:cyl(4.4,.9,8,0)}],[cyl(2.6,2.4,10,.2),'steel',{t:[0,-2,0]}],...[0,1].flatMap(i=>[[box(9,.22,4.2,.04),'china',{R:rotY(i*Math.PI),t:mv(rotY(i*Math.PI),[8.8,-.12,0]),tint:'#27479e',col:box(9,.22,4.2,0)}],...[-3,-1,1,3].map(k=>[box(.09,.05,4.2,0),'steel',{R:rotY(i*Math.PI),t:mv(rotY(i*Math.PI),[8.8+k*1.1,.02,0]),...no}]),[box(9,.05,.09,0),'steel',{R:rotY(i*Math.PI),t:mv(rotY(i*Math.PI),[8.8,.02,0]),...no}]]),[lathe([[.2,0],[1.1,.35],[1.7,1],[1.75,1.05],[1.05,.45],[0,.2]],24),'plastic',{t:[0,0,0],R:rotX(180*D),tint:'#eef1f4',...no}]],C.T(0,0,0),.22,{ph:'moon'});C.pt(-1.4).pt(2.6);C.crs(3,-2,2);
  C.gold(0,11.4,1);
  hop(21,.2,.12,5.6);mark(-.4);
  // drifting asteroids
  const drift=(d,dy,c,r,amp,T,ph)=>{C.path[C.path.length-1].j=c;C.x=C.at(d,0,dy);const g=rock(r,0,0,0,{kin:1});const b=C.shuttle([[g,'moon',{}]],C.T(0,-amp/2,0),mul(C.rgt(),amp),T,{phase:ph,rest:.05,ph:'moon'});C.pt(0,0,0,{dyn:()=>[b.p[0],b.p[1],b.p[2]]});C.pt(r*.6,0,0);C.cr(0,-2,.9);C.cr(0,0,.9);C.cr(0,2,.9)};
  drift(19,.8,.15,6,5,12,0);drift(19,1,.18,6,5,12,.5);hop(20,.6,.15,6);mark(-.5);C.gold(0,4.6,.9);
  // up the tall steps: three metres each
  for(let i=0;i<3;i++){C.path[C.path.length-1].j=.62;C.x=C.at(17.5,0,3.6);rock(5.2,0,0,0,{c:i%2?'#ffe9b0':undefined});C.pt(-1.2).pt(3.2);C.crs(3,-1.6,1.6);if(i===1)mark(-.3)}
  // the long slope and the great leap
  hop(18,.4,.1,6);mark(-1);C.sign('انزل بأقصى سرعة، وطِر!',1,-3.6,0,{yaw:.4,k:1.1});C.go(4.6,-.1);const sec=[...Array.from({length:9},(_,i)=>{const x=-3.4+i*.85;return[x,.5*(x/3.4)**2]}),[3.4,-.5],[-3.4,-.5]];
  C.ribbon([{l:6,pitch:-24},{l:26},{l:9,pitch:24},{l:6,pitch:15},{l:3}],{free:1,w:6.8,sec,smooth:true,mat:'moon',ph:{mu:1.7,sfx:'sand',bank:.6},h:.5,every:2,step:.5});for(let i=8;i<C.last.length;i+=12)C.crumbs.push(add(C.last[i].p,[0,.65,0]));C.path[C.path.length-1].j=.02;
  for(let i=1;i<9;i++)C.cr(i*4.2,0,.7+i*1.15-i*i*.17);
  // the crater at the end, full of cheese
  const cr8=C.at(38,0,-5.5);C.x=cr8;const bw=15;C.put(lathe([[0,-9],[6,-8.6],[11,-5.6],[bw+1.4,-1.4],[bw+1.6,1.3],[bw+.6,2.1],[bw-.6,1.5],[bw-2.4,.5],[bw-5.4,.05],[0,0]],56),'cheese',C.T(0,0,0),{tint:'#fff0c4',ph:'moon'});
  for(let i=0;i<9;i++){const a=i*.698+.35,q=11.4;if(Math.abs(Math.sin(a))<.38)continue;C.prop([[lathe([[0,0],[1.5,0],[1.62,.15],[1.62,1.1],[1.5,1.3],[0,1.3]].map(v=>v.map(k=>k*(1+R(i)*.5))),36),'cheese']],C.T(Math.cos(a)*q,Math.sin(a)*q,.4,{roll:R(i)*.2-.1}))}
  C.pt(-7).pt(-2).pt(3);C.crs(4,-6,3);C.finish(4);C.prop([[cyl(.09,7,10),'steel',{t:[0,3.5,0],...no}],[box(3.4,2.1,.06,.01),'cloth',{t:[1.75,5.8,0],tint:'#3c9a55',...no}],[prism([[0,-.55],[.45,.42],[-.45,.42]],.1),'glow',{R:rotX(90*D),t:[1.75,5.8,.08],tint:'#ffcf3f',...no}]],C.T(7.4,3.6,0));C.sign('طلع القمر جبن فعلاً!',8,-3.8,0,{yaw:.3,k:1.3});
  // ---- space
  for(let i=0;i<46;i++){const x=(R(i)-.5)*170,z=30-R(i+50)*430,y=-34+R(i+20)*70;if(Math.abs(x)<22)continue;const r=1.4+R(i+6)*4;const g=sphere(r,10,7);for(let k=0;k<g.p.length;k+=3){const q=1+.22*Math.sin(g.p[k]*1.7+i)+.18*Math.cos(g.p[k+1]*2.1+i*2);g.p[k]*=q;g.p[k+1]*=q*.85;g.p[k+2]*=q}C.far(g,'moon',{R:rotX(i),t:[x,y,z]},i%3?undefined:'#d8c08a')}
  C.fx.push({t:'orb',p:[-36,92,-330],r:27,look:'earth',halo:'#7fc4ff',ho:.5,hs:3.6});C.cam={d:1.3,p:.07};C.killD=15;
  return Object.assign(C.done(),{id:8,name:'القمر الجبنة',law:'الجاذبية 1.62',tip:'نفس قوة النطة ترفعك ست مرات أعلى، لأن جاذبية القمر سدس الأرض.',par:150,hatOn:'helmet',
    theme:{sky:['#04050f','#0d1230','#04050c'],fog:['#0a0d22',120,430],sun:[[-.5,.66,.42],'#fffaf0',4.4],hemi:['#5f78c8','#5b4a2c',.62],exp:.95,envi:.35,envk:1.2,stars:1.5,glow:.6,mood:'moon'}})}
