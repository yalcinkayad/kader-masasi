// Çizimler: burç simgeleri, kart simgeleri, gökyüzü arka planı ve sesler.
(function(){
const c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`,p=d=>`<path d="${d}"/>`;
const SG=[p('M12 21V9C12 4.5 9.5 3 7.2 3a3 3 0 0 0-1.7 5.5M12 9c0-4.5 2.5-6 4.8-6a3 3 0 0 1 1.7 5.5'),
c(12,15.2,5.6)+p('M5 3c.8 4.6 3.6 6.6 7 6.6S18.200 7.600 19 3'),
p('M5 3.500c4 2.500 10 2.500 14 0M5 20.500c4-2.500 10-2.500 14 0M9 5.200v13.600M15 5.200v13.600'),
c(7,10,2.700)+c(17,14,2.700)+p('M4.300 9.500C5.500 4.500 14 3.500 20.500 7M19.700 14.500c-1.200 5-9.700 6-16.200 2.500'),
c(7,14.500,2.900)+p('M9.300 12.700C7.500 8.500 8 3.500 12.500 3.500s5.200 4.500 3.500 8.700c-1.500 3.800-2 8.100.8 8.300 1.500.1 2.500-.8 2.800-2'),
p('M3.500 4.500c1.800.3 2.300 1.600 2.300 3.300v10M5.800 8c0-4.200 4.700-4.200 4.700 0v9.800M10.500 8c0-4.200 4.700-4.200 4.700 0v8.500c0 2.300 1.700 4 4.300 4.300M15.200 11c2.800-3 6 .2 4 3.500-1.400 2.300-4 4.300-6.200 5.500'),
p('M3.500 20h17M3.500 16h6c-4.300-3.300-2.700-10.500 2.500-10.500S18.800 12.700 14.500 16h6'),
p('M3 4.500c1.800.3 2.300 1.600 2.300 3.300v10M5.300 8c0-4.200 4.700-4.200 4.700 0v9.800M10 8c0-4.200 4.700-4.200 4.700 0v8.700c0 2.100 1.300 3.300 3.300 3.300h3M18.700 17.300 21.300 20l-2.600 2.700'),
p('M4.500 19.500 19.500 4.500M11 4.500h8.500V13M6.500 11l6.500 6.500'),
p('M3.500 4.500c2.700.3 3.500 2.500 3.500 6V16M7 10.500c0-7 6.300-7 6.300-.5v6.300c0 2.700-1.500 4.500-4 4.700M13.300 15.200a3.300 3.300 0 1 1 3.300 3.300c-2 0-3.300-1.400-3.300-3.300'),
p('M3 10l3.600-3.500L10 10l3.600-3.500L17 10l3.600-3.500M3 17.500 6.600 14l3.400 3.500 3.600-3.500 3.400 3.500 3.600-3.500'),
p('M5.500 3c4.500 5.500 4.500 12.500 0 18M18.500 3c-4.500 5.500-4.500 12.500 0 18M4 12h16')];
const CI={Y:p('M6 21V4h12l-2.700 4L18 12H6'),S:p('M20 4 9.500 14.500M20 4h-5.500M20 4v5.500M6 12.500l5.500 5.500M8.500 15.500 4 20'),K:p('M12 3l7.500 2.800V12c0 5-3.500 7.500-7.500 9-4-1.500-7.500-4-7.500-9V5.800z'),
T:p('M3 12.500a9 7 0 0 1 18 0M3 12.500a9 7 0 0 0 18 0M3 12.500h2M19 12.500h2M6.500 7.800l1.800 3.200 1.900-4.500L12 10.500l1.800-4 1.900 4.500 1.800-3.200M6.500 17.200l1.800-3 1.900 4.300 1.800-4 1.800 4 1.900-4.300 1.800 3'),
D:p('M4 9a8.500 8.500 0 0 1 15-2l1.500 2M20.500 4v5h-5M20 15a8.500 8.500 0 0 1-15 2l-1.500-2M3.500 20v-5h5')};
const EI=[c(12,12,3)+p('M12 3v2M12 19v2M3 12h2M19 12h2'),c(12,12,8)+c(9.500,10,1.300)+c(14.500,14.500,1.800),c(10,14,6)+p('M14.500 9.500 20 4M15 4h5v5'),c(12,9,5.500)+p('M12 14.500V22M8.500 18.500h7'),c(12,11,4.500)+p('M12 15.500V22M9 19h6M7.500 3c.5 2.300 2.300 3.500 4.500 3.500S16 5.300 16.500 3'),c(12,12,6)+p('M2.500 16.500C6 18.500 19 11 21.500 7.500'),p('M15.500 4.200A8.500 8.500 0 1 0 15.500 19.800 9.500 9.500 0 0 1 15.500 4.200z')+c(17,12,3.500)];
const svg=(d,x='')=>`<svg class="g" viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
globalThis.ART={SG,CI,EI,svg,sign:i=>svg(SG[i]),card:k=>svg(CI[k]),bolt:'<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2.500 5.500 13.500h5.500l-1 8 8-11.500h-5.500z"/></svg>'};

// Gökyüzü: düşük çözünürlüklü bulutsu + yıldızlar
const cv=document.getElementById('sky'),gl=cv.getContext('webgl',{antialias:false,powerPreference:'low-power'});
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 r;uniform float t,h;
float H(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*N(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/r.y;vec2 q=u*2.2+vec2(t*.012,-t*.008);float w=F(q+F(q*1.3+t*.02)*1.6);
vec3 c=mix(vec3(.016,.06,.08),vec3(.03,.2,.23),smoothstep(.35,.85,w));
c+=vec3(.5,.24,.08)*pow(smoothstep(.5,1.,F(q*1.1-3.7)),2.)*.8;c+=vec3(.55,.35,.12)*h*.18*(1.-length(u-vec2(r.x/r.y*.5,.55)));
for(int k=0;k<2;k++){float s=k==0?26.:48.;vec2 g=u*s+float(k)*9.+t*.01,i=floor(g),f=fract(g)-.5;float z=H(i);if(z>.86){vec2 o=(vec2(H(i+3.),H(i+8.))-.5)*.6;float d=length(f-o);c+=vec3(1.,.93,.8)*smoothstep(.09,.0,d)*(.45+.55*sin(t*(.6+z*2.)+z*90.))*(k==0?1.:.6);}}
c*=1.-.35*length(gl_FragCoord.xy/r-.5);gl_FragColor=vec4(c,1.);}`));
gl.linkProgram(pr);
if(gl.getProgramParameter(pr,gl.LINK_STATUS)){gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),R=U('r'),T=U('t'),Hh=U('h');let last=0,heat=0;ART.flash=()=>{heat=1};
const still=matchMedia('(prefers-reduced-motion:reduce)');
const size=()=>{const k=.6;cv.width=innerWidth*k;cv.height=innerHeight*k;gl.viewport(0,0,cv.width,cv.height);last=0;if(still.matches)draw(5e3)};
const draw=n=>{gl.uniform2f(R,cv.width,cv.height);gl.uniform1f(T,n/1000+40);gl.uniform1f(Hh,heat);gl.drawArrays(gl.TRIANGLES,0,3)};
const loop=n=>{requestAnimationFrame(loop);if(document.hidden||still.matches||n-last<45)return;last=n;heat*=.94;draw(n)};
addEventListener('resize',size);size();requestAnimationFrame(loop)}}
ART.flash=ART.flash||(()=>{});

// Sesler
let ac;const on=()=>localStorage.kmSes!=='0';
function tone(f,d=.18,t='sine',v=.12,at=0,to){if(!on())return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+at;o.type=t;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}catch{}}
const vib=x=>{try{if(on())navigator.vibrate&&navigator.vibrate(x)}catch{}};
ART.snd={tap:()=>tone(620,.07,'triangle',.07),lock:()=>{tone(330,.2,'triangle');tone(495,.3,'triangle',.1,.08);vib(20)},flip:()=>{tone(240,.12,'triangle',.08,0,500);tone(260,.12,'triangle',.08,.16,560)},
settle:()=>{tone(523,.25);tone(784,.35,'sine',.09,.09)},taken:()=>{tone(180,.3,'sawtooth',.07,0,70);tone(420,.25,'triangle',.1,.12);vib([30,30,50])},bad:()=>{tone(300,.3,'square',.05,0,110);vib(60)},power:()=>{[392,523,659,880].forEach((f,i)=>tone(f,.4,'sine',.08,i*.07))},win:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.6,'triangle',.1,i*.12));vib([40,60,40,60,120])},lose:()=>[392,330,262].forEach((f,i)=>tone(f,.5,'sine',.1,i*.18)),peer:()=>tone(880,.15,'sine',.05),on,toggle(){localStorage.kmSes=on()?'0':'1'}};
})();
