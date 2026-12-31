(() => {
'use strict';
const host=document.getElementById('oyun'), root=host.attachShadow({mode:'open'});
const art=new URL('../img/oyun/geri-donusum-fabrikasi.webp',document.currentScript.src);
root.innerHTML=`<style>
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
main{height:clamp(530px,75cqw,780px);position:relative;overflow:hidden;border-radius:18px;background:#073944 url("${art}") center/cover;color:white;font:800 clamp(14px,2.2cqw,23px)/1.25 Nunito,Arial,sans-serif;user-select:none}
main:fullscreen,main.wide{width:100%;height:100dvh;border-radius:0}
.wide{position:fixed;inset:0;z-index:99999}
button{font:inherit;cursor:pointer;color:white;border:2px solid #97e9dc77;border-radius:15px;padding:.6em .9em;background:linear-gradient(#166578,#083643);box-shadow:inset 0 2px #ffffff36,0 4px #032434,0 6px 9px #03232d55;touch-action:manipulation}
button:disabled{filter:grayscale(.8);opacity:.7;cursor:default}
button:enabled:hover,button:focus-visible,.over{filter:brightness(1.22);outline:2px solid #ffe881}
button:active{translate:0 2px}
.gold{background:linear-gradient(#ffe978,#ffad26);color:#452b12;border-color:#fff0a7;box-shadow:0 5px #a54b12,0 9px 16px #001f33aa}
#full{position:absolute;right:9px;top:8px;z-index:8;padding:7px;line-height:0}
section{height:100%;overflow:auto;background:linear-gradient(90deg,#002939fa,#00384bca 40%,transparent 85%);padding:6%;display:flex;flex-direction:column}
article{margin:auto 0;width:fit-content;max-width:100%}
h1,h2,p{margin:0 0 .6em}
h1{font-size:clamp(34px,min(8cqw,10vh),98px);letter-spacing:-.045em;line-height:1;text-shadow:0 4px #073744,0 7px 16px #001e31}
strong{color:#ffdb59}small{display:block;color:#affce6;margin:.4em 0}
nav,header{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.panel{background:#032738be;padding:5%}
.panel article{margin:auto;background:linear-gradient(140deg,#125767f7,#052a3dfc);padding:4%;border:2px solid #6ddac3;border-radius:24px;box-shadow:0 10px 30px #012635;width:min(100%,780px)}
.route{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;background:linear-gradient(#ffda77,#ffda77) center 25%/80% 5px no-repeat,linear-gradient(#ffda77,#ffda77) center 77%/80% 5px no-repeat,linear-gradient(#ffda77,#ffda77) 91% center/5px 55% no-repeat;margin:1em 0}
.route button{padding:.45em 0;border-radius:40%;font-size:1.15em}
.route small{font-size:.6em;margin:0;color:#ffd442;text-shadow:0 1px 2px #52370a}
.row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:.55em 0;border-top:1px solid #ffffff33}
.row button{white-space:nowrap}
#play{display:grid;height:100%;grid-template-rows:auto auto 1fr auto 24%;background:linear-gradient(#06384411,#07374366 46%,#092f42 85%);touch-action:none}
header{background:#04293df2;padding:9px 55px 9px 10px;gap:.65em;font-size:.93em}
header button{margin-left:auto;padding:6px}
meter{width:5em;vertical-align:middle}
#info{background:#063745ed;text-align:center;padding:6px;font-size:.91em;color:#fff4c5;min-height:3.3em;display:grid;place-items:center}
#floor{position:relative;display:flex;flex-direction:column;justify-content:space-evenly;min-height:0;background:linear-gradient(90deg,#00273685,transparent 22%,transparent 78%,#00273685)}
.lane{height:min(39%,145px);position:relative;background:repeating-linear-gradient(90deg,#102538 0 3px,#385165 4px,#62778a 7px,#354b61 39px,#213343 41px);border-block:5px solid #91abba;box-shadow:0 -5px #233946,0 7px #223548,0 11px #f59c31,0 18px 12px #001527ac,inset 0 10px 18px #00142698}
.lane:before,.lane:after{content:"";position:absolute;top:-10%;height:120%;width:7%;background:repeating-linear-gradient(135deg,#ffb42e 0 9px,#222f40 10px 18px);border:4px solid #b3ced1;border-radius:9px;box-shadow:0 5px 0 #041f2a}
.lane:after{right:0}
.motor{position:absolute;right:0;top:-12%;height:124%;width:8%;z-index:2;background:linear-gradient(90deg,#eb7520,#ffcf5d 45%,#c96321);border:2px solid #653c29;box-shadow:inset 0 4px #ffe5a6,0 5px #242d37;border-radius:9px;display:grid;place-items:center;overflow:hidden}
.motor svg{width:95%;max-height:100%}
.motor i{position:absolute;bottom:5%;height:6%;width:52%;background:#78ffff;box-shadow:0 0 8px cyan}
.jam .motor i{background:#ff3737;box-shadow:0 0 8px red}
.press:after{content:"";position:absolute;top:0;width:85%;height:23%;background:linear-gradient(#d6ebf0,#526878);border-bottom:4px solid #213444;animation:stamp 1.5s infinite ease-in-out}
.jam .press:after{animation-play-state:paused}
@keyframes stamp{50%{transform:translateY(85%)}}
.wheel{position:absolute;bottom:-13px;width:23px;height:23px;border:3px solid #20394b;border-radius:50%;background:radial-gradient(#153245 18%,transparent 20%),repeating-conic-gradient(#d3e8ed 0 45deg,#536f81 45deg 90deg);z-index:1}
.item{position:absolute;top:46%;translate:-50% -50%;width:clamp(45px,11cqw,107px);height:max(44px,115%);padding:0;border:none;background:none;box-shadow:none;z-index:3;touch-action:none}
.item svg{height:100%;width:100%;filter:drop-shadow(0 5px 3px #00121cbf)}
.item.pick{z-index:6;filter:drop-shadow(0 0 5px #ffed52);outline:3px dashed gold}
#bins{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:1%;padding:1.4% 2% 2%;background:repeating-linear-gradient(120deg,#0c3445 0 25px,#123e50 26px 50px)}
.bin{min-height:0;padding:0;border:3px solid #cbeced9c;background:linear-gradient(105deg,#fff5,transparent 35%,#0004),var(--c);box-shadow:inset 0 -7px #00192555,0 5px #011824;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;text-shadow:0 2px 3px #001423;font-size:clamp(12px,2.1cqw,24px)}
.bin:before{content:"";width:80%;height:14%;background:#061c28;border-radius:8px;box-shadow:0 2px #ffffff99,inset 0 4px #000}
.bin svg{height:44%;width:70%}
.bin b{background:#032336bd;padding:1px 6px;border-radius:6px}
#strip{background:#062e3fda;display:flex;justify-content:space-around;padding:5px;font-size:.86em}
.flash{animation:pulse .45s}
@keyframes pulse{50%{filter:brightness(1.8);transform:scale(.93)}}
.pop{position:absolute;pointer-events:none;font-size:1.4em;text-shadow:0 2px 4px #00141c;color:#ffeb68;z-index:7}
@container(max-width:540px){
#bins{grid-template-columns:repeat(var(--m),1fr);gap:5px;padding:5px}
#play.many{grid-template-rows:auto auto 1fr auto 32%}
section{padding:15px}.panel article{padding:14px}.route{gap:5px}
button{padding:.58em}header{gap:6px}meter{width:3em}
}
@media(max-height:500px){main:fullscreen,main.wide{font-size:13px}#play.many{grid-template-rows:auto auto 1fr auto 24%}#bins{grid-template-columns:repeat(var(--n),1fr);padding:4px}#info{min-height:2em;padding:2px}#strip{padding:2px}.bin svg{height:34%}}
</style><main><div id="view" style="height:100%"></div><button id="full" aria-label="Tam ekranı aç veya kapat"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14" stroke="white" stroke-width="3" fill="none"/></svg></button></main>`;
const $=s=>root.querySelector(s), view=$('#view'), main=$('main');
$('#full').onclick=async()=>{
 if(document.fullscreenElement) return document.exitFullscreen();
 if(!main.classList.contains('wide') && main.requestFullscreen){
   try{await main.requestFullscreen();return}catch{}
 }
 main.classList.toggle('wide');
};
// Her çift aynı malzemenin iki farklı örneği.
const types=[
 ['Kâğıt','#2788e2','Kuru kâğıt lifleri yeniden kullanılabilir. Yemek artıkları lifleri kirletir.','Yeni kâğıt'],
 ['Plastik','#ffb022','PET ve plastik ambalajlar, camdan farklı işlemlerle geri kazanılır.','Plastik granül'],
 ['Cam','#13b876','Cam ambalajlar eritilerek yeni cam ürünlere dönüştürülebilir.','Cam hamuru'],
 ['Metal','#8b99af','Metal ambalajlar eritilip yeniden şekillendirilebilir.','Metal külçe'],
 ['Organik','#a76239','Meyve artıkları kompostta mikroorganizmalarla ayrışır.','Kompost'],
 ['Özel','#dc4162','Atık piller zararlı maddeler içerebilir. Ayrı pil toplama kutusuna verilir.','Pil toplama']
];
const drawings=[
 ['Gazete',`<path fill="#d2dee7" d="M8 19H65V70H8Z"/><path fill="#fffbee" d="M15 10H72V63L65 70H15Z"/><path fill="#539db5" d="M21 30H42V49H21Z"/><path d="M21 20H65M48 32H65M48 40H65M48 48H65M21 56H65" stroke-width="4"/>`],
 ['Karton kutu',`<path fill="#eeaa57" d="M7 22L42 8L74 21V57L39 73L7 58Z"/><path fill="#bf6932" d="M39 36L74 21V57L39 73Z"/><path fill="#ffdb90" d="M7 22L42 8L74 21L39 36Z"/><path fill="#fff2c1" d="M20 17L30 13L62 26V41L52 46V30Z"/>`],
 ['PET şişe',`<path fill="#7de5ff" d="M31 12H49V20Q65 29 57 39Q62 44 57 51Q65 77 40 72Q15 77 23 51Q18 44 23 39Q15 29 31 20Z"/><path fill="#126ac3" d="M29 5H51V15H29ZM22 36H58V52H22Z"/><path stroke="white" stroke-width="5" d="M31 29L29 32M30 57V64"/>`],
 ['Plastik deterjan şişesi',`<path fill="#ff9145" d="M24 14H43V21Q68 20 67 46V66Q67 72 58 72H21Q13 72 14 62V37Z"/><path fill="#18394a" d="M49 31Q60 32 59 46H48Z"/><path fill="#38cbd4" d="M22 6H45V17H22ZM16 44H43V64H16Z"/>`],
 ['Cam şişe',`<path fill="#27bd7b" d="M32 6H48V13H46V29Q59 34 59 43V68Q59 75 21 70V43Q21 34 34 29V13H32Z"/><path fill="#fff6bd" d="M22 44H58V61H22Z"/><path stroke="#beffdc" stroke-width="4" d="M39 16V30L30 39M30 64V67"/>`],
 ['Kapaksız cam kavanoz',`<path fill="#abf9e4" d="M18 15H62V25L68 34V66Q40 76 12 66V34L18 25Z"/><ellipse fill="#428e90" cx="40" cy="15" rx="23" ry="6"/><path d="M18 26H62M13 61Q40 68 67 61"/><path stroke="white" stroke-width="6" d="M23 36V54"/>`],
 ['Konserve kutusu',`<path fill="#c5d3de" d="M14 18H66V64Q40 77 14 64Z"/><ellipse fill="#879eb0" cx="40" cy="18" rx="26" ry="9"/><ellipse fill="#cbdcea" cx="40" cy="18" rx="17" ry="5"/><path d="M15 32Q40 43 65 32M15 42Q40 53 65 42M15 52Q40 63 65 52"/>`],
 ['Alüminyum kutu',`<path fill="#e44536" d="M21 10H59L63 22V61L57 70H23L17 61V22Z"/><ellipse fill="#d5e8eb" cx="40" cy="11" rx="20" ry="6"/><path fill="white" d="M18 45Q40 44 62 22V35Q41 57 18 55Z"/><path stroke="#c3deeb" stroke-width="5" d="M24 67H56"/>`],
 ['Elma koçanı',`<path fill="#ffefbc" d="M16 20H64Q39 40 62 61H18Q40 40 16 20Z"/><path fill="#ff433d" d="M14 24Q12 5 39 14Q68 5 66 24ZM16 58H64Q61 76 40 68Q19 76 16 58Z"/><path fill="#68c436" d="M39 14Q40 1 61 4Q56 16 39 14Z"/><path stroke-width="5" d="M37 37L39 41"/>`],
 ['Muz kabuğu',`<path fill="#ffcc30" d="M33 7L43 6Q41 52 75 44Q70 65 44 55L34 73L29 50Q9 63 5 47Q35 44 33 7Z"/><path fill="#fff49d" d="M35 31Q28 60 8 61Q10 42 35 31Z"/>`],
 ['Atık kalem pil',`<path fill="#dae6ee" d="M33 4H47V14H33Z"/><path fill="#303a59" d="M22 12H58V69Q40 76 22 69Z"/><path fill="#ff9b3b" d="M22 12H58V34H22Z"/><path stroke="white" stroke-width="4" d="M34 23H46M40 17V29M34 60H46"/>`],
 ['Atık blok pil',`<path fill="#cdd6dc" d="M19 9H32V22H19ZM46 6H60V22H46Z"/><path fill="#374761" d="M13 18H67V70H13Z"/><path fill="#ff694d" d="M13 18H67V38H13Z"/><path stroke="white" stroke-width="4" d="M21 28H31M26 23V33M48 28H58"/>`]
];
function icon(i){
 return `<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(${i%2?8:-9} 40 40)" stroke="#132f43" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">${drawings[i][1]}<path d="M26 23V61" stroke="white" opacity=".23" stroke-width="6"/></g></svg>`;
}
const names=['İlk vardiya','Cam iskelesi','Metal atölyesi','İkiz bantlar','Kompost bahçesi','Pil istasyonu','Liman trafiği','Üçüncü hat','Gece sevkiyatı','Temiz körfez','Sonsuz vardiya'];
const machines=[
 ['Hidrolik pres','Her doğru işlemde 2 ek altın',60,1],
 ['Hız regülatörü','Bantlar %18 yavaşlar',120,2],
 ['Arıtma ünitesi','Her doğru işlem 2 ek kirlilik giderir',160,3],
 ['Optik ayırıcı','Kaçan her dördüncü atığı doğru hatta yollar',210,5]
];
const key='fen-fabrika-v1';
let data={coins:0,stars:Array(10).fill(0),best:Array(11).fill(0),gear:[],total:0,chain:0},saved=true;
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{saved=false}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{saved=false}}
const unlocked=()=>data.stars.filter(Boolean).length;
const btn=(label,action,cls='',off=false)=>`<button data-go="${action}" class="${cls}" ${off?'disabled':''}>${label}</button>`;
const stars=n=> '★'.repeat(n)+'☆'.repeat(3-n);
let game,active=false,drag,selected,frame,last;
function clearHand(){
 if(drag){drag.el.style.transform='';drag.el.style.pointerEvents=''}
 drag=null;selected?.el.classList.remove('pick');selected=null;
 root.querySelector('.over')?.classList.remove('over');
}
function screen(html,home=false){
 active=false;cancelAnimationFrame(frame);clearHand();
 view.innerHTML=`<section class="${home?'':'panel'}"><article>${html}${saved?'':'<p>Kayıt kapalı. İlerleme bu oturumda saklanır.</p>'}</article></section>`;
}
function home(){
 screen(`<small>KÖRFEZ • TESİS 01</small><h1>Geri<br>Dönüşüm<br><strong>Fabrikası</strong></h1>
 <nav>${btn('Oyuna başla','map','gold')}${btn('Nasıl oynanır?','help')}</nav>`,true);
}
function map(){
 let n=unlocked();
 screen(`<h2>Körfez haritası</h2><strong>${data.coins} altın · ${data.stars.reduce((a,b)=>a+b,0)} / 30 ★</strong>
 <div class="route">${[0,1,2,3,4,9,8,7,6,5].map(i=>btn((i+1)+'<small>'+stars(data.stars[i])+'</small>','level'+i,i===n?'gold':'',i>n)).join('')}</div>
 <p>${btn(n===10?'Sonsuz vardiya':'Sonsuz mod · 10 bölümü bitir','level10','gold',n<10)}</p>
 <nav>${btn('Atölye','shop')}${btn('Başarımlar','awards')}${btn('Giriş','home')}</nav>`);
}
function shop(){
 screen(`<h2>Atölye · <strong>${data.coins} altın</strong></h2>${machines.map(([name,desc,cost,min],i)=>{
 let owned=data.gear.includes(i),locked=unlocked()<min;
 return `<div class="row"><div>${name}<small>${desc}</small></div>${btn(owned?'Kuruldu':locked?min+'. bölümü bitir':cost+' altın','buy'+i,'gold',owned||locked||cost>data.coins)}</div>`
 }).join('')}${btn('Harita','map')}`);
}
function awards(){
 screen(`<h2>Başarımlar</h2>${[['Usta eller',data.chain,10],['Kaynak koruyucu',data.total,100],['Mühendis',data.gear.length,4],['Körfez kahramanı',unlocked(),10],['Kusursuz tesis',data.stars.filter(s=>s===3).length,10]].map(([name,n,t])=>`<div class="row">${name}<strong>${n>=t?'Kazanıldı':n+' / '+t}</strong></div>`).join('')}<p>En uzun seri · ${data.chain}<br>Sonsuz rekor · ${data.best[10]} puan</p>${btn('Harita','map')}`);
}
function brief(i){
 const count=Math.min(6,i+2), lanes=i>=7?3:i>=3?2:1;
 game={i,count,lanes,target:i===10?Infinity:7+i*2,goal:3+Math.floor(i/2),items:[],bag:[],good:0,bad:0,score:0,income:0,combo:0,peak:0,dirt:35,wait:0,stop:0,time:0,missed:0};
 screen(`<h2>${names[i]}</h2><strong>${lanes} bant · Rekor ${data.best[i]} puan</strong>
 <p>${i===10?'Kirlilik %100 olana kadar üret. Her 10 doğru işlemde tempo artar.':`★ ${game.target} atığı doğru ayır.<br>★★ Ayrıca ${game.goal} doğruyu art arda yap.<br>★★★ Hiç hata yapmadan tamamla.`}</p>
 <p>Hatlar · ${types.slice(0,count).map(t=>t[0]).join(' / ')}</p>
 <small>Atığı seçip hazneye dokun veya sürükle. Kirlilik %100 olursa tesis kapanır.</small>
 <nav>${btn('Bandı çalıştır','start','gold')}${btn('Harita','map')}</nav>`);
}
function play(){
 const g=game;
 view.innerHTML=`<div id="play" class="${g.count>3?'many':''}">
 <header><strong id="goal"></strong><span id="coins"></span><span>Kirlilik <meter min="0" max="100" low="45" high="75" optimum="0"></meter> <b id="dirt"></b></span>${btn('Duraklat','pause')}</header>
 <div id="info" aria-live="polite"></div>
 <div id="floor" style="background-color:${g.i===8?'#12143788':'transparent'}">
 ${Array.from({length:g.lanes},()=>`<div class="lane"><div class="motor ${data.gear.includes(0)?'press':''}"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#123548" stroke="#e1ebec" stroke-width="4"/>${Array.from({length:6},(_,k)=>`<path transform="rotate(${60*k} 30 30)" d="M30 30Q11 20 27 9Q38 8 30 30" fill="#32d8ce"/>`).join('')}<circle cx="30" cy="30" r="7" fill="#b0dfef" stroke="#134055" stroke-width="3"/></svg><i></i></div>${Array.from({length:8},(_,j)=>`<i class="wheel" style="left:${7+j*12}%"></i>`).join('')}</div>`).join('')}</div>
 <div id="strip"><span id="score"></span><span id="combo"></span><span>${data.gear.map(i=>['Pres','Fren','Arıtma','Optik'][i]).join(' · ')||'Hat '+g.lanes}</span></div>
 <div id="bins" style="--n:${g.count};--m:${g.count===4?2:g.count>4?3:g.count}">${types.slice(0,g.count).map(([name,color],i)=>`<button class="bin" data-bin="${i}" style="--c:${color}">${icon(i*2)}<b>${name}</b></button>`).join('')}</div></div>`;
 g.belts=[...root.querySelectorAll('.lane')];g.wheels=[...root.querySelectorAll('.wheel,.motor svg')];
 g.belts.forEach(b=>b.style.height=(g.lanes===1?48:g.lanes===2?33:23)+'%');
 for(const x of g.items) mount(x);
 update();if(g.stop)say(g.message,true,g.stop+.5);else say('Atığı seç, sonra doğru hazneye dokun.',false,4);
 active=true;last=performance.now();frame=requestAnimationFrame(tick);
}
function update(){
 const g=game;
 $('#goal').textContent=g.i===10?'Sonsuz · '+g.good:`${g.good} / ${g.target}`;
 $('#coins').textContent=data.coins+' altın';
 $('meter').value=g.dirt;$('#dirt').textContent='%'+g.dirt;
 $('#score').textContent=g.score+' puan';
 $('#combo').textContent='Seri '+g.combo+(g.i===10?'':' / '+g.goal);
 $('#floor').style.backdropFilter=`saturate(${1.25-g.dirt/100})`;
}
function say(message,error=false,duration=2){
 const el=$('#info');el.textContent=message;el.style.color=error?'#ffbcaa':'#c8ffdf';game.note=duration;
}
function choose(x){
 clearHand();selected=x;x.el.classList.add('pick');say(drawings[x.id][0]+' · Hangi hazne?',false,3);
}
function mount(x){
 const el=document.createElement('button');x.el=el;
 el.className='item';el.setAttribute('aria-label',drawings[x.id][0]);el.innerHTML=icon(x.id);
 el.style.left=x.pos+'%';game.belts[x.line].append(el);
 el.onclick=e=>{if(!e.detail && active && !game.stop)choose(x)};
 el.onpointerdown=e=>{
   if(!active||game.stop||drag||e.button!==0)return;
   choose(x);el.setPointerCapture(e.pointerId);
   drag={el,id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 el.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   el.style.transform=`translate(${e.clientX-drag.x}px,${e.clientY-drag.y}px)`;
   el.style.pointerEvents='none';
   const target=root.elementFromPoint(e.clientX,e.clientY)?.closest('.bin');
   root.querySelector('.over')?.classList.remove('over');target?.classList.add('over');
 };
 el.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   el.style.pointerEvents='none';
   const target=root.elementFromPoint(e.clientX,e.clientY)?.closest('.bin');
   root.querySelector('.over')?.classList.remove('over');
   el.style.transform='';el.style.pointerEvents='';drag=null;
   if(target) processItem(x,+target.dataset.bin);
 };
 el.onpointercancel=()=>{el.style.pointerEvents='';clearHand()};
}
function spawn(){
 const g=game;
 const free=g.belts.map((_,i)=>i).filter(i=>!g.items.some(x=>x.line===i&&x.pos<30));
 if(!free.length)return;
 if(!g.bag.length)g.bag=Array.from({length:g.count},(_,i)=>i);
 const type=g.bag.splice(Math.floor(Math.random()*g.bag.length),1)[0];
 const x={line:free[Math.floor(Math.random()*free.length)],id:type*2+Math.floor(Math.random()*2),pos:9,speed:.85+Math.random()*.3};
 g.items.push(x);mount(x);
 const phase=g.i===10?Math.floor(g.good/10):0;
 g.wait=Math.max(.65,2.65-g.i*.145-phase*.07)*(.8+Math.random()*.4);
}
function tick(now){
 if(!active)return;
 const g=game,dt=Math.min(.08,(now-last)/1000);last=now;
 $('#floor').classList.toggle('jam',g.stop>0);
 if(g.stop>0)g.stop=Math.max(0,g.stop-dt);
 else{
   g.time+=dt;g.wait-=dt;
   if(g.wait<=0)spawn();
   const pace=(8+g.i*1.15+(g.i===10?Math.min(18,Math.floor(g.good/10)*1.5):0))*(data.gear.includes(1) ? .82 : 1);
   g.offset=(g.offset||0)+dt*pace*5;
   g.belts.forEach((b,i)=>b.style.backgroundPositionX=g.offset*(1+i*.12)+'px');
   g.wheels.forEach(w=>w.style.transform=`rotate(${g.offset*4}deg)`);
   const fronts=[];
   for(const x of [...g.items]){
     if(drag?.el!==x.el)x.pos=Math.min(fronts[x.line]??100,x.pos+dt*pace*x.speed*(1+x.line*.12));
     fronts[x.line]=x.pos-18;x.el.style.left=x.pos+'%';
     if(x.pos>=94){
       processItem(x,-1);
       if(!active)return;
       if(g.stop)break;
     }
   }
 }
 if((g.note-=dt)<=0)say(selected?drawings[selected.id][0]:names[g.i]+' · '+g.lanes+' bant',false,2);
 frame=requestAnimationFrame(tick);
}
function processItem(x,bin){
 const g=game,type=Math.floor(x.id/2);
 if(!active||g.stop||!g.items.includes(x))return;
 const auto=bin<0&&++g.missed%4===0&&data.gear.includes(3);
 if(auto)bin=type;
 if(selected===x||bin!==type)clearHand();
 x.el.remove();g.items.splice(g.items.indexOf(x),1);
 const good=type===bin;
 if(good){
   g.good++;g.combo++;g.peak=Math.max(g.peak,g.combo);
   data.chain=Math.max(data.chain,g.combo);data.total++;
   const amount=5+Math.min(5,Math.floor(g.combo/3))+(data.gear.includes(0)?2:0);
   g.income+=amount;data.coins+=amount;g.score+=100+Math.min(10,g.combo)*10;
   g.dirt=Math.max(0,g.dirt-(data.gear.includes(2)?5:3));
   say((auto?'Optik ayırıcı · ':'')+types[type][3]+' · +'+amount+' altın');
   const box=root.querySelector('[data-bin="'+bin+'"]');
   box.classList.remove('flash');void box.offsetWidth;box.classList.add('flash');
   const pop=document.createElement('span');pop.className='pop';pop.textContent='+'+amount;
   pop.style.left=box.offsetLeft+box.offsetWidth*.3+'px';pop.style.top=box.offsetTop+'px';main.append(pop);
   pop.animate([{transform:'translateY(0)'},{transform:'translateY(-65px)',opacity:0}],{duration:790}).onfinish=()=>pop.remove();
 }else{
   g.bad++;g.combo=0;g.dirt=Math.min(100,g.dirt+(type===5?26:18));g.stop=2.8;
   g.message=(bin<0?'Kaçtı':'Hat durdu')+' · '+drawings[x.id][0]+' → '+types[type][0]+'. '+types[type][2];
   say(g.message,true,3.6);
   $('#floor').animate([{backgroundColor:'#ff351d99'},{backgroundColor:'transparent'}],500);
 }
 data.best[g.i]=Math.max(data.best[g.i],g.score);
 save();update();
 if(g.good>=g.target||g.dirt>=100)finish();
}
function finish(){
 const g=game,win=g.good>=g.target;
 const n=win?(g.bad===0?3:g.peak>=g.goal?2:1):0;
 if(win){data.stars[g.i]=Math.max(n,data.stars[g.i]);save()}
 screen(`<h2>${win?'Vardiya tamamlandı':'Tesis durdu'} <strong>${win?stars(n):''}</strong></h2>
 <p>${win?(g.i===9?'Sonsuz vardiya açıldı.':'Sonraki durak · '+names[g.i+1]):g.message}</p>
 <p>${g.good} doğru · ${g.bad} hata · En iyi seri ${g.peak}<br>Kirlilik %35 → %${g.dirt} · +${g.income} altın<br>${g.score} puan · Rekor ${data.best[g.i]}</p>
 <nav>${win?btn('Devam','level'+(g.i+1),'gold'):''}${btn('Tekrar','level'+g.i)}${btn('Atölye','shop')}${btn('Harita','map')}</nav>`);
}
function pause(){
 if(active)screen(`<h2>Üretim beklemede</h2><p>${game.stop?game.message:names[game.i]}</p><small>Haritaya dönersen bu vardiya sona erer. Kazancın korunur.</small><nav>${btn('Sürdür','resume','gold')}${btn('Harita','map')}</nav>`);
}
view.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.bin!==undefined){
   if(active&&!game.stop){if(selected)processItem(selected,+b.dataset.bin);else say('Önce banttaki atığa dokun.')}
   return;
 }
 const a=b.dataset.go;if(!a)return;
 if(a.startsWith('level'))return brief(+a.slice(5));
 if(a.startsWith('buy')){
   const i=+a.slice(3);
   if(!data.gear.includes(i)&&data.coins>=machines[i][2]&&unlocked()>=machines[i][3]){
     data.coins-=machines[i][2];data.gear.push(i);save();shop();
   }
   return;
 }
 const actions={home,map,awards,shop,pause,start:play,resume:play,help:()=>screen(`<h2>Vardiya rehberi</h2><p>Banttaki atığı sürükle veya önce atığa, sonra hazneye dokun. Atığın adı üstte görünür.</p><p>Doğru seçim kirliliği 3 puan azaltır. Yanlış veya kaçan atık üretimi durdurur ve kirliliği 18 puan artırır. Pillerde artış 26 puandır.</p><p>Seri yaparak daha fazla kazan. Atölyeden kalıcı makineler al. 4. ve 8. bölümlerde yeni bantlar açılır.</p>${btn('Harita','map','gold')}`)};
 actions[a]?.();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){main.classList.remove('wide');pause()}});
home();
})();
