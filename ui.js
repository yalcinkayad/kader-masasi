(function(){
const K=globalThis.KM,A=globalThis.ART,B=globalThis.KMBot,app=document.getElementById('app'),info=document.getElementById('info'),toastEl=document.getElementById('toast');
const COL=['var(--p0)','var(--p1)'],VER=3,N=K.SIGNS;
const CN={Y:'Yerleş',S:'Saldır',K:'Kalkan',T:'Tuzak'};
const CD={Y:'Evine komşu boş bir evi alırsın. Rakip de aynı eve gelirse ev boş kalır.',S:'Evine komşu bir rakip evini alırsın. Kalkan ya da tuzak varsa saldırı durur.',K:'Seçtiğin evin bu tur alınamaz.',T:'Seçtiğin evine gizli tuzak kurarsın. Biri saldırana kadar kalır, saldıranı durdurur ve 2 enerjisini sana verir.'};
const EN=['Sakin gök','Dolunay','Mars','Venüs','Merkür geri','Jüpiter','Tutulma'];
const ED=['Özel bir etki yok.','İkiniz de 2 ek enerji alırsınız.','Saldır kartı 1 enerji ucuzlar.','Saldır kartı oynanamaz. Burç güçleri çalışır.','Bu tur en fazla 1 kart oynanır.','Yerleş kartı 1 enerji ucuzlar.','Kalkan kartı, tuzaklar ve Boğa’nın bu turki kalkanı çalışmaz.'];
const PW=[['Koçbaşı','Komşu bir rakip evini al. Kalkan durduramaz, tuzak durdurur.'],['Kök Sal','Bütün evlerin bu tur ve sonraki tur korunur. Tur sonunda 2 enerji alırsın, bu tur 1 kart fazla oynarsın.'],
['Çift Adım','Aynı turda iki boş eve birden yerleş. İki kart hakkını da kullanır.'],['Yuvaya Dönüş','Daha önce senin olan bir evi geri al, hiçbir koruma durduramaz. Ya da kendi evlerinden birini bu tur ve sonraki 2 tur koru.'],
['Kükreme','Komşu bir rakip evini boşalt. Kalkan ve tuzak durduramaz.'],['Bereket','Komşu boş bir eve yerleş ve 1 kart fazla çek.'],
['Denge','Bir evini rakibin herhangi bir eviyle değiştir. Korunan ya da tuzaklı ev değişmez.'],['İğne','Bir evine gizli tuzak kur, rakibin en çok 4 enerjisini çal, 2 enerji ve 1 kart kazan. Bu tur 1 kart fazla oynarsın.'],
['Uzak Ok','Ne kadar uzakta olursa olsun bir rakip evine saldır. Kalkan ve tuzak durdurur.'],['Zirve','Komşu boş bir eve yerleş. Rakip de gelirse ev senin olur ve sonraki tur korunur.'],
['Kaçak Yol','Komşun olmasa bile herhangi bir boş eve yerleş.'],['Sis','Bir evi ve iki yanındakini sisle kapla. Rakibin o üç evdeki hamleleri boşa gider.']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
let G=null,S=null,net=null,beat=null,U={},busy=false,skip=null,run=0;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
let tt;function toast(m,ms){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),ms||2600+m.length*14)}
function page(cls,h){app.className=cls;app.innerHTML=h;scrollTo(0,0)}
const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
const nm=p=>G.names[p]||('Oyuncu '+(p+1));
const mean=z=>{const q=K.P[z];return`${q.c?q.c+' enerji':'Bedava'} · ${q.a?q.a:2}. turdan itibaren · sonra ${q.d} turda bir${q.f?' · kart hakkından yemez':''}`};
const balText=()=>[0,1].filter(p=>S.bal[p]).map(p=>{const[a,b,c]=K.C.lv[S.bal[p]],t=[];if(b)t.push(`her tur ${b} enerji`);if(c)t.push(c===2?'iki turda bir 1 kart':'1 kart');return`${N[S.sign[p]]} – ${N[S.sign[1-p]]} eşleşmesinde ${nm(p)} ${t.join(' ve ')} fazla alır, böylece şansınız eşitlenir.`}).join('');
function misText(m){const h=K.houses(m).map(i=>N[i]);return m[0]===0?`${h.slice(0,-1).join(', ')} ve ${h[2]} evlerinin üçünü de al`:`${h.join(', ')} evlerinden 3’ünü al, toplam 5 evin olsun`}

function misShort(m){const h=K.houses(m).map(i=>N[i]).join(', ');return m[0]===0?h:`${h} (3’ü yeter, toplam 5 ev)`}

/* ---------- çark ---------- */
const pt=(r,a)=>{a=a*Math.PI/180;return[(r*Math.cos(a)).toFixed(2),(r*Math.sin(a)).toFixed(2)]};
const ang=(i,rot)=>-90+(i-rot)*30;
function wheel(rot,mid=''){let s='',d='';
 for(let i=0;i<12;i++){const a=ang(i,rot),l=a-15,r=a+15,[x1,y1]=pt(178,l),[x2,y2]=pt(178,r),[x3,y3]=pt(92,r),[x4,y4]=pt(92,l),low=Math.sin(a*Math.PI/180)>.01;
  const R=low?168:158,[tx,ty]=pt(R,low?r:l),[ux,uy]=pt(R,low?l:r);d+=`<path id="ar${i}" d="M${tx} ${ty}A${R} ${R} 0 0 ${low?0:1} ${ux} ${uy}"/>`;
  const at=(R,da=0)=>`translate(${pt(R,a+da)})`;
  s+=`<g class="sec" data-h="${i}"><path class="f" d="M${x1} ${y1}A178 178 0 0 1 ${x2} ${y2}L${x3} ${y3}A92 92 0 0 0 ${x4} ${y4}Z"/>
  <text><textPath href="#ar${i}" startOffset="50%" text-anchor="middle">${N[i]}</textPath></text>
  <g transform="${at(131)}"><g class="gl g" transform="translate(-15 -15) scale(1.25)" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${A.SG[i]}</g></g>
  <g class="mk m" transform="${at(103,-10)}"><path d="M0-7.500 2-2 7.500 0 2 2 0 7.500-2 2-7.500 0-2-2Z"/></g>
  <g class="mk t" transform="${at(103,9.500)}"><circle r="9" fill="#0a1b20"/><g transform="translate(-6.500 -6.500) scale(.54)" fill="none" stroke="#ffdd8e" stroke-width="2.200">${A.CI.T}</g></g>
  <g class="mk k" transform="${at(103,0)}"><circle r="9" fill="#fff"/><g transform="translate(-6.500 -6.500) scale(.54)" fill="none" stroke="#0a1b20" stroke-width="2.400">${A.CI.K}</g></g>
  <path class="pick" d="M${pt(174,l+1.2)}A174 174 0 0 1 ${pt(174,r-1.2)}L${pt(96,r-2)}A96 96 0 0 0 ${pt(96,l+2)}Z"/>
  <g class="mk pn" transform="${at(101)}"></g></g>`}
 let ticks='';for(let i=0;i<72;i++){const a=i*5,b=i%6===0;ticks+=`<path d="M${pt(b?183:186,a)}L${pt(191,a)}"/>`}
 return`<svg viewBox="-198 -198 396 396" role="group" aria-label="Gökyüzü çemberi"><defs>${d}
 <radialGradient id="gp0" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="180"><stop offset=".5" stop-color="#e9543a"/><stop offset="1" stop-color="#ff8a62"/></radialGradient>
 <radialGradient id="gp1" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="180"><stop offset=".5" stop-color="#3cc2b1"/><stop offset="1" stop-color="#83ecd9"/></radialGradient>
 <radialGradient id="core" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="90"><stop offset="0" stop-color="#17434d"/><stop offset="1" stop-color="#071a21"/></radialGradient>
 <linearGradient id="br" x2="1" y2="1"><stop stop-color="#ffe9b4"/><stop offset=".5" stop-color="#a87a2e"/><stop offset="1" stop-color="#f3d083"/></linearGradient></defs>
 <circle r="192" fill="#06151bcc" stroke="url(#br)" stroke-width="2.500"/><g class="ring" stroke="#e3b862" stroke-width="1.200" opacity=".75">${ticks}</g>${s}
 <circle r="88" fill="url(#core)" stroke="url(#br)" stroke-width="3"/><g class="ring" style="animation-duration:60s" fill="none" stroke="#e3b862" opacity=".4"><circle r="77" stroke-dasharray="1 7"/><circle cx="77" r="3" fill="#e3b862"/><circle cx="-54.500" cy="-54.500" r="2" fill="#e3b862"/></g>
 <g id="mid">${mid}</g><g id="fx"></g></svg>`}
const orb=()=>{const o=wheel(0,`<g transform="translate(-39 -39) scale(3.250)" fill="none" stroke="#f3d083" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round">${A.EI[6]}</g>`);return o.replace('<svg ','<svg class="orb" ')};

/* ---------- ana sayfa ---------- */
function home(msg){run++;stopNet();G=S=null;busy=false;const sv=store.get('kmOyun'),q=new URLSearchParams(location.search).get('oda');
 page('home',`<div>${orb()}<h1>Kader Masası</h1><p class="lead">Gökyüzünde 12 ev var. 7’sini ilk alan ya da gizli görevini ilk bitiren kazanır.</p></div>
 <div class="col"><label class="fld">Adın<input id="ad" maxlength="12" autocomplete="off" value="${esc(store.get('kmAd')||'')}"></label>
 ${sv?`<button class="btn go" id="dv">Yarım kalan oyuna dön</button>`:''}
 ${q?`<button class="btn go" id="jo">${esc(q.toUpperCase().slice(0,5))} odasına katıl</button>`:''}
 <div class="two"><button class="btn ${sv||q?'':'go'}" id="ku">Oda kur</button><button class="btn" id="ka">Koda katıl</button></div>
 <div class="two"><button class="btn" id="al">Alıştırma turu</button><button class="btn" id="te">Tek telefon</button></div>
 <div><button class="txt" id="ro">Telefona karşı oyna</button><button class="txt" id="na">Nasıl oynanır?</button></div></div>`);
 if(msg)toast(msg);
 const ad=()=>{const v=$('#ad').value.trim();if(!v){toast('Önce adını yaz');$('#ad').focus();return null}store.set('kmAd',v);return v};
 on('#ku',()=>{const a=ad();if(a)host(a)});on('#ka',()=>{const a=ad();if(a)joinPage(a)});on('#jo',()=>{const a=ad();if(a)join(a,q.toUpperCase().slice(0,5))});
 on('#dv',()=>resume(sv));on('#al',tutorial);on('#na',()=>help());
 on('#ro',()=>{const a=ad();if(a){G={mode:'bot',me:0,g:0,names:[a,'Telefon'],signs:[null,null],logs:[[],[]],salt:rid()};signPage(0)}});
 on('#te',()=>{const a=ad();if(a)localPage(a)})}
const rid=()=>Math.random().toString(36).slice(2,10);
function localPage(a){page('',`<div class="mid"><h2>Tek telefonla oyun</h2><p class="lead">Sırayla seçersiniz. Telefonu verirken ekranda kart görünmez.</p>
 <div class="col" style="width:100%"><label class="fld">Birinci oyuncu<input id="n0" maxlength="12" value="${esc(a)}"></label><label class="fld">İkinci oyuncu<input id="n1" maxlength="12"></label><button class="btn go" id="ok">Burç seçimine geç</button><button class="txt" id="ge">Geri</button></div></div>`);
 on('#ge',()=>home());on('#ok',()=>{const n=[$('#n0').value.trim(),$('#n1').value.trim()];if(!n[0]||!n[1])return toast('İki adı da yaz');G={mode:'local',me:0,g:0,names:n,signs:[null,null],logs:[[],[]],salt:rid()};signPage(0)})}

/* ---------- iki telefon ---------- */
const ABC='ABCDEFGHJKLMNPRSTUVYZ23456789';
function stopNet(clear){clearInterval(beat);if(net){net.stop(clear);net=null}}
function host(a){let c='';const r=crypto.getRandomValues(new Uint32Array(5));for(const x of r)c+=ABC[x%ABC.length];
 G={mode:'net',me:0,g:0,id:rid(),code:c,names:[a,''],signs:[null,null],logs:[[],[]],salt:rid(),peer:null,peerG:0,seen:0};connect();waitPage()}
function joinPage(a){page('',`<div class="mid"><h2>Koda katıl</h2><p class="lead">Odayı kuran kişinin ekranındaki 5 haneli kodu yaz.</p><div class="col" style="width:100%"><label class="fld">Oda kodu<input class="code" id="ko" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button class="btn go" id="ok">Katıl</button><button class="txt" id="ge">Geri</button></div></div>`);
 $('#ko').focus();const go=()=>{const v=$('#ko').value.replace(/[ıi]/g,'I').toUpperCase().trim();if(v.length!==5)return toast('Kod 5 haneli olmalı');join(a,v)};on('#ok',go);$('#ko').onkeydown=e=>{if(e.key==='Enter')go()};on('#ge',()=>home())}
function join(a,c){const sv=store.get('kmOyun');if(sv&&sv.code===c)return resume(sv);
 G={mode:'net',me:1,g:0,id:rid(),code:c,names:['',a],signs:[null,null],logs:[[],[]],salt:null,peer:null,peerG:0,seen:0};connect();waitPage()}
function connect(){const g=G;G.t0=Date.now();G.link=0;if(!globalThis.crypto||!crypto.subtle)return home('Bu tarayıcı iki telefonlu oyunu desteklemiyor');
 net=new globalThis.KMNet(G.code,G.me,{link:n=>{if(G===g){G.link=n;status()}},msg:m=>{if(G===g)receive(m)}});net.start().then(send);
 beat=setInterval(()=>{send();status()},4000)}
function send(){if(!net||!G)return;const m=G.me;net.send({v:VER,id:G.id,g:G.g,name:G.names[m],sign:G.signs[m],log:G.logs[m],salt:G.salt,peer:G.peer,os:G.peerG===G.g?G.signs[1-m]:null,ol:G.logs[1-m],t:Date.now()})}
const alive=()=>G.seen&&Date.now()-G.seen<15000;
function receive(m){if(!m||typeof m!=='object')return;const me=G.me,o=1-me;
 if(m.v!==VER)return toast('Oyun güncellendi, ikiniz de sayfayı yenileyin');
 if(m.bye){if(m.id===G.peer){G.seen=0;if(!G.left){G.left=true;toast(nm(o)+' oyundan çıktı')}status()}return}
 // Aracı, odadan çoktan ayrılmış birinin son mesajını da verebilir; ilk eşleşmede taze mesaj beklenir.
 if(!G.peer&&m.t===G.lastT)return;
 if(me===0){if(G.peer&&G.peer!==m.id&&(alive()||Date.now()-G.t0<20000))return}
 else if(m.peer&&m.peer!==G.id&&!G.peer){G.full=(G.full||0)+1;if(G.full>8)return home('Bu odada zaten iki kişi var')}
 const first=!G.peer;G.peer=m.id;G.seen=Date.now();G.left=false;if(typeof m.name==='string')G.names[o]=m.name.slice(0,12);
 if(me===1&&typeof m.salt==='string')G.salt=m.salt;
 const oldG=G.peerG;G.peerG=m.g|0;
 if(G.peerG===G.g){if(Number.isInteger(m.sign)&&N[m.sign])G.signs[o]=m.sign;
  if(Array.isArray(m.log)&&m.log.length>G.logs[o].length)G.logs[o]=m.log;
  if(G.signs[me]===null&&Number.isInteger(m.os)&&N[m.os])G.signs[me]=m.os;
  if(Array.isArray(m.ol)&&m.ol.length>G.logs[me].length)G.logs[me]=m.ol}
 if(first){A.snd.peer();send();if(G.page==='wait')signPage(me)}
 if(oldG!==G.peerG&&G.page==='end')status();
 save();advance();status()}
function save(){if(G&&G.mode==='net'&&G.peer)store.set('kmOyun',{mode:'net',me:G.me,g:G.g,id:G.id,code:G.code,names:G.names,signs:G.signs,logs:G.logs,salt:G.salt,peer:G.peer,peerG:G.peerG});
 else if(G&&(G.mode==='bot'||G.mode==='local')&&S)store.set('kmOyun',{mode:G.mode,me:G.mode==='bot'?0:G.me,g:G.g,names:G.names,signs:G.signs,logs:G.logs,salt:G.salt})}
function resume(sv){run++;stopNet();S=null;busy=false;G={...sv,seen:0};if(G.mode==='net')connect();
 if(G.signs[0]!==null&&G.signs[1]!==null)start(true);else signPage(G.mode==='local'&&G.signs[0]!==null?1:G.me)}
function confirmLeave(){info.innerHTML=`<h2>Oyundan çıkılsın mı?</h2><p>${G.mode==='net'?'Oyun kapanır, rakibin de haberi olur.':'Bu oyun silinir.'}</p><button class="btn go" id="ha">Oyuna dön</button><button class="btn" id="ev">Çık</button>`;info.showModal();
 info.querySelector('#ha').onclick=()=>info.close();info.querySelector('#ev').onclick=()=>{info.close();quit()}}
function quit(){store.del('kmOyun');if(net){const n=net;net=null;clearInterval(beat);n.send({v:VER,bye:1,id:G.id}).then(()=>setTimeout(()=>n.stop(),400))}if(location.search.includes('oda'))history.replaceState(null,'',location.pathname);home()}
function waitPage(){G.page='wait';const h=G.me===0,url=location.origin+location.pathname+'?oda='+G.code;
 page('',`<div class="mid"><h2>${h?'Oda kodun':'Odaya bağlanılıyor'}</h2><div class="codebig">${G.code}</div>
 <p class="lead">${h?'Diğer telefonda aynı oyunu açıp <b>Koda katıl</b>’a bas ve bu kodu yaz. Ya da linki gönder.':'Oda açıksa burç seçimi kendiliğinden gelir.'}</p><p class="wait" id="st"></p>
 <div class="col" style="width:100%">${h?'<button class="btn go" id="pa">Linki gönder</button>':''}<button class="txt" id="ge">Vazgeç</button></div></div>`);
 on('#ge',()=>quit());on('#pa',async()=>{try{if(navigator.share)await navigator.share({title:'Kader Masası',text:'Kader Masası oynayalım, oda kodu '+G.code,url});else{await navigator.clipboard.writeText(url);toast('Link kopyalandı')}}catch(e){if(e.name!=='AbortError')toast('Kodu elle gönder: '+G.code)}});status()}
function status(){if(!G)return;const e=document.getElementById('st'),o=1-G.me;
 if(G.page==='wait'&&e){const sec=(Date.now()-G.t0)/1000;e.className='wait'+(G.link?' ok':sec>14?' bad':'');
  e.textContent=!G.link?(sec>14?'Bağlantı kurulamadı. İnterneti kontrol et, denemeye devam ediyorum.':'Bağlanıyor…'):G.me===0?'Oda açık, diğer oyuncu bekleniyor':sec>14?'Bu kodla açık oda yok. Kodu kontrol et.':'Oda aranıyor…'}
 if(G.page==='sign'&&e&&G.mode==='net'){const r=G.signs[o]!==null;e.className='wait'+(r?' ok':'');e.textContent=r?nm(o)+' burcunu seçti':nm(o)+' burcunu seçiyor'}
 if(G.page==='end'&&e&&G.mode==='net'){e.className='wait'+(G.peerG>G.g?' ok':'');e.textContent=G.left?nm(o)+' oyundan çıktı':G.peerG>G.g?nm(o)+' yeni oyun istiyor':alive()?nm(o)+' burada':nm(o)+' şu an bağlı değil'}
 if(G.page==='game'&&!busy)top()}

/* ---------- burç seçimi ---------- */
function signPage(p){G.page='sign';let z=null;const h=N.map((n,i)=>`<button class="sg" data-z="${i}" aria-pressed="false">${A.sign(i)}${n}</button>`).join('');
 page('',`<h2 style="margin-top:6px">${G.mode==='local'?esc(nm(p))+', burcunu seç':'Burcunu seç'}</h2><p style="color:var(--dim);margin-top:6px">Her burcun bir gücü var. Güçler birbirine denk olacak şekilde ayarlandı.</p>
 <div class="signs" style="--c:${COL[p]}">${h}</div><div class="pw" id="pw"><p style="color:var(--dim)">Gücünü görmek için bir burca dokun.</p></div><div class="grow"></div>
 <div class="col" style="margin-top:12px">${G.mode==='net'?'<p style="text-align:center"><span class="wait" id="st"></span></p>':''}<button class="btn go" id="ok" disabled>Bu burçla oyna</button><button class="txt" id="ge">Çık</button></div>`);
 app.querySelectorAll('.sg').forEach(b=>b.onclick=()=>{if(G.signs[p]!==null)return;z=+b.dataset.z;A.snd.tap();app.querySelectorAll('.sg').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#ok').disabled=false;
  $('#pw').innerHTML=`<h3>${PW[z][0]}</h3><p>${PW[z][1]}</p><p class="meta">${mean(z)}</p>`});
 on('#ok',()=>{G.signs[p]=z;A.snd.lock();if(G.mode==='local'&&p===0)return signPage(1);if(G.mode==='bot')G.signs[1]=Math.random()*12|0;$('#ok').disabled=true;$('#ok').textContent='Seçildi';save();send();advance();status()});
 on('#ge',confirmLeave);
 if(G.signs[p]!==null){$('#ok').disabled=true;$('#ok').textContent='Seçildi: '+N[G.signs[p]]}status()}
function advance(){if(!G||busy)return;
 if(G.page==='sign'&&G.signs[0]!==null&&G.signs[1]!==null&&G.salt&&(G.mode!=='net'||G.peerG===G.g))return start();
 if(G.page==='game'&&S&&S.win===null&&G.logs[0][S.turn-1]&&G.logs[1][S.turn-1])play()}

/* ---------- oyun ---------- */
const clean=(s,p,m)=>Array.isArray(m)&&m.length<8&&m.every(x=>x&&typeof x==='object')&&safe(()=>K.legal(s,p,m))?m:[];
const safe=f=>{try{return f()}catch{return false}};
function start(quiet){S=K.init(hash(G.salt+':'+G.g),G.signs);
 while(S.win===null&&G.logs[0][S.turn-1]&&G.logs[1][S.turn-1])S=K.resolve(S,[0,1].map(p=>clean(S,p,G.logs[p][S.turn-1])));
 save();if(S.win!==null)return end();if(!quiet)A.snd.power();
 if(G.mode==='local'){G.me=G.logs[0].length>=S.turn?1:0;return hand()}
 turn();if(!quiet&&balText())toast('Denge payı: '+balText(),5200)}
function hand(){G.page='hand';page('',`<div class="mid" style="--c:${COL[G.me]}"><div class="crown">${A.sign(G.signs[G.me])}</div><h2>Telefonu ${esc(nm(G.me))} alsın</h2><p class="lead">${S.turn}. tur. Diğer oyuncu ekrana bakmasın.</p><button class="btn go" id="ok" style="width:100%">Kartlarımı göster</button></div>`);on('#ok',turn)}
function turn(){G.page='game';U={sel:[],cur:null,sw:false,swap:null,first:null};frame();draw();advance()}
const mine=()=>G.logs[G.me].length>=S.turn;
const moves=()=>[...U.sel.map(x=>{const m={c:x.c,t:x.t};if(x.u!==undefined)m.u=x.u;return m}),...(U.swap!==null?[{c:'D',x:S.hand[G.me][U.swap]}]:[])];
function frame(){page('game',`<div class="top" id="top"></div><div class="evs" id="evs"></div><div id="ms"></div><div class="wh" id="wh">${wheel(S.start+.5-6+6*G.me)}</div><div class="hint" id="hint" aria-live="polite"></div><div class="col" id="bot" style="gap:8px"></div>`);
 app.querySelectorAll('.sec').forEach(e=>e.onclick=()=>tapHouse(+e.dataset.h));top();events();board(S.own)}
function top(){const e=$('#top');if(!e||!S)return;const pl=p=>{const o=G.mode==='net'&&p!==G.me,rdy=S.win===null&&G.logs[p].length>=S.turn;
 return`<div class="pl ${p!==G.me?'r':''}" style="--c:${COL[p]}"><div class="av ${rdy&&!busy?'rdy':''} ${o&&!alive()?'off':''}">${A.sign(G.signs[p])}</div><div><b>${esc(nm(p))}</b><small>${K.cnt(U.show||S,p)}/7 ev · ${A.bolt}${(U.show||S).en[p]}</small></div></div>`};
 e.innerHTML=pl(G.me)+`<button class="ico" id="q" aria-label="Menü ve kurallar">?</button>`+pl(1-G.me);on('#q',()=>help(true))}
function events(){const e=$('#evs');e.innerHTML=[S.ev,S.next].map((x,i)=>`<button class="${i?'nx':''}">${A.svg(A.EI[x])}<span><small>${i?'Gelecek tur':'Bu tur'}</small>${EN[x]}</span></button>`).join('');
 e.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>toast(EN[i?S.next:S.ev]+': '+ED[i?S.next:S.ev]))
 mid(S.turn+'. tur',S.turn===K.C.last?'son tur':'12 turdan')}
