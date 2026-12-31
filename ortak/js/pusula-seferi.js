// Pusula Seferi: 5-7. sınıf haritada yer bulma oyunu. Harita ve sorular: pusula-seferi-veri.js
(function (w) {
  'use strict';
  var KAYIT = 'sosyal-pusula-seferi-v1';
  var VERI = w.PS_VERI, kok = document.getElementById('oyun');
  if (!VERI || !kok) return;
  var NS = 'http://www.w3.org/2000/svg';

  function e(tag, sinif, yazi) {
    var n = document.createElement(tag);
    if (sinif) n.className = sinif;
    if (yazi) n.textContent = yazi;
    return n;
  }
  function s(tag, ozellik, ust) {
    var n = document.createElementNS(NS, tag), k;
    for (k in ozellik) n.setAttribute(k, ozellik[k]);
    if (ust) ust.appendChild(n);
    return n;
  }
  function dugme(sinif, yazi, tik) {
    var b = e('button', sinif, yazi);
    b.type = 'button';
    if (tik) b.addEventListener('click', tik);
    return b;
  }
  function karistir(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function yol(halkalar) {
    return halkalar.map(function (h) {
      var d = 'M' + h[0] + ' ' + h[1] + 'L';
      for (var i = 2; i < h.length; i += 2) d += h[i] + ' ' + h[i + 1] + ' ';
      return d + 'Z';
    }).join('');
  }
  function icinde(x, y, halkalar) {
    var ic = false;
    halkalar.forEach(function (h) {
      for (var i = 0, j = h.length - 2; i < h.length; j = i, i += 2) {
        if ((h[i + 1] > y) !== (h[j + 1] > y) && x < (h[j] - h[i]) * (y - h[i + 1]) / (h[j + 1] - h[i + 1]) + h[i]) ic = !ic;
      }
    });
    return ic;
  }
  function uzaklik(x, y, halkalar) {
    var en = Infinity;
    halkalar.forEach(function (h) {
      for (var i = 0, j = h.length - 2; i < h.length; j = i, i += 2) {
        var ax = h[j], ay = h[j + 1], dx = h[i] - ax, dy = h[i + 1] - ay, boy = dx * dx + dy * dy;
        var t = boy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / boy)) : 0;
        en = Math.min(en, Math.hypot(x - ax - t * dx, y - ay - t * dy));
      }
    });
    return en;
  }
  // Alanın en küçük parçasının boyu (Nahçıvan, Trakya gibi küçük hedefler için)
  function enKucuk(halkalar) {
    var en = Infinity;
    halkalar.forEach(function (h) {
      var x = h.filter(function (_, i) { return !(i % 2); }), y = h.filter(function (_, i) { return i % 2; });
      en = Math.min(en, Math.max(Math.max.apply(0, x) - Math.min.apply(0, x), Math.max.apply(0, y) - Math.min.apply(0, y)));
    });
    return en;
  }

  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(KAYIT) || '{}') || {}; } catch (x) { kayit = {}; }
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (x) {} }

  /* ---------- Ekran iskeleti ---------- */
  var secim = e('div', 'ps-secim'), tahta = e('div', 'ps-tahta');
  secim.setAttribute('role', 'group'); secim.setAttribute('aria-label', 'Sefer seç');
  kok.innerHTML = '';
  kok.appendChild(secim); kok.appendChild(tahta);

  var basamak = 0, sorular = [], sira = 0, puan = 0, hata = 0, bitti = false, adlar = false, baktim = false;
  var svg, kat, bas, harita, gorunum, durum, sayac, gorev, ipucu, ileri, adDugme;

  function secimCiz() {
    secim.innerHTML = '';
    VERI.basamak.forEach(function (b, i) {
      var d = dugme('ps-sec' + (i === basamak ? ' aktif' : ''), '', function () {
        basamak = i;
        try { history.replaceState(null, '', '#basamak-' + (i + 1)); } catch (x) {}
        basla();
        secim.children[i].focus({ preventScroll: true });
      });
      d.appendChild(e('b', '', (i + 1) + '. ' + b.ad + (kayit[b.kod] ? ' ' + new Array(kayit[b.kod] + 1).join('⭐') : '')));
      d.appendChild(e('small', '', b.sinif));
      d.setAttribute('aria-pressed', i === basamak);
      secim.appendChild(d);
    });
  }

  function basla() {
    bas = VERI.basamak[basamak]; harita = VERI.harita[bas.harita];
    sorular = karistir(bas.hedef);
    sira = 0; puan = 0; adlar = false;
    secimCiz();
    ekranKur();
    soruCiz();
  }

  function ekranKur() {
    tahta.innerHTML = '';
    sayac = e('p', 'ps-sayac');
    gorev = e('p', 'ps-gorev');
    ipucu = e('p', 'ps-ipucu');
    tahta.appendChild(sayac);
    tahta.appendChild(e('p', 'ps-yonerge', bas.yonerge));
    tahta.appendChild(gorev);
    tahta.appendChild(ipucu);

    var cerceve = e('div', 'ps-cerceve');
    var k = harita.kutu, oran = (k[2] - k[0]) / (k[3] - k[1]);
    cerceve.style.aspectRatio = oran;
    tahta.style.setProperty('--oran', oran);
    svg = s('svg', { 'class': 'ps-harita', role: 'img', 'aria-label': bas.ad + ' haritası', preserveAspectRatio: 'xMidYMid meet' });
    s('rect', { x: k[0] - 40, y: k[1] - 40, width: k[2] - k[0] + 80, height: k[3] - k[1] + 80, 'class': 'ps-deniz' }, svg);
    s('path', { d: yol(harita.kara), 'class': 'ps-kara', 'fill-rule': 'evenodd' }, svg);
    if (harita.turkiye) s('path', { d: yol(harita.turkiye), 'class': 'ps-turkiye' }, svg);
    if (harita.gol.length) s('path', { d: yol(harita.gol), 'class': 'ps-gol' }, svg);
    if (harita.ulke) s('path', { d: yol(harita.ulke), 'class': 'ps-sinir' }, svg);
    kat = s('g', {}, svg);
    cerceve.appendChild(svg);
    var arac = e('div', 'ps-arac');
    [['+', 'Büyüt', function () { yakinlas(2); }], ['−', 'Küçült', function () { yakinlas(.5); }], ['⤢', 'Bütün harita', function () { gorunumAyarla(harita.kutu); }]].forEach(function (a) {
      var d = dugme('ps-zum', a[0], a[2]);
      d.setAttribute('aria-label', a[1]); d.title = a[1];
      arac.appendChild(d);
    });
    tahta.appendChild(cerceve);
    tahta.appendChild(arac);
    dinle();

    durum = e('p', 'ps-durum');
    durum.setAttribute('role', 'status');
    tahta.appendChild(durum);
    var dugmeler = e('div', 'ps-dugmeler');
    ileri = dugme('btn btn-yesil', 'Sonraki ›', sonraki);
    adDugme = dugme('btn btn-cizgi ps-adlar', '👀 Adları göster', function () {
      adlar = !adlar;
      if (adlar && !bitti) baktim = true;
      ciz();
    });
    dugmeler.appendChild(adDugme);
    dugmeler.appendChild(ileri);
    tahta.appendChild(dugmeler);
    gorunumAyarla(k);
  }

  /* ---------- Görünüm: büyütme ve kaydırma ---------- */
  function birim() {            // ekrandaki 1 pikselin harita birimi karşılığı
    var r = svg.getBoundingClientRect();
    if (!r.width) return gorunum[2] / 600 - gorunum[0] / 600;
    return Math.max((gorunum[2] - gorunum[0]) / r.width, (gorunum[3] - gorunum[1]) / r.height);
  }
  function kat_() { return (harita.kutu[2] - harita.kutu[0]) / (gorunum[2] - gorunum[0]); }
  function gorunumAyarla(k) {
    var h = harita.kutu, en = Math.min(k[2] - k[0], h[2] - h[0]), boy = en * (h[3] - h[1]) / (h[2] - h[0]);
    var x = Math.max(h[0], Math.min(h[2] - en, (k[0] + k[2]) / 2 - en / 2));
    var y = Math.max(h[1], Math.min(h[3] - boy, (k[1] + k[3]) / 2 - boy / 2));
    gorunum = [x, y, x + en, y + boy];
    svg.setAttribute('viewBox', x + ' ' + y + ' ' + en + ' ' + boy);
    svg.classList.toggle('yakin', kat_() > 1.01);
    ciz();
  }
  function yakinlas(carpan, merkez) {
    var en = gorunum[2] - gorunum[0], boy = gorunum[3] - gorunum[1];
    var yeniEn = Math.min(harita.kutu[2] - harita.kutu[0], Math.max((harita.kutu[2] - harita.kutu[0]) / 8, en / carpan));
    var yeniBoy = boy * yeniEn / en;
    var m = merkez || [(gorunum[0] + gorunum[2]) / 2, (gorunum[1] + gorunum[3]) / 2];
    gorunumAyarla([m[0] - yeniEn / 2, m[1] - yeniBoy / 2, m[0] + yeniEn / 2, m[1] + yeniBoy / 2]);
  }
  function haritaNoktasi(olay) {
    var p = svg.createSVGPoint();
    p.x = olay.clientX; p.y = olay.clientY;
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  }
  function dinle() {
    var bas0 = null, son = null, kaydi = false;
    svg.addEventListener('pointerdown', function (o) {
      if (!o.isPrimary) return;
      bas0 = son = [o.clientX, o.clientY]; kaydi = false;
    });
    svg.addEventListener('pointermove', function (o) {
      if (!bas0 || !o.isPrimary) return;
      if (!kaydi && Math.hypot(o.clientX - bas0[0], o.clientY - bas0[1]) < 9) return;
      kaydi = true;
      if (kat_() > 1.01) {
        var u = birim(), dx = (o.clientX - son[0]) * u, dy = (o.clientY - son[1]) * u;
        gorunumAyarla([gorunum[0] - dx, gorunum[1] - dy, gorunum[2] - dx, gorunum[3] - dy]);
      }
      son = [o.clientX, o.clientY];
    });
    svg.addEventListener('pointercancel', function () { bas0 = null; });
    svg.addEventListener('pointerup', function (o) {
      if (!bas0 || !o.isPrimary) return;
      var tik = !kaydi; bas0 = null;
      if (tik) dokun(haritaNoktasi(o));
    });
  }

  /* ---------- Çizim ---------- */
  var isaret = null;            // {yanlis: hedef}
  // Adı yazar; başka bir adla ya da noktayla çakışmayan ilk yeri seçer.
  function etiket(t, sinif, dolu) {
    var u = birim(), p = t.p || t.e;
    var boyut = svg.getBoundingClientRect().width < 420 ? 10.5 : 13;
    var yazi = s('text', { x: p[0], y: p[1], 'class': 'ps-ad ' + sinif, 'font-size': boyut * u, 'stroke-width': 3.5 * u }, kat);
    yazi.textContent = t.ad;
    try {
      var en = yazi.getComputedTextLength() / u, yan = en / 2 + 11;
      var yerler = t.p ? [[0, -12], [0, 22], [yan, 4], [-yan, 4], [yan, -12], [-yan, -12], [yan, 22], [-yan, 22], [0, -28], [0, 38]]
        : [[0, 4], [0, -9], [0, 17], [en / 4, 4], [-en / 4, 4], [en / 4, -9], [-en / 4, 17]];
      var ilk = null, secilen = null;
      for (var i = 0; i < yerler.length && !secilen; i++) {
        // Yazı haritanın dışına taşmasın
        var x = Math.max(gorunum[0] + (en / 2 + 3) * u, Math.min(gorunum[2] - (en / 2 + 3) * u, p[0] + yerler[i][0] * u));
        var y = Math.max(gorunum[1] + 14 * u, Math.min(gorunum[3] - 5 * u, p[1] + yerler[i][1] * u));
        var k = [x - en / 2 * u, y - 11 * u, x + en / 2 * u, y + 3 * u];
        var aday = { x: x, y: y, k: k };
        if (!ilk) ilk = aday;
        if (!dolu.some(function (d) { return k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1]; })) secilen = aday;
      }
      secilen = secilen || ilk;
      yazi.setAttribute('x', secilen.x); yazi.setAttribute('y', secilen.y);
      dolu.push(secilen.k);
    } catch (x) {}
  }
  function ciz() {
    if (!kat) return;
    while (kat.firstChild) kat.removeChild(kat.firstChild);
    var u = birim(), t = sorular[sira];
    if (!t) return;
    var goster = bitti ? t : null;
    bas.hedef.forEach(function (h) {
      var sinif = h === goster ? 'dogru' : (isaret === h ? 'hatali' : '');
      if (h.h && sinif) s('path', { d: yol(h.h), 'class': 'ps-alan ' + sinif, 'fill-rule': 'evenodd' }, kat);
      if (h.su && sinif) s('circle', { cx: h.e[0], cy: h.e[1], r: 22 * u, 'class': 'ps-halka ' + sinif }, kat);
    });
    bas.hedef.forEach(function (h) {
      if (!h.p) return;
      var sinif = h === goster ? 'dogru' : (isaret === h ? 'hatali' : '');
      s('circle', { cx: h.p[0], cy: h.p[1], r: (sinif ? 9 : 6.5) * u, 'class': 'ps-nokta ' + sinif }, kat);
    });
    var dolu = bas.hedef.filter(function (h) { return h.p; }).map(function (h) {
      return [h.p[0] - 7 * u, h.p[1] - 7 * u, h.p[0] + 7 * u, h.p[1] + 7 * u];
    });
    if (goster) etiket(goster, 'dogru', dolu);
    if (isaret && isaret !== goster) etiket(isaret, 'hatali', dolu);
    // Küçük alanların adı önce yazılır ki kendi yerinde kalsın
    var sirali = bas.hedef.slice().sort(function (a, b) { return (a.h ? enKucuk(a.h) : 1e9) - (b.h ? enKucuk(b.h) : 1e9); });
    if (adlar) sirali.forEach(function (h) { if (h !== goster && h !== isaret) etiket(h, '', dolu); });
    adDugme.textContent = adlar ? '🙈 Adları gizle' : '👀 Adları göster';
    adDugme.setAttribute('aria-pressed', adlar);
  }

  /* ---------- Oyun ---------- */
  function mesaj(yazi, tur) {
    durum.className = 'ps-durum' + (tur ? ' ' + tur : '');
    durum.textContent = yazi;
  }
  function soruCiz() {
    var t = sorular[sira];
    bitti = false; hata = 0; isaret = null; baktim = adlar;
    sayac.textContent = 'Soru ' + (sira + 1) + ' / ' + sorular.length + ' · İlk denemede doğru: ' + puan;
    gorev.innerHTML = '';
    gorev.appendChild(document.createTextNode('Bul: '));
    gorev.appendChild(e('strong', '', t.ad));
    ipucu.textContent = t.ipucu;
    ileri.hidden = true;
    mesaj('');
    gorunumAyarla(harita.kutu);
  }
  // Dokunulan yer hangi hedef? {hedef} | {yakin:true} (büyütmek gerek) | {bos:metin}
  function bul(p) {
    var u = birim(), t = sorular[sira], x = p[0], y = p[1];
    var noktalar = bas.hedef.filter(function (h) { return h.p; })
      .map(function (h) { return { h: h, d: Math.hypot(x - h.p[0], y - h.p[1]) / u }; })
      .sort(function (a, b) { return a.d - b.d; });
    var alanVar = bas.hedef.some(function (h) { return !h.p; });
    // Alan soruluyorsa noktalar (boğazlar) yalnız tam üstüne dokunulunca sayılır
    var sinir = !alanVar ? 28 : (t.p ? 24 : 9);
    if (noktalar.length && noktalar[0].d <= sinir) {
      if (noktalar[1] && noktalar[1].d - noktalar[0].d < 14 && noktalar[1].d <= sinir && kat_() < 7.9) return { yakin: true };
      return { hedef: noktalar[0].h };
    }
    if (!alanVar) return { bos: 'Bir noktanın üstüne dokun.' };
    var icte = null, i, h;
    var karada = icinde(x, y, harita.kara);
    for (i = 0; i < bas.hedef.length && !icte; i++) {
      h = bas.hedef[i];
      if (h.h && icinde(x, y, h.h)) icte = h;
      if (h.su && !karada && h.su.some(function (k) { return x >= k[0] && x <= k[2] && y >= k[1] && y <= k[3]; })) icte = h;
    }
    // Küçük alanlar: yakınına dokunmak da yeter; yanındaki büyük alanla karışıyorsa önce büyüt
    var kucuk = null, enYakin = 16;
    bas.hedef.forEach(function (a) {
      if (!a.h || a === icte || enKucuk(a.h) / u > 45) return;
      var d = uzaklik(x, y, a.h) / u;
      if (d < enYakin) { enYakin = d; kucuk = a; }
    });
    if (kucuk) {
      if (kat_() < 1.9) return { yakin: true };
      if (!icte || enYakin < 6) return { hedef: kucuk };
    }
    if (icte) return { hedef: icte };
    if (harita.turkiye && icinde(x, y, harita.turkiye)) return { bos: 'Burası Türkiye.', yanlis: true };
    if (t.su && !karada) return { bos: 'Burası sınıra ya da bir kıyıya çok yakın; açık suya doğru dokun.' };
    return { bos: 'Burası aranan yer değil.', yanlis: true };
  }
  function dokun(p) {
    if (bitti) return;
    var t = sorular[sira], r = bul(p);
    if (r.yakin) {
      yakinlas(2.5, p);
      mesaj('Burada yerler çok yakın: büyüttüm, bir daha dokun.');
      return;
    }
    if (r.bos && !r.yanlis) { mesaj(r.bos); return; }
    if (r.hedef === t) {
      if (!hata && !baktim) puan++;
      bitir((hata ? 'Doğru! ' : 'Doğru, ilk denemede! ') + t.ad + ' burada.', 'dogru');
      return;
    }
    hata++;
    isaret = r.hedef || null;
    var ne = r.hedef ? 'Orası ' + r.hedef.ad + '.' : r.bos;
    if (hata >= 3) { isaret = null; bitir(ne + ' ' + t.ad + ' yeşille gösterilen yerde.', 'yanlis'); return; }
    mesaj(ne + ' Bir daha dene.', 'yanlis');
    var c = svg.parentNode;
    c.classList.remove('salla'); void c.offsetWidth; c.classList.add('salla');
    ciz();
  }
  function bitir(yazi, tur) {
    bitti = true;
    mesaj(yazi, tur);
    sayac.textContent = 'Soru ' + (sira + 1) + ' / ' + sorular.length + ' · İlk denemede doğru: ' + puan;
    ileri.textContent = sira + 1 < sorular.length ? 'Sonraki ›' : 'Sonucu gör ›';
    ileri.hidden = false;
    gorunumAyarla(harita.kutu);
    ileri.focus({ preventScroll: true });
  }
  function sonraki() {
    sira++;
    if (sira < sorular.length) { soruCiz(); return; }
    var oran = puan / sorular.length, yildiz = oran >= .85 ? 3 : (oran >= .55 ? 2 : 1);
    kayit[bas.kod] = Math.max(kayit[bas.kod] || 0, yildiz);
    kaydet();
    secimCiz();
    tahta.innerHTML = '';
    tahta.appendChild(e('p', 'ps-buyuk', new Array(yildiz + 1).join('⭐')));
    tahta.appendChild(e('h3', '', 'Sefer tamamlandı!'));
    tahta.appendChild(e('p', 'ps-gorev', sorular.length + ' yerin ' + puan + ' tanesini ilk denemede buldun.'));
    var d = e('div', 'ps-dugmeler');
    d.appendChild(dugme('btn btn-cizgi', '↻ Yeniden oyna', basla));
    if (basamak + 1 < VERI.basamak.length) {
      d.appendChild(dugme('btn btn-yesil', 'Sonraki sefer ›', function () {
        basamak++;
        try { history.replaceState(null, '', '#basamak-' + (basamak + 1)); } catch (x) {}
        basla();
      }));
    }
    tahta.appendChild(d);
    d.lastChild.focus({ preventScroll: true });
  }

  var bekle;
  function yenidenCiz() { clearTimeout(bekle); bekle = setTimeout(function () { if (svg && svg.isConnected) ciz(); }, 120); }
  window.addEventListener('resize', yenidenCiz);
  document.addEventListener('fullscreenchange', yenidenCiz);

  var m = /^#basamak-([1-7])$/.exec(location.hash);
  if (m) basamak = +m[1] - 1;
  basla();
})(window);
