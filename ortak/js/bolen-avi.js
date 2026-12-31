// Bölen Avı: çarpanlar, asal çarpanlar ve strateji (6-8. sınıf matematik oyunu)
(function (w) {
  'use strict';

  // Kalan sayılar içinde n'nin kendisinden küçük bölenleri
  function bolenler(kalan, n) { return kalan.filter(function (d) { return d < n && n % d === 0; }); }
  function alinabilir(kalan, n) { return kalan.indexOf(n) >= 0 && bolenler(kalan, n).length > 0; }
  function al(kalan, n) {
    var b = bolenler(kalan, n);
    return { kalan: kalan.filter(function (d) { return d !== n && b.indexOf(d) < 0; }), rakip: b };
  }
  function toplam(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

  // En yüksek puan (bütün yollar denenir; kanıt betiği için). En çok 30 sayı.
  function enIyi(sayilar) {
    var s = sayilar.slice().sort(function (a, b) { return a - b; }), n = s.length, hafiza = new Map(), yol = [];
    var maske = s.map(function (x) {
      return s.reduce(function (m, d, j) { return d < x && x % d === 0 ? m | (1 << j) : m; }, 0);
    });
    function f(m) {
      var v = hafiza.get(m);
      if (v !== undefined) return v;
      v = 0;
      for (var i = 0; i < n; i++) {
        if (!(m & (1 << i)) || !(m & maske[i])) continue;
        var t = s[i] + f(m & ~maske[i] & ~(1 << i));
        if (t > v) v = t;
      }
      hafiza.set(m, v);
      return v;
    }
    var m = (1 << n) - 1, puan = f(m), kalanPuan = puan;
    while (kalanPuan > 0) {
      for (var i = 0; i < n; i++) {
        if (!(m & (1 << i)) || !(m & maske[i])) continue;
        var y = m & ~maske[i] & ~(1 << i);
        if (s[i] + f(y) === kalanPuan) { yol.push(s[i]); kalanPuan -= s[i]; m = y; break; }
      }
    }
    return { puan: puan, yol: yol };
  }

  // Bir sayının asal çarpanlı yazılışı: 72 → 2³·3²
  var UST = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
  function carpanli(n) {
    if (n === 1) return '1';
    var p = [];
    for (var d = 2; n > 1; d++) {
      var k = 0;
      while (n % d === 0) { n /= d; k++; }
      if (k) p.push(d + (k > 1 ? UST[k] : ''));
    }
    return p.join('·');
  }

  /*VERI*/
  var SEVIYELER = [
    { ad: "İlk av", gorev: "En büyük sayıyla başlamak her zaman kazandırmaz. Rakibe en az ne verirsin?", bulmacalar: [
      {"sayilar":[1,2,3,6,7,10,12,14,16,18],"hedef":51},
      {"sayilar":[1,2,3,6,7,8,12,15,16,18],"hedef":56},
      {"sayilar":[1,3,4,7,8,9,11,12,17,18],"hedef":55}
    ] },
    { ad: "Asal tuzağı", gorev: "Masadaki asalların bölenleri yalnız 1’dir. 1 bir kez gider!", bulmacalar: [
      {"sayilar":[1,2,4,5,6,8,10,11,14,15,16,20,22,24],"hedef":111},
      {"sayilar":[1,3,4,5,6,7,8,9,10,11,14,16,22,24],"hedef":99},
      {"sayilar":[1,3,4,5,6,8,12,13,14,17,19,20,23,24],"hedef":85}
    ] },
    { ad: "Sıra önemli", gorev: "Aynı sayıları farklı sırayla almak puanı değiştirir.", bulmacalar: [
      {"sayilar":[1,2,3,4,7,9,10,11,12,13,14,15,16,17,23,27,28,30],"hedef":146},
      {"sayilar":[1,2,3,4,5,6,7,9,11,12,13,16,22,25,26,27,28,29],"hedef":185},
      {"sayilar":[1,3,5,6,8,9,11,12,14,17,18,19,22,24,26,27,29,30],"hedef":150}
    ] },
    { ad: "Uzun plan", gorev: "Sonda almak istediğin sayının bölenini şimdiden koru.", bulmacalar: [
      {"sayilar":[1,2,3,4,5,7,9,10,11,14,15,18,19,20,23,24,26,28,32,33,34,36],"hedef":245},
      {"sayilar":[1,2,4,6,7,8,9,10,11,12,13,14,18,19,22,24,25,27,28,29,31,35],"hedef":207},
      {"sayilar":[1,3,5,7,8,9,10,11,12,13,16,20,21,22,24,25,27,28,30,31,32,35],"hedef":250}
    ] },
    { ad: "Bölen ailesi", gorev: "Masadaki sayıların tümü aynı sayının bölenlerinden.", bulmacalar: [
      {"sayilar":[1,2,4,5,6,8,10,15,20,30,36,40,60,72,90,120,180,360],"hedef":843,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,2,3,4,5,6,7,10,20,21,28,35,70,84,105,140,210,420],"hedef":1015,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,3,4,6,7,8,9,12,14,18,21,24,28,56,63,84,168,504],"hedef":938,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."}
    ] },
    { ad: "Üslü av", gorev: "Daha kalabalık bir bölen ailesi.", bulmacalar: [
      {"sayilar":[1,3,4,5,6,8,9,10,12,15,16,20,24,30,36,40,60,80,90,144,180,240,720],"hedef":1485,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,2,3,4,5,6,7,10,15,20,21,24,28,30,35,40,42,60,70,84,105,168,420],"hedef":1008,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,2,4,5,6,8,9,10,15,18,30,36,45,60,72,90,108,120,180,216,270,540,1080],"hedef":2456,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."}
    ] },
    { ad: "Büyük av", gorev: "Karışık üslü sayılar: her hamleden önce bölen ilişkilerini çıkar.", bulmacalar: [
      {"sayilar":[1,10,12,15,20,24,27,30,36,40,54,90,96,108,120,135,144,150,180,200,225,270,360,400,432,450],"hedef":2854,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,4,10,16,20,32,40,54,64,72,75,108,120,135,144,150,160,180,225,240,300,360,432,450,600,675],"hedef":3640,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."},
      {"sayilar":[1,16,20,24,36,45,48,50,54,60,75,80,96,108,120,135,160,180,200,300,320,400,432,480,576,720],"hedef":3845,"carpanli":true,"anlatim":"Sayılar asal çarpanlarına ayrılmış yazılı: bir sayının bölenini üslerden anlarsın (2²·3 sayısı 2·3’ü böler, 2³’ü bölmez)."}
    ] }
  ];
  /*VERI-SON*/

  var BA = { SEVIYELER: SEVIYELER, bolenler: bolenler, alinabilir: alinabilir, al: al, toplam: toplam, enIyi: enIyi, carpanli: carpanli };
  if (typeof module !== 'undefined' && module.exports) { module.exports = BA; return; }
  w.BA = BA;

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e;

  function kur(g, i, api) {
    var b, kalan, benim, rakip, secili, bitti;
    var kok = e('div', { class: 'mz ba' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var hedefKutu = e('div', { class: 'mz-hedef' });
    var puan = e('div', { class: 'ba-puan', 'aria-live': 'polite' });
    var izgara = e('div', { class: 'ba-izgara', role: 'group', 'aria-label': 'Sayılar' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    var gecmis = e('ol', { class: 'ba-gecmis', 'aria-label': 'Hamlelerin' });
    [hedefKutu, ui.haklar, puan, izgara, dugmeler, ui.bildirim, gecmis].forEach(function (x) { kok.appendChild(x); });
    var alDugme = ui.dugme('🎯 Al', 'btn btn-yesil', hamle);
    dugmeler.appendChild(alDugme);
    dugmeler.appendChild(ui.dugme('🏳️ Baştan başla (1 hak)', 'oy-arac', function () {
      if (bitti || !ui.kalan || kalan.length === b.sayilar.length) return;
      ui.soyle('Bu oyunu bıraktın.', 'yanlis');
      if (!ui.harca(yeni)) bastan();
    }));

    function yaz(n) { return b.carpanli ? carpanli(n) : String(n); }
    function yeni() { b = MZ.sirala(g); ui.kalan = MZ.HAK; ui.haklarCiz(); ui.soyle(''); bastan(); }
    function bastan() {
      kalan = b.sayilar.slice(); benim = 0; rakip = 0; secili = null; bitti = false; gecmis.innerHTML = '';
      hedefKutu.innerHTML = '<p>Bir sayı al: puanı senin olur, masada kalan <b>bütün bölenleri rakibe</b> gider. ' +
        'Masada böleni kalmayan sayı alınamaz; alınamayanlar sonunda rakibindir.</p>' +
        (b.anlatim ? '<p>' + b.anlatim + '</p>' : '') +
        '<p class="mz-buyuk">Hedef: en az <b>' + b.hedef + '</b> puan <span>(masadaki toplam ' + toplam(b.sayilar) + ')</span></p>';
      ciz();
    }

    function ciz() {
      puan.innerHTML = '<span>Sen <b>' + benim + '</b></span><span>Rakip <b>' + rakip + '</b></span>';
      izgara.innerHTML = '';
      b.sayilar.forEach(function (n) {
        var var_ = kalan.indexOf(n) >= 0;
        var d = ui.dugme(yaz(n), 'ba-sayi' + (var_ ? '' : ' gitti') + (n === secili ? ' secili' : ''), function () {
          if (bitti || !ui.kalan) return;
          secili = secili === n ? null : n; ui.soyle(''); ciz();
        });
        d.disabled = !var_;
        d.setAttribute('aria-pressed', n === secili);
        izgara.appendChild(d);
      });
      alDugme.textContent = secili === null ? '🎯 Önce bir sayı seç' : '🎯 ' + yaz(secili) + ' sayısını al';
      alDugme.disabled = secili === null || bitti || !ui.kalan;
    }

    function hamle() {
      if (secili === null || bitti || !ui.kalan) return;
      if (!alinabilir(kalan, secili)) {
        ui.soyle(yaz(secili) + ' alınamaz: masada onu bölen başka sayı kalmadı.', 'yanlis');
        return;
      }
      var n = secili, s = al(kalan, n);
      kalan = s.kalan; benim += n; rakip += toplam(s.rakip); secili = null;
      gecmis.appendChild(e('li', {}, 'Sen ' + yaz(n) + ' aldın; rakibe ' + s.rakip.map(yaz).join(', ') + ' gitti.'));
      if (kalan.some(function (x) { return alinabilir(kalan, x); })) { ui.soyle(''); ciz(); return; }
      var artan = toplam(kalan);
      rakip += artan;
      if (kalan.length) gecmis.appendChild(e('li', {}, 'Alınamayanlar rakibe gitti: ' + kalan.map(yaz).join(', ') + '.'));
      kalan = [];
      if (benim >= b.hedef) {
        bitti = true; ciz();
        ui.soyle('✅ ' + benim + ' puan topladın.', 'dogru');
        api.bitir('🎉 Hedefi geçtin!', 'En büyük sayıyı hemen almak çoğu zaman kazandırmaz: her hamlede rakibe ne kadar az bölen verdiğini ' +
          've ileride hangi sayıların bölensiz kalacağını birlikte düşünmek gerekir.');
        return;
      }
      ciz();
      ui.soyle(benim + ' puanda kaldın; hedefe ' + (b.hedef - benim) + ' puan vardı. İlk hamlelerini ve sıranı yeniden düşün.', 'yanlis');
      if (!ui.harca(yeni)) ui.bildirim.appendChild(ui.dugme('↺ Aynı sayılarla tekrar dene', 'btn btn-sari mz-yeni', function () { ui.soyle(''); bastan(); }));
    }

    yeni();
  }

  OY.oyun({ anahtar: 'matematik-bolen-avi-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
