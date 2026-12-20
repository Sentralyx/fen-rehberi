// Kelime Postacısı: 5-8. sınıf İngilizce kelime-resim eşleştirme oyunu. Kelimeler: kelime-postacisi-veri.js
(function (w) {
  'use strict';
  var TUR = 6;                       // bir turdaki en çok eşleştirme
  var KAYIT = 'ingilizce-kelime-postacisi-v1';

  var VERI = w.KP_VERI, kok = document.getElementById('oyun');
  if (!VERI || !kok) return;

  function e(tag, sinif, yazi) {
    var n = document.createElement(tag);
    if (sinif) n.className = sinif;
    if (yazi) n.textContent = yazi;
    return n;
  }
  function karistir(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }

  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(KAYIT) || '{}') || {}; } catch (x) { kayit = {}; }
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (x) {} }

  function sinifBul(n) { return VERI.siniflar.filter(function (s) { return s.n === n; })[0]; }
  // Tema, bir turda en az VERI.enAz kelime birlikte çıkabiliyorsa tek başına seçilir
  function secilebilir(s) {
    return s.temalar.filter(function (t) {
      var ayri = {};
      t.k.forEach(function (k) { ayri[k.g || k.e] = 1; });
      return Object.keys(ayri).length >= VERI.enAz;
    });
  }
  function havuz(s, slug) {
    if (slug !== 'karisik') return secilebilir(s).filter(function (t) { return t.slug === slug; })[0].k;
    var hepsi = [], gorulen = {};
    s.temalar.forEach(function (t) {
      t.k.forEach(function (k) { if (!gorulen[k.en]) { gorulen[k.en] = 1; hepsi.push(k); } });
    });
    return hepsi;
  }

  // Aynı resim, aynı anlam ya da birbirine karışan (aynı gruptan) iki kelime aynı turda çıkmaz.
  // Daha önce sorulmamış kelimeler öne alınır.
  var sorulan = {};
  function turSec(liste) {
    var sirali = karistir(liste).sort(function (a, b) { return (sorulan[a.en] || 0) - (sorulan[b.en] || 0); });
    var secilen = [], dolu = {};
    sirali.some(function (k) {
      var anahtarlar = ['e' + k.e, 't' + k.tr].concat(k.g ? ['g' + k.g] : []);
      if (anahtarlar.some(function (a) { return dolu[a]; })) return false;
      anahtarlar.forEach(function (a) { dolu[a] = 1; });
      secilen.push(k);
      return secilen.length === TUR;
    });
    secilen.forEach(function (k) { sorulan[k.en] = (sorulan[k.en] || 0) + 1; });
    return secilen;
  }

  /* ---------- Seçim durumu adreste durur: #5-school-life (yenileyince aynı seçim açılır) ---------- */
  var sinif = VERI.siniflar[0], tema = secilebilir(sinif)[0].slug;
  function adrestenOku() {
    var m = /^#(\d)-([a-z0-9-]+)$/.exec(location.hash);
    if (!m) return false;
    var s = sinifBul(+m[1]);
    if (!s) return false;
    if (m[2] !== 'karisik' && !secilebilir(s).some(function (t) { return t.slug === m[2]; })) return false;
    sinif = s; tema = m[2];
    return true;
  }
  function adreseYaz() { try { history.replaceState(null, '', '#' + sinif.n + '-' + tema); } catch (x) {} }

  /* ---------- Ekran ---------- */
  var secim = e('div', 'kk-secim'), tahta = e('div', 'kk-tahta');
  var sinifKutu = e('div', 'kk-satir'), temaKutu = e('label', 'kk-tema', 'Tema: '), temaSec = e('select');
  sinifKutu.setAttribute('role', 'group'); sinifKutu.setAttribute('aria-label', 'Sınıf seç');
  temaKutu.appendChild(temaSec);
  temaSec.addEventListener('change', function () { tema = temaSec.value; yenidenBasla(temaSec); });
  secim.appendChild(sinifKutu); secim.appendChild(temaKutu);
  kok.innerHTML = '';
  kok.appendChild(secim); kok.appendChild(tahta);

  function secDugmesi(yazi, aktif, tik) {
    var b = e('button', 'kk-sec' + (aktif ? ' aktif' : ''), yazi);
    b.type = 'button';
    b.setAttribute('aria-pressed', aktif);
    b.addEventListener('click', tik);
    return b;
  }
  function secimCiz() {
    sinifKutu.innerHTML = '';
    VERI.siniflar.forEach(function (s) {
      sinifKutu.appendChild(secDugmesi(s.n + '. sınıf', s === sinif, function () {
        if (s === sinif) return;
        sinif = s; tema = secilebilir(s)[0] ? secilebilir(s)[0].slug : 'karisik';
        yenidenBasla(sinifKutu.querySelector.bind(sinifKutu, '.aktif'));
      }));
    });
    temaSec.innerHTML = '';
    var liste = secilebilir(sinif).map(function (t) { return { slug: t.slug, ad: t.ad }; });
    liste.push({ slug: 'karisik', ad: '🔀 Karışık (tüm temalar)' });
    liste.forEach(function (t) {
      var bitti = kayit[sinif.n + '-' + t.slug];
      var o = e('option', '', (bitti ? '✓ ' : '') + t.ad);
      o.value = t.slug; o.selected = t.slug === tema;
      temaSec.appendChild(o);
    });
  }
  function yenidenBasla(odak) {
    adreseYaz(); secimCiz(); tahtaCiz();
    var a = typeof odak === 'function' ? odak() : odak;
    if (a) a.focus({ preventScroll: true });
  }

  function tahtaCiz() {
    var kelimeler = turSec(havuz(sinif, tema));
    var secili = null, bulunan = 0, yanlis = 0, ilkte = 0, hatali = {};
    tahta.innerHTML = '';
    var yonerge = e('p', 'kk-yonerge', '✉️ Önce bir kelimeye, sonra resminin posta kutusuna dokun.');
    var sayac = e('p', 'kk-sayac');
    var mektuplar = e('div', 'kk-mektuplar'), kutular = e('div', 'kk-kutular');
    mektuplar.setAttribute('role', 'group'); mektuplar.setAttribute('aria-label', 'İngilizce kelimeler');
    kutular.setAttribute('role', 'group'); kutular.setAttribute('aria-label', 'Resimler');
    var bildirim = e('div', 'kk-bildirim');
    bildirim.setAttribute('aria-live', 'polite');
    var alt = e('div', 'kk-alt');
    [yonerge, sayac, mektuplar, bildirim, kutular, alt].forEach(function (x) { tahta.appendChild(x); });

    function sayacYaz() { sayac.textContent = 'Teslim edilen: ' + bulunan + ' / ' + kelimeler.length; }
    function soyle(tur, yazi) { bildirim.className = 'kk-bildirim' + (tur ? ' ' + tur : ''); bildirim.textContent = yazi; }

    function sec(o) {
      if (secili) { secili.el.classList.remove('secili'); secili.el.setAttribute('aria-pressed', false); }
      secili = o;
      if (o) { o.el.classList.add('secili'); o.el.setAttribute('aria-pressed', true); }
    }
    function dokun(o) {
      if (o.bitti) return;
      if (secili === o) { sec(null); return; }
      if (!secili || secili.tur === o.tur) { sec(o); soyle('', ''); return; }
      var mektup = o.tur === 'mektup' ? o : secili, kutu = o.tur === 'kutu' ? o : secili;
      sec(null);
      if (mektup.k === kutu.k) teslim(mektup, kutu); else geri(mektup, kutu);
    }
    function teslim(mektup, kutu) {
      var k = mektup.k;
      mektup.bitti = kutu.bitti = true;
      [mektup.el, kutu.el].forEach(function (x) {
        x.classList.add('teslim'); x.setAttribute('aria-disabled', 'true'); x.removeAttribute('aria-pressed');
      });
      var ad = e('span', 'kk-en', k.en), tr = e('span', 'kk-tr', k.tr);
      ad.lang = 'en';
      kutu.el.appendChild(ad); kutu.el.appendChild(tr);
      kutu.el.setAttribute('aria-label', k.en + ', ' + k.tr);
      bulunan++;
      if (!hatali[k.en]) ilkte++;
      sayacYaz();
      soyle('dogru', '✅ ' + k.en + ' = ' + k.tr);
      if (bulunan === kelimeler.length) bitir();
    }
    function geri(mektup, kutu) {
      yanlis++; hatali[mektup.k.en] = 1;
      [mektup.el, kutu.el].forEach(function (x) {
        x.classList.remove('yanlis'); void x.offsetWidth; x.classList.add('yanlis');
        setTimeout(function () { x.classList.remove('yanlis'); }, 600);
      });
      soyle('yanlis', '↩️ Mektup geri döndü: «' + mektup.k.en + '» bu resme ait değil. Tekrar dene.');
    }

    function nesne(tur, k, sira) {
      var el = e('button', tur === 'mektup' ? 'kk-mektup' : 'kk-kutu');
      el.type = 'button';
      el.setAttribute('aria-pressed', false);
      var o = { tur: tur, k: k, el: el, bitti: false };
      if (tur === 'mektup') { el.textContent = k.en; el.lang = 'en'; }
      else {
        var r = e('span', 'kk-resim', k.e);
        r.setAttribute('aria-hidden', 'true');
        el.appendChild(r);
        el.setAttribute('aria-label', (sira + 1) + '. resim: ' + k.e);
      }
      el.addEventListener('click', function () { dokun(o); });
      return el;
    }
    karistir(kelimeler).forEach(function (k, i) { kutular.appendChild(nesne('kutu', k, i)); });
    karistir(kelimeler).forEach(function (k, i) { mektuplar.appendChild(nesne('mektup', k, i)); });

    function yeniTur() { tahtaCiz(); tahta.scrollIntoView({ block: 'nearest' }); }
    var yeni = e('button', 'oy-arac', '↺ Yeni kelimeler');
    yeni.type = 'button';
    yeni.addEventListener('click', yeniTur);
    alt.appendChild(yeni);

    function bitir() {
      kayit[sinif.n + '-' + tema] = 1; kaydet(); secimCiz();
      mektuplar.hidden = true;
      yonerge.textContent = '🎉 Bütün mektuplar yerine ulaştı!';
      soyle('dogru', '🎉 Tur tamam! ' + kelimeler.length + ' kelimenin ' + ilkte + ' tanesi ilk denemede doğru' +
        (yanlis ? ' (' + yanlis + ' mektup geri döndü).' : '.'));
      yeni.className = 'btn btn-sari';
      yeni.textContent = '▶ Yeni tur';
      bildirim.scrollIntoView({ block: 'nearest' });
    }
    if (kelimeler.length === 4) kutular.classList.add('dort');
    sayacYaz();
  }

  w.addEventListener('hashchange', function () { if (adrestenOku()) { secimCiz(); tahtaCiz(); } });
  adrestenOku();
  secimCiz();
  tahtaCiz();
})(window);
