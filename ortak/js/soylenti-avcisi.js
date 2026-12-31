// Söylenti Avcısı: sınırlı mercek hakkıyla kaynakları inceleyip her iddiaya karar verme.
// Kurallar 5-7. sınıf Sosyal Bilgiler kaynak değerlendirme adımlarına dayanır. Olaylar hayalîdir.
(function (w) {
  'use strict';
  var HAK = 2;
  var MERCEK = [
    { id: 'kunye', ad: '👤 Künye', kural: 'Sahibi ya da tarihi belli olmayan kaynak sayılmaz.' },
    { id: 'koken', ad: '🔗 Köken', kural: 'Başka bir yerden kopyalanmış metin ayrı bir kaynak sayılmaz.' },
    { id: 'dayanak', ad: '🧾 Dayanak', kural: 'Yalnız kulaktan duyulana dayanan söz kanıt sayılmaz.' }
  ];
  var KARARLAR = [['D', '✅ Doğrulandı'], ['Y', '❌ Yanlış'], ['K', '⏳ Kontrol bekliyor']];
  // i: iddia, k: iddia başına kaynak, mercek: açık mercekler, pay: dikkatli oyuncunun gereğinin üstüne fazladan hak
  var SEVIYELER = [
    { ad: 'Kim söylüyor?', i: 3, k: 3, mercek: 1, pay: 1 },
    { ad: 'Aynı yazı, üç yerde', i: 3, k: 3, mercek: 2, pay: 2 },
    { ad: 'Duydum ki…', i: 3, k: 3, mercek: 3, pay: 2 },
    { ad: 'Kalabalık akış', i: 3, k: 4, mercek: 3, pay: 2 },
    { ad: 'Dört söylenti', i: 4, k: 3, mercek: 3, pay: 1 },
    { ad: 'Baş editör', i: 4, k: 4, mercek: 3, pay: 1 }
  ];

  function rast(n) { return Math.floor(Math.random() * n); }
  function karis(a) { var r = a.slice(); for (var i = r.length - 1; i > 0; i--) { var j = rast(i + 1), t = r[i]; r[i] = r[j]; r[j] = t; } return r; }

  // Sayılan kaynaklara göre karar
  function karar(destek, karsi) { return destek >= 2 && !karsi ? 'D' : karsi >= 2 && !destek ? 'Y' : 'K'; }

  // Açılan merceklere göre kaynağın durumu: 1 sayılır, 0 sayılmaz, null henüz bilinmiyor
  function durum(kay, mercekler) {
    for (var i = 0; i < mercekler.length; i++) if (kay.acik[mercekler[i]] && kay.kusur === mercekler[i]) return 0;
    for (var j = 0; j < mercekler.length; j++) if (!kay.acik[mercekler[j]]) return null;
    return 1;
  }

  // Bilinmeyenlerin her olasılığında çıkabilecek kararlar
  function olasi(kaynaklar, mercekler) {
    var d = 0, y = 0, bd = 0, by = 0, sonuc = {};
    kaynaklar.forEach(function (k) {
      var s = durum(k, mercekler);
      if (s === 1) { if (k.yon > 0) d++; else y++; } else if (s === null) { if (k.yon > 0) bd++; else by++; }
    });
    for (var a = 0; a <= bd; a++) for (var b = 0; b <= by; b++) sonuc[karar(d + a, y + b)] = true;
    return Object.keys(sonuc);
  }

  // Ne bulacağını bilmeyen, karar netleşince duran dikkatli bir oyuncunun kullandığı mercek sayısı
  function gerekli(iddia, mercekler) {
    var kopya = iddia.kaynaklar.map(function (k) { return { yon: k.yon, kusur: k.kusur, acik: {} }; });
    var say = 0;
    while (olasi(kopya, mercekler).length > 1) {
      var aday = null, i, yarim = null;
      for (i = 0; i < kopya.length; i++) if (durum(kopya[i], mercekler) === null) {
        if (Object.keys(kopya[i].acik).length) { yarim = kopya[i]; break; }
        if (!aday) aday = kopya[i];
      }
      var k = yarim || aday;
      for (i = 0; i < mercekler.length; i++) if (!k.acik[mercekler[i]]) { k.acik[mercekler[i]] = true; say++; break; }
    }
    return say;
  }

  function uret(s, veri) {
    var mercekler = MERCEK.slice(0, s.mercek).map(function (m) { return m.id; });
    var kararlar;
    do { kararlar = []; for (var n = 0; n < s.i; n++) kararlar.push('DYK'.charAt(rast(3))); }
    while (kararlar.every(function (x) { return x === kararlar[0]; }));
    var iddialar = karis(veri.iddialar).slice(0, s.i).map(function (vi, n) {
      var hedef = kararlar[n], d = 0, y = 0;
      if (hedef === 'D') d = 2 + (s.k > 3 ? rast(2) : 0);
      else if (hedef === 'Y') y = 2 + (s.k > 3 ? rast(2) : 0);
      else { var c = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]][rast(s.k > 3 ? 5 : 3)]; d = c[0]; y = c[1]; }
      var yonler = [], kusurlar = [];
      for (var a = 0; a < d; a++) { yonler.push(1); kusurlar.push(null); }
      for (var b = 0; b < y; b++) { yonler.push(-1); kusurlar.push(null); }
      // sayılmayan kaynaklar: çoğu yanıltmak için kararın tersini söyler
      var tuzak = hedef === 'D' ? -1 : hedef === 'Y' ? 1 : (d > y ? 1 : -1);
      while (yonler.length < s.k) { yonler.push(Math.random() < .75 ? tuzak : -tuzak); kusurlar.push(mercekler[rast(mercekler.length)]); }
      var destek = karis(vi.destek), karsi = karis(vi.karsi), tur = karis(veri.tur);
      var kaynaklar = karis(yonler.map(function (yon, j) { return { yon: yon, kusur: kusurlar[j] }; })).map(function (k, j) {
        var sahip = vi.sahip[rast(vi.sahip.length)];
        var metin = (k.yon > 0 ? destek : karsi).pop();
        return {
          yon: k.yon, kusur: k.kusur, acik: {}, tur: tur[j], metin: metin,
          bilgi: {
            kunye: k.kusur === 'kunye'
              ? (Math.random() < .5 ? 'Sahibi belli değil: ad, kurum ve iletişim yazmıyor.' : 'Sahibi: ' + sahip + '. Tarih yok: güncel olup olmadığı anlaşılmıyor.')
              : 'Sahibi: ' + sahip + '. Tarih: bu hafta (güncel).',
            koken: k.kusur === 'koken' ? 'Başka bir paylaşımdan kelimesi kelimesine kopyalanmış.' : 'Kendi metni; başka yerden kopyalanmamış.',
            dayanak: k.kusur === 'dayanak' ? 'Yazan sonradan «Aslında bilmiyorum, birinden duydum» demiş.' : 'Yazan kişi kendi gördüğüne ya da elindeki kayda dayanıyor.'
          }
        };
      });
      return { iddia: vi.iddia, dogru: hedef, kaynaklar: kaynaklar };
    });
    var hak = iddialar.reduce(function (t, x) { return t + gerekli(x, mercekler); }, 0) + s.pay;
    return { iddialar: iddialar, mercekler: mercekler, mercekHakki: hak };
  }

  var SA = { SEVIYELER: SEVIYELER, HAK: HAK, uret: uret, karar: karar, olasi: olasi, gerekli: gerekli };
  if (typeof module !== 'undefined' && module.exports) { module.exports = SA; return; }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e, veri = w.SA_VERI;

  function kur(s, i, api) {
    var p, kalan, hak, bitti, secim, rapor, mercek, kapali = false;
    var kutu = e('div', { class: 'sb2 sa' });
    api.alan.appendChild(kutu);

    function yeni() { p = uret(s, veri); kalan = p.mercekHakki; hak = HAK; bitti = false; secim = {}; rapor = ''; mercek = p.mercekler[0]; ciz(); }

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }

    function ciz() {
      var kaydir = w.scrollY;
      // kutu boşalınca sayfa yukarı sıçramasın
      kutu.style.minHeight = kutu.offsetHeight + 'px';
      kutu.innerHTML = '';
      var haklar = '';
      for (var n = 0; n < HAK; n++) haklar += n < hak ? '●' : '○';
      var kurallar = e('details', { class: 'sa-kural' });
      if (!kapali) kurallar.setAttribute('open', '');
      kurallar.innerHTML = '<summary>📏 Editör kuralları</summary><ul>' +
        MERCEK.slice(0, s.mercek).map(function (m) { return '<li><b>' + m.ad + ':</b> ' + m.kural + '</li>'; }).join('') +
        '<li><b>Doğrulandı:</b> en az iki sayılan kaynak iddiayı destekliyor, sayılan hiçbiri karşı çıkmıyor.</li>' +
        '<li><b>Yanlış:</b> en az iki sayılan kaynak karşı çıkıyor, sayılan hiçbiri desteklemiyor.</li>' +
        '<li><b>Kontrol bekliyor:</b> diğer bütün durumlar (tek kaynak ya da çelişki).</li></ul>';
      kurallar.addEventListener('toggle', function () { kapali = !kurallar.open; });
      kutu.appendChild(kurallar);

      var cubuk = e('div', { class: 'sa-cubuk' });
      cubuk.appendChild(e('p', { class: 'sb2-ust', html: '<span>🔍 Mercek hakkı: <b class="sa-kalan">' + kalan + '</b></span><span>Yayın hakkı: <b class="sb2-hak" aria-label="' + hak + ' hak kaldı">' + haklar + '</b></span>' }));
      var sec = e('div', { class: 'sa-mercekler', role: 'group', 'aria-label': 'Mercek seç' });
      MERCEK.slice(0, s.mercek).forEach(function (m) {
        var d = dugme(m.ad, 'sa-mercek' + (mercek === m.id ? ' secili' : ''), function () { mercek = m.id; ciz(); });
        d.setAttribute('aria-pressed', mercek === m.id ? 'true' : 'false');
        sec.appendChild(d);
      });
      cubuk.appendChild(sec);
      kutu.appendChild(cubuk);
      kutu.appendChild(e('p', { class: 'sb2-ip' }, 'Merceği seç, sonra incelemek istediğin kaynağa dokun.'));

      p.iddialar.forEach(function (d, n) {
        var bolum = e('section', { class: 'sa-iddia' });
        bolum.appendChild(e('h3', {}, (n + 1) + '. İddia: ' + d.iddia));
        var liste = e('div', { class: 'sa-kaynaklar' });
        d.kaynaklar.forEach(function (k) {
          var sayilmaz = durum(k, p.mercekler) === 0;
          var kd = dugme('', 'sa-kaynak' + (sayilmaz ? ' elendi' : ''), function () {
            if (k.acik[mercek] || kalan < 1) return;
            k.acik[mercek] = true; kalan--; ciz();
          });
          kd.disabled = bitti || kalan < 1 || !!k.acik[mercek];
          kd.innerHTML = '<b>' + k.tur + '</b><span class="sa-metin">«' + k.metin + '»</span>' +
            MERCEK.filter(function (m) { return k.acik[m.id]; }).map(function (m) {
              return '<span class="sa-bilgi' + (k.kusur === m.id ? ' kusur' : '') + '">' + m.ad.split(' ')[0] + ' ' + k.bilgi[m.id] + '</span>';
            }).join('');
          liste.appendChild(kd);
        });
        bolum.appendChild(liste);
        var kararlar = e('div', { class: 'sa-kararlar', role: 'group', 'aria-label': (n + 1) + '. iddia için karar' });
        KARARLAR.forEach(function (x) {
          var b = dugme(x[1], 'sa-karar' + (secim[n] === x[0] ? ' secili' : ''), function () { secim[n] = x[0]; ciz(); });
          b.disabled = bitti;
          b.setAttribute('aria-pressed', secim[n] === x[0] ? 'true' : 'false');
          kararlar.appendChild(b);
        });
        bolum.appendChild(kararlar);
        kutu.appendChild(bolum);
      });

      if (rapor) kutu.appendChild(e('div', { class: 'sb2-rapor', 'aria-live': 'polite', html: rapor }));
      var alt = e('div', { class: 'sb2-dugmeler' });
      if (!bitti) {
        var y = dugme('📰 Kararları yayımla', 'btn btn-yesil', yayimla);
        y.disabled = Object.keys(secim).length < p.iddialar.length;
        alt.appendChild(y);
      }
      alt.appendChild(dugme('🎲 Yeni söylentiler', 'oy-arac', function () { api.sonuc.innerHTML = ''; yeni(); }));
      kutu.appendChild(alt);
      kutu.style.minHeight = '';
      w.scrollTo({ top: kaydir, behavior: 'instant' });
    }

    function yayimla() {
      var say = p.iddialar.filter(function (d, n) { return secim[n] === d.dogru; }).length;
      if (say === p.iddialar.length) {
        bitti = true; rapor = ''; ciz();
        api.bitir('🎉 Bültende tek yanlış yok!', 'Sahibi, tarihi, kökeni ve dayanağı kontrol edilmeden bir iddia doğrulanmış sayılmaz; aynı metnin kopyaları ayrı kaynak olmaz.');
        return;
      }
      hak--;
      if (hak > 0) rapor = '<p>❌ ' + p.iddialar.length + ' karardan <b>' + say + '</b> tanesi doğru. Hangisinin yanlış olduğunu sen bul.</p>';
      else {
        bitti = true;
        rapor = '<p>🔒 Bülten hatalı çıktı. Doğru kararlar:</p><ul>' + p.iddialar.map(function (d, n) {
          var d1 = d.kaynaklar.filter(function (k) { return !k.kusur && k.yon > 0; }).length;
          var y1 = d.kaynaklar.filter(function (k) { return !k.kusur && k.yon < 0; }).length;
          return '<li>' + (n + 1) + '. iddia: <b>' + KARARLAR.filter(function (x) { return x[0] === d.dogru; })[0][1] + '</b> (sayılan kaynaklarda ' + d1 + ' destek, ' + y1 + ' karşı)</li>';
        }).join('') + '</ul><p>«Yeni söylentiler» ile yeniden dene.</p>';
      }
      ciz();
    }
    yeni();
  }

  OY.oyun({
    anahtar: 'soylenti-avcisi',
    gorevler: SEVIYELER.map(function (s) {
      return { ad: s.ad, i: s.i, k: s.k, mercek: s.mercek, pay: s.pay,
        gorev: '<b>' + s.i + '</b> söylentinin her birine karar ver. Mercek hakkı her kaynağa her şeyi sormaya yetmez.' };
    }),
    serbest: null,
    kur: kur
  });
})(typeof window === 'undefined' ? {} : window);
