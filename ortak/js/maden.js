(()=>{
'use strict';
const root=document.getElementById('oyun').attachShadow({mode:'open'}),base=new URL('../img/oyun/',document.currentScript.src);
const src=k=>new URL((k==='cover'?'derinlikler':'maden-'+k)+'.webp',base).href;
const art={};for(const k of ['hero','tiles','ore','gear','town','sky','cover']){let i=new Image();i.src=src(k);art[k]=i}
const W=192,H=896,mid=96,F=Math.floor,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),key=(x,y)=>y*W+x,zone=y=>y<0?0:Math.min(7,1+F(y/128));
const names='Taş|Kil|Kömür|Bakır|Demir|Kalay|Galen|Gümüş|Altın|Kuvars|Ametist|Turkuaz|Opal|Zümrüt|Yakut|Safir|Elmas|Platin|Ammonit fosili|Şafak kristali|Yaprak fosili|Balık fosili|Diş fosili|Eğrelti fosili|Trilobit fosili'.split('|');
const value=[5,8,18,32,43,45,53,75,135,55,100,127,150,210,260,300,480,390,120,750,95,175,200,230,320],kg=[2,1,2,3,4,3,5,2,3,2,1,2,1,1,2,1,1,4,2,3,1,3,1,2,3];
const areas=['Çamlık kasabası','Kökler ve toprak','Kayalık mağaralar','Kömür damarları','Bakır ve demir','Yer altı gölleri','Kristal mağaraları','Volkanik derinlikler'];
const picks=['Eski kazma','Bakır kazma','Demir kazma','Çelik kazma','Usta kazması','Elektrikli kazıcı','Sondaj makinesi'];
const buildings=['Cevher pazarı','Demirci','Market','Depo','İşleme tesisi','Madenciler loncası','Araştırma merkezi','Doğa müzesi','Ev','Asansör'];
const bx=[92,88,84,80,76,100,104,108,112,116],cost=[0,85,420,1550,4800,12500,32000];
const empty=()=>Array(25).fill(0);
function fresh(){return {v:1,seed:F(Math.random()*2e9),x:96.5,y:-.51,depth:0,money:30,energy:110,bag:empty(),store:empty(),found:empty(),gear:Array(9).fill(0),town:Array(10).fill(0),time:0,dug:{},seen:{},built:{},special:{},stats:{},badges:[],claims:[],chapter:0,stock:[15,6,0,0,0],lift:[0],volume:.32,orders:{},samples:empty(),notes:[],drops:{},last:0}}
let d=fresh(),slot=1,db,dirty=false,writing=false,saveError=false;
let mode='start',vx=0,vy=0,ground=false,face=1,walk=0,keys={},stick=[0,0],aim=null,held=false,swing=0,strike=null,pose='',poseTime=0,clock=0,camX,camY,scale=44,damage={},dust=[],blocks=new Map(),action=0,toastTime=0,ride=false,water=false,blocking=null;
const stat=k=>d.stats[k]||0,add=(k,n=1)=>{d.stats[k]=stat(k)+n;dirty=true};
const capacity=()=>24+d.gear[1]*18+(ride?40+30*d.gear[8]:0),mass=()=>d.bag.reduce((s,q,i)=>s+q*kg[i],0),maxEnergy=()=>110+d.gear[5]*55;
const day=()=>F(d.time/360),price=i=>Math.max(1,Math.round(value[i]*(.88+.24*random(i,day(),711))*(1+.03*d.town[0])));
function random(x,y,z=0){let a=d.seed^Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,15485863);a=Math.imul(a^a>>>13,1274126177);return ((a^a>>>16)>>>0)/4294967296}
const pools=[[],[1,1,1,2,3,9,20],[1,2,3,4,5,9,18],[2,2,2,3,4,6,7,22],[3,3,4,4,5,6,7,8,9,23],[7,8,9,10,11,12,21],[9,10,11,12,13,14,15,16,24],[8,13,14,15,16,17,17,19,19,24]];
// Deterministic 16 x 16 chunks. Only modified tiles need storage.
function generate(x,y){
 if(y<4&&Math.abs(x-mid)<6)return y===1?3:y===2?1:0;
 let z=zone(y),u=x%32,v=y%32,cx=5+F(random(x>>5,y>>5)*22),cy=8+F(random(x>>5,y>>5,1)*15);
 if(y>6&&((u-cx)**2/52+(v-cy)**2/11<1||Math.abs(v-15-4*Math.sin(x*.19))<1.2&&random(x>>4,y>>5,5)>.58)){
 if(u===cx&&v===cy)return -3;
 return z===5&&v>=cy+1?-2:-1
 }
 let a=F((x+Math.sin(y)*.6)/3),b=F((y+Math.sin(x*.7))/2);
 if(random(a,b,7)<.53&&random(x,y,11)>.2){
 let p=pools[z];return p[F(random(a,b,12)**1.45*p.length)]
 }
 return 0
}
function tile(x,y){
 if(x<0||x>=W||y>=H)return 99;
 if(y<0)return -1;
 let k=key(x,y);if(d.dug[k]!=null)return d.dug[k];
 let id=(y>>4)*12+(x>>4),arr=blocks.get(id);
 if(!arr){arr=new Int8Array(256);for(let i=0;i<256;i++)arr[i]=generate((x&~15)+i%16,(y&~15)+(i>>4));blocks.set(id,arr);if(blocks.size>56)blocks.delete(blocks.keys().next().value)}
 return arr[(y&15)*16+(x&15)]
}
function solid(x,y){return tile(x,y)>=0||blocking?.k===key(x,y)}
function collide(x,y){for(let a=F(x-.31);a<=F(x+.31);a++)for(let b=F(y-.47);b<=F(y+.47);b++)if(solid(a,b))return true;return false}
function go(x,y){
 d.x=x;d.y=y;vx=vy=0;camX=x;camY=y;held=false;strike=aim=null;blocking=null;dirty=true;close()
}
function homeward(){
 if(d.y>=0){add('return');d.last=F(d.y)}
 d.energy=maxEnergy();go(94.5,-.5);tone('up');note('Kasabadasın. Soldaki terazili dükkânda satabilirsin.')
}
function stepPhysics(t){
 let X=F(d.x),Y=F(d.y),k=key(X,Y);
 water=tile(X,Y)===-2;
 let h=clamp(stick[0]+Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),-1,1);
 let v=clamp(stick[1]+Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup)),-1,1);
 let climb=[k,k+W,k-W].some(n=>d.built[n]===1)&&Math.abs(v)>.15;
 let speed=(ride?7+d.gear[8]:4.3+d.gear[4]*.55)*(water?.52:1)*(keys.shift?1.4:1);
 vx+=(h*speed-vx)*Math.min(1,t*20);
 if(Math.abs(h)>.15)face=Math.sign(h);
 if(climb){vy=v*3.4;add('climb',t)}
 else if(keys.jump&&(ground||water)){vy=water?-5.5:-8.3-d.gear[4]*.55;ground=false;tone('jump')}
 else vy=Math.min(water?2:13,vy+(water?8:22)*t);
 keys.jump=false;
 let nx=d.x+vx*t;if(!collide(nx,d.y))d.x=nx;else vx=0;
 let ny=d.y+vy*t;
 ground=false;
 let dock=Y>=0&&d.lift.slice(1).some(([x,y])=>x===X&&y===Y&&F(ny+.47)===y+1);
 if(vy>=0&&v<.6&&(dock||d.built[key(F(d.x),F(ny+.47))]===2||(F(ny+.47)===0&&X===96&&stat('return')))&&F(ny+.47)>F(d.y+.47)){d.y=F(ny+.47)-.471;ground=true;vy=0}
 else if(!collide(d.x,ny))d.y=ny;
 else{ground=vy>0;d.y=ground?F(ny+.47)-.471:F(ny-.47)+1.471;vy=0}
 if(ground&&Math.abs(vx)>.3){let old=F(walk);walk+=t*Math.abs(vx)*2;if(F(walk)!==old&&F(walk)%4===0)tone('step')}
 if(climb)walk+=Math.abs(vy)*t*2;
 if(d.y>=0){d.depth=Math.max(d.depth,F(d.y)+1);if(water)add('swim',t)}
 if(d.y<0)d.energy=Math.min(maxEnergy(),d.energy+t*4);
 d.energy=Math.max(0,d.energy-(water?.55:zone(d.y)===7?1.25:0)*t/(1+d.gear[3]));
 return climb
}
function collect(i,x,y){
 if(mass()+kg[i]>capacity())return false;
 d.bag[i]++;d.found[i]++;add('collect');
 let rare=value[i]>=180;
 pose=rare?'rare':'take';poseTime=rare?.85:.27;tone(rare?'rare':'pickup');
 if(d.found[i]===1||rare)note((rare?'Nadir keşif · ':'İlk keşif · ')+names[i]+' — '+facts[i],5,i);
 if(rare)burst(x,y,28,true);
 return true
}
function mine(t){
 swing=Math.max(0,swing-t);
 if(!strike&&aim&&swing===0){
 let [x,y]=aim,i=tile(x,y),k=key(x,y);
 if(!held)aim=null;
 if(i<0||i>24)return;
 if(y===0&&x>=74&&x<=118&&x!==96){held=false;return note('Kasabanın temeli korunuyor. Ortadaki kuyuya veya kasaba dışına git.')}
 if(Math.hypot(x+.5-d.x,y+.5-d.y)>2.15){held=false;return note('Biraz yaklaş. Kazma menzili 2 kare.')}
 if(d.energy<1){held=false;return note('Enerjin az. Dön ile eve ücretsiz ulaş veya çantandan içecek kullan.')}
 if(mass()+kg[i]>capacity()){held=false;return note('Çanta dolu. Dön ile satışa git veya çantada yer aç.')}
 face=x+.5<d.x?-1:1;
 let duration=.44-.037*d.gear[0];swing=duration;strike={x,y,i,k,duration}
 }
 if(strike&&swing<=strike.duration*.37){
 let {x,y,i,k}=strike;strike=null;
 if(tile(x,y)!==i||Math.hypot(x+.5-d.x,y+.5-d.y)>2.4)return;
 let hp=(i===1?2:5)+(zone(y)-1)**2*1.1+(value[i]>=180?4:0);
 let hit=[1,2,4,7,12,20,36][d.gear[0]];
 damage[k]=(damage[k]||0)+hit/hp;d.energy=Math.max(0,d.energy-1);burst(x,y,5,false);tone('hit');
 if(damage[k]>=1&&collect(i,x,y)){
 d.dug[k]=-1;delete damage[k];add('dig');burst(x,y,12,false);tone('break');
 if(y>30&&random(x,y,99)<.024&&!blocking){blocking={k,x,y,end:clock+5};note('Gevşek taşlar yolu 5 saniye kapattı.')}
 }
 }
}
function sell(i,all=false){
 let amount=0,count=0;
 d.bag.forEach((n,j)=>{if(n&&(all||i===j)){amount+=n*price(j);count+=n;d.bag[j]=0}});
 if(count){d.money+=amount;add('sales',count);add('earned',amount);tone('up');note('Satış +'+amount+' kredi')}
}
function buy(n){if(d.money<n){note('Yetersiz kredi.');return false}d.money-=n;dirty=true;tone('up');return true}
function upgrade(i){
 let n=d.gear[i],bill=fee(i);
 if(n>=(i?4:6)||!buy(bill))return;
 d.gear[i]++;if(i===5)d.energy=maxEnergy();add('upgrade')
}
function fee(i){let n=d.gear[i];return i?Math.round([0,70,85,210,145,100,300,480,620][i]*3**n):cost[n+1]}