function mid(a,b){const m=$('#mid');if(m)m.innerHTML=`<text class="ct" y="8" style="font:400 38px Yeseva,serif">${esc(a)}</text><text class="ct" y="33" style="font:500 15px Onest;fill:#a9bcbb">${esc(b)}</text>`}
const sec=h=>$(`.sec[data-h="${h}"]`);
function board(own){for(let h=0;h<12;h++){const e=sec(h);if(!e)return;e.classList.toggle('o0',own[h]===0);e.classList.toggle('o1',own[h]===1)}}
function marks(clear){const me=G.me,ho=K.houses(S.mis[me]);for(let h=0;h<12;h++){const c=sec(h).classList;c.toggle('trap',!clear&&S.trap[me].includes(h));c.toggle('grd',S.guard[0][h]>=S.turn||S.guard[1][h]>=S.turn);c.toggle('mis',!clear&&ho.includes(h));c.remove('can','plan')}$('#wh').classList.remove('dimw')}
const can=(c)=>{const p=G.me,b=moves();const q=c==='P'?K.P[S.sign[p]]:null;
 if(c==='P'&&!K.ready(S,p))return S.cd[p]>K.C.last?'Bu oyunda tekrar kullanılamaz':S.cd[p]+'. turda hazır olur';
 const used=b.reduce((n,m)=>m.c==='D'?n:n+K.cost(S,p,m.c),0);if(used+K.cost(S,p,c)>S.en[p])return'Enerjin yetmiyor';
 const ts=K.targets(S,p,c);if(!ts.length)return c==='S'&&S.ev===3?'Venüs yüzünden bu tur saldırı yok':c==='S'?'Komşunda rakip evi yok':c==='T'?'Bütün evlerinde tuzak var':'Uygun ev yok';
 if(!open(c).length)return slots()<=0&&!(q&&q.f)?'Bu turki kart hakkın doldu':'Uygun ev kalmadı';return''};
