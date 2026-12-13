(()=>{
'use strict';
// SI units. Each member is a damped axial spring with lumped mass.
// Deck bending uses a simple supported span estimate under each axle.
const materials=[
 {name:'Yol',cost:30,rho:48,EA:8500000,t:180000,c:155000,max:4,color:'#44546a'},
 {name:'Ahşap',cost:12,rho:16,EA:3800000,t:68000,c:50000,max:4.5,color:'#dc8b37'},
 {name:'Çelik',cost:32,rho:38,EA:18000000,t:320000,c:270000,max:5,color:'#439fc6'},
 {name:'Halat',cost:8,rho:6,EA:6200000,t:140000,c:0,max:8,color:'#cf4872'}
];
const regions=['Yeşil Vadi','Şelaleler Diyarı','Kızıl Kanyon','Karlı Dağlar','Tropikal Adalar','Geleceğin Şehri'];
const fleet=['Otomobil','Otobüs','Kamyon'];
// Span, vehicle, mass, budget, auxiliary fixed joints
const levels=[
 [4,0,850,220,[]],[6,0,950,430,[[3,0]]],[6,0,1100,590,[[3,3]]],[8,0,1200,760,[]],
 [8,1,2400,780,[[4,3]]],[10,0,1350,890,[]],[10,1,2800,1040,[[5,-4]]],[12,1,3100,1290,[]],
 [12,2,3600,1300,[[6,3]]],[14,1,3400,1570,[]],[14,2,4000,1660,[[0,-3],[14,-3]]],[16,2,4200,2100,[]],
 [14,2,4500,1730,[[7,0]]],[16,1,4000,1900,[[8,-4]]],[16,2,5000,2200,[]],[18,2,5300,2500,[[9,4]]],
 [16,2,5600,2160,[[4,3],[12,3]]],[18,2,5800,2540,[]],[20,1,4600,2700,[[10,0]]],[20,2,6200,2900,[]],
 [18,2,6600,2500,[[0,-4],[18,-4]]],[20,2,7000,2800,[[10,4]]],[22,2,7400,3980,[[11,-5]]],[24,2,7800,4350,[]]
].map(([span,car,mass,budget,pins],i)=>({span,car,mass,budget,pins:[[0,0],[span,0],...pins],zone:i>>2}));
const len=([x,y],[u,v])=>Math.hypot(x-u,y-v),price=es=>es.reduce((n,[a,b,k])=>n+Math.ceil(len(a,b)*materials[k].cost),0);
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),dt=1/800;
function model(level,edges){
 const nodes=new Map();
 function joint([x,y]){
 let key=x+','+y;
 if(!nodes.has(key))nodes.set(key,{x,y,X:x,Y:y,vx:0,vy:0,m:40,fixed:level.pins.some(p=>p.join()===key)});
 return nodes.get(key)
 }
 let members=edges.map(([u,v,k])=>{
 let a=joint(u),b=joint(v),m=materials[k],L=len(u,v);
 a.m+=m.rho*L/2;b.m+=m.rho*L/2;
 return {a,b,L,k,m,stress:0,force:0,broken:false}
 });
 let road=members.filter(e=>!e.k).sort((a,b)=>a.a.X-b.a.X);
 let wheelbase=[1.65,2.75,2.55][level.car];
 return {level,nodes:[...nodes.values()],members,road,wheelbase,x:-wheelbase/2-1.5,y:0,t:0,angle:0,peak:0,drop:0,failed:'',fall:0,done:false,breaks:[]}
}
function advance(s){
 const {level,nodes,members,road,wheelbase}=s;
 s.t+=dt;
 for(let n of nodes){n.fx=0;n.fy=n.m*9.81}
 for(let e of road)e.bend=0;
 if(!s.failed){
 s.x+=dt*2.65;
 let heights=[];
 for(let sign of [-1,1]){
 let x=s.x+sign*wheelbase/2;
 if(x<=0||x>=level.span){heights.push(0);continue}
 let e=road.find(e=>!e.broken&&e.a.x<=x&&e.b.x>=x);
 if(!e){s.failed='gap';break}
 let {a,b,L}=e,u=(x-a.x)/(b.x-a.x),y=a.y+(b.y-a.y)*u;
 let F=level.mass*9.81/2;
 a.fy+=F*(1-u);b.fy+=F*u;
 e.bend+=F*L*u*(1-u);
 heights.push(y);
 if(Math.abs(y)>.85||Math.abs(b.y-a.y)>.42*(b.x-a.x))s.failed='sag'
 }
 if(heights.length===2){s.y=(heights[0]+heights[1])/2;s.angle=Math.atan2(heights[1]-heights[0],wheelbase)}
 }else{
 s.fall+=dt;s.y+=9.81*s.fall*dt;s.angle+=dt*1.4;
 if(s.fall>1.15)s.done=true
 }
 for(let e of members){
 if(e.broken)continue;
 let {a,b,L,m,k}=e,dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||.00001;
 dx/=l;dy/=l;
 let speed=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;
 let f=m.EA*(l-L)/L+speed*1800;
 if(k===3)f=l<L?0:Math.max(0,f);
 e.force=f;
 let limit=f>=0?m.t:m.c*Math.min(1,9/(L*L));
 e.stress=Math.abs(f)/limit+(k===0?e.bend/34000:0);
 s.peak=Math.max(s.peak,e.stress);
 if(e.stress>1){
 e.broken=true;s.breaks.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:s.t,e});continue
 }
 a.fx+=dx*f;a.fy+=dy*f;b.fx-=dx*f;b.fy-=dy*f
 }
 for(let n of nodes)if(!n.fixed){
 n.vx=(n.vx+dt*n.fx/n.m)*.997;n.vy=(n.vy+dt*n.fy/n.m)*.997;
 n.x+=dt*n.vx;n.y+=dt*n.vy;
 if(n.Y===0)s.drop=Math.max(s.drop,Math.abs(n.y));
 }
 if(!s.failed&&s.x-wheelbase/2>level.span+.55)s.done=true
}


