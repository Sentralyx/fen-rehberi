// Gizli Yolcu: İngilizce sorularla 8-16 kişi arasından gizli kişiyi bul. Veri: gizli-yolcu-veri.js
// Kanıt: node oyun_ing_kanit.js
(function (w) {
  'use strict';
  var V = w.GY_VERI;

  // n: kişi sayısı, s: özellik sayısı, hak: soru hakkı
  var AYAR = [
    { n: 8, s: 5, hak: 4 }, { n: 12, s: 6, hak: 5 }, { n: 16, s: 6, hak: 5 },
    { n: 16, s: 7, hak: 4 }, { n: 16, s: 7, hak: 4, dolayli: true }, { n: 16, s: 7, hak: 7, dolayli: true, yalan: true }
  ];

  function karistir(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function sec(a) { return a[Math.floor(Math.random() * a.length)]; }

  // Hamming(7,4): 16 kişi, herhangi ikisi en az 3 cevapta ayrılır; bir yalan bile çözülebilir.
  function kodlar(n, s) {
    var r = [], i, a, b, c, d;
    for (i = 0; i < n; i++) {
      a = i & 1; b = (i >> 1) & 1; c = (i >> 2) & 1; d = (i >> 3) & 1;
      if (n === 8) r.push([a, b, c, a ^ b, b ^ c]);
      else r.push([a, b, c, d, a ^ b ^ d, a ^ c ^ d, b ^ c ^ d]);
    }
    return karistir(r).map(function (x) { return x.slice(0, s); });
  }
  // 12 kişilik grupta da her soru grubu eşit bölsün diye eşler (kod, tersi) birlikte alınır
  function onIki() {
    var hepsi = kodlar(16, 7), r = [];
    while (r.length < 12) {
      var x = hepsi.shift(), ters = x.map(function (v) { return 1 - v; }).join('');
      var es = hepsi.filter(function (y) { return y.join('') === ters; })[0];
      hepsi.splice(hepsi.indexOf(es), 1);
      r.push(x, es);
    }
    return karistir(r).map(function (x) { return x.slice(0, 6); });
  }

  function cumle(s, kiz) {
    return s.replace(/\{He\}/g, kiz ? 'She' : 'He').replace(/\{he\}/g, kiz ? 'she' : 'he')
      .replace(/\{His\}/g, kiz ? 'Her' : 'His').replace(/\{his\}/g, kiz ? 'her' : 'his')
      .replace(/\{him\}/g, kiz ? 'her' : 'him');
  }

  function uret(i) {
    var A = AYAR[i];
    var oz = karistir(V.ozellikler).slice(0, A.s);
    var cevir = oz.map(function () { return Math.random() < 0.5 ? 1 : 0; });
    var isimler = karistir(karistir(V.kizlar).slice(0, A.n / 2).map(function (ad) { return { ad: ad, kiz: true }; })
      .concat(karistir(V.erkekler).slice(0, A.n / 2).map(function (ad) { return { ad: ad, kiz: false }; })));
    var bitler = A.n === 12 ? onIki() : kodlar(A.n, A.s);
    var kisiler = bitler.map(function (bit, k) {
      var v = bit.map(function (x, j) { return x ^ cevir[j]; });
      return {
        ad: isimler[k].ad, v: v,
        cumleler: karistir(oz.map(function (o, j) { return cumle(sec(v[j] ? o.evet : o.hayir), isimler[k].kiz); }))
      };
    });
    return {
      ayar: A, ozellikler: karistir(oz.map(function (o, j) { return { o: o, j: j }; })), kisiler: kisiler, cevaplar: [],
      gizli: Math.floor(Math.random() * A.n), yalanSira: Math.floor(Math.random() * A.hak)
    };
  }

  // Verilen cevaplarla çelişmeyen kişiler. Yalanlı basamakta tam bir cevap yalandır:
  // bütün sorular sorulduysa fark 1 olmalı, daha önce en çok 1.
  function adaylar(p, cevaplar) {
    return p.kisiler.filter(function (k) {
      var fark = 0;
      cevaplar.forEach(function (c) { if (k.v[c.j] !== c.v) fark++; });
      if (!p.ayar.yalan) return fark === 0;
      return cevaplar.length >= p.ayar.hak ? fark === 1 : fark <= 1;
    });
  }

  // Yalansız basamaklarda cevap, şansa yer bırakmayacak biçimde kalabalık tarafı tutar.
  function cevapla(p, j) {
    var v;
    if (p.ayar.yalan) {
      v = p.kisiler[p.gizli].v[j];
      if (p.cevaplar.length === p.yalanSira) v = 1 - v;
    } else {
      var kalan = adaylar(p, p.cevaplar), bir = kalan.filter(function (k) { return k.v[j] === 1; }).length;
      v = bir * 2 === kalan.length ? (Math.random() < 0.5 ? 1 : 0) : (bir * 2 > kalan.length ? 1 : 0);
    }
    var o = p.ozellikler.filter(function (x) { return x.j === j; })[0].o;
    var c = { j: j, v: v, soru: o.soru, cevap: p.ayar.dolayli ? sec(v ? o.de : o.dh) : (v ? o.kisaEvet : o.kisaHayir) };
    p.cevaplar.push(c);
    return c;
  }

  if (typeof module !== 'undefined') module.exports = { AYAR: AYAR, uret: uret, adaylar: adaylar, cevapla: cevapla };
  var OY = w.OY, MZ = w.MZ;
  if (!OY || !MZ || !V) return;
  var e = OY.e;

  var GOREV = [
    ['Sekiz yolcu', '8 kişi, 4 soru hakkı. Soruyu sor, cevaba uymayan kartların adına dokunup ele, kalan tek kişiyi bul.'],
    ['On iki yolcu', '12 kişi, 5 soru hakkı. Kalanları ortadan ikiye bölen soruyu seç.'],
    ['On altı yolcu', '16 kişi, 5 soru hakkı. Kartlardaki cümleler sorularla aynı sözcükleri kullanmaz.'],
    ['Dört soru', '16 kişi, yalnız 4 soru. Her soru kalanları tam yarıya indirmeli; sormadan önce say.'],
    ['Lafı dolandıran yolcu', '16 kişi, 4 soru. Artık «Yes / No» yok: cevabın ne anlama geldiğini sen çıkar.'],
    ['Bir cevap yalan', '16 kişi, 7 soru. Cevapların TAM OLARAK BİRİ yalan. Gizli kişiye yalnız bir cevap uymaz.']
  ];
  var SEVIYELER = GOREV.map(function (g, i) { return { ad: g[0], gorev: g[1], bulmacalar: [i] }; });

  function kur(g, i, api) {
    var p, elendi, bitti;
    var kok = e('div', { class: 'mz gy' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var sorular = e('div', { class: 'gy-sorular', role: 'group', 'aria-label': 'Sorular' });
    var kayit = e('ol', { class: 'gy-kayit', 'aria-live': 'polite' });
    var hak = e('div', { class: 'mz-hak' });
    var kartlar = e('div', { class: 'gy-kartlar', lang: 'en' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [hak, sorular, kayit, ui.bildirim, kartlar, dugmeler].forEach(function (x) { kok.appendChild(x); });
    dugmeler.appendChild(ui.dugme('🔄 Yeni yolcular', 'oy-arac', yeni));

    function yeni() {
      p = uret(i); elendi = {}; bitti = false; ui.soyle(''); ciz();
    }

    function ciz() {
      var kalanHak = p.ayar.hak - p.cevaplar.length;
      hak.innerHTML = 'Soru hakkı: <b>' + kalanHak + ' / ' + p.ayar.hak + '</b>';
      sorular.innerHTML = ''; kayit.innerHTML = ''; kartlar.innerHTML = '';
      p.ozellikler.forEach(function (x) {
        var d = ui.dugme(x.o.soru, 'gy-soru', function () {
          if (bitti || p.cevaplar.length >= p.ayar.hak) return;
          cevapla(p, x.j); ciz();
        });
        d.lang = 'en';
        d.disabled = bitti || !kalanHak || p.cevaplar.some(function (c) { return c.j === x.j; });
        sorular.appendChild(d);
      });
      p.cevaplar.forEach(function (c) {
        var li = e('li', { lang: 'en' });
        li.appendChild(e('span', {}, c.soru));
        li.appendChild(e('b', {}, '“' + c.cevap + '”'));
        kayit.appendChild(li);
      });
      p.kisiler.forEach(function (k, n) {
        var kart = e('div', { class: 'gy-kart' + (elendi[n] ? ' elendi' : '') + (bitti && n === p.gizli ? ' gizli' : '') });
        var bas = ui.dugme((elendi[n] ? '✗ ' : '') + k.ad, 'gy-ad', function () { elendi[n] = !elendi[n]; ciz(); });
        bas.setAttribute('aria-pressed', elendi[n] ? 'true' : 'false');
        bas.title = elendi[n] ? 'Geri al' : 'Ele';
        kart.appendChild(bas);
        if (!elendi[n]) {
          var ul = e('ul');
          k.cumleler.forEach(function (c) { ul.appendChild(e('li', {}, c)); });
          kart.appendChild(ul);
          var tahmin = ui.dugme('🎯 Gizli kişi bu', 'gy-tahmin', function () { sucla(n); });
          tahmin.disabled = bitti;
          kart.appendChild(tahmin);
        }
        kartlar.appendChild(kart);
      });
    }

    // Tek tahmin hakkı. Cevaplar tek kişiyi göstermeden yapılan tahmin sayılmaz.
    function sucla(n) {
      if (bitti) return;
      var kalan = adaylar(p, p.cevaplar);
      var kesin = kalan.length === 1;
      var dogru = kesin && kalan[0] === p.kisiler[n];
      if (!p.ayar.yalan) {
        var goster = dogru ? p.kisiler[n] : kalan.filter(function (k) { return k !== p.kisiler[n]; })[0] || kalan[0];
        p.gizli = p.kisiler.indexOf(goster);
      }
      bitti = true; elendi = {}; ciz();
      if (dogru) {
        ui.soyle('✅ Doğru: ' + p.kisiler[n].ad + '. ' + p.cevaplar.length + ' soru kullandın.', 'dogru');
        api.bitir('🎉 Yolcu bulundu!', 'Tahminle değil, kanıtla buldun.');
        return;
      }
      ui.soyle((kesin
        ? '❌ ' + p.kisiler[n].ad + ' değil.'
        : '❌ Erken tahmin: cevaplara uyan ' + kalan.length + ' kişi vardı, bu yüzden sayılmaz.') +
        ' Gizli kişi: <b>' + p.kisiler[p.gizli].ad + '</b> (yeşil çerçeveli kart).', 'yanlis');
      ui.bildirim.appendChild(e('br'));
      ui.bildirim.appendChild(ui.dugme('🔄 Yeni yolcularla dene', 'btn btn-sari mz-yeni', yeni));
    }

    yeni();
  }

  OY.oyun({ anahtar: 'ingilizce-gizli-yolcu-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : globalThis);
