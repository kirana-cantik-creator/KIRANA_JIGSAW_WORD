const LV=['Beginner','Amateur','Intermediate','Advanced','Expert','Master','Legendary'],COUNTS=[12,24,48,96,144,200,300,500,1000];
const MODES={classic:'Classic',relax:'Relax',time:'Time Challenge',rotate:'Rotation',mystery:'Mystery'};
let pf={xp:0,coins:50,done:[],login:'',daily:'',custom:0},pz=null,cur=null,saved=null,pick={mode:'classic'},paused=false;
const day=()=>new Date().toLocaleDateString('sv'),fmt=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const level=()=>LV[Math.min(6,Math.sqrt(pf.xp/150)|0)];
const back='<button data-a="home">‹ Beranda</button>';
function home(){Sound.music();UI.page(`<img class="hero" src="assets/icons/icon-512.png" alt="Kirana Jigsaw World">
<p>${level()}, ${pf.xp} XP, ${pf.coins} koin</p>
<div class="row">${saved?'<button class="p" data-a="resume">Lanjutkan puzzle</button>':''}<button class="p" data-a="gallery">Main puzzle</button><button data-a="daily">Tantangan harian</button><button data-a="custom">Foto saya</button><button data-a="profile">Profil</button><button data-a="settings">Pengaturan</button></div><p>© KIRANA CANTIK</p>`)}
function gallery(cat){UI.page(`${back}<h2>Pilih gambar</h2><div class="row">${['Semua',...Gallery.cats].map(c=>`<button data-a="cat" data-v="${c}" class="${c==cat?'on':''}">${c}</button>`).join('')}</div>
<div class="grid">${Gallery.list().filter(g=>cat=='Semua'||g.cat==cat).map(g=>`<button class="pic" data-a="pick" data-v="${g.id}"><img src="${Gallery.url(g.id)}" alt="">${g.name}${pf.done.some(d=>d.img==g.id)?' ★':''}</button>`).join('')}</div>`)}
function setup(){UI.page(`${back}<h2>Pilih tingkat</h2><div class="row">${Object.entries(MODES).map(([k,v])=>`<button data-a="mode" data-v="${k}" class="${k==pick.mode?'on':''}">${v}</button>`).join('')}</div><p>Jumlah kepingan:</p><div class="row">${COUNTS.map(n=>`<button class="p" data-a="go" data-v="${n}">${n}</button>`).join('')}</div>`)}
async function play(s,restore){const img=new Image();img.src=s.src||Gallery.url(s.img);await img.decode();
cur=s;paused=false;UI.close();$('#app').hidden=true;$('#game').hidden=false;Sound.music();
pz=new Puzzle($('#cv'),img,s.count,{rotate:s.mode=='rotate',ghost:s.mode!='mystery',onMove(){cur.moves++;persist();hud()},onChange(){persist();hud()}});
if(restore){ // bentuk potongan harus sama seperti saat disimpan
 const shape=s.seed;seeded(shape,()=>Object.assign(pz,Gen.cut(s.count,1200,900)));pz.pieces.forEach((p,i)=>Object.assign(p,s.state[i]));pz.order=s.order;pz.fit()}
else{s.seed=Date.now()%2147483646+1;seeded(s.seed,()=>Object.assign(pz,Gen.cut(s.count,1200,900)));pz.pieces.forEach(p=>Object.assign(p,{x:0,y:0,r:0,l:false}));pz.start();persist()}
$('[data-g=prev]').hidden=s.mode=='mystery'||!Store.settings.preview;$('[data-g=multi]').classList.remove('on');hud()}
function seeded(seed,fn){const old=Math.random;let s=seed;Math.random=()=>(s=s*16807%2147483647)/2147483647;try{fn()}finally{Math.random=old}}
function persist(){if(!pz||!cur)return;cur.state=pz.pieces.map(({x,y,r,l})=>({x,y,r,l}));cur.order=pz.order;saved=cur;Store.set('current',cur);if(pz.pieces.every(p=>p.l))win()}
function hud(){if(!pz||!cur)return;const n=pz.pieces.filter(p=>p.l).length;
$('#hud').textContent=`${n}/${cur.count} (${n*100/cur.count|0}%), ${cur.mode=='relax'?'santai':cur.mode=='time'?'sisa '+fmt(Math.max(0,cur.count*10-cur.time)):fmt(cur.time)}, ${cur.moves} langkah`}
function win(){const s=cur,late=s.mode=='time'&&s.time>s.count*10;let xp=s.count*2,coin=Math.ceil(s.count/4);if(s.mode=='time'&&!late){xp*=2}if(s.mode=='rotate')xp*=2;
if(s.daily&&pf.daily!=day()){coin+=50;pf.daily=day()}
pf.xp+=xp;pf.coins+=coin;if(s.src)pf.custom++;pf.done.push({img:s.img,count:s.count,time:s.time,moves:s.moves});Store.set('profile',pf);
saved=cur=null;pz=null;Store.set('current',null);Sound.play('win');
UI.modal(`<h2>🎉 Selesai! ⭐⭐⭐</h2><img src="${s.src||Gallery.url(s.img)}" alt=""><p>Waktu ${fmt(s.time)}, ${s.moves} langkah.<br>+${xp} XP, +${coin} koin</p><button class="p" data-a="home">Ke beranda</button>`)}
function profile(){const d=pf.done,A=[['Puzzle pertama',d.length>0],['10 puzzle',d.length>=10],['100+ kepingan',d.some(x=>x.count>=100)],['1000 kepingan',d.some(x=>x.count==1000)],['Foto sendiri',pf.custom>0]];
UI.page(`${back}<h2>Profil</h2><p>${level()}, ${pf.xp} XP, ${pf.coins} koin<br>${d.length} puzzle selesai, ${d.reduce((a,x)=>a+x.count,0)} kepingan, ${fmt(d.reduce((a,x)=>a+x.time,0))} bermain</p><h2>Pencapaian</h2>${A.map(([n,ok])=>`<p>${ok?'🏅':'🔒'} ${n}</p>`).join('')}<h2>Album</h2><div class="grid">${[...new Set(d.map(x=>x.img))].filter(i=>i!='custom').map(i=>`<img style="width:100%;border-radius:12px" src="${Gallery.url(i)}" alt="">`).join('')||'<p>Selesaikan satu puzzle untuk mengisi album.</p>'}</div>`)}
function settings(){const s=Store.settings;UI.page(`${back}<h2>Pengaturan</h2><div class="row">${[['music','Musik'],['sfx','Efek suara'],['vib','Getaran'],['dark','Mode gelap'],['preview','Tombol preview']].map(([k,n])=>`<button data-a="tog" data-v="${k}" class="${s[k]?'on':''}">${n}: ${s[k]?'ON':'OFF'}</button>`).join('')}</div>
<p>Volume <input type="range" min="0" max="1" step=".1" value="${s.vol}" oninput="Store.settings.vol=+this.value;Store.save()"></p><button data-a="reset">Hapus semua data</button>`)}
const act={home,gallery:()=>gallery('Semua'),cat:gallery,profile,settings,
pick:v=>{pick={mode:'classic',img:v};setup()},mode:v=>{pick.mode=v;setup()},
go:v=>{const s={img:pick.img,src:pick.src,count:+v,mode:pick.mode,time:0,moves:0};if(s.mode=='mystery'&&!s.src){const l=Gallery.list();s.img=l[Math.random()*l.length|0].id}
const run=()=>play(s);saved?(UI.modal('<p>Puzzle yang belum selesai akan diganti.</p><div class="row"><button class="p" id="ok">Mulai baru</button><button data-a="close">Batal</button></div>'),$('#ok').onclick=run):run()},
daily:()=>{const d=new Date(),n=d.getFullYear()*400+d.getMonth()*31+d.getDate(),l=Gallery.list();pick={img:l[n%l.length].id,mode:'classic'};const s={img:pick.img,count:48,mode:'classic',daily:1,time:0,moves:0};
UI.modal(`<h2>Tantangan ${day()}</h2><img src="${Gallery.url(s.img)}" alt=""><p>48 kepingan. ${pf.daily==day()?'Hadiah hari ini sudah diambil.':'Bonus 50 koin.'}${saved?' Puzzle tersimpan akan diganti.':''}</p><div class="row"><button class="p" id="ok">Mulai</button><button data-a="close">Batal</button></div>`);$('#ok').onclick=()=>play(s)},
custom:()=>$('#file').click(),resume:()=>play(saved,true),close:UI.close,
tog:k=>{Store.settings[k]=!Store.settings[k];Store.save();apply();settings()},
reset:()=>UI.modal('<p>Hapus progres, koin, dan puzzle tersimpan?</p><div class="row"><button class="p" data-a="wipe">Hapus</button><button data-a="close">Batal</button></div>'),
wipe:async()=>{await Store.clear();localStorage.removeItem('kj');location.reload()},
unpause:()=>{paused=false;UI.close()}};
const gm={exit:()=>{persist();pz=null;home()},pause:()=>{paused=true;UI.modal('<h2>Dijeda</h2><button class="p" data-a="unpause">Lanjutkan</button>')},
undo:()=>pz.step(pz.undo,pz.redo),redo:()=>pz.step(pz.redo,pz.undo),rot:()=>pz.rotate([...pz.sel]),
multi:b=>{pz.multi=!pz.multi;if(!pz.multi)pz.sel.clear();b.classList.toggle('on',pz.multi);pz.draw()},sort:()=>pz.sort(),
hint:()=>{if(cur.mode!='relax'){if(pf.coins<5)return UI.modal('<p>Petunjuk perlu 5 koin.</p><button data-a="close">Tutup</button>');pf.coins-=5;Store.set('profile',pf)}pz.hint()},
prev:()=>UI.modal(`<img src="${pz.img.src}" alt=""><p></p><button data-a="close">Tutup</button>`),in:()=>pz.zoom(1.3),out:()=>pz.zoom(.77),fit:()=>pz.fit()};
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g){if(pz)gm[b.dataset.g](b)}else if(b.dataset.a){if(['home','wipe'].includes(b.dataset.a))UI.close();if(['gallery','profile','settings'].includes(b.dataset.a))history.pushState(1,'');act[b.dataset.a](b.dataset.v)}});
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const m=await createImageBitmap(f),c=document.createElement('canvas');c.width=1200;c.height=900;const k=Math.max(1200/m.width,900/m.height);c.getContext('2d').drawImage(m,(1200-m.width*k)/2,(900-m.height*k)/2,m.width*k,m.height*k);pick={mode:'classic',img:'custom',src:c.toDataURL('image/jpeg',.88)};setup()}catch(x){UI.modal('<p>Foto tidak bisa dibuka. Coba JPG atau PNG.</p><button data-a="close">Tutup</button>')}e.target.value=''};
history.pushState(1,'');addEventListener('popstate',()=>{UI.close();if(pz){persist();pz=null}home();history.pushState(1,'')});
setInterval(()=>{if(pz&&cur&&!paused&&$('#modal').hidden&&!document.hidden){cur.time++;hud();if(cur.time%5==0)persist()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();Sound.music()});
addEventListener('resize',()=>pz&&pz.resize());
function apply(){document.body.classList.toggle('dark',Store.settings.dark);Sound.music()}
(async()=>{Store.load();apply();await Store.open();pf=Object.assign(pf,await Store.get('profile'));saved=await Store.get('current')||null;home();
if(pf.login!=day()){pf.login=day();pf.coins+=20;Store.set('profile',pf);home();UI.modal('<h2>Hadiah harian</h2><p>+20 koin</p><button class="p" data-a="close">Ambil</button>')}
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{})})();
