// Küpbot Labirentte: 5-6. sınıf Bilişim blok kodlama oyunu. Bölümler: kupbot-veri.js
(function (w) {
  'use strict';
  var SINIR = 200; // bundan uzun süren program «sonsuz döngü» sayılır (oyun_bilisim.py ile aynı)
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var BAK = { o: 0, s: 1, l: 3 };

  // ---------------- motor (DOM yok; node ile de sınanır)
  // Program: 'F' | 'R' | 'L' | ['T', sayı, gövde] | ['U', gövde] | ['E', 'o'|'s'|'l', evet, hayır]
  function harita(h) {
    var m = { en: h.kare[0].length, boy: h.kare.length, kare: h.kare };
    h.kare.forEach(function (s, y) {
      for (var x = 0; x < s.length; x++) {
        if (s[x] === 'B') m.bas = { x: x, y: y, yon: h.yon };
        if (s[x] === 'C') m.cikis = { x: x, y: y };
      }
    });
    m.bos = function (x, y) { return y >= 0 && y < m.boy && x >= 0 && x < m.en && m.kare[y][x] !== '#'; };
    return m;
  }

  // kimlik(dizi, i): ekrandaki bloğun kimliği (yoksa boş). Dönen: { iz: [adımlar], sonuc }
  function calistir(prog, h, kimlik) {
    var m = harita(h), d = { x: m.bas.x, y: m.bas.y, yon: m.bas.yon }, iz = [], DUR = {};
    var sonuc = 'bitti';
    function adim(no, olay, ek) {
      if (iz.length >= SINIR) { sonuc = 'sonsuz'; throw DUR; }
      var a = { no: no, olay: olay, x: d.x, y: d.y, yon: d.yon };
      for (var k in ek) a[k] = ek[k];
      iz.push(a);
      return a;
    }
    function yurut(dizi) {
      for (var i = 0; i < dizi.length; i++) {
        var k = dizi[i], no = kimlik ? kimlik(dizi, i) : null;
        if (k === 'F') {
          var x = d.x + DX[d.yon], y = d.y + DY[d.yon];
          if (!m.bos(x, y)) { adim(no, 'carpti'); sonuc = 'carpti'; throw DUR; }
          d.x = x; d.y = y;
          adim(no, 'F');
          if (x === m.cikis.x && y === m.cikis.y) { sonuc = 'cikis'; throw DUR; }
        } else if (k === 'R' || k === 'L') {
          d.yon = (d.yon + (k === 'R' ? 1 : 3)) % 4;
          adim(no, k);
        } else if (k[0] === 'T') {
          for (var t = 0; t < k[1]; t++) { adim(no, 'T', { tur: t + 1, adet: k[1] }); yurut(k[2]); }
        } else if (k[0] === 'U') {
          for (var u = 1; ; u++) { adim(no, 'U', { tur: u }); yurut(k[1]); }
        } else {
          var yon = (d.yon + BAK[k[1]]) % 4, evet = m.bos(d.x + DX[yon], d.y + DY[yon]);
          adim(no, 'E', { kosul: k[1], evet: evet });
          yurut(evet ? k[2] : k[3]);
        }
      }
    }
    try { yurut(prog); } catch (x) { if (x !== DUR) throw x; }
    return { iz: iz, sonuc: sonuc };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { calistir: calistir }; return; }

  // ---------------- arayüz
  var KAYIT = 'bilisim-kupbot-v1';
  var VERI = w.KB_VERI, kok = document.getElementById('oyun');
  if (!VERI || !kok) return;
  w.KB_CALISTIR = calistir;

  var BOLUM = [];
  VERI.forEach(function (bs, i) { bs.bolum.forEach(function (b) { b.basamak = i; BOLUM.push(b); }); });

  var AD = { F: '⬆ İleri git', R: '↻ Sağa dön', L: '↺ Sola dön', T: '🔁 Tekrarla', U: '🚩 Çıkışa ulaşana kadar tekrarla', E: '❓ Eğer … değilse' };
  var KOSUL = { o: 'önün boşsa', s: 'sağın boşsa', l: 'solun boşsa' };

  function e(tag, sinif, yazi) {
    var n = document.createElement(tag);
    if (sinif) n.className = sinif;
    if (yazi) n.textContent = yazi;
    return n;
  }
  function dugme(sinif, yazi, tik) {
    var b = e('button', sinif, yazi);
    b.type = 'button';
    if (tik) b.addEventListener('click', tik);
    return b;
  }

  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(KAYIT) || '{}') || {}; } catch (x) { kayit = {}; }
  kayit.yildiz = kayit.yildiz || {};
  kayit.prog = kayit.prog || {};
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (x) {} }

  var no = 0, B = null;                    // bölüm sırası ve verisi
  var prog = [], imlec = null, sayacNo = 0; // program: blok nesneleri {no, tip, n, kosul, ic, degil}
  var hi = 0, gecti = [], kosu = null, zaman = null, aci = 0;

  // ---- iskelet
  kok.innerHTML = '';
  var secim = e('div', 'kb-secim'), baslik = e('h2', 'kb-baslik'), gorev = e('p', 'kb-gorev');
  var alan = e('div', 'kb-alan'), sol = e('div', 'kb-sol'), sag = e('div', 'kb-sag');
  var ornek = e('div', 'kb-ornek'), tahta = e('div', 'kb-tahta'), kontrol = e('div', 'kb-kontrol');
  var durum = e('div', 'kb-durum'), izKutu = e('details', 'kb-iz'), izListe = e('ol');
  var palet = e('div', 'kb-palet'), bellek = e('p', 'kb-bellek'), programKutu = e('div', 'kb-program');
  var bCalis = dugme('kb-btn kb-calis', '▶ Çalıştır', function () { calis(); });
  var bAdim = dugme('kb-btn', '⏭ Adım', function () { adimAt(); });
  var bBasa = dugme('kb-btn', '↩ Başa al', function () { durdur(); tahtaCiz(); programCiz(); bildir(); });
  var bSil = dugme('kb-btn', '🗑 Temizle', function () { prog = []; imlec = null; degisti(); });
  [bCalis, bAdim, bBasa, bSil].forEach(function (b) { kontrol.appendChild(b); });
  durum.setAttribute('role', 'status');
  izKutu.appendChild(e('summary', '', '📋 İzleme tablosu'));
  izKutu.appendChild(izListe);
  [ornek, tahta, kontrol, durum, izKutu].forEach(function (n) { sol.appendChild(n); });
  [palet, bellek, programKutu].forEach(function (n) { sag.appendChild(n); });
  alan.appendChild(sol); alan.appendChild(sag);
  [secim, baslik, gorev, alan].forEach(function (n) { kok.appendChild(n); });

  // ---- program modeli
  function liste() { return imlec ? imlec.dizi : prog; }
  function yer() { return imlec ? imlec.i : prog.length; }
  function say(d) { return d.reduce(function (t, k) { return t + 1 + say(k.ic || []) + say(k.degil || []); }, 0); }
  function yalin(d) {
    return d.map(function (k) {
      if (k.tip === 'T') return ['T', k.n, yalin(k.ic)];
      if (k.tip === 'U') return ['U', yalin(k.ic)];
      if (k.tip === 'E') return ['E', k.kosul, yalin(k.ic), yalin(k.degil)];
      return k.tip;
    });
  }
  function blokYap(k) {
    var o = { no: ++sayacNo };
    if (typeof k === 'string') { o.tip = k; return o; }
    o.tip = k[0];
    if (o.tip === 'T') { o.n = k[1]; o.ic = k[2].map(blokYap); }
    else if (o.tip === 'U') o.ic = k[1].map(blokYap);
    else { o.kosul = k[1]; o.ic = k[2].map(blokYap); o.degil = k[3].map(blokYap); }
    return o;
  }
  function derinlik(d, hedef, n) {
    if (d === hedef) return n;
    for (var i = 0; i < d.length; i++) {
      var alt = [d[i].ic, d[i].degil];
      for (var j = 0; j < 2; j++) if (alt[j]) { var s = derinlik(alt[j], hedef, n + 1); if (s >= 0) return s; }
    }
    return -1;
  }

  function ekle(tip) {
    if (say(prog) >= B.bellek) { bildir('uyari', 'Bellek dolu', ['Bu bölümde en çok ' + B.bellek + ' blok kullanılır. Tekrar eden komutları bir döngüye almayı dene.']); return; }
    var k = tip === 'T' ? ['T', 2, []] : tip === 'U' ? ['U', []] : tip === 'E' ? ['E', 'o', [], []] : tip;
    if (typeof k !== 'string' && derinlik(prog, liste(), 0) >= 3) { bildir('uyari', 'Çok iç içe oldu', ['Bu bloğu daha dışarıdaki bir «＋» çizgisine ekle.']); return; }
    var o = blokYap(k), d = liste(), i = yer();
    d.splice(i, 0, o);
    imlec = o.ic ? { dizi: o.ic, i: 0 } : { dizi: d, i: i + 1 };
    degisti();
  }

  function degisti() {
    durdur();
    hi = 0; gecti = [];
    kayit.prog[no] = yalin(prog); kaydet();
    ornekCiz(); tahtaCiz(); programCiz(); bildir();
  }

  function programCiz() {
    programKutu.innerHTML = '';
    programKutu.appendChild(e('div', 'kb-olay', '▶ «Çalıştır»a dokunulunca'));
    programKutu.appendChild(diziCiz(prog));
    bellek.textContent = 'Blok: ' + say(prog) + '/' + B.bellek + ' · ⭐⭐ için en çok ' + B.hedef;
    Array.prototype.forEach.call(palet.children, function (b) { b.classList.toggle('dolu', say(prog) >= B.bellek); });
  }
  function diziCiz(d) {
    var ol = e('div', 'kb-dizi');
    for (var i = 0; i <= d.length; i++) {
      ol.appendChild(yuva(d, i));
      if (i < d.length) ol.appendChild(blokCiz(d, i));
    }
    return ol;
  }
  function yuva(d, i) {
    var secili = d === liste() && i === yer();
    var b = dugme('kb-yuva' + (secili ? ' secili' : '') + (d.length ? '' : ' bos'), secili ? '▸ Yeni blok buraya' : '＋', function () {
      imlec = { dizi: d, i: i }; programCiz();
    });
    b.setAttribute('aria-label', 'Yeni bloğu buraya ekle');
    b.setAttribute('aria-pressed', secili ? 'true' : 'false');
    return b;
  }
  function blokCiz(d, i) {
    var k = d[i], kutu = e('div', 'kb-blok t-' + k.tip), ust = e('div', 'kb-bas');
    kutu.dataset.no = k.no;
    if (k.tip === 'T') {
      ust.appendChild(e('span', '', '🔁'));
      var s = dugme('kb-ayar', k.n + ' kez', function () { k.n = k.n >= 9 ? 2 : k.n + 1; degisti(); });
      s.setAttribute('aria-label', 'Tekrar sayısı ' + k.n + '. Artırmak için dokun.');
      ust.appendChild(s);
      ust.appendChild(e('span', '', 'tekrarla'));
    } else if (k.tip === 'E') {
      ust.appendChild(e('span', '', '❓ Eğer'));
      var c = dugme('kb-ayar', KOSUL[k.kosul] + ' ▾', function () {
        var s = B.kosul; k.kosul = s[(s.indexOf(k.kosul) + 1) % s.length]; degisti();
      });
      c.setAttribute('aria-label', 'Koşul: ' + KOSUL[k.kosul] + '. Değiştirmek için dokun.');
      if (B.kosul.length < 2) c.disabled = true;
      ust.appendChild(c);
    } else ust.appendChild(e('span', '', AD[k.tip]));
    var sil = dugme('kb-sil', '✕', function () { d.splice(i, 1); imlec = { dizi: d, i: i }; degisti(); });
    sil.setAttribute('aria-label', 'Bloğu sil');
    ust.appendChild(sil);
    kutu.appendChild(ust);
    if (k.ic) kutu.appendChild(diziCiz(k.ic));
    if (k.degil) { kutu.appendChild(e('div', 'kb-degil', 'değilse')); kutu.appendChild(diziCiz(k.degil)); }
    return kutu;
  }

  function paletCiz() {
    palet.innerHTML = '';
    B.blok.split('').forEach(function (t) {
      var ad = t === 'T' ? '🔁 … kez tekrarla' : AD[t];
      palet.appendChild(dugme('kb-ekle t-' + t, ad, function () { ekle(t); }));
    });
  }

  // ---- tahta
  var robot = null;
  function tahtaCiz() {
    var h = B.harita[hi], m = harita(h);
    tahta.innerHTML = '';
    tahta.style.setProperty('--en', m.en);
    tahta.style.setProperty('--boy', m.boy);
    tahta.setAttribute('role', 'img');
    tahta.setAttribute('aria-label', 'Labirent, ' + m.boy + ' satır ' + m.en + ' sütun. Küpbot ' + (m.bas.y + 1) + '. satır ' + (m.bas.x + 1) + '. sütunda, çıkış ' + (m.cikis.y + 1) + '. satır ' + (m.cikis.x + 1) + '. sütunda.');
    for (var y = 0; y < m.boy; y++) for (var x = 0; x < m.en; x++) {
      var c = e('div', 'kb-kare' + (m.bos(x, y) ? '' : ' duvar'));
      if (x === m.cikis.x && y === m.cikis.y) { c.classList.add('cikis'); c.textContent = '🚩'; }
      tahta.appendChild(c);
    }
    robot = e('div', 'kb-robot');
    // Basit geometrik robot: kare gövde, iki göz, baktığı yönü gösteren üçgen
    robot.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 68 20H32z" fill="#f59e0b"/>' +
      '<rect x="15" y="22" width="70" height="70" rx="16" fill="#0e7490" stroke="#083344" stroke-width="5"/>' +
      '<circle cx="36" cy="48" r="10" fill="#fff"/><circle cx="64" cy="48" r="10" fill="#fff"/>' +
      '<circle cx="36" cy="45" r="4" fill="#083344"/><circle cx="64" cy="45" r="4" fill="#083344"/>' +
      '<rect x="34" y="70" width="32" height="7" rx="3" fill="#a5f3fc"/></svg>';
    tahta.appendChild(robot);
    aci = m.bas.yon * 90;
    robotKoy(m.bas);
  }
  function robotKoy(a) {
    var fark = ((a.yon * 90 - aci) % 360 + 540) % 360 - 180; // kısa yoldan dön
    aci += fark;
    robot.style.left = 'calc(100% / var(--en) * ' + a.x + ')';
    robot.style.top = 'calc(100% / var(--boy) * ' + a.y + ')';
    robot.firstChild.style.transform = 'rotate(' + aci + 'deg)';
  }
  function ornekCiz() {
    ornek.innerHTML = '';
    ornek.hidden = B.harita.length < 2;
    B.harita.forEach(function (_, i) {
      var b = dugme('kb-orn' + (i === hi ? ' aktif' : '') + (gecti[i] ? ' gecti' : ''), (gecti[i] ? '✔ ' : '') + 'Örnek ' + (i + 1), function () {
        durdur(); hi = i; ornekCiz(); tahtaCiz(); programCiz(); bildir();
      });
      b.setAttribute('aria-pressed', i === hi ? 'true' : 'false');
      ornek.appendChild(b);
    });
  }

  function bildir(tur, bas, satirlar, dugmeler) {
    durum.innerHTML = '';
    durum.className = 'kb-durum' + (tur ? ' ' + tur : '');
    if (bas) durum.appendChild(e('strong', '', bas));
    (satirlar || []).forEach(function (s) { durum.appendChild(e('p', '', s)); });
    (dugmeler || []).forEach(function (d) { durum.appendChild(d); });
  }

  // ---- çalıştırma
  function durdur() {
    if (zaman) clearTimeout(zaman);
    zaman = null; kosu = null;
    bCalis.textContent = '▶ Çalıştır';
    izListe.innerHTML = '';
    isaretle(null);
  }
  function isaretle(blokNo, hata) {
    Array.prototype.forEach.call(programKutu.querySelectorAll('.kb-blok'), function (n) {
      var bu = blokNo !== null && +n.dataset.no === blokNo;
      n.classList.toggle('simdi', bu && !hata);
      n.classList.toggle('hatali', bu && !!hata);
    });
  }
  function hazirla() {
    if (!prog.length) { bildir('uyari', 'Program boş', ['Önce bir blok ekle.']); return false; }
    tahtaCiz(); izListe.innerHTML = '';
    var yol = new Map();
    (function gez(d) {
      var y = yalin(d);
      (function bagla(dz, d2) {
        yol.set(dz, d2);
        dz.forEach(function (k, i) {
          if (k[0] === 'T') bagla(k[2], d2[i].ic);
          else if (k[0] === 'U') bagla(k[1], d2[i].ic);
          else if (k[0] === 'E') { bagla(k[2], d2[i].ic); bagla(k[3], d2[i].degil); }
        });
      })(y, d);
      kosu = calistir(y, B.harita[hi], function (dz, i) { return yol.get(dz)[i].no; });
    })(prog);
    kosu.sira = 0;
    bildir();
    return true;
  }
  function anlat(a) {
    if (a.olay === 'F') return 'İleri gitti.';
    if (a.olay === 'R') return 'Sağa döndü.';
    if (a.olay === 'L') return 'Sola döndü.';
    if (a.olay === 'T') return 'Tekrar ' + a.tur + '/' + a.adet + ' başladı.';
    if (a.olay === 'U') return 'Çıkışa gelinmedi: ' + a.tur + '. tur.';
    if (a.olay === 'E') return 'Eğer ' + KOSUL[a.kosul] + ' → ' + (a.evet ? 'Evet' : 'Hayır');
    return 'İleri gidemedi: önünde duvar var.';
  }
  function ileri() {
    if (kosu.sira < kosu.iz.length) {
      var a = kosu.iz[kosu.sira++];
      robotKoy(a);
      isaretle(a.no, a.olay === 'carpti');
      var yazi = 'Adım ' + kosu.sira + ': ' + anlat(a);
      var li = e('li', '', anlat(a));
      izListe.insertBefore(li, izListe.firstChild);
      li.value = kosu.sira;
      bildir(a.olay === 'carpti' ? 'yanlis' : '', yazi);
      if (kosu.sira < kosu.iz.length) return true;
    }
    bitir();
    return false;
  }
  function calis() {
    if (zaman) { clearTimeout(zaman); zaman = null; bCalis.textContent = '▶ Devam'; return; }
    if (!kosu || kosu.bitti) { if (!hazirla()) return; }
    bCalis.textContent = '⏸ Duraklat';
    tahtaGor();
    (function tik() {
      zaman = null;
      if (ileri()) zaman = setTimeout(tik, kosu.iz.length > 40 ? 220 : 420);
    })();
  }
  function adimAt() {
    if (zaman) { clearTimeout(zaman); zaman = null; bCalis.textContent = '▶ Devam'; }
    if (!kosu || kosu.bitti) { if (!hazirla()) return; }
    tahtaGor();
    ileri();
  }
  // Telefonda «Çalıştır»a basıldığında labirent ekranda olsun
  function tahtaGor() {
    var r = tahta.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) tahta.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function bitir() {
    kosu.bitti = true;
    zaman = null;
    bCalis.textContent = '▶ Çalıştır';
    var n = kosu.iz.length;
    if (kosu.sonuc === 'carpti') { bildir('yanlis', 'Duvara çarptı (adım ' + n + ')', ['Kırmızı bloğa bak. «Adım» ile baştan izleyip yanlış yeri bul.']); return; }
    if (kosu.sonuc === 'sonsuz') { bildir('yanlis', 'Program bitmiyor', [SINIR + ' adım geçti, çıkışa ulaşılmadı. Döngünün içindeki komutlar robotu çıkışa yaklaştırıyor mu?']); return; }
    if (kosu.sonuc === 'bitti') { bildir('yanlis', 'Program bitti, çıkışa ulaşılmadı', ['Robotun durduğu yerden sonra hangi komutlar gerekli?']); return; }
    gecti[hi] = true;
    ornekCiz();
    var kalan = -1;
    B.harita.forEach(function (_, i) { if (!gecti[i] && kalan < 0) kalan = i; });
    if (kalan >= 0) {
      bildir('dogru', 'Örnek ' + (hi + 1) + ' tamam!', ['Aynı programı öteki örneklerde de sına.'], [
        dugme('btn btn-yesil', 'Örnek ' + (kalan + 1) + '’i dene ›', function () { hi = kalan; ornekCiz(); durdur(); calis(); })]);
      return;
    }
    var adet = say(prog), yildiz = adet <= B.hedef ? 2 : 1;
    kayit.yildiz[no] = Math.max(kayit.yildiz[no] || 0, yildiz);
    kaydet(); secimCiz();
    var satir = [yildiz === 2 ? adet + ' blokla çözdün. Harika!' : adet + ' blokla çözdün. ' + B.hedef + ' ya da daha az blokla da olur.'];
    var d = [];
    if (no + 1 < BOLUM.length) d.push(dugme('btn btn-yesil', 'Sonraki bölüm ›', function () { ac(no + 1); baslik.scrollIntoView({ block: 'start' }); }));
    else satir.push('Bütün bölümleri tamamladın.');
    bildir('dogru', (yildiz === 2 ? '⭐⭐' : '⭐') + ' Bölüm tamam!', satir, d);
  }

  // ---- bölüm seçimi
  function secimCiz() {
    secim.innerHTML = '';
    var i = 0;
    VERI.forEach(function (bs) {
      var g = e('div', 'kb-grup');
      g.setAttribute('role', 'group'); g.setAttribute('aria-label', bs.ad + ' basamağı');
      g.appendChild(e('b', '', bs.ad));
      bs.bolum.forEach(function (b) {
        var s = i++, y = kayit.yildiz[s] || 0;
        var t = dugme('kb-no' + (s === no ? ' aktif' : '') + (y ? ' cozuldu' : ''), '', function () { ac(s); });
        t.appendChild(e('span', '', String(s + 1)));
        t.appendChild(e('small', '', y === 2 ? '★★' : y ? '★' : '·'));
        t.setAttribute('aria-label', 'Bölüm ' + (s + 1) + ': ' + b.ad + (y ? ', çözüldü' : ''));
        if (s === no) t.setAttribute('aria-current', 'true');
        g.appendChild(t);
      });
      secim.appendChild(g);
    });
  }

  function ac(i) {
    durdur();
    no = i; B = BOLUM[i];
    kayit.son = i; kaydet();
    prog = (kayit.prog[i] || []).map(blokYap);
    imlec = null; hi = 0; gecti = [];
    secimCiz();
    baslik.textContent = 'Bölüm ' + (i + 1) + ' · ' + B.ad;
    gorev.textContent = B.gorev + ' ' + VERI[B.basamak].not;
    paletCiz(); ornekCiz(); tahtaCiz(); programCiz(); bildir();
  }

  ac(Math.min(Math.max(kayit.son | 0, 0), BOLUM.length - 1));
})(typeof window !== 'undefined' ? window : null);
