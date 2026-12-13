(() => {
'use strict';
const root=document.getElementById('oyun').attachShadow({mode:'open'});
const base=new URL('../img/oyun/',document.currentScript.src);
const url=k=>new URL((k==='cover'?'kayip-ada':'ada-'+k)+'.webp',base).href;
const imgs=['a','b','walk','obj','extra','cover'].map(k=>{const im=new Image();im.src=url(k);return im});
const regions=['Tropikal sahil','Yağmur ormanı','Gizemli mağara','Şelale ve nehir','Araştırma merkezi','Eski deniz feneri','Dağ zirvesi','Yer altı geçitleri'];
const itemNames=['Kivi','Çanta','Sandık','Pusula','Kaya','Palmiye','Eğrelti','Tezgâh','Tahta','Halat','Ayna','Mıknatıs','Tel','Pil','Panel','Telsiz','Sal','Makara','Direk','Fener','Fide','Çekirge','Kurbağa','Şahin','Su','Bulut','Güneş','Taş','Ampul','Bakır','Kauçuk','Geçit'];
const recipes=[
 [8,9,16,'Sal iskeleti'],[8,27,18,'Kaldıraç'],[10,8,10,'Ayaklı ayna'],[9,17,17,'Palanga'],
 [12,11,11,'Manyetik sonda'],[12,13,28,'Pil ünitesi'],[14,12,14,'Güneş modülü'],[9,11,11,'Arama mıknatısı']
];
// Bölge, düzenek, görev, hedef, gözlem, sahne simgesi, araç gerekiyorsa bölgesi.
const quests=[
 [0,'shadow','Gölge saati','Gün içindeki en kısa gölgeyi bul.','Aynı gün ve yerde Güneş en yüksekteyken gölge en kısadır. Bu an yerel güneş öğlesidir.',18],
 [0,'friction','Kumda fren','Yükü iskelede durdur. Yüzeyi ve ilk hızı ayarla.','Aynı ilk hızda sürtünme arttıkça durma mesafesi kısalır.',8],
 [0,'raft','Sığlıktan geçiş','Yükü batırmadan taşıyacak en az sayıda kütüğü bağla.','Salın yükle birlikte ortalama yoğunluğu suyun yoğunluğundan küçükse salın bir kısmı su üstünde kalır.',16,0],
 [1,'plant','Solgun filiz','Fideye ışık ve su sağla. Üç günlük gelişimi gözle.','Bitki ışık, su ve karbondioksitle fotosentez yapar. Aşırı su köklerin oksijen almasını zorlaştırabilir.',20],
 [1,'chain','Sessiz orman','Ot, çekirge ve kurbağayı enerji akışı sırasına yerleştir.','Oklar besinden tüketiciye gider. Kurbağalar çekirge sayısının dengelenmesine yardım eder.',22],
 [1,'lever','Taş kapı','Desteği kaydır. 35 N kuvvetle kayayı kaldır.','Desteği yüke yaklaştırınca gereken kuvvet azalır. Kuvvet uygulanan uç daha uzun yol alır.',4,1],
 [2,'mirror','Karanlık galeri','Aynayı döndürerek ışık demetini üst alıcıya yönelt.','Gelme ve yansıma açıları yüzeyin normaline göre ölçülür ve birbirine eşittir.',10,2],
 [2,'magnet','Kayıp mandal','Sondayı kum boyunca gezdirip demir mandalı bul.','Demir mıknatıs tarafından çekilir. Bakır ve alüminyum aynı şekilde çekilmez.',11],
 [3,'cycle','Bulut günlüğü','Deniz suyundan yağışa giden üç aşamayı sırala.','Su buharlaşır. Soğuyan su buharı yoğuşur. Damlalar yeterince büyüdüğünde yağış oluşur.',25],
 [3,'pulley','Köprü yükü','80 N yükü en fazla 45 N kullanarak 2 m yükselt.','İdeal hareketli makarada iki taşıyıcı ip kuvveti yarıya düşürür. Yükün aldığı yolun iki katı ip çekilir.',17,3],
 [3,'pressure','Kıyı iskelesi','Ayakların alanını değiştir. Zemini aşırı yüklemeden köprüyü destekle.','Aynı kuvvet daha büyük alana yayılırsa katı basıncı azalır.',8],
 [4,'sort','Kablo dolabı','İletkenleri bağlantı tepsisine, yalıtkanı koruma tepsisine taşı.','Bakır tel ve metal çubuk elektriği iyi iletir. Kauçuk yalıtkandır.',29],
 [4,'magnet','Kilitli çekmece','Manyetik sondayla çekmecedeki çelik kilit dilini bul.','Demir içeren birçok çelik mıknatısla çekilir. Her metal mıknatısa tepki vermez.',11,4],
 [5,'circuit','Sönen fener','Kopuk iletkenleri onar. Anahtarı kapatıp lambayı yak.','Lambanın yanması için pilin iki kutbu arasında lambadan geçen kesintisiz bir yol gerekir.',28,5],
 [5,'mirror','Kıyı sinyali','Fenerin ışığını alt alıcıya yansıt.','Aynanın yönü değiştiğinde yansıyan ışının yönü de değişir.',19],
 [6,'solar','Güneşi yakala','Panelin yüzünü ışığa çevir. En yüksek gücün en az %98’iyle sinyal modülünü besle.','Işınlar panele dik geldiğinde aynı alana daha çok ışık enerjisi düşer. Model kayıpları ihmal eder.',14,6],
 [6,'ramp','Anten kızağı','Yükü 2 m yükselt. En fazla 40 N ile en kısa uygun rampayı seç.','Eğik düzlemi uzatmak kuvveti azaltır. İdeal durumda iş değişmez.',18],
 [6,'shadow','Zirve gözlemi','Öğleden sonra gölgeyi sabah 09.00 kaydıyla eşleştir.','Tek bir gölge uzunluğu saati kesin vermez. Öğleden önce ve sonra benzer uzunluklar görülebilir.',3],
 [7,'magnet','Tünel anahtarı','Karanlıkta yakınlık sinyalini izleyerek demir anahtarı çıkar.','Mıknatısın etkisi uzaklıkla zayıflar. Buradaki gösterge temsili bir yakınlık sensörüdür.',11,7],
 [7,'pulley','Yer altı asansörü','120 N yükü en fazla 65 N ile 3 m yükselt.','Kuvvetten kazanç sağlarken daha uzun ip çekersin. İdeal düzende yapılan iş aynı kalır.',17],
 [4,'radio','Son çağrı','Paneli, pili ve anteni telsiz sistemine bağla. Yardım sinyalini gönder.','Panel ışığı elektrik enerjisine dönüştürür. Şarj edilebilir pil enerjiyi kimyasal biçimde depolar. Anten elektromanyetik dalga yayar.',15]
];
const bonus=[
 ['Kumsal izi','friction','Numune kutusunu ikinci hedefe kaydır.','Sürtünme sırasında hareket enerjisinin bir kısmı ısıya dönüşür.'],
 ['Yırtıcının dönüşü','chain','Şahini de ekleyerek dört halkalı zinciri tamamla.','Bir canlı farklı besin zincirlerinde yer alabilir.'],
 ['Kristal parıltısı','mirror','Işığı yan galerinin alıcısına gönder.','Düz aynada ışığın geldiği ortam değişmez.'],
 ['Nehir kargosu','raft','Ağır kargoyu en az kütükle yüzdür.','Yük arttıkça sal daha fazla suyun yerini değiştirir.'],
 ['Yedek aydınlatma','circuit','Yedek lambanın devresini kapat.','Açık anahtar devredeki akımı keser.'],
 ['Kule sandığı','lever','25 N ile sandığı kaldır.','Dönme etkisi kuvvet ve dik uzaklıkla ilişkilidir.'],
 ['Kar yürüyüşü','pressure','Kar üzerinde basıncı azalt.','Kar ayakkabısı temas alanını artırır.'],
 ['Arşiv rampası','ramp','1 m yükselti için 25 N sınırını aşmayan en kısa rampayı kur.','İdeal basit makine enerji üretmez.']
].map(([n,k,h,f],i)=>[i,k,n,h,f,2]);
const key='fen-kayip-ada-1';
let d={region:0,x:475,y:405,n:0,seen:[0],bag:[],built:[],side:[],seconds:30,started:false,dir:0},saved=true;
try{let v=JSON.parse(localStorage.getItem(key));if(v&&Number.isInteger(v.n))d=v}catch{saved=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{saved=false}};
const $=s=>root.querySelector(s),tau=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mainQuest=()=>quests[d.n],has=i=>d.built.includes(i),cleared=r=>!quests.slice(d.n,20).some(q=>q[0]===r);
const icon=i=>`<i class="sprite" style="background-image:url('${url(i<16?'obj':'extra')}');background-position:${i%4*100/3}% ${Math.floor(i%16/4)*100/3}%"></i>`;
const btn=(k,t,c='',off=false)=>`<button type="button" data-c="${k}" class="${c}" ${off?'disabled':''}>${t}</button>`;
const kivi=t=>`<div class="kivi">${icon(0)}<div><b>KİVİ</b> &nbsp;${t}</div></div>`;
const room=r=>`background-image:url('${url(r<4?'a':'b')}');background-position:${r%2*100}% ${Math.floor(r%4/2)*100}%;background-size:200% 200%`;

root.innerHTML=`<style>
:host{display:block;isolation:isolate}*{box-sizing:border-box}#game{position:relative;background:#072d34;color:#fff5d5;font:600 16px/1.36 system-ui;height:clamp(530px,82dvh,870px);overflow:hidden;border-radius:20px;container-type:inline-size;user-select:none}
#game:fullscreen,#game.full{position:fixed;inset:0;height:100dvh;width:100%;border-radius:0;z-index:99999}
canvas{display:block;width:100%;touch-action:none}#world,.layer,.home{position:absolute;inset:0;height:100%}
button,.chip{border:1px solid #f8dc9277;background:linear-gradient(#184854,#092a34);color:#fff7d8;border-radius:14px;font:inherit;min-height:44px;padding:9px 14px;box-shadow:0 4px 0 #031e26aa,0 6px 16px #05151d44;cursor:pointer;touch-action:manipulation}
button:hover{filter:brightness(1.22)}button:active{transform:translateY(2px)}button:disabled{filter:grayscale(1);opacity:.55;cursor:default}
.gold{background:linear-gradient(#ffe997,#efa63c);color:#382714;border-color:#ffedac;font-weight:900}
.home{background:linear-gradient(90deg,#031f2ee8,transparent 81%),linear-gradient(0deg,#04172499,transparent 60%),url('${url('cover')}') center/cover;display:flex;flex-direction:column;justify-content:center;align-items:start;padding:6%;overflow:auto}
h1,h2,p{margin:0 0 12px}h1{font:1000 clamp(46px,9cqw,112px)/.96 Georgia;color:#ffe9a1;text-shadow:0 5px #814323,0 8px 15px #001d24;letter-spacing:-.05em}h2{font:800 28px Georgia}
.home p{max-width:365px;text-shadow:0 2px 4px black}.home b,small{letter-spacing:2px;color:#ffd67b}.home b{font-size:clamp(16px,3cqw,28px);margin:5px 0 24px}.row,nav,.kivi,.slot{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
nav{position:absolute;top:12px;left:12px;right:12px;pointer-events:none}nav>*{pointer-events:auto}nav .chip{margin-right:auto;cursor:default;font-size:14px}
.sprite{display:inline-block;flex:none;background-size:400% 400%;width:54px;height:54px;vertical-align:middle}
.layer{display:grid;place-items:center;background:#011c2bab;backdrop-filter:blur(4px);padding:12px}
article{width:min(570px,100%);max-height:100%;overflow:auto;border:2px solid #dcb676;border-radius:22px;background:radial-gradient(ellipse at top,#215762,#082d37 75%);padding:20px;box-shadow:0 20px 70px #00111a;animation:pop .3s both}
@keyframes pop{from{transform:translateY(15px) scale(.93);opacity:.3}}
.kivi,.slot{flex-wrap:nowrap;background:#001a2459;border-radius:14px;padding:7px 10px;margin:10px 0}.kivi b,strong{color:#ffdb88}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.region{height:83px;padding:0;overflow:hidden}.region span{display:block;background:linear-gradient(transparent,#011d29ed);padding:32px 3px 5px;text-shadow:0 2px 3px black}
#stick{position:absolute;bottom:19px;left:20px;background:#08283777;border:2px solid #fff8;border-radius:50%;width:108px;height:108px;touch-action:none;display:grid;place-items:center}#stick i{background:#ffdc87;border:4px solid #fff8;border-radius:50%;width:45px;height:45px;box-shadow:0 4px 12px #001a29aa}
.use{position:absolute;right:16px;bottom:24px;max-width:53%;min-height:60px}label{display:block;margin:7px 0}input{width:100%;height:26px;accent-color:#ffcf66;margin:0}#lab{border-radius:16px;background:#041f2b;margin:10px 0}.win{animation:pop .6s}.win .sprite{width:105px;height:105px}#msg{color:#ffe190;margin:10px 0}.close{float:right;margin-left:8px}
@container(max-width:650px){nav{gap:5px;top:6px;left:6px;right:6px}nav .chip{width:100%;font-size:13px;padding:5px 9px;min-height:0}button{font-size:14px;padding:8px}article{padding:13px}.home{background-position:65% center;justify-content:end;text-shadow:0 2px 4px black}.home p{background:#072d34b0;padding:8px;border-radius:9px}#game{font-size:15px}}

.layer{grid-template:minmax(0,1fr)/minmax(0,1fr)}
.region>span{display:grid;padding:0;height:100%;align-items:end}
.region>span>span{padding:24px 2px 7px;line-height:1.1}
.win{position:relative;display:flex;align-items:center;gap:12px}
.win:after,.win:before{content:"";position:absolute;left:14px;top:12px;border:3px solid #ffd36a;width:75px;height:75px;border-radius:50%;animation:pulse 1.65s infinite;pointer-events:none}
.win:after{animation-delay:.55s}
@keyframes pulse{from{transform:scale(.6)}to{transform:scale(1.85);opacity:0}}
@container(max-width:405px){nav button{flex:1;padding:6px 2px;font-size:13px}nav{gap:3px}.sprite{width:43px;height:43px}.home b{margin-bottom:9px}.home h1{font-size:44px}article{padding:10px}h2{font-size:22px}#stick{bottom:10px;left:9px}.use{right:10px;bottom:15px}}
@media(max-height:490px){.home{justify-content:safe center;padding:3%}.home h1{font-size:45px}.home b{margin:0 0 6px}.home p{font-size:14px}}
</style><div id="game"><canvas id="world"></canvas><div id="ui"></div></div>`;
const game=$('#game'),world=$('#world'),ctx=world.getContext('2d'),ui=$('#ui');
let state='',keys={},joy=[0,0],path=[],things=[],near,cam,step=0,follow={x:d.x,y:d.y},puzzle,fx=0;
function show(s,html){
 state=s;keys={};joy=[0,0];path=[];ui.innerHTML=html
}
function home(){show('home',`<div class="home"><small>KEŞİF GÜNLÜKLERİ &nbsp; / &nbsp; 01</small><h1>Kayıp Ada</h1><b>BİLİMİN İZİNDE</b><p>Fırtına tekneni aldı. Kivi ile adanın izlerini takip et, araştırma merkezinin telsizini onar ve yardım çağır.</p><div class="row">${btn('start',d.started?'Devam et':'Adaya çık','gold')}${btn('guide','Nasıl oynanır?')}${btn('full','Tam ekran')}</div></div>`)}
function modal(title,html,s='modal'){show(s,`<div class="layer"><article>${btn('back','Kapat','close')}<h2>${title}</h2>${html}</article></div>`)}
function guide(){modal('Saha rehberi',kivi('Parlayan nesnelere dokun ya da WASD, yön tuşları veya sol alttaki kol ile yürü. Yaklaşınca E veya eylem tuşunu kullan.')+`<p>Altın iz görevini, turkuaz iz malzemeyi gösterir. İki parçayı çantada birleştir. Bölgeyi bitirince taş geçide yürü. Harita ile keşfettiğin yerlere dönebilirsin.</p><p>Bitkilerin ve kayaların arkasında sekiz sandık gizli. Düzenekler basitleştirilmiş sanal modellerdir. Saatler yerel güneş saatidir.</p>${btn('back','Anladım','gold')}`)}
function map(){modal('Ada haritası',`<div class="grid">${regions.map((n,i)=>btn('go'+i,`<span style="${d.seen.includes(i)?room(i):''}"><span>${i+1} · ${d.seen.includes(i)?n:'Keşfedilmedi'}</span></span>`,'region',!d.seen.includes(i))).join('')}</div>`+kivi(objective()))}
function bag(){
 let r=d.region,[a,b,c,name]=recipes[r],have=j=>d.bag.includes(r*2+j);
 modal('Sırt çantası',`<div class="slot">${icon(1)}<div>${regions[r]}<br><strong>${name}</strong></div></div>`+(has(r)?'Araç hazır. Görev noktasında kullanabilirsin.':`<div class="row">${[a,b].map((v,j)=>`<div>${icon(v)}${itemNames[v]} ${have(j)?'✓':'?'}</div>`).join('+')}${btn('craft','Birleştir','gold',!have(0)||!have(1))}</div>`)+kivi(objective())+d.built.map(i=>`<div class="slot">${icon(recipes[i][2])}${recipes[i][3]} · ${regions[i]}</div>`).join(''))
}
function journal(){modal('Keşif günlüğü',`<strong>${d.n}/21 ana görev · ${d.side.length}/8 hazine</strong><p>${[[d.n,'İlk iz'],[d.built.length>=4,'Usta yapımcı'],[d.seen.length===8,'Haritacı'],[d.side.length===8,'Hazine avcısı'],[d.n===21,'Kurtarma kahramanı']].filter(a=>a[0]).map(a=>a[1]).join(' • ')}</p>`+kivi(objective())+[...quests.slice(0,d.n),...d.side.map(i=>bonus[i])].reverse().map(q=>`<div class="slot">${icon(q[5])}<div><strong>${q[2]}</strong><br>${q[4]}</div></div>`).join(''))}
function objective(){
 const q=mainQuest(),r=d.region;
 if(!q)return 'Yardım yolda! Serbest keşifte gizli sandıkları ara.';
 if(r===7&&d.n===20)return 'Geçitten araştırma merkezine dön. Telsiz seni bekliyor.';
 if(q[0]!==r)return cleared(r)&&!d.seen.includes(r+1)&&r<7?'Taş geçide git → '+regions[r+1]:'Haritadan dön → '+regions[d.seen.includes(q[0])?q[0]:d.seen.length-1];
 if(q[6]!=null&&!has(r)){
 let missing=recipes[r].slice(0,2).filter((_,j)=>!d.bag.includes(2*r+j)).map(i=>itemNames[i]);
 return missing.length?'Çanta için topla → '+missing.join(' + '):'Çantayı aç ve parçaları birleştir → '+recipes[r][3]
 }
 return q[2]+' · '+q[3]
}
let target;
function play(){
 const r=d.region,q=mainQuest(),green=[0,1,3].includes(r);
 things=[];target=null;near=null;
 function put(i,x,y,w,type='',name='',j=0){things.push({i,x,y,w,type,name,j})}
 let flip=r%2,offset=[0,36,-32,20,-30,40,-15,25][r];
 put(green?5:r===4?7:4,335+offset,348,green?152:100);
 put(green?6:r===4?7:27,580,flip?265:424,105);
 put(green?6:4,190,flip?436:325,93);
 put(31,776,288,124,'gate',cleared(r)?'Geçidi kullan':'Kilitli geçit');
 if(!cleared(r))put(27,776,319,92);
 if(!d.side.includes(r))put(2,161,flip?409:301,60,'side','Gizli sandık');
 if(!has(r))for(let j=0;j<2;j++){
 let i=recipes[r][j];if(!d.bag.includes(2*r+j))put(i,j?765:238,j?436:flip?265:437,60,'get',itemNames[i],j)}
 if(q&&q[0]===r){let [x,y]=[[473,262],[654,346],[395,450]][d.n%3];put(q[5],x,y,87,'task',q[2])}
 show('play',`<nav><div class="chip"></div>${btn('map','Harita')}${btn('bag','Çanta')}${btn('journal','Günlük')}${btn('pause','Duraklat')}</nav><div id="stick"><i></i></div>${btn('use','Kivi','gold use')}`);
 const j=$('#stick');
 function move(e){let b=j.getBoundingClientRect(),x=e.clientX-b.left-54,y=e.clientY-b.top-54,l=Math.max(34,Math.hypot(x,y));joy=[x/l,y/l];j.firstChild.style.transform=`translate(${joy[0]*34}px,${joy[1]*34}px)`}
 j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);move(e)};
 j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))move(e)};
 j.onlostpointercapture=()=>{joy=[0,0];j.firstChild.style.transform=''};
 save()
}
function travel(r){d.region=r;if(!d.seen.includes(r))d.seen.push(r);d.x=475;d.y=405;follow={x:d.x,y:d.y};play()}
function use(o){
 let r=d.region,q=mainQuest();
 if(!o)return modal('Kivi’nin notu',kivi(objective())+btn('guide','Rehber'));
 if(o.type==='get'){d.bag.push(2*r+o.j);save();return modal(o.name+' alındı',`<div class="slot">${icon(o.i)}${recipes[r][3]} için parça buldun.</div>`+btn('bag','Çantayı aç','gold')+' '+btn('back','Yürü'))}
 if(o.type==='gate')return cleared(r)?travel(r===7?4:r+1):modal('Geçit kapalı',kivi(objective()));
 if(o.type==='side')return startPuzzle(bonus[r],true);
 if(q[6]!=null&&!has(r))return bag();
 startPuzzle(q,false)
}
function free(x,y){
 let r=d.region;
 if(x<125||x>875||y<[188,205,185,214,218,194,202,205][r]||y>[477,563,550,560,570,525,531,560][r])return false;
 if([2,5,6].includes(r)&&Math.abs(x-500)+Math.abs(y-360)*.8>445)return false;
 return !things.some(o=>!o.type||o.type==='gate'?Math.hypot(x-o.x,(y-o.y)*1.65)<o.w*.4:false)
}
world.onpointerdown=e=>{
 if(state!=='play'||!cam)return;
 let b=world.getBoundingClientRect(),x=(e.clientX-b.left)/cam.z+cam.x,y=(e.clientY-b.top)/cam.z+cam.y;
 target=things.find(o=>o.type&&Math.abs(x-o.x)<o.w*.6&&y<o.y+18&&y>o.y-o.w);
 let goal=target||{x,y},queue=[{x:d.x,y:d.y}],visited=new Set(),best=queue[0];
 for(let k=0;k<queue.length;k++){
 let p=queue[k];if(dist(p,goal)<dist(best,goal))best=p;
 if(dist(best,goal)<(target?71:11))break;
 for(let [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){
 let X=p.x+a*14,Y=p.y+b*14,id=Math.round(X)+1000*Math.round(Y);
 if(!visited.has(id)&&free(X,Y)){visited.add(id);queue.push({x:X,y:Y,prev:p})}
 }}
 path=[];while(best.prev){path.unshift(best);best=best.prev}
};
function sprite(c,i,x,y,w,ang=0,walk=false){
 let im=imgs[walk?2:i<16?3:4];if(!im.naturalWidth)return;
 let a=im.width/4,b=im.height/4;c.save();c.translate(x,y);c.rotate(ang);c.drawImage(im,i%4*a,Math.floor(i%16/4)*b,a,b,-w/2,-w,w,w);c.restore()
}
function tick(dt){
 let r=d.region,t=d.seconds+=dt;
 let x=joy[0]+(+!!keys.d||+!!keys.arrowright)-(+!!keys.a||+!!keys.arrowleft),y=joy[1]+(+!!keys.s||+!!keys.arrowdown)-(+!!keys.w||+!!keys.arrowup);
 if(x||y){path=[];target=null}
 let v=dt*190;
 if(path.length){x=path[0].x-d.x;y=path[0].y-d.y;if(Math.hypot(x,y)<=v){v=Math.hypot(x,y);path.shift()}}
 else if(target){let o=target;target=null;if(dist(d,o)<100)return use(o)}
 let l=Math.hypot(x,y);
 if(l){x*=v/l;y*=v/l;if(free(d.x+x,d.y))d.x+=x;if(free(d.x,d.y+y))d.y+=y;
 d.dir=Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?0:2;step+=v/17}
 follow.x+=(d.x-follow.x)*dt*4;follow.y+=(d.y-follow.y)*dt*4;
 near=things.filter(o=>o.type&&dist(o,d)<100).sort((a,b)=>dist(a,d)-dist(b,d))[0];
 let W=game.clientWidth,H=game.clientHeight,z=Math.max(W/1000,H/650,Math.min(W/625,H/418)),ratio=Math.min(2,devicePixelRatio||1);
 if(world.width!==Math.round(W*ratio)||world.height!==Math.round(H*ratio)){world.width=Math.round(W*ratio);world.height=Math.round(H*ratio)}
 cam={x:clamp(d.x-W/z/2,0,1000-W/z),y:clamp(d.y-H/z*.57,0,650-H/z),z};
 let c=ctx;c.setTransform(z*ratio,0,0,z*ratio,-cam.x*z*ratio,-cam.y*z*ratio);
 let im=imgs[r<4?0:1];if(!im.naturalWidth)return;
 let a=im.width/2,b=im.height/2,X=r%2*a,Y=Math.floor(r%4/2)*b;
 c.drawImage(im,X,Y,a,b,0,0,1000,650);
 if(r===0||r===3)for(let i=r?0:530;i<(r?164:646);i+=3){
 let dx=r&&i<111?428:0,w=dx?144:1000;
 c.drawImage(im,X+dx*a/1000,Y+i*b/650,w*a/1000,3*b/650,dx+3*Math.sin(i*.14-t*5),i+2*Math.cos(t*3+i*.05),w,5)}
 let outside=![2,4,7].includes(r),rain=outside&&t%83>62,night=outside?Math.max(0,-Math.cos((t-45)*tau/160))*.53:0;
 if(outside)sprite(c,23,t*65%1120-60,125+Math.sin(t)*30,50+Math.sin(5*t)*6);
 for(let o of [...things,{...d,w:93,type:'hero'}].sort((a,b)=>a.y-b.y)){
 c.fillStyle='#10222748';c.beginPath();c.ellipse(o.x,o.y-4,o.w*.34,o.w*.1,0,0,tau);c.fill();
 if(o.type==='hero'){sprite(c,d.dir*4+(l?Math.floor(step)%4:0),d.x,d.y,93,0,true);continue}
 let active=o.type==='task'||o.type==='gate'&&cleared(r)||o.type==='get',color=o.type==='get'?'#44ffe8':'#ffdf69';
 c.save();if(active){c.shadowBlur=18;c.shadowColor=color}
 sprite(c,o.i,o.x,o.y+(active?4*Math.sin(t*3):0),o.w,[5,6].includes(o.i)?.045*Math.sin(t*2):0);c.restore();
 if(active){c.fillStyle=color;for(let i=0;i<7;i++)c.fillRect(o.x+32*Math.sin(i*7+t),o.y-(t*35+i*13)%100,4,4)}
 }
 c.fillStyle=`rgba(3,15,60,${night+(rain?.16:0)})`;c.fillRect(0,0,1000,650);
 for(let i=0;i<100;i++){
 let x=(i*179+1000-t*44%1000)%1000,y=(i*103+t*430)%650;
 if(rain){c.fillStyle='#e2ffff88';c.fillRect(x,y,1,15)}
 else if(i<35){c.fillStyle=`rgba(255,247,124,${.45+.44*Math.sin(i+t*3)})`;c.fillRect(i*137%1000+Math.cos(t+i)*20,i*93%650+Math.sin(t+i)*15,3,3)}
 }
 sprite(c,0,follow.x+48,follow.y-64+Math.sin(6*t)*6,54,.12*Math.sin(t*4));
 if(r===5&&d.n>=15){
 c.save();c.translate(500,90);c.rotate(Math.sin(t)*1.15);let beam=c.createLinearGradient(0,0,0,580);
 beam.addColorStop(0,'#fffad6bb');beam.addColorStop(1,'#fff79a00');c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.lineTo(-118,580);c.lineTo(118,580);c.fill();c.restore()
 }
 if(r===4&&d.n===21){
 sprite(c,15,475,267,78);
 for(let i=0;i<3;i++){let f=(t*.6+i/3)%1;c.strokeStyle='rgba(83,255,219,'+(1-f)+')';c.lineWidth=4;c.beginPath();c.arc(500,203,10+f*100,-2.6,-.54);c.stroke()}
 }
 let aim=things.find(o=>o.type===(!mainQuest()?'side':cleared(r)&&mainQuest()?.[0]!==r?'gate':mainQuest()?.[6]===r&&!has(r)&&things.some(m=>m.type==='get')?'get':'task'));
 if(aim&&dist(aim,d)>99){let angle=Math.atan2(aim.y-d.y,aim.x-d.x);c.save();c.translate(d.x,d.y-28);c.rotate(angle);c.fillStyle='#ffdc63';c.strokeStyle='#55371d';c.lineWidth=2;c.beginPath();c.moveTo(72,-10);c.lineTo(91,0);c.lineTo(72,10);c.closePath();c.fill();c.stroke();c.restore()}
 let text=regions[r]+' · '+(rain?'Yağış':night>.2?'Gece':'Gündüz')+' · '+(d.n===21?'Serbest keşif':(d.n+1)+'/21 '+mainQuest()[2])+(saved?'':' · Kayıt kapalı');
 if($('.chip').textContent!==text)$('.chip').textContent=text;
 let action=near?near.name:'Kivi · İpucu';if($('.use').textContent!==action)$('.use').textContent=action;
 if(Math.floor(t)!==Math.floor(t-dt))save()
}
function startPuzzle(q,side){
 let k=q[1],ranges={
 shadow:[['Saat',7,17,8]],friction:[['Yüzey',1,3,1],['Hız (m/s)',2,9,3]],raft:[['Kütük sayısı',1,7,1]],
 plant:[['Işık (saat/gün)',0,12,3],['Toprak nemi (%)',0,100,20]],
 lever:[['Yükten desteğe (dm)',1,9,6]],mirror:[['Ayna eğimi (°)',-40,40,0]],magnet:[['Sonda konumu',0,100,0]],
 pulley:[['Taşıyıcı ip sayısı',1,2,1],['Çekilen ip (m)',0,6,0]],pressure:[['Taban alanı (dm²)',1,10,1]],
 solar:[['Panel normalinin düşeyle açısı (°)',0,90,0]],ramp:[['Rampa uzunluğu (m)',side?1:2,10,2]]
 }[k]||[];
 let seq={chain:side?[20,21,22,23]:[20,21,22],cycle:[24,25,26],radio:[14,13,15,18],sort:[12,29,30],circuit:[0,1,2]}[k];
 puzzle={q,k,side,seq,list:[],ranges,ok:false,spot:18+Math.floor(Math.random()*75)};
 modal(q[2],`<small>${side?'HAZİNE':'GÖREV '+(d.n+1)}</small><div>${q[3]}</div><canvas id="lab" width="480" height="180"></canvas><div id="read"></div>${ranges.map(([n,min,max,v],i)=>`<label>${n} <output></output><input type="range" min="${min}" max="${max}" value="${v}"></label>`).join('')}<div class="row" id="pieces"></div><div id="msg"></div><div class="row">${btn('check',k==='radio'?'Yardım çağır':'Uygula','gold')}${btn('hint','Kivi')}${seq?btn('reset','Sıfırla'):''}</div>`,'lab');
 refresh()
}
function refresh(){
 let p=puzzle,{q,k,side:s,seq,list:L}=p,c=$('#lab').getContext('2d');
 let [a,b]=Array.from(root.querySelectorAll('input'),el=>{el.previousElementSibling.value=el.value;return +el.value});
 let line=(x,y,X,Y,col='#ffce6c',w=5)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()},
 pic=(i,x,y,w=70,ang=0)=>sprite(c,i,x,y,w,ang),rad=Math.PI/180,
 say=(ok,t)=>{p.ok=ok;$('#read').innerHTML='<strong>'+t+'</strong>'};
 c.clearRect(0,0,480,180);$('#msg').textContent='';
 if(k==='shadow'){
 let h=Math.sin((a-6)*Math.PI/12),len=1/Math.tan(65*h*rad);
 pic(26,40+(a-7)*40,98-49*h,45);line(240,155,240+Math.sign(12-a||1)*len*69,155,'#647d85',13);pic(18,240,160,81);
 say(a===(q[0]?15:12),'1 m direk · Gölge '+len.toFixed(2)+' m'+(q[0]?' · Sabah kaydı 0,97 m':''))
 }else if(k==='friction'){
 let m=[0,.2,.4,.6][a],x=b*b/(20*m),goal=s?8:4.5;
 line(25,135,460,135,['','#bdeaf1','#ca975e','#ad6350'][a],16);line(30+goal*22-11,135,30+goal*22+11,135,'#45ffaf',18);pic(2,Math.min(444,30+x*22),130,58);
 say(Math.abs(x-goal)<=.5,['','Cilalı','Tahta','Pürüzlü'][a]+' · μ '+m+' · Durma '+x.toFixed(2)+' m · Hedef '+goal+' ± 0,5 m')
 }else if(k==='raft'){
 let load=s?95:65,rho=(20*a+load)/(40*a);
 for(let j=0;j<a;j++)pic(16,240+(j-(a-1)/2)*36,Math.min(178,92+rho*52),76);
 pic(2,240,Math.min(147,61+rho*52),48);c.fillStyle='#19ade789';c.fillRect(0,114,480,66);
 say(rho<1&&20*(a-1)<=load,load+' kg yük · Her kütük 20 kg / 40 L · '+rho.toFixed(2)+' kg/L · '+(rho<1?'Yüzüyor':'Su üstünde kalamadı'))
 }else if(k==='plant'){
 let ok=a>=6&&b>=40&&b<=75;pic(26,90,99,30+a*5);pic(24,400,126,25+b*.65);pic(20,240,169,ok?139:55);
 say(ok,'3. gün · '+(b>75?'Kökler havasız':b<40?'Toprak kuru':a<6?'Işık az':'Yeni yapraklar!'))
 }else if(k==='lever'){
 let f=100*a/(10-a),limit=s?25:35,up=f<limit;
 let x=60+36*a;pic(27,x,154,50);line(60,up?73:115,420,up?134:115);pic(4,60,up?76:118,70);line(420,30,420,up?127:108,'#6feacc',9);
 say(up,'100 N yük · 10 dm kol · Denge kuvveti '+f.toFixed(1)+' N')
 }else if(k==='mirror'){
 let goal=s?-7:q[0]===5?13:-14,y=90+158*Math.tan(2*goal*rad);
 line(20,90,240,90);line(240,90,398,90+158*Math.tan(2*a*rad));line(240-65*Math.cos(a*rad),90-65*Math.sin(a*rad),240+65*Math.cos(a*rad),90+65*Math.sin(a*rad),'#93e8ff',10);
 pic(19,398,y+20,39);say(Math.abs(Math.tan(2*a*rad)-Math.tan(2*goal*rad))*158<12,'Yansıyan ışının yatayla açısı '+Math.abs(2*a)+'°')
 }else if(k==='magnet'){
 let diff=Math.abs(p.spot-a);line(30,142,450,142,'#ad8052',52);pic(11,40+a*4,112,76);if(diff<=3)pic(3,40+p.spot*4,148,42);
 say(diff<=3,'Yakınlık sinyali %'+Math.max(0,100-diff*2))
 }else if(k==='pulley'){
 let h=q[0]===3?2:3,f=20*h*2/a,y=164-Math.min(h,b/a)*28;
 pic(17,240,70,66);for(let i=0;i<a;i++)line(221+i*32,46,221+i*32,y-27);pic(2,237,y,48);line(278,38,278,45+b*19,'#99ead8');
 say(a===2&&b/a===h,'Gerekli kuvvet '+f+' N · İdeal yükselme '+(b/a)+' m')
 }else if(k==='pressure'){
 let P=(s?600:400)/a,y=106+Math.min(60,P/4);
 line(0,120,480,120,'#af9773',10);line(240-19*a,y,240+19*a,y,'#7dd6db',12);pic(4,240,y,90);
 say(P<=80,'Basınç '+P.toFixed(1)+' N/dm² · Sınır 80 N/dm²')
 }else if(k==='solar'){
 let v=Math.cos((a-48)*rad)*100;pic(26,390,65,60);line(343,40,240,133);line(240,133,240+95*Math.sin(a*rad),133-95*Math.cos(a*rad),'#a4ffff',3);
 line(240-59*Math.cos(a*rad),133-59*Math.sin(a*rad),240+59*Math.cos(a*rad),133+59*Math.sin(a*rad),'#458ae0',15);
 say(v>=98,'En yüksek gücün %'+v.toFixed(1)+' kadarı')
 }else if(k==='ramp'){
 let h=s?1:2,f=100*h/a,x=45+37*Math.sqrt(a*a-h*h);
 line(45,158,x,158-h*43);pic(2,x,158-h*43,56);say(a===(s?4:5),'100 N yük · Gerekli kuvvet '+f.toFixed(1)+' N · İş '+100*h+' J')
 }else sequence(p,pic,line,say)
}
function sequence(p,pic,line,say){
 let {seq,k,list:L}=p,box=$('#pieces');
 if(k==='circuit'){
 let ok=L.length===3;
 line(76,45,76,140);line(76,140,400,140);line(400,140,400,45);
 for(let i=0;i<3;i++)line(76+i*108,45,184+i*108,L.includes(i)?45:8,L.includes(i)?'#6cf4d8':'#ff956b');
 pic(13,75,135,75);pic(28,398,136,80);
 if(ok){let c=$('#lab').getContext('2d');c.fillStyle='#ffe56899';c.beginPath();c.arc(398,83,35,0,tau);c.fill()}
 box.innerHTML=['Sol tel','Anahtar','Sağ tel'].map((v,i)=>btn('part'+i,v,L.includes(i)?'gold':'')).join('');
 return say(ok,ok?'Devre kapalı · Lamba yanıyor':'Bağlantılara dokunarak boşlukları kapat.')
 }
 if(k==='sort'){
 box.innerHTML=seq.map((v,i)=>btn('part'+i,icon(v)+['Tel','Bakır','Kauçuk'][i],p.pick===i?'gold':'',L[i]!=null)).join('')+btn('tray0','Bağlantı')+btn('tray1','Koruma');
 line(240,5,240,172);
 L.forEach((t,i)=>pic(seq[i],47+i*63+t*233,115,62));
 return say(L.join()==='0,0,1','Önce parçaya, sonra tepsiye dokun. Sol bağlantı, sağ koruma.')
 }
 let names={cycle:['Buharlaşma','Yoğuşma','Yağış'],chain:['Ot','Çekirge','Kurbağa','Şahin'],radio:['Panel','Pil','Telsiz','Anten']}[k];
 box.innerHTML=[1,0,3,2].filter(i=>i<seq.length).map(i=>btn('part'+i,icon(seq[i])+names[i],'',L.includes(i))).join('');
 L.forEach((v,i)=>{let x=60+117*i;if(i){line(x-76,90,x-42,90);line(x-53,80,x-42,90);line(x-53,100,x-42,90)}pic(seq[v],x,126,78)});
 say(L.join()===seq.map((_,i)=>i).join(),L.map(i=>names[i]).join(' → ')||'Parçalara dokunarak soldan sağa yerleştir.')
}
function finish(){
 let {q,side,ok}=puzzle;
 if(!ok){$('#msg').textContent='Kivi · '+q[4]+' Ayarları değiştirip yeniden dene.';return}
 if(side)d.side.push(d.region);else d.n++;
 save();
 let end=!side&&d.n===21;
 modal(end?'Sinyal alındı!':side?'Hazine bulundu!':'Görev tamamlandı',`<div class="win">${icon(side?2:q[5])}<strong>${end?'Kurtarma ekibi yolda. Artık adayı özgürce keşfedebilirsin.':q[2]+' · Günlüğe eklendi'}</strong></div>`+kivi(q[4])+`<p>${objective()}</p>${btn('back',end?'Serbest keşif':'Devam','gold')} ${btn('journal','Günlük')}`)
}
function pause(){save();modal('Mola',kivi(objective())+`<div class="row">${btn('back','Devam','gold')}${btn('full','Tam ekran')}${btn('guide','Rehber')}${btn('home','Ana ekran')}</div>`)}
let inHome=true;
ui.addEventListener('input',()=>{if(state==='lab')refresh()});
ui.addEventListener('click',async e=>{
 let el=e.target.closest('button[data-c]');if(!el||el.disabled)return;
 let cmd=el.dataset.c,r=d.region,p=puzzle;
 if(cmd==='full'){
 try{if(game.classList.contains('full'))game.classList.remove('full');else if(document.fullscreenElement)await document.exitFullscreen();else await game.requestFullscreen()}catch{game.classList.toggle('full')}return
 }
 if(cmd==='start'){inHome=false;let fresh=!d.started;d.started=true;play();if(fresh)guide();return}
 if(cmd==='home'){inHome=true;home();return}
 if(cmd==='back')return inHome?home():play();
 if(cmd==='use')return use(near);
 if(cmd==='craft'){
 if(!has(r)&&[0,1].every(j=>d.bag.includes(2*r+j))){
 d.bag=d.bag.filter(i=>Math.floor(i/2)!==r);d.built.push(r);save();bag()
 }return}
 if(cmd.startsWith('go'))return travel(+cmd.slice(2));
 if(cmd==='check')return finish();
 if(cmd==='hint'){$('#msg').textContent='Kivi · '+p.q[4];return}
 if(cmd==='reset'){p.list=[];p.pick=null;return refresh()}
 if(cmd.startsWith('part')){
 let i=+cmd.slice(4);
 if(p.k==='sort')p.pick=i;
 else if(p.list.includes(i))p.list.splice(p.list.indexOf(i),1);
 else p.list.push(i);
 return refresh()
 }
 if(cmd.startsWith('tray')){
 if(p.pick==null){$('#msg').textContent='Önce bir parça seç.';return}
 p.list[p.pick]=+cmd.slice(4);p.pick=null;return refresh()
 }
 ;({map,bag,journal,guide,pause})[cmd]?.()
});
window.addEventListener('keydown',e=>{
 if(state!=='play'||e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.toLowerCase();if(!['a','s','w','d','arrowleft','arrowright','arrowdown','arrowup','e',' ','escape','p'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='p'||k==='escape')pause();else if(k==='e'||k===' ')use(near);else keys[k]=true
});
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
window.addEventListener('blur',()=>{if(state==='play')pause()});
window.addEventListener('pagehide',()=>{if(d.started)save()});
let last=performance.now();
function frame(now){if(state==='play')tick(Math.min(.05,(now-last)/1000));last=now;requestAnimationFrame(frame)}
home();requestAnimationFrame(frame)
})();