root.innerHTML=`<style>
:host{display:block;min-width:0}*{box-sizing:border-box}
#mine{height:clamp(575px,86dvh,960px);background:#091727;color:#fff3d9;font:600 15px/1.36 system-ui;position:relative;isolation:isolate;overflow:hidden;user-select:none;container-type:inline-size;border-radius:18px}
#mine:fullscreen,#mine.full{position:fixed;inset:0;z-index:999999;width:100%;height:100dvh;border-radius:0}
canvas#scene,.mask,.home{position:absolute;inset:0;width:100%;height:100%}
#scene{touch-action:none;cursor:crosshair}
button,.panel{font:inherit;color:#fff4d7;border:1px solid #f9cd815c;border-radius:12px;min-height:43px;background:linear-gradient(#25445a,#122434);box-shadow:0 3px 0 #050b19bb,0 6px 14px #0515274a;padding:8px 12px}
button{cursor:pointer;touch-action:manipulation}button:active{transform:translateY(2px)}button:hover{filter:brightness(1.18)}button:disabled{opacity:.52;cursor:default}
.gold{background:linear-gradient(#ffdc7e,#e89538);border-color:#ffe4a2;color:#392417;font-weight:850}
.home{background:linear-gradient(90deg,#061528ed,transparent 90%),linear-gradient(0deg,#061221b5,transparent 65%),url('${src('cover')}') center/cover;display:flex;align-items:start;flex-direction:column;justify-content:safe center;padding:5%;overflow:auto}
h1,h2,p{margin:0 0 10px}h1{font:900 clamp(34px,9.2cqw,110px)/1.03 Georgia;letter-spacing:-.06em;color:#ffdf90;text-shadow:0 4px #7e431f,0 8px 20px #09121f}h2{font:800 26px Georgia}
.home p{max-width:345px;margin:14px 0 22px;text-shadow:0 2px 6px #000}
small{letter-spacing:2px;color:#7de9ec}b,strong{color:#ffcf76}.row,nav,.item,.bottom{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
nav,.bottom{position:absolute;left:10px;right:10px;pointer-events:none}
nav{top:10px}.bottom{bottom:12px;justify-content:space-between;align-items:end}
nav>*,.bottom>*{pointer-events:auto}
#hud{margin-right:auto;font-size:14px;pointer-events:none;background:#081728e6}
#quest{position:absolute;top:76px;left:10px;padding:5px 10px;max-width:85%;background:#07172aca;border-radius:10px;font-size:13px;pointer-events:none}
#stick{width:106px;height:106px;display:grid;place-items:center;touch-action:none;border:2px solid #fff6;background:#07142573;border-radius:50%}#stick i{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 25%,#ffdf82,#c57a24);box-shadow:0 4px 8px #061223aa}
.bottom .row{max-width:63%;justify-content:end;pointer-events:none}.bottom button{pointer-events:auto;min-height:49px}
.mask{display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;background:#051322aa;padding:10px;backdrop-filter:blur(4px)}
article{max-height:100%;overflow:auto;width:min(610px,100%);background:radial-gradient(ellipse at top,#244357,#0b1b2e 85%);padding:18px;border:2px solid #c89155;border-radius:20px;box-shadow:0 15px 60px #040910;animation:rise .22s}
@keyframes rise{from{opacity:.1;transform:translateY(18px)}}
.item{background:#06162889;border:1px solid #98dbea27;padding:8px;margin:8px 0;border-radius:12px}.item div{flex:1;min-width:110px}
.icon{display:inline-block;width:50px;height:50px;vertical-align:middle;flex:none}
.close{float:right;margin-left:6px}
#toast{display:none;pointer-events:none;position:absolute;bottom:24%;left:50%;transform:translateX(-50%);width:max-content;max-width:92%;background:#071828ef;padding:10px 16px;border-radius:14px;box-shadow:0 4px 24px #040b17aa;border:1px solid #ffcf79;align-items:center;gap:7px}
#map{width:100%;image-rendering:pixelated;background:#051829}
@container(max-width:620px){button{font-size:13px;padding:6px 8px}nav{gap:4px;left:5px;top:5px;right:5px}#hud{width:100%;font-size:13px;min-height:32px;padding:5px 7px}#quest{top:110px;max-width:94%}.home{justify-content:safe end;background-position:65% center}.home p{background:#04172bbd;border-radius:8px;padding:7px}.bottom{left:6px;right:6px}article{padding:12px}.icon{width:42px;height:42px}#stick{width:89px;height:89px}}
@media(max-height:510px){#quest{top:61px}nav{top:4px}button{font-size:13px;padding:5px 8px}.home{padding:3%}.home h1{font-size:40px}.home p{margin:6px 0}#toast{bottom:31%;font-size:13px}.bottom{bottom:6px}}
</style><div id="mine"><canvas id="scene"></canvas><div id="ui"></div><div id="overlay"></div><div id="toast"></div></div>`;
const $=s=>root.querySelector(s),app=$('#mine'),ui=$('#ui'),overlay=$('#overlay'),canvas=$('#scene'),c=canvas.getContext('2d');
const B=(cmd,t,g='',off=false)=>`<button type="button" data-do="${cmd}" class="${g}" ${off?'disabled':''}>${t}</button>`;
const icon=(k,i,n=k==='ore'?5:4)=>`<i class="icon" style="background:url('${src(k)}') ${i%n*100/(n-1)}% ${F(i/n)*100/(n-1)}%/${n*100}% ${n*100}%"></i>`;
const row=(im,t,b='')=>`<div class="item">${im}<div>${t}</div>${b}</div>`;
function note(text,time=2.4,i){let el=$('#toast');el.innerHTML=(i!=null?icon('ore',i):'')+text;el.style.display='flex';toastTime=performance.now()+1000*time}
function resetInput(){held=false;keys={};stick=[0,0];aim=strike=null;swing=0;if($('#stick i'))$('#stick i').style.transform=''}
function modal(title,body,position=0){
 resetInput();mode='panel';overlay.innerHTML=`<div class="mask"><article>${B('close','Kapat','close')}<h2>${title}</h2>${body}</article></div>`;$('article').scrollTop=position
}
function close(){overlay.innerHTML='';mode=$('#hud')?'play':'start';resetInput()}
function title(){ui.innerHTML=`<div class="home"><small>MADENCİLİK MACERASI</small><h1>Derinlikler</h1><p>Eski bir kazma, küçük bir kasaba ve yerin altında unutulmuş yedi istasyon. Ailenin madenini devral ve Şafak kristalinin izini sür.</p><div class="row">${B('load'+slot,'Madene gir','gold')}${B('slots','Kayıtlar')}${B('guide','Rehber')}${B('full','Tam ekran')}</div></div>`;close()}
function play(){
 ui.innerHTML=`<nav><div id="hud" class="panel"></div>${B('bag','Çanta')}${B('map','Harita')}${B('tasks','Görev')}${B('return','Dön')}${B('menu','Menü')}</nav><div id="quest"></div><div class="bottom"><div id="stick"><i></i></div><div class="row">${B('build','İnşa')}${B('jump','Zıpla')}${B('use','E','gold')}</div></div>`;
 let el=$('#stick');
 function move(e){let b=el.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=Math.max(29,Math.hypot(x,y));stick=[x/l,y/l];el.firstChild.style.transform=`translate(${stick[0]*29}px,${stick[1]*29}px)`}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e)};
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)};
 el.onlostpointercapture=()=>{stick=[0,0];el.firstChild.style.transform=''};
 close()
}
function nearby(){return d.y<0?bx.findIndex(x=>Math.abs(x-d.x)<1.85):-1}
function updateHud(){
 let text=`${areas[zone(d.y)]} · ${Math.max(0,F(d.y)+1)} m · ${d.money} kr<br>Enerji ${Math.ceil(d.energy)} · ${mass()}/${capacity()} kg · ${day()+1}. gün ${saveError?'· Kayıt hatası':''}`;
 if($('#hud').innerHTML!==text)$('#hud').innerHTML=text;
 let use=buildings[nearby()]||nearSpecial()?.label||'E · İncele';
 if($('[data-do="use"]').textContent!==use)$('[data-do="use"]').textContent=use;
 $('#quest').textContent=action?'Yerleştir · '+goods[action-1]+' · İptal için İnşa':mainJobs[d.chapter]?.[0]||'Serbest keşif'
}
function target(e){let r=canvas.getBoundingClientRect();return [F(camX+(e.clientX-r.left-r.width/2)/scale),F(camY+(e.clientY-r.top-r.height/2)/scale)]}
canvas.onpointerdown=e=>{
 if(mode!=='play')return;
 let p=target(e);if(action)return place(...p);
 canvas.setPointerCapture(e.pointerId);aim=p;held=true
};
canvas.onpointermove=e=>{if(held&&canvas.hasPointerCapture(e.pointerId))aim=target(e)};
canvas.onlostpointercapture=()=>{held=false};
window.addEventListener('keydown',e=>{
 if(mode!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.key.toLowerCase();if(!['a','s','w','d','arrowleft','arrowright','arrowup','arrowdown',' ','e','m','i','b','escape','shift'].includes(k))return;
 e.preventDefault();if(e.repeat)return;keys[k]=true;
 if(k===' ')keys.jump=true;
 let cmd={e:'use',i:'bag',m:'map',b:'build',escape:'menu'}[k];if(cmd)command(cmd)
});
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
function burst(x,y,n,rare){for(let j=0;j<n;j++)dust.push({x:x+.5,y:y+.5,vx:Math.random()*5-2.5,vy:Math.random()*-5,t:.25+Math.random()*.48,rare})}

const facts=[
'Kayaçlar bir veya daha çok mineralden oluşabilir.','Kil suyla şekil alabilir. Seramik yapımında kullanılır.','Kömür bitki kalıntılarından oluşan, yenilenemeyen bir fosil yakıttır.','Bakır elektrik iletkenliği yüksek olduğu için kablolarda kullanılır.','Demir cevherlerinden elde edilen demir, çelik üretiminde kullanılır.','Kalay metal yüzeyleri kaplamada kullanılabilir.','Galen bir kurşun cevheridir. Bu örnek yalnızca sanal koleksiyon içindir.','Gümüş elektriği çok iyi iletir.','Altın kolay şekillenir ve korozyona dayanıklıdır.','Kuvars yaygın bir mineraldir. Cam ve elektronikte kullanılır.','Ametist mor renkli bir kuvars çeşididir.','Turkuazın mavi tonlarında bakır etkili olur.','Opal yapısında su içeren bir silis türüdür.','Zümrüt, beril mineralinin yeşil bir çeşididir.','Yakut kırmızı korindondur.','Safir ve yakut aynı mineralin farklı renkli çeşitleridir.','Elmas karbondan oluşur. Sertlik çizilmeye dirençtir, kırılmazlık değildir.','Platin bazı tepkimeleri hızlandıran katalizörlerde kullanılır.','Ammonitler soyu tükenmiş deniz canlılarıdır.','Şafak kristali bu oyun için uyduruldu. Gerçek mineral değildir.','Yaprak izi ince taneli tortullarda korunabilir.','Balık fosilleri eski su ortamlarına işaret edebilir.','Dişler sert yapılarından dolayı yumuşak dokulardan daha kolay korunabilir.','Fosilleşmede hızlı gömülme çürümeyi yavaşlatabilir.','Trilobitler eski denizlerde yaşamış eklem bacaklılardır.'];
const goods=['Merdiven','Köprü','Taşıma bandı','Toplayıcı','Enerji içeceği'],fees=[3,5,100,460,20];
const gearNames=['Kazma','Çanta','Lamba','Koruyucu kıyafet','Bot','Enerji','Tarayıcı','Otomatik aktarım','Maden arabası'];
const effects=['Vuruş gücü artar','+18 kg taşıma','Görüş alanı büyür','Su ve ısıda daha az enerji kaybı','Daha hızlı koşu ve yüksek sıçrama','+55 enerji','Uzaktaki damarları gösterir','Dolunca depoya aktarır','Hız ve yük kapasitesi artar'];
function inventory(){modal('Sırt çantası',`<p>${mass()} / ${capacity()} kg · ${d.money} kredi</p><div class="row">${B('drink','İçecek × '+d.stock[4],'',!d.stock[4])}${B('build','İnşa')}${d.gear[8]?B('ride',ride?'Arabadan in':'Arabaya bin'):''}</div>`+row(icon('gear',d.gear[0]),picks[d.gear[0]])+items('info')+goods.map((v,i)=>v+' × '+d.stock[i]).join(' · '))}
function items(type){
 return names.map((n,i)=>{
 let q=d.bag[i],r=d.store[i];
 if(!q&&!(type==='store'&&r))return '';
 let t=n+' × '+q+' · '+kg[i]+' kg/adet',b='';
 if(type==='info')t+='<br>'+facts[i];
 if(type==='sell')b=B('sell:'+i,'Sat +'+price(i)*q);
 if(type==='store'){t+=' · Depoda '+r;b=B('deposit:'+i,'Bırak','',!q)+B('take:'+i,'Al','',!r)}
 if(type==='process')b=B('process:'+i,'İşle ve sat +'+processed(i));
 return row(icon('ore',i),t,b)
 }).join('')||'<p>Çantada kaynak yok.</p>'
}
const processed=i=>Math.ceil(price(i)*(1.3+.18*d.town[4]));
const storage=()=>80+180*d.town[3],stored=()=>d.store.reduce((a,b)=>a+b,0);
function forge(){
 return d.gear.map((n,i)=>{
 let max=n===(i?4:6),t=i?gearNames[i]+' '+n:picks[n];
 let mat=[3,4,4,7,8,17][n];
 return row(icon('gear',i?i+6:n),'<b>'+t+'</b><br>'+effects[i],max?'En üst seviye':B('upgrade:'+i,(i?'Geliştir':picks[n+1])+' · '+fee(i),'gold',d.money<fee(i))+(!i?B('craft:'+mat,'Üret · 2 '+names[mat]+' + '+Math.ceil(fee(0)*.55),'',d.bag[mat]<2||d.money<Math.ceil(fee(0)*.55)):''))
 }).join('')
}
function shop(i,pos=0){
 let body='',invest='';
 if(i===0)body='<p>Günlük fiyat değişimi ±%12. Satış fiyatları çantandaki toplam miktar içindir.</p>'+B('sell:all','Hepsini sat','gold',!mass())+items('sell');
 if(i===1)body=forge();
 if(i===2)body=goods.map((t,j)=>row(icon(j===4?'gear':'town',[12,13,15,15,11][j]),t+' × '+d.stock[j],B('buy:'+j,allowed(j)?'Al · '+fees[j]:'Önce '+(j===2?'40':'100')+' m','',!allowed(j)||d.money<fees[j]))).join('');
 if(i===3)body='<p>Depo '+stored()+' / '+storage()+' adet · Bırak tüm yığını taşır. Al bir adet getirir.</p>'+items('store');
 if(i===4)body='<p>Bir numuneyi ayıklayıp doğrudan sat. İşleme primi %'+(30+18*d.town[4])+'</p>'+items('process');
 if(i===5)body=orders();
 if(i===6)body=research();
 if(i===7)body=museum();
 if(i===8)body='<p>Evde dinlen, enerjini doldur ve yeni günü karşıla.</p>'+B('sleep','Sabaha kadar dinlen')+' '+B('slots','Kayıtlar');
 if(i===9)body=lifts();
 let benefit={0:'Satış fiyatı +%3',3:'180 ek depo yeri',4:'İşleme primi +18 puan'}[i];
 if(benefit&&d.town[i]<3)invest=row(icon('town',i),benefit,B('invest:'+i,'Yatırım · '+investment(i),'gold',d.money<investment(i)));
 modal(buildings[i],`<b>${d.money} kredi · ${day()+1}. gün</b>`+invest+body,pos)
}
const investment=i=>[260,0,0,140,380][i]*3**d.town[i],allowed=i=>i===2?d.depth>=40:i===3?d.depth>=100:true;
function trade(cmd,n){
 let pos=$('article')?.scrollTop||0,i=nearby();
 if(i<0)return;
 if(cmd==='sell')sell(n,n==='all');
 if(cmd==='upgrade')upgrade(n);
 if(cmd==='craft'&&d.bag[n]>=2&&buy(Math.ceil(fee(0)*.55))){d.bag[n]-=2;d.gear[0]++;add('craft');add('upgrade')}
 if(cmd==='buy'&&allowed(n)&&buy(fees[n])){d.stock[n]++;add('buy')}
 if(cmd==='invest'&&d.town[n]<3&&buy(investment(n))){d.town[n]++;add('invest')}
 if(cmd==='process'&&d.bag[n]){d.bag[n]--;d.money+=processed(n);add('process');tone('machine')}
 if(cmd==='deposit'){let q=Math.min(storage()-stored(),d.bag[n]);if(q>0){d.bag[n]-=q;d.store[n]+=q;add('deposit',q)}else note('Depo dolu.')}
 if(cmd==='take'&&d.store[n]){if(mass()+kg[n]<=capacity()){d.store[n]--;d.bag[n]++;add('take')}else note('Çanta dolu.')}
 if(cmd==='sleep'){d.energy=maxEnergy();d.time=(day()+1)*360;add('sleep');return close()}
 if(cmd==='order')deliver(n);
 if(cmd==='helper'&&!stat('helper')&&d.depth>=180&&buy(1100))add('helper');
 if(cmd==='solar'&&!stat('solar')&&buy(860)){add('solar');note('Güneş yenilenebilir enerji kaynağıdır. Bant verimi arttı.')}
 if(cmd==='restore'&&d.bag[1]>=2){d.bag[1]-=2;add('restore');note('Yüzeye fidan dikildi. Toprak kaybını azaltmaya yardım eder.')}
 shop(i,pos)
}

const rankNames=['Çırak','Kazıcı','Damar izcisi','Usta madenci','Galeri şefi','İşletmeci','Derinlik kâşifi','Şafak ustası'];
const rank=()=>rankNames[Math.min(7,F(d.chapter/4))];
const count=()=>d.found.filter(Boolean).length,fossils=()=>[18,20,21,22,23,24].filter(i=>d.found[i]).length;
const mainJobs=[
 ['Ayaklarının altındaki bloğa basılı tut',()=>stat('dig')],
 ['Kızıl damarı kaz ve bakır bul',()=>d.found[3]],
 ['Dön ile kasabaya çık',()=>stat('return')],
 ['Soldaki pazara yürü ve satış yap',()=>stat('sales')],
 ['Demircide bakır kazmaya geç',()=>d.gear[0]],
 ['İnşa ile tünele merdiven kur',()=>stat('ladder')],
 ['Merdivende W veya yukarı ile tırman',()=>stat('climb')>.15],
 ['Aşağıya doğru 12 m ilerle',()=>d.depth>=12],
 ['Çantanı demircide genişlet',()=>d.gear[1]],
 ['Boş bir kareye köprü yerleştir',()=>stat('bridge')],
 ['Depoya bir kaynak bırak',()=>stat('deposit')],
 ['Loncaya bir sipariş teslim et',()=>stat('delivery')],
 ['İşleme tesisinde bir numune ayıkla',()=>stat('process')],
 ['Mağara içinde sandık ya da istasyon bul ve E kullan',()=>stat('discover')],
 ['Asansör istasyonundan bir durağa in',()=>stat('lift')],
 ['Lambanı güçlendir',()=>d.gear[2]],
 ['Kasabada bir işletmeye yatırım yap',()=>stat('invest')],
 ['Kayalık mağaralara gir · 129 m',()=>d.depth>=129],
 ['Demir damarı keşfet',()=>d.found[4]],
 ['Market bandını boş bir kareye kur',()=>stat('belt')],
 ['Banda bitişik toplayıcı kur ve depoya aktar',()=>stat('auto')],
 ['Müzeye bir fosil kaydet',()=>fossils()],
 ['Kömür bölgesinde eski bir günlük bul · sandıkları incele',()=>d.notes.length&&d.depth>=257],
 ['Araştırma merkezinde güneş gücünü aç',()=>stat('solar')],
 ['Bakır ve demir bölgesine ulaş · 385 m',()=>d.depth>=385],
 ['Araştırma merkezinden yardımcı edin',()=>stat('helper')],
 ['Yer altı gölünde yüz · 513 m sonrası',()=>stat('swim')>.2],
 ['Kristal mağaralarında bir değerli taş bul · 641 m',()=>d.depth>=641&&d.found.slice(13,17).some(Boolean)],
 ['Volkanik bölgede Şafak kristali bul · 769 m',()=>d.found[19]],
 ['Eve dön ve E ile aile defterini tamamla',()=>stat('final')]
];
const sides=[
 ['Kil ustası · 6 kil bul',()=>d.found[1]>=6],['Kiler · depodan malzeme al',()=>stat('take')],['Yeniden kullanım · kazma üret',()=>stat('craft')],['Taze hava · araştırma merkezinde fidan dik',()=>stat('restore')],['Sakin gece · evde uyu',()=>stat('sleep')],['Erzak · markette alışveriş yap',()=>stat('buy')],['Mola · enerji içeceği kullan',()=>stat('drink')],['İş güvenliği · kıyafet edin',()=>d.gear[3]],['Yüksek adım · bot al',()=>d.gear[4]],['Kaşif · haritayı aç',()=>stat('map')],['İz sürücü · tarayıcı edin',()=>d.gear[6]],['Makinist · arabaya bin',()=>stat('ride')],['Arşivci · üç farklı fosil',()=>fossils()>=3],['Damar ustası · 10 çeşit kaynak',()=>count()>=10],['Sevkiyat · otomatik aktarım kullan',()=>stat('transfer')],['Kayıp rota · üç harita parçası',()=>stat('fragment')>=3],['Kestirme · gizli geçit kullan',()=>stat('portal')],['Eski çağ · trilobit bul',()=>d.found[24]],['Kuyumcu · altın ve elmas bul',()=>d.found[8]&&d.found[16]],['Taban · 896 metreye ulaş',()=>d.depth===896]
];
const achievements=[
 ['İlk darbe',()=>stat('dig')],['Kızıl parıltı',()=>d.found[3]],['Tüccar',()=>stat('sales')>=10],['İlk basamak',()=>stat('climb')],['Köprücü',()=>stat('bridge')],['Usta işi',()=>stat('craft')],['Lonca dostu',()=>stat('delivery')],['Doğa dostu',()=>stat('restore')],['Güneşli gelecek',()=>stat('solar')],['Koleksiyoncu',()=>count()>=12],['Paleontolog',()=>fossils()>=4],['Göl dalgıcı',()=>stat('swim')>=2],['Elmas avcısı',()=>d.found[16]],['Derin kuyu',()=>d.depth>=600],['Hazineci',()=>stat('discover')>=5],['Girişimci',()=>stat('invest')>=3],['Otomasyon',()=>stat('auto')>=5],['Makinist',()=>stat('ride')],['Takım lideri',()=>stat('helper')],['Galeri gezgini',()=>stat('lift')>=8],['Parlak fikir',()=>d.gear[2]>=3],['Arşiv uzmanı',()=>d.notes.length>=4],['Usta sondajcı',()=>d.gear[0]===6],['Şafak taşı',()=>d.found[19]],['Aile mirası',()=>d.chapter===30]
];
function progress(){
 while(mainJobs[d.chapter]?.[1]()){
 let cash=10+5*d.chapter;d.money+=cash;d.chapter++;dirty=true;
 if(d.chapter===30){modal('Şafak ustası',row(icon('ore',19),'Aile madeni yeniden canlandı. Müzeye açılan son galeride senin adın var. Tüm dünyan ve işletmelerin serbest keşifte açık.')+B('close','Keşfe devam','gold'));tone('rare')}
 else if(performance.now()>toastTime)note('Görev tamam · +'+cash+' kredi')
 }
 achievements.forEach(([title,fn],i)=>{if(!d.badges.includes(i)&&fn()){d.badges.push(i);dirty=true;if(performance.now()>toastTime)note('Başarım · '+title)}})
}
function tasks(pos=0){modal(rank()+' · '+d.chapter+'/30',row(icon('gear',d.gear[0]),mainJobs[d.chapter]?.[0]||'Serbest keşif')+`<div class="row">${B('badges','Başarımlar '+d.badges.length+'/25')}${B('notes','Eski günlükler')}${B('guide','Rehber')}</div><h3>Yan işler · ${d.claims.length}/20</h3>`+sides.map(([t,f],i)=>row('',t,d.claims.includes(i)?'Alındı':B('claim:'+i,'+'+(40+i*12),'gold',!f()))).join(''),pos)}
function museum(){return '<p>Kaynaklar '+count()+'/25 · Fosiller '+fossils()+'/6. Numunelerin kaydı satıştan sonra da kalır.</p>'+names.map((n,i)=>d.found[i]?row(icon('ore',i),'<b>'+n+' × '+d.found[i]+'</b><br>'+facts[i]):'').join('')}
function research(){return row(icon('gear',15),'Yardımcı otomatik makineleri hızlandırır.',stat('helper')?'Hazır':B('helper',d.depth<180?'180 m gerekli':'1100 kredi','',d.depth<180||d.money<1100))+row(icon('gear',8),'Güneş destekli bant',stat('solar')?'Etkin':B('solar','860 kredi','',d.money<860))+row(icon('ore',1),'İki kil ile fidan için toprak hazırla.',B('restore','Fidan dik','',d.bag[1]<2))}
function orders(){return '<p>Her oyun günü yeni teslimatlar. Çantandan teslim et.</p>'+[0,1,3,2,4,9,7,8].map((i,j)=>{
 let n=1+(day()+j)%3;
 return row(icon('ore',i),names[i]+' × '+n+' · '+(value[i]*2*n+20)+' kredi',B('order:'+i,d.orders[i]===day()?'Teslim edildi':'Teslim et','',d.bag[i]<n||d.orders[i]===day()))
}).join('')}
function deliver(i){
 let n=1+(day()+[0,1,3,2,4,9,7,8].indexOf(i))%3;
 if(d.bag[i]<n||d.orders[i]===day())return;
 d.bag[i]-=n;d.money+=value[i]*2*n+20;d.orders[i]=day();add('delivery')
}
function lifts(){return '<p>Her 10 metrede otomatik durak açılır. Platformdan aşağı inmek için S veya aşağı tuşunu kullan. Dön her zaman ücretsizdir.</p><div class="row">'+d.lift.slice(1).reverse().map((p,i)=>B('lift:'+(d.lift.length-1-i),p[1]+1+' m')).join('')+'</div>'}
function build(){
 if(action){action=0;return}
 modal('Yer altı inşaatı','<p>Malzemeyi seç ve yakındaki boşluğa dokun. Merdivende yukarı çık, köprüden aşağı inmek için aşağı bas. Toplayıcı bitişik bir bantla yakındaki sınırlı kaynağı depoya yollar.</p>'+goods.slice(0,4).map((v,i)=>row(icon('town',[12,13,15,15][i]),v+' × '+d.stock[i],B('place:'+(i+1),'Kur','',!d.stock[i]))).join('')+B('place:5','Sök ve geri al'))
}
function place(x,y){
 let k=key(x,y),a=action;
 if(y<0||tile(x,y)>=0||Math.hypot(x+.5-d.x,y+.5-d.y)>2.6)return note('Yakındaki boş bir yer altı karesini seç.');
 if(a===5&&d.built[k]){d.stock[d.built[k]-1]++;delete d.built[k]}
 else if(a<=4&&!d.built[k]&&d.stock[a-1]){
 d.stock[a-1]--;d.built[k]=a;add(['','ladder','bridge','belt','machine'][a]);tone('machine')
 }else return note('Bu kare uygun değil.');
 dirty=true;action=0
}
function machines(){
 for(let k in d.built)if(d.built[k]===4){
 let n=+k,x=n%W,y=F(n/W);
 if(stored()>=storage()||![n+1,n-1,n+W,n-W].some(j=>d.built[j]===3))continue;
 let reach=2+(stat('helper')?1:0);
 outer:for(let r=1;r<=reach;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
 let X=x+a,Y=y+b,i=tile(X,Y);
 if(i<0||i>=18||Y<1||Math.abs(X+.5-d.x)<1&&Math.abs(Y+.5-d.y)<2)continue;
 d.dug[key(X,Y)]=-1;d.store[i]++;d.found[i]++;if(d.found[i]===1)note(names[i]+' · '+facts[i],5,i);
 add('auto');if(Math.hypot(x-d.x,y-d.y)<10)tone('machine');break outer
 }
 }
}

const journals=['İlk vardiya · Kuvarsla dolu bir cep bulduk. Aynı kütledeki maddeler farklı hacim kaplayabilir.','Kuzey ocağı · Sertlik, bir taşın çizilmeye karşı direncidir. Yoğunluk ise kütlenin hacme oranıdır.','Eski vinç · Sabit makara kuvvetin yönünü değiştirir. Hareketli makaralar gereken kuvveti azaltabilir.','Son vardiya · Kömür sınırlı bir kaynaktır. Güneş panelleri için yer açtık.','Göl kıyısı · Fosiller eski çevrelerin ipuçlarını taşır.','Yeşil vadi · İşletme bittikten sonra da toprağı ve suyu korumalıyız.','Şafak · Haritanın üç parçası eski geçitleri birbirine bağlıyor.'];
function typeAt(x,y){return ((x>>5)+(y>>5))%4}
function nearSpecial(){
 for(let y=Math.max(0,F(d.y)-2);y<=F(d.y)+2;y++)for(let x=F(d.x)-2;x<=F(d.x)+2;x++){
 let k=key(x,y),type=typeAt(x,y);
 if(tile(x,y)===-3&&Math.hypot(x+.5-d.x,y+.5-d.y)<2.35&&(!d.special[k]||type===3))return {k,x,y,type,label:['Sandık','Günlük','Harita parçası','Eski istasyon'][type]}
 }
 if(d.y>=0&&d.lift.slice(1).some(([x,y])=>Math.hypot(x+.5-d.x,y+.5-d.y)<1.25))return {type:4,label:'Asansör'}
}
function interact(){
 let i=nearby();if(i>=0){if(i===8&&d.chapter===29){add('final');progress();return}return shop(i)}
 let o=nearSpecial();if(!o)return note(d.y<0?'Bir dükkânın kapısına yaklaş.':'Yakında etkileşimli bir nesne yok. Haritadaki altın izleri ara.');
 let {k,x,y,type,label}=o;
 if(type===4)return modal('Galeri asansörü',B('return','Yüzeye çık','gold')+lifts());
 if(!d.special[k]){
 d.special[k]=1;add('discover');tone('rare');
 if(type===0){d.money+=80+zone(y)*60;d.stock[4]+=2;return note('Hazine · '+(80+zone(y)*60)+' kredi ve iki içecek')}
 if(type===1){let j=d.notes.length%journals.length;d.notes.push(j);d.money+=60;return modal(label,journals[j]+'<p>Arşiv ödülü +60 kredi</p>')}
 if(type===2){add('fragment');return note('Harita parçası '+stat('fragment')+' / 3 · Üç parça eski geçitleri açar.')}
 d.lift.push([x,y]);d.stock[0]+=8
 }
 modal('Terk edilmiş istasyon','<p>Bu istasyon asansör ağına katıldı. Üç harita parçasıyla aynı derinlikte gizli bir kristal odasına geçebilirsin.</p>'+B('portal:'+k,'Gizli geçide gir','gold',stat('fragment')<3))
}
function portal(k){
 let y=F(k/W),x=k%W<96?175:16;
 for(let a=-4;a<=4;a++)for(let b=-2;b<=2;b++){
 let n=key(x+a,y+b);if(d.dug[n]==null)d.dug[n]=Math.abs(a)===4||Math.abs(b)===2?[9,10,11,13][zone(y)%4]:-1
 }
 add('portal');go(x+.5,y+.5)
}
function guide(){modal('Vardiya rehberi',`<p>A/D veya oklarla yürü. Shift ile koş. Boşluk ile zıpla. Bir bloğa basılı tutarak kaz. Damarlar otomatik toplanır. İnşa ile merdiven yerleştir, W/S ile tırman.</p><p>Dön ücretsizdir, çantan korunur. Başlangıcın solunda satış, demirci, market, depo ve tesis var. Sağda lonca, araştırma, müze, ev ve asansör bulunur. E ile gir, I ile çantayı, M ile haritayı aç.</p><p>Bir oyun günü 6 dakika sürer. Asansör her 10 metrede bir geçtiğin noktayı kaydeder. Altın harita izleri keşif noktalarıdır.</p><p>Derinlikler, katman sırası, kazma güçleri, örnek ağırlıkları ve fiyatlar oyun kurgusudur. Gerçek jeolojik kesit değildir.</p>${B('close','Anladım','gold')}`)}
function map(y=clamp(F(d.y/128),0,6)){
 add('map');
 modal('Keşif haritası',`<p>${areas[y+1]} · ${y*128+1}–${128*y+128} m · Rekor ${d.depth} m</p><canvas id="map" width="384" height="256"></canvas><p>Açık mavi tünel · Altın keşif · Kırmızı konum · Yeşil durak</p><div class="row">${B('floor:'+(y-1),'Üst kat','',!y)}${B('floor:'+(y+1),'Alt kat','',y===6)}${B('town','Kasaba')}</div>`);
 let a=$('#map').getContext('2d');
 for(let j=y*128;j<(y+1)*128;j++)for(let i=0;i<W;i++){
 let n=key(i,j);if(!d.seen[n]&&!d.built[n])continue;
 let t=tile(i,j);a.fillStyle=t===-3&&!d.special[n]?'#ffc845':t<0?'#8fd9ee':t?'#997a64':'#41546a';a.fillRect(i*2,j%128*2,t===-3?5:2,t===-3?5:2)
 }
 a.fillStyle='#50ff90';for(let p of d.lift.slice(1))if(F(p[1]/128)===y)a.fillRect(p[0]*2,p[1]%128*2,4,4);
 if(F(Math.max(0,d.y)/128)===y){a.fillStyle='#ff4444';a.fillRect(d.x*2-3,Math.max(0,d.y%128)*2-3,7,7)}
}
let audio;
function audioStart(){try{if(!audio)audio=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
function tone(id){
 if(!audio||!d.volume)return;
 let [freq,len,v]=({hit:[145,.09,.25],break:[81,.16,.23],pickup:[630,.085,.1],rare:[1080,.4,.16],step:[74,.08,.09],up:[493,.18,.14],jump:[190,.1,.1],drop:[820,.13,.04],machine:[59,.27,.095],wind:[113,.85,.025]})[id];
 function voice(delay,gain){
 let t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();
 o.type=id==='machine'?'sawtooth':freq<160?'triangle':'sine';
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*(['up','jump','drop','rare'].includes(id)?1.6:.38),t+len);
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(gain*d.volume,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(a).connect(audio.destination);o.start(t);o.stop(t+len+.01)
 }
 voice(0,v);if(d.y>5)voice(.145,v*.22)
}
const opening=new Promise(resolve=>{
 try{
 let req=indexedDB.open('fen-derinlikler-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('slots');
 req.onsuccess=()=>{db=req.result;resolve()};req.onerror=req.onblocked=()=>resolve()
 }catch{resolve()}
});
async function read(n){
 await opening;
 if(!db)return JSON.parse(localStorage.getItem('mine-'+n)||'null');
 return new Promise((resolve,reject)=>{let q=db.transaction('slots').objectStore('slots').get(n);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})
}
function save(){
 if(!$('#hud'))return;
 try{
 if(db){let tx=db.transaction('slots','readwrite');tx.objectStore('slots').put(d,slot);tx.oncomplete=()=>saveError=false;tx.onabort=()=>{saveError=true;dirty=true}}
 else localStorage.setItem('mine-'+slot,JSON.stringify(d));
 dirty=false
 }catch{saveError=true}
}
async function load(n,custom){
 if(mode==='loading')return;
 save();mode='loading';
 try{
 let obj=custom||await read(n)||fresh();slot=n;d=obj;ride=!!d.ride;
 blocks.clear();dust=[];damage={};blocking=null;action=0;vx=vy=0;camX=d.x;camY=d.y;poseTime=0;play();save();
 try{localStorage.setItem('mine-last',String(slot))}catch{}
 note('Yuva '+slot+' · '+(mainJobs[d.chapter]?.[0]||'Serbest keşif'))
 }catch{title();note('Kayıt okunamadı. Mevcut yuvaya yazılmadı.')}
}
async function slots(){
 save();let lines=[];
 try{for(let i=1;i<=3;i++){let o=await read(i);lines.push(row(icon('gear',7),'Yuva '+i+' · '+(o?o.depth+' m · '+o.money+' kredi':'Boş'),B('load'+i,o?'Devam':'Yeni oyun')))}}
 catch{return note('Kayıtlara erişilemiyor.')}
 modal('Kayıtlar',lines.join('')+($('#hud')?B('export','Yuvayı dışa aktar'):'')+'<p>İçe aktarma yalnızca boş yuvaya yapılır.</p><input type="file" accept=".json" id="file">')
}
function valid(o){
 let number=n=>Number.isFinite(n)&&n>=0&&n<=1e12,arr=(a,l)=>Array.isArray(a)&&a.length===l&&a.every(number);
 return o?.v===1&&Object.keys(fresh()).every(k=>Object.hasOwn(o,k))&&['money','time','seed','depth','energy','chapter','volume'].every(k=>number(o[k]))&&o.chapter<=30&&Number.isFinite(o.y)&&o.y>=-10&&o.y<H&&number(o.x)&&o.x<W&&['bag','store','found'].every(k=>arr(o[k],25))&&arr(o.gear,9)&&arr(o.stock,5)&&arr(o.town,10)&&['stats','dug','built','special','seen','orders'].every(k=>o[k]&&Object.values(o[k]).every(Number.isFinite))&&['notes','badges','claims'].every(k=>Array.isArray(o[k])&&o[k].every(number))&&Array.isArray(o.lift)&&o.lift.slice(1).every(a=>arr(a,2))
}
root.addEventListener('change',async e=>{
 if(e.target.id!=='file')return;
 try{
 let file=e.target.files[0];if(!file||file.size>16000000)throw Error();
 let obj=JSON.parse(await file.text());if(!valid(obj))throw Error();
 for(let n=1;n<=3;n++)if(!await read(n))return load(n,obj);
 note('Boş kayıt yuvası yok.')
 }catch{note('Geçersiz kayıt dosyası.')}
});

function draw(k,i,x,y,w,h=w){
 let im=art[k];if(!im.naturalWidth)return;
 let n=k==='ore'?5:k==='tiles'?3:4,u=im.width/n,v=im.height/n;
 let X=i%n*u,Y=F(i/n)*v;
 if(k==='town'&&i===12)u*=.83;
 if(k==='town'&&i===14){X+=8;u-=37}
 if(k==='town'&&i===15){X-=23;u+=23}
 c.drawImage(im,X+2,Y+2,u-4,v-4,x,y,w,h)
}
function glow(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function tag(text,x,y){
 c.font='bold 13px system-ui';c.textAlign='center';let w=c.measureText(text).width+15;
 c.fillStyle='#081a2bd9';c.beginPath();c.roundRect(x-w/2,y-17,w,24,7);c.fill();c.fillStyle='#ffdf91';c.fillText(text,x,y)
}
function scene(t,climbing){
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 let ratio=Math.min(1.7,devicePixelRatio||1);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
 c.setTransform(ratio,0,0,ratio,0,0);
 scale=clamp(Math.min(w/14,h/9),35,70);
 let s=scale,smooth=1-Math.exp(-12*t);
 camX+=(d.x-camX)*smooth;camY+=(d.y-(d.y<1?.055*h/s:0)-camY)*smooth;
 let X=x=>w/2+(x-camX)*s,Y=y=>h/2+(y-camY)*s;
 let top=Y(0),px=X(d.x),py=Y(d.y),night=clamp(-Math.cos(d.time*Math.PI/180),0,1);
 c.fillStyle='#071323';c.fillRect(0,0,w,h);
 if(top>0){
 let sw=Math.max(w*1.7,top*3),sh=sw/3;
 if(art.sky.naturalWidth)c.drawImage(art.sky,-(sw-w)*camX/W,top-sh,sw,sh);
 c.fillStyle='rgba(11,15,62,'+night*.72+')';c.fillRect(0,0,w,top);
 for(let i=0;i<10;i++){
 let x=X(bx[i]),u=(3.1+d.town[i]*.18+Math.min(.25,d.chapter*.01))*s;
 if(x<-u||x>w+u)continue;
 c.save();c.shadowBlur=12;c.shadowColor='#02161bcc';draw('town',i,x-u/2,top-u*.91,u);c.restore();
 glow(x-u*.18,top-u*.36,22+Math.sin(clock*4+i)*4,'#ffd55299');
 if(i===1||i===8)for(let j=0;j<5;j++){let f=(clock*.4+j/5)%1;glow(x+u*.13+f*18,top-u*.76-f*44,7+f*16,'rgba(241,249,255,'+(1-f)*.42+')')}
 if(s>43||Math.abs(d.x-bx[i])<2)tag(buildings[i],x,top-u*.87)
 }
 for(let i=0;i<Math.min(10,stat('restore'));i++){let x=X(72-i);c.strokeStyle='#754020';c.lineWidth=4;c.beginPath();c.moveTo(x,top);c.lineTo(x,top-26);c.stroke();for(let j=0;j<6;j++){c.fillStyle=['#497731','#78a536','#9bbb44'][j%3];c.beginPath();c.ellipse(x+Math.sin(j*7+clock*.3)*9,top-21-j*4,12,6,j,0,7);c.fill()}}
 }
 let left=Math.max(0,F(camX-w/(2*s))),right=Math.min(W-1,F(camX+w/(2*s))),up=Math.max(0,F(camY-h/(2*s))),down=Math.min(H-1,F(camY+h/(2*s)));
 for(let y=up;y<=down;y++)for(let x=left;x<=right;x++){
 let a=F(X(x)),b=F(Y(y)),n=key(x,y),i=tile(x,y),z=zone(y),distance=Math.hypot(x+.5-d.x,y+.5-d.y);
 let sight=4.2+d.gear[2]*1.35;
 if(distance<sight||!y)d.seen[n]=1;
 let scan=d.gear[6]&&distance<sight+d.gear[6]*2;
 if(!d.seen[n]&&!scan)continue;
 if(i>=0){
 let im=art.tiles;
 if(im.naturalWidth){
 let u=im.width/3,ix=y===0?0:z,div=y===0?1:3;
 c.drawImage(im,ix%3*u+(x%div)*u/div+1,F(ix/3)*u+(y%div)*u/div+1,u/div-2,u/div-2,a,b,s+1,s+1)
 }
 c.fillStyle='#0808192b';c.fillRect(a,b,s+1,s+1);
 c.strokeStyle='#1e101a44';c.lineWidth=1;c.strokeRect(a,b,s,s);
 if(i>0){
 let size=s*(.63+.15*random(x,y,4));
 glow(a+s*.5,b+s*.5,s*.55,value[i]>=100?'#ffea8e':'#070e22');
 draw('ore',i,a+(s-size)/2,b+(s-size)/2,size);
 if(value[i]>30)glow(a+s*.68,b+s*.29,s*.15*(1.1+Math.sin(clock*3+x+y)),'#ffffff')
 }
 if(damage[n]){
 c.strokeStyle='#160e18';c.lineWidth=2;
 for(let j=0;j<1+damage[n]*6;j++){c.beginPath();c.moveTo(a+s*.5,b+s*.5);c.lineTo(a+s*(.5+.23*Math.cos(j)),b+s*(.5+.25*Math.sin(j)));c.lineTo(a+s*(.5+.5*Math.cos(j+.3)),b+s*(.5+.5*Math.sin(j+.3)));c.stroke()}
 }
 }else{
 draw('tiles',8,a,b,s+1);c.fillStyle=['','#70402155','#263b5644','#19162166','#8f331e44','#17759855','#8731b544','#d5331644'][z];c.fillRect(a,b,s+1,s+1);
 if(i===-2){let f=Math.sin(clock*3+x)*3;c.fillStyle='#1687c6ae';c.fillRect(a,b+f,s+1,s+4);c.fillStyle='#6eeaffaa';c.fillRect(a,b+f,s,3)}
 if(i===-3&&(!d.special[n]||typeAt(x,y)===3)){glow(a+s/2,b+s/2,s,'#ffbf39aa');draw('town',typeAt(x,y)===3?10:11,a,b,s)}
 if(blocking?.k===n)draw('ore',0,a,b,s);
 let m=d.built[n];
 if(m){draw('town',m===1?12:m===2?13:15,a,b,s,s);if(m===3)draw('ore',3,a+s*((clock*.7)%1),b+s*.25,s*.31)}
 }
 if(d.y>0){
 c.fillStyle='rgba(2,8,20,'+clamp((distance-1.15)/sight,0,scan&&i>0?.38:.91)+')';c.fillRect(a,b,s+1,s+1)
 }
 }
 for(let [x,y] of d.lift.slice(1)){
 if(x<left||x>right||y<up||y>down)continue;
 c.save();c.globalAlpha=.71;draw('gear',14,X(x),Y(y),s);c.restore();
 }
 if(stat('return')&&tile(96,0)<0&&top>0){draw('town',13,X(96),top-s*.27,s,s*.48);if(Math.abs(d.x-96.5)<1.4&&d.y<0)tag('Aşağı ile in',X(96.5),top+s*.76)}
 if(held&&aim){c.strokeStyle='#ffdf6f';c.lineWidth=2;c.strokeRect(X(aim[0])+2,Y(aim[1])+2,s-4,s-4)}
 let duration=.44-.037*d.gear[0],frame=swing>0?[5,6,7,4][clamp(F(4*(1-swing/duration)),0,3)]:poseTime>0?(pose==='rare'?15:13):climbing?8+F(walk)%4:!ground?12:Math.abs(vx)>.3?F(walk)%4:d.energy<1?14:0;
 c.save();c.translate(px,py+s*.51);c.scale(face,1);
 c.shadowColor='#031225ae';c.shadowBlur=6;
 let u=s*1.32;draw('hero',frame,-u/2,-u*.94+Math.sin(clock*4)*1.3,u);
 if(d.gear[1]&&!climbing)draw('gear',7,-s*.47,-s*.74,s*.39);
 if(d.gear[0]&&!climbing&&!swing)draw('gear',d.gear[0],s*.12,-s*.74,s*.6);
 if(ride)draw('town',14,-s*.67,-s*.68,s*1.33,s*.71);
 c.restore();
 if(stat('helper'))draw('gear',15,px-s*1.2,py-s*.7+Math.sin(clock*3)*6,s*.8);
 c.globalCompositeOperation='lighter';glow(px+face*s*.17,py-s*.48,s*(1.7+d.gear[2]*.32),'#ffaf3d44');glow(px+face*s*.17,py-s*.48,12,'#fff9af');
 c.globalCompositeOperation='source-over';
 for(let p of dust){p.x+=p.vx*t;p.y+=p.vy*t;p.vy+=10*t;p.t-=t;if(p.rare)glow(X(p.x),Y(p.y),9,'#ffe895');else{draw('ore',0,X(p.x),Y(p.y),7);glow(X(p.x),Y(p.y),13,'#ffd69d55')}}
 dust=dust.filter(p=>p.t>0)
}

function menu(){
 save();modal('Vardiya molası',`<p>Yuva ${slot} · ${rank()} · ${saveError?'Kayıt hatası, dışa aktar.':'Otomatik kayıt'}</p><div class="row">${B('close','Devam','gold')}${B('guide','Rehber')}${B('full','Tam ekran')}${B('slots','Kayıtlar')}${B('home','Ana ekran')}</div><p></p><label>Efekt sesi <input type="range" id="volume" value="${d.volume*100}" min="0" max="100"></label> ${B('mute',d.volume?'Sesi kapat':'Sesi aç')}`)
}
function command(raw){
 let [cmd,val]=raw.split(':'),n=val==='all'?val:Number(val);
 if(cmd.startsWith('load'))return load(Number(cmd.slice(4)));
 switch(cmd){
 case 'close':return close();
 case 'slots':return slots();
 case 'menu':return menu();
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(app.classList.contains('full')||!app.requestFullscreen)app.classList.toggle('full');else app.requestFullscreen().catch(()=>app.classList.add('full'));return;
 case 'home':save();return title();
 case 'mute':d.volume=d.volume?0:.32;return menu();
 case 'export':{
 let a=document.createElement('a');a.download='Derinlikler-'+slot+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
 }
 case 'guide':return guide();
 case 'jump':keys.jump=true;return;
 case 'return':return homeward();
 case 'use':return interact();
 case 'bag':return inventory();
 case 'build':if(mode==='panel')close();return build();
 case 'place':action=n;return close();
 case 'drink':if(d.stock[4]&&d.energy<maxEnergy()){d.stock[4]--;d.energy=Math.min(maxEnergy(),d.energy+80);add('drink');return inventory()}return note('Enerjin zaten dolu.');
 case 'ride':if(ride&&mass()>24+d.gear[1]*18)return note('Arabadan inmeden önce yükünü azalt.');d.ride=ride=!ride;add('ride');return close();
 case 'map':return map();
 case 'floor':return map(n);
 case 'portal':return portal(n);
 case 'lift':{let [x,y]=d.lift[n];add('lift');tone('machine');return go(x+.5,y+.5)}
 case 'town':return modal('Kasaba · soldan sağa',bx.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]).map(([x,i])=>row(icon('town',i),buildings[i],(x-96)+' m')).join(''));
 case 'tasks':return tasks();
 case 'claim':if(!d.claims.includes(n)&&sides[n][1]()){d.claims.push(n);d.money+=40+n*12;dirty=true;tone('up')}return tasks($('article').scrollTop);
 case 'notes':return modal('Günlükler',d.notes.map(i=>'<p>'+journals[i]+'</p>').join('')||'Mağaradaki altın izleri incele.');
 case 'badges':return modal('Başarımlar',achievements.map(([n],i)=>row('',n,d.badges.includes(i)?'Kazanıldı':'Kilitli')).join(''));
 default:return trade(cmd,n)
 }
}
root.addEventListener('pointerdown',audioStart);
root.addEventListener('click',e=>{let b=e.target.closest('button[data-do]');if(b&&!b.disabled)command(b.dataset.do)});
root.addEventListener('input',e=>{if(e.target.id==='volume'){d.volume=+e.target.value/100;$('[data-do="mute"]').textContent=d.volume?'Sesi kapat':'Sesi aç';dirty=true;tone('pickup')}});
window.addEventListener('blur',()=>{if(mode==='play')menu()});
window.addEventListener('pagehide',save);
function tick(t){
 clock+=t;d.time+=t;poseTime-=t;
 if(blocking&&clock>=blocking.end)blocking=null;
 let climbing=stepPhysics(t);
 if(d.gear[7]&&mass()>capacity()-4-d.gear[7]&&stored()<storage()){
 let i=d.bag.findIndex(n=>n>0);if(i>=0){d.bag[i]--;d.store[i]++;add('transfer')}
 }
 mine(t);
 if(d.y>=0){
 let m=F(d.y)+1;
 if(m%10===0&&!d.lift.some(p=>p[1]===m-1)){
 d.lift.push([F(d.x),F(d.y)]);
 if(performance.now()>toastTime)note('Durak açıldı · '+m+' m. Aşağı basarak devam et.')
 }
 }
 if(F(clock)!==F(clock-t)){
 dirty=true;
 let cycle=12-3*stat('solar')-4*stat('helper');
 if(F(clock)%cycle===0)machines();
 if(F(clock)%4===0){tone(d.y>2?'drop':'wind');save()}
 }
 progress();scene(t,climbing);updateHud()
}
let last=performance.now();
function frame(now){
 let t=Math.min(.034,(now-last)/1000);last=now;
 if(mode==='play')tick(t);
 if(toastTime&&now>=toastTime){$('#toast').style.display='none';toastTime=0}
 requestAnimationFrame(frame)
}
try{slot=clamp(Number(localStorage.getItem('mine-last'))||1,1,3)}catch{}
title();requestAnimationFrame(frame)
})();
