let myPos=null;
function au(id){let b='';for(const t of D.towns)for(const x of t.stories)if(x.id===id){b=x.blurb;break}let h=0;for(let i=0;i<b.length;i++)h=(h*31+b.charCodeAt(i))|0;return 'audio/'+id+'.m4a?v='+(h>>>0).toString(36)}
const $=id=>document.getElementById(id);let D,cur=null,playing=null,queue=[],watch=null,wake=null,lastSw=0,userPaused=false,needPlay=false,lastFix=0,errRun=0,welcomeKey=null,welcoming=false,checking=false;
const played=new Set(JSON.parse(localStorage.getItem('ra_played')||'[]'));
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)*r/2),y=(c-a)*r;return 6371000*Math.sqrt(x*x+y*y)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mark(id){played.add(id);localStorage.setItem('ra_played',JSON.stringify([...played]))}
let sents=[];
const splitS=b=>b.split(/(?<=[.!?]["']?)\s+(?=["A-Z0-9])/);
function setBlurb(s){sents=splitS(s.blurb);$('nowBlurb').innerHTML=sents.map((x,i)=>`<span data-i="${i}">${esc(x)}</span>`).join(' ')}
function hl(){const p=$('player');if(!sents.length||!p.duration)return;const tot=sents.reduce((n,x)=>n+x.length,0);const f=p.currentTime/p.duration*tot;let acc=0,k=0;for(let i=0;i<sents.length;i++){acc+=sents[i].length;if(f<acc){k=i;break}k=i}
 const sp=$('nowBlurb').children;for(let i=0;i<sp.length;i++)sp[i].classList.toggle('on',i===k)}
const rd=s=>`<details class="rd"><summary>Read</summary><p>${esc(s.blurb)}</p></details>`;
const srcs=s=>s.sources.map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(', ');
const vid=s=>s.video?`<video class="storyvid" controls playsinline preload="none" poster="${esc(s.video.replace(/\.mp4$/,'.jpg'))}" src="${esc(s.video)}"></video>`:'';
function town(k){return D.towns.find(t=>t.key===k)}
let heavyOn=false;try{heavyOn=localStorage.getItem('ra_heavy')==='1'}catch(e){}
const okS=s=>heavyOn||!s.sensitive;
function buildQueue(t){queue=t.stories.filter(s=>okS(s)&&!played.has(s.id)&&(!s.after||played.has(s.after))&&(!playing||playing.id!==s.id));if(myPos){const rk=s=>{if(!s.ll)return [1,0];const d=km(myPos[0],myPos[1],s.ll[0],s.ll[1]);return d<=3000?[0,d]:[2,d]};queue=queue.map((s,i)=>[s,rk(s),i]).sort((a,b)=>a[1][0]-b[1][0]||(a[1][0]===1?a[2]-b[2]:a[1][1]-b[1][1])).map(x=>x[0])}renderQueue(t)}
const plb=s=>s.sensitive?`<button class="pl" data-id="${s.id}">Play (heavier story)</button><div class="small"><b>${esc(s.sensitive)}</b> ${heavyOn?'':' Not part of auto-play.'}</div>`:`<button class="pl" data-id="${s.id}">Play</button>`;
function renderQueue(t){$('queueSec').hidden=!t;if(!t)return;$('qTown').textContent=t.name;
 const hv=t.stories.filter(s=>s.sensitive&&!heavyOn&&!(playing&&playing.id===s.id));
 const hd=t.stories.filter(s=>okS(s)&&played.has(s.id)&&!queue.includes(s)&&!(playing&&playing.id===s.id));
 $('heard').innerHTML=hd.length?'<details><summary>Heard already ('+hd.length+'), tap to replay</summary><ul>'+hd.map(s=>`<li>${esc(s.title)} ${plb(s)}${vid(s)}</li>`).join('')+'</ul></details>':'';
 $('queue').innerHTML=(queue.length?queue.map(s=>`<li>${esc(s.title)} ${plb(s)}<div class="small src">Sources: ${srcs(s)}</div>${rd(s)}${vid(s)}</li>`).join(''):'<li>You have heard every story here. Stories will replay now, or tap one below.</li>')+hv.map(s=>`<li>${esc(s.title)} ${plb(s)}<div class="small src">Sources: ${srcs(s)}</div>${rd(s)}${vid(s)}</li>`).join('')}
