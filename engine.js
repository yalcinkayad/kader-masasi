// Kader Masası kural motoru: aynı tohum + aynı hamleler = iki telefonda aynı sonuç.
(function(G){
const SIGNS=['Koç','Boğa','İkizler','Yengeç','Aslan','Başak','Terazi','Akrep','Yay','Oğlak','Kova','Balık'];
// Burç güçleri: c enerji, d bekleme, a ilk kullanılabildiği tur, f kart hakkı harcamaz, x ek kart hakkı,
// w harcadığı kart hakkı, e ek enerji, k ek kart, s çalınan enerji, g koruma süresi, t hedef türü
const P=[
 {c:5,d:4,a:3,f:1,t:'atk'},{c:0,d:3,e:2,g:1,f:1,x:1,t:'none'},{c:6,d:4,w:2,a:5,t:'emp2'},{c:3,d:4,f:1,a:3,t:'home'},
 {c:4,d:4,f:1,a:4,t:'atk'},{c:4,d:4,k:1,t:'emp'},{c:2,d:4,a:3,t:'swap'},{c:0,d:2,f:1,x:1,s:4,e:2,k:1,t:'own'},
 {c:5,d:5,a:4,t:'far'},{c:4,d:4,a:4,t:'emp'},{c:4,d:5,t:'any'},{c:4,d:3,t:'fog'}];
// Denge payı: ölçümde geride kalan eşleşmede burca verilen ek enerji [ilk tur, sonraki turlar] ve ek kart (2: iki turda bir)
const BAL={"1-0":6,"0-2":3,"0-7":3,"0-11":1,"1-2":3,"1-4":3,"5-1":2,"8-1":2,"1-11":2,"3-2":3,"4-2":3,"2-5":5,"2-7":3,"8-2":1,"2-9":5,"2-10":4,"11-2":2,"5-3":6,"6-3":5,"8-3":3,"3-11":2,"7-4":6,"8-4":2,"4-9":2,"5-6":1,"5-7":2,"5-8":5,"5-9":1,"10-5":1,"6-7":4,"6-8":1,"6-10":3,"8-7":5,"11-7":3,"9-8":3,"10-8":3,"9-10":2,"10-11":2};
const C={lv:[[0,0,0],[1,1,0],[2,2,0],[0,0,1],[1,1,1],[2,2,1],[1,1,2]],income:1,maxE:10,start:3,win:7,last:12,hand:5,bag:'YYYSSSKKKTTT',trapSteal:2,first:2,cu:2,wide:0,oneS:0};
const COST={Y:2,S:3,K:1,T:2};
const EV=['sakin','dolunay','mars','venus','merkur','jupiter','tutulma'];
function rnd(s){s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function shuf(s,a){for(let i=a.length-1;i>0;i--){const j=rnd(s)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const cnt=(s,p)=>{let n=0;for(let i=0;i<12;i++)if(s.own[i]===p)n++;return n};
function run(s,p){let b=0,c=0;for(let i=0;i<24;i++){if(s.own[i%12]===p){c++;if(c>b)b=c}else c=0}return b>12?12:b}
// Görevler: [tür, grup]; tür 0 element üçlüsü, 1 nitelik dörtlüsü, 2 yan yana
const M={total:[0,5,0],cap:3,chain:5};
function houses(m){const a=[];if(m[0]===0)for(let i=m[1];i<12;i+=4)a.push(i);else if(m[0]===1)for(let i=m[1];i<12;i+=3)a.push(i);return a}
function prog(s,p,m){ // [olan, gereken]
 if(m[0]===2)return[Math.min(run(s,p),M.chain),M.chain];
 let n=0,st=m[0]===0?4:3,k=m[0]===0?3:4;for(let i=m[1];i<12;i+=st)if(s.own[i]===p)n++;
 if(M.cap&&m[0]===1){n=Math.min(n,M.cap);k=M.cap}const tot=M.total[m[0]];if(tot){const ex=tot-k;n+=Math.min(ex,Math.max(0,cnt(s,p)-n));return[n,tot]}
 return[n,k]}
const done=(s,p)=>{const[a,b]=prog(s,p,s.mis[p]);return a>=b};
function draw(s,p,n){while(n-->0){if(!s.bag[p].length)s.bag[p]=shuf(s,C.bag.split(''));s.hand[p].push(s.bag[p].pop())}}
function nextEv(s){if(!s.evb.length)s.evb=shuf(s,[0,1,2,3,4,5,6]);return s.evb.pop()}
function pool(r,p){ // oyuncunun başlangıcına göre görev havuzu
 const a=r+6*p;return[[0,a%4],[0,(a+1)%4],[0,(a+2)%4],[0,(a+3)%4],[1,a%3],[1,(a+1)%3],[1,(a+2)%3]]}
function init(seed,signs,mis){
 const s={r:seed|0,sign:signs.slice(),own:Array(12).fill(-1),en:[C.start,C.start],hand:[[],[]],bag:[[],[]],trap:[[],[]],
  guard:[Array(12).fill(0),Array(12).fill(0)],cd:signs.map(z=>P[z].a||C.first),hist:[Array(12).fill(0),Array(12).fill(0)],turn:1,ev:0,next:0,evb:[],mis:null,win:null,inc:[0,0],bal:[BAL[signs[0]+'-'+signs[1]]|0,BAL[signs[1]+'-'+signs[0]]|0]};
 const r=rnd(s)*12|0;s.start=r;s.own[r]=s.own[(r+1)%12]=0;s.own[(r+6)%12]=s.own[(r+7)%12]=1;
 const pick=G.pickMis||defMis;s.mis=mis||pick(s,r);
 for(let p=0;p<2;p++){s.bag[p]=shuf(s,C.bag.split(''));for(const c of 'YYSKT'){s.hand[p].push(c);s.bag[p].splice(s.bag[p].indexOf(c),1)}}
 for(let i=0;i<12;i++)if(s.own[i]>=0)s.hist[s.own[i]][i]=1;s.next=nextEv(s);income(s);return s}
function defMis(s,r){return[0,1].map(p=>{const q=pool(r,p);return q[rnd(s)*q.length|0]})}
function income(s){const n=[cnt(s,0),cnt(s,1)];for(let p=0;p<2;p++){
 const b0=s.bal[p],g=(b0?C.lv[b0][s.turn===1?0:1]:0)+C.income+(n[p]>>1)+(run(s,p)>=3?1:0)+(n[p]<n[1-p]?C.cu:0)+(s.ev===1?2:0);const b=s.en[p];s.en[p]=Math.min(C.maxE,b+g);s.inc[p]=s.en[p]-b}}
const cost=(s,p,c)=>c==='P'?P[s.sign[p]].c:Math.max(1,COST[c]-(c==='S'&&s.ev===2||c==='Y'&&s.ev===5?1:0));
const slots=s=>s.ev===4?1:2;
const W=(s,p)=>{const q=P[s.sign[p]];return q.f?-(q.x||0):q.w&&slots(s)>1?q.w:1};
const nb=(s,h,p)=>s.own[(h+1)%12]===p||s.own[(h+11)%12]===p;
function targets(s,p,c){const o=1-p,a=[];let t=c==='P'?P[s.sign[p]].t:{Y:'emp',S:'atk',K:'own',T:'own'}[c];
 if(c==='S'&&s.ev===3)return a;
 if(t==='none')return[-1];
 for(let h=0;h<12;h++){const w=s.own[h];
  if((t==='emp'||t==='emp2')&&w===-1&&nb(s,h,p)||t==='any'&&w===-1||t==='atk'&&w===o&&nb(s,h,p)||t==='far'&&w===o||t==='own'&&w===p&&!(c==='T'&&s.trap[p].includes(h))||t==='swap'&&w===o||t==='fog'||t==='home'&&(w===p||s.hist[p][h]))a.push(h)}
 return a}
// ikinci hedef: İkizler ikinci boş ev, Terazi verilecek kendi evi
function targets2(s,p,h){const t=P[s.sign[p]].t,a=[];
 if(t==='emp2'){for(let i=0;i<12;i++)if(i!==h&&s.own[i]===-1&&(nb(s,i,p)||(i+1)%12===h||(i+11)%12===h))a.push(i)}
 if(t==='swap')for(let i=0;i<12;i++)if(s.own[i]===p)a.push(i);
 return a}
const ready=(s,p)=>s.turn>=s.cd[p];
function legal(s,p,mv){let e=s.en[p],n=0;const hd=s.hand[p].slice();const used={};
 for(const m of mv){if(m.c==='D'){const i=hd.indexOf(m.x);if(i<0||used.D)return false;used.D=1;hd.splice(i,1);continue}
  n+=m.c==='P'?W(s,p):1;e-=cost(s,p,m.c);if(m.c==='P'){if(used.P||!ready(s,p))return false;used.P=1}else{const i=hd.indexOf(m.c);if(i<0)return false;hd.splice(i,1)}
  if(!targets(s,p,m.c).includes(m.t))return false;
  if(m.c==='P'){const t=P[s.sign[p]].t;if(t==='swap'||t==='emp2'){const q=targets2(s,p,m.t);if(!(m.u===undefined&&!q.length)&&!q.includes(m.u))return false}}
  const k=C.oneS&&m.c==='S'?'S':m.c+m.t;if(used[k])return false;used[k]=1}
 return n<=slots(s)&&e>=0}
function clone(s){return{...s,own:s.own.slice(),en:s.en.slice(),hand:[s.hand[0].slice(),s.hand[1].slice()],bag:[s.bag[0].slice(),s.bag[1].slice()],hist:[s.hist[0].slice(),s.hist[1].slice()],trap:[s.trap[0].slice(),s.trap[1].slice()],guard:[s.guard[0].slice(),s.guard[1].slice()],cd:s.cd.slice(),evb:s.evb.slice(),inc:s.inc.slice()}}
// Turu çözer. L verilirse ekranda anlatılacak olayları içine yazar.
function resolve(s0,mv,L,quick){const s=clone(s0),o0=s0.own,sh=[new Set,new Set],fog=[new Set,new Set],atk=[],set=[],sw=[],say=(...a)=>L&&L.push(a);
 const plus=[0,0],xk=[0,0],steal=[0,0];
 for(let p=0;p<2;p++)for(const m of mv[p]){
  if(m.c==='D'){s.hand[p].splice(s.hand[p].indexOf(m.x),1);xk[p]+=0;continue}
  s.en[p]-=cost(s0,p,m.c);
  if(m.c!=='P'){s.hand[p].splice(s.hand[p].indexOf(m.c),1);
   if(m.c==='K'){sh[p].add(m.t);if(C.wide){sh[p].add((m.t+1)%12);sh[p].add((m.t+11)%12)}}else if(m.c==='T'){s.trap[p]=[...s.trap[p],m.t];say('trapset',p)}
   else if(m.c==='S')atk.push({p,h:m.t});else set.push({p,h:m.t});continue}
  const z=s.sign[p],q=P[z];s.cd[p]=s.turn+q.d;plus[p]+=q.e||0;xk[p]+=q.k||0;say('power',p,z,m.t,m.u);
  if(z===0)atk.push({p,h:m.t,pierce:2});
  else if(z===1)for(let i=0;i<12;i++){if(o0[i]===p){sh[p].add(i);if(q.g)s.guard[p][i]=Math.max(s.guard[p][i],s.turn+q.g)}}
  else if(z===2){set.push({p,h:m.t});if(m.u!==undefined)set.push({p,h:m.u})}
  else if(z===3){if(o0[m.t]===p)s.guard[p][m.t]=s.turn+(q.g||2);else if(o0[m.t]===1-p)atk.push({p,h:m.t,pierce:1});else set.push({p,h:m.t,firm:1})}
  else if(z===4)atk.push({p,h:m.t,pierce:1,empty:1});
  else if(z===6)sw.push({p,a:m.t,b:m.u});
  else if(z===7){if(!s.trap[p].includes(m.t))s.trap[p]=[...s.trap[p],m.t];steal[p]=q.s||2}
  else if(z===8)atk.push({p,h:m.t});
  else if(z===9){set.push({p,h:m.t,firm:1});}
  else if(z===10||z===5)set.push({p,h:m.t});
  else if(z===11)for(const i of[m.t,(m.t+1)%12,(m.t+11)%12])fog[p].add(i)}
 const d=[Math.min(steal[0],s.en[1]),Math.min(steal[1],s.en[0])];
 s.en[0]+=d[0]-d[1];s.en[1]+=d[1]-d[0];for(let p=0;p<2;p++)if(steal[p])say('steal',p,d[p]);
 const ecl=s0.ev===6,taken={};
 for(const a of atk){const{p,h}=a,o=1-p;
  if(fog[o].has(h)){say('fogged',p,h);continue}
  if(a.pierce!==1){
   if(!ecl&&s.trap[o].includes(h)){s.trap[o]=s.trap[o].filter(x=>x!==h);const v=Math.min(C.trapSteal,s.en[p]);s.en[p]-=v;s.en[o]+=v;say('trap',p,h,v);continue}
   if(a.pierce)0;else if(!ecl&&sh[o].has(h)||s.guard[o][h]>=s.turn){say('blocked',p,h);continue}}
  if(taken[h]!==undefined){if(!a.empty){taken[h]=p;s.own[h]=p}continue}
  taken[h]=p;s.own[h]=a.empty?-1:p;say(a.empty?'emptied':'taken',p,h)}
 for(const w of sw){const{p,a,b}=w;if(b===undefined||s.own[a]!==1-p||s.own[b]!==p){say('noswap',p,a);continue}
  if(!ecl&&s.trap[1-p].includes(a)||fog[1-p].has(a)){say('blocked',p,a);continue}
  s.own[a]=p;s.own[b]=1-p;say('swap',p,a,b)}
 for(const a of set){const{p,h}=a,o=1-p;if(fog[o].has(h)){say('fogged',p,h);continue}
  const r=set.find(x=>x.p===o&&x.h===h);
  if(r&&!fog[p].has(h)&&(!a.firm||r.firm)){if(p===0||r.firm&&!a.firm)say(r.firm&&!a.firm?'outdone':'clash',p,h);continue}
  s.own[h]=p;say('settle',p,h);if(a.firm&&s.sign[p]===9)s.guard[p][h]=s.turn+(P[9].g||1)}
 for(let i=0;i<12;i++)if(s.own[i]>=0)s.hist[s.own[i]][i]=1;
 for(let p=0;p<2;p++){s.trap[p]=s.trap[p].filter(h=>s.own[h]===p);for(let i=0;i<12;i++)if(s.own[i]!==p)s.guard[p][i]=0;s.en[p]=Math.min(C.maxE,s.en[p]+plus[p])}
 // kazanan
 const n=[cnt(s,0),cnt(s,1)],w=[n[0]>=C.win||done(s,0),n[1]>=C.win||done(s,1)];
 const best=()=>n[0]!==n[1]?+(n[1]>n[0]):s.en[0]!==s.en[1]?+(s.en[1]>s.en[0]):2;
 if(w[0]||w[1]){s.win=w[0]&&w[1]?best():w[0]?0:1;const q=s.win===2?0:s.win;s.why=s.win===2?'both':(n[q]>=C.win?'houses':'mission');return s}
 if(s.turn>=C.last){s.win=best();s.why='time';return s}
 s.xk=xk;if(quick)return s;
 s.turn++;s.ev=s.next;s.next=nextEv(s);income(s);
 for(let p=0;p<2;p++){const lim=C.hand+(n[p]<n[1-p]?1:0)+(s.bal[p]?(C.lv[s.bal[p]][2]===2?s.turn%2:C.lv[s.bal[p]][2]):0);draw(s,p,Math.min(8-s.hand[p].length,Math.max(0,lim-s.hand[p].length)+xk[p]))}
 return s}
Object.assign(G,{BAL,SIGNS,P,C,M,COST,EV,init,resolve,targets,targets2,legal,W,cost,slots,ready,cnt,run,prog,houses,pool,rnd,clone,done,nb});
})(typeof module!=='undefined'?module.exports:(globalThis.KM={}));
