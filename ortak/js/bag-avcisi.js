// Bağ Avcısı (ortaokul Din Kültürü): karışık kartlardaki gizli dörtlüleri bul. Veri: bag-veri.js
(function (w) {
  'use strict';

  // aile: 'ayri' her grup başka aileden, 'ikili' iki grup aynı aileden, 'tek' hepsi en çok iki aileden
  var BASAMAK = [
    { ad: 'Üç bağ', grup: 3, aile: 'ayri', hata: 4, davetsiz: 0, ipucu: true,
      gorev: '12 kartta 3 gizli dörtlü var. Dörder kart seç ve bağı denetle.' },
    { ad: 'Dört bağ', grup: 4, aile: 'ayri', hata: 4, davetsiz: 0, ipucu: true,
      gorev: '16 kart, 4 dörtlü. Önce emin olduğun dörtlüden başla.' },
    { ad: 'Akraba konular', grup: 4, aile: 'ikili', hata: 4, davetsiz: 0, ipucu: true,
      gorev: 'Dörtlülerden bazıları aynı konu alanından: benzer görünen kartları ayır.' },
    { ad: 'Aynı alan', grup: 4, aile: 'tek', hata: 3, davetsiz: 0, ipucu: true,
      gorev: 'Bütün kartlar birbirine yakın konulardan. 3 yanlış hakkın var.' },
    { ad: 'Davetsiz kartlar', grup: 4, aile: 'ikili', hata: 3, davetsiz: 3, ipucu: false,
      gorev: '19 kartın 3’ü hiçbir dörtlüye girmiyor. «Bir kart yanlış» uyarısı da yok.' },
    { ad: 'Bağ ustası', grup: 5, aile: 'tek', hata: 3, davetsiz: 3, ipucu: false,
      gorev: '23 kart: 5 yakın dörtlü ve 3 davetsiz. 3 yanlış hakkın var.' }
  ];

  function karistir(a, r) {
    var s = a.slice();
    for (var i = s.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }

  function cakisir(V, a, b) {
    return V.cakisan.some(function (c) { return (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a); });
  }

  function uygunAileler(secilen, kural) {
    var say = {};
    secilen.forEach(function (g) { say[g.aile] = (say[g.aile] || 0) + 1; });
    var sayilar = Object.keys(say).map(function (k) { return say[k]; });
    if (kural === 'ayri') return sayilar.every(function (n) { return n === 1; });
    if (kural === 'tek') return sayilar.length <= 2;
    return sayilar.some(function (n) { return n >= 2; });
  }

  // Bulmaca: { gruplar: [{id, ad, kart:[4]}], davetsiz: [kart], kartlar: [karışık] }
  function uret(V, s, r) {
    r = r || Math.random;
    for (var deneme = 0; deneme < 2000; deneme++) {
      var secilen = [];
      var aday = karistir(V.gruplar, r);
      if (s.aile === 'tek') {
        var aileler = karistir(V.gruplar.map(function (g) { return g.aile; })
          .filter(function (a, i, l) { return l.indexOf(a) === i; }), r).slice(0, 2);
        aday = aday.filter(function (g) { return aileler.indexOf(g.aile) >= 0; });
      }
      for (var i = 0; i < aday.length && secilen.length < s.grup; i++) {
        var g = aday[i];
        if (secilen.some(function (x) { return cakisir(V, x.id, g.id); })) continue;
        if (s.aile === 'ayri' && secilen.some(function (x) { return x.aile === g.aile; })) continue;
        secilen.push(g);
      }
      if (secilen.length < s.grup || !uygunAileler(secilen, s.aile)) continue;
      var gruplar = secilen.map(function (x) { return { id: x.id, ad: x.ad, kart: karistir(x.kart, r).slice(0, 4) }; });
      var davetsiz = [];
      if (s.davetsiz) {
        // Davetsizler: seçilen hiçbir grupla çakışmayan, farklı gruplardan birer kart (aynı ailelerden)
        var disari = karistir(V.gruplar.filter(function (x) {
          return !secilen.some(function (y) { return y.id === x.id || cakisir(V, x.id, y.id); }) &&
            secilen.some(function (y) { return y.aile === x.aile; });
        }), r).slice(0, s.davetsiz);
        if (disari.length < s.davetsiz) continue;
        davetsiz = disari.map(function (x) { return karistir(x.kart, r)[0]; });
      }
      var kartlar = davetsiz.slice();
      gruplar.forEach(function (x) { kartlar = kartlar.concat(x.kart); });
      if (kartlar.some(function (k, n) { return kartlar.indexOf(k) !== n; })) continue;
      return { gruplar: gruplar, davetsiz: davetsiz, kartlar: karistir(kartlar, r) };
    }
    throw new Error('bulmaca üretilemedi');
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { uret: uret, BASAMAK: BASAMAK, cakisir: cakisir };
    return;
  }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e, V = w.BA_VERI;
  if (!V || !OY) return;

  function kur(g, i, api) {
    var b, secili, bulunan, kalanHata, denenen, bitti;
    var kok = e('div', { class: 'mz ba-din' });
    api.alan.appendChild(kok);
    var bulunanlar = e('div', { class: 'bd-bulunan' });
    var izgara = e('div', { class: 'bd-izgara', role: 'group', 'aria-label': 'Kartlar' });
    var haklar = e('div', { class: 'mz-hak', 'aria-live': 'polite' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    var bildirim = e('div', { class: 'mz-bildirim', 'aria-live': 'polite' });
    [bulunanlar, izgara, haklar, dugmeler, bildirim].forEach(function (x) { kok.appendChild(x); });

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }
    var bak = dugme('🔗 Bağı denetle', 'btn btn-yesil', denetle);
    var sil = dugme('🧹 Seçimi bırak', 'oy-arac', function () { secili = []; soyle(''); ciz(); });
    var yeniD = dugme('🔄 Yeni bulmaca', 'oy-arac', function () { yeni(); });
    [bak, sil, yeniD].forEach(function (x) { dugmeler.appendChild(x); });

    function soyle(html, tur) {
      bildirim.className = 'mz-bildirim' + (html ? ' ' + tur : '');
      bildirim.innerHTML = html || '';
    }

    function yeni() {
      b = uret(V, g); secili = []; bulunan = []; denenen = []; kalanHata = g.hata; bitti = false;
      soyle(''); ciz();
    }

    function ciz(odak) {
      bulunanlar.innerHTML = ''; izgara.innerHTML = '';
      bulunan.forEach(function (x, n) {
        var k = e('div', { class: 'bd-grup bd-renk' + (n % 5) });
        k.appendChild(e('b', {}, x.ad));
        k.appendChild(e('span', {}, x.kart.join(' · ')));
        bulunanlar.appendChild(k);
      });
      var kalan = b.kartlar.filter(function (c) { return !bulunan.some(function (x) { return x.kart.indexOf(c) >= 0; }); });
      if (!bitti) {
        kalan.forEach(function (c) {
          var sec = secili.indexOf(c) >= 0;
          var d = dugme(c, 'bd-kart' + (sec ? ' secili' : ''), function () {
            var n = secili.indexOf(c);
            if (n >= 0) secili.splice(n, 1);
            else if (secili.length < 4) secili.push(c);
            else { soyle('Bir seferde en çok 4 kart seçilir. Önce birini bırak.', 'yanlis'); return; }
            soyle(''); ciz(c);
          });
          d.setAttribute('aria-pressed', sec ? 'true' : 'false');
          izgara.appendChild(d);
          if (c === odak) d.focus({ preventScroll: true });
        });
      }
      var s = '';
      for (var h = 0; h < g.hata; h++) s += h < kalanHata ? '●' : '○';
      haklar.innerHTML = 'Yanlış hakkı: <b aria-label="' + kalanHata + ' hak kaldı">' + s + '</b> · Seçili: ' + secili.length + '/4';
      haklar.style.display = bitti ? 'none' : '';
      bak.disabled = bitti || secili.length !== 4;
      sil.disabled = bitti || !secili.length;
    }

    function cozum() {
      var kalan = b.gruplar.filter(function (x) { return bulunan.indexOf(x) < 0; });
      return kalan.map(function (x) { return '<b>' + x.ad + ':</b> ' + x.kart.join(' · '); })
        .concat(b.davetsiz.length ? ['<b>Davetsiz kartlar:</b> ' + b.davetsiz.join(' · ')] : []).join('<br>');
    }

    function denetle() {
      if (bitti || secili.length !== 4) return;
      var anahtar = secili.slice().sort().join('|');
      if (denenen.indexOf(anahtar) >= 0) { soyle('Bu dörtlüyü zaten denedin. Hakkın eksilmedi.', 'yanlis'); return; }
      denenen.push(anahtar);
      var enCok = 0, bulan = null;
      b.gruplar.forEach(function (x) {
        var n = secili.filter(function (c) { return x.kart.indexOf(c) >= 0; }).length;
        if (n > enCok) { enCok = n; bulan = x; }
      });
      if (enCok === 4) {
        bulunan.push(bulan); secili = [];
        if (bulunan.length === b.gruplar.length) {
          bitti = true; ciz();
          soyle('✅ Bütün bağlar bulundu.' + (b.davetsiz.length ? ' Davetsiz kartlar: ' + b.davetsiz.join(' · ') : ''), 'dogru');
          api.bitir('🎉 Bağların hepsini çözdün!', 'Her dörtlüdeki kartları birbirine bağlayan tek bir ortak başlık var. ' +
            'Başlıkları yüksek sesle söyleyip kartların neden oraya ait olduğunu açıkla.');
          return;
        }
        ciz(); soyle('✅ Doğru bağ: <b>' + bulan.ad + '</b>', 'dogru');
        return;
      }
      kalanHata--;
      if (!kalanHata) {
        bitti = true; secili = []; ciz();
        soyle('Hakkın bitti. Kalan bağlar:<br>' + cozum(), 'yanlis');
        var tekrar = dugme('🔄 Yeni bulmaca dene', 'btn btn-sari mz-yeni', yeni);
        bildirim.appendChild(e('br')); bildirim.appendChild(tekrar);
        return;
      }
      ciz();
      soyle(g.ipucu && enCok === 3 ? 'Çok yaklaştın: <b>bir kart</b> yanlış.' : 'Bu dört kart aynı bağda değil.', 'yanlis');
    }

    yeni();
  }

  OY.oyun({ anahtar: 'din-bag-avcisi-v1', gorevler: BASAMAK, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
