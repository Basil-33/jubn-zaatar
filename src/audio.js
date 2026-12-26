// Every sound is made on the spot with Web Audio: no recordings, no downloads.
import{rng}from'./run.js';import{clamp}from'./phys.js';
const cents=c=>Math.pow(2,c/1200);
const SC={major:[0,200,400,700,900],hijaz:[0,100,400,500,700,800,1000],bayati:[0,150,300,500,700,800,1000],minor:[0,200,300,500,700,800,1000],lydian:[0,200,400,600,700,900,1100],mino5:[0,300,500,700,1000],rast:[0,200,350,500,700,900,1050]};
// mood: tempo, root (Hz), scale, lead voice, chord roots by bar (scale steps), drum pattern
const MOOD={
  title:{bpm:96,root:196,sc:'major',lead:'marimba',ch:[0,3,1,4],dr:'soft',seed:11,swing:.14},
  kitchen:{bpm:106,root:196,sc:'major',lead:'marimba',ch:[0,0,3,4,0,1,3,4],dr:'light',seed:21,swing:.16},
  majlis:{bpm:94,root:146.8,sc:'bayati',lead:'oud',ch:[0,0,3,0,4,3,1,0],dr:'maqsum',seed:33},
  ice:{bpm:84,root:220,sc:'lydian',lead:'bell',ch:[0,4,1,4],dr:'none',seed:42,pad:1},
  clock:{bpm:112,root:164.8,sc:'minor',lead:'staccato',ch:[0,0,5,6,0,3,4,4],dr:'tick',seed:55},
  night:{bpm:88,root:146.8,sc:'hijaz',lead:'oud',ch:[0,0,1,0,3,3,1,0],dr:'soft',seed:63,pad:1},
  souq:{bpm:118,root:146.8,sc:'hijaz',lead:'oud',ch:[0,1,0,0,3,1,0,0],dr:'malfuf',seed:74},
  fair:{bpm:138,root:196,sc:'major',lead:'organ',ch:[0,3,4,0,0,3,4,0],dr:'waltz',seed:88,beats:3},
  moon:{bpm:66,root:174.6,sc:'lydian',lead:'bell',ch:[0,1,4,1],dr:'none',seed:97,pad:1},
  day:{bpm:110,root:174.6,sc:'major',lead:'marimba',ch:[0,1,3,4],dr:'light',seed:101,swing:.12},
  dusk:{bpm:104,root:146.8,sc:'rast',lead:'oud',ch:[0,3,4,0],dr:'maqsum',seed:112},
  eve:{bpm:92,root:164.8,sc:'mino5',lead:'bell',ch:[0,2,3,0],dr:'soft',seed:123,pad:1},
  mint:{bpm:114,root:196,sc:'major',lead:'staccato',ch:[0,4,3,1],dr:'light',seed:134},
};
// D low hand drum, T sharp edge, t soft edge
const DR={maqsum:'D.T.T.t.D...T.t.',malfuf:'D..T..T.D..T..T.',light:'D...t...D.t.t...',soft:'D.......t...t...',tick:'t.t.T.t.t.t.T.tt',waltz:'D...t...t...',none:''};
const RH=[[0,3,6,8,11,14],[0,4,6,8,12,14],[0,2,4,8,10,12],[0,6,8,12],[0,3,6,10,12],[0,4,8,10,12,14]],RH3=[[0,4,8],[0,4,6,8],[0,2,4,8,10],[0,8]];
const ROLL={wood:[330,.9,.5],tile:[950,1.1,.34],stone:[620,.9,.4],metal:[1500,3.2,.3],soft:[190,.7,.55],ice:[2900,1.4,.2],snow:[760,.5,.45],sand:[1150,.5,.36],rubber:[230,.8,.5],honey:[150,1.2,.6],track:[520,1.4,.42]};
export class Sound{
  constructor(){this.sfx=true;this.mus=true;this.c=null;this.mood=null;this.last={}}
  // must be called from a touch
  wake(){try{if(!this.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
        const c=this.c=new C({latencyHint:'interactive'}),lim=c.createDynamicsCompressor();lim.threshold.value=-13;lim.knee.value=10;lim.ratio.value=7;lim.attack.value=.004;lim.release.value=.16;lim.connect(c.destination);this.lim=lim;
        this.S=this.gain(this.sfx?.9:0,lim);this.M=this.gain(0,lim);this.build();this.roll_();if(this.mood)this.music(this.mood,true)}
      if(this.c.state!=='running')this.c.resume().catch(()=>{})}catch(e){this.c=null}}
  gain(v,to){const g=this.c.createGain();g.gain.value=v;g.connect(to);return g}
  build(){const c=this.c,sr=c.sampleRate;
    const n=this.nb=c.createBuffer(1,sr*2,sr),d=n.getChannelData(0),R=rng(7);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
    // plucked string (Karplus-Strong), played back at other speeds for other notes
    const f0=this.kf=146.8,N=Math.round(sr/f0),k=this.kb=c.createBuffer(1,Math.floor(sr*1.7),sr),b=k.getChannelData(0),l=new Float32Array(N);for(let i=0;i<N;i++)l[i]=(R()*2-1)*(i<N*.5?1:.55);let p=0;for(let q=0;q<5;q++){let z=l[N-1];for(let i=0;i<N;i++){z=z*.55+l[i]*.45;l[i]=z}}
    for(let i=0;i<b.length;i++){const q=(p+1)%N,v=l[p];b[i]=v*Math.min(1,(b.length-i)/(sr*.2));l[p]=(l[p]*.5+l[q]*.5)*.9955;p=q}let mx=0;for(const v of b)mx=Math.max(mx,Math.abs(v));for(let i=0;i<b.length;i++)b[i]/=mx;
    // small room
    const L=Math.floor(sr*1.5),ir=c.createBuffer(2,L,sr);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);let y=0;for(let i=0;i<L;i++){const t=i/L;y=y*.55+(R()*2-1)*.45;q[i]=y*Math.pow(1-t,3.2)}}const cv=c.createConvolver();cv.buffer=ir;cv.connect(this.lim);this.rev=this.gain(.5,cv)}
  // --- little voices
  env(t,a,d,g,to){const e=this.c.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+d);e.connect(to||this.S);return e}
  tone(f,d,o={}){const c=this.c,t=o.t||c.currentTime,s=c.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.st||d));const e=this.env(t,o.a||.004,d,o.g||.2,o.out);s.connect(e);if(o.rev){const r=this.gain(o.rev,this.rev);e.connect(r)}s.start(t);s.stop(t+(o.a||.004)+d+.03);return s}
  noise(d,o={}){const c=this.c,t=o.t||c.currentTime,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||.8;const e=this.env(t,o.a||.003,d,o.g||.2,o.out);s.connect(f);f.connect(e);s.start(t,Math.random()*1.5);s.stop(t+(o.a||.003)+d+.03)}
  // rolling, wind and the charging hum run all the time and only change volume
  roll_(){const c=this.c,mk=(f,q,ty)=>{const s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const b=c.createBiquadFilter();b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=q;const g=this.gain(0,this.S);s.connect(b);b.connect(g);s.start();return{b,g}};this.r1=mk(330,.9);this.r2=mk(110,.6,'lowpass');this.wn=mk(700,.5)}
  roll(v,gnd,sfx,air,slip){if(!this.c)return;const t=this.c.currentTime,q=ROLL[sfx]||ROLL.wood,k=clamp(v/8,0,1.4),s=(p,x)=>p.setTargetAtTime(x,t,.05);s(this.r1.b.frequency,q[0]*(.6+k*.7));s(this.r1.b.Q,q[1]);s(this.r1.g.gain,gnd?q[2]*Math.pow(k,1.25)*.34+(slip>1.2?Math.min(.12,(slip-1)*.05):0):0);s(this.r2.g.gain,gnd?Math.pow(k,1.5)*.34:0);s(this.wn.g.gain,clamp((v-5.5)*.012,0,.09)+(air>.25?clamp(v*.008,0,.08):0));s(this.wn.b.frequency,500+v*70)}
  hush(){if(!this.c)return;const t=this.c.currentTime;for(const x of[this.r1,this.r2,this.wn])x.g.gain.setTargetAtTime(0,t,.04);this.uncharge()}
  charge(){if(!this.c||this.cg)return;const c=this.c,t=c.currentTime,o=c.createOscillator(),g=this.gain(0,this.S);o.type='triangle';o.frequency.setValueAtTime(190,t);o.frequency.linearRampToValueAtTime(520,t+.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.12);o.connect(g);o.start(t);o.stop(t+6);this.cg={o,g}}
  uncharge(){if(!this.cg)return;const t=this.c.currentTime;try{this.cg.g.gain.cancelScheduledValues(t);this.cg.g.gain.setTargetAtTime(0,t,.02);this.cg.o.stop(t+.15)}catch(e){}this.cg=null}
  // --- one-shot effects. x: strength 0..1
  play(k,x=.5,s){const c=this.c;if(!c||!this.sfx||c.state!=='running')return;const t=c.currentTime;if(this.last[k]&&t-this.last[k]<.045)return;this.last[k]=t;const T=(f,d,o)=>this.tone(f,d,o),N=(d,o)=>this.noise(d,o);
    if(k==='tap'){T(620,.05,{type:'triangle',g:.09,to:820})}
    else if(k==='back'){T(560,.06,{type:'triangle',g:.08,to:380})}
    else if(k==='jump'){T(230+x*90,.16,{type:'triangle',g:.17,to:520+x*300});N(.12,{f:900,to:2400,g:.08})}
    else if(k==='land'){const f={wood:150,tile:210,stone:120,metal:240,soft:85,snow:90,sand:95,ice:260,rubber:110,track:140}[s]||140;T(f*1.5,.13,{g:.12+x*.26,to:f*.62});N(.07,{f:({metal:2600,tile:2200,ice:3200,soft:380,snow:700,sand:900})[s]||1100,g:.05+x*.16});if(s==='metal')T(930,.3,{g:.03+x*.04,rev:.3})}
    else if(k==='bump'){T(120,.14,{g:.16+x*.22,to:62});N(.05,{f:800,g:.07+x*.12})}
    else if(k==='boing'){const o=T(150,.42,{type:'sine',g:.26,to:430,st:.12});const l=c.createOscillator(),g=c.createGain();l.frequency.value=17;g.gain.value=36;l.connect(g);g.connect(o.frequency);l.start(t);l.stop(t+.45)}
    else if(k==='crash'){T(300,.3,{type:'sawtooth',g:.09,to:70});N(.22,{f:1500,to:300,g:.2});for(let i=0;i<4;i++)T(1250+(i%2)*330,.09,{t:t+.35+i*.12,g:.05,type:'triangle'})}
    else if(k==='crumb'){const l=[0,200,400,700,900,1200,1400,1600,1900,2100,2400],f=523.25*cents(l[Math.min(l.length-1,x|0)]);T(f,.11,{type:'triangle',g:.13});T(f*2,.16,{g:.06,t:t+.035,rev:.25})}
    else if(k==='gold'){[0,400,700,1200,1600].forEach((n,i)=>T(659.3*cents(n),.36,{type:'triangle',g:.12,t:t+i*.065,rev:.5}))}
    else if(k==='cp'){[0,700,1200].forEach((n,i)=>T(440*cents(n),.34,{type:'triangle',g:.13,t:t+i*.09,rev:.45}))}
    else if(k==='fall'){T(720,.62,{g:.13,to:130});N(.5,{f:1600,to:300,g:.05})}
    else if(k==='spawn'){T(300,.18,{type:'triangle',g:.1,to:640});}
    else if(k==='slow'){T(240,.24,{type:'triangle',g:.1,to:120})}
    else if(k==='heart'){T(330,.2,{type:'triangle',g:.13,to:220});T(247,.3,{type:'triangle',g:.12,t:t+.15,to:150})}
    else if(k==='win'){const m=[0,400,700,1200,900,1200,1600];m.forEach((n,i)=>{const q=t+i*.13+(i>3?.05:0);T(392*cents(n),i===6?.9:.26,{type:'triangle',g:.15,t:q,rev:.5});T(196*cents(n),i===6?.9:.26,{type:'sine',g:.12,t:q})});this.drum('D',t,.5,this.S);this.drum('T',t+.26,.4,this.S);this.drum('D',t+.52,.5,this.S);this.drum('T',t+.83,.5,this.S)}
    else if(k==='star'){T(784*cents(x*300),.5,{type:'triangle',g:.15,rev:.6});T(1568*cents(x*300),.35,{g:.07,t:t+.04,rev:.5});N(.06,{f:5200,g:.05})}
    else if(k==='buy'){[0,500,900,1200].forEach((n,i)=>T(523*cents(n),.2,{type:'triangle',g:.12,t:t+i*.06,rev:.4}))}
    else if(k==='no'){T(210,.12,{type:'triangle',g:.12});T(170,.18,{type:'triangle',g:.12,t:t+.1})}
    else if(k==='go'){T(392,.12,{type:'triangle',g:.13});T(587,.26,{type:'triangle',g:.14,t:t+.1,rev:.4})}
    else if(k==='tick')T(980,.04,{type:'triangle',g:.07})}
  // --- music
  drum(k,t,g,out){if(k==='D'){this.tone(150,.2,{t,g:g*.5,to:64,out});this.noise(.02,{t,f:500,g:g*.12,out})}else if(k==='T'){this.noise(.055,{t,f:2500,q:1.4,g:g*.3,out});this.tone(540,.05,{t,g:g*.12,type:'triangle',out})}else{this.noise(.035,{t,f:3600,q:1.2,g:g*.14,out})}}
  voice(k,f,t,g,d){const o=this.M;
    if(k==='oud'){const s=this.c.createBufferSource();s.buffer=this.kb;s.playbackRate.value=f/this.kf;const e=this.c.createGain();e.gain.setValueAtTime(g*1.1,t);e.gain.setTargetAtTime(0,t+Math.min(d,.9),.12);const lf=this.c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=Math.min(3600,900+f*4);s.connect(lf);lf.connect(e);e.connect(o);const r=this.gain(.22,this.rev);e.connect(r);r.gain.value=.16*this.mv();s.start(t);s.stop(t+1.6)}
    else if(k==='marimba'){this.tone(f,.42,{t,g:g*.72,out:o});this.tone(f*3.93,.09,{t,g:g*.2,out:o})}
    else if(k==='bell'){const r=.5*this.mv();this.tone(f*2,1.5,{t,g:g*.4,out:o,rev:r});this.tone(f*5.52,.6,{t,g:g*.1,out:o});this.tone(f*8.1,.2,{t,g:g*.05,out:o})}
    else if(k==='organ'){for(const[h,q]of[[1,.4],[2,.24],[3,.1],[4,.08]])this.tone(f*h,Math.min(.34,d*.9),{t,a:.012,g:g*q,out:o})}
    else{this.tone(f,.12,{t,g:g*.5,type:'square',out:this.lpf()});this.tone(f*2,.08,{t,g:g*.2,type:'triangle',out:o})}}
  mv(){return this.mus?1:0}
  lpf(){if(!this.lp){const f=this.lp=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(this.M)}return this.lp}
  compose(m){const R=rng(m.seed),n=SC[m.sc].length,st=m.beats===3?12:16,pat=m.beats===3?RH3:RH,half=m.beats===3?4:8;
    const motif=()=>{const r=pat[Math.floor(R()*pat.length)];let d=[0,2,4][Math.floor(R()*3)];return r.map((s,i)=>{if(i)d+=[-2,-1,-1,1,1,2][Math.floor(R()*6)];if(d<-1)d=1;if(d>5)d=3;if(s%half===0)d=Math.round(d/2)*2;return{s,d}})};
    const A=motif(),B=motif(),D=motif(),E=motif().slice(0,4),form=[A,B,A,D,A,B,A,E,D,D,B,E,A,B,null,E];
    return{st,bars:form.map((q,b)=>{if(!q)return null;const c=m.ch[b%m.ch.length],r=c>n/2?c-n:c;return q.map((e,i)=>{let d=r+e.d;if(q===E&&i===q.length-1)d=b===15?0:Math.abs(d)<Math.abs(d-n)?0:n;if(d<-2)d+=n;if(d>n+3)d-=n;return{s:e.s,d}})})}}
  music(k,force){if(k===this.mood&&!force)return;this.mood=k;if(!this.c)return;const m=this.mm=MOOD[k];if(!m)return this.stop();this.song=this.compose(m);this.step=0;this.nt=this.c.currentTime+.12;if(!this.tm)this.tm=setInterval(()=>this.tick(),70);this.level(.0,.01);this.level(1,.6)}
  level(v,tc=.3){if(!this.c)return;this.lv=v;this.M.gain.setTargetAtTime(this.mus?v*.5:0,this.c.currentTime,tc)}
  stop(){this.level(0,.2);this.mm=null}
  tick(){const c=this.c,m=this.mm;if(!c||!m||c.state!=='running'||!this.mus)return;if(this.nt<c.currentTime-.2)this.nt=c.currentTime+.05;const S=this.song,sp=60/m.bpm/4,sc=SC[m.sc],n=sc.length,hz=d=>m.root*cents(sc[((d%n)+n)%n]+1200*Math.floor(d/n));
    while(this.nt<c.currentTime+.24){const i=this.step,b=Math.floor(i/S.st),s=i%S.st,sw=(s%2&&m.swing)?m.swing*sp:0,t=this.nt+sw,ro=m.ch[b%m.ch.length],bar=S.bars[b%S.bars.length];
      const p=DR[m.dr];if(p&&(b>=2||m.dr==='tick'||m.dr==='waltz')){const x=p[s%p.length];if(x!=='.')this.drum(x,t,.62,this.M)}
      if(s===0||(s===S.st/2&&m.beats!==3)||(s===S.st-2&&b%4===3)){const f=hz(ro)/2;this.tone(f<70?f*2:f,m.beats===3?.5:.4,{t,g:s?.2:.3,type:'triangle',out:this.M})}
      if(m.beats===3&&(s===4||s===8))for(const q of[0,2,4])this.tone(hz(ro+q),.12,{t,g:.05,type:'triangle',out:this.M});
      if(m.pad&&s===0&&b%2===0)for(const q of[0,2,4])this.tone(hz(ro+q),S.st*sp*2.1,{t,a:1.1,g:.055,type:'triangle',out:this.lpf()});
      if(bar)for(const e of bar)if(e.s===s)this.voice(m.lead,hz(e.d),t,(s%8===0?.36:.27),sp*3);
      this.step++;this.nt+=sp}}
  setSfx(v){this.sfx=v;if(this.c)this.S.gain.setTargetAtTime(v?.9:0,this.c.currentTime,.03);if(!v)this.hush()}
  setMus(v){this.mus=v;this.level(this.lv??1,.1)}
  sleep(){if(this.c&&this.c.state==='running')this.c.suspend().catch(()=>{})}
}
