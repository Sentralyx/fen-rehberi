// Düğüm Çözücü (8. sınıf İnkılap): sorun – karar – sonuç dosyalarını tamamla. Veri: dugum-veri.js
(function (w) {
  'use strict';

  var ALAN = ['sorun', 'karar', 'sonuc'];
  var ALAN_AD = { sorun: '❓ Sorun', karar: '✍️ Karar', sonuc: '🏁 Sonuç' };

  // ver: her dosyada açık duran halka ('karisik' = dosyadan dosyaya değişir); tek: bütün boşluklar tek havuzdan
  // satir: doğru tamamlanan dosya söylenir ve kilitlenir; yoksa yalnız doğru kart sayısı söylenir
  var BASAMAK = [
    { ad: 'İlk düğümler', dosya: 3, ver: 'sorun', fazla: 0, tek: false, satir: true, hak: 3,
      gorev: '3 sorun açık. Her birine kararını ve sonucunu bağla.' },
    { ad: 'Sahte kartlar', dosya: 4, ver: 'sorun', fazla: 1, tek: false, satir: true, hak: 3,
      gorev: '4 dosya. Her listede hiçbir dosyaya ait olmayan 1 kart var.' },
    { ad: 'Sondan başa', dosya: 4, ver: 'sonuc', fazla: 2, tek: false, satir: false, hak: 4,
      gorev: 'Bu kez sonuçlar açık: nedenini ve kararını geriye doğru bul. Yalnız kaç kartın doğru olduğu söylenir.' },
    { ad: 'Karardan iki yöne', dosya: 5, ver: 'karar', fazla: 2, tek: false, satir: false, hak: 4,
      gorev: '5 karar açık: hangi sorundan doğdu, neye yol açtı?' },
    { ad: 'Tek havuz', dosya: 4, ver: 'karisik', fazla: 2, tek: true, satir: false, hak: 4,
      gorev: 'Her dosyada farklı bir halka açık. Bütün kartlar tek havuzda: sorun mu, karar mı, sonuç mu, sen ayır.' },
    { ad: 'Kördüğüm', dosya: 5, ver: 'karisik', fazla: 3, tek: true, satir: false, hak: 4,
      gorev: '5 dosya, tek havuz, 3 sahte kart. Emin olduğundan başla, sayıdan ipucu çıkar.' }
  ];

  function karistir(a, r) {
    var s = a.slice();
    for (var i = s.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = s[i]; s[i] = s[j]; s[j] = t; }
    return s;
  }

  function cakisir(V, a, b) {
    return V.cakisan.some(function (c) { return (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a); });
  }

  // Bulmaca: { dosyalar: [{id, sorun, karar, sonuc, acik}], havuz: {alan: [{y, alan}]} ya da {hepsi: [...]} }
  function uret(V, g, r) {
    r = r || Math.random;
    var secilen = [], disari = [];
    var aday = karistir(V.dosyalar, r);
    for (var i = 0; i < aday.length; i++) {
      var d = aday[i];
      if (secilen.length < g.dosya && !secilen.some(function (x) { return cakisir(V, x.id, d.id); })) secilen.push(d);
    }
    // sahte kartlar: seçilen hiçbir dosyayla çakışmayan dosyalardan
    aday.forEach(function (x) {
      if (secilen.indexOf(x) < 0 && !secilen.some(function (y) { return cakisir(V, x.id, y.id); })) disari.push(x);
    });
    var acikSira = karistir([0, 1, 2, 0, 1, 2], r);
    var dosyalar = secilen.map(function (x, n) {
      return { id: x.id, sorun: x.sorun, karar: x.karar, sonuc: x.sonuc, acik: g.ver === 'karisik' ? ALAN[acikSira[n]] : g.ver };
    });
    var havuz = {}, sahte = 0;
    ALAN.forEach(function (alan) {
      var kartlar = dosyalar.filter(function (x) { return x.acik !== alan; }).map(function (x) { return { y: x[alan], alan: alan }; });
      if (!kartlar.length) return;
      if (!g.tek) for (var k = 0; k < g.fazla; k++) kartlar.push({ y: disari[sahte++][alan], alan: alan });
      var ad = g.tek ? 'hepsi' : alan;
      havuz[ad] = (havuz[ad] || []).concat(kartlar);
    });
    if (g.tek) for (var k = 0; k < g.fazla; k++) { var al = ALAN[k % 3]; havuz.hepsi.push({ y: disari[k][al], alan: al }); }
    Object.keys(havuz).forEach(function (a) { havuz[a] = karistir(havuz[a], r); });
    return { dosyalar: dosyalar, havuz: havuz };
  }

  // secim: {'dosyaNo:alan': kart yazısı}
  function denetle(b, secim) {
    var dogru = 0, toplam = 0, tamam = [];
    b.dosyalar.forEach(function (d, n) {
      var hepsi = true;
      ALAN.forEach(function (alan) {
        if (d.acik === alan) return;
        toplam++;
        if (secim[n + ':' + alan] === d[alan]) dogru++; else hepsi = false;
      });
      if (hepsi) tamam.push(n);
    });
    return { dogru: dogru, toplam: toplam, tamam: tamam };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { uret: uret, denetle: denetle, BASAMAK: BASAMAK, ALAN: ALAN, cakisir: cakisir };
    return;
  }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e, V = w.DC_VERI;
  if (!V || !OY) return;

  function kur(g, i, api) {
    var b, secim, kilit, acik, kalan, denenen, bitti;
    var kok = e('div', { class: 'mz io dc' });
    api.alan.appendChild(kok);
    var liste = e('div', {});
    var haklar = e('div', { class: 'mz-hak', 'aria-live': 'polite' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    var bildirim = e('div', { class: 'mz-bildirim', 'aria-live': 'polite' });
    [liste, haklar, dugmeler, bildirim].forEach(function (x) { kok.appendChild(x); });

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }
    var bak = dugme('🧵 Düğümleri denetle', 'btn btn-yesil', bakalim);
    var yeniD = dugme('🔄 Yeni dosyalar', 'oy-arac', function () { yeni(); });
    dugmeler.appendChild(bak); dugmeler.appendChild(yeniD);

    function soyle(html, tur) {
      bildirim.className = 'mz-bildirim' + (html ? ' ' + tur : '');
      bildirim.innerHTML = html || '';
    }

    function yeni() {
      b = uret(V, g); secim = {}; kilit = []; acik = null; denenen = []; kalan = g.hak; bitti = false;
      soyle(''); ciz();
    }

    function sirayla() {
      var l = [];
      b.dosyalar.forEach(function (d, n) { ALAN.forEach(function (a) { if (d.acik !== a) l.push(n + ':' + a); }); });
      return l;
    }

    function secici(anahtar) {
      var alan = anahtar.split(':')[1];
      var havuz = b.havuz[g.tek ? 'hepsi' : alan];
      var kutu = e('div', { class: 'io-secici', role: 'group', 'aria-label': 'Kartlar' });
      havuz.forEach(function (k) {
        var yer = Object.keys(secim).filter(function (a) { return secim[a] === k.y; })[0];
        var d = dugme(k.y, 'io-kart' + (yer ? ' kullanildi' : ''), function () {
          if (yer) delete secim[yer];
          secim[anahtar] = k.y;
          // sıradaki boş halkayı aç
          var sira = sirayla(), bas = sira.indexOf(anahtar);
          var bos = sira.slice(bas + 1).filter(function (a) { return !secim[a]; })[0];
          acik = bos || null;
          soyle(''); ciz(acik || anahtar);
        });
        if (yer && kilit.indexOf(+yer.split(':')[0]) >= 0) d.disabled = true;
        kutu.appendChild(d);
      });
      if (secim[anahtar]) kutu.appendChild(dugme('✖ Bu halkayı boşalt', 'oy-arac', function () { delete secim[anahtar]; ciz(anahtar); }));
      return kutu;
    }

    function ciz(odak) {
      liste.innerHTML = '';
      b.dosyalar.forEach(function (d, n) {
        var kilitli = kilit.indexOf(n) >= 0;
        var kutu = e('section', { class: 'dc-dosya' + (kilitli ? ' tamam' : '') });
        kutu.appendChild(e('h3', {}, 'Dosya ' + (n + 1) + (kilitli ? ' ✅' : '')));
        ALAN.forEach(function (alan) {
          var anahtar = n + ':' + alan;
          var satir = e('div', { class: 'dc-halka' });
          satir.appendChild(e('b', {}, ALAN_AD[alan]));
          if (d.acik === alan) satir.appendChild(e('span', { class: 'io-verilen' }, d[alan]));
          else if (kilitli || bitti) satir.appendChild(e('span', { class: 'io-verilen' }, bitti ? d[alan] : secim[anahtar]));
          else {
            var y = dugme(secim[anahtar] || '＋ Kart seç', 'io-yuva' + (secim[anahtar] ? ' dolu' : '') + (acik === anahtar ? ' acik' : ''),
              function () { acik = acik === anahtar ? null : anahtar; ciz(anahtar); });
            y.setAttribute('aria-expanded', acik === anahtar ? 'true' : 'false');
            satir.appendChild(y);
            if (odak === anahtar) setTimeout(function () { y.focus({ preventScroll: true }); }, 0);
          }
          kutu.appendChild(satir);
          if (acik === anahtar && !bitti && !kilitli) kutu.appendChild(secici(anahtar));
        });
        liste.appendChild(kutu);
      });
      var s = '';
      for (var h = 0; h < g.hak; h++) s += h < kalan ? '●' : '○';
      var bos = sirayla().filter(function (a) { return !secim[a]; }).length;
      haklar.innerHTML = 'Denetleme hakkı: <b aria-label="' + kalan + ' hak kaldı">' + s + '</b> · Boş halka: ' + bos;
      haklar.style.display = bitti ? 'none' : '';
      bak.disabled = bitti || bos > 0;
    }

    function bakalim() {
      if (bitti) return;
      var anahtar = sirayla().map(function (a) { return secim[a]; }).join('|');
      if (denenen.indexOf(anahtar) >= 0) { soyle('Bu dizilişi zaten denetledin. Hakkın eksilmedi.', 'yanlis'); return; }
      denenen.push(anahtar);
      var s = denetle(b, secim);
      if (s.dogru === s.toplam) {
        bitti = true; acik = null; ciz();
        soyle('✅ Bütün düğümler çözüldü.', 'dogru');
        api.bitir('🎉 Dosyaların hepsi tamam!', 'Her dosyada bir sorun, o soruna karşı atılan adım ve adımın sonucu var. ' +
          'Bir dosyayı seçip «çünkü … bu yüzden …» diye anlat.');
        return;
      }
      kalan--; acik = null;
      if (g.satir) kilit = s.tamam;
      var bilgi = g.satir ? s.tamam.length + ' dosya tamam (kilitlendi); diğerlerinde yanlış var.'
        : 'Yerleştirdiğin ' + s.toplam + ' kartın <b>' + s.dogru + '</b> tanesi doğru yerde. Hangileri olduğunu sen bulacaksın.';
      if (!kalan) {
        bitti = true; ciz();
        soyle('Hakkın bitti. ' + s.dogru + '/' + s.toplam + ' kart doğruydu. Yukarıda doğru dosyalar gösteriliyor; oku ve yeni dosyalarla dene.', 'yanlis');
        bildirim.appendChild(e('br'));
        bildirim.appendChild(dugme('🔄 Yeni dosyalar dene', 'btn btn-sari mz-yeni', yeni));
        return;
      }
      ciz(); soyle(bilgi, 'yanlis');
    }

    yeni();
  }

  OY.oyun({ anahtar: 'ink-dugum-cozucu-v1', gorevler: BASAMAK, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