const slots=()=>K.slots(S)-U.sel.reduce((n,x)=>n+(x.c==='P'?K.W(S,G.me):1),0);
const pair=(c,t)=>c==='P'&&['swap','emp2'].includes(K.P[S.sign[G.me]].t)?K.targets2(S,G.me,t):null;
const open=c=>K.targets(S,G.me,c).filter(t=>{const u=pair(c,t);return u?(u.length?u.some(x=>K.legal(S,G.me,[...moves(),{c,t,u:x}])):K.legal(S,G.me,[...moves(),{c,t}])):K.legal(S,G.me,[...moves(),{c,t}])});
function draw(){const p=G.me,lock=mine(),z=S.sign[p],q=K.P[z],W=G.tut&&G.tut.want||null;marks();top();
 const[a,b]=K.prog(S,p,S.mis[p]);$('#ms').innerHTML=`<button class="mis"><span>Gizli görev: ${misShort(S.mis[p])}</span><b>${a}/${b}</b></button>`;$('#ms button').onclick=()=>toast(misText(S.mis[p])+'. Bu evler çemberde yıldızla işaretli.');
 for(const x of U.sel)for(const t of[x.t,x.u])if(t!==undefined&&t>=0){const e=sec(t);e.classList.add('plan');e.querySelector('.pn').innerHTML=`<circle r="14" stroke="#40260f" stroke-width="1.500"/><g transform="translate(-9 -9) scale(.75)" fill="none" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${x.c==='P'?A.SG[z]:A.CI[x.c]}</g>`}
 const hint=$('#hint');hint.className='hint';
 if(lock){hint.innerHTML=`<span class="wait">${esc(G.mode==='net'?nm(1-p)+(alive()?' seçimini yapıyor':' bekleniyor, bağlantısı kopmuş olabilir'):'Kartlar açılıyor')}</span>`}
 else if(U.cur){const c=U.cur.c,cn=c==='P'?PW[z][0]:CN[c],t2=U.first!==null;const ts=t2?pair(c,U.first).filter(u=>K.legal(S,p,[...moves(),{c,t:U.first,u}])):open(c);
  for(const t of ts)if(!W||W.t===undefined||W.t===t)sec(t).classList.add('can');$('#wh').classList.add('dimw');
  hint.textContent=t2?(z===6?'Karşılığında vereceğin evini seç':'Şimdi ikinci boş evi seç'):`${cn}: ${c==='P'?PW[z][1]:CD[c]}`}
 else if(U.sw)hint.textContent='Değiştirmek istediğin karta dokun. Yerine tur sonunda yenisi gelir.';
 else{const n=slots();hint.textContent=U.sel.length?U.sel.map(x=>(x.c==='P'?PW[z][0]:CN[x.c])+(x.t>=0?' → '+N[x.t]+(x.u!==undefined?(z===6?' ⇄ ':' ve ')+N[x.u]:''):'')).join(' · ')+(n>0?` · ${n} hakkın daha var`:''):`Bir karta dokun, sonra parlayan evlerden birini seç. Bu tur ${n} kart hakkın var.`}
 const left=S.en[p]-moves().reduce((n,m)=>m.c==='D'?n:n+K.cost(S,p,m.c),0);
 $('#bot').innerHTML=`<div class="hand">${S.hand[p].map((c,i)=>{const s=U.sel.find(x=>x.i===i),no=!s&&!U.sw&&(lock||can(c));return`<button class="cd ${s?'sel':''} ${U.cur&&U.cur.i===i?'cur':''} ${no?'no':''} ${U.swap===i?'sw':''} ${W&&W.c===c&&!U.cur&&!s&&!lock&&S.hand[p].indexOf(c)===i?'need':''}" style="--c:${COL[p]}" data-i="${i}"><i>${K.cost(S,p,c)}</i>${A.card(U.swap===i?'D':c)}<span>${U.swap===i?'Yenile':CN[c]}</span>${s?`<em>${N[s.t]}</em>`:''}</button>`}).join('')}</div>
 <div class="low">${(()=>{const s=U.sel.find(x=>x.i===-1),no=!s&&(lock||can('P'));return`<button class="pwb ${s?'sel':''} ${U.cur&&U.cur.i===-1?'cur':''} ${no?'no':''} ${W&&W.c==='P'&&!U.cur&&!s&&!lock?'need':''}" id="pw" style="--c:${COL[p]}">${A.sign(z)}<span><b>${PW[z][0]}</b>${K.ready(S,p)?'Hazır'+(q.c?', '+q.c+' enerji':', bedava'):S.cd[p]>K.C.last?'Bu oyunda bitti':S.cd[p]+'. turda hazır'}</span><u>${q.c?q.c+' enerji':'Bedava'}</u></button>`})()}
 <div class="act"><button class="btn sm" id="sw" aria-pressed="${U.sw}" ${lock?'disabled':''}>Kart<br>değiştir</button><button class="btn go ${W&&W.lock&&!lock?'need':''}" id="lk" ${lock?'disabled':''}>${lock?'Seçimin kilitli':U.sel.length?`Kilitle · ${left} enerji kalır`:'Kart oynamadan geç'}</button></div></div>`;
 app.querySelectorAll('.cd').forEach(e=>e.onclick=()=>tapCard(S.hand[p][+e.dataset.i],+e.dataset.i));on('#pw',()=>tapCard('P',-1));
 on('#sw',()=>{if(W)return toast('Önce alıştırmadaki adımı yap');U.cur=null;U.first=null;if(U.swap!==null){U.swap=null;U.sw=false}else U.sw=!U.sw;draw()});on('#lk',lockIn);if(G.tut)coach()}