const root=document.getElementById('oyun').attachShadow({mode:'open'});
const base=new URL('../img/oyun/',document.currentScript.src);
const src=k=>new URL('kopru-'+k+'.webp',base).href;
function image(k){let i=new Image();i.src=src(k);return i}
const kit=image('kit'),land=image('land'),$=q=>root.querySelector(q);
root.innerHTML=`<style>
:host{display:block;min-width:0}
*{box-sizing:border-box}
#academy{position:relative;height:clamp(570px,82dvh,890px);background:#0b263d;border-radius:20px;overflow:hidden;isolation:isolate;container-type:inline-size;color:#f0faff;font:600 15px/1.4 system-ui;user-select:none}
#academy:fullscreen,#academy.full{position:fixed;inset:0;width:100%;height:100dvh;z-index:9999;border-radius:0}
#main,.mask,.cover{position:absolute;inset:0}
#main{display:flex;flex-direction:column}
.cover{background:linear-gradient(90deg,#061b32de,transparent 82%),linear-gradient(0deg,#03152ab3,transparent 60%),url('${src('ustasi')}') center/cover;display:flex;flex-direction:column;align-items:start;justify-content:center;padding:6%;overflow:auto}
h1,h2,p{margin:0 0 12px}
h1{font-family:system-ui;font-weight:1000;font-style:italic;font-size:clamp(49px,10cqw,115px);letter-spacing:-.065em;line-height:.93;text-shadow:0 5px #173e58,0 8px 18px #031526}
h1 span{color:#ffbf46}small{display:block;font-weight:800;letter-spacing:1.9px;color:#ffce69;margin-bottom:10px}
.cover p{max-width:315px;text-shadow:0 2px 5px #001427;margin:12px 0 20px}
button{cursor:pointer;color:#edf8ff;border:1px solid #91d5fb55;background:linear-gradient(#25516c,#15354d);min-height:43px;border-radius:12px;padding:8px 12px;font:inherit;box-shadow:0 3px 0 #04192d77;touch-action:manipulation}
button:hover{filter:brightness(1.14)}button:active{transform:translateY(2px)}
.gold,.active{color:#162732;background:linear-gradient(#ffe688,#ffad34);border-color:#ffdf83;font-weight:850}
button:disabled{filter:grayscale(1);opacity:.56;cursor:default}
.row,header,footer,.bot,.tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
header,footer{padding:8px 10px;background:linear-gradient(120deg,#0b263d,#103e53)}
header div{margin-right:auto}b,strong{color:#ffd374}header span{display:block;font-size:13px}
footer{justify-content:center}
.tools{justify-content:center}
.tools button{flex:auto;font-size:14px;padding:6px 10px}
.tools em{display:block;height:6px;border-radius:3px;margin-bottom:4px;box-shadow:inset 0 1px #ffffff88}
#site{flex:1;min-height:110px;position:relative;overflow:hidden}
canvas{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
.zoom{position:absolute;top:8px;right:8px;display:flex;gap:4px}.zoom button{font-size:19px;min-width:41px;padding:5px}
.bot{flex-wrap:nowrap;background:#071f32;padding:6px 10px;font-size:14px;min-height:65px}
.bot i{display:block;flex:none;width:56px;height:56px;background:url('${src('kit')}') 50% 50%/300% 300%;animation:hoverbot 2s ease-in-out infinite alternate}
@keyframes hoverbot{to{transform:translateY(-4px)}}
.mask{background:#05172fcc;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;padding:10px;backdrop-filter:blur(4px)}
article{width:min(620px,100%);max-height:100%;overflow:auto;padding:20px;background:linear-gradient(145deg,#164862,#0a233b);border:1px solid #99dfff77;border-radius:22px;box-shadow:0 16px 44px #03172d;animation:rise .23s}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
article .bot{border-radius:13px;margin:12px 0}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.zone{border-radius:14px;overflow:hidden;background:#092135;padding-bottom:9px}
.zone div:first-child{height:70px;display:flex;align-items:end;padding:6px 10px;text-shadow:1px 2px 4px black;margin-bottom:6px}
.zone .row{justify-content:center;gap:4px}
.zone button{min-width:44px;font-size:14px;padding:4px 6px}
.zone span{display:block;font-size:11px;color:#ffce56;letter-spacing:-1px}
.close{float:right;margin-left:7px}
.stars{font-size:42px;color:#ffcc54;text-shadow:0 3px #b56821}
#readout{position:absolute;top:8px;left:8px;padding:6px 10px;border-radius:9px;background:#051a2ed9;pointer-events:none;font-size:13px}
@container(max-width:570px){.grid{grid-template-columns:1fr}.cover{justify-content:end;background-position:60% center}.cover p{background:#041f348f;border-radius:9px;padding:7px}.cover small{background:#08243ec9;padding:5px}button{font-size:13px;padding:6px 8px}header,footer{gap:4px;padding:5px}header div{width:100%;font-size:14px}header span{display:inline;margin-left:5px;font-size:12px}.bot{font-size:13px;padding:4px 6px}.bot i{width:43px;height:43px}.tools{gap:4px;width:100%}.tools button{padding:4px;font-size:13px}article{padding:13px}#readout{top:auto;bottom:6px}}
@media(max-height:510px){.cover{justify-content:safe center;padding:3%}.cover h1{font-size:44px}.cover p{margin:4px 0}.bot{min-height:36px;font-size:12px;padding:3px}.bot i{width:34px;height:34px}header,footer{padding:3px;gap:3px}button,.tools button{min-height:36px;padding:4px 6px;font-size:13px}}
</style><div id="academy"><div id="main"></div><div id="popup"></div></div>`;
const main=$('#main'),popup=$('#popup'),app=$('#academy');
const B=(cmd,label,cls='',disabled=false)=>`<button type="button" data-c="${cmd}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`;
const bot=t=>`<div class="bot"><i></i><div><b>Cıvata</b> · ${t}</div></div>`;
const key='fen-kopru-v1';
let data={design:{},stars:{},last:0,free:11,records:{}},stored=true;
try{let obj=JSON.parse(localStorage.getItem(key));if(obj)data=obj}catch{stored=false}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{stored=false}}
let index,L,E=[],history=[],tool=0,anchor,ghost,sim,view='home',zoom=1,pan=[0,0],camera,canvas,c,heat=true,flash,drag,clock=0,acc=0;
const total=()=>Object.values(data.stars).reduce((n,v)=>n+v,0);
const rank=()=>['Çırak','Teknisyen','Mühendis','Başmühendis','Köprü ustası'][[6,20,40,60].filter(t=>total()>=t).length];
function home(){
 view='home';popup.innerHTML='';sim=null;
 main.innerHTML=`<div class="cover"><small>MÜHENDİSLİK AKADEMİSİ</small><h1>KÖPRÜ<br><span>USTASI</span></h1><p>İki yaka, tek bütçe. Cıvata ile ilk bağlantını kur, yükü dağıt ve altı bölgeyi birbirine bağla.</p><div class="row">${B('resume',Object.keys(data.design).length?'Devam et':'İlk köprünü kur','gold')}${B('map','Bölümler')}${B('free','Serbest tasarım')}</div><div class="row" style="margin-top:12px">${B('help','Saha rehberi')}${B('full','Tam ekran')}</div></div>`
}
function dialog(title,body){drag=null;popup.innerHTML=`<div class="mask"><article>${B('close','Kapat','close')}<h2>${title}</h2>${body}</article></div>`}
function map(free=false){
 let count=Object.keys(data.stars).length;
 dialog(free?'Serbest tasarım':'Bölge haritası',`<b>${rank()} · ${total()} / 72 ★</b><p>${free?'Bir parkur seç. Bütçe sınırı yok, tasarım ayrı kaydedilir.':count+' / 24 geçiş · '+[[count,'İlk köprü'],[count>=12,'Kıtalar arası'],[Object.values(data.stars).includes(3),'Üç yıldız'],[count===24,'Akademi mezunu']].filter(v=>v[0]).map(v=>v[1]).join(' • ')}</p><div class="grid">${regions.map((r,j)=>`<div class="zone"><div style="background:linear-gradient(transparent,#061c32bc),url('${src('land')}') ${j%2*100}% ${Math.floor(j/2)*50}%/200% 300%">${r}</div><div class="row">${levels.slice(j*4,j*4+4).map((l,a)=>{let n=j*4+a;return B((free?'sandbox':'level')+n,(n+1)+`<span>${free?l.span+' m':'★'.repeat(data.stars[n]||0)||'—'}</span>`,'',!free&&n>0&&!data.stars[n-1])}).join('')}</div></div>`).join('')}</div>${B('home','Ana ekran')} ${B(free?'campaign':'free',free?'Bölümler':'Serbest tasarım')}`)
}
function help(){dialog('Saha rehberi',bot('İki sarı sabit noktayı yol ile birleştir. Her kare 1 m. Başlangıca ve bitişe dokun ya da sürükle. Ara noktalar için yolu kısa parçalara böl.')+`<p>Aynı uç noktasında buluşan parçalar bağlanır. Kesişmek tek başına bağlantı oluşturmaz. Çaprazlarla üçgen kur. Sil ile bir parçanın ortasına dokun. Taşı ile serbest düğümleri düzenle. Gez ile ekranı kaydır.</p>
${materials.map(m=>`<p><b>${m.name}</b> · ${m.cost} kredi/m · ${m.rho} kg/m · en çok ${m.max} m<br>Çekme / basma sınırı ${m.t/1000} / ${m.c/1000} kN</p>`).join('')}
<p>Uzun çubuklar sıkışmada daha kolay bükülür. Halat sadece çekilir. Yolun eğilme sınırı 34 kN·m. Her düğümde 40 kg bağlantı kütlesi var.</p>
<p>Geçiş bir yıldız, bütçenin en az %10’unu korumak bir yıldız, kırılmadan %80 kapasite altında kalmak bir yıldız kazandırır.</p>
<p>Eğitim amaçlı basitleştirilmiş model. Mafsallı çubuklar, düşey aks yükleri ve sabit araç hızı kullanılır. Lastik tutuşu yeterli kabul edilir. Gerçek yapı hesabı için kullanılamaz.</p>${B('close','Anladım','gold')}`)}

