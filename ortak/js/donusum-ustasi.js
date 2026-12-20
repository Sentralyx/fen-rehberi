// Dönüşüm Ustası: öteleme ve yansımayı ardışık uygulama (7-8. sınıf matematik oyunu)
(function (w) {
  'use strict';

  var S = 5; // koordinatlar −5..5

  /* Kartlar: ['o', dx, dy] öteleme · ['x'] x eksenine göre yansıma · ['y'] y eksenine göre
     ['dx', a] x = a doğrusuna göre · ['dy', b] y = b doğrusuna göre */
  function uygulaNokta(k, p) {
    if (k[0] === 'o') return [p[0] + k[1], p[1] + k[2]];
    if (k[0] === 'x') return [p[0], -p[1] || 0];
    if (k[0] === 'y') return [-p[0] || 0, p[1]];
    if (k[0] === 'dx') return [2 * k[1] - p[0], p[1]];
    return [p[0], 2 * k[1] - p[1]];
  }
  function uygula(k, sekil) { return sekil.map(function (p) { return uygulaNokta(k, p); }); }
  function capraz(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
  // nokta üçgenin içinde ya da kenarında mı?
  function icinde(sekil, p) {
    var a = capraz(sekil[0], sekil[1], p), b = capraz(sekil[1], sekil[2], p), c = capraz(sekil[2], sekil[0], p);
    return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
  }
  function tahtada(sekil) { return sekil.every(function (p) { return Math.abs(p[0]) <= S && Math.abs(p[1]) <= S; }); }
  function ayniSekil(a, b) { return a.every(function (p, i) { return p[0] === b[i][0] && p[1] === b[i][1]; }); }

  /* program: kart sıra numaraları. Sonuç: { dogru, neden, adim, izler } */
  function calistir(b, program) {
    var sekil = b.sekil, izler = [sekil], alinan = b.yildiz.map(function () { return false; });
    for (var i = 0; i < program.length; i++) {
      sekil = uygula(b.kartlar[program[i]], sekil);
      izler.push(sekil);
      if (!tahtada(sekil)) return { dogru: false, neden: 'disari', adim: i + 1, izler: izler };
      if (b.kaya.some(function (r) { return icinde(sekil, r); })) return { dogru: false, neden: 'kaya', adim: i + 1, izler: izler };
      b.yildiz.forEach(function (y, k) { if (icinde(sekil, y)) alinan[k] = true; });
    }
    if (!ayniSekil(sekil, b.hedef)) return { dogru: false, neden: 'hedef', izler: izler };
    if (alinan.indexOf(false) >= 0) return { dogru: false, neden: 'yildiz', izler: izler };
    return { dogru: true, izler: izler };
  }

  // Tam b.adim kartlı bütün çözümler (her kart en fazla bir kez)
  function cozumler(b, adim) {
    var bulunan = [], n = adim || b.adim;
    (function ara(program, kullanilan) {
      if (program.length === n) { if (calistir(b, program).dogru) bulunan.push(program.slice()); return; }
      for (var i = 0; i < b.kartlar.length; i++) {
        if (kullanilan[i]) continue;
        kullanilan[i] = true; program.push(i);
        var r = calistir(b, program);
        if (r.neden !== 'kaya' && r.neden !== 'disari') ara(program, kullanilan);
        program.pop(); kullanilan[i] = false;
      }
    })([], []);
    return bulunan;
  }

  function sayi(n) { return n < 0 ? '−' + (-n) : String(n); }
  function kartAdi(k) {
    if (k[0] === 'o') {
      var y = [];
      if (k[1]) y.push(Math.abs(k[1]) + ' br ' + (k[1] > 0 ? 'sağa' : 'sola'));
      if (k[2]) y.push(Math.abs(k[2]) + ' br ' + (k[2] > 0 ? 'yukarı' : 'aşağı'));
      return '➡️ ' + y.join(', ');
    }
    if (k[0] === 'x') return '⇅ x eksenine göre yansıt';
    if (k[0] === 'y') return '⇄ y eksenine göre yansıt';
    return (k[0] === 'dx' ? '⇄ x' : '⇅ y') + ' = ' + sayi(k[1]) + ' doğrusuna göre yansıt';
  }
  function koordinat(p) { return '(' + sayi(p[0]) + ', ' + sayi(p[1]) + ')'; }

  /*VERI*/
  var SEVIYELER = [
    { ad: "Üç hamle", gorev: "Üç kartı doğru sırayla seç. Üçgenin yönünün nasıl döndüğüne dikkat et.", bulmacalar: [
      {"adim":3,"sekil":[[3,1],[5,1],[3,2]],"kartlar":[["o",-4,-1],["y"],["o",-1,-1],["x"],["o",-1,-3]],"kaya":[],"yildiz":[],"hedef":[[-2,-2],[-4,-2],[-2,-3]],"gizli":false},
      {"adim":3,"sekil":[[3,1],[5,1],[3,0]],"kartlar":[["y"],["o",2,-4],["o",-4,0],["x"],["o",-4,1]],"kaya":[],"yildiz":[],"hedef":[[1,0],[-1,0],[1,1]],"gizli":false},
      {"adim":3,"sekil":[[-1,-1],[0,-1],[-1,-3]],"kartlar":[["x"],["o",4,4],["y"],["o",-2,-1],["o",-4,-1]],"kaya":[],"yildiz":[],"hedef":[[3,0],[2,0],[3,2]],"gizli":false}
    ] },
    { ad: "Kayalıklar", gorev: "Aynı sonuca giden her sıra güvenli değil: kayalara değmeden ilerle.", bulmacalar: [
      {"adim":3,"sekil":[[-3,-3],[-2,-3],[-3,-1]],"kartlar":[["dx",-1],["o",1,-2],["x"],["y"],["o",-2,-2],["o",-2,4]],"kaya":[[4,5],[4,1],[-5,-2],[1,-2]],"yildiz":[],"hedef":[[-1,3],[0,3],[-1,1]],"gizli":false},
      {"adim":3,"sekil":[[-1,3],[1,3],[-1,2]],"kartlar":[["o",1,-3],["dy",-2],["o",-3,3],["x"],["y"],["o",2,-3]],"kaya":[[-2,0],[5,-2],[2,1],[4,3]],"yildiz":[],"hedef":[[-1,-4],[-3,-4],[-1,-3]],"gizli":false},
      {"adim":3,"sekil":[[-1,2],[1,2],[-1,3]],"kartlar":[["o",4,2],["x"],["o",3,2],["dy",1],["o",3,-2],["y"]],"kaya":[[1,4],[-5,-3],[-2,0],[3,-5]],"yildiz":[],"hedef":[[-3,-4],[-5,-4],[-3,-5]],"gizli":false}
    ] },
    { ad: "Eksen dışı ayna", gorev: "x = a ve y = b doğrularına göre yansımalar devrede.", bulmacalar: [
      {"adim":4,"sekil":[[1,-3],[2,-3],[1,-5]],"kartlar":[["o",3,-2],["y"],["o",-1,2],["dx",1],["x"],["dy",1],["o",-2,-2]],"kaya":[[-1,-5],[-5,-4],[1,1],[-1,2]],"yildiz":[],"hedef":[[2,3],[3,3],[2,1]],"gizli":false},
      {"adim":4,"sekil":[[-1,2],[0,2],[-1,4]],"kartlar":[["o",4,-3],["o",-4,-3],["x"],["y"],["dx",-2],["dy",1],["o",-3,0]],"kaya":[[-3,-2],[-4,-1],[-2,-4],[-4,-4]],"yildiz":[],"hedef":[[-2,1],[-3,1],[-2,-1]],"gizli":false},
      {"adim":4,"sekil":[[3,-1],[2,-1],[3,-3]],"kartlar":[["o",4,1],["x"],["o",-3,2],["o",3,0],["dx",1],["dx",-2],["y"]],"kaya":[[2,3],[0,-1],[5,-2],[1,4]],"yildiz":[],"hedef":[[4,2],[5,2],[4,4]],"gizli":false}
    ] },
    { ad: "Yıldız durağı", gorev: "Hedefe giderken yıldızın üstünden de geçmelisin.", bulmacalar: [
      {"adim":4,"sekil":[[3,-2],[1,-2],[3,-1]],"kartlar":[["o",-4,3],["y"],["dy",1],["dy",-1],["x"],["o",-2,-2],["o",0,-2]],"kaya":[[3,4],[3,3],[-2,-3],[-2,0]],"yildiz":[[3,2]],"hedef":[[-5,3],[-3,3],[-5,2]],"gizli":false},
      {"adim":4,"sekil":[[2,0],[4,0],[2,1]],"kartlar":[["o",3,-4],["x"],["o",-4,0],["o",1,-2],["dx",-1],["y"],["dy",-1]],"kaya":[[3,2],[4,-1],[3,-3],[-3,4]],"yildiz":[[3,-1]],"hedef":[[-3,-2],[-1,-2],[-3,-1]],"gizli":false},
      {"adim":4,"sekil":[[4,-1],[3,-1],[4,-3]],"kartlar":[["o",4,3],["dx",-1],["dy",-1],["o",-1,3],["o",4,4],["x"],["y"]],"kaya":[[3,5],[-4,3],[-4,1],[-4,5]],"yildiz":[[-4,-1]],"hedef":[[0,4],[1,4],[0,2]],"gizli":false}
    ] },
    { ad: "Beş hamle", gorev: "Daha uzun program, daha çok kart. Sondan geriye düşünmek işine yarayabilir.", bulmacalar: [
      {"adim":5,"sekil":[[-2,-4],[0,-4],[-2,-5]],"kartlar":[["dy",1],["o",1,-4],["o",-3,-2],["y"],["o",-2,-4],["dx",-1],["o",1,3],["x"]],"kaya":[[1,5],[-5,-4],[-3,5],[-2,3],[-1,0]],"yildiz":[[2,-1]],"hedef":[[0,1],[-2,1],[0,0]],"gizli":false},
      {"adim":5,"sekil":[[0,3],[-1,3],[0,5]],"kartlar":[["dy",-2],["o",1,4],["y"],["x"],["dx",2],["o",-3,-1],["o",-3,-2],["o",-2,-2]],"kaya":[[-5,2],[3,-5],[0,-3],[4,5],[1,-5]],"yildiz":[[0,2]],"hedef":[[2,-2],[1,-2],[2,0]],"gizli":false},
      {"adim":5,"sekil":[[-1,4],[-2,4],[-1,2]],"kartlar":[["dy",-2],["o",-1,4],["o",0,-3],["dx",2],["o",-2,1],["o",1,4],["y"],["x"]],"kaya":[[1,-1],[2,-3],[1,-4],[0,5],[5,-2]],"yildiz":[[-4,-1]],"hedef":[[4,-3],[5,-3],[4,-5]],"gizli":false}
    ] },
    { ad: "Görünmeyen hedef", gorev: "Hedef çizilmiyor, yalnız koordinatları veriliyor. İki yıldız da var.", bulmacalar: [
      {"adim":5,"sekil":[[2,1],[0,1],[2,0]],"kartlar":[["x"],["dx",1],["o",1,-4],["o",2,1],["dx",-2],["y"],["o",-1,-3],["o",-3,-2]],"kaya":[[3,-4],[0,5],[-3,1],[-2,3],[-3,-4]],"yildiz":[[-5,-2],[-2,1]],"hedef":[[2,-3],[0,-3],[2,-4]],"gizli":true},
      {"adim":5,"sekil":[[1,-2],[2,-2],[1,0]],"kartlar":[["o",3,4],["o",1,-4],["dx",-1],["y"],["x"],["dy",1],["o",2,-3],["o",-2,-2]],"kaya":[[-4,3],[0,-4],[-5,5],[4,0],[1,-3]],"yildiz":[[-2,4],[2,4]],"hedef":[[-3,-1],[-2,-1],[-3,1]],"gizli":true},
      {"adim":5,"sekil":[[1,0],[-1,0],[1,1]],"kartlar":[["dy",-1],["o",-1,1],["o",4,-2],["o",2,-2],["o",1,3],["y"],["x"],["dx",-2]],"kaya":[[-5,-5],[5,2],[1,2],[0,-2],[2,2]],"yildiz":[[-5,-2],[3,-2]],"hedef":[[-2,-3],[-4,-3],[-2,-2]],"gizli":true}
    ] },
    { ad: "Dönüşüm ustası", gorev: "Altı kartlık program, görünmeyen hedef, iki yıldız ve kayalar.", bulmacalar: [
      {"adim":6,"sekil":[[-2,3],[-1,3],[-2,5]],"kartlar":[["o",-3,1],["y"],["o",0,3],["dx",2],["o",-3,-1],["x"],["dx",-1],["dy",2],["o",-4,4]],"kaya":[[-3,-2],[5,-1],[-5,2],[0,-4],[-2,-5],[-1,-5]],"yildiz":[[-1,4],[-4,-3]],"hedef":[[1,-3],[2,-3],[1,-1]],"gizli":true},
      {"adim":6,"sekil":[[-3,3],[-2,3],[-3,1]],"kartlar":[["y"],["o",3,3],["o",1,1],["o",4,-3],["dx",1],["o",1,-1],["x"],["dy",1],["dx",-1]],"kaya":[[3,-2],[4,3],[3,5],[-1,3],[0,-3],[0,5]],"yildiz":[[-4,3],[3,3]],"hedef":[[1,-2],[2,-2],[1,0]],"gizli":true},
      {"adim":6,"sekil":[[-3,1],[-2,1],[-3,3]],"kartlar":[["o",-3,-2],["o",4,0],["o",2,0],["y"],["o",3,3],["dx",2],["dy",2],["x"],["dy",-1]],"kaya":[[-4,5],[-3,-4],[3,-3],[3,-4],[4,-2],[0,5]],"yildiz":[[-4,-5],[-2,-3]],"hedef":[[4,3],[3,3],[4,1]],"gizli":true}
    ] }
  ];
  /*VERI-SON*/

  var DU = { S: S, SEVIYELER: SEVIYELER, uygula: uygula, calistir: calistir, cozumler: cozumler, icinde: icinde, tahtada: tahtada, kartAdi: kartAdi };
  if (typeof module !== 'undefined' && module.exports) { module.exports = DU; return; }
  w.DU = DU;

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, MZ = w.MZ, e = OY.e, sv = OY.sv;
  var B = 40, K = 26;
  function px(x) { return K + (x + S) * B; }
  function py(y) { return K + (S - y) * B; }
  var AD = ['A', 'B', 'C'];

  function kur(g, i, api) {
    var b, program, bitti, mesgul, iz = null, zaman = [];
    function durdur() { zaman.forEach(clearTimeout); zaman = []; mesgul = false; }
    api.temizle(durdur);
    var kok = e('div', { class: 'mz du' });
    api.alan.appendChild(kok);
    var ui = MZ.kur(kok);
    var hedefKutu = e('div', { class: 'mz-hedef' });
    var tahta = e('div', { class: 'du-tahta' });
    var sira = e('ol', { class: 'du-program', 'aria-label': 'Programın (sırayla uygulanır)' });
    var kartKutu = e('div', { class: 'du-kartlar', role: 'group', 'aria-label': 'Dönüşüm kartları' });
    var dugmeler = e('div', { class: 'mz-dugmeler' });
    [hedefKutu, ui.haklar, tahta, sira, kartKutu, dugmeler, ui.bildirim].forEach(function (x) { kok.appendChild(x); });
    var basla = ui.dugme('▶ Çalıştır', 'btn btn-yesil', oynat);
    dugmeler.appendChild(basla);
    dugmeler.appendChild(ui.dugme('🧽 Programı temizle', 'oy-arac', function () {
      if (bitti || mesgul) return;
      program = []; iz = null; if (ui.kalan) ui.soyle(''); ciz();
    }));

    function yeni() {
      durdur();
      b = MZ.sirala(g); program = []; bitti = false; iz = null; ui.kalan = MZ.HAK; ui.haklarCiz('Çalıştırma hakkı'); ui.soyle('');
      var hedefYazi = b.hedef.map(function (p, k) { return '<span class="du-nokta">' + AD[k] + '′' + koordinat(p) + '</span>'; }).join(', ');
      hedefKutu.innerHTML = '<p>Üçgeni <b>tam ' + b.adim + ' kartla</b> hedefe taşı. Her kart en fazla bir kez kullanılır.</p>' +
        '<p class="mz-buyuk">Hedef: <b>' + hedefYazi + '</b>' + (b.gizli ? ' <span>(çizimi yok; köşeleri kendin bul)</span>' : '') + '</p>' +
        ((b.kaya.length || b.yildiz.length) ? '<p>' + (b.kaya.length ? 'Üçgen hiçbir adımda kayaya değmemeli. ' : '') +
          (b.yildiz.length ? '⭐ Her yıldız, bir adımın sonunda üçgenin üstünde (içi ya da kenarı) kalmalı.' : '') + '</p>' : '');
      ciz();
    }

    function ucgen(s, sekil, sinif, ek) {
      sv('polygon', { points: sekil.map(function (p) { return px(p[0]) + ',' + py(p[1]); }).join(' '), class: sinif }, s);
      sekil.forEach(function (p, k) {
        sv('circle', { cx: px(p[0]), cy: py(p[1]), r: 4, class: sinif + '-kose' }, s);
        var ox = (sekil[0][0] + sekil[1][0] + sekil[2][0]) / 3, oy = (sekil[0][1] + sekil[1][1] + sekil[2][1]) / 3;
        var dx = p[0] - ox, dy = p[1] - oy, u = Math.sqrt(dx * dx + dy * dy) || 1;
        sv('text', { x: px(p[0]) + dx / u * 14, y: py(p[1]) - dy / u * 14 + 6, class: 'du-ad ' + sinif + '-ad' }, s).textContent = AD[k] + (ek || '');
      });
    }

    function tahtaCiz(sekil) {
      tahta.innerHTML = '';
      var boy = 2 * K + 2 * S * B;
      var s = document.createElementNS(OY.NS, 'svg');
      s.setAttribute('viewBox', '0 0 ' + boy + ' ' + boy);
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', 'Koordinat düzlemi. Üçgen: ' + sekil.map(function (p, k) { return AD[k] + koordinat(p); }).join(', '));
      for (var t = -S; t <= S; t++) {
        var c = t === 0 ? 'du-eksen' : 'du-izgara';
        sv('line', { x1: px(t), y1: py(-S), x2: px(t), y2: py(S), class: c }, s);
        sv('line', { x1: px(-S), y1: py(t), x2: px(S), y2: py(t), class: c }, s);
        if (t) {
          sv('text', { x: px(t), y: py(0) + 15, class: 'du-sayi' }, s).textContent = sayi(t);
          sv('text', { x: px(0) - 10, y: py(t) + 4, class: 'du-sayi' }, s).textContent = sayi(t);
        }
      }
      sv('text', { x: px(S) + 14, y: py(0) + 5, class: 'du-sayi' }, s).textContent = 'x';
      sv('text', { x: px(0), y: py(S) - 10, class: 'du-sayi' }, s).textContent = 'y';
      b.kaya.forEach(function (p) { MZ.kaya(s, px(p[0]), py(p[1]), 0.9); });
      b.yildiz.forEach(function (p) { sv('text', { x: px(p[0]), y: py(p[1]) + 9, class: 'du-simge' }, s).textContent = '⭐'; });
      if (!b.gizli || bitti) ucgen(s, b.hedef, 'du-hedef', '′');
      if (iz) iz.slice(0, -1).forEach(function (z) {
        sv('polygon', { points: z.map(function (p) { return px(p[0]) + ',' + py(p[1]); }).join(' '), class: 'du-iz' }, s);
      });
      ucgen(s, sekil, 'du-sekil');
      tahta.appendChild(s);
    }

    function ciz() {
      tahtaCiz(iz ? iz[iz.length - 1] : b.sekil);
      sira.innerHTML = '';
      for (var k = 0; k < b.adim; k++) {
        var li = e('li', {});
        if (k < program.length) {
          (function (yer) {
            li.appendChild(ui.dugme(kartAdi(b.kartlar[program[yer]]) + '  ✕', 'du-secili', function () {
              if (bitti || mesgul || !ui.kalan) return;
              program.splice(yer, 1); iz = null; ui.soyle(''); ciz();
            }));
          })(k);
        } else li.appendChild(e('span', { class: 'du-bos' }, 'boş'));
        sira.appendChild(li);
      }
      kartKutu.innerHTML = '';
      b.kartlar.forEach(function (kart, no) {
        var d = ui.dugme(kartAdi(kart), 'du-kart', function () {
          if (bitti || mesgul || !ui.kalan || program.length >= b.adim) return;
          program.push(no); iz = null; ui.soyle(''); ciz();
        });
        d.disabled = program.indexOf(no) >= 0;
        kartKutu.appendChild(d);
      });
      basla.disabled = bitti || mesgul || !ui.kalan || program.length !== b.adim;
    }

    function oynat() {
      if (bitti || mesgul || !ui.kalan || program.length !== b.adim) return;
      var r = calistir(b, program);
      iz = null; mesgul = true; basla.disabled = true; ui.soyle('');
      r.izler.forEach(function (_, k) {
        zaman.push(setTimeout(function () {
          iz = r.izler.slice(0, k + 1);
          tahtaCiz(iz[k]);
          if (k === r.izler.length - 1) sonuc(r);
        }, 650 * k));
      });
    }

    function sonuc(r) {
      mesgul = false;
      if (r.dogru) {
        bitti = true; ciz();
        api.bitir('🎉 Hedefe ulaştın!', 'Öteleme şeklin yönünü değiştirmez, her yansıma yönünü tersine çevirir. ' +
          'Yansıma içeren işlemlerde sıra değişirse sonuç da değişebilir.');
        return;
      }
      var son = r.izler[r.izler.length - 1];
      var m = {
        disari: r.adim + '. adımda üçgen tahtadan taştı.',
        kaya: r.adim + '. adımda üçgen kayaya değdi.',
        hedef: 'Son konum hedef değil: ' + son.map(function (p, k) { return AD[k] + koordinat(p); }).join(', ') + '.',
        yildiz: 'Hedefe vardın ama bir yıldız hiç üçgenin üstünde kalmadı.'
      }[r.neden];
      ui.soyle(m, 'yanlis');
      ui.harca(yeni, 'Çalıştırma hakkı');
      ciz();
    }

    yeni();
  }

  OY.oyun({ anahtar: 'matematik-donusum-ustasi-v1', gorevler: SEVIYELER, serbest: null, kur: kur });
})(typeof window !== 'undefined' ? window : {});
