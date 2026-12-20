// Zincir Ustası (ortaokul Din Kültürü): olayları sıraya diz, zincire ait olmayanı ayıkla. Veri: zincir-veri.js
(function (w) {
  'use strict';

  // iz: doğru yerdeki kartlar denetlemeden sonra işaretlenir mi
  var BASAMAK = [
    { ad: 'İlk halkalar', uzun: 5, davetsiz: 0, zincir: 1, iz: true,
      gorev: '5 kartı olduğu sırayla diz. Denetlemeden sonra doğru yerdeki kartlar işaretlenir.' },
    { ad: 'Altı halka', uzun: 6, davetsiz: 0, zincir: 1, iz: true,
      gorev: '6 kart, 3 denetleme hakkı. Doğru yerdeki kartlar yine işaretlenir.' },
    { ad: 'İzsiz zincir', uzun: 7, davetsiz: 0, zincir: 1, iz: false,
      gorev: '7 kart. Artık yalnız kaç kartın doğru yerde olduğu söylenir: hangisi olduğunu sen çıkar.' },
    { ad: 'Yabancı halka', uzun: 6, davetsiz: 2, zincir: 1, iz: false,
      gorev: '8 kartın 2’si bu zincire ait değil. Onları dışarıda bırak, kalan 6’sını sırala.' },
    { ad: 'Uzun zincir', uzun: 8, davetsiz: 2, zincir: 1, iz: false,
      gorev: '10 kart, 8 yer. 2 yabancı halka var.' },
    { ad: 'Çifte zincir', uzun: 5, davetsiz: 1, zincir: 2, iz: false,
      gorev: 'İki zincirin kartları karıştı, araya 1 yabancı kart da girdi. Her zincire 5 kart diz.' }
  ];

  function karistir(a, r) {
    var s = a.slice();
    for (var i = s.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }

  // Sırayı koruyan rastgele k olay
  function altKume(olay, k, r) {
    var sira = karistir(olay.map(function (_, i) { return i; }), r).slice(0, k).sort(function (a, b) { return a - b; });
    return sira.map(function (i) { return olay[i]; });
  }

  // Bulmaca: { zincirler: [{ad, dogru:[...]}], davetsiz: [...], kartlar: [karışık] }
  function uret(V, s, r) {
    r = r || Math.random;
    for (var deneme = 0; deneme < 500; deneme++) {
      var adaylar = karistir(V.filter(function (z) { return z.olay.length >= s.uzun; }), r);
      var secilen = [adaylar[0]];
      if (s.zincir === 2) {
        var ikinci = adaylar.filter(function (z) { return z.aile !== adaylar[0].aile; })[0];
        secilen.push(ikinci);
      }
      var aileler = secilen.map(function (z) { return z.aile; });
      var zincirler = secilen.map(function (z) { return { id: z.id, ad: z.ad, dogru: altKume(z.olay, s.uzun, r) }; });
      // yabancı kart: başka aileden; namaz adımları kıssalarda hemen belli olacağı için kullanılmaz
      var havuz = [];
      V.forEach(function (z) {
        if (z.id !== 'namaz' && aileler.indexOf(z.aile) < 0) havuz = havuz.concat(z.olay.filter(function (o) { return z.genel.indexOf(o) < 0; }));
      });
      var davetsiz = karistir(havuz, r).slice(0, s.davetsiz);
      var kartlar = davetsiz.slice();
      zincirler.forEach(function (z) { kartlar = kartlar.concat(z.dogru); });
      if (kartlar.some(function (k, n) { return kartlar.indexOf(k) !== n; })) continue;
      var karisik = karistir(kartlar, r);
      // ilk zincir hazır sırayla gelmesin
      if (karisik.slice(0, 2).join() === zincirler[0].dogru.slice(0, 2).join()) continue;
      return { zincirler: zincirler, davetsiz: davetsiz, kartlar: karisik };
    }
    throw new Error('bulmaca üretilemedi');
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { uret: uret, BASAMAK: BASAMAK }; return; }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e, V = w.ZU_VERI;
  if (!V || !OY || !MZ) return;

  function kur(g, i, api) {
    var b, listeler, izler, bitti, denenen;
    var kok = e('div', { class: 'mz zu' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var havuz = e('div', { class: 'zu-havuz', role: 'group', 'aria-label': 'Karışık kartlar' });
    var dizilis = e('div', { class: 'zu-dizilis' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [dizilis, havuz, ui.haklar, dugmeler, ui.bildirim].forEach(function (x) { kok.appendChild(x); });
    var bak = ui.dugme('✅ Zinciri denetle', 'btn btn-yesil', denetle);
    dugmeler.appendChild(bak);
    dugmeler.appendChild(ui.dugme('🧹 Hepsini geri al', 'oy-arac', function () {
      if (!bitti) { bosalt(); ui.soyle(''); ciz(); }
    }));
    dugmeler.appendChild(ui.dugme('🔄 Yeni zincir', 'oy-arac', function () { yeni(); }));

    function bosalt() { listeler = b.zincirler.map(function () { return []; }); izler = {}; }

    function yeni() {
      b = uret(V, g); bitti = false; denenen = []; ui.kalan = MZ.HAK; ui.haklarCiz('Denetleme hakkı'); ui.soyle('');
      bosalt(); ciz();
    }

    function ciz() {
      havuz.innerHTML = ''; dizilis.innerHTML = '';
      var cift = b.zincirler.length > 1;
      listeler.forEach(function (l, k) {
        var z = b.zincirler[k];
        var kutu = e('div', { class: 'zu-kutu' });
        kutu.appendChild(e('p', { class: 'zu-baslik' }, z.ad + ' (' + l.length + '/' + z.dogru.length + ') · en eski üstte'));
        var ol = e('ol');
        l.forEach(function (c, n) {
          var iz = izler[k + '|' + n] === c;
          var li = e('li', { class: iz ? 'zu-iz' : '' });
          li.appendChild(e('span', {}, (iz ? '✓ ' : '') + c));
          var alt = e('span', { class: 'zu-oklar' });
          [['↑', 'Yukarı taşı', function () { l.splice(n - 1, 0, l.splice(n, 1)[0]); }, n === 0],
           ['↓', 'Aşağı taşı', function () { l.splice(n + 1, 0, l.splice(n, 1)[0]); }, n === l.length - 1],
           ['✕', 'Geri al', function () { l.splice(n, 1); }, false]].forEach(function (x) {
            var d = ui.dugme(x[0], 'oy-arac', function () { if (bitti) return; x[2](); ui.soyle(''); ciz(); });
            d.setAttribute('aria-label', x[1] + ': ' + c);
            d.disabled = x[3] || bitti;
            alt.appendChild(d);
          });
          li.appendChild(alt);
          ol.appendChild(li);
        });
        for (var bos = l.length; bos < z.dogru.length; bos++) ol.appendChild(e('li', { class: 'zu-bos' }, 'Boş halka'));
        kutu.appendChild(ol);
        dizilis.appendChild(kutu);
      });
      var kalan = b.kartlar.filter(function (c) { return !listeler.some(function (l) { return l.indexOf(c) >= 0; }); });
      havuz.appendChild(e('p', { class: 'zu-baslik' }, kalan.length ? 'Kartlar (dokununca zincire eklenir)' : 'Kart kalmadı.'));
      kalan.forEach(function (c) {
        if (!cift) {
          var d = ui.dugme(c, 'zu-kart', function () { ekle(0, c); });
          d.disabled = bitti;
          havuz.appendChild(d);
          return;
        }
        var kart = e('div', { class: 'zu-kart' });
        kart.appendChild(e('span', {}, c));
        var alt = e('span', { class: 'zu-ekle' });
        listeler.forEach(function (l, k) {
          var d = ui.dugme('➕ ' + (k + 1) + '. zincir', 'oy-arac', function () { ekle(k, c); });
          d.disabled = bitti || l.length >= b.zincirler[k].dogru.length;
          alt.appendChild(d);
        });
        kart.appendChild(alt);
        havuz.appendChild(kart);
      });
      havuz.style.display = bitti ? 'none' : '';
      bak.disabled = bitti || !ui.kalan;
    }

    function ekle(k, c) {
      if (bitti) return;
      if (listeler[k].length >= b.zincirler[k].dogru.length) {
        ui.soyle('Bu zincirde boş halka kalmadı. Bir kartı ✕ ile geri al.', 'yanlis'); return;
      }
      listeler[k].push(c); ui.soyle(''); ciz();
    }

    function cozumYazisi() {
      return b.zincirler.map(function (z) { return '<p><b>' + z.ad + ':</b> ' + z.dogru.join(' → ') + '</p>'; }).join('') +
        (b.davetsiz.length ? '<p><b>Zincire ait olmayan:</b> ' + b.davetsiz.join(' · ') + '</p>' : '');
    }

    function denetle() {
      if (bitti || !ui.kalan) return;
      if (listeler.some(function (l, k) { return l.length < b.zincirler[k].dogru.length; })) {
        ui.soyle('Önce bütün boş halkaları doldur. Hakkın eksilmedi.', 'yanlis'); return;
      }
      var anahtar = JSON.stringify(listeler);
      if (denenen.indexOf(anahtar) >= 0) { ui.soyle('Bu dizilişi zaten denedin. Hakkın eksilmedi.', 'yanlis'); return; }
      denenen.push(anahtar);
      var dogru = 0, toplam = 0, yabanci = 0;
      listeler.forEach(function (l, k) {
        l.forEach(function (c, n) {
          toplam++;
          if (b.zincirler[k].dogru[n] === c) { dogru++; if (g.iz) izler[k + '|' + n] = c; }
          if (b.davetsiz.indexOf(c) >= 0) yabanci++;
        });
      });
      if (dogru === toplam) {
        bitti = true; ciz();
        ui.soyle('✅ ' + toplam + ' halkanın hepsi yerinde.' + (b.davetsiz.length ? ' Dışarıda bıraktığın: ' + b.davetsiz.join(' · ') : ''), 'dogru');
        api.bitir('🎉 Zincir tamam!', 'Her olay bir sonrakinin koşulunu hazırlar. Zinciri bir arkadaşına «önce … sonra …» diye anlat.');
        return;
      }
      ciz();
      ui.soyle('<b>' + toplam + ' halkadan ' + dogru + ' tanesi</b> doğru yerde.' +
        (yabanci && i === 3 ? ' Zincirinde yabancı bir kart var.' : ''), 'yanlis');
      if (ui.harca(yeni, 'Denetleme hakkı')) {
        bitti = true; ciz();
        ui.bildirim.appendChild(e('div', { class: 'zu-cozum', html: cozumYazisi() }));
      }
    }

    yeni();
  }

  OY.oyun({ anahtar: 'din-zincir-ustasi-v1', gorevler: BASAMAK, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
