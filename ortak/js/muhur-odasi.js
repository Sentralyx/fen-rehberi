// Mühür Odası (8. sınıf İnkılap): her hükme doğru belgenin mührünü bas. Veri: muhur-veri.js
(function (w) {
  'use strict';

  var YOK = 'yok';
  var HARF = ['A', 'B', 'C', 'D'];

  // aile: belgelerin seçildiği alanlar; kart: belge başına en çok hüküm; sahte: açık belgelerin hiçbirine ait olmayan
  // gizli: mühür adları kapalı, oyuncu kartları gruplayıp adı da bulur; sutun: her mühür için ayrı yanlış sayısı
  var BASAMAK = [
    { ad: 'Üç mühür', belge: 3, aile: ['baris'], kart: 3, sahte: 0, gizli: false, sutun: true, hak: 3,
      gorev: '9 hükmün her birine ait olduğu belgenin mührünü bas.' },
    { ad: 'Sahte evrak', belge: 3, aile: ['baris'], kart: 4, sahte: 2, gizli: false, sutun: true, hak: 3,
      gorev: '2 hüküm bu üç belgenin hiçbirine ait değil: onlara ✖ bas.' },
    { ad: 'Dört belge', belge: 4, aile: ['baris'], kart: 4, sahte: 3, gizli: false, sutun: false, hak: 4,
      gorev: 'Hükümler birbirine çok benziyor. Yalnız toplam doğru sayısı söylenir.' },
    { ad: 'Kongre ve parti', belge: 4, aile: ['kongre', 'parti'], kart: 3, sahte: 3, gizli: false, sutun: false, hak: 3,
      gorev: 'Genelge, kongre ve partileri ayır. 3 hakkın var.' },
    { ad: 'Silik mühürler', belge: 3, aile: ['baris', 'dis'], kart: 4, sahte: 2, gizli: true, sutun: false, hak: 4,
      gorev: 'Mühürlerin adı silinmiş! Aynı belgenin hükümlerini topla ve her mührün adını bul.' },
    { ad: 'Arşiv ustası', belge: 4, aile: ['baris', 'dis'], kart: 4, sahte: 4, gizli: true, sutun: false, hak: 4,
      gorev: '4 silik mühür, 4 sahte hüküm. Kartları grupla, adları koy.' }
  ];

  function karistir(a, r) {
    var s = a.slice();
    for (var i = s.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }

  function cakisir(V, a, b) {
    return V.cakisan.some(function (c) { return (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a); });
  }

  // Bulmaca: { belgeler: [{id, ad}], kartlar: [{y, id}], adlar: [seçilebilecek adlar] }
  function uret(V, g, r) {
    r = r || Math.random;
    var havuz = V.belgeler.filter(function (b) { return g.aile.indexOf(b.aile) >= 0; });
    for (var deneme = 0; deneme < 500; deneme++) {
      var secilen = [];
      karistir(havuz, r).forEach(function (b) {
        if (secilen.length < g.belge && !secilen.some(function (x) { return cakisir(V, x.id, b.id); })) secilen.push(b);
      });
      // iki aileli basamakta her aileden en az bir belge bulunsun
      if (secilen.length < g.belge || !g.aile.every(function (a) { return secilen.some(function (b) { return b.aile === a; }); })) continue;
      var kartlar = [];
      secilen.forEach(function (b) {
        karistir(b.kart, r).slice(0, g.kart).forEach(function (y) { kartlar.push({ y: y, id: b.id }); });
      });
      if (g.sahte) {
        var disari = [];
        havuz.forEach(function (b) {
          if (secilen.indexOf(b) < 0 && !secilen.some(function (x) { return cakisir(V, x.id, b.id); })) {
            b.kart.forEach(function (y) { disari.push(y); });
          }
        });
        if (disari.length < g.sahte) continue;
        karistir(disari, r).slice(0, g.sahte).forEach(function (y) { kartlar.push({ y: y, id: YOK }); });
      }
      return {
        belgeler: secilen.map(function (b) { return { id: b.id, ad: b.ad }; }),
        kartlar: karistir(kartlar, r),
        adlar: havuz.map(function (b) { return { id: b.id, ad: b.ad }; })
      };
    }
    throw new Error('bulmaca üretilemedi');
  }

  // muhur: [mührün belge kimliği] (gizli basamakta oyuncunun seçtiği); secim: {kartNo: mühür no | 'yok'}
  function denetle(b, muhur, secim) {
    var dogru = 0, sutun = muhur.map(function () { return 0; });
    b.kartlar.forEach(function (k, n) {
      var s = secim[n];
      var verilen = s === YOK ? YOK : muhur[s];
      if (verilen === k.id) dogru++;
      else if (s !== YOK && s !== undefined) sutun[s]++;
    });
    return { dogru: dogru, toplam: b.kartlar.length, sutun: sutun };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { uret: uret, denetle: denetle, BASAMAK: BASAMAK, YOK: YOK, cakisir: cakisir };
    return;
  }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e, V = w.MO_VERI;
  if (!V || !OY) return;

  function kur(g, i, api) {
    var b, muhur, secim, kalan, denenen, bitti;
    var kok = e('div', { class: 'mz io mo' });
    api.alan.appendChild(kok);
    var baslar = e('div', { class: 'mo-muhurler' + (g.gizli ? ' gizli' : '') });
    var liste = e('ol', { class: 'mo-liste' });
    var haklar = e('div', { class: 'mz-hak', 'aria-live': 'polite' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    var bildirim = e('div', { class: 'mz-bildirim', 'aria-live': 'polite' });
    [baslar, liste, haklar, dugmeler, bildirim].forEach(function (x) { kok.appendChild(x); });

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }
    var bak = dugme('🔏 Mühürleri denetle', 'btn btn-yesil', bakalim);
    var yeniD = dugme('🔄 Yeni evrak', 'oy-arac', function () { yeni(); });
    dugmeler.appendChild(bak); dugmeler.appendChild(yeniD);

    function soyle(html, tur) {
      bildirim.className = 'mz-bildirim' + (html ? ' ' + tur : '');
      bildirim.innerHTML = html || '';
    }

    function yeni() {
      b = uret(V, g); secim = {}; denenen = []; kalan = g.hak; bitti = false;
      muhur = b.belgeler.map(function (x) { return g.gizli ? '' : x.id; });
      soyle(''); ciz();
    }

    function adi(id) {
      var x = b.adlar.filter(function (a) { return a.id === id; })[0];
      return x ? x.ad : 'hiçbiri';
    }

    function ciz(odak) {
      baslar.innerHTML = ''; liste.innerHTML = '';
      muhur.forEach(function (id, n) {
        var k = e('div', { class: 'mo-muhur io-renk' + n });
        k.appendChild(e('b', {}, HARF[n]));
        if (!g.gizli) k.appendChild(e('span', {}, adi(id)));
        else {
          var s = e('select', { 'aria-label': HARF[n] + ' mührünün adı' });
          s.appendChild(e('option', { value: '' }, 'Adı ne?'));
          b.adlar.forEach(function (a) {
            var o = e('option', { value: a.id }, a.ad);
            if (muhur.indexOf(a.id) >= 0 && muhur[n] !== a.id) o.disabled = true;
            s.appendChild(o);
          });
          s.value = id; s.disabled = bitti;
          s.addEventListener('change', function () { muhur[n] = s.value; soyle(''); ciz('ad' + n); });
          k.appendChild(s);
          if (odak === 'ad' + n) setTimeout(function () { s.focus({ preventScroll: true }); }, 0);
        }
        baslar.appendChild(k);
      });
      b.kartlar.forEach(function (kart, n) {
        var li = e('li', { class: 'mo-hukum' + (secim[n] !== undefined ? ' io-renk' + (secim[n] === YOK ? 'x' : secim[n]) : '') });
        li.appendChild(e('p', {}, kart.y));
        if (bitti) {
          li.appendChild(e('small', {}, kart.id === YOK ? '✖ Bu evraktaki hiçbir belgeye ait değil' : '➜ ' + adi(kart.id)));
        } else {
          var sira = e('div', { class: 'mo-dugmeler', role: 'group', 'aria-label': 'Mühür seç' });
          muhur.map(function (x, m) { return m; }).concat([YOK]).forEach(function (m) {
            var yazi = m === YOK ? '✖' : HARF[m];
            var d = dugme(yazi, 'mo-bas' + (secim[n] === m ? ' secili' : ''), function () {
              secim[n] = m; soyle(''); ciz(n + ':' + m);
            });
            d.setAttribute('aria-pressed', secim[n] === m ? 'true' : 'false');
            d.setAttribute('aria-label', m === YOK ? 'Hiçbiri' : HARF[m] + (muhur[m] ? ' ' + adi(muhur[m]) : ''));
            sira.appendChild(d);
            if (odak === n + ':' + m) setTimeout(function () { d.focus({ preventScroll: true }); }, 0);
          });
          li.appendChild(sira);
        }
        liste.appendChild(li);
      });
      var s = '';
      for (var h = 0; h < g.hak; h++) s += h < kalan ? '●' : '○';
      var bos = b.kartlar.length - Object.keys(secim).length;
      var adsiz = muhur.filter(function (x) { return !x; }).length;
      haklar.innerHTML = 'Denetleme hakkı: <b aria-label="' + kalan + ' hak kaldı">' + s + '</b> · Mühürsüz hüküm: ' + bos +
        (adsiz ? ' · Adsız mühür: ' + adsiz : '');
      haklar.style.display = bitti ? 'none' : '';
      bak.disabled = bitti || bos > 0 || adsiz > 0;
    }

    function bakalim() {
      if (bitti) return;
      var anahtar = muhur.join(',') + '|' + b.kartlar.map(function (k, n) { return secim[n]; }).join(',');
      if (denenen.indexOf(anahtar) >= 0) { soyle('Bunu zaten denetledin. Hakkın eksilmedi.', 'yanlis'); return; }
      denenen.push(anahtar);
      var s = denetle(b, muhur, secim);
      if (s.dogru === s.toplam) {
        bitti = true;
        muhur = muhur.slice(); ciz();
        soyle('✅ Bütün hükümler doğru mühürlendi.', 'dogru');
        api.bitir('🎉 Arşiv tertemiz!', 'Her belgenin hükümleri o günün sorununa göre yazılmıştır. ' +
          'İki belgeyi seçip aynı konuda nasıl ayrıldıklarını söyle (örneğin Boğazlar).');
        return;
      }
      kalan--;
      if (!kalan) {
        bitti = true;
        // gizli basamakta doğru adları göster
        muhur = b.belgeler.map(function (x) { return x.id; });
        ciz();
        soyle('Hakkın bitti. ' + s.dogru + '/' + s.toplam + ' hüküm doğruydu. Her hükmün altında doğru belge yazıyor.', 'yanlis');
        bildirim.appendChild(e('br'));
        bildirim.appendChild(dugme('🔄 Yeni evrak dene', 'btn btn-sari mz-yeni', yeni));
        return;
      }
      ciz();
      var ek = '';
      if (g.sutun) {
        ek = '<br>' + s.sutun.map(function (n, m) { return HARF[m] + ' mührü: ' + (n ? n + ' yanlış' : 'yanlışı yok'); }).join(' · ');
      }
      soyle(s.toplam + ' hükmün <b>' + s.dogru + '</b> tanesi doğru.' + ek, 'yanlis');
    }

    yeni();
  }

  OY.oyun({ anahtar: 'ink-muhur-odasi-v1', gorevler: BASAMAK, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
