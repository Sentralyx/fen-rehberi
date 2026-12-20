// Köklü Rota: Pisagor bağıntısı ve kareköklü ifadelerle işlem (8. sınıf matematik oyunu)
(function (w) {
  'use strict';

  var N = 6; // noktalar 0..6

  /* ---------- Geometri (yalnız tam sayılarla) ---------- */
  function ayni(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  function capraz(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
  function ustunde(a, b, p) {
    return capraz(a, b, p) === 0 && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) &&
      p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
  }
  function kesisir(a, b, c, d) {
    var d1 = capraz(a, b, c), d2 = capraz(a, b, d), d3 = capraz(c, d, a), d4 = capraz(c, d, b);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return ustunde(a, b, c) || ustunde(a, b, d) || ustunde(c, d, a) || ustunde(c, d, b);
  }
  // √n = k√m
  function kok(n) {
    var k = 1;
    for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; }
    return [k, n];
  }
  function parcaKaresi(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
  // Uzunluk toplamı: { köklü kısım: katsayı }
  function uzunluk(yol) {
    var t = {};
    for (var i = 1; i < yol.length; i++) {
      var s = kok(parcaKaresi(yol[i - 1], yol[i]));
      t[s[1]] = (t[s[1]] || 0) + s[0];
    }
    return t;
  }
  function esit(a, b) {
    var k = Object.keys(a);
    return k.length === Object.keys(b).length && k.every(function (x) { return a[x] === b[x]; });
  }
  function deger(t) { return Object.keys(t).reduce(function (s, m) { return s + t[m] * Math.sqrt(m); }, 0); }
  function yaz(t) {
    return Object.keys(t).map(Number).sort(function (a, b) { return a - b; }).map(function (m) {
      return m === 1 ? String(t[m]) : (t[m] === 1 ? '' : t[m]) + '√' + m;
    }).join(' + ') || '0';
  }
  function alan(yol) { // kapalı yol (son nokta = ilk nokta)
    var s = 0;
    for (var i = 1; i < yol.length; i++) s += yol[i - 1][0] * yol[i][1] - yol[i][0] * yol[i - 1][1];
    return Math.abs(s) / 2;
  }

  /* p'yi yolun sonuna eklemek kurallara uygun mu? Uygunsa null, değilse neden. */
  function eklenemez(b, yol, p) {
    var son = yol[yol.length - 1], kapanis = b.kapali && ayni(p, b.a);
    if (yol.length > b.parca) return 'Parça sayısı doldu.';
    if (ayni(p, son)) return 'Aynı noktadasın.';
    if (yol.some(function (q) { return ayni(q, p); }) && !(kapanis && yol.length === b.parca)) {
      return kapanis ? 'Şekli tam ' + b.parca + '. parçada kapatmalısın.' : 'Bir noktaya iki kez uğrayamazsın.';
    }
    if (b.kaya.some(function (r) { return ustunde(son, p, r); })) return 'Parça kayadan geçemez.';
    for (var i = 1; i < yol.length; i++) {
      var komsu = i === yol.length - 1, ilk = kapanis && i === 1;
      if (komsu) {
        // Ardışık iki parça aynı doğru üzerinde olamaz (düz devam ya da geri dönüş)
        if (capraz(yol[i - 1], yol[i], p) === 0) return 'Her noktada yön değiştirmelisin.';
      } else if (ilk) {
        if (capraz(son, p, yol[1]) === 0) return 'Her köşede yön değiştirmelisin.';
      } else if (kesisir(yol[i - 1], yol[i], son, p)) return 'Parçalar birbirini kesemez, birbirine değemez.';
    }
    return null;
  }

  function denetle(b, yol) {
    if (yol.length !== b.parca + 1) return { dogru: false, neden: 'parca' };
    for (var i = 1; i < yol.length; i++) if (eklenemez(b, yol.slice(0, i), yol[i])) return { dogru: false, neden: 'kural' };
    if (!ayni(yol[0], b.a) || !ayni(yol[yol.length - 1], b.kapali ? b.a : b.b)) return { dogru: false, neden: 'uc' };
    if (!b.yildiz.every(function (y) { return yol.some(function (q) { return ayni(q, y); }); })) return { dogru: false, neden: 'yildiz' };
    var u = uzunluk(yol);
    if (!esit(u, b.hedef)) return { dogru: false, neden: 'uzunluk', uzunluk: u };
    if (b.kapali && alan(yol) !== b.alan) return { dogru: false, neden: 'alan', alan: alan(yol) };
    return { dogru: true };
  }

  // Bütün çözümler (kanıt betiği için). Kapalı şekilde iki yönden çizim tek sayılır.
  function cozumler(b, enFazla) {
    var bulunan = [], gorulen = {}, noktalar = [], tavan = deger(b.hedef) + 1e-9;
    for (var x = 0; x <= N; x++) for (var y = 0; y <= N; y++) {
      var p = [x, y];
      if (!b.kaya.some(function (r) { return ayni(r, p); })) noktalar.push(p);
    }
    (function ara(yol, boy) {
      if (enFazla && bulunan.length >= enFazla) return;
      if (yol.length === b.parca + 1) {
        if (denetle(b, yol).dogru) {
          var a = yol.map(String).join(';'), ters = yol.slice().reverse().map(String).join(';');
          var an = b.kapali && ters < a ? ters : a;
          if (!gorulen[an]) { gorulen[an] = 1; bulunan.push(yol.slice()); }
        }
        return;
      }
      var sonParca = yol.length === b.parca;
      var adaylar = sonParca ? [b.kapali ? b.a : b.b] : noktalar;
      var son = yol[yol.length - 1];
      for (var i = 0; i < adaylar.length; i++) {
        var q = adaylar[i], yeni = boy + Math.sqrt(parcaKaresi(son, q));
        if (yeni > tavan || eklenemez(b, yol, q)) continue;
        if (!sonParca && !b.kapali && ayni(q, b.b)) continue;
        yol.push(q); ara(yol, yeni); yol.pop();
      }
    })([b.a], 0);
    return bulunan;
  }

  /*VERI*/
  var SEVIYELER = [
    { ad: "İlk hipotenüs", gorev: "İki parçalık rotanın uzunluğu tam istenen gibi olmalı. Önce hangi kökün hangi dik kenarlardan çıktığını bul.", bulmacalar: [
      {"parca":2,"kapali":false,"a":[2,4],"b":[1,0],"kaya":[[6,2],[4,1],[4,5]],"yildiz":[],"hedef":{"5":2,"13":1},"alan":0},
      {"parca":2,"kapali":false,"a":[0,2],"b":[1,6],"kaya":[[0,5],[5,1],[6,2]],"yildiz":[],"hedef":{"2":5,"37":1},"alan":0},
      {"parca":2,"kapali":false,"a":[6,3],"b":[1,5],"kaya":[[0,0],[0,3],[5,3]],"yildiz":[],"hedef":{"10":1,"37":1},"alan":0}
    ] },
    { ad: "Benzer terimler", gorev: "Aynı köklü terimler toplanmış olabilir: toplamı parçalarına sen ayır.", bulmacalar: [
      {"parca":3,"kapali":false,"a":[5,5],"b":[4,0],"kaya":[[6,1],[1,0],[5,2],[0,0]],"yildiz":[],"hedef":{"1":3,"2":4,"13":1},"alan":0},
      {"parca":3,"kapali":false,"a":[4,0],"b":[1,5],"kaya":[[4,5],[4,4],[3,0],[2,4]],"yildiz":[],"hedef":{"1":1,"5":2,"29":1},"alan":0},
      {"parca":3,"kapali":false,"a":[6,2],"b":[1,0],"kaya":[[0,0],[2,4],[1,4],[4,4]],"yildiz":[],"hedef":{"1":2,"10":2,"37":1},"alan":0}
    ] },
    { ad: "Kök dışına çıkar", gorev: "√18, √20, √45 gibi uzunluklar a√b biçimine dönüşür. Hedefi buna göre çöz.", bulmacalar: [
      {"parca":3,"kapali":false,"a":[2,5],"b":[1,1],"kaya":[[4,2],[6,2],[6,5],[1,0]],"yildiz":[],"hedef":{"2":4,"5":3},"alan":0},
      {"parca":3,"kapali":false,"a":[6,3],"b":[4,6],"kaya":[[4,4],[1,2],[5,0],[5,1]],"yildiz":[],"hedef":{"2":2,"5":5},"alan":0},
      {"parca":3,"kapali":false,"a":[1,2],"b":[4,3],"kaya":[[6,4],[6,0],[6,1],[6,5]],"yildiz":[],"hedef":{"2":3,"10":1,"34":1},"alan":0}
    ] },
    { ad: "Yıldızdan geç", gorev: "Dört parçalı rota: yıldıza uğra, kayalardan kaç.", bulmacalar: [
      {"parca":4,"kapali":false,"a":[3,0],"b":[0,6],"kaya":[[0,2],[4,4],[4,0],[2,3],[6,4]],"yildiz":[[6,2]],"hedef":{"1":4,"2":2,"37":1},"alan":0},
      {"parca":4,"kapali":false,"a":[0,1],"b":[1,6],"kaya":[[5,4],[1,4],[0,4],[2,1],[2,6]],"yildiz":[[2,0]],"hedef":{"1":5,"5":2,"13":1,"34":1},"alan":0},
      {"parca":4,"kapali":false,"a":[0,0],"b":[6,2],"kaya":[[4,3],[0,4],[6,4],[5,1],[5,4]],"yildiz":[[4,6]],"hedef":{"2":4,"10":1,"13":2,"34":1},"alan":0}
    ] },
    { ad: "İki yıldız", gorev: "Beş parça, iki yıldız. Toplamın hangi parçalardan oluşacağını baştan planla.", bulmacalar: [
      {"parca":5,"kapali":false,"a":[3,6],"b":[5,1],"kaya":[[4,4],[6,2],[4,1],[5,5],[0,2],[1,2],[3,1],[6,1]],"yildiz":[[6,6],[4,5]],"hedef":{"2":1,"10":1,"13":2,"26":1,"37":1},"alan":0},
      {"parca":5,"kapali":false,"a":[2,5],"b":[2,1],"kaya":[[6,2],[2,2],[3,6],[6,3],[5,0],[1,0],[2,6],[1,4]],"yildiz":[[4,2],[1,1]],"hedef":{"1":1,"2":2,"10":2,"29":1},"alan":0},
      {"parca":5,"kapali":false,"a":[0,5],"b":[4,3],"kaya":[[2,4],[5,5],[0,6],[3,5],[0,1],[1,3],[6,2],[4,6]],"yildiz":[[2,5],[1,2]],"hedef":{"5":2,"10":1,"17":1,"26":1,"37":1},"alan":0}
    ] },
    { ad: "Çevre ve alan", gorev: "Kapalı şekil çiz: hem çevresi hem alanı tutmalı.", bulmacalar: [
      {"parca":4,"kapali":true,"a":[2,4],"b":[2,4],"kaya":[[4,4],[0,1],[4,1]],"yildiz":[],"hedef":{"1":7,"2":4,"13":1},"alan":13},
      {"parca":4,"kapali":true,"a":[0,0],"b":[0,0],"kaya":[[1,3],[0,2],[5,5]],"yildiz":[],"hedef":{"1":9,"10":1,"61":1},"alan":19.5},
      {"parca":4,"kapali":true,"a":[6,2],"b":[6,2],"kaya":[[2,5],[2,3],[3,6]],"yildiz":[],"hedef":{"1":9,"2":2,"13":1},"alan":11}
    ] },
    { ad: "Usta mimar", gorev: "Beşgen: çevre, alan ve yıldız şartının üçü birden. Şekil içe girintili de olabilir.", bulmacalar: [
      {"parca":5,"kapali":true,"a":[6,2],"b":[6,2],"kaya":[[0,1],[2,6],[3,6],[5,2],[0,0]],"yildiz":[[6,5]],"hedef":{"1":3,"13":1,"17":2,"34":1},"alan":7.5},
      {"parca":5,"kapali":true,"a":[6,1],"b":[6,1],"kaya":[[1,0],[3,5],[1,2],[5,4],[1,1]],"yildiz":[[5,5]],"hedef":{"2":4,"5":1,"26":1,"61":1},"alan":10.5},
      {"parca":5,"kapali":true,"a":[2,3],"b":[2,3],"kaya":[[6,3],[6,6],[1,4],[2,2],[4,4]],"yildiz":[[3,4]],"hedef":{"1":2,"2":2,"5":2,"10":1},"alan":7.5}
    ] }
  ];
  /*VERI-SON*/

  var KR = { N: N, SEVIYELER: SEVIYELER, kok: kok, uzunluk: uzunluk, yaz: yaz, alan: alan, eklenemez: eklenemez, denetle: denetle, cozumler: cozumler };
  if (typeof module !== 'undefined' && module.exports) { module.exports = KR; return; }
  w.KR = KR;

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e, sv = OY.sv;
  var B = 60, K = 34; // kare boyu, kenar boşluğu
  function px(p) { return K + p[0] * B; }
  function py(p) { return K + (N - p[1]) * B; }

  function kur(g, i, api) {
    var b, yol, bitti;
    var kok_ = e('div', { class: 'mz kr' });
    api.alan.appendChild(kok_);
    var ui = MZ.kur(kok_);
    var hedefKutu = e('div', { class: 'mz-hedef' });
    var durum = e('p', { class: 'kr-durum', 'aria-live': 'polite' });
    var tahta = e('div', { class: 'kr-tahta' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [hedefKutu, ui.haklar, tahta, durum, dugmeler, ui.bildirim].forEach(function (x) { kok_.appendChild(x); });
    var gonder = ui.dugme('📏 Ölç ve gönder', 'btn btn-yesil', olc);
    dugmeler.appendChild(gonder);
    dugmeler.appendChild(ui.dugme('↩ Geri al', 'oy-arac', function () {
      if (!bitti && yol.length > 1) { yol.pop(); ui.soyle(ui.kalan ? '' : ui.bildirim.innerHTML, 'yanlis'); ciz(); }
    }));
    dugmeler.appendChild(ui.dugme('🧽 Temizle', 'oy-arac', function () { if (!bitti) { yol = [b.a]; ui.soyle(''); ciz(); } }));

    function yeni() {
      b = MZ.sirala(g); yol = [b.a]; bitti = false; ui.kalan = MZ.HAK; ui.haklarCiz(); ui.soyle('');
      hedefKutu.innerHTML = '<p>' + (b.kapali
        ? 'A köşesinden başlayan <b>' + b.parca + ' kenarlı</b> kapalı şekil çiz ve A’da bitir.'
        : 'A’dan B’ye <b>tam ' + b.parca + ' parçalı</b> bir rota çiz.') + '</p>' +
        '<p class="mz-buyuk">' + (b.kapali ? 'Çevre' : 'Toplam uzunluk') + ' = <b>' + yaz(b.hedef) + '</b> birim' +
        (b.kapali ? ' &nbsp;·&nbsp; Alan = <b>' + String(b.alan).replace('.', ',') + '</b> birimkare' : '') + '</p>' +
        (b.yildiz.length ? '<p>⭐ Her yıldız bir köşe noktan olmalı.</p>' : '');
      ciz();
    }

    function ciz() {
      tahta.innerHTML = '';
      var boy = 2 * K + N * B;
      var s = document.createElementNS(OY.NS, 'svg');
      s.setAttribute('viewBox', '0 0 ' + boy + ' ' + boy);
      s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Noktalı kâğıt. İki komşu nokta arası 1 birim.');
      for (var t = 0; t <= N; t++) {
        sv('line', { x1: px([t, 0]), y1: py([t, 0]), x2: px([t, N]), y2: py([t, N]), class: 'kr-izgara' }, s);
        sv('line', { x1: px([0, t]), y1: py([0, t]), x2: px([N, t]), y2: py([N, t]), class: 'kr-izgara' }, s);
      }
      if (yol.length > 1) sv('polyline', { points: yol.map(function (p) { return px(p) + ',' + py(p); }).join(' '), class: 'kr-yol' }, s);
      for (var x = 0; x <= N; x++) for (var y = N; y >= 0; y--) nokta(s, [x, y]);
      tahta.appendChild(s);
      durum.innerHTML = 'Parça: <b>' + (yol.length - 1) + ' / ' + b.parca + '</b> · Uzunluklar gönderince ölçülür.';
      gonder.disabled = bitti || !ui.kalan || yol.length !== b.parca + 1 || !ayni(yol[yol.length - 1], b.kapali ? b.a : b.b);
    }

    function nokta(s, p) {
      var kaya = b.kaya.some(function (r) { return ayni(r, p); });
      var yildiz = b.yildiz.some(function (r) { return ayni(r, p); });
      var ad = ayni(p, b.a) ? 'A' : (!b.kapali && ayni(p, b.b) ? 'B' : '');
      var secili = yol.some(function (q) { return ayni(q, p); });
      var g_ = sv('g', {
        class: 'kr-nokta' + (kaya ? ' kaya' : '') + (secili ? ' secili' : '') + (ad ? ' uc' : ''),
        'data-n': p[0] + ',' + p[1]
      }, s);
      sv('circle', { cx: px(p), cy: py(p), r: 26, class: 'kr-dokun' }, g_);
      if (kaya) w.MZ.kaya(g_, px(p), py(p), 1.2);
      else {
        sv('circle', { cx: px(p), cy: py(p), r: ad ? 15 : 7, class: 'kr-pul' }, g_);
        if (yildiz) sv('text', { x: px(p), y: py(p) + 10, class: 'kr-simge' }, g_).textContent = '⭐';
        if (ad) sv('text', { x: px(p), y: py(p) + 6, class: 'kr-ad' }, g_).textContent = ad;
        g_.setAttribute('tabindex', '0'); g_.setAttribute('role', 'button');
        g_.setAttribute('aria-label', (ad ? ad + ' noktası, ' : '') + 'sağa ' + p[0] + ', yukarı ' + p[1] + (yildiz ? ', yıldız' : ''));
        g_.addEventListener('click', function () { sec(p); });
        g_.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sec(p); } });
      }
    }

    function sec(p) {
      if (bitti || !ui.kalan) return;
      if (yol.length > 1 && ayni(p, yol[yol.length - 1])) { yol.pop(); ui.soyle(''); ciz(); return; }
      var neden = eklenemez(b, yol, p);
      if (neden) { ui.soyle(neden, 'yanlis'); return; }
      yol.push(p); ui.soyle(''); ciz();
    }

    function olc() {
      if (bitti || !ui.kalan) return;
      var r = denetle(b, yol);
      var satir = [];
      for (var k = 1; k < yol.length; k++) {
        var kare = parcaKaresi(yol[k - 1], yol[k]), s = kok(kare), t = {};
        t[s[1]] = s[0];
        satir.push(s[1] === kare ? yaz(t) : '√' + kare + ' = ' + yaz(t));
      }
      var dokum = 'Parçaların: ' + satir.join(', ') + '.<br>Toplam: <b>' + yaz(uzunluk(yol)) + '</b>.';
      if (r.dogru) {
        bitti = true; ciz();
        ui.soyle('✅ ' + dokum, 'dogru');
        api.bitir('🎉 Rota tamam!', 'Her parça, dik kenarları kareli çizgiler üzerinde olan bir dik üçgenin hipotenüsüdür (Pisagor). ' +
          'Yalnız kök içleri aynı olan terimler toplanır: ' + yaz(b.hedef) + (b.kapali ? '; alan ' + String(b.alan).replace('.', ',') + ' birimkare.' : '.'));
        return;
      }
      var m = dokum + '<br>';
      if (r.neden === 'yildiz') m += 'Bir yıldızı köşe yapmadın.';
      else if (r.neden === 'uzunluk') m += 'İstenen ' + yaz(b.hedef) + '. Senin rotan ' + (deger(r.uzunluk) > deger(b.hedef) ? '<b>daha uzun</b>.' : '<b>daha kısa</b>.') +
        (Math.abs(deger(r.uzunluk) - deger(b.hedef)) < 0.6 ? ' Sayıca yakın olsa da köklü terimler aynı değil.' : '');
      else if (r.neden === 'alan') m += 'Çevre doğru! Ama alan ' + String(r.alan).replace('.', ',') + ' birimkare oldu; istenen ' + String(b.alan).replace('.', ',') + '.';
      ui.soyle(m, 'yanlis');
      ui.harca(yeni);
      ciz();
    }

    yeni();
  }

  OY.oyun({ anahtar: 'matematik-koklu-rota-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