const id=()=>index<0?'free'+data.free:index;
const tips=['İki sarı noktaya sırayla dokun. Tek bir 4 m yol yeterli. Sonra Geçişi başlat.','Ortada sabit ayak var. İki ayrı yol parçasıyla bu ayağa bağlan.','İki 3 m yol kur. Ortadaki ek yerini alt sarı ayağa ahşapla bağla.','İki 4 m yolun altına üçgenler yap. Alt köşeleri birleştir.','Sabit noktalar yükü zemine aktarır. Dengede bileşke kuvvet sıfırdır.','Aynı kuvvet daha geniş ayak alanına yayılırsa zemindeki basınç azalır.','Yukarıdaki sabit noktadan yol eklerine halat çek. Halat itme taşımaz.','Lastik ile yol arasındaki statik sürtünme aracın kaymadan ilerlemesine yardım eder.','Kütle kg ile, ağırlık N ile ölçülür. Ağırlık, kütle ile yer çekimi ivmesinin çarpımıdır.','Mafsallı bir dörtgen şekil değiştirebilir. Çapraz çubuk ekleyip üçgenlere ayır.','Çelik güçlüdür ama kendi ağırlığı da köprüye yük bindirir.','Yol ekleri arasındaki mesafeyi azaltmak eğilme etkisini azaltır.'];
function hint(){return tips[index]||tips[4+(index+9)%8]}
function enter(i,free=false){
 data.lastFree=free;index=free?-1:i;if(free)data.free=i;else data.last=i;
 L=levels[i];E=data.design[id()]||[];history=[];zoom=1;pan=[0,0];tool=0;
 persist();edit()
}
function persist(){data.design[id()]=E;save()}
function edit(){
 sim=null;view='edit';anchor=ghost=drag=null;popup.innerHTML='';
 main.innerHTML=`<header><div><b>${index<0?'Serbest':index+1} · ${regions[L.zone]}</b><span>${L.span} m · ${fleet[L.car]} ${L.mass} kg</span></div>${B('map','Harita')}${B('help','Rehber')}${B('pause','Menü')}</header>
 <div id="site"><canvas></canvas><div id="readout"></div><div class="zoom">${B('out','−')}${B('in','+')}${B('fit','1:1')}</div></div><footer></footer>${bot('')}`;
 canvas=$('canvas');c=canvas.getContext('2d');bind();bar();say(hint());paint()
}
function say(t){$('.bot div').innerHTML='<b>Cıvata</b> · '+t}
function bar(){
 $('footer').innerHTML=sim?`${B('edit','Düzenle')}${B('run','Tekrar')}${B('heat',heat?'Gerilim açık':'Gerilim kapalı',heat?'active':'')}${B('pause',sim.done?'Sonuç':'Duraklat','gold')}`:
 `<div class="tools">${[...materials.map(m=>m.name),'Sil','Gez','Taşı'].map((v,i)=>B('t'+i,(i<4?`<em style="background:${materials[i].color}"></em>`:'')+v,tool===i?'active':'')).join('')}</div>${B('undo','Geri al','',!history.length)}${B('clear','Sıfırla','',!E.length)}${B('run','Geçişi başlat','gold')}`
}
function validate(edges){
 let used=new Set(),road=[];
 for(let [a,b,k] of edges){
 let m=materials[k],l=len(a,b);
 if(!l)return 'İki farklı nokta seç.';
 if(l>m.max)return m.name+' en fazla '+m.max+' m olabilir. Araya yeni düğüm koy.';
 if(!k){
 if(a[1]||b[1])return 'Yol kesikli yatay çizgi üzerinde olmalı.';
 if(road.some(([p,q])=>p[0]<b[0]&&q[0]>a[0]))return 'Burada zaten bir yol var.';
 road.push([a,b])
 }
 let key=[a.join(),b.join()].sort().join('/');
 if(used.has(key))return 'Bu iki nokta zaten bağlı.';
 used.add(key)
 }
 if(index>=0&&price(edges)>L.budget)return 'Bütçeyi '+(price(edges)-L.budget)+' kredi aştın. Daha hafif bir malzeme dene.';
 return ''
}
function change(next){
 let err=validate(next);if(err){say(err);return false}
 history.push(E);if(history.length>120)history.shift();E=next;persist();anchor=ghost=null;bar();return true
}
function point([x,y]){return [camera.x+x*camera.z,camera.y+y*camera.z]}
function snap([x,y]){let {x:a,y:b,z}=camera;return [clamp(Math.round((x-a)/z),0,L.span),clamp(Math.round((y-b)/z),-5,5)]}
function closest(p){
 let best=-1,min=19;
 E.forEach(([u,v],i)=>{
 let a=point(u),b=point(v),dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy),0,1),distance=len(p,[a[0]+t*dx,a[1]+t*dy]);
 if(distance<min){min=distance;best=i}
 });return best
}
function connect(a,b){
 if(!len(a,b)){anchor=null;say('Başlangıç noktası iptal edildi.');return}
 if(tool===6){
 if(L.pins.some(p=>!len(p,a)))return say('Sarı noktalar sabittir.');
 let move=p=>len(p,a)?p:b;
 if(change(E.map(([p,q,k])=>{p=move(p);q=move(q);return !k&&p[0]>q[0]?[q,p,k]:[p,q,k]})))say('Düğüm taşındı. Bağlı bütün parçaların maliyeti güncellendi.');
 return
 }
 if(tool===0&&a[0]>b[0])[a,b]=[b,a];
 let edge=[a,b,tool];
 if(change([...E,edge])){
 flash={p:b,t:clock};
 say(materials[tool].name+' · '+len(a,b).toFixed(1)+' m · '+price([edge])+' kredi. '+(tool===0?'Yolun her ekini desteklemeyi unutma.':'Bağlantı tamam.'))
 }
}
function bind(){
 const pos=e=>{let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 canvas.onpointerdown=e=>{
 if(drag||popup.firstChild)return;
 canvas.setPointerCapture(e.pointerId);
 let p=pos(e);drag={p,start:snap(p),pan:[...pan],id:e.pointerId,scroll:sim||tool===5||e.button===1}
 };
 canvas.onpointermove=e=>{
 let p=pos(e);
 if(drag&&drag.id!==e.pointerId)return;
 if(drag?.scroll){pan=drag.pan.map((v,i)=>v+p[i]-drag.p[i]);return}
 ghost=snap(p)
 };
 canvas.onpointercancel=()=>{drag=ghost=null};
 canvas.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 let p=pos(e),b=snap(p),{start,scroll,p:origin}=drag;drag=ghost=null;
 if(scroll){
 if(sim&&len(origin,p)<6){
 let best=18,hit;
 for(let m of sim.members){
 if(m.broken)continue;
 let a=point([m.a.x,m.a.y]),b=point([m.b.x,m.b.y]),dx=b[0]-a[0],dy=b[1]-a[1];
 let f=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);
 let gap=len(p,[a[0]+f*dx,a[1]+f*dy]);if(gap<best){hit=m;best=gap}
 }
 if(hit){
 let m=hit;
 dialog(m.m.name+' · '+m.L.toFixed(2)+' m',bot(m.force===0?'Bu parçada eksenel kuvvet yok.':m.force>0?'Çekme kuvveti uçları birbirinden uzaklaştırır.':'Sıkışma kuvveti uçları birbirine yaklaştırır.')+
 '<p>Anlık eksenel kuvvet '+(Math.abs(m.force)/1000).toFixed(2)+' kN · Kapasite kullanımı %'+(m.stress*100).toFixed(1)+'</p>'+
 '<p>Parça kütlesi '+(m.L*m.m.rho).toFixed(1)+' kg · Ağırlığı '+(m.L*m.m.rho*9.81).toFixed(0)+' N</p>'+B('close','Devam','gold'))
 }
 }
 return
 }
 if(tool===4){
 let i=closest(p);if(i<0)return say('Silmek için parçanın ortasına dokun.');
 change(E.filter((_,j)=>j!==i));say('Parça kaldırıldı.');return
 }
 if(tool===6&&!anchor&&!E.some(([a,b])=>!len(a,start)||!len(b,start)))return say('Önce bir bağlantı noktası seç.');
 if(anchor||len(start,b)){connect(anchor||start,b);return}
 anchor=start;say('Şimdi bitiş noktasını seç. İptal için aynı noktaya dokun.')
 };
 canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY<0?1.2:1/1.2) }
}
function scale(f){let prev=zoom;zoom=clamp(zoom*f,.7,4);pan=pan.map(v=>v*zoom/prev)}
function run(){
 let road=E.filter(e=>!e[2]).sort((a,b)=>a[0][0]-b[0][0]);
 let x=0;for(let [a,b] of road){if(a[0]!==x)break;x=b[0]}
 if(x!==L.span)return say(x+' m noktasından sonra yol eksik. Kesikli çizgiyi tamamla.');
 view='sim';popup.innerHTML='';anchor=drag=ghost=null;sim=model(L,E);acc=0;bar();
 say('Ağırlık '+(L.mass*9.81/1000).toFixed(1)+' kN. Yeşil düşük, sarı artan, kırmızı sınıra yakın. Kuvveti görmek için parçaya dokun.')
}
function finish(){
 let s=sim,ok=!s.failed&&s.breaks.length===0,cheap=price(E)<=.9*L.budget,strong=s.peak<.8,stars=1+(cheap?1:0)+(strong?1:0);
 let first=s.breaks[0]?.e;
 let msg=first?materials[first.k].name+' '+(first.k===0&&first.bend>15000?'eğilmede zorlandı. Yol parçalarını kısalt ve her eki destekle.':first.force<0?'sıkışmada kırıldı. Daha kısa bir çelik çubuk kullan.':'çekme sınırını aştı. İkinci bir üçgenle yükü dağıt.'):s.failed?'Yol çok esnedi. Orta düğümleri çaprazlarla sabit ayaklara bağla.':'Yük karşıya ulaştı. '+(strong?'Parçalarda kapasite payı kaldı.':'En çok zorlanan parçayı güçlendirebilirsin.');
 if(ok&&index>=0){
 data.stars[index]=Math.max(data.stars[index]||0,stars);
 data.records[index]=Math.min(data.records[index]||Infinity,price(E));save()
 }
 dialog(ok?(index===23?'Akademiyi tamamladın!':'Geçiş başarılı'):'Tasarımı güçlendir',`${ok&&index>=0?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>'+rank()+' · En düşük maliyet '+data.records[index]:''}
 ${bot(msg)}<p>Maliyet ${price(E)} · En yüksek zorlanma %${Math.round(s.peak*100)} · Kırık ${s.breaks.length}</p>
 <div class="row">${B('edit','Düzenle')}${B('run','Tekrar')}${ok&&index>=0&&index<23?B('level'+(index+1),'Sonraki bölüm','gold'):B('map','Harita')}</div>`)
}
function line(a,b,col,w,dash=[]){
 c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])
}
function dot(p,r,col){c.fillStyle=col;c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fill()}
function sprite(i,x,y,w,h){
 if(!kit.naturalWidth)return;
 let u=kit.width/3;c.drawImage(kit,i%3*u,Math.floor(i/3)*u,u,u,x,y,w,h)
}
function vehicle(){
 let j=L.car,wb=sim?.wheelbase||[1.65,2.75,2.55][j],x=sim?.x??-1.5,y=sim?.y||0;
 let z=camera.z,W=wb*z/[.515,.566,.515][j],H=W*[.81,.81,.86][j],r=H*.103;
 c.save();c.translate(...point([x,y]));c.rotate(sim?.angle||0);
 sprite(j,-W*.5,-H*.86,W,H);
 for(let side of [-1,1]){
 c.save();c.translate(side*wb*z/2,-r);c.rotate(x*z/r);sprite(3,-1.29*r,-1.29*r,2.58*r,2.58*r);c.restore()
 }
 c.restore()
}
function member(u,v,k,e){
 let a=point(u),b=point(v),w=clamp(camera.z*.21,7,16)*[1.35,1,1,.54][k];
 let col=e&&heat?'hsl('+Math.round(133*(1-Math.min(e.stress,1)))+' 86% 50%)':materials[k].color;
 let d=len(a,b);
 c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
 if(k===0)c.translate(0,w*.42);
 if(e&&k===3&&e.force===0){
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d/2,Math.max(4,Math.sqrt(Math.max(0,(e.L*camera.z)**2-d*d))*.6),d,0);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore();return
 }
 line([0,1],[d,1],'#071d32',w+3);
 line([0,0],[d,0],col,w);
 line([0,-w*.32],[d,-w*.32],'#ffffff75',1.5);
 if(k===0)line([2,0],[d,0],'#ffda80',1.7,[10,7]);
 if(k===1)line([0,1],[d,1],'#763511aa',1.2,[16,3,5,2]);
 if(k===2)line([0,w*.25],[d,w*.25],'#072642aa',2);
 if(k===3)line([0,0],[d,0],'#ffffff88',1,[3,4]);
 c.restore()
}
function sparks(p,t){
 if(t<0||t>.7)return;
 let [x,y]=point(p);c.save();c.globalAlpha=1-t/.7;
 for(let i=0;i<16;i++)dot([x+Math.cos(i*4)*t*95,y+Math.sin(i*4)*t*95+t*t*160],2+i%3,i%2?'#ff9829':'#fff09b');
 c.restore()
}
function paint(){
 let W=canvas.clientWidth,H=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
 if(!W||!H)return;
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);
 let j=L.zone,z=Math.min(W/(L.span+6),H/(L.pins.some(p=>Math.abs(p[1])>=4)?11.8:8.7))*zoom;
 pan[0]=clamp(pan[0],-L.span*z/2,L.span*z/2);pan[1]=clamp(pan[1],-5*z,5*z);
 camera={x:(W-L.span*z)/2+pan[0],y:H*.5+pan[1],z};
 let {x,y}=camera,R=x+L.span*z;
 c.fillStyle='#214564';c.fillRect(0,0,W,H);
 if(land.naturalWidth){
 let sw=land.width/2,sh=land.height/3,U=j%2*sw,V=Math.floor(j/2)*sh,bw=Math.max(W,H*1.68),left=(W-bw)/2;
 c.drawImage(land,U+1,V+2,sw-2,sh-4,left,0,bw,H);
 for(let i=.82;i<.99;i+=.012)c.drawImage(land,U+1,V+2+i*(sh-4),sw-2,(sh-4)*.012,left+Math.sin(i*170+clock*3)*3,i*H,bw,.012*H+1);
 if(j===1)for(let n=0;n<75;n++){
 let i=n*71%100/100;
 line([left+bw*(.706+i*.1),H*(.34+((clock*1.1+i*25)% .34))],[left+bw*(.702+i*.1),H*(.38+((clock*1.1+i*25)% .34))],'#ffffff44',2)
 }
 }
 c.globalAlpha=.42;
 for(let i=0;i<3;i++)sprite(5,(clock*9+i*347)%(W+180)-180,i*H*.046-23,154,83);
 c.globalAlpha=1;
 let block=j===3?7:j===5?8:6;
 for(let side of [-1,1]){
 let edge=side<0?x:R,w=Math.max(110,side<0?x:W-R);
 c.save();c.beginPath();c.rect(side<0?edge-w:edge,y,w,H);c.clip();
 sprite(block,side<0?edge-w*1.12:edge-.09*w,y-26,w*1.2,Math.max(160,H-y+50));
 c.restore();line([edge,y+6],[edge+w*side,y+6],'#152d3c',15);line([edge,y+4],[edge+w*side,y+4],'#708393',7);line([edge,y+5],[edge+w*side,y+5],'#ffdd79',2,[11,7])
 }
 for(let [a,b] of L.pins.slice(2)){
 let [X,Y]=point([a,b]);
 if(b>=0)sprite(8,X-22,Y-10,44,Math.max(80,H-Y+40));
 else {line([X,Y],[X,0],'#183247',9);line([X,Y],[X,0],'#ded9bb',4,[6,4])}
 }
 if(!sim){
 c.fillStyle='#0529463b';c.fillRect(0,0,W,H);
 for(let i=0;i<=L.span;i++)for(let y=-5;y<=5;y++){
 let p=point([i,y]);dot(p,2.8,'#001d39a8');dot(p,1.55,'#e5f6ff')
 }
 line([x,y],[R,y],'#fff4bd',2,[7,6]);
 for(let [a,b,k] of E)member(a,b,k);
 for(let [a,b] of E)for(let p of [a,b]){dot(point(p),6,'#0a243e');dot(point(p),3.5,'#e2eff7')}
 let start=anchor||drag?.start;
 if(start&&tool!==5&&tool!==4){
 dot(point(start),10,'#ffcf44');
 if(ghost&&len(start,ghost)){
 line(point(start),point(ghost),'#ffdf81',5,[9,4]);
 dot(point(ghost),6,'#fff');
 }
 }
 if(flash)sparks(flash.p,clock-flash.t)
 }else{
 for(let e of sim.members){
 let a=[e.a.x,e.a.y],b=[e.b.x,e.b.y];
 if(!e.broken)member(a,b,e.k,e)
 }
 for(let n of sim.nodes){dot(point([n.x,n.y]),4,'#0d2839');dot(point([n.x,n.y]),2,'#f1e9cb')}
 for(let br of sim.breaks){
 let t=sim.t-br.t;sparks([br.x,br.y],t);
 if(t<1)for(let sign of [-1,1]){
 let a=[br.x+t*sign,br.y+4.905*t*t],b=[a[0]+sign*.45*Math.cos(t*7),a[1]+.45*Math.sin(t*7)];
 member(a,b,br.e.k)
 }
 }
 }
 for(let p of L.pins){let at=point(p);dot(at,10,'#18293b');dot(at,8,'#ffcb48');dot(at,3,'#83522d')}
 vehicle();
 let text=sim?'En yüksek %'+Math.round(100*sim.peak)+' · '+sim.breaks.length+' kırık':(stored?'':'Kayıt kapalı · ')+price(E)+' / '+(index<0?'∞':L.budget)+' kredi';
 if(!sim&&tool<4&&ghost&&(anchor||drag?.start))text+=' · '+len(anchor||drag.start,ghost).toFixed(1)+' m';
 if($('#readout').textContent!==text)$('#readout').textContent=text
}
function pause(){
 if(sim?.done)return finish();
 dialog('Şantiye molası',bot(stored?'Tasarımın bu tarayıcıya kaydedildi.':'Tarayıcı kayda izin vermiyor. Sayfayı kapatırsan ilerleme kaybolabilir.')+`<div class="row">${B('close','Devam','gold')}${B('edit','İnşaata dön')}${B('full','Tam ekran')}${B('free','Serbest tasarım')}${B('home','Ana ekran')}</div>`)
}
root.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-c]');if(!el||el.disabled)return;
 let cmd=el.dataset.c;
 if(cmd==='full'){
 try{if(app.classList.contains('full'))app.classList.remove('full');else if(document.fullscreenElement)await document.exitFullscreen();else await app.requestFullscreen()}catch{app.classList.toggle('full')}return
 }
 if(cmd==='close'){popup.innerHTML='';return}
 if(cmd==='home')return home();
 if(cmd==='map')return map(index<0&&view!=='home');
 if(cmd==='free')return map(true);
 if(cmd==='campaign')return map(false);
 if(cmd==='help')return help();
 if(cmd==='pause')return pause();
 if(cmd==='resume')return data.lastFree?enter(data.free,true):enter(data.last);
 if(cmd.startsWith('level'))return enter(+cmd.slice(5));
 if(cmd.startsWith('sandbox'))return enter(+cmd.slice(7),true);
 if(cmd==='edit')return edit();
 if(cmd==='run')return run();
 if(cmd==='in'||cmd==='out')return scale(cmd==='in'?1.35:1/1.35);
 if(cmd==='fit'){zoom=1;pan=[0,0];return}
 if(cmd==='heat'){heat=!heat;bar();return}
 if(cmd==='clear')return dialog('Köprüyü sıfırla',`<p>Bu parkurdaki parçalar kalkacak. Geri al ile tasarımı geri getirebilirsin.</p>${B('empty','Parçaları kaldır','gold')}`);
 if(cmd==='empty'){popup.innerHTML='';change([]);say(hint());return}
 if(cmd==='undo'&&history.length){E=history.pop();anchor=ghost=null;persist();bar();say('Son işlem geri alındı.');return}
 if(/^t[0-6]$/.test(cmd)){
 tool=+cmd[1];anchor=ghost=null;bar();
 let m=materials[tool];say(m?m.name+' · '+m.cost+' kredi/m · en çok '+m.max+' m · '+['Yolu yatay çizgide kur.','Kısa çaprazlarda ekonomiktir.','Güçlü ama ağırdır.','Yalnızca çekme kuvveti taşır.'][tool]:['Parçanın ortasına dokun.','Ekranı sürükle. Sonra malzeme seç.','Düğümü seç ve yeni yerine dokun.'][tool-4])
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sim&&!sim.done&&!popup.firstChild)pause()});
let last=performance.now();
function frame(now){
 let elapsed=Math.min(.05,(now-last)/1000);last=now;
 if(view!=='home'&&!popup.firstChild){
 clock+=elapsed;
 if(sim&&!sim.done){
 acc+=elapsed;
 while(acc>=dt&&!sim.done){advance(sim);acc-=dt}
 if(sim.done)finish()
 }
 paint()
 }
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
})();
