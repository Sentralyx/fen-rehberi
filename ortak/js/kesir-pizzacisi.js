// Kesir Pizzacısı: 5 ve 6. sınıf kesir konuları (matematik oyunu)
(function (w) {
  'use strict';

  var KESIMLER = [2, 3, 4, 5, 6, 8, 10, 12];
  var MALZEMELER = {
    mantar: { ad: 'mantar', sifat: 'mantarlı' },
    sucuk: { ad: 'sucuk', sifat: 'sucuklu' },
    zeytin: { ad: 'zeytin', sifat: 'zeytinli' },
    misir: { ad: 'mısır', sifat: 'mısırlı' }
  };
  var SIPARIS_SAYISI = 4;

  /* ---------- Kesir hesabı (yalnız tam sayılarla) ---------- */
  function ebob(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function sade(p, q) { var e = ebob(p, q) || 1; return [p / e, q / e]; }
  function topla(a, b) { return sade(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function olurMu(p, q, n) { return (p * n) % q === 0; }

  /* ---------- Sipariş havuzları ----------
     parca: { m: malzeme, p: pay, q: payda, yaz: ekranda nasıl yazılacağı }
     kesim: sayı = kesim sabit; yok = öğrenci seçer.  istenenKesim: müşteri bu kesimi şart koşuyor. */
  function k(p, q, m, yaz) { return { m: m || 'mantar', p: p, q: q, yaz: yaz || { t: 'kesir', p: p, q: q } }; }

  function basit() {
    var m = ['mantar', 'sucuk', 'zeytin', 'misir'];
    return [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8], [7, 8], [3, 10]].map(function (f, i) {
      return { kesim: f[1], parcalar: [k(f[0], f[1], m[i % 4])] };
    });
  }
  function denk() {
    // [pay, payda, istenen kesim]
    return [[1, 2, 8], [1, 2, 6], [1, 3, 6], [2, 3, 12], [1, 4, 8], [3, 4, 12], [2, 5, 10], [3, 5, 10], [4, 8, 2], [6, 8, 4], [4, 6, 3], [9, 12, 4]].map(function (f, i) {
      return { istenenKesim: f[2], parcalar: [k(f[0], f[1], ['mantar', 'sucuk'][i % 2])] };
    });
  }
  function karsilastir() {
    return [
      [[2, 3], [2, 5], 'Paylar eşit: paydası küçük olanın dilimleri daha büyüktür.'],
      [[3, 5], [3, 10], 'Paylar eşit: paydası küçük olanın dilimleri daha büyüktür.'],
      [[3, 8], [5, 8], 'Paydalar eşit: payı büyük olan daha büyüktür.'],
      [[7, 10], [3, 10], 'Paydalar eşit: payı büyük olan daha büyüktür.'],
      [[5, 8], [3, 6], '3/6 tam yarımdır; 5/8 yarımdan büyüktür.'],
      [[5, 12], [3, 4], '5/12 yarımdan küçük, 3/4 yarımdan büyüktür.'],
      [[7, 8], [2, 3], 'Bütüne kalan parçaya bak: 1/8, 1/3’ten küçüktür; 7/8 bütüne daha yakındır.'],
      [[1, 6], [1, 2], 'Birim kesirlerde paydası küçük olan daha büyüktür.']
    ].map(function (c) {
      var a = c[0], b = c[1], buyuk = a[0] * b[1] > b[0] * a[1] ? a : b;
      return { karsilastir: [a, b], neden: c[2], parcalar: [k(buyuk[0], buyuk[1], 'sucuk')] };
    });
  }
  function yuzde() {
    var l = [[50, 'y'], [25, 'y'], [75, 'y'], [20, 'y'], [40, 'y'], [80, 'y'], [50, 'o'], [25, 'o'], [75, 'o'], [60, 'o'], [30, 'o'], [10, 'y']];
    return l.map(function (x, i) {
      var f = sade(x[0], 100);
      return { parcalar: [k(f[0], f[1], ['misir', 'zeytin'][i % 2], { t: x[1] === 'y' ? 'yuzde' : 'ondalik', v: x[0] })] };
    });
  }
  function bilesik() {
    // [tam, pay, payda, tam sayılı mı yazılsın]
    return [[0, 5, 4, false], [1, 3, 4, true], [0, 3, 2, false], [2, 1, 2, true], [0, 7, 3, false], [1, 2, 3, true], [0, 9, 4, false], [1, 1, 6, true], [0, 8, 5, false], [1, 3, 8, true]].map(function (f, i) {
      var pay = f[0] * f[2] + f[1];
      var yaz = f[3] ? { t: 'tam', tam: f[0], p: f[1], q: f[2] } : { t: 'kesir', p: pay, q: f[2] };
      return { kesim: f[2], cokPizza: true, parcalar: [k(pay, f[2], ['sucuk', 'mantar'][i % 2], yaz)] };
    });
  }
  function ikiMalzeme() {
    return [[[1, 3], [1, 4]], [[1, 2], [1, 3]], [[1, 4], [3, 8]], [[2, 5], [3, 10]], [[1, 6], [1, 2]], [[2, 3], [1, 4]], [[1, 2], [1, 5]], [[5, 12], [1, 3]], [[1, 8], [1, 2]]].map(function (c, i) {
      var m = [['mantar', 'zeytin'], ['sucuk', 'misir'], ['zeytin', 'sucuk']][i % 3];
      return { parcalar: [k(c[0][0], c[0][1], m[0]), k(c[1][0], c[1][1], m[1])] };
    });
  }
  function carpBol() {
    var l = [];
    // a/b'nin c/d'si
    [[1, 2, 1, 3], [1, 2, 1, 4], [3, 4, 2, 3], [2, 3, 1, 2], [4, 5, 1, 2], [3, 5, 2, 3], [1, 3, 1, 2]].forEach(function (c) {
      var f = sade(c[2] * c[0], c[3] * c[1]);
      l.push({ carp: c, parcalar: [k(f[0], f[1], 'sucuk')] });
    });
    // a/b pizza n kişiye
    [[1, 2, 3], [3, 4, 3], [2, 3, 4], [1, 3, 2], [4, 5, 2]].forEach(function (c) {
      var f = sade(c[0], c[1] * c[2]);
      l.push({ bol: c, parcalar: [k(f[0], f[1], 'mantar')] });
    });
    return l;
  }

  var SEVIYELER = [
    { ad: 'Dilimleri say', sinif: 5, gorev: 'Pizza kesilmiş geliyor. İstenen kesir kadar dilime malzeme koy.', havuz: basit },
    { ad: 'Denk kesir ustası', sinif: 5, gorev: 'Pizzayı müşterinin istediği sayıda dilime kes; kesrin değeri aynı kalsın.', havuz: denk },
    { ad: 'Hangisi daha büyük?', sinif: 5, gorev: 'İki siparişi karşılaştır ve büyük olanın pizzasını hazırla.', havuz: karsilastir },
    { ad: 'Yüzde ve ondalık siparişler', sinif: 5, gorev: 'Sipariş yüzde ya da ondalık gösterimle geliyor. Uygun kesimi sen seç.', havuz: yuzde },
    { ad: 'Bir pizza yetmez', sinif: 5, gorev: 'Bileşik ve tam sayılı kesir siparişleri: gerektiği kadar pizza ekle.', havuz: bilesik },
    { ad: 'İki malzemeli pizza', sinif: 6, gorev: 'İki malzeme ayrı dilimlere konacak. İkisine de uyan kesimi bul (ortak payda).', havuz: ikiMalzeme },
    { ad: 'Kesrin kesri ve paylaşma', sinif: 6, gorev: 'Önce hesapla, sonra cevabın kadar pizzayı hazırla (çarpma ve bölme).', havuz: carpBol }
  ];

  /* Siparişi denetler. kesim: dilim sayısı; pizzalar: [[malzeme|null, ...], ...] */
  function denetle(s, kesim, pizzalar) {
    var say = {};
    pizzalar.forEach(function (pz) { pz.forEach(function (m) { if (m) say[m] = (say[m] || 0) + 1; }); });
    if (s.istenenKesim && kesim !== s.istenenKesim) return { dogru: false, neden: 'kesimSarti' };
    for (var i = 0; i < s.parcalar.length; i++) {
      var pc = s.parcalar[i];
      if (!olurMu(pc.p, pc.q, kesim)) return { dogru: false, neden: 'kesimUymaz', parca: pc };
    }
    var istenen = {};
    s.parcalar.forEach(function (pc) { istenen[pc.m] = pc.p * kesim / pc.q; });
    for (var m in say) if (!istenen[m]) return { dogru: false, neden: 'fazlaMalzeme', malzeme: m };
    for (var j = 0; j < s.parcalar.length; j++) {
      var p = s.parcalar[j], var_ = say[p.m] || 0;
      if (var_ !== istenen[p.m]) return { dogru: false, neden: 'sayi', parca: p, var_: var_, gerekli: istenen[p.m] };
    }
    return { dogru: true };
  }

  // Doğru hazırlanmış bir çözüm ("Göster" düğmesi ve denetim için)
  function cozum(s) {
    var n = s.istenenKesim || s.kesim;
    if (!n) n = KESIMLER.filter(function (x) { return s.parcalar.every(function (pc) { return olurMu(pc.p, pc.q, x); }); })[0];
    var dizi = [];
    s.parcalar.forEach(function (pc) { for (var i = 0; i < pc.p * n / pc.q; i++) dizi.push(pc.m); });
    var adet = Math.max(1, Math.ceil(dizi.length / n)), pizzalar = [];
    for (var a = 0; a < adet; a++) {
      var pz = [];
      for (var d = 0; d < n; d++) pz.push(dizi[a * n + d] || null);
      pizzalar.push(pz);
    }
    return { kesim: n, pizzalar: pizzalar };
  }

  /* ---------- Yazım ---------- */
  function kesirHTML(p, q) { return '<span class="kp-kesir" role="math" aria-label="' + p + ' bölü ' + q + '"><span>' + p + '</span><span>' + q + '</span></span>'; }
  function miktarHTML(y) {
    if (y.t === 'yuzde') return '<b>%' + y.v + '</b>';
    if (y.t === 'ondalik') return '<b>' + ondalikYaz(y.v, 100) + '</b>';
    if (y.t === 'tam') return '<b class="kp-tam">' + y.tam + '</b>' + kesirHTML(y.p, y.q);
    return kesirHTML(y.p, y.q);
  }
  // p/q sonlu ondalıksa "0,75" gibi yazar; değilse null
  function ondalikYaz(p, q) {
    var f = sade(p, q), d = f[1];
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    if (d !== 1) return null;
    return String(Number((f[0] / f[1]).toFixed(6))).replace('.', ',');
  }
  function malzemeAdi(m) { return MALZEMELER[m].sifat; }

  // Doğru cevaptan sonra gösterilen açıklama; n = öğrencinin kesimi
  function aciklama(s, n) {
    var satir = [];
    if (s.carp) {
      var c = s.carp;
      satir.push(kesirHTML(c[0], c[1]) + ' pizzanın ' + kesirHTML(c[2], c[3]) + ' kadarı: ' +
        kesirHTML(c[2], c[3]) + ' × ' + kesirHTML(c[0], c[1]) + ' = ' + kesirHTML(c[2] * c[0], c[3] * c[1]) + ' (paylar çarpılır, paydalar çarpılır).');
    }
    if (s.bol) {
      var b = s.bol;
      satir.push(kesirHTML(b[0], b[1]) + ' ÷ ' + b[2] + ' = ' + kesirHTML(b[0], b[1] * b[2]) + ' (her parça ' + b[2] + ' eş parçaya ayrılır).');
    }
    if (s.karsilastir) satir.push(s.neden.replace(/(\d+)\/(\d+)/g, function (_, p, q) { return kesirHTML(p, q); }));
    s.parcalar.forEach(function (pc) {
      var x = pc.p * n / pc.q, y = pc.yaz, bas;
      if (y.t === 'yuzde') bas = '%' + y.v + ' = ' + kesirHTML(y.v, 100);
      else if (y.t === 'ondalik') bas = ondalikYaz(y.v, 100) + ' = ' + kesirHTML(y.v, 100);
      else if (y.t === 'tam') bas = '<b class="kp-tam">' + y.tam + '</b>' + kesirHTML(y.p, y.q) + ' = ' + kesirHTML(pc.p, pc.q);
      else bas = kesirHTML(pc.p, pc.q);
      var ayni = (y.t === 'kesir' || y.t === 'tam') && n === pc.q;
      satir.push(bas + (ayni ? '' : ' = ' + kesirHTML(x, n)) + ': ' + x + ' dilim ' + malzemeAdi(pc.m) + '.');
    });
    if (s.parcalar.length === 2) {
      var a = s.parcalar[0], d = s.parcalar[1], t = a.p * n / a.q + d.p * n / d.q;
      satir.push('Toplam: ' + kesirHTML(a.p * n / a.q, n) + ' + ' + kesirHTML(d.p * n / d.q, n) + ' = ' + kesirHTML(t, n) +
        '; sade kalan ' + kesirHTML(n - t, n) + '.');
    }
    return satir.join('<br>');
  }

  // Yanlış cevapta ne söyleneceği; deneme = bu siparişteki kaçıncı yanlış
  function geriBildirim(s, kesim, r, deneme) {
    if (r.neden === 'kesimSarti') return 'Müşteri pizzayı <b>' + s.istenenKesim + '</b> eş dilime istedi, sen ' + kesim + ' dilime kestin.';
    if (r.neden === 'kesimUymaz') {
      return kesim + ' eş dilimle ' + kesirHTML(r.parca.p, r.parca.q) + ' tam olarak hazırlanamaz. Başka bir kesim seç' +
        (deneme > 1 ? ': dilim sayısı <b>' + sade(r.parca.p, r.parca.q)[1] + '</b> sayısının katı olmalı.' : '.');
    }
    if (r.neden === 'fazlaMalzeme') return 'Bu siparişte ' + MALZEMELER[r.malzeme].ad + ' istenmedi. O dilimleri temizle.';
    var fark = r.gerekli - r.var_, ad = malzemeAdi(r.parca.m);
    var m = 'Senin pizzanda ' + ad + ' kısım ' + kesirHTML(r.var_, kesim) + '. Bu, istenenden <b>' + (fark > 0 ? 'az' : 'çok') + '</b>.';
    if (s.karsilastir && deneme === 1) m += ' Hangi siparişin daha büyük olduğunu tekrar düşün.';
    if (deneme > 1) m += ' İstenen ' + kesirHTML(r.gerekli, kesim) + ': ' + Math.abs(fark) + ' dilim ' + (fark > 0 ? 'daha ekle.' : 'çıkar.');
    return m;
  }

  var KP = {
    KESIMLER: KESIMLER, SEVIYELER: SEVIYELER, denetle: denetle, cozum: cozum, aciklama: aciklama,
    geriBildirim: geriBildirim, sade: sade, topla: topla, olurMu: olurMu, ondalikYaz: ondalikYaz
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = KP; return; }
  w.KP = KP;

  /* ---------- Pizza çizimi ---------- */
  var OY = w.OY, e = OY.e, sv = OY.sv;

  function nokta(a, r) { return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; }
  function dilimYolu(i, n, r) {
    var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, p0 = nokta(a0, r), p1 = nokta(a1, r);
    return 'M100 100 L' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + ' Z';
  }
  function susle(g, m, x, y, b) {
    var t = sv('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + b + ')' }, g);
    if (m === 'sucuk') {
      sv('circle', { r: 10, fill: '#c0392b', stroke: '#8e2318', 'stroke-width': 1.5 }, t);
      sv('circle', { cx: -3, cy: -2, r: 2, fill: '#f5b7b1' }, t); sv('circle', { cx: 3, cy: 3, r: 1.6, fill: '#f5b7b1' }, t);
    } else if (m === 'zeytin') {
      sv('circle', { r: 6, fill: 'none', stroke: '#1f2937', 'stroke-width': 5 }, t);
    } else if (m === 'mantar') {
      sv('path', { d: 'M-11 1 A11 10 0 0 1 11 1 Z', fill: '#d9b98f', stroke: '#6b4a2b', 'stroke-width': 1.5 }, t);
      sv('rect', { x: -4, y: 1, width: 8, height: 8, rx: 2, fill: '#f3e3c7', stroke: '#6b4a2b', 'stroke-width': 1.5 }, t);
    } else {
      [[-6, -3], [5, -5], [0, 5], [8, 4], [-8, 6]].forEach(function (p) {
        sv('ellipse', { cx: p[0], cy: p[1], rx: 3.6, ry: 4.4, fill: '#ffd60a', stroke: '#b45309', 'stroke-width': 1 }, t);
      });
    }
  }
  function dilimSusle(g, m, i, n) {
    var orta = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n;
    var b = n >= 10 ? 0.75 : n >= 6 ? 0.95 : 1.15, yerler;
    if (n <= 4) {
      var y = Math.PI / n * 0.5;
      yerler = [[orta, 36], [orta - y, 66], [orta + y, 66]];
    } else yerler = [[orta, 44], [orta, 70]];
    yerler.forEach(function (p) { var q = nokta(p[0], p[1]); susle(g, m, q[0], q[1], b); });
  }
  function malzemeSimgesi(m) {
    var s = document.createElementNS(OY.NS, 'svg');
    s.setAttribute('viewBox', '-14 -14 28 28'); s.setAttribute('aria-hidden', 'true');
    susle(s, m, 0, 0, 1);
    return s;
  }

  /* ---------- Oyun ekranı ---------- */
  function kur(g, i, api) {
    var serbest = i === 'serbest';
    var kuyruk = serbest ? [] : OY.karistir(g.havuz()).slice(0, SIPARIS_SAYISI);
    var sira = 0, ilkDogru = 0, yanlis = 0, bekle = false;
    var s = null, kesim = 4, pizzalar = [], secili = 'mantar';
    var kok = e('div', { class: 'kp' });
    api.alan.appendChild(kok);
    var siparisKutu = e('div', { class: 'kp-siparis' });
    var kesimKutu = e('div', { class: 'kp-kesimler', role: 'group', 'aria-label': 'Pizzayı kaç eş dilime keseceksin?' });
    var tepsi = e('div', { class: 'kp-tepsi', role: 'group', 'aria-label': 'Malzeme seç' });
    var tezgah = e('div', { class: 'kp-tezgah' });
    var dugmeler = e('div', { class: 'kp-dugmeler' });
    var bildirim = e('div', { class: 'kp-bildirim', 'aria-live': 'polite' });
    [siparisKutu, kesimKutu, tepsi, tezgah, dugmeler, bildirim].forEach(function (x) { kok.appendChild(x); });

    function bosPizza() { var a = []; for (var d = 0; d < kesim; d++) a.push(null); return a; }
    function soyle(html, tur) { bildirim.className = 'kp-bildirim' + (html ? ' ' + tur : ''); bildirim.innerHTML = html || ''; }

    function dugme(yazi, sinif, tik) {
      var b = e('button', { type: 'button', class: sinif }, yazi);
      b.addEventListener('click', tik);
      return b;
    }

    function siparisCiz() {
      if (serbest) {
        siparisKutu.innerHTML = '<p>Pizzayı kes, malzeme koy; kesrin farklı yazılışları aşağıda görünür.</p>';
        return;
      }
      var h = '<div class="kp-sira">Sipariş ' + (sira + 1) + ' / ' + kuyruk.length + '</div>';
      var parca = s.parcalar.map(function (pc) { return miktarHTML(pc.yaz) + ' <span>' + malzemeAdi(pc.m) + '</span>'; }).join(' <span>ve</span> ');
      if (s.karsilastir) {
        h += '<p>1. müşteri ' + kesirHTML(s.karsilastir[0][0], s.karsilastir[0][1]) + ', 2. müşteri ' + kesirHTML(s.karsilastir[1][0], s.karsilastir[1][1]) +
          ' sucuklu pizza istiyor. <b>Daha çok isteyenin</b> pizzasını hazırla.</p>';
      } else if (s.carp) {
        h += '<p><b>' + kesirHTML(s.carp[0], s.carp[1]) + ' pizzanın ' + kesirHTML(s.carp[2], s.carp[3]) + '</b> kadarı sucuklu olsun.</p>';
      } else if (s.bol) {
        h += '<p><b>' + kesirHTML(s.bol[0], s.bol[1]) + ' pizzayı ' + s.bol[2] + ' kişi</b> eşit paylaşacak. <b>Bir kişinin</b> payını mantarlı hazırla.</p>';
      } else {
        h += '<p class="kp-istek">“Bana ' + parca + ' pizza, lütfen!”' +
          (s.istenenKesim ? ' <span>Pizza <b>' + s.istenenKesim + '</b> eş dilim olsun.</span>' : '') + '</p>';
      }
      siparisKutu.innerHTML = h;
    }

    function kesimCiz() {
      kesimKutu.innerHTML = '';
      if (!serbest && s.kesim) { kesimKutu.appendChild(e('span', { class: 'kp-etiket' }, 'Pizza ' + s.kesim + ' eş dilime kesildi.')); return; }
      kesimKutu.appendChild(e('span', { class: 'kp-etiket' }, '🔪 Kaç eş dilim?'));
      KESIMLER.forEach(function (n) {
        var b = dugme(String(n), 'kp-kes' + (n === kesim ? ' aktif' : ''), function () {
          if (bekle || n === kesim) return;
          kesim = n; pizzalar = [bosPizza()]; soyle(''); kesimCiz(); tezgahCiz();
        });
        b.setAttribute('aria-pressed', n === kesim);
        kesimKutu.appendChild(b);
      });
    }

    function tepsiCiz() {
      tepsi.innerHTML = '';
      tepsi.appendChild(e('span', { class: 'kp-etiket' }, 'Malzeme:'));
      var liste = serbest || s.parcalar.length > 1 ? Object.keys(MALZEMELER) : [s.parcalar[0].m];
      if (liste.indexOf(secili) < 0) secili = liste[0];
      liste.forEach(function (m) {
        var b = e('button', { type: 'button', class: 'kp-malzeme' + (m === secili ? ' aktif' : ''), 'data-m': m });
        b.appendChild(malzemeSimgesi(m));
        b.appendChild(e('span', {}, MALZEMELER[m].ad));
        b.setAttribute('aria-pressed', m === secili);
        b.addEventListener('pointerdown', function (ev) { sec(m); surukleBaslat(ev, null); });
        b.addEventListener('click', function () { sec(m); });
        tepsi.appendChild(b);
      });
    }
    function sec(m) {
      secili = m;
      Array.prototype.forEach.call(tepsi.querySelectorAll('.kp-malzeme'), function (b) {
        var a = b.getAttribute('data-m') === m;
        b.classList.toggle('aktif', a); b.setAttribute('aria-pressed', a);
      });
    }

    function tezgahCiz() {
      tezgah.innerHTML = '';
      tezgah.className = 'kp-tezgah' + (pizzalar.length > 1 ? ' cok' : '');
      pizzalar.forEach(function (pz, a) {
        var svg = document.createElementNS(OY.NS, 'svg');
        svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('class', 'kp-pizza');
        svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', (a + 1) + '. pizza, ' + pz.length + ' dilim');
        sv('circle', { cx: 100, cy: 100, r: 97, fill: '#b9bec8' }, svg);
        sv('circle', { cx: 100, cy: 100, r: 93, fill: '#d68a3c' }, svg);
        pz.forEach(function (_, d) {
          var g = sv('g', { class: 'kp-dilim', tabindex: '0', role: 'button', 'data-a': a, 'data-d': d }, svg);
          sv('path', { d: dilimYolu(d, pz.length, 84) }, g);
          sv('g', { class: 'kp-sus' }, g);
          g.addEventListener('keydown', function (ev) {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            ev.preventDefault();
            boya(a, d, pizzalar[a][d] === secili ? null : secili);
          });
          dilimGuncelle(g, a, d);
        });
        svg.addEventListener('pointerdown', function (ev) {
          var h = dilimBul(ev);
          if (!h) return;
          // Aynı malzemeli dilime dokunmak malzemeyi kaldırır; sürüklemek aynı işi sürdürür
          surukleBaslat(ev, h);
        });
        tezgah.appendChild(svg);
      });
    }
    function dilimGuncelle(g, a, d) {
      var m = pizzalar[a][d], sus = g.lastChild;
      g.classList.toggle('dolu', !!m);
      g.setAttribute('aria-label', (d + 1) + '. dilim: ' + (m ? MALZEMELER[m].sifat : 'sade'));
      g.setAttribute('aria-pressed', !!m);
      sus.textContent = '';
      if (m) dilimSusle(sus, m, d, pizzalar[a].length);
    }
    function boya(a, d, m) {
      if (bekle || pizzalar[a][d] === m) return;
      pizzalar[a][d] = m;
      var g = tezgah.querySelector('.kp-dilim[data-a="' + a + '"][data-d="' + d + '"]');
      if (g) dilimGuncelle(g, a, d);
      soyle('');
      if (serbest) serbestYaz();
    }
    function dilimBul(ev) {
      var x = document.elementFromPoint(ev.clientX, ev.clientY);
      var g = x && x.closest ? x.closest('.kp-dilim') : null;
      return g && kok.contains(g) ? { a: +g.getAttribute('data-a'), d: +g.getAttribute('data-d') } : null;
    }
    // Dokunma ve sürükleme: dilimden başlarsa boyar ya da siler; malzeme düğmesinden başlarsa dilimin üstüne bırakılır/sürülür
    var surukleBitir = null;
    function surukleBaslat(ev, h) {
      if (bekle || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      if (surukleBitir) surukleBitir();
      var deger = secili;
      if (h) {
        ev.preventDefault();
        if (pizzalar[h.a][h.d] === secili) deger = null;
        boya(h.a, h.d, deger);
      }
      var id = ev.pointerId;
      function hareket(x) {
        if (x.pointerId !== id) return;
        var y = dilimBul(x);
        if (y) boya(y.a, y.d, deger);
      }
      function bitir(x) {
        if (x && x.pointerId !== id) return;
        document.removeEventListener('pointermove', hareket);
        document.removeEventListener('pointerup', bitir);
        document.removeEventListener('pointercancel', bitir);
        surukleBitir = null;
      }
      document.addEventListener('pointermove', hareket);
      document.addEventListener('pointerup', bitir);
      document.addEventListener('pointercancel', bitir);
      surukleBitir = bitir;
    }
    api.temizle(function () { if (surukleBitir) surukleBitir(); });

    function serbestYaz() {
      var x = 0, m = {};
      pizzalar.forEach(function (pz) { pz.forEach(function (v) { if (v) { x++; m[v] = (m[v] || 0) + 1; } }); });
      var h = 'Malzemeli kısım: ' + kesirHTML(x, kesim);
      if (x > 0) {
        var f = sade(x, kesim), o = ondalikYaz(x, kesim);
        if (f[1] === 1) h += ' = <b>' + f[0] + '</b> tam';
        else {
          if (f[1] !== kesim) h += ' = ' + kesirHTML(f[0], f[1]);
          if (x > kesim) h += ' = <b class="kp-tam">' + Math.floor(f[0] / f[1]) + '</b>' + kesirHTML(f[0] % f[1], f[1]);
        }
        if (o) h += ' = ' + o + ' = %' + String(Number((x * 100 / kesim).toFixed(4))).replace('.', ',');
        else h += ' <small>(ondalık gösterimi devirlidir)</small>';
        if (Object.keys(m).length > 1) h += '<br>' + Object.keys(m).map(function (v) { return malzemeAdi(v) + ' ' + kesirHTML(m[v], kesim); }).join(' + ');
      }
      soyle(h, 'aciklama');
    }

    function dugmeCiz() {
      dugmeler.innerHTML = '';
      if (serbest || s.cokPizza) {
        dugmeler.appendChild(dugme('➕ Pizza ekle', 'oy-arac', function () {
          if (bekle || pizzalar.length >= 3) return;
          pizzalar.push(bosPizza()); tezgahCiz(); if (serbest) serbestYaz();
        }));
        dugmeler.appendChild(dugme('➖ Pizza çıkar', 'oy-arac', function () {
          if (bekle || pizzalar.length <= 1) return;
          pizzalar.pop(); tezgahCiz(); if (serbest) serbestYaz();
        }));
      }
      dugmeler.appendChild(dugme('↺ Temizle', 'oy-arac', function () {
        if (bekle) return;
        pizzalar = pizzalar.map(bosPizza); tezgahCiz(); soyle(''); if (serbest) serbestYaz();
      }));
      if (serbest) return;
      if (yanlis >= 2) dugmeler.appendChild(dugme('💡 Göster', 'oy-arac', goster));
      dugmeler.appendChild(dugme('🍽️ Servis et', 'btn btn-yesil kp-servis', servis));
    }

    function sonrakiDugmesi() {
      dugmeler.innerHTML = '';
      var son = sira === kuyruk.length - 1;
      var b = dugme(son ? '🏁 Basamağı bitir' : 'Sıradaki sipariş ▶', 'btn btn-sari kp-sonraki', function () {
        if (!son) { sira++; yeniSiparis(); siparisKutu.scrollIntoView({ block: 'nearest' }); return; }
        dugmeler.innerHTML = '';
        api.bitir('🎉 Basamak tamam! ' + kuyruk.length + ' siparişin ' + ilkDogru + ' tanesi ilk denemede doğru.');
        api.sonuc.scrollIntoView({ block: 'nearest' });
      });
      dugmeler.appendChild(b);
    }

    function servis() {
      if (bekle) return;
      var r = denetle(s, kesim, pizzalar);
      if (r.dogru) {
        bekle = true;
        if (yanlis === 0) ilkDogru++;
        soyle('<b>✅ Eline sağlık!</b><br>' + aciklama(s, kesim), 'dogru');
        sonrakiDugmesi();
      } else {
        yanlis++;
        soyle('<b>🤔 Henüz olmadı.</b> ' + geriBildirim(s, kesim, r, yanlis), 'yanlis');
        dugmeCiz();
      }
      bildirim.scrollIntoView({ block: 'nearest' });
    }
    function goster() {
      if (bekle) return;
      var c = cozum(s);
      kesim = c.kesim; pizzalar = c.pizzalar; kesimCiz(); tezgahCiz();
      bekle = true;
      soyle('<b>💡 Bir çözüm böyle:</b><br>' + aciklama(s, kesim), 'aciklama');
      sonrakiDugmesi();
    }

    function yeniSiparis() {
      bekle = false; yanlis = 0;
      if (serbest) { s = null; kesim = 8; }
      else {
        s = kuyruk[sira];
        secili = s.parcalar[0].m;
        // Kesimi öğrenci seçecekse, hazır kesim cevabı vermesin
        kesim = s.kesim || (s.istenenKesim === 2 || (!s.istenenKesim && s.parcalar.every(function (pc) { return olurMu(pc.p, pc.q, 2); })) ? 3 : 2);
      }
      pizzalar = [bosPizza()];
      siparisCiz(); kesimCiz(); tepsiCiz(); tezgahCiz(); dugmeCiz(); soyle('');
      if (serbest) serbestYaz();
    }
    yeniSiparis();
  }

  OY.oyun({
    anahtar: 'matematik-kesir-pizzacisi-v1',
    gorevler: SEVIYELER.map(function (s) { return { ad: s.ad + ' (' + s.sinif + '. sınıf)', gorev: s.gorev, havuz: s.havuz }; }),
    serbest: { ad: 'Serbest mutfak', gorev: 'İstediğin kesri kur: denk, ondalık ve yüzde yazılışlarını izle.' },
    kur: kur
  });
})(typeof window !== 'undefined' ? window : this);
