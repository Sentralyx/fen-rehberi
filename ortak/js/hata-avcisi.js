// Hata Avcısı (5-6. sınıf Bilişim): hatalı programı önce bir sınamayla yakala, sonra onar.
// Vakalar her oynayışta yeniden kurulur (sayılar ve hata rastgele). oyun_bilisim.py ortak/js'e kopyalar;
// oyun_hata_kanit.js aynı dosyayı node ile sınar.
(function (w) {
  'use strict';

  // ---------------------------------------------------------------- program dili
  // ['ata',ad,ifade]  ['eger',koşul,[evet],[hayır]]  ['dongu',ad,baş,karş,son,[gövde]]  ['yaz',ifade]
  // ifade: sayı | değişken adı | [+ - *, a, b]      koşul: [karş,a,b] | ['ve'|'veya', k1, k2]
  var KARS = ['<', '<=', '>', '>=', '==', '!='];
  var ISLEM = ['+', '-', '*'];
  var BAG = ['ve', 'veya'];
  var YAZI = { '<': '<', '<=': '≤', '>': '>', '>=': '≥', '==': '=', '!=': '≠', '+': '+', '-': '−', '*': '×', ve: 'VE', veya: 'VEYA' };
  var SINIR = 200;

  function deger(i, v) {
    if (typeof i === 'number') return i;
    if (typeof i === 'string') return v[i] || 0;
    var a = deger(i[1], v), b = deger(i[2], v);
    return i[0] === '+' ? a + b : i[0] === '-' ? a - b : a * b;
  }
  function dogruMu(k, v) {
    if (k[0] === 've') return dogruMu(k[1], v) && dogruMu(k[2], v);
    if (k[0] === 'veya') return dogruMu(k[1], v) || dogruMu(k[2], v);
    return karsilastir(k[0], deger(k[1], v), deger(k[2], v));
  }
  function karsilastir(o, a, b) {
    return o === '<' ? a < b : o === '<=' ? a <= b : o === '>' ? a > b : o === '>=' ? a >= b : o === '==' ? a === b : a !== b;
  }

  // Sonuç: yazılan sayı; program durmazsa null. iz verilirse her atama kaydedilir.
  function calistir(prog, girdi, iz) {
    var v = {}, cikti = 0, adim = 0, durmadi = false;
    Object.keys(girdi).forEach(function (a) { v[a] = girdi[a]; });
    function ata(ad, x) { v[ad] = x; if (iz) iz.push([ad, x]); }
    function yurut(dizi) {
      for (var i = 0; i < dizi.length && !durmadi; i++) {
        var s = dizi[i];
        if (++adim > SINIR * 6) { durmadi = true; return; }
        if (s[0] === 'ata') ata(s[1], deger(s[2], v));
        else if (s[0] === 'eger') yurut(dogruMu(s[1], v) ? s[2] : s[3]);
        else if (s[0] === 'yaz') cikti = deger(s[1], v);
        else {
          ata(s[1], deger(s[2], v));
          var tur = 0;
          while (!durmadi && karsilastir(s[3], v[s[1]], deger(s[4], v))) {
            if (++tur > SINIR) { durmadi = true; break; }
            yurut(s[5]);
            ata(s[1], v[s[1]] + 1);
          }
        }
      }
    }
    yurut(prog);
    return durmadi ? null : cikti;
  }

  // ---------------------------------------------------------------- değiştirilebilen parçalar
  function kopya(p) { return JSON.parse(JSON.stringify(p)); }

  // Programdaki her seçilebilir parça (her kopyada aynı sırada): {d: dizi, i: yer, tur, kosul}
  function parcalar(prog) {
    var L = [];
    function ifade(d, i, kosulda) {
      var x = d[i];
      if (typeof x === 'number') L.push({ d: d, i: i, tur: 'sayi', kosul: kosulda });
      else if (typeof x !== 'string') {
        ifade(x, 1, kosulda);
        L.push({ d: x, i: 0, tur: 'islem', kosul: kosulda });
        ifade(x, 2, kosulda);
      }
    }
    function kosul(k) {
      if (k[0] === 've' || k[0] === 'veya') { kosul(k[1]); L.push({ d: k, i: 0, tur: 'bag', kosul: true }); kosul(k[2]); return; }
      ifade(k, 1, true);
      L.push({ d: k, i: 0, tur: 'kars', kosul: true });
      ifade(k, 2, true);
    }
    function satirlar(dizi) {
      dizi.forEach(function (s) {
        if (s[0] === 'ata') ifade(s, 2, false);
        else if (s[0] === 'yaz') ifade(s, 1, false);
        else if (s[0] === 'eger') { kosul(s[1]); satirlar(s[2]); satirlar(s[3]); }
        else { ifade(s, 2, true); L.push({ d: s, i: 3, tur: 'kars', kosul: true }); ifade(s, 4, true); satirlar(s[5]); }
      });
    }
    satirlar(prog);
    return L;
  }

  function secenekler(p, ilk) {
    if (p.tur === 'kars') return KARS;
    if (p.tur === 'islem') return ISLEM;
    if (p.tur === 'bag') return BAG;
    var l = [];
    for (var x = Math.max(0, ilk - 2); x <= ilk + 2; x++) l.push(x);
    [0, 1].forEach(function (s) { if (l.indexOf(s) < 0) l.push(s); });
    return l.sort(function (a, b) { return a - b; });
  }

  // Bütün satır dizileri (sıra değiştirme için; her kopyada aynı sırada)
  function diziler(prog) {
    var L = [];
    (function gez(d) {
      L.push(d);
      d.forEach(function (s) {
        if (s[0] === 'eger') { gez(s[2]); gez(s[3]); } else if (s[0] === 'dongu') gez(s[5]);
      });
    })(prog);
    return L;
  }
  function takas(d, i) { var t = d[i]; d[i] = d[i + 1]; d[i + 1] = t; }

  // Tek adımlık bütün değişiklikler. hata=true: vakaya konabilecek (inandırıcı) hatalar.
  function degisiklikler(prog, tasima, hata) {
    var L = [];
    parcalar(prog).forEach(function (p, n) {
      var ilk = p.d[p.i];
      secenekler(p, ilk).forEach(function (y) {
        if (y === ilk) return;
        if (hata && p.tur === 'kars' && y === '!=') return;
        if (hata && p.tur === 'sayi' && (Math.abs(y - ilk) > 1 || (!p.kosul && ilk > 1))) return;
        L.push({ parca: n, yeni: y });
      });
    });
    if (tasima) diziler(prog).forEach(function (d, k) {
      for (var i = 0; i + 1 < d.length; i++) {
        if (hata && d[i + 1][0] === 'yaz') continue;
        L.push({ dizi: k, sira: i });
      }
    });
    return L;
  }
  function uygula(prog, d) {
    var p = kopya(prog);
    if (d.parca === undefined) takas(diziler(p)[d.dizi], d.sira);
    else { var x = parcalar(p)[d.parca]; x.d[x.i] = d.yeni; }
    return p;
  }

  // ---------------------------------------------------------------- vakalar
  function ara(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }

  var VAKALAR = [
    { id: 'sinema', ad: 'Sinema gişesi', sonuc: 'Bilet ücreti (TL)',
      sabit: function (r) { var u = 5 * ara(r, 6, 9); return { y: ara(r, 10, 15), u: u, t: u + 5 * ara(r, 3, 6) }; },
      girdi: function () { return [['yaş', 'Yaş', 3, 30]]; },
      kural: function (c) { return [c.y + ' yaşından küçükler ' + c.u + ' TL öder.', 'Diğer herkes ' + c.t + ' TL öder.']; },
      program: function (c) { return [['eger', ['<', 'yaş', c.y], [['ata', 'ücret', c.u]], [['ata', 'ücret', c.t]]], ['yaz', 'ücret']]; },
      beklenen: function (c, g) { return g.yaş < c.y ? c.u : c.t; } },

    { id: 'rozet', ad: 'Kitaplık rozeti', sonuc: 'Rozet puanı',
      sabit: function (r) { var a = ara(r, 4, 8); return { a: a, b: a + ara(r, 4, 6), g: 5 * ara(r, 2, 4), al: 5 * ara(r, 8, 12) }; },
      girdi: function () { return [['kitap', 'Okunan kitap', 0, 30]]; },
      kural: function (c) { return [c.a + ' veya daha çok kitap okuyan ' + c.g + ' puanlık rozet alır.', c.b + ' kitaptan fazla okuyan bunun yerine ' + c.al + ' puanlık rozet alır.', 'Diğerlerinin puanı 0’dır.']; },
      program: function (c) { return [['ata', 'puan', 0], ['eger', ['>=', 'kitap', c.a], [['ata', 'puan', c.g]], []], ['eger', ['>', 'kitap', c.b], [['ata', 'puan', c.al]], []], ['yaz', 'puan']]; },
      beklenen: function (c, g) { return g.kitap > c.b ? c.al : g.kitap >= c.a ? c.g : 0; } },

    { id: 'lunapark', ad: 'Lunapark kapısı', sonuc: 'Kapı (1: açılır, 0: açılmaz)',
      sabit: function (r) { return { b: 5 * ara(r, 24, 28), y: ara(r, 8, 11) }; },
      girdi: function () { return [['boy', 'Boy (cm)', 100, 170], ['yaş', 'Yaş', 5, 15]]; },
      kural: function (c) { return ['Boyu en az ' + c.b + ' cm olan ve ' + c.y + ' yaşından büyük olan binebilir (1).', 'Bu iki şartı birlikte sağlamayan binemez (0).']; },
      program: function (c) { return [['eger', ['ve', ['>=', 'boy', c.b], ['>', 'yaş', c.y]], [['ata', 'kapı', 1]], [['ata', 'kapı', 0]]], ['yaz', 'kapı']]; },
      beklenen: function (c, g) { return g.boy >= c.b && g.yaş > c.y ? 1 : 0; } },

    { id: 'muze', ad: 'Müze indirimi', sonuc: 'Bilet ücreti (TL)',
      sabit: function (r) { var i = 5 * ara(r, 3, 5); return { k: ara(r, 10, 13), b: ara(r, 60, 66), i: i, t: i + 5 * ara(r, 4, 6) }; },
      girdi: function () { return [['yaş', 'Yaş', 3, 80]]; },
      kural: function (c) { return [c.k + ' yaşında ve daha küçük olanlar ile ' + c.b + ' yaşında ve daha büyük olanlar ' + c.i + ' TL öder.', 'Diğerleri ' + c.t + ' TL öder.']; },
      program: function (c) { return [['eger', ['veya', ['<=', 'yaş', c.k], ['>=', 'yaş', c.b]], [['ata', 'ücret', c.i]], [['ata', 'ücret', c.t]]], ['yaz', 'ücret']]; },
      beklenen: function (c, g) { return g.yaş <= c.k || g.yaş >= c.b ? c.i : c.t; } },

    { id: 'kosu', ad: 'Koşu antrenmanı', sonuc: 'Toplam tur',
      sabit: function (r) { return { a: ara(r, 2, 5), d: ara(r, 2, 4) }; },
      girdi: function () { return [['n', 'Gün sayısı', 1, 9]]; },
      kural: function (c) { return ['Sporcu 1. gün ' + c.a + ' tur koşar.', 'Sonraki her gün, bir önceki günden ' + c.d + ' tur fazla koşar.', 'Program n günde koşulan toplam turu bulmalıdır.']; },
      program: function (c) { return [['ata', 'toplam', 0], ['ata', 'tur', c.a], ['dongu', 'gun', 1, '<=', 'n', [['ata', 'toplam', ['+', 'toplam', 'tur']], ['ata', 'tur', ['+', 'tur', c.d]]]], ['yaz', 'toplam']]; },
      beklenen: function (c, g) { var t = 0; for (var i = 0; i < g.n; i++) t += c.a + i * c.d; return t; } },

    { id: 'kumbara', ad: 'Büyüyen kumbara', sonuc: 'Kumbaradaki para (TL)',
      sabit: function (r) { return { b: 5 * ara(r, 2, 6), k: ara(r, 2, 3) }; },
      girdi: function () { return [['n', 'Gün sayısı', 1, 10]]; },
      kural: function (c) { return ['Kumbarada başta ' + c.b + ' TL vardır.', '1. gün 1 × ' + c.k + ' TL, 2. gün 2 × ' + c.k + ' TL, 3. gün 3 × ' + c.k + ' TL… atılır.', 'Program n gün sonundaki parayı bulmalıdır.']; },
      program: function (c) { return [['ata', 'para', c.b], ['dongu', 'gun', 1, '<=', 'n', [['ata', 'para', ['+', 'para', ['*', 'gun', c.k]]]]], ['yaz', 'para']]; },
      beklenen: function (c, g) { return c.b + c.k * g.n * (g.n + 1) / 2; } },

    { id: 'damga', ad: 'Kantin damga kartı', sonuc: 'Ödenen toplam (TL)',
      sabit: function (r) { return { f: 5 * ara(r, 3, 6), k: ara(r, 3, 4) }; },
      girdi: function () { return [['n', 'Alınan tost sayısı', 1, 14]]; },
      kural: function (c) { return ['Bir tost ' + c.f + ' TL’dir.', 'Her ' + c.k + '. tost bedavadır (' + c.k + '., ' + 2 * c.k + '., ' + 3 * c.k + '. …).', 'Program n tost için ödenen toplamı bulmalıdır.']; },
      program: function (c) { return [['ata', 'toplam', 0], ['ata', 'damga', 0], ['dongu', 'tost', 1, '<=', 'n', [['ata', 'damga', ['+', 'damga', 1]], ['eger', ['==', 'damga', c.k], [['ata', 'damga', 0]], [['ata', 'toplam', ['+', 'toplam', c.f]]]]]], ['yaz', 'toplam']]; },
      beklenen: function (c, g) { return c.f * (g.n - Math.floor(g.n / c.k)); } },

    { id: 'sera', ad: 'Sera alarmı', sonuc: 'Alarmlı saat sayısı',
      sabit: function (r) { var s = ara(r, 18, 22), a = ara(r, 2, 4); return { s: s, a: a, e: s + a * ara(r, 3, 6) }; },
      girdi: function () { return [['n', 'İzlenen saat sayısı', 1, 12]]; },
      kural: function (c) { return ['Sıcaklık başta ' + c.s + ' derecedir ve her saat ' + c.a + ' derece artar.', 'Saat sonundaki sıcaklık ' + c.e + ' dereceye ulaşmışsa ya da geçmişse o saat alarmlıdır.', 'Program n saatte kaç alarmlı saat olduğunu bulmalıdır.']; },
      program: function (c) { return [['ata', 'derece', c.s], ['ata', 'alarm', 0], ['dongu', 'saat', 1, '<=', 'n', [['ata', 'derece', ['+', 'derece', c.a]], ['eger', ['>=', 'derece', c.e], [['ata', 'alarm', ['+', 'alarm', 1]]], []]]], ['yaz', 'alarm']]; },
      beklenen: function (c, g) { var s = 0; for (var i = 1; i <= g.n; i++) if (c.s + i * c.a >= c.e) s++; return s; } },

    { id: 'kargo', ad: 'Kargo ücreti', sonuc: 'Kargo ücreti (TL)',
      sabit: function (r) { return { f: ara(r, 4, 7), l: 5 * ara(r, 8, 12), i: 5 * ara(r, 2, 3), p: 5 * ara(r, 3, 4) }; },
      girdi: function () { return [['kg', 'Ağırlık (kg)', 1, 20]]; },
      kural: function (c) { return ['1) Her kilogram için ' + c.f + ' TL taşıma ücreti hesaplanır.', '2) Taşıma ücreti ' + c.l + ' TL’yi geçiyorsa ' + c.i + ' TL indirim yapılır.', '3) En son ' + c.p + ' TL paket ücreti eklenir (indirime sayılmaz).']; },
      program: function (c) { return [['ata', 'ücret', ['*', 'kg', c.f]], ['eger', ['>', 'ücret', c.l], [['ata', 'ücret', ['-', 'ücret', c.i]]], []], ['ata', 'ücret', ['+', 'ücret', c.p]], ['yaz', 'ücret']]; },
      beklenen: function (c, g) { var t = g.kg * c.f; return (t > c.l ? t - c.i : t) + c.p; } },

    { id: 'yaris', ad: 'Bilgi yarışması puanı', sonuc: 'Yarışma puanı',
      sabit: function (r) { return { a: ara(r, 4, 6), b: ara(r, 5, 8), e: 5 * ara(r, 2, 4) }; },
      girdi: function () { return [['d', 'Doğru sayısı', 0, 10], ['y', 'Yanlış sayısı', 0, 10]]; },
      kural: function (c) { return ['1) Her doğru ' + c.a + ' puan kazandırır, her yanlış ' + c.b + ' puan götürür.', '2) Puan sıfırın altına düşerse 0 yapılır.', '3) En son herkese ' + c.e + ' katılım puanı eklenir.']; },
      program: function (c) { return [['ata', 'puan', ['*', 'd', c.a]], ['ata', 'puan', ['-', 'puan', ['*', 'y', c.b]]], ['eger', ['<', 'puan', 0], [['ata', 'puan', 0]], []], ['ata', 'puan', ['+', 'puan', c.e]], ['yaz', 'puan']]; },
      beklenen: function (c, g) { return Math.max(0, g.d * c.a - g.y * c.b) + c.e; } },

    { id: 'otopark', ad: 'Otopark gişesi', sonuc: 'Otopark ücreti (TL)',
      sabit: function (r) { var s = 5 * ara(r, 4, 6), e = 5 * ara(r, 1, 2), f = ara(r, 2, 3); return { s: s, e: e, f: f, m: s + e * ara(r, 4, 6) }; },
      girdi: function () { return [['n', 'Kalınan saat', 1, 14]]; },
      kural: function (c) { return ['İlk ' + c.f + ' saat için toplam ' + c.s + ' TL alınır.', 'Sonraki her saat için ' + c.e + ' TL eklenir.', 'Ücret ' + c.m + ' TL’yi geçemez.']; },
      program: function (c) { return [['ata', 'ücret', c.s], ['dongu', 'saat', 1, '<=', 'n', [['eger', ['>', 'saat', c.f], [['ata', 'ücret', ['+', 'ücret', c.e]]], []]]], ['eger', ['>', 'ücret', c.m], [['ata', 'ücret', c.m]], []], ['yaz', 'ücret']]; },
      beklenen: function (c, g) { return Math.min(c.m, c.s + c.e * Math.max(0, g.n - c.f)); } },

    { id: 'depo', ad: 'Bahçe su deposu', sonuc: 'Depodaki su (litre)',
      sabit: function (r) { var g = 5 * ara(r, 3, 5); return { b: 5 * ara(r, 4, 6), g: g, c: 5 * ara(r, 16, 20), k: ara(r, 3, 4), h: g + 5 * ara(r, 2, 5) }; },
      girdi: function () { return [['n', 'Geçen saat', 1, 12]]; },
      kural: function (c) { return ['Depoda başta ' + c.b + ' litre su vardır; depo en çok ' + c.c + ' litre alır.', 'Her saat önce depoya ' + c.g + ' litre su gelir, fazlası taşıp gider.', 'Sonra, her ' + c.k + '. saatte (' + c.k + '., ' + 2 * c.k + '., ' + 3 * c.k + '. …) bahçeye ' + c.h + ' litre su verilir.']; },
      program: function (c) { return [['ata', 'su', c.b], ['ata', 'sıra', 0], ['dongu', 'saat', 1, '<=', 'n', [['ata', 'su', ['+', 'su', c.g]], ['eger', ['>', 'su', c.c], [['ata', 'su', c.c]], []], ['ata', 'sıra', ['+', 'sıra', 1]], ['eger', ['==', 'sıra', c.k], [['ata', 'su', ['-', 'su', c.h]], ['ata', 'sıra', 0]], []]]], ['yaz', 'su']]; },
      beklenen: function (c, g) { var s = c.b; for (var i = 1; i <= g.n; i++) { s = Math.min(c.c, s + c.g); if (i % c.k === 0) s -= c.h; } return s; } }
  ];

  // oran: hatalı programın en çok bu kadarlık bir girdi payında yanlış sonuç vermesine izin verilir
  // (küçükse hatayı yakalamak için girdiyi düşünerek seçmek gerekir).
  var BASAMAKLAR = [
    { ad: 'Sınır çizgisi', not: 'Bir hata var. Yanlışlığı ancak doğru girdiyi seçersen görürsün.', hata: 1, tasima: false, oran: 0.3, vaka: ['sinema', 'rozet'] },
    { ad: 'İki şart', not: 'Koşullar birleşti. Her şartın sınırını ayrı ayrı düşün.', hata: 1, tasima: false, oran: 0.35, vaka: ['lunapark', 'muze'] },
    { ad: 'Döngü izi', not: 'Hata döngüde ya da başlangıç değerinde. Turları kâğıtta izle.', hata: 1, tasima: false, oran: 1, vaka: ['kosu', 'kumbara'] },
    { ad: 'Döngüde karar', not: 'Döngünün içinde karar var. Hata her turda görünmeyebilir.', hata: 1, tasima: false, oran: 0.8, vaka: ['damga', 'sera'] },
    { ad: 'Adım sırası', not: 'Hata bir blokta ya da blokların sırasında olabilir. ▲▼ ile satır taşınır.', hata: 1, tasima: true, oran: 0.7, vaka: ['kargo', 'yaris'] },
    { ad: 'Usta: iki hata', not: 'İki ayrı hata var; biri ötekini gizleyebilir. İkisini de bul.', hata: 2, tasima: true, oran: 0.95, vaka: ['otopark', 'depo'] }
  ];

  function vakaBul(id) { return VAKALAR.filter(function (v) { return v.id === id; })[0]; }

  function girdiler(liste) {
    var T = [{}];
    liste.forEach(function (g) {
      var Y = [];
      T.forEach(function (o) {
        for (var x = g[2]; x <= g[3]; x++) {
          var n = {}; Object.keys(o).forEach(function (a) { n[a] = o[a]; }); n[g[0]] = x; Y.push(n);
        }
      });
      T = Y;
    });
    return T;
  }

  // Programın yanlış sonuç verdiği ilk girdi (yoksa null)
  function karsiOrnek(vaka, c, prog, T) {
    for (var i = 0; i < T.length; i++) if (calistir(prog, T[i]) !== vaka.beklenen(c, T[i])) return T[i];
    return null;
  }
  // Yanlış sonuç veren girdi payı; sonsuz döngü varsa 2
  function yanlisPayi(vaka, c, prog, T) {
    var n = 0;
    for (var i = 0; i < T.length; i++) {
      var s = calistir(prog, T[i]);
      if (s === null) return 2;
      if (s !== vaka.beklenen(c, T[i])) n++;
    }
    return n / T.length;
  }

  function kur(vaka, basamak, r) {
    for (var deneme = 0; deneme < 300; deneme++) {
      var c = vaka.sabit(r), dogru = vaka.program(c), T = girdiler(vaka.girdi(c));
      var adaylar = degisiklikler(dogru, basamak.tasima, true);
      var bir = adaylar[ara(r, 0, adaylar.length - 1)];
      var bozuk = uygula(dogru, bir), secilen = [bir];
      var pay = yanlisPayi(vaka, c, bozuk, T);
      if (pay === 0 || pay > 1) continue;
      if (basamak.hata === 2) {
        var iki = adaylar[ara(r, 0, adaylar.length - 1)];
        // aynı parça ya da iki taşıma olmasın
        if (iki.parca === undefined ? bir.parca === undefined : iki.parca === bir.parca) continue;
        var tek = uygula(dogru, iki), p2 = yanlisPayi(vaka, c, tek, T);
        if (p2 === 0 || p2 > 1) continue;
        // taşıma parça sırasını değiştirdiğinden önce parça, sonra taşıma uygulanır
        secilen = bir.parca === undefined ? [iki, bir] : [bir, iki];
        bozuk = uygula(uygula(dogru, secilen[0]), secilen[1]);
        pay = yanlisPayi(vaka, c, bozuk, T);
        if (pay === 0 || pay > 1) continue;
        if (degisiklikler(bozuk, basamak.tasima, false).some(function (d) { return !karsiOrnek(vaka, c, uygula(bozuk, d), T); })) continue;
      }
      if (pay > basamak.oran) continue;
      return { vaka: vaka, c: c, dogru: dogru, bozuk: bozuk, hatalar: secilen, girdiler: T };
    }
    return null;
  }

  var HA = { calistir: calistir, parcalar: parcalar, diziler: diziler, degisiklikler: degisiklikler, uygula: uygula, kopya: kopya, secenekler: secenekler, karsiOrnek: karsiOrnek, yanlisPayi: yanlisPayi, girdiler: girdiler, kur: kur, vakaBul: vakaBul, VAKALAR: VAKALAR, BASAMAKLAR: BASAMAKLAR, YAZI: YAZI };
  if (typeof module !== 'undefined' && module.exports) { module.exports = HA; return; }

  // ---------------------------------------------------------------- ekran
  var kok = document.getElementById('oyun');
  if (!kok) return;
  var ANAHTAR = 'hata-avcisi-v1', YAKALA_HAK = 4, ONAR_HAK = 2;
  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (x) {}
  var no = 0, sira = BASAMAKLAR.map(function () { return ara(Math.random, 0, 1); }), D;

  function e(tag, ozl, ic) {
    var n = document.createElement(tag);
    Object.keys(ozl || {}).forEach(function (a) { n.setAttribute(a, ozl[a]); });
    if (ic !== undefined) n.textContent = ic;
    return n;
  }
  function ekle(ust) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) ust.appendChild(arguments[i]);
    return ust;
  }
  function dugme(yazi, sinif, tik) {
    var b = e('button', { type: 'button', class: sinif }, yazi);
    b.addEventListener('click', tik);
    return b;
  }
  function haklar(n, t) { return new Array(n + 1).join('●') + new Array(t - n + 1).join('○'); }
  function yildiz(n) { return new Array(n + 1).join('★') + new Array(4 - n).join('☆'); }

  function yeniVaka() {
    var b = BASAMAKLAR[no];
    sira[no]++;
    var v = vakaBul(b.vaka[sira[no] % b.vaka.length]);
    var k = null;
    while (!k) k = kur(v, b, Math.random);
    D = { k: k, prog: kopya(k.bozuk), ilkParca: parcalar(k.bozuk).map(function (p) { return p.d[p.i]; }), satirNo: null,
      asama: 1, yakala: YAKALA_HAK, onar: ONAR_HAK, kayitlar: [], yakalanan: null, mesaj: null };
    // Parçalar ve satır dizileri baştaki sırayla tutulur: satır taşınınca eşleşme karışmasın
    D.parcaListe = parcalar(D.prog);
    D.diziListe = diziler(D.prog);
    D.ilkSira = D.diziListe.map(function (d) { return d.slice(); });
    ciz();
  }

  // Yapılan değişiklik sayısı: değişen seçimler + her dizideki komşu takas sayısı
  function degisimSayisi() {
    var n = 0, ilk = D.ilkSira;
    D.diziListe.forEach(function (d, k) {
      var yer = d.map(function (s) { return ilk[k].indexOf(s); });
      for (var i = 0; i < yer.length; i++) for (var j = i + 1; j < yer.length; j++) if (yer[i] > yer[j]) n++;
    });
    D.parcaListe.forEach(function (p, i) { if (p.d[p.i] !== D.ilkParca[i]) n++; });
    return n;
  }

  function parcaSecimi(d, i) {
    var p = null, n = -1;
    D.parcaListe.forEach(function (x, k) { if (x.d === d && x.i === i) { p = x; n = k; } });
    var ilk = D.ilkParca[n];
    var s = e('select', { class: 'ha-sec', 'aria-label': p.tur === 'sayi' ? 'Sayıyı değiştir' : 'İşareti değiştir' });
    secenekler(p, ilk).forEach(function (o) {
      var op = e('option', { value: String(o) }, p.tur === 'sayi' ? String(o) : YAZI[o]);
      if (o === d[i]) op.selected = true;
      s.appendChild(op);
    });
    if (d[i] !== ilk) s.classList.add('degisti');
    s.disabled = D.asama !== 2;
    s.addEventListener('change', function () {
      var eski = d[i];
      d[i] = p.tur === 'sayi' ? +s.value : s.value;
      if (degisimSayisi() > BASAMAKLAR[no].hata) { d[i] = eski; D.mesaj = ['uyari', 'En çok ' + BASAMAKLAR[no].hata + ' değişiklik yapabilirsin. Önce bir değişikliğini geri al.']; } else D.mesaj = null;
      ciz();
    });
    return s;
  }

  function yaz(ust, metin) { ust.appendChild(e('span', {}, metin)); }
  function ifadeCiz(ust, d, i) {
    var x = d[i];
    if (typeof x === 'number') ust.appendChild(parcaSecimi(d, i));
    else if (typeof x === 'string') ust.appendChild(e('b', { class: 'ha-ad' }, x));
    else { ifadeCiz(ust, x, 1); ust.appendChild(parcaSecimi(x, 0)); ifadeCiz(ust, x, 2); }
  }
  function kosulCiz(ust, k) {
    if (k[0] === 've' || k[0] === 'veya') { kosulCiz(ust, k[1]); ust.appendChild(parcaSecimi(k, 0)); kosulCiz(ust, k[2]); return; }
    ifadeCiz(ust, k, 1); ust.appendChild(parcaSecimi(k, 0)); ifadeCiz(ust, k, 2);
  }

  function programCiz(dizi) {
    var l = e('ol', { class: 'ha-blok' });
    dizi.forEach(function (s, i) {
      var li = e('li', { class: 'ha-' + s[0] }), satir = e('div', { class: 'ha-satir' });
      if (s[0] === 'ata') { satir.appendChild(e('b', { class: 'ha-ad' }, s[1])); yaz(satir, '←'); ifadeCiz(satir, s, 2); }
      else if (s[0] === 'yaz') { yaz(satir, 'ekrana yaz:'); ifadeCiz(satir, s, 1); }
      else if (s[0] === 'eger') { yaz(satir, 'eğer'); kosulCiz(satir, s[1]); yaz(satir, 'ise'); }
      else {
        yaz(satir, 'döngü:'); satir.appendChild(e('b', { class: 'ha-ad' }, s[1])); yaz(satir, '←'); ifadeCiz(satir, s, 2);
        yaz(satir, '; devam:'); satir.appendChild(e('b', { class: 'ha-ad' }, s[1])); satir.appendChild(parcaSecimi(s, 3)); ifadeCiz(satir, s, 4);
      }
      if (BASAMAKLAR[no].tasima && D.asama === 2 && dizi.length > 1 && s[0] !== 'yaz') {
        var tasi = e('span', { class: 'ha-tasi' });
        [[-1, '▲', 'Yukarı taşı'], [1, '▼', 'Aşağı taşı']].forEach(function (y) {
          var j = i + y[0];
          var b = dugme(y[1], 'ha-ok', function () {
            takas(dizi, Math.min(i, j));
            if (degisimSayisi() > BASAMAKLAR[no].hata) { takas(dizi, Math.min(i, j)); D.mesaj = ['uyari', 'En çok ' + BASAMAKLAR[no].hata + ' değişiklik yapabilirsin. Önce bir değişikliğini geri al.']; } else D.mesaj = null;
            ciz();
          });
          b.setAttribute('aria-label', y[2]);
          b.disabled = j < 0 || j >= dizi.length || dizi[j][0] === 'yaz';
          tasi.appendChild(b);
        });
        satir.appendChild(tasi);
      }
      li.appendChild(satir);
      if (s[0] === 'eger') {
        li.appendChild(programCiz(s[2]));
        if (s[3].length) ekle(li, e('div', { class: 'ha-satir ha-yoksa' }, 'değilse'), programCiz(s[3]));
      } else if (s[0] === 'dongu') {
        ekle(li, programCiz(s[5]), e('div', { class: 'ha-satir ha-yoksa' }, 'tur sonunda ' + s[1] + ' 1 artar'));
      }
      l.appendChild(li);
    });
    return l;
  }

  function girdiYazi(g) {
    return D.k.vaka.girdi(D.k.c).map(function (x) { return x[1] + ' = ' + g[x[0]]; }).join(', ');
  }

  function sina(alanlar, tahmin) {
    var g = {}, hata = null;
    D.k.vaka.girdi(D.k.c).forEach(function (x, i) {
      var t = alanlar[i].value.trim(), v = Number(t);
      if (t === '' || v !== Math.floor(v) || v < x[2] || v > x[3]) hata = x[1] + ' için ' + x[2] + ' ile ' + x[3] + ' arasında bir tam sayı yaz.';
      g[x[0]] = v;
    });
    var bek = tahmin.value.trim();
    if (!hata && (bek === '' || Number(bek) !== Math.floor(Number(bek)))) hata = 'Kurala göre doğru sonucu da yaz.';
    D.taslak = alanlar.map(function (a) { return a.value; });
    if (hata) { D.mesaj = ['uyari', hata]; ciz(); return; }
    var dogru = D.k.vaka.beklenen(D.k.c, g), cikan = calistir(D.k.bozuk, g);
    if (Number(bek) !== dogru) {
      D.yakala--;
      D.kayitlar.push([girdiYazi(g), bek, '?', 'Hesabın tutmadı']);
      D.mesaj = ['yanlis', 'Kurala göre doğru sonuç ' + bek + ' değil. Kuralı bir daha oku ve adım adım hesapla.'];
    } else if (cikan === dogru) {
      D.yakala--;
      D.kayitlar.push([girdiYazi(g), bek, String(cikan), 'Hata görünmedi']);
      D.mesaj = ['uyari', 'Program bu girdide doğru çalıştı. Kararın değiştiği sınırları düşünüp başka girdi seç.'];
    } else {
      D.asama = 2;
      D.yakalanan = g;
      D.kayitlar.push([girdiYazi(g), bek, cikan === null ? 'durmadı' : String(cikan), 'Hata yakalandı']);
      D.mesaj = ['dogru', 'Hatayı yakaladın! Şimdi programda ' + BASAMAKLAR[no].hata + ' değişiklik yaparak onar.'];
    }
    D.taslak = null;
    ciz();
  }

  function onar() {
    if (!degisimSayisi()) { D.mesaj = ['uyari', 'Henüz bir değişiklik yapmadın.']; ciz(); return; }
    var k = D.k, o = karsiOrnek(k.vaka, k.c, D.prog, k.girdiler);
    if (!o) {
      D.asama = 3;
      var bos = YAKALA_HAK - D.yakala + (ONAR_HAK - D.onar);
      D.yildiz = bos === 0 ? 3 : bos <= 2 ? 2 : 1;
      if (D.yildiz > (kayit[no] || 0)) { kayit[no] = D.yildiz; try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (x) {} }
      D.mesaj = null;
    } else {
      D.onar--;
      D.mesaj = ['yanlis', 'Olmadı: ' + girdiYazi(o) + ' girildiğinde program hâlâ yanlış sonuç veriyor.'];
      if (!D.onar) D.asama = 4;
    }
    ciz();
  }

  function izTablosu() {
    var iz = [], s = calistir(D.k.bozuk, D.yakalanan, iz);
    var d = e('details', { class: 'ha-iz' });
    d.appendChild(e('summary', {}, 'İzleme tablosu: hatalı program ' + girdiYazi(D.yakalanan) + ' için ne yaptı?'));
    var l = e('ol');
    iz.forEach(function (a) { l.appendChild(e('li', {}, a[0] + ' ← ' + a[1])); });
    l.appendChild(e('li', {}, s === null ? 'program durmadı' : 'ekrana yaz: ' + s));
    d.appendChild(l);
    return d;
  }

  function ciz() {
    var b = BASAMAKLAR[no], k = D.k;
    var tas = D.taslak;
    kok.textContent = '';

    var secim = e('div', { class: 'ha-secim' });
    BASAMAKLAR.forEach(function (x, i) {
      var d = dugme('', 'ha-no' + (i === no ? ' aktif' : '') + (kayit[i] ? ' cozuldu' : ''), function () { no = i; yeniVaka(); });
      d.setAttribute('aria-label', (i + 1) + '. basamak: ' + x.ad);
      if (i === no) d.setAttribute('aria-current', 'true');
      ekle(d, e('span', {}, String(i + 1)), e('small', {}, kayit[i] ? yildiz(kayit[i]) : '·'));
      secim.appendChild(d);
    });

    var kural = e('ul', { class: 'ha-kural' });
    k.vaka.kural(k.c).forEach(function (t) { kural.appendChild(e('li', {}, t)); });

    var sol = e('div', { class: 'ha-sol' });
    ekle(sol, e('h3', {}, '📋 Kural'), kural,
      e('p', { class: 'ha-girdi' }, 'Girdi: ' + k.vaka.girdi(k.c).map(function (x) { return x[0] + ': ' + x[1] + ' (' + x[2] + '–' + x[3] + ')'; }).join(', ') + '. Çıktı: ' + k.vaka.sonuc + '.'),
      e('h3', {}, D.asama === 1 ? '🧩 Program (hatalı)' : '🧩 Program'),
      ekle(e('div', { class: 'ha-program' + (D.asama === 2 ? ' acik' : '') }), programCiz(D.prog)));

    var sag = e('div', { class: 'ha-sag' });
    if (D.asama === 1) {
      ekle(sag, e('h3', {}, '1. Hatayı yakala'), e('p', {}, 'Programın yanlış sonuç vereceği bir girdi seç. Doğru sonucu kurala göre sen hesapla.'));
      var form = e('form', { class: 'ha-form' }), alanlar = [];
      k.vaka.girdi(k.c).forEach(function (x, i) {
        var a = e('input', { type: 'number', inputmode: 'numeric', min: x[2], max: x[3], step: 1 });
        if (tas) a.value = tas[i];
        alanlar.push(a);
        form.appendChild(ekle(e('label', {}, x[1]), a));
      });
      var tah = e('input', { type: 'number', inputmode: 'numeric', step: 1 });
      form.appendChild(ekle(e('label', {}, 'Doğru sonuç ne olmalı? — ' + k.vaka.sonuc), tah));
      form.appendChild(e('button', { type: 'submit', class: 'ha-btn ha-ana' }, '🔎 Programı sına'));
      form.addEventListener('submit', function (ev) { ev.preventDefault(); if (D.yakala > 0) sina(alanlar, tah); });
      if (D.yakala > 0) sag.appendChild(form);
      sag.appendChild(e('p', { class: 'ha-hak' }, 'Sınama hakkı: ' + haklar(D.yakala, YAKALA_HAK)));
    } else if (D.asama === 2) {
      ekle(sag, e('h3', {}, '2. Programı onar'), e('p', {}, 'Programdaki renkli kutulardan ' + (b.tasima ? 've ▲▼ düğmeleriyle ' : '') + 'tam gereken yeri değiştir. En çok ' + b.hata + ' değişiklik: ' + degisimSayisi() + '/' + b.hata + '.'),
        ekle(e('div', { class: 'ha-kontrol' }),
          dugme('🛠️ Onarımı sına', 'ha-btn ha-ana', onar),
          dugme('↩ Geri al', 'ha-btn', function () {
            D.diziListe.forEach(function (d, i) { Array.prototype.splice.apply(d, [0, d.length].concat(D.ilkSira[i])); });
            D.parcaListe.forEach(function (p, i) { p.d[p.i] = D.ilkParca[i]; });
            D.mesaj = null; ciz();
          })),
        e('p', { class: 'ha-hak' }, 'Onarım hakkı: ' + haklar(D.onar, ONAR_HAK)));
    }

    var durum = e('div', { class: 'ha-durum' + (D.mesaj ? ' ' + D.mesaj[0] : ''), 'aria-live': 'polite' });
    if (D.mesaj) durum.textContent = D.mesaj[1];
    if (D.asama === 3) {
      durum.className = 'ha-durum dogru';
      ekle(durum, e('strong', {}, '🎉 Program onarıldı! ' + yildiz(D.yildiz)), e('p', {}, 'Bütün girdilerde doğru çalışıyor.'),
        no + 1 < BASAMAKLAR.length ? dugme('Sonraki basamak ›', 'ha-btn ha-ana', function () { no++; yeniVaka(); }) : null,
        dugme('🔄 Yeni vaka', 'ha-btn', yeniVaka));
    } else if (D.asama === 4 || (D.asama === 1 && !D.yakala)) {
      ekle(durum, e('p', {}, 'Hakkın bitti. Yeni vakada sayılar ve hata değişir.'), dugme('🔄 Yeni vaka', 'ha-btn ha-ana', yeniVaka));
      durum.className = 'ha-durum yanlis';
    }
    sag.appendChild(durum);

    if (D.kayitlar.length) {
      var t = e('table', { class: 'ha-tablo' }), bas = e('tr');
      ['Girdi', 'Beklenen', 'Program', 'Sonuç'].forEach(function (x) { bas.appendChild(e('th', {}, x)); });
      t.appendChild(bas);
      D.kayitlar.forEach(function (s) {
        var tr = e('tr');
        s.forEach(function (x) { tr.appendChild(e('td', {}, x)); });
        t.appendChild(tr);
      });
      sag.appendChild(ekle(e('div', { class: 'ha-kaydir' }), t));
    }
    if (D.yakalanan) sag.appendChild(izTablosu());

    ekle(kok, secim, e('h2', { class: 'ha-baslik' }, (no + 1) + '. ' + b.ad + ' — ' + k.vaka.ad), e('p', { class: 'ha-not' }, b.not),
      ekle(e('div', { class: 'ha-alan' }), sol, sag));
  }

  yeniVaka();
})(typeof window !== 'undefined' ? window : this);
