// İki telefonu bağlayan küçük MQTT istemcisi. Aynı mesaj üç ücretsiz aracıya birden gider;
// biri kapalıysa oyun diğerlerinden sürer. Mesajlar oda koduyla şifrelenir.
(function(){
const Q=new URLSearchParams(location.search);
const URLS=/^(localhost|127\.)/.test(location.hostname)&&Q.get('ws')?Q.get('ws').split(','):
 ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const te=new TextEncoder,td=new TextDecoder;
const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
function pkt(h,body){const l=[];let n=body.length;do{let d=n%128;n=n/128|0;l.push(n?d|128:d)}while(n);const u=new Uint8Array(1+l.length+body.length);u[0]=h;u.set(l,1);u.set(body,1+l.length);return u}
class Net{
 constructor(code,role,cb){this.code=code;this.role=role;this.cb=cb;this.socks=[];this.dead=false;this.msg=null}
 async start(){
  const h=await crypto.subtle.digest('SHA-256',te.encode('kader-masasi/oda/'+this.code));
  this.topic='kdrms/'+[...new Uint8Array(h)].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('')+'/';
  const k=await crypto.subtle.digest('SHA-256',te.encode('kader-masasi/anahtar/'+this.code));
  this.key=await crypto.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);
  if(this.dead)return;URLS.forEach((u,i)=>this.open(u,i,0));
  this.wake=()=>{if(!document.hidden)this.socks.forEach((s,i)=>{if(!s||s.ws.readyState>1)this.open(URLS[i],i,0)})};
  document.addEventListener('visibilitychange',this.wake);addEventListener('online',this.wake)}
 open(url,i,fail){
  if(this.dead)return;const old=this.socks[i];if(old){clearTimeout(old.tm);clearInterval(old.ping);old.off=true;try{old.ws.close()}catch{}}
  let ws;try{ws=new WebSocket(url,'mqtt')}catch{return}
  ws.binaryType='arraybuffer';const s=this.socks[i]={ws,up:false,off:false};let buf=new Uint8Array(0);
  const guard=setTimeout(()=>{if(!s.up)ws.close()},9000);
  ws.onopen=()=>{const id='kdr'+Math.random().toString(36).slice(2,14);ws.send(pkt(0x10,[...str('MQTT'),4,2,0,40,...str(id)]))};
  ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   for(;;){if(buf.length<2)return;let n=0,m=1,p=1,d;do{if(p>=buf.length)return;d=buf[p++];n+=(d&127)*m;m*=128}while(d&128);if(buf.length<p+n)return;
    const t=buf[0]>>4,q=buf[0]>>1&3,body=buf.slice(p,p+n);buf=buf.slice(p+n);
    if(t===2){if(body[1]){ws.close();return}s.up=true;fail=0;clearTimeout(guard);
     ws.send(pkt(0x82,[0,1,...str(this.topic+(1-this.role)),0]));s.ping=setInterval(()=>ws.readyState===1&&ws.send(pkt(0xC0,[])),20000);
     if(this.enc)this.push(s);this.cb.link(this.up())}
    else if(t===3){const l=body[0]<<8|body[1];this.read(body.slice(2+l+(q?2:0)))}}};
  ws.onclose=()=>{clearTimeout(guard);clearInterval(s.ping);s.up=false;if(this.dead||s.off)return;this.cb.link(this.up());
   s.tm=setTimeout(()=>this.open(url,i,fail+1),Math.min(15000,800*2**fail))}}
 up(){return this.socks.filter(s=>s&&s.up).length}
 async read(b){if(b.length<29)return;try{const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},this.key,b.slice(12));this.cb.msg(JSON.parse(td.decode(p)))}catch{}}
 push(s){if(s.ws.readyState===1)s.ws.send(pkt(0x31,[...str(this.topic+this.role),...this.enc]))}
 async send(o){if(!this.key||this.dead)return;const n=this.n=(this.n||0)+1,iv=crypto.getRandomValues(new Uint8Array(12));
  const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,te.encode(JSON.stringify(o))));if(n!==this.n)return;
  this.enc=new Uint8Array(12+c.length);this.enc.set(iv);this.enc.set(c,12);this.socks.forEach(s=>s&&s.up&&this.push(s))}
 stop(clear){if(clear)this.socks.forEach(s=>{if(s&&s.up)try{s.ws.send(pkt(0x31,str(this.topic+this.role)))}catch{}});
  this.dead=true;document.removeEventListener('visibilitychange',this.wake);removeEventListener('online',this.wake);
  this.socks.forEach(s=>{if(!s)return;clearTimeout(s.tm);clearInterval(s.ping);setTimeout(()=>s.ws.close(),60)})}
}
globalThis.KMNet=Net;
})();
