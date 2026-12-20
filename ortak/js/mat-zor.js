// Zorlayıcı matematik oyunlarının ortak parçaları: deneme hakkı, düğme, bildirim, bulmaca sırası
(function (w) {
  'use strict';
  var HAK = 3;

  // g.bulmacalar içinden sırayla verir; ilki rastgele seçilir
  function sirala(g) {
    if (g.sira === undefined) g.sira = Math.floor(Math.random() * g.bulmacalar.length);
    else g.sira = (g.sira + 1) % g.bulmacalar.length;
    return g.bulmacalar[g.sira];
  }

  function kur(kok) {
    var e = w.OY.e;
    var haklar = e('div', { class: 'mz-hak', 'aria-live': 'polite' });
    var bildirim = e('div', { class: 'mz-bildirim', 'aria-live': 'polite' });
    var ui = {
      kalan: HAK,
      haklar: haklar,
      bildirim: bildirim,
      dugme: function (yazi, sinif, tik) {
        var b = e('button', { type: 'button', class: sinif }, yazi);
        b.addEventListener('click', tik);
        return b;
      },
      soyle: function (html, tur) {
        bildirim.className = 'mz-bildirim' + (html ? ' ' + tur : '');
        bildirim.innerHTML = html || '';
      },
      haklarCiz: function (ad) {
        var s = '';
        for (var i = 0; i < HAK; i++) s += i < ui.kalan ? '●' : '○';
        haklar.innerHTML = (ad || 'Deneme hakkı') + ': <b aria-label="' + ui.kalan + ' hak kaldı">' + s + '</b>';
      },
      // Hak kalmadıysa yeni bulmaca düğmesi koyar
      harca: function (yeni, ad) {
        ui.kalan--;
        ui.haklarCiz(ad);
        if (ui.kalan > 0) return false;
        bildirim.appendChild(e('br'));
        bildirim.appendChild(ui.dugme('🔄 Hakkın bitti: yeni bulmaca', 'btn btn-sari mz-yeni', yeni));
        return true;
      }
    };
    ui.haklarCiz();
    return ui;
  }

  // Kaya çizimi (emoji eski cihazlarda görünmeyebiliyor)
  function kaya(ust, x, y, olcek) {
    var g = w.OY.sv('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + olcek + ')', class: 'mz-kaya' }, ust);
    w.OY.sv('path', { d: 'M-15 9 L-12 -5 L-3 -13 L8 -10 L15 1 L12 11 Z' }, g);
    w.OY.sv('path', { d: 'M-3 -13 L1 -2 L12 2 M1 -2 L-6 9', class: 'mz-catlak' }, g);
  }

  w.MZ = { sirala: sirala, kur: kur, kaya: kaya, HAK: HAK };
})(window);