function play(s,t,manual){if(s.sensitive&&!manual&&!heavyOn)return;playing=s;const p=$('player');p.src=au(s.id);userPaused=false;$('status').textContent=$('status').textContent.replace(' Its stories start after this one.','');p.play().then(()=>{needPlay=false}).catch(()=>{needPlay=true;$('status').textContent='Tap play on the player to start the next story.'});
 const again=played.has(s.id);$('now').hidden=false;$('nowVid').innerHTML=s.video?vid(s):'';$('nowTown').textContent=t.name+(again?' (replay)':'');$('nowTitle').textContent=s.title;setBlurb(s);
 $('nowCredit').innerHTML=(s.sensitive?'<b>'+esc(s.sensitive)+'</b> ':'')+(s.flag?esc(s.flag)+' ':'')+'Sources: '+s.sources.map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(', ')+(s.music?`. Music: <a href="${esc(s.music[1])}" target="_blank" rel="noopener">${esc(s.music[0])}</a>`:'');
 if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:s.title,artist:t.name+', NJ',album:'Ridealong'})}
 mark(s.id);if(cur&&cur.key===t.key)buildQueue(t)}
function replayNext(t){const l=t.stories.filter(okS);if(!l.length)return;const i=playing?l.findIndex(s=>s.id===playing.id):-1;play(l[(i+1)%l.length],t)}
function playWelcome(t){welcoming=true;const p=$('player');p.src='welcome/'+t.key+'.m4a';userPaused=false;$('status').textContent='Welcome to '+t.name.replace(/, NJ$/,'')+'.';p.play().then(()=>{needPlay=false}).catch(()=>{if(welcoming){welcoming=false;next()}})}
function afterStory(){if(document.hidden||watch===null||!navigator.geolocation){next();return}checking=true;let done=false;const fin=()=>{if(done)return;done=true;checking=false;next()};setTimeout(fin,7000);navigator.geolocation.getCurrentPosition(p=>{if(done)return;try{onPos(p,true)}catch(e){}fin()},()=>fin(),{enableHighAccuracy:true,maximumAge:0,timeout:6000})}
function next(){if(!cur)return;if(welcomeKey&&welcomeKey===cur.key){welcomeKey=null;playWelcome(cur);return}buildQueue(cur);if(queue.length)play(queue[0],cur);else replayNext(cur)}
function setTown(t,auto){if(cur&&cur.key===t.key)return;cur=t;if(auto)welcomeKey=t.key;$('pick').value=t.key;
 $('status').textContent=(auto?'You are in ':'Town: ')+t.name+'.'+(auto&&playing&&!$('player').paused&&!$('player').ended?' Its stories start after this one.':'');$('saveCur').hidden=false;$('saveCur').textContent='Save '+t.name+' offline';$('saveCur').dataset.k=t.key;buildQueue(t);
 if($('player').paused||$('player').ended||!playing){if(welcomeKey&&auto)next();else if(queue.length)play(queue[0],t);else replayNext(t)}}
