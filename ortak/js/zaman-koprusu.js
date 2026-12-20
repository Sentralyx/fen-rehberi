// Zaman Köprüsü: 8. sınıf İnkılap Tarihi zaman çizelgesi oyunu. Olaylar: zaman-koprusu-veri.js
(function (w) {
  'use strict';
  var KAYIT = 'inkilap-zaman-koprusu-v1';
  var TUR = 8; // bir turdaki olay sayısı (ilki hazır konur)
  var VERI = w.ZK_VERI, kok = document.getElementById('oyun');
  if (!VERI || !kok) return;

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
  // -1: x kesin önce, 1: x kesin sonra, 0: sayfadaki bilgiyle sıra söylenemez (iki sıra da doğru)
  function kiyas(x, z) {
    if (x.y !== z.y) return x.y < z.y ? -1 : 1;
    if (x.a && z.a && x.a !== z.a) return x.a < z.a ? -1 : 1;
    if (x.a && z.a && x.g && z.g && x.g !== z.g) return x.g < z.g ? -1 : 1;
    return 0;
  }
  function uygunMu(dizi, kart, yer) {
    return dizi.every(function (o, i) { return i < yer ? kiyas(o, kart) <= 0 : kiyas(kart, o) <= 0; });
  }
  w.ZK_KIYAS = kiyas;

  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(KAYIT) || '{}') || {}; } catch (x) { kayit = {}; }
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(kayit)); } catch (x) {} }

  var secim = e('div', 'zk-secim'), tahta = e('div', 'zk-tahta');
  secim.setAttribute('role', 'group'); secim.setAttribute('aria-label', 'Ünite seç');
  kok.innerHTML = '';
  kok.appendChild(secim); kok.appendChild(tahta);

  var unite = 0, dizi = [], deste = [], toplam = 0, puan = 0, hatalar = [], kart = null, bekliyor = false;
  var ust, sayac, durum, liste, ileri, kartDugme, yonerge;

  function uniteler() {
    var hepsi = [];
    VERI.forEach(function (u) { hepsi = hepsi.concat(u.olay); });
    return VERI.concat([{ ad: 'Karışık (tüm üniteler)', olay: hepsi }]);
  }
  var UNITE = uniteler();

  function secimCiz() {
    secim.innerHTML = '';
    UNITE.forEach(function (u, i) {
      var b = dugme('zk-sec' + (i === unite ? ' aktif' : ''), '', function () { unite = i; basla(); });
      b.appendChild(e('b', '', u.ad));
      b.appendChild(e('small', '', kayit[u.ad] != null ? 'En iyi: ' + kayit[u.ad] + '/' + (TUR - 1) : u.olay.length + ' olay'));
      b.setAttribute('aria-pressed', i === unite ? 'true' : 'false');
      secim.appendChild(b);
    });
  }

  function basla() {
    var secilen = karistir(UNITE[unite].olay).slice(0, TUR);
    dizi = [secilen[0]]; deste = secilen.slice(1); toplam = deste.length;
    puan = 0; hatalar = []; bekliyor = false;
    secimCiz();
    tahta.innerHTML = '';
    ust = e('div', 'zk-ust');
    sayac = e('p', 'zk-sayac');
    yonerge = e('p', 'zk-yonerge', 'Çizelgede uygun «Buraya koy» düğmesine dokun ya da kartı sürükle.');
    kartDugme = e('div', 'zk-kart');
    kartDugme.addEventListener('pointerdown', surukleBasla);
    durum = e('div', 'zk-durum'); durum.setAttribute('role', 'status');
    ileri = dugme('btn btn-yesil', 'Devam ›', sonraki);
    [sayac, yonerge, kartDugme, durum, ileri].forEach(function (n) { ust.appendChild(n); });
    liste = e('ol', 'zk-cizgi');
    tahta.appendChild(ust);
    ustAyarla();
    tahta.appendChild(e('p', 'zk-uc', '▲ Daha önce'));
    tahta.appendChild(liste);
    tahta.appendChild(e('p', 'zk-uc', '▼ Daha sonra'));
    sonraki();
  }

  // Yapışan kart alanı, sabit üst menünün altında kalmasın
  function ustAyarla() {
    if (!ust) return;
    var menu = document.querySelector('.yust'), bosluk = 0;
    if (menu && !document.fullscreenElement && /sticky|fixed/.test(getComputedStyle(menu).position)) bosluk = menu.offsetHeight;
    ust.style.top = bosluk + 'px';
  }
  window.addEventListener('resize', ustAyarla);
  document.addEventListener('fullscreenchange', ustAyarla);

  function cizgiCiz(vurgu, sinif) {
    liste.innerHTML = '';
    for (var i = 0; i <= dizi.length; i++) {
      if (kart && !bekliyor) liste.appendChild(yerSatiri(i));
      if (i === dizi.length) break;
      var o = dizi[i], li = e('li', 'zk-olay' + (o === vurgu ? ' ' + sinif : ''));
      li.appendChild(e('strong', 'zk-tarih', o.tarih));
      li.appendChild(e('span', '', o.ad));
      liste.appendChild(li);
    }
  }
  function yerSatiri(i) {
    var li = e('li', 'zk-yer');
    var ad = i === 0 ? '«' + dizi[0].ad + '» olayından önceye koy'
      : i === dizi.length ? '«' + dizi[i - 1].ad + '» olayından sonraya koy'
        : '«' + dizi[i - 1].ad + '» ile «' + dizi[i].ad + '» arasına koy';
    var b = dugme('zk-koy', '＋ Buraya koy', function () { koy(i); });
    b.setAttribute('aria-label', ad);
    b.dataset.yer = i;
    li.appendChild(b);
    return li;
  }

  function gorunurYap() {
    var fark = ust.getBoundingClientRect().top - (parseFloat(ust.style.top) || 0);
    if (fark >= 0) return;
    if (document.fullscreenElement) document.fullscreenElement.scrollBy(0, fark); else window.scrollBy(0, fark);
  }

  function sonraki() {
    if (!deste.length) { bitir(); return; }
    kart = deste.shift(); bekliyor = false;
    sayac.textContent = 'Kart ' + (toplam - deste.length) + '/' + toplam + ' · Doğru: ' + puan;
    kartDugme.textContent = kart.ad;
    kartDugme.className = 'zk-kart';
    kartDugme.hidden = false; yonerge.hidden = false;
    durum.innerHTML = ''; durum.className = 'zk-durum';
    ileri.hidden = true;
    ust.classList.remove('acik');
    cizgiCiz();
  }

  function yaz(baslik, satirlar) {
    durum.innerHTML = '';
    durum.appendChild(e('strong', '', baslik));
    satirlar.forEach(function (s) { durum.appendChild(e('p', '', s)); });
  }

  function koy(yer) {
    if (bekliyor || !kart) return;
    var dogru = uygunMu(dizi, kart, yer), k = kart, satir = [];
    bekliyor = true;
    if (dogru) {
      puan++;
      var esit = dizi.filter(function (o) { return kiyas(o, k) === 0; })[0];
      dizi.splice(yer, 0, k);
      satir.push(k.tarih + ' · ' + k.bilgi);
      if (esit) {
        satir.push(esit.tarih === k.tarih && k.g
          ? '«' + esit.ad + '» ile aynı güne denk geliyor; iki sıra da doğru sayılır.'
          : '«' + esit.ad + '» ile hangisinin önce olduğu bu tarihlerden anlaşılmıyor; iki sıra da doğru sayılır.');
      }
    } else {
      // Seçilen yeri bozan olayı bul ve nedenini söyle
      var neden = '';
      dizi.some(function (o, i) {
        if (i < yer && kiyas(o, k) > 0) neden = 'Sen kartı «' + o.ad + '» olayından sonraya koydun. Oysa «' + o.ad + '» daha yeni; tarihi: ' + o.tarih + '.';
        if (i >= yer && kiyas(k, o) > 0) neden = 'Sen kartı «' + o.ad + '» olayından önceye koydun. Oysa «' + o.ad + '» daha eski; tarihi: ' + o.tarih + '.';
        return !!neden;
      });
      var dy = 0;
      while (!uygunMu(dizi, k, dy)) dy++;
      dizi.splice(dy, 0, k);
      hatalar.push(k);
      satir.push('«' + k.ad + '»: ' + k.tarih + '. ' + k.bilgi);
      satir.push(neden);
      satir.push('Kart çizelgede doğru yerine kondu.');
    }
    yaz(dogru ? '✔ Doğru yer!' : '✘ Bu yer olmadı.', satir);
    durum.className = 'zk-durum ' + (dogru ? 'dogru' : 'yanlis');
    sayac.textContent = 'Kart ' + (toplam - deste.length) + '/' + toplam + ' · Doğru: ' + puan;
    kartDugme.hidden = true; yonerge.hidden = true;
    ileri.textContent = deste.length ? 'Sonraki kart ›' : 'Turu bitir ›';
    ileri.hidden = false;
    ust.classList.add('acik');
    cizgiCiz(k, dogru ? 'dogru' : 'hatali');
    ileri.focus({ preventScroll: true });
    gorunurYap();
  }

  function bitir() {
    var ad = UNITE[unite].ad;
    kart = null;
    if (kayit[ad] == null || puan > kayit[ad]) { kayit[ad] = puan; kaydet(); }
    secimCiz();
    ileri.hidden = true; kartDugme.hidden = true; yonerge.hidden = true;
    ust.classList.add('acik');
    sayac.textContent = 'Tur tamamlandı';
    yaz((puan === toplam ? '🏆 ' : '⏳ ') + toplam + ' karttan ' + puan + ' tanesini doğru yerleştirdin.',
      hatalar.length ? ['Tekrar bak: ' + hatalar.map(function (o) { return o.ad + ' (' + o.tarih + ')'; }).join(' · ')] : ['Bütün kartlar ilk denemede yerinde.']);
    durum.className = 'zk-durum';
    var d = e('div', 'zk-dugmeler');
    d.appendChild(dugme('btn btn-cizgi', '↻ Yeni kartlarla oyna', basla));
    if (unite < UNITE.length - 1) d.appendChild(dugme('btn btn-yesil', 'Sonraki ünite ›', function () { unite++; basla(); }));
    durum.appendChild(d);
    cizgiCiz();
    gorunurYap();
  }

  /* ---------- Sürükleme (fare ve parmak) ---------- */
  function surukleBasla(ev) {
    if (bekliyor || !kart || (ev.button && ev.button !== 0)) return;
    ev.preventDefault();
    var x0 = ev.clientX, y0 = ev.clientY, x = x0, y = y0, hedef = null, oynadi = false, kare = 0;
    var el = kartDugme;
    try { el.setPointerCapture(ev.pointerId); } catch (h) {}
    function bak() {
      el.style.visibility = 'hidden';
      var alt = document.elementFromPoint(x, y);
      el.style.visibility = '';
      var yeni = alt && alt.closest ? alt.closest('.zk-yer') : null;
      if (yeni === hedef) return;
      if (hedef) hedef.classList.remove('ustunde');
      hedef = yeni;
      if (hedef) hedef.classList.add('ustunde');
    }
    var r0 = el.getBoundingClientRect(), tutX = x0 - r0.left, tutY = y0 - r0.top;
    // Sayfa kaysa da kart parmağın altında kalır
    function tasi() {
      el.style.transform = '';
      var r = el.getBoundingClientRect();
      el.style.transform = 'translate(' + (x - tutX - r.left) + 'px,' + (y - tutY - r.top) + 'px)';
    }
    // Ekranın alt/üst kenarında sayfa kayar, uzun çizelgede bütün yerlere ulaşılır
    function kaydir() {
      var kutu = document.fullscreenElement, adim = y > window.innerHeight - 70 ? 10 : y < 70 + (parseFloat(ust.style.top) || 0) ? -10 : 0;
      if (adim && oynadi) { if (kutu) kutu.scrollBy(0, adim); else window.scrollBy(0, adim); tasi(); bak(); }
      kare = requestAnimationFrame(kaydir);
    }
    function oyna(m) {
      x = m.clientX; y = m.clientY;
      if (!oynadi && Math.abs(x - x0) + Math.abs(y - y0) < 8) return;
      oynadi = true; el.classList.add('tasiniyor'); ust.classList.add('surukluyor');
      tasi(); bak();
    }
    function birak(m) {
      cancelAnimationFrame(kare);
      el.removeEventListener('pointermove', oyna);
      el.removeEventListener('pointerup', birak);
      el.removeEventListener('pointercancel', birak);
      el.classList.remove('tasiniyor'); ust.classList.remove('surukluyor'); el.style.transform = '';
      var h = hedef;
      if (h) h.classList.remove('ustunde');
      if (m.type === 'pointerup' && oynadi && h) koy(+h.querySelector('.zk-koy').dataset.yer);
    }
    el.addEventListener('pointermove', oyna);
    el.addEventListener('pointerup', birak);
    el.addEventListener('pointercancel', birak);
    kare = requestAnimationFrame(kaydir);
  }

  basla();
})(window);