function tapCard(c,i){if(mine()||busy)return;const W=G.tut&&G.tut.want;if(G.tut&&(!W||W.c!==c))return toast(W?'Parlayan yere dokun':'Önce Devam’a bas');A.snd.tap();
 if(U.sw){if(i<0)return;U.sel=U.sel.filter(x=>x.i!==i);fix();U.swap=i;U.sw=false;return draw()}
 if(U.swap===i&&i>=0){U.swap=null;return draw()}
 const s=U.sel.find(x=>x.i===i);if(s){U.sel=U.sel.filter(x=>x!==s);fix();U.cur=null;U.first=null;return draw()}
 if(U.cur&&U.cur.i===i){U.cur=null;U.first=null;return draw()}
 const no=can(c);if(no){U.cur=null;U.first=null;draw();return toast(no+(c==='P'?'. '+PW[S.sign[G.me]][1]:''))}
 U.first=null;if(K.targets(S,G.me,c)[0]===-1){U.sel.push({c,i,t:-1});U.cur=null;$('#hint');draw();return toast(PW[S.sign[G.me]][1])}
 U.cur={c,i};draw()}
function fix(){while(U.sel.length&&!K.legal(S,G.me,moves()))U.sel.pop()}
function tapHouse(h){if(busy||!S||G.page!=='game')return;
 if(!U.cur||mine()){const o=S.own[h];return toast(`${N[h]} evi: ${o<0?'boş':esc2(nm(o))}`)}
 if(!sec(h).classList.contains('can'))return toast('Parlayan evlerden birini seç');A.snd.tap();const{c,i}=U.cur;
 if(U.first!==null)U.sel.push({c,i,t:U.first,u:h});else{const q=pair(c,h);if(q&&q.length){U.first=h;return draw()}U.sel.push({c,i,t:h})}
 U.cur=null;U.first=null;if(G.tut)G.tut.next();draw()}