let B=null,cand=null,candN=0,candT=0,lastPoll=0;
function ringsOf(o){if(o.P)return o.P;o.P=o.r.map(r=>{const n=r.length/2,xs=new Float64Array(n),ys=new Float64Array(n);let x=0,y=0;for(let i=0;i<n;i++){x+=r[2*i];y+=r[2*i+1];xs[i]=x/1e5;ys[i]=y/1e5}return [xs,ys]});return o.P}
function inside(o,lo,la){const [x0,y0,x1,y1]=o.b;if(lo*1e5<x0||lo*1e5>x1||la*1e5<y0||la*1e5>y1)return false;let c=false;for(const [xs,ys] of ringsOf(o)){const n=xs.length;for(let i=0,j=n-1;i<n;j=i++){if((ys[i]>la)!==(ys[j]>la)&&lo<(xs[j]-xs[i])*(la-ys[i])/(ys[j]-ys[i])+xs[i])c=!c}}return c}
function locate(la,lo){if(!B)return null;let hit=null;for(const o of B){if(inside(o,lo,la)){if(!hit||(o.b[2]-o.b[0])<(hit.b[2]-hit.b[0]))hit=o}}return hit}
function onPos(pos,force){const {latitude:la,longitude:lo,accuracy:ac}=pos.coords;lastFix=Date.now();myPos=[la,lo];
 const ds=D.towns.map(t=>[t,km(la,lo,t.lat,t.lon)]).sort((a,b)=>a[1]-b[1]);
 ds.slice(0,3).forEach(x=>{if(!x[0]._wf&&navigator.onLine&&x[1]<15000){x[0]._wf=1;fetch('welcome/'+x[0].key+'.m4a').catch(()=>{})}if(x[1]<15000&&navigator.onLine&&!x[0]._pf&&Date.now()-(x[0]._pt||0)>60000){x[0]._pt=Date.now();saveIds(x[0].stories.map(s=>s.id),x[0].name).then(f=>{if(!f)x[0]._pf=1})}});
 const m=locate(la,lo);
 if(m){const lt=m.k&&town(m.k);
  if(lt){if(cur&&cur.key===lt.key){cand=null;candN=0;guard();return}
   if(cand===lt.key)candN++;else{cand=lt.key;candN=1;candT=Date.now()}
   if(!cur||force||candN>=2||Date.now()-candT>=6000){cand=null;candN=0;setTown(lt,true);guard()}return}
  $('status').textContent='In '+m.n.replace(/ (township|borough|city|town|village)$/i,'')+', no stories here yet.'+(cur?' Keeping '+cur.name+' stories going.':'');
  if(!cur){const [t,d]=ds[0];if(d<8000)setTown(t,true)}guard();return}
 let [t,d]=ds[0];
 if(d<=Math.max(t.r,ac)){setTown(t,true);guard()}else{$('status').textContent=`Between towns. Nearest: ${t.name}, ${(d/1609).toFixed(1)} miles. (accuracy ${Math.round(ac)} m)`}}
function guard(){if(watch===null||!cur||userPaused||checking||welcoming)return;const p=$('player');if(!playing||p.ended){next()}else if(p.paused&&!needPlay){if(p.currentTime>0&&p.src){p.play().catch(()=>{needPlay=true})}else next()}else if(needPlay&&p.paused){p.play().then(()=>{needPlay=false}).catch(()=>{})}}
async function keepAwake(){try{if('wakeLock' in navigator)wake=await navigator.wakeLock.request('screen')}catch(e){}}
$('start').onclick=()=>{if(!navigator.geolocation){$('status').textContent='This browser has no location. Pick a town instead.';return}
 $('status').textContent='Asking for location...';keepAwake();$('player').play().catch(()=>{});$('player').pause();
 if(watch!==null)navigator.geolocation.clearWatch(watch);
 startWatch();lastFix=Date.now();if(!window.__wd)window.__wd=setInterval(()=>{if(watch===null)return;if(Date.now()-lastFix>90000){lastFix=Date.now();startWatch()}if(Date.now()-lastFix>9000&&Date.now()-lastPoll>9000&&navigator.geolocation){lastPoll=Date.now();navigator.geolocation.getCurrentPosition(onPos,()=>{},{enableHighAccuracy:true,maximumAge:0,timeout:8000})}guard()},5000);$('start').textContent='Drive mode on'};
function startWatch(){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=navigator.geolocation.watchPosition(onPos,e=>{$('status').textContent='Location blocked ('+e.message+'). Pick a town below, or allow location for this site in Settings.'},{enableHighAccuracy:true,maximumAge:5000})}
document.addEventListener('visibilitychange',()=>{const pp=$('player');if(document.visibilityState==='visible'&&playing&&pp.paused&&!pp.ended&&!userPaused&&pp.currentTime>0)pp.play().catch(()=>{});if(document.visibilityState==='visible'&&watch!==null){keepAwake();guard()}});
$('pick').onchange=e=>{const t=town(e.target.value);if(t){cur=null;setTown(t,false)}};
$('player').addEventListener('timeupdate',hl);$('skip').onclick=next;$('player').addEventListener('ended',()=>{errRun=0;if(welcoming){welcoming=false;next();return}afterStory()});$('player').addEventListener('pause',()=>{const p=$('player');if(document.visibilityState!=='visible'&&!p.ended&&!userPaused&&!welcoming)setTimeout(()=>{if(p.paused&&!p.ended&&!userPaused)p.play().catch(()=>{needPlay=true})},500);if(!p.ended&&!needPlay&&document.visibilityState==='visible')userPaused=true});$('player').addEventListener('play',()=>{userPaused=false});$('player').addEventListener('error',()=>{if(welcoming){welcoming=false;next();return}if(++errRun<=3)setTimeout(next,1200);else $('status').textContent='Could not load this story. Check your connection.'});
const seekBy=n=>{const p=$('player');if(!p.src)return;const d=isFinite(p.duration)?p.duration:1e9;p.currentTime=Math.max(0,Math.min(d,p.currentTime+n))};
$('back10').onclick=()=>seekBy(-10);$('fwd10').onclick=()=>seekBy(10);
if('mediaSession' in navigator){const ms=navigator.mediaSession;
 const sa=(a,f)=>{try{ms.setActionHandler(a,f)}catch(e){}};
 sa('seekbackward',d=>seekBy(-((d&&d.seekOffset)||10)));sa('seekforward',d=>seekBy((d&&d.seekOffset)||10));sa('previoustrack',()=>seekBy(-10));sa('nexttrack',()=>{if(cur)next()});sa('play',()=>{$('player').play().catch(()=>{})});sa('pause',()=>{$('player').pause()});sa('stop',()=>{$('player').pause()});sa('seekto',d=>{const p=$('player');if(d&&isFinite(d.seekTime))p.currentTime=d.seekTime});const ps=()=>{try{ms.playbackState=$('player').paused?'paused':'playing'}catch(e){}};['play','pause','ended','playing'].forEach(ev=>$('player').addEventListener(ev,ps))}
