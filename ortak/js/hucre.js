(() => {
'use strict';
const root=document.querySelector('#oyun').attachShadow({mode:'open'});
const scriptURL=document.currentScript.src;
const url=name=>new URL('../img/oyun/hucre-'+name+'.webp',scriptURL).href;
const images=['atlas','lim','miko','doku','sehri'].map(n=>{let im=new Image();im.src=url(n);return im});
const organs=[
 ['Çekirdek','DNA’yı taşır. Hücrenin faaliyetlerini genlerdeki bilgiyle yönetir.'],
 ['Mitokondri','Oksijenli solunumda besinlerden elde edilen enerji ATP’ye aktarılır. Bitkilerde de bulunur.'],
 ['Kloroplast','Işık enerjisiyle su ve karbondioksitten besin üretir. Fotosentezde oksijen açığa çıkar.'],
 ['Endoplazmik retikulum','Granüllü ER üzerindeki ribozomlarda üretilen salgı proteinleri ER’den Golgi’ye taşınır.'],
 ['Golgi aygıtı','Maddeleri işler, sınıflandırır ve keseciklere paketler. Salgı kesecikleri hücre zarına ulaşabilir.'],
 ['Sentrozom','Hayvan hücresinde iğ ipliklerinin düzenlenmesinde rol alır. Yüksek yapılı bitkilerde tipik sentrozom yoktur.'],
 ['Ribozom','Amino asitleri birleştirerek protein üretir. Hem hayvan hem bitki hücrelerinde bulunur.'],
 ['Lizozom','Enzimleriyle yıpranmış hücre yapılarını parçalar. Bazı yapı taşları yeniden kullanılabilir.'],
 ['Koful','Su ve çeşitli maddeleri depolar. Olgun bitki hücresinde genellikle büyük bir merkezî koful bulunur.'],
 ['Hücre zarı','Seçici geçirgendir. Hücreye giren ve hücreden çıkan maddeleri düzenler.'],
 ['Hücre duvarı','Zarın dışındaki selülozlu yapı bitkiye şekil ve destek verir. Madde seçimini zar yapar.'],
 ['Sitoplazma','Organellerin bulunduğu iç ortamdır. Burada birçok kimyasal tepkime ve madde hareketi gerçekleşir.']
];
const short=['Çekirdek','Mitokondri','Kloroplast','ER','Golgi','Sentrozom','Ribozom','Lizozom','Koful','Zar','Duvar','Sitoplazma'];
const names={e:'Enerji',f:'Besin',w:'Su',x:'Atık',p:'Protein',r:'ER yükü',b:'Paket',v:'Depo',d:'Hasarlı parça',h:'Sağlık',bal:'Denge',out:'Salgı',photo:'Fotosentez',air:'CO₂ alımı',resp:'Solunum',light:'Işık',dna:'DNA eşleme',spindle:'İğ iplikleri',split:'Bölünme',flow:'Akış',wall:'Destek',plan:'Üretim emri',store:'Depolama',recycle:'Sindirim',build:'Yeni birim',stable:'Dengeli tur',o:'Oksijen',co:'CO₂',repair:'Onarım',seed:'Hazırlık',night:'Gece solunumu'};
const model='Bu bir yönetim modeli. Boyutlar, konumlar, kaynak puanları, geliştirmeler ve tur süreleri temsilidir. Miko ve inşa alanları oyuna özgüdür.';
const tasks=[
 // Başlık, başlangıç değerleri, hedefler, öneri, tur bütçesi, odak.
 ['Sınır kapısı',{f:5,w:19},{f:30,w:40},'Zarı seç. Besin ve su için farklı geçişler kullan.',5,9],
 ['Enerji kesintisi',{e:9,o:0,f:20},{e:55,resp:1},'Zardan oksijen al. Mitokondri besin ve oksijeni birlikte kullanır.',7,1],
 ['Susuz kalan hücre',{w:12,v:34},{w:[43,68],v:10},'Kofuldaki suyu kullan. Depoda en az 10 su bırak.',6,8],
 ['İlk üretim',{f:8},{plan:1,p:2},'Çekirdekten üretim emri ver. Ribozom için besinlerden gelen amino asitler gerekir.',8,0],
 ['Taşıma tıkanıklığı',{p:3,r:0,e:8},{r:3},'Üç salgı proteinini ER ile taşı. Önce enerji açığını kapat.',8,3],
 ['Kesecik filosu',{r:2,x:52},{out:2,x:[0,30]},'Golgi’de paketle. Zar yoluyla salgıla ve atığı uzaklaştır.',9,4],
 ['Yıpranan parçalar',{d:4,x:24,f:6},{d:[0,0],x:[0,25],f:18},'Lizozomda parçala. Geri kazandığın yapı taşlarını koru, atıkları zardan çıkar.',9,7],
 ['Akış yeniden',{h:51,x:66,w:27},{h:80,flow:1,bal:70},'Sitoplazmadaki akışı düzenle. Dengeyi iyileştirip hücreye toparlanma süresi ver.',12,11],
 ['Yeni üretim mahallesi',{e:28,f:22},{build:1,p:3},'Boş bir inşa alanı seç. Üretim birimini ihtiyacına göre kur, sonra protein üret.',12,6],
 ['Kopya arşivi',{e:21,p:0},{dna:1,spindle:1},'Önce protein üret ve çekirdekte DNA’yı eşle. Ardından sentrozomun görevini başlat.',13,5],
 ['İki yeni hücre',{e:32,w:32,f:21},{split:1},'DNA eşleme, iğ iplikleri ve ardından bölünme. Son adım için denge en az 60 olmalı.',18,0],
 ['Yaprak şehri',{w:20,v:8},{wall:1,v:32,w:[30,75]},'Zardan su al. Büyük kofula su depola ve hücre duvarının desteğini gözlemle.',9,10],
 ['Işığı yakala',{co:0,light:0,f:4},{photo:1,f:25},'Işığı aç, zardan karbondioksit al. Kloroplastta su da gerekir.',8,2],
 ['Gündüzden geceye',{light:1,f:6,o:0,e:19},{photo:1,night:1},'Gündüz fotosentez yap. Işığı kapatınca mitokondriyi çalıştır. Solunum gündüz de sürer.',9,2],
 ['Kuraklık alarmı',{w:13,v:62,light:1},{photo:1,w:[36,66],v:14},'Dışarıdan su gelmiyor. Depodaki suyu fotosentez ve iç denge arasında paylaştır.',10,8],
 ['Fazla su',{w:95,v:12,h:58},{w:[38,62],v:45,h:74},'Suyu büyük kofula aktar. Hücre duvarı iç basınca karşı destek sağlar.',10,8],
 ['Kapalı sera',{co:0,o:24,light:1,f:24},{resp:1,photo:1,bal:75},'Dışarıdan CO₂ gelmiyor. Solunumda açığa çıkan karbondioksiti değerlendir.',10,1],
 ['Bitkide geri kazanım',{d:4,x:39,e:33},{recycle:2,x:[0,20],v:25},'Bu bitki hücresinde sindirim görevini de koful üstleniyor. Depo ve atığı birlikte yönet.',12,8],
 ['Salgı hattı',{f:4,light:0,co:0},{photo:1,out:2},'Besini fotosentezle oluştur. Ribozom, ER, Golgi ve zar arasında kesintisiz bir hat kur.',18,6],
 ['Yeşil sanayi',{e:22,f:19,w:43},{build:2,photo:2,e:45},'İki inşa alanını değerlendir. Fotosentez için su ve CO₂, solunum için besin ve oksijen ayır.',18,2],
 ['Denge sınavı',{x:66,f:10,w:79,h:69},{stable:4,h:80},'Dengeyi dört tur art arda 75 veya üstünde tut. Beklenmedik değişimlere hazırlıklı ol.',18,11],
 ['Yeni hücre duvarı',{e:28,f:8,w:35,co:0},{photo:1,split:1},'Önce fotosentez. Protein üret, DNA’yı eşle ve iğ ipliklerini düzenle. Bitkide ara lamel oluşur.',24,0]
].map(([title,init,goals,hint,max,focus],i)=>({title,init,goals,hint,max,focus,plant:i>=11}));
const key='derslik-hucre-sehri-1';
let data={stars:Array(22).fill(0),points:0,seen:[],levels:{},run:null,record:0},persist=true;
try{const old=JSON.parse(localStorage.getItem(key));if(old?.stars?.length===22)data=old}catch{persist=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{persist=false}};
const done=()=>data.stars.filter(Boolean).length,total=()=>data.stars.reduce((a,b)=>a+b,0);
let g=data.run,selected=0,playing=false,frame=0,clock=0,notice='',mood=0,burst=null;
const $=q=>root.querySelector(q),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const skill=i=>(data.levels[i]||0)+(g?.slots||[]).filter(x=>x===i).length;
const available=i=>g.free||g.i>=i;
const enough=(k,v)=>Array.isArray(v)?g[k]>=v[0]&&g[k]<=v[1]:g[k]>=v;
function balance(){
 g.bal=clamp(Math.round(100-Math.max(0,Math.abs(g.w-50)-12)*1.3-Math.max(0,g.x-15)*.88-Math.max(0,24-g.e)-Math.max(0,18-g.f)),0,100);
}
function start(i){
 const free=i>=22,plant=i>=11&&i!==22;
 g=data.run={i,plant,free,t:0,e:55,f:45,w:52,x:12,h:90,v:20,d:0,o:30,co:20,light:0,slots:[null,null],seed:0,events:0};
 for(const k in names)g[k]??=0;
 if(!free)Object.assign(g,tasks[i].init);
 balance();selected=free?0:tasks[i].focus;g.sel=selected;notice=free?'Serbest şehir · Her 5 turda yeni bir olay var.':tasks[i].hint;
 mood=0;save();play();
}

// Bir karar bir tur sürer. Kaynak değişimleri hamle öncesinde gösterilir.
function actions(i){
 const a=[],s=skill(i),add=(name,delta,to,why='',note='')=>a.push({name,delta,to,why,note});
 const dry=g.i===14,sealed=g.i===16;
 const count=Math.min(2+s,g.p),pack=Math.min(2+s,g.r);
 switch(i){
 case 9:
 if(!g.plant)add('Besin al',{f:26+4*s},1);
 add('Su al',{w:26+3*s},8,dry?'Kuraklık var. Kofuldaki suyu kullan.':'');
 add('Su bırak',{w:-18},9);
 if(available(1))add('Oksijen al',{o:32},1);
 if(g.plant)add('CO₂ al',{co:30,air:1},2,sealed?'Sera kapalı. Mitokondride solunum yap.':'');
 if(available(5)){
 const n=Math.min(g.b,2+s);
 add('Salgıla',{b:-n,out:n,e:-3},9,!n?'Golgi’de paket hazırla.':'','Kesecik zarla birleşince içeriği dışarı verilir.');
 add('Atığı uzaklaştır',{x:-Math.min(g.x,32+6*s)},9,!g.x?'Atık yok.':'');
 }
 break;
 case 1:add('Solunum',{f:-12,o:-10,e:34+6*s,co:12,x:4,resp:1,night:g.light?0:1},0,'','Besin ve oksijen kullanıldı. ATP sağlandı, CO₂ ve su oluştu.');break;
 case 2:
 add(g.light?'Işığı kapat':'Işığı aç',{light:g.light?-1:1},2,'','Işık koşulunu sen ayarlıyorsun. Kloroplast ışık üretmez.');
 add('Fotosentez',{co:-12,w:-10,f:28+5*s,o:20,photo:1},1,!g.light?'Önce ışığı aç.':'');break;
 case 0:
 if(available(3))add('Üretim emri',{plan:1,e:-3},6,g.plan?'Üretim emri zaten verildi.':'','Genetik bilgiye göre protein üretimi başlar.');
 if(available(9)){
 add('DNA’yı eşle',{dna:1,e:-17,p:-1},0,g.dna?'DNA zaten eşlendi.':'','Bölünmeden önce DNA eşlenir. Kromozom sayısı aynı kalır.');
 add(g.plant?'Ara lamel oluştur':'Boğumlan',{split:1,e:-14},11,g.i===21&&!g.photo?'Önce fotosentez yap.':!g.spindle?(g.plant?'Sitoplazmada iğ ipliklerini düzenle.':'Sentrozomda iğ ipliklerini düzenle.'):g.bal<60?'Dengeyi en az 60 yap.':g.split?'Bölünme tamamlandı.':'','Mitozda kardeş kromatitler ayrılır. Sitoplazma bölünmesiyle iki hücre oluşur.');
 }
 break;
 case 6:add('Protein üret',{f:-10,e:-8,p:2+s},3,!g.plan?'Önce çekirdekten üretim emri ver.':'','Ribozom amino asitleri birleştirdi. Besin puanı burada amino asit havuzunu da temsil eder.');break;
 case 3:add('ER ile taşı',{p:-count,r:count,e:-5},4,!count?'Ribozomda protein üret.':'');break;
 case 4:add('Paketle',{r:-pack,b:pack,e:-5},9,!pack?'ER’den yük gelmedi.':'');break;
 case 5:add('İğ ipliklerini düzenle',{spindle:1,e:-10},0,!g.dna?'Çekirdekte DNA eşle.':g.spindle?'Hazır.':'');break;
 case 8:
 add('Su depola',{w:-19,v:19},8,g.v+19>(g.plant?90:48)?'Depo kapasitesi dolu.':'');
 add('Su kullan',{w:Math.min(22,g.v),v:-Math.min(22,g.v)},11,!g.v?'Depoda su yok.':'');
 if(!g.plant)break;
 case 7:
 add('Hücre içi sindirim',{d:-Math.min(2,g.d),f:10+s*3,x:7,recycle:1,e:-4},11,!g.d?'Hasarlı parça yok.':'',g.plant?'Bitkide bazı kofullar hücre içi sindirim yapar.':organs[7][1]);break;
 case 10:add('Desteği denetle',{wall:1,h:9},8,g.v<30?'Kofulda en az 30 su biriktir.':'','Su dolan kofulun oluşturduğu basınca hücre duvarı karşı koyar.');break;
 case 11:
 if(g.plant)add('İğ ipliklerini düzenle',{spindle:1,e:-9},0,!g.dna?'Önce DNA eşlenmeli.':g.spindle?'Hazır.':'','Hücre, tipik sentrozom olmadan da iğ ipliklerini düzenler.');
 add('Akışı düzenle',{flow:1,e:-4,h:6},3,'','Hücre içi madde taşınması sitoplazmadaki yapılardan destek alır.');
 add('Toparlan',{h:17+s*3,e:-5,repair:1},0,g.bal<50?'Su, atık, enerji ve besin dengesini düzelt.':'');
 break;
 case 12:case 13:
 for(const j of (g.plant?[1,6,2]:[1,6,4]))add(short[j]+' kur',{e:-10,f:-8,build:1},j,'','Ek birim üretim kapasitesini artırır. Bu bir oyun geliştirmesidir.');
 break;
 }
 return a;
}
const limits={e:100,f:100,w:100,h:100,x:100,o:100,co:100};
function problem(a){
 if(a.why)return a.why;
 for(const [k,n] of Object.entries(a.delta)){
 if(g[k]+n<0)return names[k]+' yetersiz. Gereken '+(-n)+'. '+({e:'Mitokondride solunum yap.',o:'Zardan oksijen al.',co:'Zardan CO₂ al veya solunum yap.',w:'Zarı veya kofulu kullan.',p:'Ribozomda protein üret.',f:g.plant?'Kloroplastta fotosentez yap.':'Zardan besin al.'}[k]||'');
 }
 return '';
}
function incident(){
 const events=[
 ['Su kaybı! Zar veya kofulla suyu dengele.',{w:-16}],
 ['Atık birikti. Zar üzerinden dışarı çıkar.',{x:21}],
 ['Enerji talebi arttı. Solunumu planla.',{e:-14}],
 ['Yıpranmış yapılar var. '+(g.plant?'Koful':'Lizozom')+' ile parçala.',{d:2,h:-7}]
 ];
 const [msg,change]=events[Math.floor(Math.random()*events.length)];
 for(const k in change)g[k]=clamp(g[k]+change[k],0,100);
 g.events++;notice=msg;mood=1;
}
function act(index){
 const a=actions(selected)[index];if(!a)return;
 const err=problem(a);
 if(err){notice=err;mood=1;refresh();return}
 let src=selected;
 if(src>=12){g.slots[src-12]=a.to;selected=a.to;g.sel=selected}
 for(const [k,n] of Object.entries(a.delta))g[k]=Math.min(limits[k]??Infinity,g[k]+n);
 g.t++;mood=0;notice=a.note||organs[selected][1];
 burst={src,to:a.to,start:clock};
 if(g.free&&g.t%5===0||!g.free&&[8,10,13,15,17,18,19,20,21].includes(g.i)&&g.t===(g.i===20?3:4))incident();
 if(g.free||g.i>=7){
 if(g.t%3===0){g.e=Math.max(0,g.e-3);g.x=Math.min(100,g.x+3)}
 }
 balance();
 if(g.bal<42){g.h=Math.max(0,g.h-7);notice+=' Denge düşük, sağlık azalıyor.';mood=1}
 g.stable=g.bal>=75?g.stable+1:0;
 if(g.free)data.record=Math.max(data.record,g.t);
 save();refresh();
 const ok=!g.free&&Object.entries(tasks[g.i].goals).every(([k,v])=>enough(k,v));
 if(!g.h||ok||(!g.free&&g.t>=tasks[g.i].max))result(ok&&g.h>0);
}
function result(won){
 const i=g.i,free=g.free,m=tasks[i],turn=g.t;
 const twins=g.split?'<div class="twins '+(g.plant?'leaf':'')+'"><div>'+art(0)+art(1)+'</div><div>'+art(0)+art(1)+'</div></div>':'';
 let earned=0,stars=0;
 if(won){
   stars=1+Number(g.h>=70)+Number(g.t<=m.max-2);
   earned=stars*2+(!data.stars[i]?4:0);data.points+=earned;
   data.stars[i]=Math.max(data.stars[i],stars);
 }
 const message=g.split?'Mitoz ve sitoplazma bölünmesiyle kromozom sayısı korunan iki hücre oluştu. '+(g.plant?'Bitkide ara lamel gelişti.':'Hayvan hücresinde boğumlanma gerçekleşti.'):won?organs[m.focus][1]:g.h?'Tur sınırına ulaştın. '+m.hint:'Denge uzun süre düşük kaldı. Kaynakları daha erken yenilemeyi dene.';
 g=data.run=null;save();
 page(`<em>${free?'Serbest yönetim':m.title} · ${turn} tur</em><h2>${won?'Şehir gelişiyor!':'Yeniden planla'}</h2>
 ${won?`<div class="prize">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div><strong>+${earned} keşif puanı</strong>`:''}
 ${twins}${miko(message,won?2:1)}
 <nav>${won?i===21?btn('free','Serbest yönetim','gold'):btn('brief'+(i+1),'Sonraki görev','gold'):''}${btn('start'+i,'Tekrar')}${btn('map','Harita')}${btn('book','Günlük')}</nav>`);
}
root.innerHTML=`<style>
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
main{--mint:#91ffdb;--gold:#ffda79;background:#031c2a url("${url('doku')}") center/cover;color:#f6ffff;border-radius:22px;position:relative;height:clamp(680px,94cqw,920px);overflow:hidden;isolation:isolate;font:750 clamp(14px,2cqw,21px)/1.3 Nunito,system-ui,sans-serif;user-select:none}
main:fullscreen,main.wide{height:100dvh;width:100%;border-radius:0}
main.wide{position:fixed;inset:0;z-index:99999}
button{font:inherit;line-height:1.15;color:inherit;min-height:44px;padding:.66em .9em;cursor:pointer;touch-action:manipulation;border-radius:15px;border:1px solid #74f9e478;background:linear-gradient(150deg,#11636c,#083244);box-shadow:inset 0 2px #fff2,0 4px 9px #00151d77}
button:enabled:hover,button:focus-visible{outline:2px solid var(--mint);filter:brightness(1.18)}
button:active{translate:0 2px}
button:disabled{filter:grayscale(.85);opacity:.55;cursor:default}
.gold{background:linear-gradient(115deg,#ffed9b,#ffad52);color:#542213;border-color:#ffffbc;box-shadow:0 4px #ad572b,0 6px 15px #14052766}
#full{position:absolute;right:6px;top:6px;padding:8px;display:grid;place-items:center;width:44px}
#view,section{height:100%}
section{display:flex;flex-direction:column;padding:6%;overflow:auto;background:linear-gradient(120deg,#031934ef,#062339ae)}
article{margin:auto 0}
.intro{background:linear-gradient(90deg,#02172cef,transparent 82%),linear-gradient(0deg,#021c29ed,transparent 50%),url("${url('sehri')}") center/cover}
.intro article{margin:auto 0 0}
h1,h2,p{margin:0 0 .7em}
h1{font-size:clamp(38px,9cqw,112px);letter-spacing:-.055em;line-height:.98;text-shadow:0 4px 16px #001325}
h1 em{display:block;font-size:.47em;letter-spacing:-.025em;margin-top:.35em}
h2{font-size:1.65em;padding-right:32px}
em{color:var(--mint);font-style:normal}strong{color:var(--gold)}
small{display:block;color:#cfedf0;font-size:.88em;margin:.5em 0}
nav,.row,.miko{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.row,.miko{flex-wrap:nowrap}
.row{padding:.6em 0;border-bottom:1px solid #83ebee44}
.row div{flex:1}
.miko{background:linear-gradient(100deg,#0e415c,#09293bd9);border:1px solid #62eadb77;border-radius:23px;padding:.6em;margin:1em 0}
.art{display:inline-block;flex:none;width:clamp(60px,12cqw,140px);aspect-ratio:1;background:var(--img) var(--pos)/var(--n) var(--n) no-repeat;filter:drop-shadow(0 6px 7px #00191e80)}
.miko .art,#guide .art{animation:bob 3s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-5px) rotate(4deg)}}
.prize{font-size:3.5em;letter-spacing:.13em;color:var(--gold);animation:pop .7s cubic-bezier(.2,1.5,.4,1)}
@keyframes pop{from{transform:scale(.3);opacity:0}}
.twins{display:flex;gap:8%;justify-content:center;margin:12px}
.twins div{display:flex;align-items:center;border-radius:50%;border:4px solid #7fffd8;background:url("${url('doku')}") center/cover;padding:3%;animation:divide 1.6s ease-out}
.twins.leaf div{border:7px solid #b4eb65;border-radius:17px}
.twins div+div{--offset:-65%}
.twins .art{width:10cqw}
@keyframes divide{from{transform:translateX(var(--offset,65%))}}
.path{display:grid;grid-template-columns:repeat(6,1fr);gap:.45em;margin:.7em 0 1.3em}
.path button{padding:3px;border-radius:42% 42% 32% 32%;display:grid;justify-items:center;background:radial-gradient(ellipse at top,#387c89,#09293f);position:relative}
.path .art{width:clamp(27px,7cqw,78px)}
.path small{font-size:.76em;line-height:1;color:var(--gold);margin:3px 0}
.path .now{border:2px solid var(--gold);box-shadow:0 0 20px #f8d66377}
#game{height:100%;display:flex;flex-direction:column;background:#03233899}
header,#meters,#goal,#guide,#tools,#actions,#stock{display:flex;align-items:center;gap:7px;background:#031d30ed;padding:6px 10px}
header{padding-right:55px}
header button{margin-left:auto;padding:5px 10px}
#meters{justify-content:space-between;padding-top:0}
#meters div{flex:1;font-size:.89em}
#meters b{display:block;color:var(--c)}
#meters i{height:5px;display:block;border-radius:4px;background:linear-gradient(90deg,var(--c) var(--v),#24465a var(--v))}
#goal{background:#0e4257;flex-wrap:wrap;font-size:.92em;justify-content:center}
#world{position:relative;flex:1;min-height:180px}
canvas{display:block;width:100%;height:100%;touch-action:none}
#zoom{position:absolute;right:5px;bottom:5px;display:flex;gap:4px}
#zoom button{padding:4px;min-width:42px;font-size:17px;background:#062d40da}
#stock{overflow:auto;white-space:nowrap;font-size:.84em;color:#c1f5ed;scrollbar-width:thin}
#guide{background:#123c52;line-height:1.23;font-size:.92em;min-height:4.6em}
#guide .art{width:4em}
#tools{padding-block:4px}
#tools select{background:#083b48;color:white;font:inherit;border:1px solid #63d6c4;border-radius:10px;height:44px;width:0;flex:1;padding:4px}
#tools button{padding:5px 9px}
#actions{align-items:stretch;overflow:auto;padding-bottom:10px;scrollbar-width:thin}
#actions button{padding:7px 10px;flex:1;white-space:nowrap;font-size:.94em}
#actions small{font-size:.87em;margin:4px 0 0;color:#fff2ba}
#actions .low{background:#26384e;color:#d2dce7}
#actions .low small{color:#ffbbb8}
@container(max-width:530px){section{padding:15px}.intro{background-position:65% center}button{padding:8px}.path{gap:4px}.path small{font-size:10px}#meters{gap:3px;padding-inline:5px}#meters div{font-size:12px}#guide,#goal{font-size:13px}#guide{padding:4px}#actions,#tools{padding-inline:5px}#tools button{font-size:13px}header{font-size:13px}.art{width:55px}#stock{font-size:12px}}
@media(max-height:600px) and (orientation:landscape){
main:fullscreen,main.wide{font-size:13px}
:is(main:fullscreen,main.wide) #game{display:grid;grid-template-columns:57% 43%;grid-template-rows:auto auto auto 1fr auto auto;overflow:auto}
#game header{grid-column:1/-1;padding-block:3px}
#meters{grid-column:1;grid-row:2}#goal{grid-column:2;grid-row:2}
#world{grid-column:1;grid-row:3/7}#stock{grid-column:2;grid-row:3}#guide{grid-column:2;grid-row:4}#tools{grid-column:2;grid-row:5}#actions{grid-column:2;grid-row:6}
}
</style><main><div id="view"></div><button id="full" aria-label="Tam ekran"><svg width="23" height="23" viewBox="0 0 24 24" stroke="white" fill="none" stroke-width="2"><path d="M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14"/></svg></button></main>`;
const main=$('main'),view=$('#view');
function art(i){
 const n=i<9?3:2,j=i<9?i:i<13?i-9:i-13,src=i<9?'atlas':i<13?'lim':'miko';
 return `<i class="art" style="--img:url('${url(src)}');--n:${n*100}%;--pos:${j%n*100/(n-1)}% ${Math.floor(j/n)*100/(n-1)}%"></i>`;
}
const btn=(cmd,s,cls='',off=false)=>`<button data-c="${cmd}" class="${cls}" ${off?'disabled':''}>${s}</button>`;
const miko=(t,i=0)=>`<div class="miko">${art(13+i)}<div><em>MİKO</em><br>${t}</div></div>`;
function page(s,cls=''){
 playing=false;cancelAnimationFrame(frame);view.innerHTML=`<section class="${cls}"><article>${s}${persist?'':'<small>Tarayıcı kayda izin vermiyor. İlerleme bu oturumla sınırlı.</small>'}</article></section>`;
}
function home(){
 page(`<em>MİKROSKOP • 01</em><h1>Hücre Şehri<em>Mikroskobik Dünya</em></h1>
 <nav>${g?btn('resume','Devam et','gold'):done()===22?btn('free','Serbest yönetim','gold'):btn('brief'+done(),'Şehre gir','gold')}${btn('map','Görevler')}${btn('book','Günlük')}${btn('help','Rehber')}</nav>
 <small>${done()} / 22 görev &nbsp; · &nbsp; ${total()} yıldız &nbsp; · &nbsp; ${data.points} keşif puanı</small>`,'intro');
}
const back=()=>`<nav>${g?btn('resume','Devam et','gold'):''}${btn('map','Harita')}${btn('home','Giriş')}</nav>`;
function map(){
 page(`<h2>Keşif rotası</h2>${[0,11].map(start=>`<em>${start?'02 · Yeşil yaprak hücresi':'01 · Hayvan hücresi'}</em><div class="path">${tasks.slice(start,start+11).map((m,j)=>{
   const i=start+j;
   return btn('brief'+i,art(m.focus)+(i+1)+'<small>'+('★'.repeat(data.stars[i])|| (i>done()?'Kilitli':'Açık'))+'</small>',i===done()?'now':'',i>done());
 }).join('')}</div>`).join('')}
 <nav>${done()===22?btn('free','Serbest yönetim','gold'):btn('brief'+done(),tasks[done()].title,'gold')}${btn('book','Günlük')}${btn('home','Giriş')}</nav>`);
}
function help(){
 page(`<h2>Miko’nun rehberi</h2>${miko('Hücrede bir yapıya dokun veya listeden seç. İşlemin kaynaklara etkisi düğmede yazıyor. İşlemleri yana kaydırabilirsin.',3)}
 <p>Her işlem bir tur. İnceleme, yakınlaştırma ve geliştirme tur harcamaz. İki parmağınla veya fare tekeriyle büyüt, sürükleyerek gezin.</p>
 <p>Denge için suyu 38–62 arasında, atığı 15 veya altında tut. Enerji 24 ve besin 18 üstünde olsun. Denge 42’nin altına inerse sağlık azalır.</p>
 <p>8. görevden sonra her üç turda bakım için 3 enerji gider, 3 atık oluşur. İnşa alanlarında ek birimler kurabilirsin. Kalıcı geliştirmeler keşif puanı kullanır.</p>
 <p>Görevi bitir, sağlığı en az 70 tut ve en az iki tur artır. Her koşul bir yıldız kazandırır.</p><small>${model}</small>${back()}`);
}
function book(){
 const medals=[['İlk gözlem',data.seen.length>0],['Salgı ustası',data.stars[5]],['İki hücre',done()>=12],['Koleksiyoncu',data.seen.length===12],['Şehir mimarı',done()===22],['Kusursuz denge',total()===66]];
 page(`<h2>Mikroskop günlüğü</h2><strong>${data.seen.length} / 12 yapı · ${total()} / 66 ★</strong>
 <p>${medals.map(([s,v])=>v?'<em>'+s+'</em>':s+' (kilitli)').join(' · ')}</p>
 <small>Serbest yönetim rekoru · ${data.record} tur</small>${back()}
 ${data.seen.length?'':miko('Her yapıyı seçerek günlüğe ekle ve 2 keşif puanı kazan.')}
 ${data.seen.map(i=>`<div class="row">${art(i)}<div><strong>${organs[i][0]}</strong><br>${organs[i][1]}<small>Seviye ${1+(data.levels[i]||0)}</small></div></div>`).join('')}
 <h2>Gözlem notları</h2>
 ${done()>=11?miko('Mitoz büyüme ve onarımda rol alır. Mayozda ise üreme ana hücresi iki kez bölünür ve kromozom sayısı yarıya iner.',3):''}
 ${done()>=12?miko('İki hücrede de zar, çekirdek, sitoplazma ve mitokondri var. Yaprak hücresinde ayrıca duvar, büyük koful ve kloroplast gördük. Her bitki hücresinde kloroplast bulunmaz.'):''}
 ${tasks.map((m,i)=>data.stars[i]?`<p><em>${m.title} ${'★'.repeat(data.stars[i])}</em><br>${m.hint}</p>`:'').join('')}${back()}`);
}
function goalText(m,live=false){
 return Object.entries(m.goals).map(([k,v])=>{let target=Array.isArray(v)?v.join('–'):'≥ '+v;
 const s=names[k]+' '+(live?g[k]+' / ':'')+target;
 return live&&enough(k,v)?'<em>'+s+' ✓</em>':s}).join(' · ');
}
function brief(i){
 const m=tasks[i];
 page(`<em>${i+1} / 22 · ${m.plant?'Yaprak':'Hayvan'} hücresi</em><h2>${m.title}</h2>
 <div class="row">${art(m.focus)}<div><strong>${m.max} tur</strong><p>${goalText(m)}</p></div></div>
 ${miko(m.hint)}<small>${model}</small>
 ${g?'<p>Başlatırsan önceki görevin ara kaydı değişir.</p>':''}
 <nav>${btn('start'+i,'Başlat','gold')}${btn('map','Harita')}${g?btn('resume','Kayda dön'):btn('help','Rehber')}</nav>`);
}
function pause(){
 save();page(`<h2>Yönetim duraklatıldı</h2>${miko(g.free?'İstediğin sürece hücreyi yönet.':tasks[g.i].hint)}
 <nav>${btn('resume','Sürdür','gold')}${btn('start'+g.i,'Yeniden başlat')}${btn('help','Rehber')}${btn('book','Günlük')}${btn('map','Harita')}${btn('home','Giriş')}</nav>`);
}
const animal=[[432,291,177],[666,185,139],null,[288,239,142],[235,384,132],[494,140,95],[337,126,82],[576,427,95],[725,337,103],[88,294,103],null,[400,465,90],[565,270,91],[315,469,81]];
const leaf=[[237,272,155],[708,155,138],[457,117,144],[183,419,136],[349,461,115],null,[272,123,90],null,[510,300,279],[89,270,99],[825,276,105],[722,436,92],[124,120,80],[555,482,84]];
const positions=()=>g.plant?leaf:animal;
const unit=i=>i>=12?g.slots[i-12]??i:i;
const title=i=>i>=12?'İnşa alanı '+(i-11):organs[i][0];
const enabled=i=>positions()[i]&&(i<12||available(8));
const unlock=[0,1,11,4,5,9,3,6,2,0,11,7,8,8];
const benefits={1:'Solunumda +6 enerji',2:'Fotosentezde +5 besin',3:'Her turda 1 ek protein taşı',4:'Her turda 1 ek paket hazırla',6:'Üretimde +1 protein',7:'Sindirimde +3 besin',9:'Su alımında +3, atık uzaklaştırmada +6 kapasite',11:'Toparlanmada +3 sağlık'};
function inspect(){
 const i=selected;
 page(`<div class="row">${art(i)}<div><h2>${title(i)}</h2><strong>Seviye ${1+(data.levels[i]||0)} · ${data.points} puan</strong></div></div>
 ${miko(organs[i][1],3)}
 <p>${[2,10].includes(i)?'Bu modelde yalnızca yeşil yaprak hücresinde.':[5,7].includes(i)?'Bu modelde yalnızca hayvan hücresinde.':'İki hücre modelinde de bulunur.'}</p>
 ${benefits[i]?`<p>${benefits[i]}</p>${btn('upgrade',data.levels[i]?'Geliştirildi':'Geliştir · 8 puan','gold',data.levels[i]||data.points<8)}`:''}
 <small>${model}</small>${btn('resume','Hücreye dön')}`);
}
function select(i,explain=true){
 selected=unit(i);g.sel=selected;
 if(selected<12){
   const fresh=!data.seen.includes(selected);
   if(fresh){data.seen.push(selected);data.points+=2}
   if(explain){notice=(fresh?'Yeni keşif +2 · ':'')+organs[selected][1];mood=fresh?2:3}
 }else{notice='Bu alana ek birim kurarak üretim kapasitesini artırabilirsin.';mood=0}
 save();refresh();
}
function refresh(){
 const m=tasks[g.i],i=selected;
 $('#turn').textContent=(g.free?'Serbest':(g.i+1)+'. '+m.title)+' · '+g.t+(g.free?'':'/'+m.max)+' tur';
 $('#meters').innerHTML=['e','f','w','x','h','bal'].map((k,j)=>`<div style="--v:${g[k]}%;--c:${['#ffcd60','#acf286','#6deaff','#f8a1be','#8bffda','#c7b0ff'][j]}">${names[k]}<b>${g[k]}</b><i></i></div>`).join('');
 $('#goal').innerHTML=g.free?'Serbest yönetim · '+(g.plant?'Yaprak':'Hayvan')+' · Sonraki olay '+(5-g.t%5)+' tur sonra':goalText(m,true);
 $('#stock').innerHTML=['o','co','p','r','b','v','d'].map(k=>`<span>${names[k]} <strong>${g[k]}</strong></span>`).join(' · ')+(g.plant?' · '+(g.light?'Aydınlık':'Karanlık'):'');
 $('#guide').innerHTML=art(13+mood)+'<div><em>Miko · </em>'+notice+'</div>';
 $('#tools').innerHTML=`<select aria-label="Yapı seç">${positions().map((p,j)=>enabled(j)&&unit(j)===j?`<option value="${j}" ${i===j?'selected':''}>${title(j)}${skill(j)?' +'+skill(j):''}</option>`:'').join('')}</select>${i<12?btn('inspect','İncele') :''}${btn('hint','İpucu')}`;
 $('select').onchange=e=>select(+e.target.value);
 const controls=$('#actions');
 controls.innerHTML=available(unlock[i])?actions(i).map((a,j)=>{
 const cost=Object.entries(a.delta).filter(([k,v])=>v&&(!['plan','photo','resp','night','air','recycle','store','repair','flow','split','build','spindle','dna','light','wall'].includes(k))).map(([k,v])=>(v>0?'+':'')+v+' '+names[k]).join(' · ');
 return btn('act'+j,a.name+'<small>'+ (cost||'1 tur')+'</small>',problem(a)?'low':'')
 }).join(''):'<small>Bu yapının işlemleri '+(unlock[i]+1)+'. görevde açılacak.</small>';
 controls.scrollLeft=0;
}
let cv,ctx,W,H,S,zoom=1,panX=0,panY=0,tx,ty;
const dots=Array.from({length:125},()=>[Math.random()*900,Math.random()*580,Math.random()*4+1]);
function play(){
 cancelAnimationFrame(frame);playing=true;burst=null;
 view.innerHTML=`<div id="game"><header><span id="turn"></span>${btn('pause','Duraklat')}</header>
 <div id="meters"></div><div id="goal"></div>
 <div id="world"><canvas aria-label="Canlı hücre"></canvas><div id="zoom">${btn('minus','−')}${btn('reset','1×')}${btn('plus','+')}</div></div>
 <div id="stock"></div><div id="guide"></div><div id="tools"></div><div id="actions"></div></div>`;
 cv=$('canvas');ctx=cv.getContext('2d');zoom=g.zoom||1;panX=g.panX||0;panY=g.panY||0;
 select(g.sel,false);gestures();paint(performance.now());
}
function adjust(){
 W=cv.clientWidth;H=cv.clientHeight;
 const ratio=Math.min(window.devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*ratio)||cv.height!==Math.round(H*ratio)){cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio)}
 S=Math.min(W/900,H/580)*zoom;
 const mx=Math.max(0,(900*S-W)/2),my=Math.max(0,(580*S-H)/2);
 panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);
 tx=(W-900*S)/2+panX;ty=(H-580*S)/2+panY;
 ctx.setTransform(ratio,0,0,ratio,0,0);
}
function remember(){Object.assign(g,{zoom,panX,panY});save()}
function enlarge(f,x=W/2,y=H/2){
 const old=zoom;zoom=clamp(zoom*f,1,3.4);
 panX=x-W/2-(x-W/2-panX)*zoom/old;panY=y-H/2-(y-H/2-panY)*zoom/old;
 adjust();remember();
}
function gestures(){
 const pts=new Map();let moved=false,origin;
 const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const span=()=>{const [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
 cv.onwheel=e=>{e.preventDefault();enlarge(e.deltaY>0?.86:1.16,...pos(e))};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);origin=pos(e);pts.set(e.pointerId,origin);moved=pts.size>1};
 cv.onpointermove=e=>{
   const old=pts.get(e.pointerId);if(!old)return;
   const [x,y]=pos(e),gap=pts.size===2?span():0;pts.set(e.pointerId,[x,y]);
   if(Math.hypot(x-origin[0],y-origin[1])>5)moved=true;
   if(gap)enlarge(span()/gap,x,y);
   else if(moved){panX+=x-old[0];panY+=y-old[1];adjust()}
 };
 cv.onpointercancel=e=>{pts.delete(e.pointerId);moved=true};
 cv.onpointerup=e=>{
   pts.delete(e.pointerId);remember();if(moved)return;
   const [x,y]=pos(e);
   let pick=-1,best=Infinity;
   positions().forEach((p,j)=>{
    if(!enabled(j))return;
    const d=Math.hypot(x-(tx+p[0]*S),y-(ty+p[1]*S));
    if(d<Math.max(22,p[2]*S*.57)&&d<best){pick=j;best=d}
   });
   if(pick>=0)select(pick);
 };
}
function sprite(i,x,y,size,angle=0){
 const img=images[i<9?0:1],n=i<9?3:2,k=i<9?i:i-9;
 if(!img.naturalWidth)return;
 const w=img.naturalWidth/n,h=img.naturalHeight/n;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.drawImage(img,k%n*w+2,Math.floor(k/n)*h+2,w-4,h-4,-size/2,-size/2,size,size);ctx.restore();
}
function circle(x,y,r,col){
 ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function boundary(t){
 ctx.beginPath();
 if(g.plant)ctx.roundRect(43,38,814,504,69);
 else for(let j=0;j<=120;j++){
   const a=j*Math.PI/60,wave=1+.016*Math.sin(5*a+t)+.009*Math.cos(7*a-t);
   ctx.lineTo(450+404*Math.cos(a)*wave,290+249*Math.sin(a)*wave);
 }
 ctx.closePath();
}
function transfer(i,j,q,color,protein=false){
 const a=positions()[i],b=positions()[j];if(!a||!b)return;
 const x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q-49*Math.sin(q*Math.PI);
 if(protein)sprite(12,x,y,26,q*5);
 else{circle(x,y,11,color+'40');circle(x,y,5,color);circle(x-1,y-2,2,'white')}
}
function paint(now){
 if(!playing)return;clock=now/1000;
 const t=clock,c=ctx;
 adjust();c.clearRect(0,0,W,H);c.fillStyle='#001c2b99';c.fillRect(0,0,W,H);
 c.save();c.translate(tx,ty);c.scale(S,S);
 boundary(t);
 if(g.plant){
 c.lineWidth=37;c.strokeStyle='#5c9c38';c.stroke();c.lineWidth=26;c.strokeStyle='#b4e956';c.stroke();
 c.setLineDash([3,7]);c.strokeStyle='#528b3544';c.stroke();c.setLineDash([]);
 }
 c.strokeStyle=g.h<50?'#fe8475':'#66ffd9';c.lineWidth=14;c.shadowBlur=17;c.shadowColor=c.strokeStyle;c.stroke();c.shadowBlur=0;
 c.strokeStyle='#e4ffffd9';c.lineWidth=3;c.stroke();
 c.save();c.clip();
 if(images[3].naturalWidth)c.drawImage(images[3],-30+12*Math.sin(t*.26),-20,960,640);
 c.fillStyle=g.h<50?'#ad154875':g.plant?(g.light?'#83dc2738':'#02145a63'):'#1892dc20';c.fillRect(0,0,900,580);
 for(const [x,y,r] of dots){
   const u=x+Math.sin(t*.43+y)*12,v=(y+580-t*r*1.8%580)%580;
   circle(u,v,r,'#bafff240');circle(u-r*.28,v-r*.28,r*.33,'#efffff77');
 }
 if(!g.plant){sprite(8,630,344,52,t*.1);sprite(8,199,251,45);sprite(1,512,392,78,-1)}
 else{sprite(2,777,359,82,.85);sprite(2,360,364,78,-.4)}
 for(let j=0;j<Math.min(9,g.d);j++)sprite(12,363+j*27,203+Math.sin(t+j)*10,24,j+t);
 if(g.spindle){
 for(let j=-3;j<=3;j++){
 c.beginPath();c.moveTo(225,276);c.quadraticCurveTo(455,275+j*81,684,276);c.lineWidth=2;c.strokeStyle='#ffec90ac';c.stroke();
 }}
 c.restore();
 positions().forEach((p,j)=>{
   if(!enabled(j))return;
   const id=unit(j),[x,y0,size]=p,y=y0+Math.sin(t*.93+j)*4,active=id===selected;
   const pulse=burst&&burst.src===j&&t-burst.start<1.4;
   if(active||pulse){
     const grad=c.createRadialGradient(x,y,1,x,y,size*.72);grad.addColorStop(0,'#ffec7ecc');grad.addColorStop(1,'#fff79e00');
     c.fillStyle=grad;c.fillRect(x-size,y-size,size*2,size*2);
     c.beginPath();c.arc(x,y,size*.53,0,Math.PI*2);c.lineWidth=3;c.setLineDash([15,7]);c.lineDashOffset=-22*t;c.strokeStyle='#ffed85';c.stroke();c.setLineDash([]);
   }
   if(id>=12){c.strokeStyle='#baffdc';c.beginPath();c.arc(x,y,28,0,Math.PI*2);c.stroke();circle(x,y,27,'#063a49bb');c.fillStyle='#fff';c.font='bold 34px system-ui';c.textAlign='center';c.fillText('+',x,y+10)}
   else{
     const spin=id===5?t*.32:Math.sin(t*.58+j)*.065;
     const swell=pulse?.13*Math.sin(13*t):.019*Math.sin(t*2+j);
     sprite(id,x,y,size*(1+swell)*(id===8?.88+g.v*.002:1),spin);
     if(id===1||id===2&&g.light)for(let a=0;a<4;a++)circle(x+Math.sin(t+a*6)*size*.31,y+Math.cos(t+a)*20,3+Math.sin(t*3+a),id===1?'#ffda69':'#c5ff6a');
   }
   const text=id>=12?'İnşa':short[id],fs=clamp(12/S,14,27);
   c.font='bold '+fs+'px system-ui';c.textAlign='center';
   const w=c.measureText(text).width+14,ly=y+size*.36;
   c.fillStyle=active?'#ffe18d':'#012237e6';c.beginPath();c.roundRect(x-w/2,ly,w,fs+8,9);c.fill();
   c.fillStyle=active?'#162c3a':'#f3ffff';c.fillText(text,x,ly+fs+1);
 });
 if(g.e>0)transfer(1,0,(t*.26)%1,'#ffd161');
 if(g.p)transfer(6,3,(t*.29)%1,'',true);
 if(g.r)transfer(3,4,(t*.33)%1,'',true);
 if(g.b)transfer(4,9,(t*.39)%1,'',true);
 if(g.plant&&g.light&&g.photo)transfer(2,1,(t*.2)%1,'#aff75e');
 if(burst&&t-burst.start<1.45){
 for(let j=0;j<5;j++){const q=(t-burst.start)*.9-j*.08;if(q>=0&&q<=1)transfer(burst.src,burst.to,q,'#afffff',[6,3,4].includes(burst.src))}
 }
 c.restore();frame=requestAnimationFrame(paint);
}
function resume(){
 if(!g)return home();
 notice=g.free?'Serbest yönetim · Üretim ve denge senin elinde.':tasks[g.i].hint;mood=0;play();
}
view.onclick=e=>{
 const cmd=e.target.closest('button')?.dataset.c;if(!cmd)return;
 if(cmd.startsWith('brief'))return brief(+cmd.slice(5));
 if(cmd.startsWith('start'))return start(+cmd.slice(5));
 if(cmd.startsWith('act')&&playing)return act(+cmd.slice(3));
 const commands={home,map,book,pause,help,inspect,resume,
 free:()=>page(`<h2>Serbest yönetim</h2>${miko('Tur sınırı yok. Her beş turda yeni bir sorunla karşılaşabilirsin. Yeni bir şehir başlatmak mevcut ara kaydını değiştirir.')}<nav>${btn('start22','Hayvan hücresi','gold')}${btn('start23','Yaprak hücresi','gold')}${btn('home','Giriş')}</nav>`),
 plus:()=>enlarge(1.28),minus:()=>enlarge(.78),reset:()=>{panX=panY=0;enlarge(1/zoom)},
 hint:()=>{notice=g.free?'Kaynakları dengele. Hücre zarından madde alıp verebilir, kofulda su saklayabilirsin.':tasks[g.i].hint;mood=3;refresh()},
 upgrade:()=>{if(data.points>=8&&!data.levels[selected]&&benefits[selected]){data.points-=8;data.levels[selected]=1;save();inspect()}}
 };
 commands[cmd]?.();
};
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(main.requestFullscreen&&!main.classList.contains('wide'))try{await main.requestFullscreen();return}catch{}
 main.classList.toggle('wide');
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){main.classList.remove('wide');if(playing)pause()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
home();
})();
