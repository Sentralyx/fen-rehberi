/* Sesli diyalog: «Dialogue N» başlıklı bölümlerdeki konuşmayı ve «Key words» tablosundaki kelimeleri
   tarayıcının kendi İngilizce sesiyle okutur. Dış hizmet ve ses dosyası kullanmaz.
   Cihazda İngilizce ses yoksa düğmeler konmaz; sayfa yalnız bilgi notu gösterir. */
(function () {
  'use strict';
  var bolumler = [];
  document.querySelectorAll('.lyazi section.bolum').forEach(function (b) {
    var h = b.querySelector('h2');
    if (!h) return;
    var ad = h.textContent.trim();
    if (/^Dialogue\s+\d/i.test(ad) && b.querySelector('blockquote')) bolumler.push({ tur: 'diyalog', el: b });
    else if (/^Key words/i.test(ad) && b.querySelector('table')) bolumler.push({ tur: 'kelime', el: b });
  });
  if (!bolumler.length) return;

  var sentez = window.speechSynthesis;
  var ses = null, yavas = false, calan = null, sira = 0;

  function sesBul() {
    if (!sentez || !sentez.getVoices) return null;
    var l = sentez.getVoices().filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
    if (!l.length) return null;
    var tercih = ['en-GB', 'en-US'];
    for (var i = 0; i < tercih.length; i++) {
      var k = l.filter(function (v) { return v.lang.replace('_', '-') === tercih[i]; });
      if (k.length) return k.filter(function (v) { return v.localService; })[0] || k[0];
    }
    return l[0];
  }

  function durdur() {
    sira++;
    if (sentez) sentez.cancel();
    document.querySelectorAll('.ls-aktif').forEach(function (e) { e.classList.remove('ls-aktif'); });
    calan = null;
  }

  function oku(metin, perde, bitince, vurgu) {
    var u = new SpeechSynthesisUtterance(metin);
    u.voice = ses; u.lang = ses.lang;
    u.rate = yavas ? 0.65 : 0.9; u.pitch = perde || 1;
    if (vurgu) vurgu.classList.add('ls-aktif');
    u.onend = u.onerror = function () { if (vurgu) vurgu.classList.remove('ls-aktif'); if (bitince) bitince(); };
    sentez.speak(u);
  }

  function dugme(yazi, etiket, tik) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'ls-btn'; d.textContent = yazi; d.setAttribute('aria-label', etiket);
    d.addEventListener('click', tik);
    return d;
  }

  function diyalogKur(b) {
    var bq = b.querySelector('blockquote');
    var p = bq.querySelector('p');
    if (!p) return;
    var satirlar = [[]];
    Array.prototype.slice.call(p.childNodes).forEach(function (n) {
      if (n.nodeName === 'BR') satirlar.push([]); else satirlar[satirlar.length - 1].push(n);
    });
    var kap = document.createElement('div');
    kap.className = 'ls-diyalog';
    var konusanlar = [], kayit = [];
    satirlar.forEach(function (nodlar) {
      var satir = document.createElement('div');
      satir.className = 'ls-satir';
      var metin = '', ad = '';
      nodlar.forEach(function (n) { satir.appendChild(n); });
      var s = satir.querySelector('strong');
      if (s) { ad = s.textContent.replace(/:\s*$/, '').trim(); }
      metin = satir.textContent.replace(s ? s.textContent : '', '').trim();
      if (!metin) return;
      if (konusanlar.indexOf(ad) < 0) konusanlar.push(ad);
      var perde = [1, 1.35, 0.8, 1.15][konusanlar.indexOf(ad) % 4];
      var d = dugme('🔊', 'Bu cümleyi dinle', function () {
        durdur(); oku(metin, perde, null, satir);
      });
      satir.insertBefore(d, satir.firstChild);
      kap.appendChild(satir);
      kayit.push({ metin: metin, perde: perde, satir: satir });
    });
    var bar = document.createElement('div');
    bar.className = 'ls-bar';
    bar.appendChild(dugme('🔊 Tümünü dinle', 'Diyaloğun tamamını dinle', function () {
      durdur();
      var benim = ++sira, i = 0;
      (function sonraki() {
        if (benim !== sira || i >= kayit.length) return;
        var k = kayit[i++];
        oku(k.metin, k.perde, sonraki, k.satir);
      })();
    }));
    bar.appendChild(dugme('⏹ Durdur', 'Okumayı durdur', durdur));
    var yd = dugme('🐢 Yavaş: kapalı', 'Yavaş okuma', function () {
      yavas = !yavas;
      document.querySelectorAll('.ls-yavas').forEach(function (e) {
        e.textContent = '🐢 Yavaş: ' + (yavas ? 'açık' : 'kapalı');
        e.setAttribute('aria-pressed', yavas ? 'true' : 'false');
      });
    });
    yd.classList.add('ls-yavas'); yd.setAttribute('aria-pressed', 'false');
    bar.appendChild(yd);
    bq.parentNode.insertBefore(bar, bq);
    bq.parentNode.replaceChild(kap, bq);
  }

  function kelimeKur(b) {
    b.querySelectorAll('tbody tr').forEach(function (tr) {
      var h = tr.querySelector('td');
      if (!h) return;
      var kelime = h.textContent.trim();
      var d = dugme('🔊 ' + kelime, 'Dinle: ' + kelime, function () { durdur(); oku(kelime, 1, null, d); });
      d.classList.add('ls-kelime');
      h.textContent = '';
      h.appendChild(d);
    });
  }

  function basla() {
    ses = sesBul();
    if (!ses) return false;
    bolumler.forEach(function (x) { if (x.tur === 'diyalog') diyalogKur(x.el); else kelimeKur(x.el); });
    window.addEventListener('pagehide', durdur);
    return true;
  }

  function not(m) {
    var ilk = bolumler[0].el;
    var p = document.createElement('p');
    p.className = 'ls-not';
    p.textContent = m;
    ilk.insertBefore(p, ilk.children[1] || null);
  }

  function dene() {
    if (!window.SpeechSynthesisUtterance || !sentez) {
      not('Bu tarayıcı sesli okumayı desteklemiyor; diyalogları okuyarak çalışabilirsin.');
      return;
    }
    if (basla()) return;
    var bitti = false;
    function son() {
      if (bitti) return; bitti = true;
      if (!basla()) not('Bu cihazda İngilizce ses bulunamadı; diyalogları okuyarak çalışabilirsin. Cihazının ses ayarlarından İngilizce ses ekleyebilirsin.');
    }
    if (sentez.addEventListener) sentez.addEventListener('voiceschanged', function () { if (sesBul()) son(); });
    setTimeout(son, 2000);
  }
  dene();
})();
