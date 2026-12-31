// Sözel Mantık Dedektifi (8. sınıf Türkçe: görsel okuma ve sözel mantık). Bulmacalar: mantik-veri.js
(function (w) {
  'use strict';
  var GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
  var BASLIK = ['Öğrenci', 'Kitap', 'Kapak rengi'];

  // d[tür][sıra] = gün numarası
  function saglanir(c, d) {
    if (c.t === 'yalniz') return saglanir(c.p, d) !== saglanir(c.q, d);
    function g(o) { return d[o[0]][o[1]]; }
    var x = g(c.x);
    switch (c.t) {
      case 'yer': return x === c.g;
      case 'degil': return x !== c.g;
      case 'ya': return x === c.g || x === c.h;
      case 'once': return x < g(c.y);
      case 'hemen': return x + 1 === g(c.y);
      case 'komsu': return Math.abs(x - g(c.y)) === 1;
      case 'kdegil': return Math.abs(x - g(c.y)) > 1;
      case 'ara': return Math.abs(x - g(c.y)) === 2;
      case 'ortada': return g(c.y) < x && x < g(c.z);
      case 'es': return x === g(c.y);
      case 'farkli': return x !== g(c.y);
    }
    throw new Error('bilinmeyen ipucu: ' + c.t);
  }

  var MD = { saglanir: saglanir };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MD; return; }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e, VERI = w.MD_VERI;

  var BASAMAK = [
    ['İlk iz', 'Dört öğrenci, dört gün. Hiçbir ipucu tek başına cevabı vermez: ipuçlarını birleştir.'],
    ['Beş gün', 'Beş öğrenci, beş gün. «Hemen önce», «daha önce» ve «arasında bir gün» ayrımına dikkat et.'],
    ['İki bilinmeyen', 'Artık yalnız gün değil, kitap da bilinmiyor. Kitaptan söz eden ipucu kişiyi de anlatır.'],
    ['Büyük tablo', 'Beş öğrenci, beş kitap. Kesin bilgiden başla, «değildir» bilgisini kâğıda işaretle.'],
    ['Çifte bilgi', 'Bazı ipuçlarında iki bilgiden yalnız biri doğru: iki olasılığı da dene.'],
    ['Üç bilinmeyen', 'Gün, kitap ve kapak rengi: kâğıt kalem kullan.'],
    ['Usta dedektif', 'Üç bilinmeyen ve çifte bilgiler. Bir varsayım yap, çelişki çıkarsa geri dön.']
  ];
  var SEVIYELER = VERI.map(function (havuz, i) {
    return { ad: BASAMAK[i][0], gorev: BASAMAK[i][1], bulmacalar: havuz };
  });

  function kur(g, i, api) {
    var b, secim, bitti, secmeler;
    var kok = e('div', { class: 'mz md' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var giris = e('div', { class: 'mz-hedef' });
    var ipuclari = e('ol', { class: 'md-ipucu' });
    var tablo = e('div', { class: 'md-tablo' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [giris, ipuclari, tablo, ui.haklar, dugmeler, ui.bildirim].forEach(function (x) { kok.appendChild(x); });
    var bak = ui.dugme('🔍 Yerleşimi denetle', 'btn btn-yesil', denetle);
    dugmeler.appendChild(bak);
    dugmeler.appendChild(ui.dugme('🧹 Tabloyu temizle', 'oy-arac', function () { if (!bitti) { bosalt(); ui.soyle(''); } }));

    function yeni() {
      b = MZ.sirala(g); bitti = false; ui.kalan = MZ.HAK; ui.haklarCiz('Denetleme hakkı'); ui.soyle('');
      giris.innerHTML = '<p>' + b.n + ' öğrencinin her biri ' + GUNLER.slice(0, b.n).join(', ').toLocaleLowerCase('tr') +
        ' günlerinden <b>ayrı birinde</b> kütüphaneye gitmiştir.' +
        (b.ad.length > 1 ? ' Her biri <b>farklı</b> bir kitap almıştır.' : '') +
        (b.ad.length > 2 ? ' Kitapların kapak renkleri de <b>farklıdır</b>.' : '') +
        '</p><p>İpuçlarının hepsi doğrudur. Okuduğun ipucuna dokunup işaretleyebilirsin.</p>';
      ipuclari.innerHTML = '';
      b.ipucu.forEach(function (c) {
        var li = e('li'), d = ui.dugme(c.m, 'md-satir', function () {
          d.setAttribute('aria-pressed', d.classList.toggle('isaretli'));
        });
        d.setAttribute('aria-pressed', 'false');
        li.appendChild(d); ipuclari.appendChild(li);
      });
      tabloKur();
      bak.disabled = false;
    }

    function tabloKur() {
      tablo.innerHTML = '';
      secim = b.ad.map(function () { return []; });
      secmeler = b.ad.map(function () { return []; });
      tablo.style.setProperty('--gun', b.n);
      for (var gun = 0; gun < b.n; gun++) {
        var kart = e('fieldset', { class: 'md-gun' });
        kart.appendChild(e('legend', {}, GUNLER[gun]));
        b.ad.forEach(function (liste, k) { kart.appendChild(kutu(liste, k, gun)); });
        tablo.appendChild(kart);
      }
    }

    function kutu(liste, k, gun) {
      var et = e('label');
      et.appendChild(e('span', {}, BASLIK[k]));
      var s = e('select', { 'aria-label': GUNLER[gun] + ' – ' + BASLIK[k] });
      s.appendChild(e('option', { value: '' }, '—'));
      liste.forEach(function (ad, n) { s.appendChild(e('option', { value: n }, ad)); });
      s.addEventListener('change', function () {
        if (bitti) return;
        // aynı seçim başka bir günde varsa oradan kaldır
        secmeler[k].forEach(function (o) { if (o !== s && o.value !== '' && o.value === s.value) o.value = ''; });
        ui.soyle('');
      });
      secmeler[k][gun] = s;
      et.appendChild(s);
      return et;
    }

    function bosalt() { secmeler.forEach(function (l) { l.forEach(function (s) { s.value = ''; }); }); }

    function cozumYazisi() {
      var satir = [];
      for (var gun = 0; gun < b.n; gun++) {
        satir.push('<b>' + GUNLER[gun] + ':</b> ' + b.ad.map(function (liste, k) { return liste[b.cozum[k].indexOf(gun)]; }).join(' · '));
      }
      return satir.join('<br>');
    }

    function denetle() {
      if (bitti || !ui.kalan) return;
      var d = b.ad.map(function () { return []; }), eksik = false;
      secmeler.forEach(function (l, k) {
        l.forEach(function (s, gun) { if (s.value === '') eksik = true; else d[k][+s.value] = gun; });
      });
      if (eksik) { ui.soyle('Önce tablodaki bütün kutuları doldur. Hakkın eksilmedi.', 'yanlis'); return; }
      var yanlis = b.ipucu.filter(function (c) { return !saglanir(c, d); }).length;
      if (!yanlis) {
        bitti = true; bak.disabled = true;
        secmeler.forEach(function (l) { l.forEach(function (s) { s.disabled = true; }); });
        ui.soyle('✅ Bütün ipuçları sağlanıyor.', 'dogru');
        api.bitir('🎉 Dosya çözüldü!', 'Bu ipuçlarına uyan tek yerleşim budur. Kesin bilgiden başlayıp olasılıkları eleyerek ' +
          'ulaştığın sonuç, sözel mantık sorularının da yoludur.');
        return;
      }
      ui.soyle('Yerleşimin <b>' + yanlis + ' ipucuyla</b> çelişiyor. Hangisi olduğunu sen bul.', 'yanlis');
      if (ui.harca(yeni, 'Denetleme hakkı')) {
        bitti = true; bak.disabled = true;
        var c = e('p', { html: 'Bu dosyanın çözümü:<br>' + cozumYazisi() });
        ui.bildirim.appendChild(c);
      }
    }

    yeni();
  }

  OY.oyun({ anahtar: 'turkce-mantik-dedektifi-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
