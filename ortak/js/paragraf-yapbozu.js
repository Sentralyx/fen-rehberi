// Paragraf Yapbozu (8. sınıf Türkçe: paragraf yapısı, akışı bozan cümle). Metinler: paragraf-veri.js
(function (w) {
  'use strict';
  var OY = w.OY, MZ = w.MZ, e = OY.e, V = w.PY_VERI;
  if (!V || !OY || !MZ) return;

  function tek(x) { return { paragraf: [x.c], bozan: x.b || null }; }
  function ikili(x, bozan) { return { paragraf: x.p, bozan: bozan ? x.b : null }; }

  var SEVIYELER = [
    { ad: 'Beş parça', gorev: 'Beş cümleyi anlamlı bir paragraf olacak sırayla diz. Her cümlenin neye bağlandığını bul.',
      bulmacalar: V.bes.map(tek) },
    { ad: 'Altı parça', gorev: 'Altı cümle: olayların sırasını ve «bu, onu, orada» gibi bağlayıcıları izle.',
      bulmacalar: V.alti.map(tek) },
    { ad: 'Davetsiz cümle', gorev: 'Cümlelerden biri akışı bozuyor. Onu dışarıda bırak, kalan beşini sırala.',
      bulmacalar: V.besB.map(tek) },
    { ad: 'Uzun ve davetsiz', gorev: 'Yedi cümle var; biri paragrafa ait değil. Kalan altısını sırala.',
      bulmacalar: V.altiB.map(tek) },
    { ad: 'İki paragraf', gorev: 'İki ayrı paragrafın cümleleri karıştı. Her birine dörder cümle yerleştir ve sırala.',
      bulmacalar: V.ikili.slice(0, 4).map(function (x) { return ikili(x, false); }) },
    { ad: 'Büyük karmaşa', gorev: 'İki paragraf karıştı, araya bir de davetsiz cümle girdi. Dörder cümlelik iki paragraf kur.',
      bulmacalar: V.ikili.slice(4).map(function (x) { return ikili(x, true); }) }
  ];

  function kur(g, i, api) {
    var b, listeler, sira, bitti;
    var kok = e('div', { class: 'mz py' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var havuz = e('div', { class: 'py-havuz', role: 'group', 'aria-label': 'Karışık cümleler' });
    var dizilis = e('div', { class: 'py-dizilis' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [havuz, dizilis, ui.haklar, dugmeler, ui.bildirim].forEach(function (x) { kok.appendChild(x); });
    var bak = ui.dugme('🔍 Bağlantıları denetle', 'btn btn-yesil', denetle);
    dugmeler.appendChild(bak);
    dugmeler.appendChild(ui.dugme('🧹 Hepsini geri al', 'oy-arac', function () {
      if (!bitti) { listeler = b.paragraf.map(function () { return []; }); ui.soyle(''); ciz(); }
    }));

    function yeni() {
      b = MZ.sirala(g); bitti = false; ui.kalan = MZ.HAK; ui.haklarCiz('Denetleme hakkı'); ui.soyle('');
      var hepsi = [].concat.apply([], b.paragraf);
      if (b.bozan) hepsi.push(b.bozan);
      sira = OY.karistir(hepsi);
      // hazır sıralı gelmesin
      while (sira[0] === b.paragraf[0][0] && sira[1] === b.paragraf[0][1]) sira = OY.karistir(hepsi);
      listeler = b.paragraf.map(function () { return []; });
      ciz();
    }

    function ad(k) { return b.paragraf.length > 1 ? (k + 1) + '. paragraf' : 'Paragrafın'; }

    function ciz() {
      var cift = b.paragraf.length > 1;
      havuz.innerHTML = ''; dizilis.innerHTML = '';
      var kalan = sira.filter(function (c) { return !listeler.some(function (l) { return l.indexOf(c) >= 0; }); });
      havuz.appendChild(e('p', { class: 'py-baslik' }, kalan.length ? 'Karışık cümleler' : 'Bütün cümleleri yerleştirdin.'));
      kalan.forEach(function (c) {
        if (!cift) {
          var d = ui.dugme(c, 'py-cumle', function () { ekle(0, c); });
          havuz.appendChild(d);
          return;
        }
        var kart = e('div', { class: 'py-cumle' });
        kart.appendChild(e('span', {}, c));
        var alt = e('span', { class: 'py-ekle' });
        listeler.forEach(function (l, k) {
          var d = ui.dugme('➕ ' + (k + 1) + '. paragraf', 'oy-arac', function () { ekle(k, c); });
          d.disabled = l.length >= b.paragraf[k].length;
          alt.appendChild(d);
        });
        kart.appendChild(alt);
        havuz.appendChild(kart);
      });
      listeler.forEach(function (l, k) {
        var kutu = e('div', { class: 'py-kutu' });
        kutu.appendChild(e('p', { class: 'py-baslik' }, ad(k) + ' (' + l.length + '/' + b.paragraf[k].length + ')'));
        var ol = e('ol');
        l.forEach(function (c, n) {
          var li = e('li');
          li.appendChild(e('span', {}, c));
          var alt = e('span', { class: 'py-oklar' });
          [['↑', 'Yukarı taşı', function () { l.splice(n - 1, 0, l.splice(n, 1)[0]); }, n === 0],
           ['↓', 'Aşağı taşı', function () { l.splice(n + 1, 0, l.splice(n, 1)[0]); }, n === l.length - 1],
           ['✕', 'Geri al', function () { l.splice(n, 1); }, false]].forEach(function (x) {
            var d = ui.dugme(x[0], 'oy-arac', function () { if (bitti) return; x[2](); ui.soyle(''); ciz(); });
            d.setAttribute('aria-label', x[1]);
            d.disabled = x[3] || bitti;
            alt.appendChild(d);
          });
          li.appendChild(alt);
          ol.appendChild(li);
        });
        for (var bos = l.length; bos < b.paragraf[k].length; bos++) ol.appendChild(e('li', { class: 'py-bos' }, 'Boş'));
        kutu.appendChild(ol);
        dizilis.appendChild(kutu);
      });
      havuz.style.display = bitti ? 'none' : '';
      bak.disabled = bitti || !ui.kalan;
    }

    function ekle(k, c) {
      if (bitti || listeler[k].length >= b.paragraf[k].length) return;
      listeler[k].push(c); ui.soyle(''); ciz();
    }

    // Kurulan dizilişte doğru art arda çift sayısı; iki paragrafın yeri önemsizdir
    function baglanti() {
      var dogru = {};
      b.paragraf.forEach(function (p) { for (var n = 0; n + 1 < p.length; n++) dogru[p[n] + '|' + p[n + 1]] = 1; });
      var say = 0;
      listeler.forEach(function (l) { for (var n = 0; n + 1 < l.length; n++) if (dogru[l[n] + '|' + l[n + 1]]) say++; });
      return { say: say, toplam: Object.keys(dogru).length };
    }

    function cozumYazisi() {
      return b.paragraf.map(function (p, k) {
        return '<p>' + (b.paragraf.length > 1 ? '<b>' + (k + 1) + '. paragraf:</b> ' : '') + p.join(' ') + '</p>';
      }).join('') + (b.bozan ? '<p><b>Dışarıda kalan:</b> ' + b.bozan + '</p>' : '');
    }

    function denetle() {
      if (bitti || !ui.kalan) return;
      if (listeler.some(function (l, k) { return l.length < b.paragraf[k].length; })) {
        ui.soyle('Önce bütün boş satırları doldur. Hakkın eksilmedi.', 'yanlis'); return;
      }
      var s = baglanti();
      if (s.say === s.toplam) {
        bitti = true; ciz();
        ui.soyle('✅ ' + s.toplam + ' bağlantının hepsi doğru.' + (b.bozan ? ' Dışarıda bıraktığın cümle: «' + b.bozan + '»' : ''), 'dogru');
        api.bitir('🎉 Paragraf tamam!', 'Her cümle bir öncekine bir sözcükle, bir zamirle ya da olay sırasıyla bağlanır.' +
          (b.bozan ? ' Akışı bozan cümle aynı konudan söz etse de anlatılanların hiçbir adımına bağlanmaz.' : ''));
        return;
      }
      ui.soyle('<b>' + s.toplam + ' bağlantıdan ' + s.say + ' tanesi</b> doğru. Bağlantı: art arda gelen iki cümlenin doğru sırada olmasıdır.', 'yanlis');
      if (ui.harca(yeni, 'Denetleme hakkı')) {
        bitti = true; ciz();
        ui.bildirim.appendChild(e('div', { class: 'py-cozum', html: cozumYazisi() }));
      }
    }

    yeni();
  }

  OY.oyun({ anahtar: 'turkce-paragraf-yapbozu-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(window);
