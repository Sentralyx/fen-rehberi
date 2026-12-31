(() => {
'use strict';
const host=document.getElementById('oyun'),root=host.attachShadow({mode:'open'});
const url=k=>new URL('../img/oyun/uzay-'+k+'.webp',document.currentScript.src).href;
const art=['atlas','ships','sky','gorevi'].map(k=>{const img=new Image();img.src=url(k);return img});
const bodies=['Güneş','Merkür','Venüs','Dünya','Mars','Asteroit kuşağı','Jüpiter','Satürn','Uranüs','Neptün','Ay'];
// Görev, bölge, uçuş kuralı, hedef sayısı, telsiz mesajı ve günlüğe işlenen gözlem.
const missions=[
 ['Mavi gezegen',3,'earth',2,'Turkuaz halkalara uç. Yaklaşınca Tara’ya bas.','Sıvı su, uygun sıcaklık ve atmosfer Dünya’da yaşamı destekler. Ay, Dünya’nın tek doğal uydusudur.'],
 ['Ay’ın peşinde',10,'moon',3,'Ay çevresindeki hareketli sondaları takip et.','Ay kendi ekseninde dönerken Dünya çevresinde de dolanır. Bu iki hareketin süreleri yaklaşık eşittir.'],
 ['Işığın dört yüzü',3,'phase',4,'Ay’ı yörüngesinde ilerlet. Dört ana evreyi sırayla kaydet.','Ay ışık üretmez. Güneş’in aydınlattığı yarısının Dünya’dan görülen bölümü değişir.'],
 ['Gündüz gölgesi',3,'solar',1,'Yeni ay konumunu bul. Ay’ın gölgesi Dünya’ya ulaşmalı.','Güneş tutulmasında sıra Güneş – Ay – Dünya’dır. Ay’ın gölgesi Dünya’nın küçük bir bölümüne düşer.'],
 ['Kızıl gece',3,'lunar',1,'Dolunayda Ay’ı Dünya’nın gölgesine getir.','Ay tutulmasında sıra Güneş – Dünya – Ay’dır. Ay’ın yörüngesi eğik olduğu için her ay tutulma olmaz.'],
 ['Işık yelkeni',0,'sun',3,'Altın ışınlara girip enerji topla. Sondaları tara.','Güneş bir yıldızdır. Dünya’nın başlıca ısı ve ışık kaynağıdır. Güneş panelleri ışığı elektriğe dönüştürür.'],
 ['İki uç arasında',1,'heat',4,'Aydınlık ve karanlık tarafı sırayla ölç. Turuncu bölgede oyalanma.','Güneş’e en yakın ve en küçük gezegen Merkür’dür. Çok ince gaz örtüsü ısıyı tutamaz. Gece ve gündüz sıcaklıkları çok farklıdır.'],
 ['Bulut perdesi',2,'cloud',3,'Bulutlar sinyali zayıflatıyor. Yaklaş ve tarayıcıyı çalıştır.','Venüs’ün kalın, karbondioksitçe zengin atmosferi güçlü sera etkisi yaratır. Venüs, Merkür’den bile sıcaktır.'],
 ['Pasın izi',4,'ore',4,'Kızıl örnekleri topla. Buzları bu görevde bırak.','Mars’ın kızıl rengi yüzeyindeki demir oksitlerden gelir. Kayalık yüzeyinde dev volkanlar ve kanyonlar vardır.'],
 ['Kutup arşivi',4,'ice',3,'Bu kez buz örneklerini bul. Kızıl taşları geç.','Mars’ın kutuplarında su buzu ve donmuş karbondioksit bulunur.'],
 ['Kayalık geçit',5,'belt',5,'Kayalara çarpmadan işaretli geçitlerden uç.','Ana asteroit kuşağı Mars ile Jüpiter arasındadır. Asteroitler Güneş çevresinde dolanır. Gerçekte araları çok açıktır.'],
 ['Metal avı',5,'metal',4,'Altın renkli metal örneklerini bul. Hareketli kayalardan sakın.','Asteroitler kaya ve metal içerebilir. Atmosferde görülen ışık olayına meteor, yere ulaşan parçaya meteorit denir.'],
 ['Devin çekimi',6,'gravity',4,'Çekime karşı yön ver. Yörünge sondalarını tara.','Jüpiter en büyük gezegendir. Gaz devi olduğu için üzerine inilebilecek katı bir yüzeyi yoktur.'],
 ['Fırtına nöbeti',6,'storm',3,'Hareketli gözlem noktasını izle. Kırmızı Leke’yi uzaktan tara.','Büyük Kırmızı Leke, Jüpiter atmosferinde uzun süredir devam eden dev bir fırtınadır.'],
 ['Halka dansı',7,'rings',5,'Halkalar boyunca ilerle. Buz parçalarını topla.','Satürn’ün halkaları çoğunlukla buz parçalarından oluşur. Dört dış gezegenin de halkaları vardır.'],
 ['Yan yatmış dünya',8,'axis',4,'Eğik eksenin iki ucundaki işaretleri sırayla tara.','Uranüs’ün eksen eğikliği yaklaşık 98 derecedir. Bu buz devi yan yatmış gibi döner.'],
 ['Mavi kasırga',9,'wind',5,'Rüzgâr modelinde sürüklenmeyi frenle dengele. Sondaları tara.','Neptün Güneş’e en uzak gezegendir. Atmosferinde çok güçlü rüzgârlar eser. Uzay boşluğunda bu tür hava akımları yoktur.'],
 ['Eve dönüş',3,'return',5,'Önce iç gezegenleri Güneş’ten dışa doğru seç. Sonra istasyona dön.','Merkür, Venüs, Dünya ve Mars kayalık iç gezegenlerdir. Ana kuşağın ötesinde Jüpiter, Satürn, Uranüs ve Neptün bulunur.']
].map(([title,body,mode,n,hint,fact])=>({title,body,mode,n,hint,fact}));
const phases=['Yeni ay','İlk dördün','Dolunay','Son dördün'];
const secrets=['Ay’da atmosfer çok seyrektir.','Venüs kendi ekseninde çoğu gezegenin ters yönünde döner.','Satürn’ün ortalama yoğunluğu sudan düşüktür.','Neptün’ün büyük uydusu Triton’dur.'];
const hidden=[1,7,14,16];
const mods=[['İyon motoru','Yakıt tüketimi %30 azalır.'],['Spektrometre','Tarama menzili 28 birim artar.'],['Kalkan örgüsü','Çarpışma hasarı %40 azalır.'],['Güneş paneli','Enerji iki kat hızlı yenilenir.']];
const key='ders-uzay-piko-1';
let data={stars:Array(18).fill(0),money:0,gear:[],secret:[],run:null,visited:[]},persistent=true;
try{const o=JSON.parse(localStorage.getItem(key));if(o?.stars?.length===18)Object.assign(data,o)}catch{persistent=false}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{persistent=false}}
const done=()=>data.stars.filter(Boolean).length;
const has=i=>data.gear.includes(i);
const sum=()=>data.stars.reduce((a,b)=>a+b,0);
const tau=Math.PI*2, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=q=>root.querySelector(q);
root.innerHTML=`<style>
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
main{position:relative;isolation:isolate;height:clamp(565px,81cqw,840px);overflow:hidden;color:#f3faff;background:#030819 url("${url('sky')}") center/cover;border-radius:20px;font:700 clamp(14px,2cqw,21px)/1.35 Nunito,system-ui,sans-serif;user-select:none;--ice:#74f9ff;--hot:#ffcf65}
main:fullscreen,main.wide{height:100dvh;width:100%;border-radius:0}
main.wide{position:fixed;inset:0;z-index:99999}
button{font:inherit;color:inherit;border:1px solid #6fcbff73;border-radius:13px;min-height:44px;background:linear-gradient(#184071ed,#0c1937f7);box-shadow:inset 0 1px #fff2,0 4px 10px #0004;padding:.62em 1em;cursor:pointer;touch-action:manipulation}
button:enabled:hover,button:focus-visible{outline:2px solid var(--ice);filter:brightness(1.15)}
button:active,.down{translate:0 2px;filter:brightness(1.4)}
button:disabled{opacity:.53;cursor:default}
.gold{background:linear-gradient(120deg,#fff09d,#ffa239);color:#301c22;border:1px solid #fff1b3;box-shadow:0 4px #aa4b24,0 7px 24px #ff922044;font-weight:900}
#view,section{height:100%}
#full{position:absolute;top:6px;right:6px;width:44px;padding:8px;display:grid;place-items:center}
section{overflow:auto;padding:5% 6%;display:flex;flex-direction:column;background:linear-gradient(105deg,#02091ce8,#06133377)}
article{margin:auto 0}
h1,h2,p{margin:0 0 .68em}
h1{font-size:clamp(36px,min(8.7cqw,11vh),98px);font-weight:1000;line-height:.97;letter-spacing:-.055em;text-shadow:0 5px 20px #0009}
h2{font-size:1.65em;line-height:1.1;padding-right:32px}
em{font-style:normal;color:var(--ice)}
strong{color:var(--hot)}
small{display:block;font-size:.88em;color:#c5d7f1;margin:.55em 0}
.intro{background:linear-gradient(90deg,#030b20ed,transparent 80%),linear-gradient(0deg,#030a21 0%,transparent 42%),url("${url('gorevi')}") center/cover;justify-content:flex-end}
.intro article{margin:0}
.intro h1 span{display:block;font-size:.49em;letter-spacing:-.025em;color:var(--ice);margin:.5em 0 1.6em}
nav,.line,.talk{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.line{justify-content:space-between;border-top:1px solid #77bdff45;padding:.65em 0;flex-wrap:nowrap}
.line div{flex:1}
.talk{flex-wrap:nowrap;background:linear-gradient(90deg,#102956e8,#0b1937cc);border:1px solid #6feafa57;border-radius:20px;padding:10px;margin:1em 0}
.sprite{display:inline-block;flex:none;width:clamp(50px,10cqw,112px);aspect-ratio:1;background:url("${url('atlas')}") var(--pos)/400% 400%;mix-blend-mode:screen}
.sprite.craft{background-image:url("${url('ships')}");background-size:200% 200%;mix-blend-mode:normal}
.talk .sprite{animation:float 3s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-5px) rotate(4deg)}}
.chart{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:.7em 0;background:repeating-radial-gradient(ellipse at 0 25%,transparent 0 60px,#82caff30 61px,transparent 62px 93px)}
.chart button{padding:3px 0;background:#010b2066;border-color:transparent;font-size:.86em;display:grid;justify-items:center}
.chart .current{border-color:#83ebff;background:#1777964d}
.chart .sprite{width:min(13cqw,114px)}
.list{display:grid;gap:7px;margin:.7em 0}
.list button{text-align:left}
.medal{font-size:2.8em;letter-spacing:.15em;color:var(--hot);animation:award .7s ease-out}
@keyframes award{from{transform:scale(.55);opacity:0}}
#flight{height:100%;display:flex;flex-direction:column;touch-action:none;overflow:hidden}
header,footer,#radio{display:flex;align-items:center;gap:9px;background:#040d24ed;padding:6px 9px}
header{padding-right:55px}
header button{margin-left:auto;padding:6px}
.gauge{flex:1;min-width:0;font-size:.84em}
.gauge i{display:block;height:6px;background:#34425c;border-radius:4px;overflow:hidden;margin-top:4px}
.gauge b{display:block;height:100%;background:var(--c)}
#space{position:relative;flex:1;min-height:0}
canvas{display:block;width:100%;height:100%;touch-action:none}
#radio{font-size:.92em;line-height:1.2;min-height:4.5em;border-block:1px solid #70cfee44}
#radio .sprite{width:3.5em;animation:float 3s ease-in-out infinite}
footer{justify-content:space-between;gap:6px;padding-bottom:10px}
footer button{padding:.55em .75em}
#stick{position:relative;width:76px;height:76px;flex:none;background:radial-gradient(#487ead77,#0a1d38 64%,#6894b9 66%,#0b192b 70%);border-radius:50%;touch-action:none}
#stick i{position:absolute;inset:22%;background:radial-gradient(at 30% 20%,#9ef8ff,#2272a7 60%,#103451);border-radius:50%;box-shadow:0 3px 8px #000b}
#action{min-width:5em}
#model{width:100%;height:auto;aspect-ratio:900/330;max-height:340px;object-fit:contain}
@container(max-width:355px){#action{min-width:46px}footer{gap:3px}footer button{font-size:13px}}
input{accent-color:cyan;width:100%;height:40px}
@container(max-width:520px){section{padding:15px}.intro{background-position:64% center}button{padding:8px}header{gap:5px;padding-left:5px}.gauge{font-size:12px}.gauge span{display:block}footer{padding:6px 4px}footer button{padding:5px}#stick{width:65px;height:65px}.chart button{font-size:11px}#radio{font-size:13px}.chart{gap:2px}}
@media(max-height:500px){main:fullscreen,main.wide{font-size:13px}#stick{width:52px;height:52px}footer,#radio{padding:2px 7px}#radio{min-height:36px}#radio .sprite{width:32px}header{padding-block:4px}#model{height:140px}}
</style><main><div id="view"></div><button id="full" aria-label="Tam ekran"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14"/></svg></button></main>`;

const main=$('main'),view=$('#view');
const sprite=i=>{const n=i<16?4:2,j=i%16;return `<i class="sprite ${n===2?'craft':''}" style="--pos:${j%n*100/(n-1)}% ${Math.floor(j/n)*100/(n-1)}%"></i>`};
const btn=(a,label,cls='',off=false)=>`<button data-a="${a}" class="${cls}" ${off?'disabled':''}>${label}</button>`;
const talk=t=>`<div class="talk">${sprite(18)}<div><em>PİKO</em><br>${t}</div></div>`;
const scale='Mesafeler, boyutlar ve zaman temsilidir. Sondalar, üsler ve uçuş koşulları oyun kurgusudur.';
let g=data.run,active=false,keys={},aim=null,joy=null,anim,last,particles=[],freeMap=false;
const info=()=>g.free?{title:'Serbest keşif',body:g.body,mode:'free',n:Infinity,hint:'Sondaları tara. Yeni bir bölge için Harita’yı aç.'}:missions[g.i];
function release(){keys={};aim=joy=null;if($('#stick i'))$('#stick i').style.transform=''}
function stop(){active=false;cancelAnimationFrame(anim);release()}
function panel(html,cls=''){
 stop();view.innerHTML=`<section class="${cls}"><article>${html}${persistent?'':'<small>Kayıt kapalı. İlerleme yalnızca bu oturumda saklanır.</small>'}</article></section>`;
}
function home(){
 panel(`<em>YILDIZ FİLOSU &nbsp; / &nbsp; 01</em><h1>Uzay Görevi<span>Güneş Sistemi Kâşifi</span></h1>
 <nav>${g?btn('resume','Devam et','gold'):btn('m'+Math.min(done(),17),done()===18?'Son görevi tekrarla':'Göreve başla','gold')}${btn('map','Harita')}${btn('log','Günlük')}${btn('help','Kontroller')}</nav>
 <small>${done()} / 18 görev &nbsp; · &nbsp; ${sum()} yıldız &nbsp; · &nbsp; ${data.money} kredi</small>`,'intro');
}
function help(){
 panel(`<h2>Uçuş okulu</h2>${talk('Ben Piko. Turkuaz işaret hedefi, sarı işaret istasyonu gösterir. Mor parıltıları kaçırma!')}
 <p>Yön tuşları veya WASD ile hızlan. Fareyle hedefe basılı tut veya soldaki kolu sürükle. Boşluk fren yapar.</p>
 <p>E ile tara, F ile geçici koruma aç. Enerji kendiliğinden dolar. Örnekleri üzerinden geçerek al. İstasyona yaklaşınca ikmal otomatik başlar.</p>
 <p>P ile duraklat. Görevi bitirerek bir yıldız, hasar almadan ve yakıtı %30’un üstünde tutarak iki ek yıldız kazan. Modellerde her hatalı kayıt bir yıldız eksiltir.</p>
 <small>${scale}</small><nav>${g?btn('resume','Uçuşa dön','gold'):''}${btn('home','Ana ekran')}</nav>`);
}
function map(free=false){
 freeMap=free;
 const order=[0,1,2,3,4,5,6,7,8,9];
 panel(`<h2>${free?'Serbest keşif':'Güneş Sistemi'}</h2><em>Güneş’ten dışa doğru · soldan sağa</em>
 <div class="chart">${order.map(b=>btn('b'+b,sprite(b)+(b===5?'Kuşak':bodies[b]),b===missions[done()]?.body?'current':'')).join('')}</div>
 <nav>${btn('b10','Dünya’nın uydusu · Ay')}${!free&&done()===18?btn('free','Serbest keşif','gold'):''}</nav>
 <small>${scale}</small>
 <nav>${!free&&done()<18?btn('m'+done(),'Görev '+(done()+1),'gold'):''}${btn('dock','İstasyon')}${btn('log','Günlük')}${btn('home','Giriş')}</nav>`);
}
function region(b){
 const list=missions.map((m,i)=>({...m,i})).filter(m=>m.body===b);
 panel(`<div class="line">${sprite(b)}<div><h2>${bodies[b]}</h2>${b===5?'Mars ile Jüpiter arasında':b===10?'Doğal uydu':b===0?'Yıldız':b<=4?'Karasal gezegen':'Dış gezegen'}</div></div>
 <div class="list">${freeMap?btn('f'+b,'Bölgeye uç','gold'):list.map(m=>btn('m'+m.i,(m.i+1)+' · '+m.title+' '+(m.i>done()?'· Kilitli':'★'.repeat(data.stars[m.i])),m.i===done()?'gold':'',m.i>done())).join('')}</div>
 ${g?'<small>Yeni uçuş başlatırsan mevcut uçuş kaydının yerini alır.</small>':''}${btn(freeMap?'free':'map','Harita')}`);
}
function log(){
 const medals=[['İlk sinyal',done()>=1],['Gölge ustası',done()>=5],['Mühendis',data.gear.length===4],['Arşivci',data.secret.length===4],['Kaptan',done()===18],['Kusursuz rota',sum()===54]];
 panel(`<h2>Kaptan günlüğü</h2><strong>${sum()} / 54 ★ · ${data.secret.length} / 4 gizli keşif</strong>
 <p>${medals.map(([s,v])=>v?'<em>'+s+'</em>':s+' (kilitli)').join(' · ')}</p>
 <nav>${btn('home','Giriş')}${btn('map','Harita')}${g?btn('resume','Devam et'):''}</nav>
 ${!done()?talk('Görevleri bitirdikçe gözlemlerini buraya yazacağım.'):''}
 ${missions.map((m,i)=>data.stars[i]?`<div class="line">${sprite(m.body)}<div><strong>${i+1} · ${m.title} ${'★'.repeat(data.stars[i])}</strong><br>${m.fact}</div></div>`:'').join('')}
 ${data.secret.map(i=>talk(secrets[i])).join('')}
 ${data.visited.length?'<p>Serbest uçuşta tarananlar · '+data.visited.map(i=>bodies[i]).join(', ')+'</p>':''}${btn('home','Giriş')}`);
}
function dock(){
 panel(`<div class="line">${sprite(17)}<div><h2>Yörünge üssü</h2><strong>${data.money} kredi</strong></div></div>
 <small>Uçuşta sarı işarete yaklaşarak ücretsiz ikmal yapabilirsin.</small>
 ${mods.map(([name,desc],i)=>`<div class="line"><div>${name}<small>${desc}</small></div>${btn('u'+i,has(i)?'Takılı':(i+2)*30+' kredi','gold',has(i)||data.money<(i+2)*30)}</div>`).join('')}
 <nav>${g?btn('resume','Devam et','gold'):''}${btn('map','Harita')}</nav>`);
}
function brief(i){
 const m=missions[i];
 panel(`<em>GÖREV ${i+1} / 18 &nbsp; · &nbsp; ${bodies[m.body]}</em>
 <div class="line">${sprite(m.body)}<div><h2>${m.title}</h2></div></div>
 ${talk(m.hint)}<p>${i===0?'Yön tuşları, fare veya sol kol ile uç. Boşluk fren, E tarama, F koruma.':i>=2&&i<=4?'Yörünge modelinde sürgüyü kullan.':'Turkuaz işareti izle. Sarı istasyonda ikmal yap.'}</p>
 <small>${scale}</small>${g?'<small>Başlatınca önceki uçuş kaydı değişir.</small>':''}
 <nav>${btn('s'+i,'Başlat','gold')}${btn('map','Harita')}${g?btn('resume','Kayda dön'):''}</nav>`);
}
const base={x:115,y:350},center={x:550,y:350};
function start(i,body=null){
 g=data.run={i,free:body!==null,body,x:194,y:350,vx:0,vy:0,angle:Math.PI/2,t:0,k:0,errors:0,shield:100,energy:100,fuel:100,guard:0,immune:0,scan:0,deg:48,rocks:[],msg:'',ttl:0};
 const m=info(),count=g.free?5:m.body===5?10:i<6?0:Math.floor(i/3);
 for(let j=0;j<count;j++)g.rocks.push({x:335+Math.random()*720,y:40+Math.random()*610,vx:(Math.random()-.5)*95,vy:(Math.random()>.5?1:-1)*(24+Math.random()*45),r:16+Math.random()*13});
 if(m.mode==='sun')g.energy=25;
 save();resume();
}
function resume(){if(!g)return home();if(!g.free&&g.i>=2&&g.i<=4)model();else fly()}
function pause(){
 if(!g)return;save();
 panel(`<h2>${info().title}</h2>${talk(info().hint)}<p>İlerleme · ${g.k} ${g.free?'tarama':'/ '+info().n}</p><nav>${btn('resume','Devam','gold')}${btn('restart','Yeniden başlat')}${btn('help','Kontroller')}${btn('log','Günlük')}${btn('dock','İstasyon')}${btn(g.free?'free':'map','Harita')}${btn('home','Giriş')}</nav>`);
}
function finish(){
 const m=info(),i=g.i,stars=i>=2&&i<=4?Math.max(1,3-g.errors):1+Number(!g.errors)+Number(g.fuel>30);
 const gain=10+10*stars;
 data.money+=gain;data.stars[i]=Math.max(data.stars[i],stars);data.run=g=null;save();
 panel(`<em>GÖREV ${i+1} TAMAMLANDI</em><h2>${m.title}</h2><div class="medal">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div><strong>+${gain} kredi · Günlüğe kaydedildi</strong>
 ${talk(m.fact)}<nav>${i===17?btn('free','Serbest keşif','gold'):btn('m'+(i+1),'Sonraki görev','gold')}${btn('dock','İstasyon')}${btn('log','Günlük')}${btn('m'+i,'Tekrar')}</nav>`);
}
// Göksel cisimler siyah fondan ekran karışımıyla, araçlar alfa kanalıyla çizilir.
function draw(c,i,x,y,size,rot=0){
 const img=art[i<16?0:1],n=i<16?4:2,j=i%16;
 if(!img.naturalWidth)return;
 const w=img.naturalWidth/n,h=img.naturalHeight/n;
 c.save();c.translate(x,y);c.rotate(rot);
 if(i<16)c.globalCompositeOperation='screen';
 c.drawImage(img,j%n*w+1,Math.floor(j/n)*h+1,w-2,h-2,-size/2,-size/2,size,size);c.restore();
}
function ring(c,x,y,r,color,width=2,end=tau){
 c.beginPath();c.arc(x,y,r,-Math.PI/2,end-Math.PI/2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function line(c,x,y,u,v,color,width=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function label(c,s,x,y,color='#edffff',size=17){
 c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.shadowColor='#000';c.shadowBlur=5;c.fillText(s,x,y);c.shadowBlur=0;
}
function model(){
 const m=info();
 panel(`<em>YÖRÜNGE MODELİ · ${g.i+1} / 18</em><h2>${m.title}</h2>
 <canvas width="900" height="330" id="model"></canvas>
 <div id="goal"></div><input type="range" min="0" max="360" step="2" value="${g.deg}" aria-label="Ay’ın yörüngedeki konumu">
 <div id="feedback">${m.hint}</div>
 <small>Üstten görünüş · Güneş solda. Ölçekler temsili. Tutulma için yörüngelerin kesiştiği doğrultuyu modelliyoruz.</small>
 <nav>${btn('record','Kaydet','gold')}${btn('pause','Duraklat')}</nav>`);
 $('input').oninput=e=>{g.deg=+e.target.value;save();paintModel()};
 paintModel();
}
function paintModel(){
 if(!$('#model'))return;
 const c=$('#model').getContext('2d'),a=g.deg*Math.PI/180,x=545-148*Math.cos(a),y=165+148*Math.sin(a);
 c.clearRect(0,0,900,330);
 const phase=g.i===2,goal=phase?g.k:g.i===3?0:2;
 $('#goal').textContent=(phase?'Sıradaki evre · '+phases[goal]:'Hedef · '+(goal?'Ay tutulması':'Güneş tutulması'))+'  /  '+g.deg+'°';
 for(let j=-2;j<=2;j++)line(c,110,165+j*29,760,165+j*29,'#ffcb542f',3);
 ring(c,545,165,148,'#7beafa77');
 draw(c,0,95,165,190);
 if(!phase){
   c.fillStyle='#01030ee6';c.beginPath();
   c.moveTo(545,123);c.lineTo(830,145);c.lineTo(830,185);c.lineTo(545,207);c.fill();
 }
 draw(c,3,545,165,112);
 if(!phase&&x<545){
   c.fillStyle='#000412eb';c.beginPath();c.moveTo(x,y-22);c.lineTo(x+173,y-4);c.lineTo(x+173,y+4);c.lineTo(x,y+22);c.fill();
 }
 draw(c,10,x,y,56);
 c.fillStyle='#02071bef';c.beginPath();c.arc(x,y,22,-Math.PI/2,Math.PI/2);c.fill();
 if(!phase&&x>545&&Math.abs(y-165)<28){c.fillStyle='#8d2914d9';c.beginPath();c.arc(x,y,22,0,tau);c.fill()}
 label(c,'Güneş',95,283,'#ffc85a',26);label(c,'Dünya',545,235,'#8deeff',24);
 // Dünya’dan görülen diskin her yatay kesitinde aydınlık genişliğini hesapla.
 draw(c,10,817,155,128);
 c.fillStyle='#030617';
 for(let h=-50;h<=50;h++){
   const w=Math.sqrt(2500-h*h);
   c.fillRect(817-(g.deg<=180?w:w*Math.cos(a)),155+h,w*(1+Math.cos(a)),1.3);
 }
 if(g.i===4&&Math.abs(g.deg-180)<=6){c.fillStyle='#942c18df';c.beginPath();c.arc(817,155,50,0,tau);c.fill()}
 ring(c,817,155,51,'#a1d0ff88');label(c,'Dünya’dan',817,246,'#fff',22);
}
function record(){
 const target=g.i===2?g.k*90:g.i===3?0:180;
 const err=Math.abs(g.deg-target);
 if(Math.min(err,360-err)>6){
   g.errors++;$('#feedback').textContent=g.i===2?['Ay, Dünya ile Güneş arasında olmalı.','Sağ yarısı aydınlık olmalı.','Aydınlık yüzün tamamını görmelisin.','Sol yarısı aydınlık olmalı.'][g.k]:g.i===3?'Ay solda, Güneş ile Dünya arasında olmalı.':'Dünya ortada kalmalı. Ay’ı sağa taşı.';save();return;
 }
 if(++g.k===info().n){finish();return}
 $('#feedback').textContent=phases[g.k-1]+' kaydedildi. Ay’ı bir çeyrek tur ilerlet.';save();paintModel();
}
const points=[[330,240],[735,180],[815,455],[455,571],[286,420]];
const sampleIds={ore:13,ice:12,metal:14,rings:12};
function target(){
 const {mode}=info(),k=g.k%5;
 let [x,y]=points[k],id=sampleIds[mode]??19;
 const a=g.t*.26+k*2.1;
 switch(mode){
 case 'moon':x=550+222*Math.cos(a);y=350+196*Math.sin(a);break;
 case 'heat':x=k%2?775:325;y=k<2?235:470;break;
 case 'axis':x=k%2?810:290;y=350+(x-550)*.14+(k<2?-18:18);break;
 case 'storm':x=550+230*Math.cos(a);y=350+211*Math.sin(a);break;
 case 'rings':{
   const b=2.9+k*1.257+g.t*.08;
   x=550+295*Math.cos(b)*.845+169*Math.sin(b)*.535;
   y=350-295*Math.cos(b)*.535+169*Math.sin(b)*.845;break;
 }
 case 'belt':x=280+k*170;y=k%2?510:200;break;
 case 'return':if(k===4)return {...base,id:17};id=k+1;[x,y]=points[[2,0,3,1][k]];break;
 }
 return {x,y,id};
}
function say(msg,seconds=3){g.msg=msg;g.ttl=seconds}
function range(){return (info().mode==='cloud'?44:83)+(has(1)?28:0)}
function burst(x,y,color,n=20){
 for(let j=0;j<n;j++){const a=Math.random()*tau,v=30+Math.random()*95;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.3+Math.random()*.45,color})}
}
function hit(message){
 if(g.immune>0||g.guard>0)return;
 g.shield=Math.max(0,g.shield-(has(2)?15:25));g.immune=2;g.errors++;burst(g.x,g.y,'#ff905b');say(message);
}
function collect(){
 const m=info();g.k++;g.scan=0;burst(g.x,g.y,'#86ffff',32);
 if(g.free){
   if(!data.visited.includes(g.body))data.visited.push(g.body);
   data.money+=3;say(missions.find(v=>v.body===g.body).fact,6);
 }else if(g.k===m.n){finish();return}
 else say(m.mode==='return'?(g.k===4?'Sıra doğru! Sarı istasyona dön.':'Sırada '+bodies[g.k+1]+' var.'):m.mode==='heat'?(g.k%2?'Gündüz çok sıcak. Şimdi gece tarafını ölç.':'Gece hızla soğur. Aydınlık tarafa dön.'):m.fact,4);
 save();
}
function action(){
 if(!active)return;
 const m=info();
 if(m.mode in sampleIds||['belt','return'].includes(m.mode)){say('İşaretin üzerinden geç.');return}
 if(g.scan>0)return;
 if(dist(g,target())>range()){say('Turkuaz halkanın içine yaklaş.');return}
 if(g.energy<24){say('Tarama için 24 enerji gerekiyor.');return}
 g.energy-=24;g.scan=.85;
}
function guard(){
 if(!active||g.guard>0)return;
 if(g.energy<30){say('Koruma için 30 enerji gerekiyor.');return}
 g.energy-=30;g.guard=4;
}
let canvas,c,W,H,z,ox,oy,thrust=false;
const starfield=Array.from({length:210},()=>[Math.random(),Math.random(),.2+Math.random()]);
const secretAt={x:994,y:92};
function hiddenIndex(){return hidden.indexOf(g.i)}
function secretReady(){
 const i=g.free?[10,2,7,9].indexOf(g.body):hiddenIndex();
 return i>=0&&!data.secret.includes(i)?i:-1;
}
function camera(){
 W=canvas.clientWidth;H=canvas.clientHeight;
 const dpr=Math.min(2,devicePixelRatio||1);
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 }
 c.setTransform(dpr,0,0,dpr,0,0);
 z=Math.max(W/1100,H/700,Math.min(W/650,H/440),.46);
 ox=clamp(g.x-W/(2*z),0,Math.max(0,1100-W/z));
 oy=clamp(g.y-H/(2*z),0,Math.max(0,700-H/z));
}
function gauge(id,v){
 $('#'+id+' span').textContent=Math.ceil(v);
 $('#'+id+' b').style.width=v+'%';
}
function flightUI(){
 const m=info(),d=dist(g,target()),auto=m.mode in sampleIds||['belt','return'].includes(m.mode);
 gauge('fuel',g.fuel);gauge('energy',g.energy);gauge('shield',g.shield);
 $('#text').textContent=g.ttl>0?g.msg:dist(g,base)<73?'İkmal başladı. Yakıt, enerji ve kalkan yenileniyor.':g.fuel<20?'Yakıt azalıyor. Sarı istasyona dön.':m.mode==='return'?(g.k===4?'İstasyona dön.':'Sıradaki gezegen · '+bodies[g.k+1]):m.hint;
 $('#status').textContent=bodies[m.body]+' · '+(g.free?g.k+' tarama':g.k+' / '+m.n);
 $('#guard').textContent=g.guard>0?Math.ceil(g.guard)+' sn':'Koru';
 $('#action').textContent=auto?'Frenle':g.scan?'Tarama…':d<=range()?'Tara!':'Tara';
}
function fly(){
 stop();particles=[];
 const auto=info().mode in sampleIds||['belt','return'].includes(info().mode);
 const gaugeHTML=(id,name,color)=>`<div class="gauge" id="${id}" style="--c:${color}">${name} <span></span><i><b></b></i></div>`;
 view.innerHTML=`<div id="flight"><header>${gaugeHTML('fuel','Yakıt','#ffc566')}${gaugeHTML('energy','Enerji','#4ce9ff')}${gaugeHTML('shield','Kalkan','#a7a2ff')}${btn('pause','Duraklat')}</header>
 <div id="space"><canvas aria-label="Uçuş alanı"></canvas></div>
 <div id="radio">${sprite(18)}<div><em id="status"></em> &nbsp; <strong>PİKO</strong><br><span id="text"></span></div></div>
 <footer><div id="stick" aria-label="Yön kolu"><i></i></div>${btn(g.free?'free':'map','Harita')}
 <button id="guard">Koru</button>${auto?'':'<button id="brake">Fren</button>'}<button class="gold" id="action"></button></footer></div>`;
 canvas=$('canvas');c=canvas.getContext('2d');
 const pad=$('#stick');
 function pointer(el,move,up){
   let id=null;
   el.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;el.setPointerCapture(id);move(e)};
   el.onpointermove=e=>{if(e.pointerId===id)move(e)};
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(id===e.pointerId){id=null;up()}};
 }
 pointer(pad,e=>{
   const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(22,Math.hypot(x,y));
   joy={x:x/l,y:y/l};$('#stick i').style.transform=`translate(${joy.x*18}px,${joy.y*18}px)`;
 },()=>{joy=null;$('#stick i').style.transform=''});
 pointer(canvas,e=>{const r=canvas.getBoundingClientRect();aim={x:e.clientX-r.left,y:e.clientY-r.top}},()=>aim=null);
 pointer(auto?$('#action'):$('#brake'),()=>keys.Space=true,()=>keys.Space=false);
 if(!auto)$('#action').onclick=action;
 $('#guard').onclick=guard;
 active=true;last=performance.now();camera();flightUI();anim=requestAnimationFrame(loop);
}
function step(dt){
 const m=info(),mode=m.mode;
 g.t+=dt;g.ttl-=dt;g.guard=Math.max(0,g.guard-dt);g.immune=Math.max(0,g.immune-dt);
 let dx=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA));
 let dy=Number(!!(keys.ArrowDown||keys.KeyS))-Number(!!(keys.ArrowUp||keys.KeyW));
 if(joy){dx=joy.x;dy=joy.y}
 if(aim){dx=(aim.x/z+ox-g.x)/45;dy=(aim.y/z+oy-g.y)/45}
 const length=Math.max(1,Math.hypot(dx,dy));dx/=length;dy/=length;
 thrust=Math.hypot(dx,dy)>.06&&!keys.Space;
 if(thrust){
   const angle=Math.atan2(dy,dx)+Math.PI/2;
   g.angle+=Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle))*Math.min(1,dt*12);
   g.vx+=dx*dt*510;g.vy+=dy*dt*510;
   g.fuel=Math.max(0,g.fuel-dt*(has(0)?1.25:1.8));
 }
 const D=Math.max(1,dist(g,center));
 if(mode==='gravity'){g.vx+=(550-g.x)/D*dt*118;g.vy+=(350-g.y)/D*dt*118}
 if(mode==='wind'){g.vx+=Math.sin(g.t*1.4)*dt*208;g.vy+=Math.cos(g.t)*dt*65}
 const drag=Math.exp(-dt*(keys.Space?13:aim&&Math.hypot(dx,dy)<.8?7:thrust?2.15:2.9));
 g.vx*=drag;g.vy*=drag;
 g.x=clamp(g.x+g.vx*dt,25,1075);g.y=clamp(g.y+g.vy*dt,25,675);
 // Gezegeni geçmek yerine güvenli yörüngenin kenarından kay.
 const radius=m.body===5?0:m.body===6?142:m.body===7?92:111;
 const d=dist(g,center);
 if(d<radius){
   const a=Math.atan2(g.y-350,g.x-550);g.x=550+radius*Math.cos(a);g.y=350+radius*Math.sin(a);
   const dot=g.vx*Math.cos(a)+g.vy*Math.sin(a);
   if(dot<0){g.vx-=dot*Math.cos(a);g.vy-=dot*Math.sin(a)}
   if(mode==='sun'||mode==='gravity')hit('Güvenli yörünge sınırı! Biraz uzaklaş.');
 }
 const docked=dist(g,base)<73;
 if(docked){g.fuel=Math.min(100,g.fuel+dt*35);g.shield=Math.min(100,g.shield+dt*30)}
 const sunbeam=Math.abs(g.y-350)<85;
 g.energy=Math.min(100,g.energy+dt*(docked?50:mode==='sun'?(sunbeam?32:1):has(3)?10:5));
 if(mode==='heat'&&g.x<470&&!docked&&g.guard<=0){
   g.energy=Math.max(0,g.energy-dt*10);
   if(!g.energy)hit('Sıcak bölge! Soğumak için sağa uç.');
 }
 for(const rock of g.rocks){
   rock.x+=dt*rock.vx;rock.y+=dt*rock.vy;
   if(rock.x<240||rock.x>1070)rock.vx*=-1;
   if(rock.y<20||rock.y>680)rock.vy*=-1;
   if(dist(rock,g)<rock.r+17&&!docked){
     hit('Çarpışma! Koruma aç veya istasyonda onar.');
     rock.vx=(rock.x-g.x)*3;rock.vy=(rock.y-g.y)*3;
     rock.x=clamp(rock.x,245,1065);rock.y=clamp(rock.y,25,675);
   }
 }
 if(g.shield<=0||g.fuel<=0){
   const reason=g.shield<=0?'Kalkan tükendi.':'Yakıt bitti.';
   Object.assign(g,{x:base.x,y:base.y,vx:0,vy:0,shield:100,fuel:100,energy:100,scan:0,errors:g.errors+1});save();
   panel(`<h2>İstasyona çekildin</h2>${talk(reason+' Gemiyi onardım. Topladığın veriler güvende.')}<nav>${btn('resume','Sürdür','gold')}${btn('restart','Yeniden başlat')}</nav>`);return;
 }
 const secret=secretReady();
 if(secret>=0&&dist(g,secretAt)<52){data.secret.push(secret);data.money+=25;burst(g.x,g.y,'#ee8bff');say('Gizli kayıt! '+secrets[secret],6);save()}
 const t=target(),near=dist(g,t);
 if(g.scan>0){
   if(near>range()+30){g.scan=0;say('Sinyal kesildi. Frenle ve yeniden tara.')}
   else if((g.scan-=dt)<=0)collect();
 }else if((mode in sampleIds||mode==='belt'||mode==='return')&&near<47)collect();
 if(!active)return;
 if(mode==='return'||mode==='ore'||mode==='ice'){
   for(const item of decoys()){
     if(dist(g,item)<38&&g.immune<=0){
       g.immune=1.8;g.errors++;say(mode==='return'?'Sırayı koru. Önce '+bodies[g.k+1]+'!':'Bu örnek farklı. '+m.hint);
     }
   }
 }
 if(thrust&&Math.random()<dt*44){
   const angle=g.angle+(Math.random()-.5)*.32;
   particles.push({x:g.x-30*Math.sin(angle),y:g.y+30*Math.cos(angle),vx:-85*Math.sin(angle),vy:85*Math.cos(angle),life:.4,color:'#5dfbff'});
 }
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
 particles=particles.filter(p=>p.life>0);
}
function decoys(){
 const mode=info().mode;
 if(mode==='return')return [2,0,3,1].map((p,i)=>({x:points[p][0],y:points[p][1],id:i+1})).slice(g.k+1);
 if(mode==='ice'||mode==='ore')return [[335,484],[680,555],[890,292]].map(([x,y])=>({x,y,id:mode==='ore'?12:13}));
 return [];
}
function beacon(o,color,text){
 const x=(o.x-ox)*z,y=(o.y-oy)*z;
 if(x>24&&x<W-24&&y>28&&y<H-24)return;
 const px=clamp(x,39,W-39),py=clamp(y,26,H-26);
 c.save();c.translate(px,py);c.rotate(Math.atan2(y-py,x-px));line(c,-4,-6,4,0,color,3);line(c,4,0,-4,6,color,3);c.restore();
 label(c,text,px,py+(py>H-45?-13:18),color,12);
}
function render(){
 const m=info(),t=target(),mode=m.mode,clock=g.t;
 c.fillStyle='#020817';c.fillRect(0,0,W,H);
 if(art[2].naturalWidth){
   const size=Math.max(W/2,H)*1.22;
   c.drawImage(art[2],(W-size*2)*(.35+.22*Math.sin(m.body))-.04*ox,(H-size)*.45-.04*oy,size*2,size);
 }
 for(const [u,v,l] of starfield){
   const x=((W*u-(ox*.22+clock*5)*l)%W+W)%W,y=((H*v-oy*.2*l)%H+H)%H;
   c.fillStyle=l>.85?'#dbf9ffcb':'#8dc8ff80';c.fillRect(x,y,l*1.7,l*1.7);
 }
 c.save();c.scale(z,z);c.translate(-ox,-oy);
 const haze=c.createRadialGradient(550,350,50,550,350,435);
 haze.addColorStop(0,['#ffae47aa','#fb995459','#ffcd6e77','#47bdff77','#fc693a77','#9085b222','#f7b08787','#ffd99b77','#59ffe688','#226aff88','#adbfff55'][m.body]);haze.addColorStop(1,'transparent');
 c.fillStyle=haze;c.fillRect(0,0,1100,700);
 if(mode==='sun'){c.fillStyle='#ffd04130';c.fillRect(0,265,1100,170)}
 if(mode==='heat'){c.fillStyle='#ff692830';c.fillRect(0,0,470,700);label(c,'Gündüz',338,140,'#ffcd85',24);label(c,'Gece',770,140,'#abe1ff',24)}
 if(mode==='axis'){c.setLineDash([12,9]);line(c,190,300,910,400,'#b6feff',4);c.setLineDash([]);label(c,'98°',540,215,'#a4ffff',26)}
 if(mode==='wind')for(let i=0;i<30;i++){
   const x=(i*177+250*Math.sin(clock*1.4)+1100)%1100,y=i*23;
   line(c,x,y,x+85*Math.sin(clock*1.4),y+7,'#90e4ff77',2);
 }
 if(mode==='cloud'){
   for(let j=0;j<7;j++){const x=550+300*Math.sin(j+clock*.2),y=340+210*Math.cos(j*2+clock*.21);
     const fog=c.createRadialGradient(x,y,3,x,y,155);fog.addColorStop(0,'#ffca8266');fog.addColorStop(1,'transparent');c.fillStyle=fog;c.fillRect(x-155,y-155,310,310)}
 }
 if(m.body===5){
   for(let j=0;j<17;j++){c.globalAlpha=.34;draw(c,5,(j*153+clock*3)%1100,35+(j*93)%625,36+j%4*13,j)}
   c.globalAlpha=1;
 }else{
   if(mode==='rings'){c.beginPath();c.ellipse(550,350,295,169,-.565,0,tau);c.strokeStyle='#ffe5b88c';c.lineWidth=8;c.stroke()}
   draw(c,m.body,550,350,m.body===6?333:m.body===7?379:254);
   if(mode==='storm'){ring(c,582,397,29+4*Math.sin(clock*4),'#ff8556',3);line(c,t.x,t.y,582,397,'#ff996698',2)}
 }
 draw(c,17,115,350,123);ring(c,115,350,72,'#ffd875aa');label(c,'İKMAL',115,447,'#ffdb74',22);
 for(const r of g.rocks){draw(c,11,r.x,r.y,r.r*2.65,clock*.45+r.r);ring(c,r.x,r.y,r.r+3,'#fc765993',1.6)}
 for(const o of decoys()){draw(c,o.id,o.x,o.y,68);if(mode==='return')label(c,bodies[o.id],o.x,o.y+54)}
 if(secretReady()>=0){c.globalAlpha=.6+.35*Math.sin(clock*3);draw(c,15,secretAt.x,secretAt.y,55);ring(c,994,92,35,'#f49aff');c.globalAlpha=1}
 const automatic=mode in sampleIds||mode==='belt'||mode==='return';
 if(mode!=='belt'&&t.id!==17)draw(c,t.id,t.x,t.y,mode==='return'?68:56,mode==='return'?0:.1*Math.sin(clock*2));
 const color=dist(g,t)<range()?'#90ffad':'#58fcff';
 ring(c,t.x,t.y,automatic?44:range(),color+'69',3);
 c.setLineDash([13,8]);c.lineDashOffset=-clock*28;ring(c,t.x,t.y,39+4*Math.sin(clock*4),color,3);c.setLineDash([]);
 label(c,mode==='return'?(g.k===4?'Üs':bodies[t.id]):mode==='belt'?'Geçit':automatic?'Örnek':'Sonda',t.x,t.y-53,color,21);
 if(g.scan>0){
   const a=Math.atan2(350-t.y,550-t.x),r=dist(t,center);
   c.save();c.translate(t.x,t.y);c.rotate(a);
   const sweep=c.createLinearGradient(0,0,r,0);
   sweep.addColorStop(0,'#77ffffaf');sweep.addColorStop(1,'#38cfff11');
   c.fillStyle=sweep;c.beginPath();c.moveTo(0,0);c.lineTo(r,-54);c.lineTo(r,54);c.fill();
   line(c,0,0,r,50*Math.sin(g.scan*12),'#83ffffa8',3);c.restore();
   line(c,g.x,g.y,t.x,t.y,'#60ffff98',10);line(c,g.x,g.y,t.x,t.y,'#e4ffff',3);
   ring(c,t.x,t.y,48,'#b3ff7a',6,tau*(1-g.scan/.85));
 }
 for(const p of particles){c.globalAlpha=clamp(p.life*2,0,1);c.fillStyle=p.color;c.fillRect(p.x,p.y,5,5)}c.globalAlpha=1;
 c.save();c.translate(g.x,g.y);c.rotate(g.angle);
 if(thrust){
   for(const x of [-7,7]){
     const h=28+Math.random()*17,flame=c.createLinearGradient(x,21,x,h+20);
     flame.addColorStop(0,'white');flame.addColorStop(.3,'#34edff');flame.addColorStop(1,'#2987ff00');
     c.fillStyle=flame;c.beginPath();c.ellipse(x,22+h/2,5,h/2,0,0,tau);c.fill();
   }
 }
 draw(c,16,0,0,67);c.restore();
 if(g.guard>0||g.immune>0){
   const col=g.guard?'#74faff':'#ff7269';ring(c,g.x,g.y,42+Math.sin(clock*10)*3,col,3);
   c.fillStyle=col+'33';c.beginPath();c.arc(g.x,g.y,41,0,tau);c.fill();
 }
 c.restore();
 beacon(base,'#ffda78','İkmal');beacon(t,'#6ffaff','Hedef');
 if(secretReady()>=0&&Math.hypot(g.x-994,g.y-92)<430)beacon(secretAt,'#f89bff','Sinyal');
 if(g.immune>1.7){c.strokeStyle='#ff694ba6';c.lineWidth=7;c.strokeRect(0,0,W,H)}
}
let autoSave=0;
function loop(now){
 if(!active)return;
 const dt=Math.min(.05,(now-last)/1000);last=now;
 step(dt);if(!active)return;
 camera();render();flightUI();
 autoSave+=dt;if(autoSave>=1){save();autoSave=0}
 anim=requestAnimationFrame(loop);
}
view.onclick=e=>{
 const a=e.target.closest('button')?.dataset.a;
 if(!a)return;
 if(active)save();
 const commands={home,map,help,log,dock,resume,record,pause,free:()=>map(true),restart:()=>start(g.i,g.free?g.body:null)};
 if(commands[a]){commands[a]();return}
 const n=+a.slice(1);
 switch(a[0]){
 case 'b':region(n);break;
 case 'm':brief(n);break;
 case 's':start(n);break;
 case 'f':start(0,n);break;
 case 'u':if(!has(n)&&data.money>=(n+2)*30){data.gear.push(n);data.money-=(n+2)*30;save();dock()}break;
 }
};
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(main.requestFullscreen&&!main.classList.contains('wide')){
   try{await main.requestFullscreen();return}catch{}
 }
 main.classList.toggle('wide');
};
window.addEventListener('keydown',e=>{
 if(e.code==='Escape')main.classList.remove('wide');
 if(!active||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyF','KeyP','Escape'].includes(e.code))return;
 e.preventDefault();keys[e.code]=true;
 if(e.repeat)return;
 if(e.code==='KeyE')action();
 if(e.code==='KeyF')guard();
 if(e.code==='KeyP'||e.code==='Escape')pause();
});
window.addEventListener('keyup',e=>delete keys[e.code]);
window.addEventListener('blur',()=>{if(active)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause()});
window.addEventListener('pagehide',save);
art.forEach(img=>img.addEventListener('load',paintModel));
home();
})();
