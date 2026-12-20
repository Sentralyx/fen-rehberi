// Cümle Treni: 5-8. sınıf cümle kurma ve cümlenin ögeleri oyunu. Cümleler: cumle-treni-veri.js
(function (w) {
  'use strict';
  var KAYIT = 'turkce-cumle-treni-v1';
  var VERI = w.CT_VERI, kok = document.getElementById('oyun');
  if (!VERI || !kok) return;

  var OGE = {
    'Ö': { ad: 'özne', soru: 'yükleme sorulan «kim, ne?»' },
    'Y': { ad: 'yüklem', soru: 'cümlede yargıyı bildiren söz' },
    'N': { ad: 'belirtili nesne', soru: '«neyi, kimi?»' },
    'B': { ad: 'belirtisiz nesne', soru: '«ne?»' },
    'T': { ad: 'yer tamlayıcısı', soru: '«nereye, nerede, nereden, kime?»' },
    'Z': { ad: 'zarf tamlayıcısı', soru: '«ne zaman, nasıl, ne kadar, neden?»' }
  };
  var ETIKET = [['Ö', 'Özne'], ['Y', 'Yüklem'], ['N', 'Nesne'], ['T', 'Yer tamlayıcısı'], ['Z', 'Zarf tamlayıcısı']];

  var BASAMAK = [
    { kod: 'kur', ad: 'Cümle kur', sinif: '5-8. sınıf', tur: 6,
      yonerge: 'Kurallı cümle kur: yüklem en sondaki vagon olsun.' },
    { kod: 'yo', ad: 'Yüklem ve özne', sinif: '5-8. sınıf', tur: 6,
      yonerge: 'Önce yüklem vagonuna, sonra özne vagonuna dokun.' },
    { kod: 'bul', ad: 'Ögeyi bul', sinif: '8. sınıf', tur: 8,
      yonerge: 'İstenen ögenin vagonuna dokun.' },
    { kod: 'hepsi', ad: 'Bütün ögeler', sinif: '8. sınıf', tur: 5,
      yonerge: 'Bir öge adı seç, vagonuna dokun (ya da adı vagonun üstüne sürükle). Sonra «Kontrol et».' },
    { kod: 'vurgu', ad: 'Vurgu', sinif: '8. sınıf', tur: 6,
      yonerge: 'Kurallı cümle kur ve istenen vagonu yüklemden hemen önceye koy. Fiil cümlesinde vurgu çoğunlukla oradadır.' },
    { kod: 'devrik', ad: 'Devrik cümle', sinif: '8. sınıf', tur: 5,
      yonerge: 'Devrik cümle kur: yüklem en sonda olmasın (başta ya da ortada).' }
  ];

  function e(tag, sinif, yazi) {
    var n = document.createElement(tag);
    if (sinif) n.className = sinif;
    if (yazi) n.textContent = yazi;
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
  function buyut(s) { return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); }
  function cumleYaz(v) { return buyut(v.map(function (x) { return x[1]; }).join(' ')) + '.'; }
  function var_(c, h) { return c.v.some(function (x) { return x[0] === h; }); }
  function cozum(c) {
    return c.v.map(function (x) { return x[1] + ' (' + OGE[x[0]].ad + ')'; }).join(' / ') + (c.gizli ? ' · gizli özne: ' + c.gizli : '');
  }

  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(KAYIT) || '{}') || {}; } catch (x) { kayit = {}; }
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (x) {} }

  /* ---------- Ekran iskeleti ---------- */
  var secim = e('div', 'ct-secim'), tahta = e('div', 'ct-tahta');
  secim.setAttribute('role', 'group'); secim.setAttribute('aria-label', 'Basamak seç');
  kok.innerHTML = '';
  kok.appendChild(secim); kok.appendChild(tahta);

  var basamak = 0, sorular = [], sira = 0, puan = 0, hata = 0, bitti = false;
  var durumSatiri, sayac;

  function adrestenOku() {
    var m = /^#basamak-([1-6])$/.exec(location.hash);
    if (m) basamak = +m[1] - 1;
  }
  function secimCiz() {
    secim.innerHTML = '';
    BASAMAK.forEach(function (b, i) {
      var d = dugme('ct-sec' + (i === basamak ? ' aktif' : ''), '', function () {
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

  function havuz(kod) {
    var c = VERI.cumle;
    if (kod === 'yo') return c.concat(VERI.ek);
    if (kod === 'bul' || kod === 'hepsi') return c;
    var diz = c.filter(function (x) { return !var_(x, 'B'); });
    if (kod === 'vurgu') diz = diz.filter(function (x) { return x.v.length >= 3; });
    return diz;
  }
  // Öge bulma basamaklarında yer ipucu olmasın: yüklem sonda kalır, diğer vagonlar karışır.
  // Belirtisiz nesneli cümle (nesne yükleme bitişik kalmalı) ve isim/gizli özne cümleleri yazıldığı gibi gelir.
  function dizilisKaristir(c) {
    if (var_(c, 'B') || VERI.ek.indexOf(c) > -1) return c;
    return { v: karistir(c.v.slice(0, -1)).concat(c.v.slice(-1)) };
  }
  function soruSec(kod, n) {
    var sec = turSec(kod, n);
    return kod === 'yo' || kod === 'bul' || kod === 'hepsi' ? sec.map(dizilisKaristir) : sec;
  }
  function turSec(kod, n) {
    var h = karistir(havuz(kod));
    if (kod !== 'yo') return h.slice(0, n);
    // Her turda gizli özneli cümleden de, isim cümlesinden de bulunsun
    var gizli = h.filter(function (x) { return x.gizli; }).slice(0, 2);
    var isim = h.filter(function (x) { return VERI.ek.indexOf(x) > -1 && !x.gizli; }).slice(0, 1);
    var diger = h.filter(function (x) { return VERI.ek.indexOf(x) < 0; }).slice(0, n - 3);
    return karistir(gizli.concat(isim, diger));
  }

  function basla() {
    sorular = soruSec(BASAMAK[basamak].kod, BASAMAK[basamak].tur);
    sira = 0; puan = 0; hata = 0;
    secimCiz();
    soruCiz();
  }

  function mesaj(yazi, tur) {
    durumSatiri.className = 'ct-durum' + (tur ? ' ' + tur : '');
    durumSatiri.textContent = yazi;
  }

  function soruCiz() {
    var b = BASAMAK[basamak], c = sorular[sira];
    bitti = false; hata = 0;
    tahta.innerHTML = '';
    sayac = e('p', 'ct-sayac', 'Cümle ' + (sira + 1) + ' / ' + sorular.length + ' · İlk denemede doğru: ' + puan);
    tahta.appendChild(sayac);
    tahta.appendChild(e('p', 'ct-yonerge', b.yonerge));
    var alan = e('div', 'ct-alan');
    tahta.appendChild(alan);
    durumSatiri = e('p', 'ct-durum');
    durumSatiri.setAttribute('role', 'status');
    tahta.appendChild(durumSatiri);
    if (b.kod === 'kur' || b.kod === 'vurgu' || b.kod === 'devrik') dizmeSorusu(alan, c, b.kod);
    else if (b.kod === 'hepsi') etiketSorusu(alan, c);
    else dokunmaSorusu(alan, c, b.kod);
  }

  function yanlis(yazi) {
    hata++;
    mesaj(yazi, 'yanlis');
  }
  function dogru(yazi) {
    if (bitti) return;
    bitti = true;
    if (!hata) puan++;
    sayac.textContent = 'Cümle ' + (sira + 1) + ' / ' + sorular.length + ' · İlk denemede doğru: ' + puan;
    mesaj('✅ ' + yazi, 'dogru');
    var son = sira === sorular.length - 1;
    var d = dugme('btn btn-yesil ct-ileri', son ? 'Sonucu gör' : 'Sonraki cümle ›', function () {
      if (son) return sonucCiz();
      sira++; soruCiz();
      tahta.scrollIntoView({ block: 'nearest' });
    });
    tahta.appendChild(d);
    d.focus({ preventScroll: true });
  }

  function sonucCiz() {
    var b = BASAMAK[basamak], n = sorular.length;
    var yildiz = puan === n ? 3 : puan >= n * 0.7 ? 2 : puan >= n * 0.4 ? 1 : 0;
    if (yildiz > (kayit[b.kod] || 0)) { kayit[b.kod] = yildiz; kaydet(); secimCiz(); }
    tahta.innerHTML = '';
    tahta.appendChild(e('p', 'ct-buyuk', yildiz ? new Array(yildiz + 1).join('⭐') : '🚂'));
    tahta.appendChild(e('p', 'ct-yonerge', n + ' cümlenin ' + puan + ' tanesini ilk denemede çözdün.'));
    var satir = e('div', 'ct-dugmeler');
    satir.appendChild(dugme('btn btn-yesil', 'Yeniden oyna', basla));
    if (basamak < BASAMAK.length - 1) {
      satir.appendChild(dugme('btn btn-sari', 'Sonraki basamak ›', function () { secim.children[basamak + 1].click(); }));
    }
    tahta.appendChild(satir);
  }

  /* ---------- Sürükleme (dokunma ve fare). Kısa dokunuşta click çalışır. ---------- */
  function surukle(el, birakildi) {
    var bas = null, golge = null, surdu = false;
    el.addEventListener('pointerdown', function (ev) {
      if (ev.button || bitti) return;
      bas = { x: ev.clientX, y: ev.clientY };
      surdu = false;
      try { el.setPointerCapture(ev.pointerId); } catch (x) {}
    });
    el.addEventListener('pointermove', function (ev) {
      if (!bas) return;
      if (!golge) {
        if (Math.abs(ev.clientX - bas.x) + Math.abs(ev.clientY - bas.y) < 8) return;
        var r = el.getBoundingClientRect();
        golge = el.cloneNode(true);
        golge.classList.add('ct-golge');
        golge.style.width = r.width + 'px';
        // tam ekranda yalnız tam ekran öğesinin içi görünür
        (document.fullscreenElement || document.body).appendChild(golge);
        el.classList.add('ct-surukleniyor');
        surdu = true;
      }
      golge.style.left = (ev.clientX - golge.offsetWidth / 2) + 'px';
      golge.style.top = (ev.clientY - golge.offsetHeight / 2) + 'px';
    });
    function bitir(ev) {
      if (!bas) return;
      bas = null;
      if (!golge) return;
      golge.remove(); golge = null;
      el.classList.remove('ct-surukleniyor');
      if (ev.type === 'pointerup') birakildi(ev.clientX, ev.clientY);
    }
    el.addEventListener('pointerup', bitir);
    el.addEventListener('pointercancel', bitir);
    // Sürüklemenin ardından gelen click yutulur
    el.addEventListener('click', function (ev) {
      if (surdu) { surdu = false; ev.stopImmediatePropagation(); ev.preventDefault(); }
    }, true);
  }
  function icinde(el, x, y) {
    var r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  /* ---------- 1, 5, 6: vagonları dizme ---------- */
  function dizmeSorusu(alan, c, kod) {
    var vagonlar = c.v.map(function (x) { return { h: x[0], s: x[1] }; });
    var depo = karistir(vagonlar), tren = [];
    // karışık sıra hazır cevap olmasın
    while (depo.length > 1 && depo.every(function (v, i) { return v === vagonlar[i]; })) depo = karistir(vagonlar);
    var depoSira = depo.slice(), hedef = null;

    if (kod === 'vurgu') {
      var adaylar = vagonlar.filter(function (v) { return v.h !== 'Y'; });
      hedef = adaylar[Math.floor(Math.random() * adaylar.length)];
      var g = e('p', 'ct-gorev');
      g.appendChild(document.createTextNode('Vurgulanacak vagon: '));
      g.appendChild(e('strong', '', hedef.s));
      g.appendChild(document.createTextNode(' (' + OGE[hedef.h].ad + ')'));
      alan.appendChild(g);
    }
    var ray = e('div', 'ct-ray'), depoKutu = e('div', 'ct-depo');
    ray.setAttribute('aria-label', 'Tren: kurduğun cümle');
    depoKutu.setAttribute('aria-label', 'Bekleyen vagonlar');
    var onizleme = e('p', 'ct-onizleme');
    var temizle = dugme('ct-kucuk', '↺ Vagonları boşalt', function () {
      if (bitti) return;
      tren = []; ciz(); mesaj('');
    });
    alan.appendChild(ray); alan.appendChild(onizleme); alan.appendChild(depoKutu); alan.appendChild(temizle);

    function ciz() {
      ray.innerHTML = ''; depoKutu.innerHTML = '';
      ray.appendChild(e('span', 'ct-loko', '🚂'));
      tren.forEach(function (v, i) { ray.appendChild(vagon(v, true, i)); });
      for (var i = tren.length; i < vagonlar.length; i++) ray.appendChild(e('span', 'ct-bos', String(i + 1)));
      depoSira.forEach(function (v) { if (tren.indexOf(v) < 0) depoKutu.appendChild(vagon(v, false)); });
      onizleme.textContent = tren.length
        ? buyut(tren.map(function (v) { return v.s; }).join(' ')) + (tren.length === vagonlar.length ? '.' : ' …')
        : ' ';
    }
    function vagon(v, trende, i) {
      var d = dugme('ct-vagon' + (trende && i === 0 ? ' ilk' : ''), trende && i === 0 ? buyut(v.s) : v.s, function () {
        if (bitti) return;
        if (trende) { tren.splice(tren.indexOf(v), 1); ciz(); mesaj(''); }
        else { tren.push(v); ciz(); dene(); }
      });
      d.title = trende ? 'Trenden çıkar' : 'Trene ekle';
      surukle(d, function (x, y) {
        if (bitti) return;
        var eski = tren.indexOf(v);
        if (icinde(ray, x, y)) {
          var yerler = Array.prototype.filter.call(ray.querySelectorAll('.ct-vagon'), function (n) { return n !== d; });
          var yeni = yerler.length;
          for (var k = 0; k < yerler.length; k++) {
            var r = yerler[k].getBoundingClientRect();
            if (y < r.top || (y <= r.bottom && x < r.left + r.width / 2)) { yeni = k; break; }
          }
          if (eski > -1) tren.splice(eski, 1);
          tren.splice(yeni, 0, v);
        } else if (eski > -1 && icinde(depoKutu, x, y)) tren.splice(eski, 1);
        else return;
        ciz(); dene();
      });
      return d;
    }
    function dene() {
      mesaj('');
      if (tren.length < vagonlar.length) return;
      var yer = tren.map(function (v) { return v.h; }).indexOf('Y'), son = tren.length - 1;
      var kurulan = tren.map(function (v) { return [v.h, v.s]; });
      if (kod === 'devrik') {
        if (yer === son) return yanlis('Bu kurallı cümle oldu: yüklem «' + tren[son].s + '» sonda. Yüklemi başa ya da ortaya al.');
        return dogru('«' + cumleYaz(kurulan) + '» devrik bir cümle. Yüklemin yeri değişti, olay aynı kaldı.');
      }
      if (yer !== son) return yanlis('Böyle de söylenebilir ama cümle devrik olur. Burada kurallı cümle istiyoruz: yüklemi bul ve sona koy.');
      if (kod === 'vurgu') {
        if (tren[son - 1] !== hedef) return yanlis('Cümle kurallı; fakat yüklemden hemen önce «' + tren[son - 1].s + '» var. «' + hedef.s + '» vagonunu oraya al.');
        return dogru('«' + cumleYaz(kurulan) + '» Vurgu «' + hedef.s + '» sözünde.');
      }
      dogru('«' + cumleYaz(kurulan) + '» kurallı bir cümle.' + (vagonlar.length > 2 ? ' Yüklem sonda kaldıkça diğer vagonların başka sıraları da doğru olur.' : ''));
    }
    ciz();
  }

  /* ---------- 2, 3: vagona dokunarak öge bulma ---------- */
  function dokunmaSorusu(alan, c, kod) {
    var ray = e('div', 'ct-ray'), dugmeler = [];
    var hedefler, adim = 0, gizliDugme = null;
    if (kod === 'yo') hedefler = ['Y', 'Ö'];
    else {
      var secenek = c.v.map(function (x) { return x[0]; }).filter(function (h) { return h !== 'Y'; });
      hedefler = [karistir(secenek)[0]];
    }
    var gorev = e('p', 'ct-gorev');
    function gorevYaz() {
      var h = hedefler[adim], ad = OGE[h].ad;
      gorev.innerHTML = '';
      gorev.appendChild(e('strong', '', buyut(h === 'N' || h === 'B' ? 'nesne' : ad)));
      gorev.appendChild(document.createTextNode(' hangi vagonda?'));
    }
    alan.appendChild(gorev);
    ray.appendChild(e('span', 'ct-loko', '🚂'));
    c.v.forEach(function (x, i) {
      var d = dugme('ct-vagon', i === 0 ? buyut(x[1]) : x[1], function () { sec(x[0], d); });
      dugmeler.push({ d: d, h: x[0], s: x[1] });
      ray.appendChild(d);
    });
    alan.appendChild(ray);
    if (kod === 'yo') {
      gizliDugme = dugme('ct-sec ct-gizli', '🫥 Özne gizli (cümlede yok)', function () { sec('gizli', gizliDugme); });
      gizliDugme.hidden = true;
      alan.appendChild(gizliDugme);
    }

    function isaretle(x) {
      x.d.classList.add('dogru');
      x.d.disabled = true;
      x.d.appendChild(e('small', '', OGE[x.h].ad));
    }
    function sec(h, d) {
      if (bitti) return;
      var istenen = hedefler[adim];
      var tamam = h === istenen || (istenen === 'Ö' && h === 'gizli' && c.gizli);
      if (!tamam) {
        var neden;
        if (istenen === 'Ö' && h === 'gizli') neden = 'Özne cümlede var. Yükleme «kim, ne?» diye sor.';
        else if (istenen === 'Ö' && c.gizli) neden = 'Bu söz özne değil, ' + OGE[h].ad + '. Yükleme «kim?» diye sorunca cevap veren bir söz cümlede var mı?';
        else if (istenen === 'Y') neden = 'Bu söz yüklem değil. Yargıyı bildiren vagonu bul.';
        else neden = 'Bu söz ' + OGE[h].ad + '. İpucu: ' + OGE[istenen].soru;
        d.classList.remove('salla'); void d.offsetWidth; d.classList.add('salla');
        return yanlis(neden);
      }
      if (h === 'gizli') d.classList.add('aktif');
      else dugmeler.forEach(function (x) { if (x.d === d) isaretle(x); });
      adim++;
      if (adim < hedefler.length) {
        gorevYaz();
        if (gizliDugme) gizliDugme.hidden = false;
        return mesaj('Yüklemi buldun. Şimdi özne.', 'dogru');
      }
      dugmeler.forEach(function (x) { if (!x.d.disabled) isaretle(x); });
      if (gizliDugme) gizliDugme.disabled = true;
      dogru(c.gizli ? 'Özne gizli: ' + c.gizli + ' (yüklemin ekinden anlaşılır).' : 'Doğru: ' + cozum(c) + '.');
    }
    gorevYaz();
  }

  /* ---------- 4: bütün ögeleri adlandırma ---------- */
  function etiketSorusu(alan, c) {
    var secili = null, etiketDugme = [], kutular = [];
    var paleti = e('div', 'ct-palet'), ray = e('div', 'ct-ray');
    paleti.setAttribute('role', 'group'); paleti.setAttribute('aria-label', 'Öge adları');
    function sec(k) {
      secili = k;
      etiketDugme.forEach(function (x) {
        x.d.classList.toggle('aktif', x.k === k);
        x.d.setAttribute('aria-pressed', x.k === k);
      });
    }
    function koy(v, k) {
      if (bitti || !k) return;
      v.k = k;
      v.et.textContent = ETIKET.filter(function (x) { return x[0] === k; })[0][1];
      v.d.classList.remove('hatali', 'dogru');
      mesaj('');
      kontrol.disabled = kutular.some(function (x) { return !x.k; });
    }
    ETIKET.forEach(function (x) {
      var d = dugme('ct-etiket', x[1], function () { if (!bitti) sec(x[0]); });
      d.setAttribute('aria-pressed', 'false');
      etiketDugme.push({ k: x[0], d: d });
      surukle(d, function (px, py) {
        kutular.forEach(function (v) { if (icinde(v.d, px, py)) { sec(x[0]); koy(v, x[0]); } });
      });
      paleti.appendChild(d);
    });
    ray.appendChild(e('span', 'ct-loko', '🚂'));
    c.v.forEach(function (x, i) {
      var v = { h: x[0] === 'B' ? 'N' : x[0], k: null };
      v.d = dugme('ct-vagon', i === 0 ? buyut(x[1]) : x[1], function () {
        if (!secili) return mesaj('Önce yukarıdan bir öge adı seç.');
        koy(v, secili);
      });
      v.et = e('small', '', '?');
      v.d.appendChild(v.et);
      kutular.push(v);
      ray.appendChild(v.d);
    });
    var kontrol = dugme('btn btn-sari ct-kontrol', 'Kontrol et', function () {
      if (bitti) return;
      var yanlislar = kutular.filter(function (v) { return v.k !== v.h; });
      kutular.forEach(function (v) {
        v.d.classList.toggle('hatali', v.k !== v.h);
        v.d.classList.toggle('dogru', v.k === v.h);
      });
      if (yanlislar.length) return yanlis(yanlislar.length + ' vagonun adı uymuyor. Kırmızı vagonlar için yükleme yeniden soru sor.');
      kontrol.remove();
      dogru('Doğru: ' + cozum(c) + '.');
    });
    kontrol.disabled = true;
    alan.appendChild(paleti); alan.appendChild(ray); alan.appendChild(kontrol);
  }

  adrestenOku();
  basla();
})(window);
