const K=require('../engine.js');const{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const R=Math.random,{choose,STY,ev}=require('../bot.js');
function game(a,b,mis,sa=0,sb=0,na=8,nb=8,hook){let s=K.init(R()*2**32,[a,b],mis);while(s.win===null){if(hook)hook(s);s=K.resolve(s,[choose(s,0,STY[sa],na),choose(s,1,STY[sb],nb)])}return s}
module.exports={game,choose,STY,ev};
if(!isMainThread&&workerData.job){if(workerData.P)workerData.P.forEach((x,i)=>Object.assign(K.P[i],x));if(workerData.M)Object.assign(K.M,workerData.M);if(workerData.C)Object.assign(K.C,workerData.C);
 const n=workerData.n,W=Array.from({length:12},()=>Array(12).fill(0)),N=Array.from({length:12},()=>Array(12).fill(0));const mi={},why={},lead=[0,0],side=[0,0,0];let T=0,G=0,pow=Array(12).fill(0);
 for(let g=0;g<n;g++)for(let i=0;i<12;i++)for(let j=i;j<12;j++){const f=R()<.5,A=f?j:i,B=f?i:j;const y=workerData.sty?R()*3|0:0,z=workerData.sty?R()*3|0:0;let ld=null;
  const s=game(A,B,null,y,z,8,8,q=>{if(q.turn===5){const d=K.cnt(q,0)-K.cnt(q,1);ld=d>0?0:d<0?1:null}});const r=[s.win===0?1:s.win===2?.5:0];r.push(1-r[0]);
  W[A][B]+=r[0];W[B][A]+=r[1];N[A][B]++;N[B][A]++;T+=s.turn;G++;side[s.win]++;why[s.why]=(why[s.why]||0)+1;if(ld!==null){lead[1]++;lead[0]+=r[ld]}
  for(let p=0;p<2;p++){const q=K.pool(s.start,p).findIndex(x=>x[0]===s.mis[p][0]&&(x[0]===2||x[1]===s.mis[p][1]));(mi[q]=mi[q]||[0,0])[0]+=r[p];mi[q][1]++}}
 parentPort.postMessage({W,N,mi,why,lead,side,T,G})}
async function par(o){const os=require('os').cpus().length;const rs=await Promise.all(Array.from({length:os},()=>new Promise((ok,no)=>{const w=new Worker(__filename,{workerData:{job:1,...o}});w.on('message',ok);w.on('error',no)})));
 const t=rs[0];for(const r of rs.slice(1)){for(let i=0;i<12;i++)for(let j=0;j<12;j++){t.W[i][j]+=r.W[i][j];t.N[i][j]+=r.N[i][j]}for(const k in r.mi){t.mi[k]=t.mi[k]||[0,0];t.mi[k][0]+=r.mi[k][0];t.mi[k][1]+=r.mi[k][1]}for(const k in r.why)t.why[k]=(t.why[k]||0)+r.why[k];t.lead[0]+=r.lead[0];t.lead[1]+=r.lead[1];for(let i=0;i<3;i++)t.side[i]+=r.side[i];t.T+=r.T;t.G+=r.G}
 t.rate=t.W.map((r,i)=>{let a=0,b=0;r.forEach((x,j)=>{if(j!==i){a+=x;b+=t.N[i][j]}});return a/b*100});return t}
module.exports.par=par;
function show(t){console.log('oyun',t.G,'tur',(t.T/t.G).toFixed(1),'neden',JSON.stringify(t.why),'taraf',t.side.map(x=>(x/t.G*100).toFixed(1)).join('/'),'5.tur onde olan',(t.lead[0]/t.lead[1]*100).toFixed(1));
 console.log(t.rate.map((x,i)=>K.SIGNS[i]+' '+x.toFixed(1)).join('  '));console.log('gorev',Object.entries(t.mi).map(([k,v])=>k+':'+(v[0]/v[1]*100).toFixed(1)).join(' '));}
module.exports.show=show;
if(isMainThread&&require.main===module){const n=+process.argv[2]||5;console.time('t');par({n,sty:+process.argv[3]||0}).then(t=>{show(t);console.timeEnd('t')})}