const esc2=s=>s;
function lockIn(){if(mine()||busy)return;if(G.tut&&!(G.tut.want&&G.tut.want.lock))return toast('Önce parlayan adımı yap');const m=moves();if(!K.legal(S,G.me,m))return toast('Bu seçim oynanamıyor');
 A.snd.lock();
 if(G.mode==='bot'&&!G.logs[1][S.turn-1])G.logs[1].push(B.choose(S,1,B.STY[G.g%3],10));
 if(G.tut)G.logs[1].push(G.tut.reply());
 G.logs[G.me].push(m);save();send();U.cur=null;
 if(G.mode==='local'){if(G.me===0){G.me=1;return hand()}G.me=0;U={sel:[],cur:null,swap:null};frame();return play()}
 draw();advance()}

/* ---------- turun açılışı ---------- */
const pause=ms=>new Promise(r=>{const t=setTimeout(f,ms);function f(){clearTimeout(t);skip=null;r()}skip=f});
app.addEventListener('click',()=>{if(busy&&skip)skip()});
function fx(h,kind,p){const f=$('#fx'),a=ang(h,S.start+.5-6+6*G.me),[x,y]=pt(135,a),col=p===0?'#ff8a62':p===1?'#83ecd9':'#fff';const e=sec(h);e.classList.remove('hit');void e.getBoundingClientRect();e.classList.add('hit');
 if(kind==='beam'){const src=[1,11].map(d=>(h+d)%12).find(i=>S.own[i]===p);const[sx,sy]=src===undefined?[0,0]:pt(135,ang(src,S.start+.5-6+6*G.me));f.innerHTML=`<path class="beam" pathLength="1" stroke="${col}" d="M${sx} ${sy}Q${pt(95,a)} ${x} ${y}"/>`}else f.innerHTML='';
 f.innerHTML+=`<circle class="wave" cx="${x}" cy="${y}" stroke="${col}"/>`}
