// Bilgisayar oyuncu: hem alıştırma rakibi hem denge ölçümü için kullanılır.
(function(G,K){
const R=Math.random;
const STY=[{h:1,m:1,e:.13,a:0},{h:1.2,m:.6,e:.08,a:.25},{h:.9,m:1.4,e:.18,a:-.15}];
function ev(s,p,mi,w){if(s.win!==null)return s.win===2?0:s.win===p?12:-12;const o=1-p,a=K.cnt(s,p),b=K.cnt(s,o);
 let v=w.h*(a-b)+(a>=5?(a-4)*.5:0)-(b>=5?(b-4)*.6:0)+w.e*(Math.min(8,s.en[p])-Math.min(8,s.en[o]))+.12*(s.hand[p].length+(s.xk?s.xk[p]:0)-s.hand[o].length-(s.xk?s.xk[o]:0));
 if(mi){const[x,y]=K.prog(s,p,mi);v+=w.m*3*Math.pow(x/y,3)}
 v+=.35*(s.trap[p].length-s.trap[o].length);for(let i=0;i<12;i++)v+=.3*((s.guard[p][i]>s.turn)-(s.guard[o][i]>s.turn));
 return v}
function singles(s,p){const a=[];for(const c of new Set(s.hand[p]))if(K.cost(s,p,c)<=s.en[p])for(const t of K.targets(s,p,c))a.push({c,t});
 if(K.ready(s,p)&&K.cost(s,p,'P')<=s.en[p])for(const t of K.targets(s,p,'P')){const u=K.targets2(s,p,t);if(u.length)for(const x of u)a.push({c:'P',t,u:x});else if(K.P[s.sign[p]].t!=='swap')a.push({c:'P',t})}return a}
function sm(list,n,T){const mx=Math.max(...list.map(x=>x.v));let z=0;for(const x of list)z+=x.w=Math.exp((x.v-mx)/T);const out=[];for(let i=0;i<n;i++){let r=R()*z,j=0;while(j<list.length-1&&(r-=list[j].w)>0)j++;out.push(list[j].m)}return out}
const put=(p,a,b)=>p?[b,a]:[a,b];
function expand(s,p,scored,k){const top=scored.slice().sort((a,b)=>b.v-a.v).slice(0,k),r=[];for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){const m=[...top[i].m,...top[j].m];if(K.legal(s,p,m)){r.push(m);if(m.some(x=>x.c==='P')&&K.W(s,p)<1)for(let k=j+1;k<top.length;k++){const q=[...m,...top[k].m];if(K.legal(s,p,q))r.push(q)}}}return r}
function choose(s,p,w,N=8){const o=1-p;
 // rakibin olası hamleleri: görevini bilmeden tahmin
 let os=[{m:[],v:ev(s,o,null,STY[0])},...singles(s,o).map(m=>({m:[m],v:ev(K.resolve(s,put(o,[m],[]),0,1),o,null,STY[0])}))];
 for(const x of os)if(x.m[0]&&'KT'.includes(x.m[0].c))x.v+=.6;
 if(K.slots(s)>1||K.P[s.sign[o]].f)os=os.concat(expand(s,o,os.slice(1),6).map(m=>({m,v:ev(K.resolve(s,put(o,m,[]),0,1),o,null,STY[0])})));
 const rep=sm(os,N,.6);
 const sc=m=>{let v=0;for(const r of rep)v+=ev(K.resolve(s,put(p,m,r),0,1),p,s.mis[p],w);return{m,v:v/N+(m.some(x=>x.c==='S')?w.a:0)}};
 let l=[sc([]),...singles(s,p).map(m=>sc([m]))];if(K.slots(s)>1||K.P[s.sign[p]].f)l=l.concat(expand(s,p,l.slice(1),9).map(sc));
 const m=sm(l,1,.12)[0].slice();
 // işe yaramayan kartı değiştir
 const h=s.hand[p].slice();for(const x of m)if(x.c!=='P')h.splice(h.indexOf(x.c),1);
 const c={};h.forEach(x=>c[x]=(c[x]||0)+1);const d=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(c[d]>=2)m.push({c:'D',x:d});
 return m}
Object.assign(G,{choose,STY,ev});
})(typeof module!=='undefined'?module.exports:(globalThis.KMBot={}),typeof module!=='undefined'?require('./engine.js'):globalThis.KM);
