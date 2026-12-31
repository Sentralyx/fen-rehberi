// Prototip Atölyesi (ortaokul Teknoloji ve Tasarım): ölçüt ve sınırlılıkları karşılayan tasarımı kur,
// sınırlı sayıda prototip testiyle geliştir. Veri: prototip-veri.js
(function (w) {
  'use strict';

  // yuva: karar sayısı; sure: süre sınırı var mı; toplam: seçerken toplamlar görünür mü
  // geri: 'deger' (ölçüt + sayı), 'isaret' (yalnız ✓/✗), 'sayi' (yalnız kaç ölçüt tutmadı)
  // degisim: ilk başarılı prototipten sonra müşteri koşul değiştirir
  var BASAMAK = [
    { ad: 'İlk prototip', yuva: 4, sure: false, toplam: true, geri: 'deger', degisim: false, enCok: 2,
      gorev: '4 karar ver. İhtiyacı, bütçeyi ve kalite puanını birlikte karşıla. 3 prototip testin var.' },
    { ad: 'Süre de sınırlı', yuva: 4, sure: true, toplam: true, geri: 'deger', degisim: false, enCok: 2,
      gorev: 'Artık yapım süresi de sınırlı: ucuz olan yavaş, hızlı olan pahalı olabilir.' },
    { ad: 'Beş karar', yuva: 5, sure: true, toplam: true, geri: 'deger', degisim: false, enCok: 1,
      gorev: '5 karar ve yalnız tek doğru birleşim. Testten önce hesabını yap.' },
    { ad: 'Kendi hesabın', yuva: 5, sure: true, toplam: false, geri: 'isaret', degisim: false, enCok: 1,
      gorev: 'Toplamlar gösterilmiyor. Kâğıtta topla; test yalnız ölçütün tutup tutmadığını söyler.' },
    { ad: 'Müşteri fikir değiştirdi', yuva: 5, sure: true, toplam: true, geri: 'isaret', degisim: true, enCok: 1,
      gorev: 'Çalışan prototipi bulunca iş bitmiyor: koşullar değişecek ve en fazla 2 parçayı değiştirebileceksin.' },
    { ad: 'Usta atölyesi', yuva: 6, sure: true, toplam: false, geri: 'sayi', degisim: true, enCok: 1,
      gorev: '6 karar. Test yalnız kaç ölçütün tutmadığını söyler. Sonunda koşullar da değişecek.' }
  ];

  function karistir(a, r) {
    var s = a.slice();
    for (var i = s.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }
  function oyna(v, adim, n, alt, r) { return Math.max(alt, v + adim * (Math.floor(r() * (2 * n + 1)) - n)); }

  // Senaryodan bir atölye: parçaların sayıları biraz oynatılır, sıraları karıştırılır
  function atolye(sen, n, r) {
    return sen.yuva.slice(0, n).map(function (y) {
      var parca = y.parca.map(function (p, k) {
        return {
          ad: p[0], m: p[1] ? oyna(p[1], 5, 2, 5, r) : 0, s: p[2] ? oyna(p[2], 1, 3, 1, r) : 0,
          d: oyna(p[3], 1, 1, 1, r), uygun: !y.uygun || y.uygun.indexOf(k) >= 0
        };
      });
      return { ad: y.ad, olcut: y.olcut, neden: y.neden, zorunlu: y.zorunlu, parca: karistir(parca, r) };
    });
  }

  // Bütün birleşimleri gezer; f(secim, maliyet, sure, dayanim, hepsiUygun)
  function gez(yuvalar, f) {
    var secim = [];
    (function git(i, m, s, d, u) {
      if (i === yuvalar.length) { f(secim, m, s, d, u); return; }
      for (var k = 0; k < yuvalar[i].parca.length; k++) {
        var p = yuvalar[i].parca[k];
        secim[i] = k;
        git(i + 1, m + p.m, s + p.s, d + p.d, u && p.uygun);
      }
    })(0, 0, 0, 0, true);
  }

  function topla(yuvalar, secim) {
    var t = { m: 0, s: 0, d: 0 };
    secim.forEach(function (k, i) {
      if (k === null) return;
      var p = yuvalar[i].parca[k];
      t.m += p.m; t.s += p.s; t.d += p.d;
    });
    return t;
  }

  // Ölçüt listesi: [{ad, tamam, deger, zorunlu}]
  function sina(yuvalar, sinir, secim) {
    var t = topla(yuvalar, secim), l = [];
    yuvalar.forEach(function (y, i) {
      if (y.olcut) l.push({ ad: y.olcut, tamam: y.parca[secim[i]].uygun, zorunlu: y.zorunlu });
    });
    l.push({ ad: 'Maliyet en fazla ' + sinir.m + ' TL', tamam: t.m <= sinir.m, deger: t.m + ' TL' });
    if (sinir.s !== null) l.push({ ad: 'Yapım süresi en fazla ' + sinir.s + ' dk', tamam: t.s <= sinir.s, deger: t.s + ' dk' });
    l.push({ ad: 'Kalite puanı en az ' + sinir.d + ' puan', tamam: t.d >= sinir.d, deger: t.d + ' puan' });
    return l;
  }
  function gecer(yuvalar, sinir, secim) { return sina(yuvalar, sinir, secim).every(function (x) { return x.tamam; }); }

  function cozumler(yuvalar, sinir) {
    var l = [];
    gez(yuvalar, function (secim, m, s, d, u) {
      if (u && m <= sinir.m && (sinir.s === null || s <= sinir.s) && d >= sinir.d) l.push(secim.slice());
    });
    return l;
  }

  // Düşünmeden seçme yolları: her yuvada uygun parçalardan en ucuzu / en hızlısı / en sağlamı
  function kolayYollar(yuvalar) {
    return [['m', 1], ['s', 1], ['d', -1]].map(function (a) {
      return yuvalar.map(function (y) {
        var en = null;
        y.parca.forEach(function (p, k) {
          if (p.uygun && (en === null || (p[a[0]] - y.parca[en][a[0]]) * a[1] < 0)) en = k;
        });
        return en;
      });
    });
  }

  function uret(V, g, r) {
    r = r || Math.random;
    for (var deneme = 0; deneme < 3000; deneme++) {
      var sen = V[Math.floor(r() * V.length)];
      var yuvalar = atolye(sen, g.yuva, r);
      var aday = [];
      gez(yuvalar, function (secim, m, s, d, u) { if (u) aday.push({ m: m, s: s, d: d }); });
      var ort = aday.reduce(function (a, x) { return a + x.d; }, 0) / aday.length;
      var saglam = aday.filter(function (x) { return x.d >= ort; });
      var h = saglam[Math.floor(r() * saglam.length)];
      var sinir = { m: h.m, s: g.sure ? h.s : null, d: h.d };
      var c = cozumler(yuvalar, sinir);
      if (c.length < 1 || c.length > g.enCok) continue;
      if (kolayYollar(yuvalar).some(function (x) { return gecer(yuvalar, sinir, x); })) continue;
      return { id: sen.id, ad: sen.ad, ihtiyac: sen.ihtiyac, yuvalar: yuvalar, sinir: sinir, cozum: c[0] };
    }
    throw new Error('atölye kurulamadı');
  }

  function fark(a, b) { return a.filter(function (k, i) { return k !== b[i]; }).length; }

  // Müşteri değişikliği: seçili bir parça tükenir. En az gevşetmeyle, en fazla 2 parça değiştirerek
  // yine çözülebilecek yeni sınırlar kurulur.
  function degistir(b, secim, r) {
    r = r || Math.random;
    var sira = karistir(secim.map(function (_, i) { return i; }), r);
    var i = sira.filter(function (j) {
      return b.yuvalar[j].parca.filter(function (p) { return p.uygun; }).length > 1;
    })[0];
    var tukenen = secim[i];
    var yuvalar = b.yuvalar.map(function (y, j) {
      if (j !== i) return y;
      var kopya = {};
      for (var a in y) kopya[a] = y[a];
      kopya.parca = y.parca.map(function (p, k) {
        if (k !== tukenen) return p;
        var q = {}; for (var x in p) q[x] = p[x]; q.tukendi = true; q.uygun = false; return q;
      });
      return kopya;
    });
    var s0 = b.sinir, en = null;
    gez(yuvalar, function (s2, m, s, d, u) {
      if (!u || fark(s2, secim) > 2) return;
      var ceza = Math.max(0, m - s0.m) / 5 + (s0.s === null ? 0 : Math.max(0, s - s0.s)) + Math.max(0, s0.d - d) * 4;
      if (!en || ceza < en.ceza) en = { ceza: ceza, m: m, s: s, d: d, secim: s2.slice() };
    });
    var sinir = { m: Math.max(s0.m, en.m), s: s0.s === null ? null : Math.max(s0.s, en.s), d: Math.min(s0.d, en.d) };
    return { yuva: i, parca: tukenen, yuvalar: yuvalar, sinir: sinir, cozum: en.secim };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { uret: uret, degistir: degistir, cozumler: cozumler, gecer: gecer, sina: sina,
      kolayYollar: kolayYollar, fark: fark, BASAMAK: BASAMAK };
    return;
  }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e, V = w.PA_VERI;
  if (!V || !OY || !MZ) return;

  function kur(g, i, api) {
    var b, secim, bitti, denenen, eski, asama;
    var kok = e('div', { class: 'mz pa' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var brif = e('div', { class: 'mz-hedef pa-brif' });
    var liste = e('div', { class: 'pa-yuvalar' });
    var toplam = e('p', { class: 'pa-toplam', 'aria-live': 'polite' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    var gunluk = e('div', { class: 'pa-gunluk' });
    [brif, liste, toplam, ui.haklar, dugmeler, ui.bildirim, gunluk].forEach(function (x) { kok.appendChild(x); });
    var testEt = ui.dugme('🧪 Prototipi test et', 'btn btn-yesil', test);
    dugmeler.appendChild(testEt);
    dugmeler.appendChild(ui.dugme('🔄 Yeni ihtiyaç', 'oy-arac', function () { yeni(); }));

    function yeni() {
      b = uret(V, g); bitti = false; denenen = []; eski = null; asama = 1;
      secim = b.yuvalar.map(function () { return null; });
      ui.kalan = MZ.HAK; ui.haklarCiz('Prototip testi'); ui.soyle(''); gunluk.innerHTML = '';
      brifCiz(''); ciz();
    }

    function brifCiz(ek) {
      brif.innerHTML = '';
      brif.appendChild(e('p', { class: 'mz-buyuk' }, b.ad));
      brif.appendChild(e('p', {}, b.ihtiyac));
      if (ek) brif.appendChild(e('p', { class: 'pa-degisim', html: ek }));
      var ul = e('ul');
      b.yuvalar.forEach(function (y) {
        if (y.olcut) ul.appendChild(e('li', {}, (y.zorunlu ? '⚠️ Zorunlu: ' : '') + y.olcut));
      });
      ul.appendChild(e('li', { class: 'pa-sinir' }, '💰 Maliyet en fazla ' + b.sinir.m + ' TL'));
      if (b.sinir.s !== null) ul.appendChild(e('li', { class: 'pa-sinir' }, '⏱️ Yapım süresi en fazla ' + b.sinir.s + ' dk'));
      ul.appendChild(e('li', { class: 'pa-sinir' }, '⭐ Kalite puanı toplamı en az ' + b.sinir.d + ' puan'));
      brif.appendChild(ul);
    }

    function ciz() {
      liste.innerHTML = '';
      b.yuvalar.forEach(function (y, n) {
        var kutu = e('fieldset', { class: 'pa-yuva' });
        kutu.appendChild(e('legend', {}, (n + 1) + '. ' + y.ad));
        var sec = e('div', { class: 'pa-parcalar' });
        y.parca.forEach(function (p, k) {
          var d = e('button', { type: 'button', class: 'pa-parca' + (secim[n] === k ? ' secili' : ''),
            'aria-pressed': secim[n] === k ? 'true' : 'false' });
          d.appendChild(e('b', {}, p.ad));
          d.appendChild(e('span', {}, p.tukendi ? 'TÜKENDİ' : '💰' + p.m + ' · ⏱️' + p.s + ' · ⭐' + p.d));
          d.disabled = bitti || !!p.tukendi;
          d.addEventListener('click', function () {
            if (bitti) return;
            secim[n] = k; ui.soyle(''); ciz();
            var yenisi = liste.querySelectorAll('.pa-yuva')[n].querySelectorAll('.pa-parca')[k];
            if (yenisi) yenisi.focus({ preventScroll: true });
          });
          sec.appendChild(d);
        });
        kutu.appendChild(sec);
        liste.appendChild(kutu);
      });
      var t = topla(b.yuvalar, secim);
      var secili = secim.filter(function (k) { return k !== null; }).length;
      var yazi = secili + '/' + secim.length + ' karar';
      if (g.toplam) yazi += ' · 💰 ' + t.m + ' TL' + (b.sinir.s === null ? '' : ' · ⏱️ ' + t.s + ' dk') + ' · ⭐ ' + t.d + ' puan';
      else yazi += ' · toplamları sen hesapla';
      if (eski) yazi += ' · değişen parça: ' + fark(secim, eski) + '/2';
      toplam.textContent = yazi;
      testEt.disabled = bitti || !ui.kalan;
    }

    function rapor(l) {
      var tutmayan = l.filter(function (x) { return !x.tamam; });
      if (g.geri === 'sayi') {
        return '<b>' + l.length + ' ölçütten ' + tutmayan.length + ' tanesi tutmuyor.</b>' +
          (tutmayan.some(function (x) { return x.zorunlu; }) ? ' ⚠️ Zorunlu güvenlik ölçütü de tutmuyor.' : '');
      }
      return l.map(function (x) {
        return (x.tamam ? '✅ ' : '❌ ') + x.ad + (g.geri === 'deger' && x.deger ? ' → sende ' + x.deger : '');
      }).join('<br>');
    }

    function cozumYazisi() {
      var t = topla(b.yuvalar, b.cozum);
      return '<p><b>Çalışan bir tasarım:</b> ' + b.cozum.map(function (k, n) { return b.yuvalar[n].parca[k].ad; }).join(' · ') +
        ' (' + t.m + ' TL' + (b.sinir.s === null ? '' : ', ' + t.s + ' dk') + ', ' + t.d + ' puan)</p><ul>' +
        b.yuvalar.filter(function (y) { return y.neden; }).map(function (y) { return '<li>' + y.neden + '</li>'; }).join('') + '</ul>';
    }

    function test() {
      if (bitti || !ui.kalan) return;
      if (secim.some(function (k) { return k === null; })) {
        ui.soyle('Her karar için bir parça seç. Test hakkın eksilmedi.', 'yanlis'); return;
      }
      if (eski && fark(secim, eski) > 2) {
        ui.soyle('Müşteri en fazla 2 parçanın değişmesine izin veriyor. Test hakkın eksilmedi.', 'yanlis'); return;
      }
      var anahtar = secim.join();
      if (denenen.indexOf(anahtar) >= 0) { ui.soyle('Bu prototipi zaten test ettin. Hakkın eksilmedi.', 'yanlis'); return; }
      denenen.push(anahtar);
      var l = sina(b.yuvalar, b.sinir, secim);
      var tamam = l.every(function (x) { return x.tamam; });
      gunluk.appendChild(e('p', {}, (asama === 2 ? 'Geliştirme ' : 'Test ') + denenen.length + ': ' +
        secim.map(function (k, n) { return b.yuvalar[n].parca[k].ad; }).join(' · ') +
        ' → ' + (tamam ? 'geçti' : l.filter(function (x) { return !x.tamam; }).length + ' ölçüt tutmadı')));

      if (tamam && g.degisim && asama === 1) { degisim(); return; }
      if (tamam) {
        bitti = true; ciz();
        ui.soyle('✅ Prototip bütün ölçütleri karşılıyor.' + cozumYazisiKisa(), 'dogru');
        api.bitir('🎉 Tasarım onaylandı!', 'Önce zorunlu koşulları karşılamayanlar elenir, sonra bütçe, süre ve kalite birlikte tartılır. Bir ölçütü iyileştirmek çoğu zaman diğerini zorlaştırır (ödünleşim).');
        return;
      }
      ui.soyle(rapor(l), 'yanlis');
      if (ui.harca(yeni, 'Prototip testi')) {
        bitti = true; ciz();
        ui.bildirim.appendChild(e('div', { class: 'pa-cozum', html: cozumYazisi() }));
      } else ciz();
    }

    function cozumYazisiKisa() {
      return '<ul class="pa-neden">' + b.yuvalar.filter(function (y) { return y.neden; })
        .map(function (y) { return '<li>' + y.neden + '</li>'; }).join('') + '</ul>';
    }

    function degisim() {
      var d = degistir(b, secim);
      var ad = d.yuvalar[d.yuva].parca[d.parca].ad;
      var oncesi = b.sinir;
      asama = 2; eski = secim.slice(); denenen = [];
      b.yuvalar = d.yuvalar; b.sinir = d.sinir; b.cozum = d.cozum;
      secim[d.yuva] = null;
      ui.kalan = MZ.HAK; ui.haklarCiz('Geliştirme testi');
      var ek = [];
      if (d.sinir.m !== oncesi.m) ek.push('bütçe ' + d.sinir.m + ' TL oldu');
      if (d.sinir.s !== oncesi.s) ek.push('süre ' + d.sinir.s + ' dk oldu');
      if (d.sinir.d !== oncesi.d) ek.push('kalite sınırı ' + d.sinir.d + ' puana indi');
      var yazi = '📣 Yeni durum: <b>' + ad + '</b> tükendi' + (ek.length ? '; ' + ek.join(', ') : '; sınırlar aynı') +
        '. Çalışan tasarımından en fazla 2 parça değiştir.';
      brifCiz(yazi); ciz();
      ui.soyle('✅ İlk prototip geçti. ' + yazi, 'dogru');
      brif.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    yeni();
  }

  OY.oyun({ anahtar: 'tt-prototip-atolyesi-v1', gorevler: BASAMAK, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
