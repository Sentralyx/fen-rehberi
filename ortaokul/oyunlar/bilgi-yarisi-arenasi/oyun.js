/* Bilgi Yarışı Arenası – oyun mantığı.
   Akış: kurulum → geri sayım → (soru → cevabı göster → doğru bilen takımları işaretle → yarış) × N → podyum.
   Tek dersli: ders ?ders=fen ile gelir; gelmezse kurulumda seçilir. Sorular ayarlar.js + sorular/ klasöründen. */
(function () {
  'use strict';

  const AYAR = window.BILGI_ADASI;
  const SINIF = AYAR.siniflar[Number(new URLSearchParams(location.search).get('sinif'))] ?
    Number(new URLSearchParams(location.search).get('sinif')) : AYAR.varsayilanSinif;
  const DERSLER = AYAR.siniflar[SINIF].dersler;
  const YOL = AYAR.siniflar[SINIF].yol;
  const DERS_PARAM = new URLSearchParams(location.search).get('ders');
  const SABIT_DERS = DERSLER.some((d) => d.kod === DERS_PARAM);
  let dersNo = Math.max(0, DERSLER.findIndex((d) => d.kod === DERS_PARAM));

  const RENK = [
    { ad: 'kirmizi', css: '#ef4444', arac: 'img/araba-kirmizi.webp' },
    { ad: 'mavi', css: '#3b82f6', arac: 'img/araba-mavi.webp' },
    { ad: 'yesil', css: '#22c55e', arac: 'img/araba-yesil.webp' },
    { ad: 'sari', css: '#eab308', arac: 'img/araba-sari.webp' }
  ];
  const SIK_RENK = ['#7c3aed', '#16a34a', '#ea580c', '#2563eb'];
  const HARF = ['A', 'B', 'C', 'D'];
  const SURELER = [{ s: 0, ad: 'Süresiz' }, { s: 20, ad: '20 sn' }, { s: 30, ad: '30 sn' }, { s: 45, ad: '45 sn' }, { s: 60, ad: '60 sn' }];
  const SORU_SAYISI = 10;

  const $ = (id) => document.getElementById(id);
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const karistir = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const d = { n: 2, adlar: [], sure: 30, sesli: true, sorular: [], no: 0, puan: [], isaret: [], faz: 'kurulum', kalan: 0, durdu: false, zamanlayici: null, secilen: -1 };

  /* ---------- Sahneyi ekrana sığdır ---------- */
  function sigdir() {
    const o = Math.min(innerWidth / 1600, innerHeight / 900);
    $('sahne').style.transform = 'translate(-50%,-50%) scale(' + o + ')';
  }
  addEventListener('resize', sigdir); sigdir();

  /* ---------- Ses (kodla üretilir) ---------- */
  let ac = null;
  function nota(f, bas, sure, tur, ses, f2) {
    if (!d.sesli) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + bas;
      o.type = tur || 'sine'; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses || 0.15, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + sure + 0.05);
    } catch (e) { /* ses çalınamazsa oyun sürer */ }
  }
  const sesBip = (y) => nota(y ? 880 : 520, 0, y ? 0.5 : 0.18, 'square', 0.1);
  const sesDogru = () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.22, 'triangle', 0.16));
  const sesYanlis = () => { nota(196, 0, 0.3, 'sawtooth', 0.1); nota(147, 0.18, 0.4, 'sawtooth', 0.1); };
  const sesMotor = () => { nota(70, 0, 2.3, 'sawtooth', 0.07, 420); nota(140, 0, 2.3, 'square', 0.03, 640); };
  const sesKazan = () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.14, 0.3, 'triangle', 0.18));
  const sesTik = () => nota(1200, 0, 0.05, 'square', 0.04);

  /* ---------- Kurulum ---------- */
  function kurulumCiz() {
    const dn = DERSLER[dersNo].ad;
    $('kEtiket').textContent = SINIF + '. Sınıf ' + dn + ' · Takım Yarışması';
    document.title = 'Bilgi Yarışı Arenası – ' + SINIF + '. Sınıf ' + dn + ' | Ders Rehberi';
    $('dersBolum').classList.toggle('gizli', SABIT_DERS);
    if (!SABIT_DERS) {
      const ds = $('dersSecim'); ds.innerHTML = '';
      DERSLER.forEach((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'sec' + (i === dersNo ? ' secili' : ''); b.textContent = x.ad;
        b.onclick = () => { dersNo = i; kurulumCiz(); }; ds.appendChild(b);
      });
    }
    const ts = $('takimSayisi'); ts.innerHTML = '';
    for (let n = 2; n <= 4; n++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sec' + (n === d.n ? ' secili' : ''); b.textContent = n;
      b.onclick = () => { d.n = n; kurulumCiz(); }; ts.appendChild(b);
    }
    const ss = $('sureSecim'); ss.innerHTML = '';
    SURELER.forEach((x) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sec' + (x.s === d.sure ? ' secili' : ''); b.textContent = x.ad;
      b.onclick = () => { d.sure = x.s; kurulumCiz(); }; ss.appendChild(b);
    });
    const eski = Array.from(document.querySelectorAll('#takimAdlari input')).map((i) => i.value);
    const ad = $('takimAdlari'); ad.innerHTML = '';
    for (let i = 0; i < d.n; i++) {
      const l = document.createElement('label'); l.className = 'ad-giris'; l.style.setProperty('--c', RENK[i].css);
      l.innerHTML = '<img src="' + RENK[i].arac + '" alt=""><input type="text" maxlength="16" aria-label="Takım ' + (i + 1) + ' adı">';
      l.querySelector('input').value = eski[i] || ['Kırmızı Takım', 'Mavi Takım', 'Yeşil Takım', 'Sarı Takım'][i]; ad.appendChild(l);
    }
  }

  function dersYukle(x) {
    return new Promise((coz) => {
      window.SORULAR = window.SORULAR || {};
      if (window.SORULAR[x.kod]) return coz(true);
      const s = document.createElement('script'); s.src = YOL + x.kod + '.js';
      s.onload = () => coz(!!window.SORULAR[x.kod]); s.onerror = () => coz(false); document.head.appendChild(s);
    });
  }

  // 10 soru: kolaydan zora (yaklaşık %40 kolay, %30 orta, %30 zor); havuz küçükse eldekiyle tamamlanır.
  function soruListesi(kod) {
    const k = window.SORULAR[kod];
    const h = { kolay: karistir((k.kolay || []).slice()), orta: karistir((k.orta || []).slice()), zor: karistir((k.zor || []).slice()) };
    const toplam = h.kolay.length + h.orta.length + h.zor.length;
    const n = Math.min(SORU_SAYISI, toplam);
    const hedef = { kolay: Math.ceil(n * 0.4), orta: Math.ceil(n * 0.3) };
    hedef.zor = n - hedef.kolay - hedef.orta;
    const liste = [];
    ['kolay', 'orta', 'zor'].forEach((s) => { h[s].splice(0, hedef[s]).forEach((q) => liste.push({ s, q })); });
    const kalan = [].concat(h.kolay, h.orta, h.zor); // eksik kalan yerleri tamamla
    while (liste.length < n && kalan.length) liste.push({ s: 'orta', q: kalan.shift() });
    const sira = { kolay: 0, orta: 1, zor: 2 };
    return liste.sort((a, b) => sira[a.s] - sira[b.s]);
  }

  /* ---------- Başlatma ---------- */
  async function basla() {
    $('basla').disabled = true; $('yukHata').classList.add('gizli');
    const ok = await dersYukle(DERSLER[dersNo]);
    $('basla').disabled = false;
    if (!ok) { $('yukHata').textContent = 'Soru dosyası yüklenemedi: ' + DERSLER[dersNo].kod + '.js'; $('yukHata').classList.remove('gizli'); return; }
    d.adlar = Array.from(document.querySelectorAll('#takimAdlari input')).map((i, k) => i.value.trim() || RENK[k].ad);
    d.sorular = soruListesi(DERSLER[dersNo].kod); d.no = 0; d.puan = d.adlar.map(() => 0); d.isaret = d.adlar.map(() => false);
    $('kurulum').classList.add('gizli'); $('sonuc').classList.add('gizli'); $('oyun').classList.remove('gizli'); $('oyun').classList.remove('yaris');
    $('yarisKat').classList.add('gizli'); $('duraklatKat').classList.add('gizli');
    $('dersAd').textContent = DERSLER[dersNo].ikon + ' ' + DERSLER[dersNo].ad + ' · ' + SINIF + '. Sınıf';
    tabloCiz(); hudKur();
    await geriSayim();
    soruGoster();
  }

  async function geriSayim() {
    d.faz = 'sayim'; $('isiklar').classList.remove('gizli');
    for (const y of ['Hazır…', '3', '2', '1']) { $('isikYazi').textContent = y; sesBip(false); await bekle(750); }
    $('isikYazi').textContent = 'BAŞLA!'; sesBip(true); await bekle(650);
    $('isiklar').classList.add('gizli');
  }

  /* ---------- Puan tablosu ve alt şerit ---------- */
  const SATIR_Y = [35.5, 51, 66, 81.2]; // tablo görselindeki satır ortaları (%)
  function tabloCiz() {
    const kap = $('tSatirlar'); kap.innerHTML = '';
    const en = Math.max.apply(null, d.puan);
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('div'); s.className = 't-satir' + (i >= d.n ? ' kapali' : ''); s.style.top = SATIR_Y[i] + '%';
      if (i < d.n) {
        if (en > 0 && d.puan[i] === en) s.classList.add('zirve');
        s.innerHTML = '<span class="ad"></span><span class="pu">' + (d.puan[i] * 100) + ' p</span>'; s.querySelector('.ad').textContent = d.adlar[i];
      }
      kap.appendChild(s);
    }
  }
  const araSay = () => d.sorular.length;
  const hudX = (i) => 80 + (d.puan[i] / Math.max(1, araSay())) * 1260;
  function hudKur() {
    const k = $('hudAraclar'); k.innerHTML = '';
    for (let i = 0; i < d.n; i++) {
      const im = document.createElement('img'); im.className = 'hud-arac'; im.src = RENK[i].arac; im.alt = '';
      im.style.top = (6 + i * 24) + 'px'; im.style.left = hudX(i) + 'px'; k.appendChild(im);
    }
  }
  function hudGuncelle() { Array.from($('hudAraclar').children).forEach((im, i) => { im.style.left = hudX(i) + 'px'; }); }

  /* ---------- Soru ---------- */
  function soruGoster() {
    const kayit = d.sorular[d.no];
    d.faz = 'soru'; d.secilen = -1; d.durdu = false;
    $('oyun').classList.remove('yaris');
    $('soruNo').textContent = 'Soru ' + (d.no + 1) + ' / ' + d.sorular.length;
    const m = $('soruMetin'); m.textContent = kayit.q[0]; m.classList.toggle('uzun', kayit.q[0].length > 95);
    $('gosterBtn').classList.remove('gizli'); $('isaretKutu').classList.add('gizli'); $('rozet').classList.add('gizli');
    d.secenek = karistir(kayit.q[1].map((t, i) => ({ t, dogru: i === kayit.q[2] })));
    const kap = $('siklar'); kap.innerHTML = '';
    d.secenek.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sik';
      b.innerHTML = '<span class="harf" style="background:' + SIK_RENK[i] + '">' + HARF[i] + '</span><span class="t"></span>';
      b.querySelector('.t').textContent = o.t;
      b.onclick = () => { if (d.faz !== 'soru') return; d.secilen = d.secilen === i ? -1 : i; sesTik(); boya(); };
      kap.appendChild(b);
    });
    /* Uzun şık yazısı butona sığana kadar küçülür (okunurluk) */
    kap.querySelectorAll('.sik').forEach(b => {
      const t = b.querySelector('.t'); let f = 27;
      const sigar = () => { const cs = getComputedStyle(b); const yuk = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); return t.offsetHeight <= Math.min(yuk, 66); };
      while (f > 15 && !sigar()) { f--; t.style.fontSize = f + 'px'; }
    });
    sureBaslat();
  }
  function boya() { Array.from($('siklar').children).forEach((b, i) => b.classList.toggle('secili', i === d.secilen)); }

  function sureBaslat() {
    clearInterval(d.zamanlayici);
    const sat = $('sureSatir'); sat.classList.toggle('yok', d.sure === 0);
    if (d.sure === 0) return;
    d.kalan = d.sure; sureCiz();
    d.zamanlayici = setInterval(() => {
      if (d.durdu || d.faz !== 'soru') return;
      d.kalan -= 0.1; sureCiz();
      if (Math.ceil(d.kalan) !== Math.ceil(d.kalan + 0.1) && d.kalan > 0 && d.kalan <= 5) sesBip(false);
      if (d.kalan <= 0) cevapGoster();
    }, 100);
  }
  function sureCiz() {
    const o = Math.max(0, d.kalan / d.sure);
    $('sureDolu').style.transform = 'scaleX(' + o + ')'; $('sureDolu').classList.toggle('az', d.kalan <= 5);
    $('sureSayi').textContent = Math.max(0, Math.ceil(d.kalan));
  }

  function cevapGoster() {
    if (d.faz !== 'soru') return;
    d.faz = 'isaret'; clearInterval(d.zamanlayici);
    const kap = $('siklar');
    Array.from(kap.children).forEach((b, i) => {
      b.disabled = true; b.classList.remove('secili');
      if (d.secenek[i].dogru) b.classList.add('dogru');
      else if (i === d.secilen) b.classList.add('yanlis');
      else b.classList.add('soluk');
    });
    sesDogru();
    $('rozetImg').src = 'img/dogru-cevap-gostergesi.webp'; $('rozet').classList.remove('gizli');
    $('gosterBtn').classList.add('gizli'); $('isaretKutu').classList.remove('gizli');
    d.isaret = d.adlar.map(() => false);
    const is = $('isaretler'); is.innerHTML = '';
    d.adlar.forEach((a, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'isaret'; b.style.borderColor = '';
      b.innerHTML = '<img src="' + RENK[i].arac + '" alt=""><span></span>'; b.querySelector('span').textContent = a;
      b.onclick = () => { d.isaret[i] = !d.isaret[i]; b.classList.toggle('acik', d.isaret[i]); sesTik(); };
      is.appendChild(b);
    });
  }

  /* ---------- Yarış ---------- */
  // Perspektif: t=0 başlangıç (alt, büyük), t=1 bitiş kemeri (yukarı, küçük)
  function aracKonum(i, t) {
    const sapma = (i - (d.n - 1) / 2) * 290;
    const x = 800 + sapma * (1 - t * 0.82);
    const y = 850 - t * 290;
    const o = 1 - t * 0.7;
    return { x, y, o };
  }
  function aracKur() {
    const k = $('araclar'); k.innerHTML = '';
    for (let i = 0; i < d.n; i++) {
      const a = document.createElement('div'); a.className = 'arac';
      a.innerHTML = '<img class="duman" src="img/duman-efekti.webp" alt=""><img class="alev" src="img/alev-efekti-boost.webp" alt=""><img class="gov" src="' + RENK[i].arac + '" alt="">';
      k.appendChild(a); aracYerlestir(a, i, d.puan[i] / Math.max(1, araSay()));
    }
  }
  function aracYerlestir(a, i, t) {
    const p = aracKonum(i, t);
    a.style.left = (p.x - 160) + 'px'; a.style.top = (p.y - 160) + 'px'; // 320 genişlik; alt-orta çapa
    a.style.transform = 'scale(' + p.o + ')'; a.style.zIndex = Math.round(p.y);
  }

  async function yarisYap() {
    if (d.faz !== 'isaret') return;
    d.faz = 'yaris';
    const onceki = d.puan.slice();
    d.isaret.forEach((v, i) => { if (v) d.puan[i]++; });
    $('oyun').classList.add('yaris'); $('yarisKat').classList.remove('gizli');
    aracKur(); await bekle(650);
    const kat = $('yarisKat'); kat.classList.remove('kos'); void kat.offsetWidth;
    const kapK = $('araclar').children;
    let ilerleyen = 0;
    d.puan.forEach((p, i) => {
      if (p !== onceki[i]) {
        ilerleyen++; kapK[i].classList.add('hizli');
        aracYerlestir(kapK[i], i, p / Math.max(1, araSay()));
      }
    });
    if (ilerleyen) { kat.classList.add('kos'); sesMotor(); } else sesYanlis();
    tabloCiz();
    await bekle(ilerleyen ? 2900 : 1300);
    Array.from(kapK).forEach((a) => a.classList.remove('hizli'));
    await bekle(400);
    hudGuncelle(); $('yarisKat').classList.add('gizli'); $('oyun').classList.remove('yaris');
    await bekle(300);
    d.no++;
    if (d.no >= d.sorular.length) bitir(); else soruGoster();
  }

  /* ---------- Sonuç ---------- */
  function bitir() {
    d.faz = 'sonuc'; clearInterval(d.zamanlayici);
    const sirali = d.adlar.map((a, i) => ({ i, a, p: d.puan[i] })).sort((x, y) => y.p - x.p || x.i - y.i);
    const enYuksek = sirali[0].p;
    const kazananlar = sirali.filter((x) => x.p === enYuksek);
    $('kazananAd').textContent = kazananlar.length > 1 ? kazananlar.map((x) => x.a).join(' & ') : sirali[0].a;
    $('kazananAd').style.fontSize = $('kazananAd').textContent.length > 24 ? '42px' : '';
    document.querySelector('.kazanan-etiket').textContent = kazananlar.length > 1 ? 'Ortak Şampiyonlar' : 'Şampiyon';
    const ol = $('siralama'); ol.innerHTML = '';
    let sira = 0, onceki = null;
    sirali.forEach((x, k) => {
      if (x.p !== onceki) { sira = k + 1; onceki = x.p; }
      const li = document.createElement('li'); li.style.setProperty('--c', RENK[x.i].css);
      li.innerHTML = '<span class="sn">' + sira + '</span><span class="ad"></span><span class="pu">' + (x.p * 100) + ' p</span>';
      li.querySelector('.ad').textContent = x.a; ol.appendChild(li);
    });
    // podyum: en çok 3 takım arabayla
    const yer = [{ x: 50, y: 40 }, { x: 24, y: 50 }, { x: 76, y: 56 }]; // altın, gümüş, bronz üst yüzeyi (%)
    const pk = $('podAraclar'); pk.innerHTML = '';
    sirali.slice(0, 3).forEach((x, k) => {
      const im = document.createElement('img'); im.className = 'pod-arac'; im.src = RENK[x.i].arac; im.alt = '';
      im.style.left = yer[k].x + '%'; im.style.top = yer[k].y + '%'; pk.appendChild(im);
    });
    $('oyun').classList.add('gizli'); $('sonuc').classList.remove('gizli'); sesKazan();
  }

  /* ---------- Düğmeler ---------- */
  $('basla').onclick = basla;
  $('gosterBtn').onclick = cevapGoster;
  $('yarisBtn').onclick = yarisYap;
  $('tekrar').onclick = basla;
  $('ayarlaraDon').onclick = () => { $('sonuc').classList.add('gizli'); $('kurulum').classList.remove('gizli'); };
  $('yeniden').onclick = () => {
    if (!confirm('Yarış sıfırlanıp ayarlara dönülsün mü?')) return;
    clearInterval(d.zamanlayici); d.faz = 'kurulum'; $('oyun').classList.add('gizli'); $('kurulum').classList.remove('gizli');
  };
  $('duraklat').onclick = () => {
    if (d.faz !== 'soru' && d.faz !== 'isaret') return;
    d.durdu = !d.durdu; $('duraklatKat').classList.toggle('gizli', !d.durdu);
    $('duraklat').querySelector('img').src = d.durdu ? 'img/kontrol-baslat.webp' : 'img/kontrol-duraklat.webp';
  };
  $('duraklatKat').onclick = () => $('duraklat').click();
  $('sesDugme').onclick = () => { d.sesli = !d.sesli; $('sesDugme').style.opacity = d.sesli ? 1 : 0.45; };

  kurulumCiz();
})();
