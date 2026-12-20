// Haber Editörü: İngilizce haberi oku, cümleleri «Doğru / Yanlış / Metinde yok» diye ayır. Metinler: haber-veri.js
(function (w) {
  'use strict';
  var OY = w.OY, MZ = w.MZ, V = w.HE_VERI;
  if (!V || !OY || !MZ) return;
  var e = OY.e;
  var ADLAR = { D: 'Doğru', Y: 'Yanlış', B: 'Metinde yok' };
  var ADET = [5, 6, 6, 7, 8];
  var GOREV = [
    ['Çaylak editör', '5 cümle. Metne uyan «Doğru», metnin tersini söyleyen «Yanlış», metnin hiç söylemediği «Metinde yok».'],
    ['Saat ve sayı', '6 cümle. Bazıları için saat, gün ya da sayı hesaplaman gerekir.'],
    ['Kim neyi yeğliyor?', '6 cümle. Karşılaştırmaları ve tercihleri dikkatle birleştir.'],
    ['Zaman tuzağı', '7 cümle. Ne zaman oldu, hâlâ sürüyor mu, henüz olmadı mı?'],
    ['Baş editör', '8 cümle. Cevap tek bir satırda yazmaz; bilgileri birleştir, ama metinde olmayanı uydurma.']
  ];

  // Her türden en az bir cümle gelsin
  function sec(c, n) {
    var k = OY.karistir(c), r = [];
    ['D', 'Y', 'B'].forEach(function (t) { r.push(k.filter(function (x) { return x[0] === t; })[0]); });
    k.forEach(function (x) { if (r.length < n && r.indexOf(x) < 0) r.push(x); });
    return OY.karistir(r).map(function (x) { var p = x.split('|'); return { d: p[0], c: p[1], neden: p[2] }; });
  }

  var SEVIYELER = GOREV.map(function (g, i) { return { ad: g[0], gorev: g[1], bulmacalar: V[i] }; });

  function kur(g, i, api) {
    var m, liste, cevap, bitti;
    var kok = e('div', { class: 'mz he' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var haber = e('article', { class: 'he-haber', lang: 'en' });
    var maddeler = e('ol', { class: 'he-maddeler' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [haber, maddeler, ui.haklar, dugmeler, ui.bildirim].forEach(function (x) { kok.appendChild(x); });
    var bak = ui.dugme('📰 Yayına gönder', 'btn btn-yesil', denetle);
    dugmeler.appendChild(bak);
    dugmeler.appendChild(ui.dugme('➡️ Başka haber', 'oy-arac', yeni));

    function yeni() {
      m = MZ.sirala(g); liste = sec(m.c, ADET[i]); cevap = []; bitti = false;
      ui.kalan = MZ.HAK; ui.haklarCiz('Gönderme hakkı'); ui.soyle('');
      haber.innerHTML = '';
      haber.appendChild(e('h3', {}, m.baslik));
      haber.appendChild(e('p', {}, m.metin));
      ciz();
    }

    function ciz() {
      maddeler.innerHTML = '';
      liste.forEach(function (x, n) {
        var li = e('li');
        li.appendChild(e('span', { lang: 'en' }, x.c));
        var uclu = e('span', { class: 'he-sec', role: 'group', 'aria-label': (n + 1) + '. cümle' });
        ['D', 'Y', 'B'].forEach(function (t) {
          var d = ui.dugme(ADLAR[t], 'he-dugme' + (cevap[n] === t ? ' secili' : ''), function () {
            if (bitti) return;
            cevap[n] = t; ui.soyle(''); ciz();
          });
          d.setAttribute('aria-pressed', cevap[n] === t ? 'true' : 'false');
          d.disabled = bitti;
          uclu.appendChild(d);
        });
        li.appendChild(uclu);
        if (bitti) li.appendChild(e('p', { class: 'he-neden' + (cevap[n] === x.d ? '' : ' yanlisti') },
          'Cevap: ' + ADLAR[x.d] + '. ' + x.neden));
        maddeler.appendChild(li);
      });
      bak.disabled = bitti;
    }

    function denetle() {
      if (bitti) return;
      for (var k = 0; k < liste.length; k++) if (!cevap[k]) { ui.soyle('Önce her cümle için seçim yap. Hakkın eksilmedi.', 'yanlis'); return; }
      var say = liste.filter(function (x, n) { return cevap[n] === x.d; }).length;
      if (say === liste.length) {
        bitti = true; ciz();
        ui.soyle('✅ ' + say + ' cümlenin hepsi doğru. Gerekçeler cümlelerin altında.', 'dogru');
        api.bitir('🎉 Haber yayında!', 'Metnin söylediğini, tersini söylediğini ve hiç söylemediğini ayırdın.');
        return;
      }
      ui.soyle('<b>' + liste.length + ' cümlenin ' + say + ' tanesi</b> doğru. Hangileri olduğunu söylemiyorum.', 'yanlis');
      if (ui.harca(yeni, 'Gönderme hakkı')) { bitti = true; ciz(); }
    }

    yeni();
  }

  OY.oyun({ anahtar: 'ingilizce-haber-editoru-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(window);