async function play(){busy=true;const my=run,s0=S,mv=[0,1].map(p=>clean(S,p,G.logs[p][S.turn-1])),L=[],s1=K.resolve(S,mv,L);
 U.show={own:s0.own.slice(),en:s0.en};marks(true);top();$('#ms').innerHTML='';const hint=$('#hint');hint.className='hint say';hint.textContent='Kartlar açılıyor';A.snd.flip();
 const cards=p=>{const m=mv[p].filter(x=>x.c!=='D');return m.length?m.map((x,j)=>{const z=S.sign[p],hid=x.c==='T'||x.c==='P'&&z===7;return`<div class="rc" style="animation-delay:${.15+j*.16+(p===G.me?0:.08)}s">${x.c==='P'?A.sign(z):A.card(x.c)}${x.c==='P'?PW[z][0]:CN[x.c]}<small>${hid?'gizli ev':x.t>=0?N[x.t]:'bütün evler'}</small></div>`}).join(''):'<div class="rc"><small>Kart<br>oynamadı</small></div>'};
 $('#bot').innerHTML=`<div class="rev">${[G.me,1-G.me].map(p=>`<div style="--c:${COL[p]}"><p>${esc(nm(p))}</p>${cards(p)}</div>`).join('')}</div>`;
 await pause(1900);
 const say=async(t,ms=1500)=>{hint.textContent=t;top();await pause(ms)};let any=false;
 for(const[k,p,x,y,w]of L){if(my!==run)return;const o=1-p,own=U.show.own,ev=N[x]+' evi';
  if(k==='trapset')continue;any=true;
  if(k==='power'){A.snd.power();A.flash();mid(PW[x][0],nm(p));if(x!==1&&x!==11&&x!==3)continue;if(x===1){for(let h=0;h<12;h++)if(s0.own[h]===p)sec(h).classList.add('grd','hit')}if(x===11)for(const h of[y,(y+1)%12,(y+11)%12])fx(h,'w',p);if(x===3){if(s0.own[y]!==p)continue;fx(y,'w',p);sec(y).classList.add('grd')}await say(`${nm(p)}, ${PW[x][0]} gücünü kullandı`)}
  else if(k==='steal')await say(`${nm(p)}, ${nm(o)} oyuncusundan ${x} enerji çaldı`);
  else if(k==='settle'){if(own[x]===p)continue;own[x]=p;A.snd.settle();fx(x,'w',p);board(own);await say(`${nm(p)}, ${N[x]} evine yerleşti`)}
  else if(k==='taken'){own[x]=p;A.snd.taken();A.flash();fx(x,'beam',p);board(own);await say(`${nm(p)}, ${N[x]} evini aldı`)}
  else if(k==='emptied'){own[x]=-1;A.snd.taken();fx(x,'beam',p);board(own);await say(`${nm(p)}, ${N[x]} evini boşalttı`)}
  else if(k==='trap'){A.snd.bad();fx(x,'w',o);sec(x).classList.add('trap');await say(`${ev} tuzaklıydı! ${nm(p)} durdu, ${y} enerjisi ${nm(o)} oyuncusuna geçti`,2100)}
  else if(k==='blocked'){A.snd.bad();fx(x,'w',o);sec(x).classList.add('grd');await say(`${ev} korunuyordu. ${nm(p)} alamadı`)}
  else if(k==='fogged'){A.snd.bad();fx(x,'w',o);await say(`${nm(p)}, ${N[x]} evinde siste kayboldu`)}
  else if(k==='swap'){own[x]=p;own[y]=o;A.snd.taken();fx(x,'w',p);board(own);await say(`${N[x]} evi ${nm(p)} oyuncusunun, ${N[y]} evi ${nm(o)} oyuncusunun oldu`,2100)}
  else if(k==='noswap')await say(`${nm(p)} takas yapamadı, evlerden biri el değiştirdi`);
  else if(k==='clash'){A.snd.bad();fx(x,'w',2);await say(`İkiniz de ${N[x]} evine geldiniz, ev boş kaldı`,1900)}
  else if(k==='outdone'){fx(x,'w',o);await say(`${nm(o)}, ${N[x]} evinde öne geçti`)}}
 if(!any){const t=mv.some(m=>m.some(x=>x.c==='T'));await say(t?'Gizli bir tuzak kuruldu, başka hamle yok':'Bu tur evler değişmedi',1500)}
 else if(mv.some(m=>m.some(x=>x.c==='T')))await say('Bu tur gizli bir tuzak da kuruldu',1200);
 if(my!==run)return;S=s1;if(G.tut&&S.win===null)G.tut.prep();busy=false;U={};save();if(S.win!==null)return end();
 if(G.mode==='local')return hand();turn();if(!G.tut&&S.ev&&!mine())toast(EN[S.ev]+': '+ED[S.ev])}

