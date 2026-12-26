// Every texture is painted here at start-up, so the game needs no image files.
import*as T from'three';
import{rng}from'./run.js';
const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
export const hex=(h,a=1)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(k>0?x+(255-x)*k:x*(1+k))));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
// tiling value noise painted as soft blobs
function speck(g,S,R,n,r0,r1,cols,a){for(let i=0;i<n;i++){const x=R()*S,y=R()*S,r=r0+R()*(r1-r0);g.fillStyle=cols[R()*cols.length|0];g.globalAlpha=a*(.4+R()*.6);for(const dx of[-S,0,S])for(const dy of[-S,0,S]){if(x+dx<-r||x+dx>S+r||y+dy<-r||y+dy>S+r)continue;g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}g.globalAlpha=1}
function grain(g,S,R,n,dark,light,a){for(let i=0;i<n;i++){const y=R()*S,w=.5+R()*1.6,amp=R()*5,f=1+(R()*2|0),p=R()*6.28;g.strokeStyle=R()<.6?dark:light;g.globalAlpha=a*(.25+R()*.75);g.lineWidth=w;g.beginPath();for(let x=0;x<=S;x+=16){const yy=y+Math.sin(x/S*6.283*f+p)*amp;x?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke()}g.globalAlpha=1}
function blur(g,c,px){const[d,q]=mk(c.width,c.height);q.filter=`blur(${px}px)`;q.drawImage(c,0,0);g.drawImage(d,0,0)}
function normalMap(c,k,S=c.width){const[d,g]=mk(S);g.drawImage(c,0,0,S,S);const a=g.getImageData(0,0,S,S),s=a.data,H=new Float32Array(S*S);for(let i=0;i<S*S;i++)H[i]=(s[i*4]*.3+s[i*4+1]*.59+s[i*4+2]*.11)/255;
  const o=g.createImageData(S,S),D=o.data,at=(x,y)=>H[((y+S)%S)*S+(x+S)%S];for(let y=0;y<S;y++)for(let x=0;x<S;x++){let dx=(at(x-1,y)-at(x+1,y))*k,dy=(at(x,y+1)-at(x,y-1))*k,l=1/Math.hypot(dx,dy,1),i=(y*S+x)*4;D[i]=(dx*l*.5+.5)*255;D[i+1]=(-dy*l*.5+.5)*255;D[i+2]=(l*.5+.5)*255;D[i+3]=255}g.putImageData(o,0,0);return d}
const P={
  wood(g,S,R){const cs=['#c4925c','#b98550','#cb9b66','#bd8a55'],n=4,h=S/n;for(let i=0;i<n;i++){g.fillStyle=cs[i];g.fillRect(0,i*h,S,h)}grain(g,S,R,420,'#7d4d24','#e6bf8d',.34);speck(g,S,R,7,3,9,['#6d3f1c'],.4);for(let i=0;i<n;i++){g.fillStyle='rgba(60,32,12,.6)';g.fillRect(0,i*h-1.5,S,3);g.fillStyle='rgba(255,230,190,.22)';g.fillRect(0,i*h+2,S,2);const x=(i*.37%1)*S;g.fillStyle='rgba(60,32,12,.5)';g.fillRect(x,i*h,2.5,h)}},
  woodL(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);grain(g,S,R,300,'#b58e63','#ffffff',.3);speck(g,S,R,3,2,6,['#a57d54'],.3)},
  woodD(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);grain(g,S,R,220,'#8b8b8b','#ffffff',.2)},
  crate(g,S,R){const n=4,h=S/n,cs=['#f4e6cf','#e9d8bb','#f8ecd8','#e4d1b0'];for(let i=0;i<n;i++){g.fillStyle=cs[i];g.fillRect(0,i*h,S,h)}grain(g,S,R,260,'#8a6238','#fff',.32);for(let i=0;i<n;i++){g.fillStyle='rgba(40,20,5,.75)';g.fillRect(0,i*h-3,S,6);for(const x of[24,S-24]){g.fillStyle='rgba(50,40,40,.7)';g.beginPath();g.arc(x,i*h+h/2,4,0,7);g.fill()}}},
  marble(g,S,R){g.fillStyle='#f3f0ea';g.fillRect(0,0,S,S);speck(g,S,R,60,30,90,['#e6e2da','#fbf9f5','#ded9d0'],.22);blur(g,g.canvas,8);for(let k=0;k<9;k++){let x=R()*S,y=R()*S,a=.6+R()*.5;g.strokeStyle=k%3?'#a89c8c':'#c99b5c';g.lineWidth=.8+R()*3;g.globalAlpha=.3+R()*.35;g.beginPath();g.moveTo(x,y);for(let i=0;i<30;i++){a+=(R()-.5)*.5;x+=Math.cos(a)*14;y+=Math.sin(a)*14;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1},
  tile(g,S,R){const n=4,h=S/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=246+R()*9|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*h,j*h,h,h);const q=g.createLinearGradient(i*h,j*h,i*h+h,j*h+h);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(0,0,0,.07)');g.fillStyle=q;g.fillRect(i*h,j*h,h,h)}g.fillStyle='#b9bdb8';for(let i=0;i<=n;i++){g.fillRect(i*h-3,0,6,S);g.fillRect(0,i*h-3,S,6)}},
  checker(g,S,R){const h=S/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#f1e8d6':'#5f8d84';g.fillRect(i*h,j*h,h,h)}speck(g,S,R,90,2,16,['#fff','#000'],.03);g.fillStyle='rgba(70,60,50,.4)';for(let i=0;i<=2;i++){g.fillRect(i*h-1.5,0,3,S);g.fillRect(0,i*h-1.5,S,3)}},
  brushed(g,S,R){g.fillStyle='#eee';g.fillRect(0,0,S,S);for(let i=0;i<900;i++){g.fillStyle=R()<.5?'#fff':'#c9c9c9';g.globalAlpha=.16;g.fillRect(R()*S,R()*S,40+R()*160,1)}g.globalAlpha=1},
  paper(g,S,R){g.fillStyle='#fbf3df';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=4){g.fillStyle=R()<.5?'#e9dcc0':'#f6ecd4';g.fillRect(0,y,S,1.6)}},
  cloth(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=4)for(let x=0;x<S;x+=4){const v=215+R()*40|0;g.fillStyle=`rgb(${v},${v},${v})`;(x+y)%8?g.fillRect(x,y,4,2.6):g.fillRect(x,y,2.6,4)}},
  sadu(g,S,R){ // woven Bedouin bands
    const c={r:'#a3161f',k:'#1c1416',w:'#f3e9d6',o:'#d8842a'},b=S/16;g.fillStyle=c.r;g.fillRect(0,0,S,S);const band=(y,h,f)=>{g.save();g.translate(0,y*b);f(h*b);g.restore()};
    const tri=(h,a,z,n)=>{const w=S/n;for(let i=0;i<n;i++){g.fillStyle=a;g.beginPath();g.moveTo(i*w,h);g.lineTo(i*w+w/2,0);g.lineTo(i*w+w,h);g.fill();g.fillStyle=z;g.beginPath();g.moveTo(i*w+w*.27,h);g.lineTo(i*w+w/2,h*.46);g.lineTo(i*w+w*.73,h);g.fill()}};
    const dia=(h,n)=>{const w=S/n;g.fillStyle=c.k;g.fillRect(0,0,S,h);for(let i=0;i<n;i++)for(const[k,q]of[[.98,c.w],[.74,c.r],[.5,c.w],[.26,c.k]]){g.fillStyle=q;g.beginPath();const x=i*w+w/2,y=h/2;g.moveTo(x-w/2*k,y);g.lineTo(x,y-h/2*k);g.lineTo(x+w/2*k,y);g.lineTo(x,y+h/2*k);g.fill()}};
    const teeth=(h,a,z,n)=>{g.fillStyle=a;g.fillRect(0,0,S,h);g.fillStyle=z;const w=S/n;for(let i=0;i<n;i+=2)g.fillRect(i*w,0,w,h)};
    band(0,1,h=>teeth(h,c.k,c.w,32));band(1,.5,h=>{g.fillStyle=c.o;g.fillRect(0,0,S,h)});band(1.5,2,h=>tri(h,c.k,c.w,8));band(3.5,.5,h=>{g.fillStyle=c.w;g.fillRect(0,0,S,h)});band(4.5,3.4,h=>dia(h,4));band(8.4,.5,h=>{g.fillStyle=c.w;g.fillRect(0,0,S,h)});band(8.9,2,h=>{g.save();g.translate(0,h);g.scale(1,-1);tri(h,c.k,c.w,8);g.restore()});band(10.9,.5,h=>{g.fillStyle=c.o;g.fillRect(0,0,S,h)});band(11.4,1,h=>teeth(h,c.w,c.k,32));band(13.2,1.6,h=>teeth(h,c.r,c.k,16));
    g.globalAlpha=.16;for(let y=0;y<S;y+=3){g.fillStyle=y%6?'#000':'#fff';g.fillRect(0,y,S,1.3)}for(let x=0;x<S;x+=4){g.fillStyle='#000';g.fillRect(x,0,1,S)}g.globalAlpha=1},
  sadu2(g,S,R){P.sadu(g,S,R);g.globalCompositeOperation='hue';g.fillStyle='#1f6f73';g.fillRect(0,0,S,S);g.globalCompositeOperation='source-over'},
  ice(g,S,R){g.fillStyle='#a5dcf2';g.fillRect(0,0,S,S);speck(g,S,R,46,30,90,['#74c4e6','#cdeffb','#5fb6dd'],.3);blur(g,g.canvas,10);g.strokeStyle='#fff';for(let k=0;k<26;k++){let x=R()*S,y=R()*S,a=R()*6.28;g.lineWidth=.6+R()*1.8;g.globalAlpha=.35+R()*.5;g.beginPath();g.moveTo(x,y);for(let i=0;i<7;i++){a+=(R()-.5)*.9;x+=Math.cos(a)*22;y+=Math.sin(a)*22;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1;speck(g,S,R,80,1,3,['#fff'],.8)},
  snow(g,S,R){g.fillStyle='#f6fbff';g.fillRect(0,0,S,S);speck(g,S,R,260,6,26,['#fff','#e3eef7','#eaf3fa'],.3);speck(g,S,R,300,.6,1.6,['#fff','#cfe3f2'],.9)},
  plaster(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);speck(g,S,R,300,4,34,['#fff','#e4e0d8','#d9d4ca'],.16);speck(g,S,R,300,.6,2,['#bdb6a8','#fff'],.35)},
  coral(g,S,R){g.fillStyle='#efe4cf';g.fillRect(0,0,S,S);const n=6,h=S/n;for(let j=0;j<n;j++){let x=-R()*60;while(x<S){const w=50+R()*70;g.fillStyle=['#f4ead6','#e6d9bf','#ede0c8','#dfd0b3'][R()*4|0];g.fillRect(x+2,j*h+2,w-4,h-4);x+=w}}speck(g,S,R,420,1,5,['#c9b896','#fff8ea','#b9a680'],.4)},
  roshan(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);grain(g,S,R,140,'#777','#fff',.25);const n=8,h=S/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle='rgba(10,8,14,.82)';g.save();g.translate(i*h+h/2,j*h+h/2);g.rotate(.785);g.fillRect(-h*.24,-h*.24,h*.48,h*.48);g.restore();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(i*h,j*h,h*.09,0,7);g.fill()}},
  spice(g,S,R){g.fillStyle='#f3f3f3';g.fillRect(0,0,S,S);speck(g,S,R,2600,1,3.4,['#fff','#b9b9b9','#d6d6d6','#8d8d8d'],.55)},
  cheese(g,S,R){g.fillStyle='#ffd257';g.fillRect(0,0,S,S);speck(g,S,R,60,30,80,['#ffdc74','#f8c443'],.25);for(let i=0;i<16;i++){const x=R()*S,y=R()*S,r=10+R()*30;for(const dx of[-S,0,S])for(const dy of[-S,0,S]){const q=g.createRadialGradient(x+dx,y+dy-r*.25,r*.2,x+dx,y+dy,r);q.addColorStop(0,'#c98a1c');q.addColorStop(.8,'#e3a62c');q.addColorStop(1,'#ffe08a');g.fillStyle=q;g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}},
  moon(g,S,R){g.fillStyle='#f0dfae';g.fillRect(0,0,S,S);speck(g,S,R,120,20,70,['#f8ebc4','#dcc78c','#e8d6a0'],.3);for(let i=0;i<22;i++){const x=R()*S,y=R()*S,r=6+R()*R()*46;for(const dx of[-S,0,S])for(const dy of[-S,0,S]){const q=g.createRadialGradient(x+dx,y+dy-r*.2,r*.1,x+dx,y+dy,r);q.addColorStop(0,'#b8a063');q.addColorStop(.75,'#cdb679');q.addColorStop(.9,'#fff3cf');q.addColorStop(1,'rgba(255,243,207,0)');g.fillStyle=q;g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}speck(g,S,R,500,.6,2,['#fff6da','#a8935c'],.5)},
  track(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);for(let i=0;i<4;i++){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,i*S/4,S,S/8)}g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<4;i++)g.fillRect(0,i*S/4,S,2)},
  stripe(g,S){g.fillStyle='#fff';g.fillRect(0,0,S,S);g.fillStyle='#e23b4e';const w=S/4;for(let i=-4;i<8;i+=2){g.beginPath();g.moveTo(i*w,0);g.lineTo(i*w+w,0);g.lineTo(i*w+w+S,S);g.lineTo(i*w+S,S);g.fill()}},
  ruler(g,S,R){g.fillStyle='#f6cf5a';g.fillRect(0,0,S,S);grain(g,S,R,90,'#c98f22','#ffe9a6',.25);g.fillStyle='#4a3310';for(let i=0;i<32;i++){const l=i%8==0?S*.26:i%4==0?S*.18:S*.1;g.fillRect(0,i*S/32,l,i%8==0?4:2.4);g.fillRect(S-l,i*S/32,l,i%8==0?4:2.4)}},
  leaf(g,S,R){g.fillStyle='#fff';g.fillRect(0,0,S,S);speck(g,S,R,200,4,20,['#e2e2e2','#fff'],.3)},
  honey(g,S,R){g.fillStyle='#ffb52e';g.fillRect(0,0,S,S);speck(g,S,R,50,20,80,['#ffd061','#f39a12'],.3);blur(g,g.canvas,6)},
  dial(g,S){g.fillStyle='#fbf4e2';g.fillRect(0,0,S,S)},
};
// look: [painter, metres per repeat, roughness, metalness, bump strength, extra]
const LOOKS={
  wood:['wood',4,.62,0,1.6],woodL:['woodL',4,.6,0,1],woodD:['woodD',4,.5,0,.7],crate:['crate',2.2,.75,0,2],ruler:['ruler',1.6,.5,0,.6],marble:['marble',7,.22,0,0],tile:['tile',5,.2,0,1.6],checker:['checker',9,.3,0,.5],
  steel:['brushed',2,.3,.92,0],brass:['brushed',2,.26,.95,0,{color:'#f0b64a'}],copper:['brushed',2,.3,.95,0,{color:'#e08a5b'}],china:[null,1,.14,0,0],plastic:[null,1,.34,0,0],matte:[null,1,.75,0,0],paper:['paper',2,.85,0,.6],
  cloth:['cloth',1.4,.92,0,1.2],velvet:['cloth',1.2,.88,0,1],sadu:['sadu',4.4,.92,0,1.2],sadu2:['sadu2',4.4,.92,0,1.2],rubber:[null,1,.8,0,0],ice:['ice',5,.09,.02,.5,{ice:1}],snow:['snow',5,.8,0,1.4],glass:[null,1,.06,0,0,{glass:1}],
  plaster:['plaster',6,.9,0,.7],coral:['coral',5,.92,0,2],roshan:['roshan',2.4,.7,0,1.4],spice:['spice',1.6,.95,0,2],glow:[null,1,.5,0,0,{glow:1}],honey:['honey',3,.12,0,0,{honey:1}],leaf:['leaf',2,.7,0,.4,{two:1}],rope:['cloth',.6,.9,0,1.5],
  cheese:['cheese',2.6,.5,0,2.2],moon:['moon',7,.95,0,3],track:['track',4,.4,0,.3],stripe:['stripe',2,.45,0,0],dial:['dial',4,.5,0,0],
};
const cache={};
export function texOf(name,S=512){if(cache[name])return cache[name];const[c,g]=mk(S);P[name](g,S,rng(name.length*977+name.charCodeAt(0)*13));return cache[name]=c}
const T2=(c,srgb,rep,an)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.repeat.set(1/rep,1/rep);t.anisotropy=an;return t};
export function makeMats(an=4,low=false){const M={},nm={};
  return key=>{if(M[key])return M[key];const[p,rep,ro,me,bump,x={}]=LOOKS[key]||LOOKS.matte;const o={roughness:ro,metalness:me,vertexColors:true};
    if(p){const c=texOf(p);o.map=T2(c,true,rep,an);if(bump&&!low){nm[p]=nm[p]||normalMap(c,bump*1.6,256);o.normalMap=T2(nm[p],false,rep,an);o.normalScale=new T.Vector2(.8,.8)}}
    if(x.color)o.color=x.color;if(x.two)o.side=T.DoubleSide;let m;
    if(x.glow)m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
    else{if(x.glass)Object.assign(o,{transparent:true,opacity:.36,depthWrite:false});if(x.ice)Object.assign(o,{envMapIntensity:1.5,emissive:'#2b93c4',emissiveIntensity:.14});if(x.honey)Object.assign(o,{emissive:'#c46a00',emissiveIntensity:.35,envMapIntensity:1.6});m=new T.MeshStandardMaterial(o)}
    m.name=key;return M[key]=m}}
export{mk,shade,normalMap,speck,grain,P as painters,T2};
