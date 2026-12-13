(() => {
'use strict';
const root=document.querySelector('#oyun').attachShadow({mode:'open'});
const base=new URL('../img/oyun/',document.currentScript.src);
const img=k=>new URL(k+'.webp',base).href;
const tools=['Mikroskop','pH ölçer','Spektrum','Isı kaydı','Terazi'];
// Her bulgu: nesne, cihaz, ölçüm, gözlem, kanıtın desteklediği çıkarım.
const cases=[
['İki renkli sır','Botanik bahçesi','Aynı tür ortancanın iki çalısından biri maviye döndü. Bahçıvan boyadan şüpheleniyor.',
 ['Mavi çiçek',0,42,'Taç yapraklarda boya tabakası yok. Renk hücrelerin içinde.','Renk yüzey kaplaması değil'],
 ['Kök suyu',1,5,'Mavi çalının toprağı pH 5. Pembe çalınınki 6,5.','Mavi çalının ortamı daha asidik'],
 'Yapraklara mavi boya püskürtülmüş','Bu ortanca çeşidinde asidik toprak alüminyumun bitki tarafından alınmasını kolaylaştırabilir. Bu da mavi rengi destekler.','Toprak kaydı • İki çalı da aynı ışığı alıyor. Toprakta alüminyum var.'],
['Paslı iz','Bisiklet atölyesi','Aynı gün alınan iki demir zincirden yalnız biri kahverengiye dönüştü.',
 ['Zincir',0,63,'Metal üzerinde gözenekli, dökülen bir tabaka var.','Yüzeyde yeni bir tabaka oluşmuş'],
 ['Yüzey örneği',2,38,'Tabakanın tayfı demir oksit referansıyla eşleşti.','Demir kimyasal değişim geçirmiş'],
 'Demir sadece şekil değiştirmiş','Nem ve oksijen demirin paslanmasına yol açar. Yeni maddeler oluştuğu için paslanma kimyasal değişimdir.','Kamera kaydı • Yağmur alan kapının yanındaki zincir ıslanmış, diğeri kuru kalmış.'],
['Kayıp kristaller','Şeker araştırma mutfağı','Suyla karıştırılan kristaller gözden kayboldu. Kapta hâlâ şeker var mı?',
 ['Şeker küpü',0,31,'Kuru örnekte köşeli kristaller var. Sıvıda görünmüyorlar.','Katı kristaller artık görünmüyor'],
 ['Berrak sıvı',2,57,'Çözeltideki madde sakkaroz referansıyla eşleşiyor.','Şekerin kimliği korunmuş'],
 'Şeker yeni bir maddeye dönüşmüş','Şeker molekülleri suda dağıldı. Bu çözünme fiziksel bir değişimdir.','Arşiv görüntüsü • Su buharlaştıktan sonra şeker kristalleri yeniden görülmüş.'],
['Gece kararan kaşık','Gümüş galerisi','Cam vitrindeki kaşığın rengi değişti. Müze görevlisi kir mi yoksa tepkime mi olduğunu soruyor.',
 ['Kaşık',2,71,'Siyah filmde gümüş sülfür saptandı.','Yüzeyde farklı bir bileşik var'],
 ['Vitrin havası',2,27,'Hava kaydında kükürtlü gaz izleri bulundu.','Kararmanın kaynağı havada olabilir'],
 'Kaşık yalnızca eriyip donmuş','Gümüş havadaki bazı kükürtlü maddelerle tepkimeye girerek koyu renkli gümüş sülfür oluşturabilir.','Envanter • Önceki fotoğrafta kaşık parlak. Vitrin oda sıcaklığında kalmış.'],
['Etiketsiz şişe','Numune arşivi','Etiketi düşen şişe iki kayıttan birine ait. İki kayıt da aynı pH değerini gösteriyor.',
 ['Şişe',1,9,'Sanal ölçüm pH 9 gösteriyor.','Çözelti bazik'],
 ['Karşılaştırma örneği',2,46,'Şişenin tayfı yalnız B kodlu karbonat çözeltisiyle örtüşüyor.','Arşivdeki eşleşme B'],
 'pH 9 sıvının kimliğini tek başına kanıtlar','pH asitlik veya bazlık hakkında bilgi verir. Kimlik için bağımsız bir karşılaştırma gerekir.','Kayıt defteri • A ve B örneklerinin ikisi de pH 9.'],
['Taştaki yara','Heykel avlusu','Mermer büstün yağmur alan yüzünde küçük oyuklar belirdi. Korunaklı yüz sağlam.',
 ['Mermer parçası',2,33,'Taş kalsiyum karbonat içeriyor.','Taş asitlerle tepkime verebilir'],
 ['Yağmur suyu',1,4,'Su pH 4. Korunaklı alana bu su ulaşmamış.','Yüzey asidik yağışa maruz kalmış'],
 'Yağmur kuvvetli baz özelliği gösteriyor','Asidik yağış karbonatlı taşları aşındırabilir. Bazı sanayi gazları atmosferde asit oluşumuna katkıda bulunur.','Bakım notu • Yeni oyuklar son yağışlardan sonra ortaya çıkmış.'],
['Sararan sıra','Deney serası','Aynı fidelerin yalnız doğu sırası sarardı. Sulama hattında bir ayar değişmiş.',
 ['Yaprak',0,54,'Yeşil pigment azalmış. Örnekte böcek izi bulunmadı.','Sararma pigment kaybıyla ilişkili'],
 ['Doğu hattı',1,10,'Doğu hattı pH 10, sağlıklı sıranın hattı pH 6.','Doğudaki su fazla bazik'],
 'Doğu hattı güçlü biçimde asidik','Uygun olmayan pH bazı besin maddelerinin alımını zorlaştırabilir. Kayıtlar sulama sorununu destekliyor.','Sera günlüğü • İki sırada ışık ve sıcaklık aynı. Değişiklikten önce bitkiler sağlıklıydı.'],
['Sönük hamur','Deneme fırını','Bir tepsi kabarmadı. Hamurda gaz mı oluşmadı, yoksa fırın mı soğuktu?',
 ['Ekmek',0,69,'İç kesitte gaz boşlukları kontrol ekmeğine göre çok az.','Hamurda az gaz tutulmuş'],
 ['Fırın sensörü',3,12,'İki tepsinin sıcaklık eğrisi de 12. dakikada 180 °C. Tüm kayıtlar aynı.','Fırın sıcaklığında fark yok'],
 'Sorun yalnızca düşük fırın sıcaklığı','Kayıtta kabartıcı eksik. Kabartıcının tepkimesiyle çıkan karbondioksit hamurda gözenekler oluşturur.','Parti fişi • Sorunlu tepsinin kabartıcı haznesi boş kalmış.'],
['Sessiz gölet','Kış istasyonu','Üstte buz var, alttaki su sıvı. Sensörler aynı göleti mi ölçüyor?',
 ['Buz tabakası',3,8,'8. saatte yüzey suyu 0 °C’ye ulaştı. Donma süresince sıcaklık sabit kaldı.','Yüzey ısı vererek donuyor'],
 ['Dip sensörü',3,18,'18. saatte dip suyu hâlâ 4 °C.','Dipte su sıvı kalmış'],
 'Donarken suyun kimliği değişiyor','Tatlı suda buz sıvı sudan daha az yoğundur ve yüzer. Üstteki buz ısı aktarımını yavaşlatır. Donma fiziksel değişimdir.','İstasyon • Gölet tatlı su içeriyor. Ölçümler normal atmosfer basıncında.'],
['Göldeki iz','Göl kıyısı','İki kanaldan hangisi göldeki kirlenmeyle ilişkili? Yalnız renk ve pH yeterli olmayabilir.',
 ['Göl örneği',1,9,'Göl girişi ve her iki kanal da pH 9.','pH iki kaynağı ayıramıyor'],
 ['Akış örneği',2,82,'Gölde saptanan boya izi yalnız kuzey kanalının kaydıyla örtüşüyor.','Önce kuzey hattı incelenmeli'],
 'Aynı pH iki kanalın da kesin suçlu olduğunu gösterir','Birden çok belirteç karşılaştırıldığında olası kaynak daraltılır. Kesin karar için farklı zamanlarda yeni örnekler gerekir.','Akış planı • Kuzey hattı boyahaneden, güney hattı taş ocağından geliyor.'],
['Çipin kodu','Elektronik atölyesi','Üretim bandındaki ince levha yanlış rafa kaldırılmış. Atom numarası ve özellikleri hangi rafı işaret ediyor?',
 ['Parlak levha',2,51,'Tayf Si referansına uyuyor. Atom numarası 14.','Silisyum • 3. periyot'],
 ['Sensör kaydı',3,9,'9. dakikada sıcaklık artarken saf örneğin iletkenliği arttı.','Yarı iletken davranışı gösteriyor'],
 'Atom numarası 14 olan madde alüminyumdur','Silisyum 3. periyot 14. grupta bir yarı metaldir. Yarı iletken özellikleri elektronik üretiminde önem taşır.','Raf çizelgesi • 3. periyot sırası Na, Mg, Al, Si, P, S, Cl, Ar.'],
['Yer değiştiren metaller','Malzeme arşivi','Magnezyum ve alüminyum etiketleri karışmış. Arşivde kalsiyumla aynı gruptaki örnek aranıyor.',
 ['Metal şerit',2,64,'Şeridin kaydı Mg, atom numarası 12.','Şerit magnezyumdur'],
 ['Referans kaydı',2,23,'Referans Ca, atom numarası 20. Ca ve Mg aynı dikey sütunda.','İki element aynı grupta'],
 'Mg ve Ca aynı yatay sırada','Periyodik tablo artan atom numarasına göre düzenlenir. Mg ve Ca farklı periyotlarda, aynı gruptadır. Kimyasal özellikleri benzerdir.','Arşiv • 2. grup Be, Mg, Ca. Al ise 13. grupta.'],
['Sıcak blok','Isı araştırma birimi','Eşit ısı alan iki eşit kütleli bloktan biri daha fazla ısındı. Hangisinin öz ısısı daha küçük?',
 ['Bakır blok',3,15,'15. dakikada bakırın sıcaklığı 20 °C’den 40 °C’ye çıktı.','Bakırın sıcaklık artışı 20 °C'],
 ['Karşılaştırma bloğu',3,15,'Aynı sürede ikinci blok 20 °C’den 30 °C’ye çıktı.','İkinci bloğun öz ısısı daha büyük'],
 'Daha çok ısınanın öz ısısı daha büyük','Eşit kütle ve eşit ısı için sıcaklık artışı fazla olanın öz ısısı küçüktür. Isı ve sıcaklık farklı kavramlardır.','Deney kaydı • Isı kaybı ihmal edildi. Hâl değişimi yok. İki blok aynı enerjiyi aldı.'],
['Eksilen kütle','Kapalı sistem laboratuvarı','Gaz oluşan iki sanal modelden yalnız birinin terazisi daha az gösterdi. Atomlar kayboldu mu?',
 ['Kapalı düzenek',4,150,'Başlangıç 150 g. Gaz oluştu, son toplam yine 150 g.','Kapalı sistemde kütle korundu'],
 ['Açık düzenek',4,144,'Başlangıç 150 g. Terazi sonunda 144 g gösteriyor.','6 g gaz tartım alanından ayrıldı'],
 'Gaz oluşunca atomlar yok oldu','Tepkimede atomlar yeniden düzenlenir. Açık düzeneğin dışına çıkan gaz da hesaba katılınca toplam kütle değişmez.','Kayıt • Açık kabın gaz toplayıcısı 6 g artış gösterdi.'],
['Son vardiya','Arıtma merkezi','Çıkış suyu nötr görünüyor ama boya izleme alarmı susmuyor. Hangi arıtma basamağı aksadı?',
 ['Filtre kartuşu',2,76,'Çıkışta girişteki boya izi hâlâ var. Kartuşun tutma kapasitesi dolmuş.','Boya giderimi yetersiz'],
 ['Çıkış suyu',1,7,'25 °C’de pH 7. Girişte pH 9 ölçülmüştü.','pH düzelmiş, saflık kanıtlanmamış'],
 'Nötr pH tüm kirleticilerin giderildiğini kanıtlar','Arıtma farklı işlemler gerektirir. pH ve boya izleri ayrı ayrı izlenmelidir. Öncelik filtre bakımına ve yeniden ölçüme verilir.','Bakım raporu • pH kontrolü çalışıyor. Boya filtresinin değişim tarihi geçmiş.']
].map(([name,place,story,a,b,falseLead,solution,note],i)=>({name,place,story,samples:[a,b],falseLead,solution,note,i}));

const $=s=>root.querySelector(s),key='fen-kimya-dedektifi-1',unlock=[0,0,1,7,13];
let data={stars:Array(15).fill(0),notes:[],run:null},saved=true;
try{const d=JSON.parse(localStorage.getItem(key));if(d?.stars?.length===15)data=d}catch{saved=false}
let g=data.run,mode='',lens=false,selected=-1,device=-1,link=-1;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{saved=false}};
const solved=()=>data.stars.filter(Boolean).length;
const score=()=>data.stars.reduce((x,y)=>x+y,0);
const rank=()=>['Stajyer','İz sürücü','Analist','Başdedektif','Bilim ustası'][[3,7,12,15].filter(n=>solved()>=n).length];
const C=()=>cases[g.i],pad=n=>String(n).padStart(2,'0');
const room=i=>`background-image:url('${img(i<8?'dedektif-a':'dedektif-b')}');background-size:200% 400%;background-position:${i%2*100}% ${Math.floor(i%8/2)*100/3}%`;
const icon=i=>{let n=i<16?4:3,j=i%16;return `<i class="sprite" aria-hidden="true" style="background-image:url('${img(i<16?'dedektif-nesne':'dedektif-arac')}');background-size:${n*100}% ${n*100}%;background-position:${j%n*100/(n-1)}% ${Math.floor(j/n)*100/(n-1)}%"></i>`};
const btn=(cmd,label,cls='',lock=false)=>`<button type="button" data-c="${cmd}" class="${cls}" ${lock?'disabled':''}>${label}</button>`;
const atom=t=>`<div class="atom">${icon(16)}<div><b>ATOM</b> &nbsp; ${t}</div></div>`;
root.innerHTML=`<style>
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
main{height:clamp(640px,92cqw,930px);color:#f8f6ea;font:750 clamp(14px,1.95cqw,21px)/1.35 Nunito,system-ui,sans-serif;position:relative;isolation:isolate;border-radius:20px;overflow:hidden;background:#041825;user-select:none;--gold:#ffd478;--cyan:#79f7ef}
main:fullscreen,main.wide{width:100%;height:100dvh;border-radius:0}
main.wide{position:fixed;inset:0;z-index:99999}
button{min-height:44px;cursor:pointer;background:linear-gradient(160deg,#235068,#092536);border:1px solid #88d9dd80;box-shadow:0 4px 8px #00101d7a,inset 0 2px #fff2;color:inherit;font:inherit;line-height:1.18;border-radius:12px;padding:.65em .9em;touch-action:manipulation}
button:enabled:hover,button:focus-visible,.chosen{outline:2px solid var(--cyan);filter:brightness(1.18)}
button:disabled{opacity:.55;filter:grayscale(.75);cursor:default}
button:active{transform:translateY(1px)}
.gold{background:linear-gradient(120deg,#ffe7a0,#f6aa47);color:#452510;border-color:#fff1b3;box-shadow:0 4px #8b4929,0 8px 22px #14132666}
#full{position:absolute;top:6px;right:6px;padding:6px;width:44px;display:grid;place-items:center;z-index:6}
#view,section{height:100%}
section{display:flex;flex-direction:column;overflow:auto;background:radial-gradient(at 70% 25%,#13667577,transparent 60%),linear-gradient(150deg,#132d41,#031522);padding:5%}
article{margin:auto 0}
h1,h2,h3,p{margin:0 0 .6em}
h1{font-size:clamp(39px,9cqw,110px);line-height:.98;letter-spacing:-.045em;text-shadow:0 4px 14px #021726}
h1 span{display:block;color:var(--gold);font-size:.46em;margin:.45em 0 1.3em;letter-spacing:-.015em}
h2{padding-right:36px;line-height:1.15;font-size:1.62em}
small{display:block;font-size:.89em;color:#c4dce5;margin:.6em 0}
b{color:var(--cyan)}strong{color:var(--gold)}
.intro{background:linear-gradient(90deg,#011522d9,transparent 78%),linear-gradient(0deg,#031828 0%,transparent 54%),url("${img('kimya-dedektifi')}") 62% center/cover}
.intro article{margin:auto 0 0}
nav,.atom,.row,header,.tray{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.sprite{display:inline-block;width:clamp(52px,11cqw,130px);aspect-ratio:1;flex:none;background-repeat:no-repeat;filter:drop-shadow(0 4px 6px #00101780)}
.atom{background:linear-gradient(100deg,#13384a,#081e31ed);border:1px solid #69deee50;padding:8px 12px;border-radius:18px;flex-wrap:nowrap;margin:12px 0;min-height:5em}
.atom .sprite{animation:bob 3s ease-in-out infinite;width:clamp(55px,9cqw,95px)}
@keyframes bob{50%{translate:0 -4px;rotate:4deg}}
.row{flex-wrap:nowrap;border-top:1px solid #d7edff40;padding:.6em 0}
.row div{flex:1}
.map{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:12px 0}
.map button{overflow:hidden;padding:0;font-size:.86em;display:flex;flex-direction:column}
.map i{display:block;width:100%;height:clamp(50px,9cqw,100px)}
.map span{padding:6px 3px;margin:auto}
.map .chosen{outline-color:var(--gold)}
.hero{height:clamp(150px,35cqw,390px);border-radius:15px;border:2px solid #ffc16f9c;margin-bottom:15px;position:relative}
header{padding:6px 56px 6px 9px;background:#041726de;flex-wrap:nowrap;justify-content:space-between}
header button{padding:6px}
.active{padding:0;background:#071c2b}
.active article{margin:0;display:flex;flex-direction:column;flex:1}
.active nav{padding:9px;justify-content:center}
.active .atom{margin:4px 8px}
#stage{position:relative;overflow:hidden;touch-action:none;min-height:245px;flex:1;background:#051525;display:grid;align-items:center}
#scene{width:100%;aspect-ratio:2;position:relative;overflow:hidden}
#artwork{position:absolute;inset:0}
.prop{position:absolute;translate:-50% -50%;background:none;border:none;box-shadow:none;padding:0;display:grid;place-items:center;min-width:44px;min-height:44px}
.prop .sprite{width:clamp(37px,10cqw,128px);filter:drop-shadow(2px 6px 3px #05112199)}
.prop.key .sprite{width:clamp(26px,6cqw,72px)}
.prop.file .sprite{width:clamp(33px,7cqw,95px)}
.prop:hover{outline:none!important}
#glass{pointer-events:none;position:absolute;overflow:hidden;border-radius:50%;border:5px solid #edc373;box-shadow:0 0 0 3px #412b22,0 7px 20px #0008;width:clamp(112px,24cqw,250px);aspect-ratio:1;translate:-50% -50%;z-index:3}
#glass>div{position:absolute;transform-origin:0 0;scale:2}
#glass:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(130deg,#fff6,transparent 40%);box-shadow:inset 0 0 16px #073044}
.hiddenClue{opacity:.1}
#glass .hiddenClue,.revealed .hiddenClue{opacity:1}
.tray{padding:6px;justify-content:center;background:#102d3f;font-size:.9em}
.tray button{display:flex;align-items:center;gap:5px;padding:4px 9px}
.tray .sprite,nav .sprite{width:38px}
.tray .empty{border:1px dashed #83d3da80;padding:10px;border-radius:10px}
.lab{background:linear-gradient(#011623bb,#061e2df5),url("${img('dedektif-b')}") 100% 100%/200% 400%}
.bench{position:relative;height:clamp(145px,29cqw,310px);overflow:hidden;display:flex;align-items:center;justify-content:space-evenly;isolation:isolate}
.bench:before{content:"";position:absolute;inset:0;z-index:-1;opacity:.77;${room(15)}}
.bench .sprite{width:clamp(82px,20cqw,226px)}
.scope{position:relative;display:grid;place-items:center;width:clamp(112px,23cqw,260px);aspect-ratio:1;overflow:hidden;border:5px solid #b5ccd3;border-radius:50%;background:#002739dd;box-shadow:0 0 24px #50e8fc66,inset 0 0 15px black}
.scope:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 43%,#75ffff80 50%,transparent 53%);animation:sweep 2s linear infinite}
@keyframes sweep{from{translate:0 -60%}to{translate:0 60%}}
#readout{background:#041724ed;min-height:74px;text-align:center;color:var(--cyan);padding:10px}
input[type=range]{width:94%;margin:auto;display:block;accent-color:#ffbd59;height:44px;touch-action:none}
#meter{height:8px;border-radius:9px;background:#486376;margin:8px auto;overflow:hidden}
#meter i{display:block;height:100%;background:#69fadd;transition:width .2s}
#signal svg{display:block;width:100%;height:34px;margin-top:4px}
.ph{margin:6px auto;max-width:380px;position:relative;height:13px;border-radius:8px;background:linear-gradient(90deg,#ef3841,#ff9830,#fada44,#59cb71,#308ccc,#6657dc,#9e3cc1)}
.ph i{position:absolute;top:-4px;width:4px;height:21px;background:white;box-shadow:0 0 3px #111}
.devices{display:flex;justify-content:center;gap:5px;padding:8px;flex-wrap:wrap}
.devices button{padding:5px;display:grid;justify-items:center;font-size:.86em;flex:1}
.devices .sprite{width:clamp(40px,8cqw,95px)}
.bubble{width:8%;aspect-ratio:1;border-radius:50%;position:absolute;bottom:0;border:2px solid #fff9;animation:rise 2s infinite linear}
@keyframes rise{to{translate:0 -230px;opacity:0}}
.board{background:repeating-linear-gradient(32deg,#341a0f17 0 1px,transparent 2px 5px),radial-gradient(ellipse,#905637,#3c251f)}
#threads{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:13%;align-items:center;padding:10px 0}
#threads>div{display:grid;gap:15px}
#threads button{font-weight:800;position:relative;min-height:80px;border-radius:3px;background:#fff2d1;color:#3b251f;border:none;padding:15px 9px 9px;text-align:left;white-space:normal;box-shadow:2px 5px 8px #13070988}
#threads button:before{content:"";position:absolute;top:3px;left:48%;width:10px;height:10px;border-radius:50%;background:radial-gradient(at 30% 20%,#ffb096,#b71e1e 65%);box-shadow:1px 2px 4px #30100f88}
#threads button.match{background:#b6efcf;opacity:1;filter:none}
#threads svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.stars{font-size:3em;color:var(--gold);letter-spacing:.13em;animation:stamp .65s cubic-bezier(.18,1.6,.4,1)}
@keyframes stamp{from{scale:2;rotate:-18deg;opacity:0}}
@container(max-width:540px){section{padding:14px}.intro{background-position:65% center}button{padding:8px}nav{gap:6px}.map{gap:6px}.map button{font-size:12px}.atom{font-size:13px;padding:7px}#stage{min-height:205px}#threads{gap:8%;font-size:13px}.devices button{font-size:12px}.active nav{gap:5px;padding:6px}.active nav button{font-size:13px}.tray{gap:4px}.tray button{font-size:12px}.tray .sprite{width:30px}}
@media(max-height:540px){main:fullscreen,main.wide{font-size:14px}.active article{min-height:480px}}
</style><main><div id="view"></div><button id="full" aria-label="Tam ekran"><svg width="22" height="22" viewBox="0 0 24 24" stroke="white" fill="none" stroke-width="2"><path d="M3 10V3H10M14 3H21V10M21 14V21H14M10 21H3V14"/></svg></button></main>`;
const view=$('#view'),main=$('main');
function page(id,html,cls=''){
 mode=id;view.innerHTML=`<section class="${cls}"><article>${html}${saved?'':'<small>Tarayıcı kaydı kapalı. İlerleme bu oturumla sınırlı.</small>'}</article></section>`;
}
function home(){
 page('home',`<strong>ARAŞTIRMA MERKEZİ &nbsp; / &nbsp; 08</strong><h1>Kimya<br>Dedektifi<span>Gizemli Laboratuvar</span></h1>
 <nav>${g?btn('resume','Devam et','gold'):btn('brief'+(solved()%15),solved()===15?'Yeniden oyna':'Dosyayı aç','gold')}${btn('map','Vakalar')}${btn('journal','Defter')}${btn('help','Rehber')}</nav>
 <small>${rank()} · ${solved()} / 15 vaka · ${score()} yıldız</small>`,'intro');
}
const back=()=>`<nav>${g?btn('resume','Vakaya dön','gold'):''}${btn('map','Vakalar')}${btn('home','Giriş')}</nav>`;
function map(){
 page('map',`<h2>Vaka haritası</h2><strong>${rank()} · ${score()} / 45 yıldız</strong><div class="map">${cases.map((v,i)=>btn('brief'+i,`<i style="${room(i)}"></i><span>${pad(i+1)} · ${v.name}<br>${i>solved()?'Kilitli':data.stars[i]?'★'.repeat(data.stars[i]):'Açık'}</span>`,i===solved()?'chosen':'',i>solved())).join('')}</div><nav>${btn('home','Giriş')}${btn('journal','Defter')}${g?btn('resume','Devam et'):''}</nav>`);
}
function help(){
 page('help',`<h2>Saha rehberi</h2>${atom('Ben Atom. Önce olay yerinde nesneleri ara. Büyüteci açıp parmağınla ya da fareyle gezdir. Gizli anahtarı bulup arşiv çekmecesini aç.')}
 <p>İki delili çantana al. Laboratuvarda bir numune ve uygun cihazı seç. Sürgüyü ayarla, ölçümü kaydet.</p><p>Panoda soldaki bulguya, ardından onu açıklayan sağdaki karta dokun. İki doğru bağlantı vakayı çözer.</p>
 <p>Vakayı çözerek bir yıldız kazan. İpucu kullanmadan ve yanlış bağlantı kurmadan bitirerek iki yıldız daha al.</p>
 <small>Tüm işlemler sanal. Cihaz ayarları ve renkler temsilidir. Gerçek maddelerle uygulama yapma.</small>${back()}`);
}
function brief(i){
 const v=cases[i];
 page('brief',`<strong>DOSYA ${pad(i+1)} · ${v.place}</strong><h2>${v.name}</h2><div class="hero" style="${room(i)}"></div><p>${v.story}</p>
 ${atom('Aranıyor · '+v.samples.map(s=>s[0]).join(' ve ')+'. '+(i>=4?'Arşiv notunu da bul.':'Arşiv notu ek bilgi verir.'))}
 ${g?'<small>Başlatırsan sürmekte olan vaka baştan başlar veya yerini yeni dosyaya bırakır.</small>':''}
 <nav>${btn('start'+i,'Olay yerine git','gold')}${btn('map','Vakalar')}${g?btn('resume','Kayda dön'):''}</nav>`);
}
const coords=[
 [[17,37],[45,74],[65,26],[83,55]],[[37,83],[78,76],[13,43],[66,24]],
 [[27,80],[67,75],[82,27],[38,35]],[[72,76],[29,80],[50,37],[12,38]],
 [[17,70],[77,77],[39,36],[60,49]],[[32,67],[78,80],[14,37],[63,27]],
 [[19,35],[49,78],[86,64],[65,30]],[[35,77],[73,69],[12,45],[87,32]],
 [[59,78],[23,63],[86,38],[43,32]],[[27,72],[80,68],[63,32],[12,28]],
 [[40,80],[85,67],[15,34],[57,42]],[[66,78],[25,79],[50,22],[83,44]],
 [[33,77],[76,73],[12,42],[62,20]],[[48,76],[84,65],[27,27],[65,36]],
 [[79,75],[26,66],[49,41],[12,25]]
];
const sampleIcon=j=>j===0?g.i:[23,23,23,23,23,23,23,21,21,23,21,23,12,13,23][g.i];
const head=t=>`<header><strong>${pad(g.i+1)} · ${t}</strong>${btn('pause','Duraklat')}</header>`;
const checklist=()=>g.found[0]&&g.found[1]&&(g.i<4||g.found[3]);
const bag=()=>`<div class="tray"><b>Çanta</b>${C().samples.map(([name],j)=>g.found[j]?btn('sample'+j,icon(sampleIcon(j))+name+(g.results[j]?' ✓':''),mode==='lab'&&selected===j?'chosen':''):`<span class="empty">${name}</span>`).join('')}</div>`;
function start(i){
 if(i>solved())return;
 const order=[0,1,2];for(let j=2;j>0;j--){const k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 g=data.run={i,found:[false,false,false,false],results:[false,false],links:[],order,hints:0,miss:0,step:'field',sample:0,device:-1,value:0};
 lens=false;field();
}
function message(t){const el=$('.atom div');if(el)el.innerHTML='<b>ATOM</b> &nbsp; '+t}
function field(msg=''){
 g.step='field';save();
 const v=C(),labels=[v.samples[0][0],v.samples[1][0],'Arşiv anahtarı','Kilitli arşiv'];
 const props=coords[g.i].map(([x,y],j)=>g.found[j]?'':`<button data-c="find${j}" aria-label="${labels[j]}" class="prop ${j===2?'key hiddenClue':j===3?'file':''}" style="left:${x}%;top:${y}%">${icon(j<2?sampleIcon(j):j===2?15:24)}</button>`).join('');
 page('field',`${head(v.place)}<div id="stage"><div id="scene"><div id="artwork" style="${room(g.i)}">${props}</div></div></div>
 ${bag()}${atom(msg||(checklist()?'Numuneler hazır. Laboratuvara geç.':g.found[2]&&!g.found[3]?'Anahtar sende. Deri kaplı arşiv defterini aç.':lens?'Parlayan anahtarı ara. Bulduğunda üzerine dokun.':'Nesnelere dokun. Gizli anahtarı büyüteçle ara.'))}
 <nav>${btn('lens',icon(17)+(lens?'Kapat':'Büyüteç'),lens?'chosen':'')}${btn('hint','İpucu')}${btn('journal','Defter')}${btn('lab','Laboratuvar','gold')}</nav>`,'active');
 if(lens){
   const scene=$('#scene'),glass=document.createElement('div'),copy=$('#artwork').cloneNode(true);
   glass.id='glass';copy.removeAttribute('id');copy.inert=true;copy.setAttribute('aria-hidden','true');glass.append(copy);scene.append(glass);
   function move(x,y){
     const w=scene.clientWidth,h=scene.clientHeight,r=glass.clientWidth/2;
     Object.assign(glass.style,{left:x+'px',top:y+'px'});
     Object.assign(copy.style,{width:w+'px',height:h+'px',left:(r-2*x)+'px',top:(r-2*y)+'px'});
   }
   scene.onpointermove=scene.onpointerdown=e=>{const r=scene.getBoundingClientRect();move(e.clientX-r.left,e.clientY-r.top)};
   move(scene.clientWidth/2,scene.clientHeight/2);
 }
}
function find(j){
 if(g.found[j])return;
 if(j===2&&!lens)return message('Silik bir iz var. Büyüteci aç.');
 if(j===3&&!g.found[2])return message('Arşiv kilitli. Büyüteçle altın anahtarı bul.');
 if(j===2){g.found[2]=true;lens=false;field('Anahtar bulundu! Deri kaplı arşiv defterini açabilirsin.');return}
 if(j===3){g.found[3]=true;field(C().note);return}
 page('examine',`<strong>DELİL ${j+1}</strong><h2>${C().samples[j][0]}</h2><div class="hero" style="${room(g.i)};display:grid;place-items:center"><span style="scale:1.8">${icon(sampleIcon(j))}</span></div>
 ${atom(['Mikroskobik yapısını görmemiz gerekiyor.','Bu sıvının asitlik veya bazlık durumunu inceleyelim.','Referans tayfla eşleşmesini araştır.','Sıcaklık kaydının zaman çizgisini incele.','Son kütleyi sanal teraziyle bul.'][C().samples[j][1]])}
 <nav>${btn('take'+j,'Çantaya al','gold')}${btn('field','Geri dön')}</nav>`);
}
function hint(){
 g.hints++;save();
 if(mode==='field'){
 const j=!g.found[0]?0:!g.found[1]?1:!g.found[2]?2:!g.found[3]?3:-1;
 if(j<0)return message('Bütün delilleri topladın. Laboratuvara geç.');
 const [x,y]=coords[g.i][j];message((j===2?'Büyüteci aç. Anahtar':j===3?'Defter':C().samples[j][0])+' '+(y<45?'üst':'alt')+' bölümde, '+(x<35?'solda.':x>65?'sağda.':'ortaya yakın.'));
 }else if(mode==='lab'){
 const s=C().samples[selected];message(tools[s[1]]+' kullan. '+['Odak '+s[2]+' yakınında.','Probu işaretli derinliğe indir.','Tarama kanalını '+s[2]+' yakınına getir.','Zamanı '+s[2]+' konumuna taşı.','Denge '+s[2]+' g yakınında.'][s[1]]);
 }else{const j=g.links.includes(0)?1:0;message(C().samples[j][0]+' → '+C().samples[j][4])}
}
function sample(j){
 if(!g.found[j])return;
 g.sample=j;g.device=-1;g.value=0;lab();
}
function lab(){
 if(!g.found[0]&&!g.found[1])return message('Önce olay yerinden bir delil al.');
 g.step='lab';selected=g.found[g.sample]?g.sample:g.found[0]?0:1;g.sample=selected;device=g.device;save();
 const s=C().samples[selected],done=g.results[selected],valid=device===s[1];
 const cue=['Ayrıntıları netleştir.','Asitlik ve bazlık düzeyini bul.','Referansla eşleşen sinyali bul.','Zaman kaydını incele.','Kütleyi dengele.'][s[1]];
 page('lab',`${head('Sanal laboratuvar')}${bag()}
 <div class="bench">${icon(device<0?16:device+18)}<div class="scope">${icon(sampleIcon(selected))}${g.i===13?Array.from({length:8},(_,n)=>`<i class="bubble" style="left:${15+n*9}%;animation-delay:-${n*.23}s"></i>`).join(''):''}</div></div>
 <div class="devices">${tools.map((t,i)=>btn('tool'+i,icon(i+18)+(unlock[i]<=solved()?t:unlock[i]+'. vakayı bitir'),device===i?'chosen':'',unlock[i]>solved())).join('')}</div>
 <div id="readout">${done?s[3]+(s[1]===1?phScale(s[2]):''):valid?'<div id="signal"></div><div id="meter"><i></i></div>':device<0?'Numune · '+s[0]:'Bu cihaz aradığımız özelliği ölçmüyor.'}</div>
 ${valid&&!done?`<input aria-label="Cihaz ayarı" type="range" min="0" max="${[100,100,100,24,180][device]}" value="${g.value}">`:''}
 ${atom(done?'Ölçüm deftere kaydedildi. '+(g.results.every(Boolean)?'Şimdi panoya geç.':'Diğer delili incele.'):cue+' '+(valid?'Sürgüyü ayarla ve kaydet.':'Uygun cihazı seç.'))}
 <nav>${btn('field','Olay yeri')}${btn('hint','İpucu')}${btn('journal','Defter')}${valid&&!done?btn('read','Kaydet','gold'):''}${btn('board','Pano',g.results.every(Boolean)?'gold':'')}</nav>`,'active lab');
 if(valid&&!done){$('input').oninput=adjust;adjust()}
}
function phScale(v){
 return `<div class="ph"><i style="left:${v/14*100}%"></i></div><span>0 · Asidik &nbsp; 7 · Nötr &nbsp; Bazik · 14</span>`;
}
function instrument(v,target,ok){
 if(device===1)return ok?phScale(C().samples[selected][2]):'';
 if(device===2){
   const trace=x=>`M0 29 H${x-23} l4 -11 4 11 h8 l7 -26 7 26 h7 l4 -16 4 16 H300`;
   return `<svg viewBox="0 0 300 34" preserveAspectRatio="none" aria-label="Temsili referans ve tarama sinyalleri"><path d="${trace(3*target)}" stroke="#ffcd64" fill="none" stroke-width="2"/><path d="${trace(3*v)}" stroke="#64fff4" fill="none" stroke-width="2"/></svg>`;
 }
 if(device===4){
   const d=clamp((v-target)*.55,-12,12);
   return `<svg viewBox="0 0 300 34" aria-label="Sanal terazi dengesi"><path d="M35 ${17-d} L265 ${17+d}" stroke="#ffd478" stroke-width="4"/><path d="M140 33 L150 17 L160 33 Z" fill="#69fadd"/></svg>`;
 }
 if(device===3&&g.i===12){
   const end=selected?30:40;
   return ' · '+(20+(end-20)*v/15).toFixed(1).replace('.',',')+' °C';
 }
 return '';
}
function adjust(){
 const s=C().samples[selected],v=g.value=+$('input').value,target=device===1?72:s[2];
 const delta=Math.abs(target-v),quality=Math.max(0,100-delta*(device===3?10:device===4?2:1.45));
 const ok=delta<=[4,5,3,0,0][device];
 const direction=v<target?'→':'←';
 const text=[
 `Odak ${v} · Netlik %${Math.round(quality)}`,
 `Prob derinliği %${v} · Hedef %72`,
 `Kanal ${v} · Uyum %${Math.round(quality)}`,
 `Kayıt ${v} / 24 · Aranan an ${target} ${g.i===8?'saat':'dk'}`,
 `Karşı ağırlık ${v} g · ${ok?'Dengede':v<target?'Hafif':'Ağır'}`
 ][device];
 $('#signal').textContent=text+' '+(ok?'· Hazır':direction);
 $('#signal').insertAdjacentHTML('beforeend',instrument(v,target,ok));
 $('#meter i').style.width=quality+'%';
 const obj=$('.scope .sprite');
 if(device===0)obj.style.filter='blur('+Math.min(9,delta*.2)+'px)';
 if(device===1)$('.scope').style.background=ok?(s[2]<7?'#bc4931':s[2]>7?'#4453d2':'#299860'):'#053d4e';
 if(device===2)$('.scope').style.boxShadow='0 0 '+quality*.4+'px #38fff7';
 if(device===3)$('.scope').style.background='hsl('+(g.i===8?203:200-v*7)+' 65% 32%)';
 if(device===4)obj.style.rotate=clamp((v-target)*.3,-16,16)+'deg';
 save();return ok;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function read(){
 if(!adjust())return message('Sinyal hazır değil. Ok yönünde ilerle.');
 g.results[selected]=true;save();lab();
}
const locks={
 4:['Arşiv kilidi','İki kayıttan hangisi tayfla eşleşiyor? A için 1, B için 2 gir.',2,'Ölçümdeki kayıt harfini kullan.'],
 5:['Yağış kaydı','Yağmurun ölçülen pH değerini kayıt anahtarı olarak gir.',4,'Yağmur suyu ölçümüne dön.'],
 6:['Sulama vanası','Sağlıklı sıranın pH değerini hedef olarak gir.',6,'Doğu hattını sağlıklı sırayla karşılaştır.'],
 7:['Fırın kaydı','İki tepsinin ortak sıcaklığını °C cinsinden gir.',180,'Isı kaydındaki ortak değeri bul.'],
 8:['Dip istasyonu','Göletin dibinde kaydedilen sıcaklığı °C cinsinden gir.',4,'Yüzey yerine dip sensörünü kullan.'],
 9:['Kanal erişimi','Kuzey hattının kodu 17, güneyin 29. Önce incelenecek hattın kodunu gir.',17,'Ayırt edici olan boya izidir.'],
 10:['Periyodik raf','Na ile başlayan 3. periyotta Si kaçıncı sırada? Na’yı 1 say.',4,'Arşiv notundaki elementleri soldan sağa say.'],
 11:['Grup arşivi','İki metalin ortak grup numarasını gir.',2,'Aynı dikey sütunu arşivde bul.'],
 12:['Isı farkı','Bakırın sıcaklık artışı diğer bloğun artışından kaç °C fazla?',10,'İki son sıcaklıktan da başlangıç değerini çıkar. Ardından artışları karşılaştır.'],
 13:['Gaz toplayıcısı','Açık düzenekte tartım alanından ayrılan gaz kaç gram?',6,'İlk kütleden son kütleyi çıkar.'],
 14:['Bakım terminali','pH ünitesi 31, boya filtresi 48. Önce bakım gerektiren birimin kodunu gir.',48,'Nötr pH tek başına temiz su anlamına gelmez.']
};
function board(){
 if(!g.results.every(Boolean))return message('Önce iki numunenin analizini de kaydet.');
 if(!checklist())return message('Arşiv kilitli. Olay yerine dön, büyüteçle anahtarı bul ve defteri aç.');
 const v=C();g.step='board';save();link=-1;
 const lock=locks[g.i];
 if(lock&&!g.open){
 page('lock',`<strong>${v.place}</strong><h2>${lock[0]}</h2>
 ${v.samples.map((s,j)=>`<div class="row">${icon(sampleIcon(j))}<div>${s[3]}</div></div>`).join('')}
 <small>${v.note}</small>${atom(lock[1])}
 <form id="code"><input aria-label="Terminal değeri" inputmode="numeric" required type="number" min="0" max="999" style="font:inherit;width:6em;border-radius:10px;padding:10px"> <button class="gold" type="submit">Kilidi aç</button></form>
 <nav style="margin-top:14px">${btn('assist','İpucu')}${btn('lab','Laboratuvar')}${btn('pause','Duraklat')}</nav>`);
 $('#code').onsubmit=e=>{e.preventDefault();if(+$('input').value===lock[2]){g.open=true;board()}else{g.miss++;save();message('Kilit açılmadı. '+lock[3])}};return;
 }
 page('board',`<strong>DEDEKTİF PANOSU · ${pad(g.i+1)}</strong><h2>${v.name}</h2>
 <div id="threads"><div>${v.samples.map((s,j)=>btn('left'+j,s[3],g.links.includes(j)?'match':'',g.links.includes(j))).join('')}</div>
 <div>${g.order.map(j=>btn('right'+j,j===2?v.falseLead:v.samples[j][4],g.links.includes(j)?'match':'',g.links.includes(j))).join('')}</div>
 <svg aria-hidden="true"></svg></div>
 ${atom(g.links.length===2?'İki bağlantı da kanıtlarla uyumlu. Dosyayı kapatabilirsin.':'Önce soldaki bulguya, sonra sağdaki ilgili çıkarıma dokun. Bir kart yanıltıcı.')}
 <nav>${g.links.length===2?btn('solve','Dosyayı kapat','gold'):btn('hint','İpucu')}${btn('journal','Defter')}${btn('lab','Laboratuvar')}${btn('pause','Duraklat')}</nav>`,'board');
 threadLines();
}
function threadLines(){
 if(mode!=='board')return;
 const r=$('#threads').getBoundingClientRect();
 $('#threads svg').innerHTML=g.links.map(j=>{
 const a=$('[data-c="left'+j+'"]').getBoundingClientRect(),b=$('[data-c="right'+j+'"]').getBoundingClientRect();
 return `<line x1="${a.right-r.left-3}" y1="${a.top+a.height/2-r.top}" x2="${b.left-r.left+3}" y2="${b.top+b.height/2-r.top}" stroke="#ff775a" stroke-width="4" stroke-linecap="round"/>`;
 }).join('');
}
new ResizeObserver(threadLines).observe(view);
function connect(j){
 if(link<0)return message('Önce bir bulgu seç.');
 if(link!==j){g.miss++;save();message('Bu sonuç seçili bulgudan çıkmıyor. Ölçümün neyi gösterdiğine bak.');return}
 g.links.push(j);board();
}
function solve(){
 if(g.links.length!==2)return;
 const v=C(),before=solved(),s=1+Number(!g.hints)+Number(!g.miss);
 data.stars[g.i]=Math.max(data.stars[g.i],s);
 if(g.found[3]&&!data.notes.includes(g.i))data.notes.push(g.i);
 data.run=g=null;save();
 const newTool=unlock.findIndex(n=>n===solved()&&n>before);
 page('result',`<strong>DOSYA ${pad(v.i+1)} · ÇÖZÜLDÜ</strong><h2>${v.name}</h2><div class="stars">${'★'.repeat(s)+'☆'.repeat(3-s)}</div>
 <div class="row">${icon(v.i)}<div>${v.solution}</div></div>
 ${atom((newTool>=0?'Yeni cihaz açıldı · '+tools[newTool]+'. ':'')+(solved()===15?'Tüm vakalar çözüldü! ':'')+'Rütben · '+rank())}
 <nav>${v.i<14?btn('brief'+(v.i+1),'Sonraki vaka','gold'):btn('journal','Başarımlar','gold')}${btn('start'+v.i,'Tekrar')}${btn('map','Vakalar')}${btn('home','Giriş')}</nav>`);
}
function journal(){
 const awards=[['İlk kanıt',solved()>=1],['Arşivci',data.notes.length>=5],['Analiz ustası',solved()>=14],['Kusursuz iz',data.stars.filter(x=>x===3).length>=5],['Merkezin sırrı',solved()===15]];
 page('journal',`<h2>Dedektif defteri</h2><strong>${rank()} · ${score()} / 45 yıldız · ${data.notes.length} arşiv kaydı</strong><p>${awards.map(([s,x])=>x?'<b>'+s+'</b>':s+' (kilitli)').join(' · ')}</p>${back()}
 ${g?`<h3 style="margin-top:1em">${C().name}</h3><p>${C().story}</p>
 ${C().samples.map((s,j)=>`<div class="row">${icon(sampleIcon(j))}<div><b>${s[0]}</b><br>${g.results[j]?s[3]:g.found[j]?'Çantada · analiz bekliyor':'Henüz bulunmadı'}</div></div>`).join('')}
 <small>${g.found[3]?C().note:'Arşiv notu kilitli'}</small>`:''}
 ${!solved()&&!g?atom('İlk vakayı aç. Kaydettiğin ölçümler ve çözümler burada birikecek.'):''}
 ${cases.map(v=>data.stars[v.i]?`<div class="row">${icon(v.i)}<div><strong>${v.name} ${'★'.repeat(data.stars[v.i])}</strong><br>${v.solution}${data.notes.includes(v.i)?'<small>'+v.note+'</small>':''}</div></div>`:'').join('')}`);
}
function resume(){if(!g)return home();if(g.step==='board')board();else if(g.step==='lab')lab();else field()}
function pause(){
 if(!g)return;save();
 page('pause',`<strong>ARAŞTIRMA DURAKLATILDI</strong><h2>${C().name}</h2>${atom(C().story)}
 <nav>${btn('resume','Sürdür','gold')}${btn('start'+g.i,'Yeniden başlat')}${btn('help','Rehber')}${btn('journal','Defter')}${btn('map','Vakalar')}${btn('home','Giriş')}</nav>`);
}
view.addEventListener('click',e=>{
 const b=e.target.closest('button[data-c]');if(!b||b.disabled)return;
 const cmd=b.dataset.c;
 const direct={home,map,journal,help,resume,pause,lab,board,solve,hint,read,field:()=>field(),lens:()=>{lens=!lens;field()},assist:()=>{g.hints++;save();message(locks[g.i][3])}};
 if(Object.hasOwn(direct,cmd)){direct[cmd]();return}
 const match=cmd.match(/^([a-z]+)(\d+)$/);if(!match)return;
 const j=+match[2];
 switch(match[1]){
 case 'brief':brief(j);break;
 case 'start':start(j);break;
 case 'find':find(j);break;
 case 'take':g.found[j]=true;field(C().samples[j][0]+' çantada. '+(checklist()?'Laboratuvara geçebilirsin.':'Araştırmaya devam et.'));break;
 case 'sample':sample(j);break;
 case 'tool':g.device=j;g.value=0;lab();break;
 case 'left':link=j;$('#threads .chosen')?.classList.remove('chosen');b.classList.add('chosen');message('Şimdi sağdaki çıkarımı seç.');break;
 case 'right':connect(j);break;
 }
});
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(main.requestFullscreen&&!main.classList.contains('wide'))try{await main.requestFullscreen();return}catch{}
 main.classList.toggle('wide');
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){main.classList.remove('wide');if(['field','lab','board','lock'].includes(mode))pause()}});
home();
})();