/* ---------- bitiş ---------- */
function end(){G.page='end';store.del('kmOyun');if(G.mode==='net')save();const w=S.win,d=w===2,mw=w===G.me||G.mode==='local';A.flash();(d||mw?A.snd.win:A.snd.lose)();
 const why=d?'Ev ve enerji sayınız eşit çıktı.':S.why==='houses'?`${K.cnt(S,w)} evi ele geçirdi.`:S.why==='mission'?'Gizli görevini bitirdi.':'12 tur doldu, '+(K.cnt(S,w)===K.cnt(S,1-w)?'evler eşitti, enerjisi daha çoktu.':'daha çok evi vardı.');
 page('',`<div class="mid" style="--c:${d?'var(--brass)':COL[w]}"><div class="crown">${d?A.svg(A.EI[6]):A.sign(S.sign[w])}</div><div><h1 style="font-size:46px">${d?'Berabere':esc(nm(w))+' kazandı'}</h1><p class="lead">${why}</p></div>
 <div class="tbl">${[0,1].map(p=>`<div><span>${esc(nm(p))} (${N[S.sign[p]]})</span><span>${K.cnt(S,p)} ev, ${S.en[p]} enerji</span></div><div><span>Gizli görevi</span><span>${misText(S.mis[p])}: ${K.prog(S,p,S.mis[p]).join('/')}</span></div>`).join('')}</div>
 ${G.mode==='net'?'<p class="wait" id="st"></p>':''}<div class="col" style="width:100%"><button class="btn go" id="ag">Yeniden oyna</button><button class="txt" id="ge">Ana sayfa</button></div></div>`);
 on('#ag',()=>{G.g++;G.logs=[[],[]];G.signs=[null,null];S=null;if(G.mode==='local')G.me=0;save();send();signPage(G.me)});on('#ge',quit);status()}

