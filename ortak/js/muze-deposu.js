// Müze Deposu: etiketlerdeki ipuçlarından devletleri vitrinlere yerleştirme (mantık bulmacası).
// Devlet adları ipuçlarında geçmez; oyuncu tanımdan devleti, ilişkilerden de vitrinini çıkarır.
(function (w) {
  'use strict';
  var HAK = 3;
  // n: vitrin, m: kart sayısı; tur: kullanılabilecek ipucu türleri; yalan: bir etiket yanlış
  var SEVIYELER = [
    { ad: 'İlk raf', n: 4, m: 5, grup: 'ilk', tur: ['hemen', 'sol', 'yan', 'uc', 'sira', 'yok'], yalan: false },
    { ad: 'Bozkırdan gelen sandıklar', n: 5, m: 6, grup: 'turk', tur: ['hemen', 'sol', 'yan', 'degil', 'uc', 'sira', 'yok'], yalan: false },
    { ad: 'Fazla kartlar', n: 5, m: 7, grup: 'hepsi', tur: ['hemen', 'sol', 'yan', 'degil', 'ara', 'sira', 'yok'], yalan: false },
    { ad: 'Uzun koridor', n: 6, m: 8, grup: 'hepsi', tur: ['hemen', 'sol', 'degil', 'ara', 'uc', 'sira', 'yok'], yalan: false },
    { ad: 'Silik etiketler', n: 6, m: 8, grup: 'hepsi', tur: ['sol', 'yan', 'degil', 'ara', 'ic', 'sira', 'yok'], yalan: false },
    { ad: 'Sahte etiket', n: 5, m: 7, grup: 'hepsi', tur: ['hemen', 'sol', 'yan', 'degil', 'ara', 'uc', 'sira', 'yok'], yalan: true }
  ];
  var AGIRLIK = { hemen: 2, sol: 3, yan: 3, degil: 2, ara: 2, uc: 1, ic: 1, sira: 2, yok: 1 };

  function rast(n) { return Math.floor(Math.random() * n); }
  function karis(a) { var r = a.slice(); for (var i = r.length - 1; i > 0; i--) { var j = rast(i + 1), t = r[i]; r[i] = r[j]; r[j] = t; } return r; }

  // yer[k] = k numaralı kartın vitrini (0..n-1) ya da -1 (depoda yok)
  function dogru(c, yer, n) {
    var a = yer[c.a], b = c.b === undefined ? 0 : yer[c.b];
    if (c.t === 'yok') return a < 0;
    if (a < 0 || b < 0) return false;
    switch (c.t) {
      case 'hemen': return b === a + 1;
      case 'sol': return a < b;
      case 'yan': return Math.abs(a - b) === 1;
      case 'degil': return Math.abs(a - b) !== 1;
      case 'ara': return Math.abs(a - b) === 2;
      case 'uc': return a === 0 || a === n - 1;
      case 'ic': return a > 0 && a < n - 1;
      case 'sira': return a !== c.k;
    }
    return false;
  }

  function dizilisler(n, m) {
    var sonuc = [], yer = [], i;
    for (i = 0; i < m; i++) yer.push(-1);
    (function koy(v) {
      if (v === n) { sonuc.push(yer.slice()); return; }
      for (var k = 0; k < m; k++) if (yer[k] < 0) { yer[k] = v; koy(v + 1); yer[k] = -1; }
    })(0);
    return sonuc;
  }

  // Tam olarak `yalan` sayıda etiketi yanlış olan dizilişler
  function cozumler(liste, hepsi, n, yalan) {
    return hepsi.filter(function (yer) {
      var y = 0;
      for (var i = 0; i < liste.length; i++) if (!dogru(liste[i], yer, n) && ++y > yalan) return false;
      return y === yalan;
    });
  }

  function havuz(s) {
    var r = [], m = s.m;
    for (var a = 0; a < m; a++) {
      s.tur.forEach(function (t) {
        if (t === 'yok' || t === 'uc' || t === 'ic') r.push({ t: t, a: a });
        else if (t === 'sira') for (var k = 0; k < s.n; k++) r.push({ t: t, a: a, k: k });
        else for (var b = 0; b < m; b++) if (a !== b && (t === 'hemen' || t === 'sol' || a < b)) r.push({ t: t, a: a, b: b });
      });
    }
    return r;
  }

  // Ağırlıklı türden rastgele bir etiket seçer
  function sec(aday) {
    var turler = {};
    aday.forEach(function (c) { (turler[c.t] = turler[c.t] || []).push(c); });
    var ad = [];
    Object.keys(turler).forEach(function (t) { for (var i = 0; i < AGIRLIK[t]; i++) ad.push(t); });
    var l = turler[ad[rast(ad.length)]];
    return l[rast(l.length)];
  }

  var onbellek = {};
  function uret(s, veri) {
    var anahtar = s.n + '-' + s.m;
    var hepsi = onbellek[anahtar] || (onbellek[anahtar] = dizilisler(s.n, s.m));
    var yalan = s.yalan ? 1 : 0;
    for (var deneme = 0; deneme < 200; deneme++) {
      var cozum = hepsi[rast(hepsi.length)];
      var tum = havuz(s);
      var dogrular = tum.filter(function (c) { return dogru(c, cozum, s.n); });
      var liste = [], sahte = null;
      if (yalan) {
        sahte = sec(tum.filter(function (c) { return c.t !== 'yok' && c.t !== 'sira' && !dogru(c, cozum, s.n); }));
        liste.push(sahte);
      }
      var sayi = hepsi.length + 1, tamam = false, yokSayisi = 0;
      for (var adim = 0; adim < 60 && !tamam; adim++) {
        var aday = dogrular.filter(function (c) { return liste.indexOf(c) < 0 && !(c.t === 'yok' && yokSayisi >= 1); });
        if (!aday.length) break;
        var c = sec(aday);
        var yeni = cozumler(liste.concat([c]), hepsi, s.n, yalan).length;
        // sahte etiketli basamakta aday sayısı önce artabilir
        if (!yeni || (!yalan && yeni >= sayi)) continue;
        liste.push(c); sayi = yeni;
        if (c.t === 'yok') yokSayisi++;
        tamam = yeni === 1 && (!yalan || liste.length > 2);
      }
      if (!tamam) continue;
      // gereksiz etiketleri at
      karis(liste).forEach(function (c) {
        if (c === sahte) return;
        var az = liste.filter(function (x) { return x !== c; });
        if (cozumler(az, hepsi, s.n, yalan).length === 1) liste = az;
      });
      if (liste.length > s.n + 4 + 2 * yalan) continue;
      liste = karis(liste);
      var grup = s.grup === 'hepsi' ? veri.devletler : veri.devletler.filter(function (d) { return d.grup === s.grup; });
      var kartlar = karis(grup).slice(0, s.m);
      var sayac = {};
      var tanim = function (k) {
        var t = kartlar[k].tanim;
        if (sayac[k] === undefined) sayac[k] = rast(t.length);
        return t[sayac[k]++ % t.length];
      };
      return {
        cozum: cozum, liste: liste, sahte: sahte ? liste.indexOf(sahte) : -1,
        kartlar: kartlar, metin: liste.map(function (c) { return yaz(c, tanim); })
      };
    }
    throw new Error('Bulmaca üretilemedi');
  }

  function yaz(c, tanim) {
    var A = '«' + tanim(c.a) + '»', B = c.b === undefined ? '' : '«' + tanim(c.b) + '»';
    switch (c.t) {
      case 'hemen': return A + ' vitrini, ' + B + ' vitrininin hemen solundadır.';
      case 'sol': return A + ' vitrini, ' + B + ' vitrininden daha soldadır.';
      case 'yan': return A + ' ile ' + B + ' vitrinleri yan yanadır.';
      case 'degil': return A + ' ile ' + B + ' depodadır ama vitrinleri yan yana değildir.';
      case 'ara': return A + ' ile ' + B + ' vitrinlerinin arasında tam bir vitrin vardır.';
      case 'uc': return A + ' uçtaki vitrinlerden birindedir.';
      case 'ic': return A + ' depodadır ama uçtaki bir vitrinde değildir.';
      case 'sira': return A + ' depodadır ama ' + (c.k + 1) + '. vitrinde değildir.';
      case 'yok': return A + ' sandığı depoya hiç gelmedi.';
    }
  }

  var MD = { SEVIYELER: SEVIYELER, HAK: HAK, uret: uret, dogru: dogru, dizilisler: dizilisler };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MD; return; }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e, veri = w.MD_VERI;

  function kur(s, i, api) {
    var p, hak, bitti, secili, sahteSecim, rapor, raf, isaret;
    var kutu = e('div', { class: 'sb2 md' });
    api.alan.appendChild(kutu);

    function yeni() {
      p = uret(s, veri); hak = HAK; bitti = false; secili = -1; sahteSecim = -1; rapor = ''; isaret = {}; raf = [];
      for (var v = 0; v < s.n; v++) raf.push(-1);
      ciz();
    }

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }

    function ciz() {
      kutu.innerHTML = '';
      var haklar = '';
      for (var n = 0; n < HAK; n++) haklar += n < hak ? '●' : '○';
      kutu.appendChild(e('p', { class: 'sb2-ust', html: '<span>🏺 ' + s.n + ' vitrin · ' + s.m + ' kart</span><span>Mühürleme hakkı: <b class="sb2-hak" aria-label="' + hak + ' hak kaldı">' + haklar + '</b></span>' }));

      var vit = e('div', { class: 'md-raf', style: '--n:' + s.n });
      raf.forEach(function (k, v) {
        var d = dugme('', 'md-vitrin' + (k >= 0 ? ' dolu' : ''), function () {
          if (secili >= 0) {
            var eski = raf.indexOf(secili);
            if (eski >= 0) raf[eski] = -1;
            raf[v] = secili; secili = -1;
          } else if (k >= 0) raf[v] = -1;
          ciz();
        });
        d.disabled = bitti;
        d.innerHTML = '<small>' + (v + 1) + '. vitrin</small><b>' + (k >= 0 ? p.kartlar[k].ad : '—') + '</b>';
        vit.appendChild(d);
      });
      kutu.appendChild(vit);

      var el = e('div', { class: 'md-kartlar' });
      p.kartlar.forEach(function (kart, k) {
        var d = dugme(kart.ad, 'md-kart' + (secili === k ? ' secili' : '') + (raf.indexOf(k) >= 0 ? ' rafta' : ''), function () {
          secili = secili === k ? -1 : k; ciz();
        });
        d.setAttribute('aria-pressed', secili === k ? 'true' : 'false');
        d.disabled = bitti;
        el.appendChild(d);
      });
      kutu.appendChild(el);
      if (!bitti) kutu.appendChild(e('p', { class: 'sb2-ip' }, secili >= 0 ? 'Şimdi bir vitrine dokun.' : 'Bir kart seç, sonra vitrine dokun. Dolu vitrine dokunursan boşalır.'));
      if (rapor) kutu.appendChild(e('p', { class: 'sb2-rapor', 'aria-live': 'polite', html: rapor }));

      kutu.appendChild(e('h3', { class: 'md-baslik' }, s.yalan ? '🏷️ Etiketlerden tam olarak BİRİ yanlış. Onu «Sahte» diye işaretle.' : '🏷️ Etiketlerin hepsi doğru.'));
      var ol = e('ol', { class: 'md-etiketler' });
      p.metin.forEach(function (m, n) {
        var li = e('li', { class: (isaret[n] ? 'bakildi' : '') + (sahteSecim === n ? ' sahte' : '') });
        var yazi = dugme(m, 'md-etiket', function () { isaret[n] = !isaret[n]; ciz(); });
        yazi.title = 'Kullandığın etiketi soluklaştır';
        li.appendChild(yazi);
        if (s.yalan) {
          var sb = dugme(sahteSecim === n ? '✖ Sahte' : 'Sahte?', 'md-sahte', function () { sahteSecim = sahteSecim === n ? -1 : n; ciz(); });
          sb.setAttribute('aria-pressed', sahteSecim === n ? 'true' : 'false');
          sb.disabled = bitti;
          li.appendChild(sb);
        }
        ol.appendChild(li);
      });
      kutu.appendChild(ol);

      var alt = e('div', { class: 'sb2-dugmeler' });
      if (!bitti) {
        var m = dugme('🔏 Mühürle ve denetle', 'btn btn-yesil', denetle);
        m.disabled = raf.indexOf(-1) >= 0 || (s.yalan && sahteSecim < 0);
        alt.appendChild(m);
        alt.appendChild(dugme('↺ Vitrinleri boşalt', 'oy-arac', function () { raf = raf.map(function () { return -1; }); secili = -1; ciz(); }));
      }
      alt.appendChild(dugme('🎲 Yeni sandıklar', 'oy-arac', function () { api.sonuc.innerHTML = ''; yeni(); }));
      kutu.appendChild(alt);
    }

    function denetle() {
      var say = 0, toplam = s.n + (s.yalan ? 1 : 0);
      raf.forEach(function (k, v) { if (p.cozum[k] === v) say++; });
      if (s.yalan && sahteSecim === p.sahte) say++;
      secili = -1;
      if (say === toplam) {
        bitti = true; rapor = ''; ciz();
        api.bitir('🎉 Depo düzeldi, bütün vitrinler doğru!', raf.map(function (k, v) { return (v + 1) + '. vitrin ' + p.kartlar[k].ad + ' (' + p.kartlar[k].tanim[0] + ')'; }).join('; ') + '.');
        return;
      }
      hak--;
      if (hak > 0) rapor = '❌ ' + toplam + (s.yalan ? ' karardan (vitrinler ve sahte etiket) <b>' : ' vitrinden <b>') + say + '</b> tanesi doğru. Hangileri olduğunu sen bul.';
      else {
        bitti = true;
        var cz = [];
        p.cozum.forEach(function (v, k) { if (v >= 0) cz[v] = p.kartlar[k].ad; });
        rapor = '🔒 Hakkın bitti. Doğru diziliş: <b>' + cz.join(' · ') + '</b>' + (s.yalan ? '<br>Sahte etiket: ' + (p.sahte + 1) + '. sıradaki.' : '') + '<br>«Yeni sandıklar» ile yeniden dene.';
      }
      ciz();
    }
    yeni();
  }

  OY.oyun({
    anahtar: 'muze-deposu',
    gorevler: SEVIYELER.map(function (s) {
      return { ad: s.ad, n: s.n, m: s.m, grup: s.grup, tur: s.tur, yalan: s.yalan,
        gorev: '<b>' + s.n + '</b> devleti etiketlere göre vitrinlere yerleştir; <b>' + (s.m - s.n) + '</b> kart fazladan' + (s.yalan ? ', etiketlerden biri de sahte' : '') + '.' };
    }),
    serbest: null,
    kur: kur
  });
})(typeof window === 'undefined' ? {} : window);