document.addEventListener('play',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('storyvid')){const p=$('player');if(!p.paused){userPaused=true;p.pause()}}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button.pl');if(!b)return;const id=b.dataset.id;
 for(const t of D.towns){const s=t.stories.find(x=>x.id===id);if(s){let s1=s;if(s.after&&!played.has(s.after)){const f=t.stories.find(x=>x.id===s.after);if(f)s1=f}if(s1.sensitive&&!confirm(s1.sensitive+' Play it anyway?'))return;if(!cur||cur.key!==t.key){cur=t;$('pick').value=t.key}play(s1,t,true);if(s1!==s)$('status').textContent='Part one plays first, then part two.';break}}});
fetch('bounds.json').then(r=>r.json()).then(b=>{B=b}).catch(()=>{});fetch('data.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{D=d;
 $('pick').innerHTML+=[...D.towns].sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<option value="${t.key}">${esc(t.name)}</option>`).join('');
 $('towns').innerHTML=[...D.towns].sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<details><summary>${esc(t.name)} (${t.stories.length})</summary><button class="pl sv" data-k="${t.key}">Save this town offline</button><ul>${t.stories.map(s=>`<li>${esc(s.title)} ${plb(s)}<div class="small src">Sources: ${srcs(s)}</div>${rd(s)}${vid(s)}</li>`).join('')}</ul></details>`).join('')});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update());let rl=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{const pl=document.getElementById('player');if(rl&&!window.__rl&&!(pl&&!pl.paused&&!pl.ended)){window.__rl=1;location.reload()}rl=true})}

async function saveIds(ids,label){const c=await caches.open('ra-audio');let n=0,fail=0;$('dlstat').textContent=label+': 0/'+ids.length;
 for(const id of ids){const u=au(id);try{if(!(await c.match(u))){const r=await fetch(u);if(r.ok)await c.put(u,r);else fail++}}catch(e){fail++}n++;$('dlstat').textContent=label+': '+n+'/'+ids.length}
 $('dlstat').textContent=label+': saved '+(n-fail)+' of '+n+' stories';try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return fail}
$('dlall').onclick=()=>D&&saveIds(D.towns.flatMap(t=>t.stories.map(s=>s.id)),'All stories');
document.addEventListener('click',e=>{const b=e.target.closest('button.sv,#saveCur');if(!b||!D)return;const t=town(b.dataset.k);if(t)saveIds(t.stories.map(s=>s.id),t.name)});

;(function(){const c=document.getElementById('heavyTog');if(!c)return;c.checked=heavyOn;c.addEventListener('change',()=>{heavyOn=c.checked;try{localStorage.setItem('ra_heavy',heavyOn?'1':'0')}catch(e){}document.getElementById('heavyNote').textContent=heavyOn?'On: heavier stories play with the rest. Each starts with a listener discretion warning.':'Off: heavier stories are skipped. You can still tap one to play it.';if(cur){buildQueue(cur);if(heavyOn&&(!playing||$('player').ended)&&queue.length)play(queue[0],cur)}});document.getElementById('heavyNote').textContent=heavyOn?'On: heavier stories play with the rest. Each starts with a listener discretion warning.':'Off: heavier stories are skipped. You can still tap one to play it.'})();