/* ---------- alıştırma ---------- */
function tutorial(){G={mode:'tut',me:0,g:0,names:[store.get('kmAd')||'Sen','Robot'],signs:[9,0],logs:[[],[]],salt:'tut'};
 S=K.init(7,G.signs,[[0,0],[0,1]]);const r=S.start,h=i=>(r+i+12)%12;S.own.fill(-1);for(const i of[0,1,2])S.own[h(i)]=0;for(const i of[4,5,6])S.own[h(i)]=1;S.mis=[[0,(r+3)%4],[0,(r+2)%4]];
 const prep=()=>{S.ev=0;S.next=S.turn===4?1:0;S.en=[7,7];S.hand[0]=['Y','S','K','T','Y'];S.hand[1]=['Y','S','S','K','T'];U={}};prep();
 const st=[{x:'Bu çember gökyüzü. 12 ev var. <b>Turuncu evler senin, yeşil evler robotun.</b>'},{x:'Kazanmanın iki yolu var: <b>7 ev almak</b> ya da yukarıdaki <b>gizli görevi bitirmek</b>. Görevi yalnız sen görürsün.'},
 {x:'Kartların aşağıda. Köşedeki sayı, kaç enerji harcadığıdır. <b>Yerleş kartına dokun.</b>',c:'Y'},{x:`Parlayan ev boş ve sana komşu. <b>${N[h(3)]} evine dokun.</b>`,c:'Y',t:h(3)},{x:'Robot da şu an gizlice seçiyor. Hazırsan <b>Kilitle’ye bas</b>, kartlar birlikte açılsın.',lock:1,r:[{c:'K',t:h(5)}]},
 {x:'Ev senin oldu! Ama artık robotla komşusunuz, sana saldırabilir. <b>Tuzak kartına dokun.</b>',c:'T'},{x:`<b>${N[h(3)]} evine dokun</b> ve tuzağı oraya kur. Robot tuzağın yerini görmez.`,c:'T',t:h(3)},{x:'<b>Kilitle’ye bas</b>, bakalım robot ne yapacak.',lock:1,r:[{c:'S',t:h(3)}]},
 {x:'Robot tuzağa düştü ve 2 enerjisini sana kaptırdı. Şimdi sıra sende: <b>Saldır kartına dokun.</b>',c:'S'},{x:`<b>${N[h(4)]} evine dokun.</b> Komşun olan rakip evlerine saldırabilirsin.`,c:'S',t:h(4)},{x:'<b>Kilitle’ye bas.</b>',lock:1,r:[]},
 {x:'Harika! Bir de burcunun özel gücü var, birkaç turda bir hazır olur. <b>Zirve’ye dokun.</b>',c:'P'},{x:`<b>${N[h(-1)]} evine dokun.</b>`,c:'P',t:h(-1)},{x:'Bir turda 2 kart oynayabilirsin, şimdi tek hamle yeter. <b>Kilitle’ye bas.</b>',lock:1,r:[]},
 {x:'Yukarıda <b>bu turun ve gelecek turun gökyüzü olayı</b> yazar. Planını ona göre yaparsın.'},{x:'Hepsi bu. Oyun 12 tur sürer, süre biterse <b>evi çok olan</b> kazanır.',fin:1}];
 let i=0;const T=G.tut={prep,get want(){const s=st[i];return s.c||s.lock?s:null},next(){i++},reply(){const r=st[i].r;i++;return r},get s(){return st[i]}};turn()}
function coach(){const T=G.tut,s=T.s,e=$('#hint');if(mine())return;if(s.c&&s.t!==undefined&&!U.cur&&!busy){const k=s.c==='P'?-1:S.hand[0].indexOf(s.c);U.cur={c:s.c,i:k};return draw()}
 if(s.c&&s.t===undefined&&U.cur){T.next();return draw()}
 e.className='hint coach';e.innerHTML=`<span>${s.x}</span>${s.c||s.lock?'':`<button class="btn" id="dv">${s.fin?'Bitir':'Devam'}</button>`}`;on('#dv',()=>{if(s.fin){home('Hazırsın! Oda kur ya da telefona karşı dene.')}else{T.next();draw()}})}

/* ---------- kurallar ---------- */
function help(ing){info.innerHTML=`<h2>Nasıl oynanır?</h2><ol><li>Çemberde 12 ev var. İkiniz de 2 evle, karşılıklı yerlerden başlarsınız.</li><li>Her tur enerji alırsınız: 1 enerji, her 2 evin için 1 enerji, yan yana 3 evin varsa 1 enerji daha. Geride olan 2 ek enerji alır. En çok 10 enerji birikir.</li><li>İkiniz aynı anda, gizlice en fazla 2 kart seçersiniz. Karta dokunup parlayan bir ev seçin, sonra kilitleyin.</li><li>İkiniz de kilitleyince kartlar iki telefonda birlikte açılır. Önce korumalar, sonra saldırılar, en son yerleşmeler işler.</li><li>El 5 karta tamamlanır, geride olan 6 kart tutar. Her tur bir kartı bedava değiştirebilirsiniz.</li></ol>
 <h3>Kim kazanır?</h3><p>7 evi ilk alan ya da gizli görevini ilk bitiren. 12. turun sonunda evi çok olan, eşitse enerjisi çok olan kazanır.</p>
 ${ing&&S&&balText()?`<h3>Denge payı</h3><p>${esc(balText())}</p>`:''}
 <h3>Kartlar</h3><dl>${Object.keys(CN).map(c=>`<div><dt>${CN[c]} · ${K.COST[c]} enerji</dt><dd>${CD[c]}</dd></div>`).join('')}</dl>
 <h3>Gökyüzü olayları</h3><dl>${EN.map((n,i)=>`<div><dt>${n}</dt><dd>${ED[i]}</dd></div>`).join('')}</dl>
 <h3>Burç güçleri</h3><dl>${N.map((n,i)=>`<div><dt>${n}: ${PW[i][0]}</dt><dd>${PW[i][1]}<br><small style="color:var(--dim)">${mean(i)}</small></dd></div>`).join('')}</dl>
 <button class="btn" id="se">Ses: ${A.snd.on()?'açık':'kapalı'}</button>${ing?'<button class="btn" id="ck" style="margin-top:10px">Oyundan çık</button>':''}<button class="btn go" id="kp" style="margin-top:10px">Kapat</button>`;info.showModal();info.scrollTop=0;
 info.querySelector('#kp').onclick=()=>info.close();info.querySelector('#se').onclick=e=>{A.snd.toggle();e.target.textContent='Ses: '+(A.snd.on()?'açık':'kapalı')};if(ing)info.querySelector('#ck').onclick=()=>{info.close();if(G.tut)home();else confirmLeave()}}
info.addEventListener('click',e=>{if(e.target===info)info.close()});
globalThis.__km={get S(){return S},get G(){return G},get U(){return U}};
home();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
