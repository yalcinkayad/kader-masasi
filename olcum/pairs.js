// belirli eşleşmeleri, belirli denge payıyla ölçer
const K=require('../engine.js'),{game}=require('./sim.js');const W=require('worker_threads');
if(!W.isMainThread){const{jobs,n}=W.workerData;W.parentPort.postMessage(jobs.map(([i,j,lv])=>{for(const k in K.BAL)delete K.BAL[k];if(lv>0)K.BAL[i+'-'+j]=lv;if(lv<0)K.BAL[j+'-'+i]=-lv;let w=0;for(let g=0;g<n;g++){const f=g&1,s=game(f?j:i,f?i:j,null,Math.random()*3|0,Math.random()*3|0);w+=s.win===2?.5:s.win===(f?1:0)?1:0}return w}))}
module.exports=async(jobs,n)=>{const T=4,per=Math.ceil(n/T);const r=await Promise.all(Array.from({length:T},()=>new Promise((ok,no)=>{const w=new W.Worker(__filename,{workerData:{jobs,n:per}});w.on('message',ok);w.on('error',no)})));return jobs.map((x,k)=>r.reduce((a,b)=>a+b[k],0)/(per*T)*100)};
