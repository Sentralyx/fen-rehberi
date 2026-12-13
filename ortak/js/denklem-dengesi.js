(function () {
  'use strict';

  var gorevler = [
    { ad: 'Toplamdan bilinmeyeni bul', gorev: 'x + 8 = 19 denkleminde x değerini bul.', denklem: 'x + 8 = 19', dogru: '11', sec: ['11', '27', '10', '8'], acik: 'Her iki taraftan 8 çıkar: x = 19 − 8 = 11.' },
    { ad: 'Çarpım denklemi', gorev: '4x = 28 denkleminde x değerini bul.', denklem: '4x = 28', dogru: '7', sec: ['7', '24', '32', '6'], acik: 'Her iki tarafı 4’e böl: x = 28 ÷ 4 = 7.' },
    { ad: 'İki adımda çöz', gorev: '3x + 5 = 26 denkleminde x değerini bul.', denklem: '3x + 5 = 26', dogru: '7', sec: ['7', '9', '21', '31'], acik: 'Önce iki taraftan 5 çıkar: 3x = 21. Sonra 3’e böl: x = 7.' },
    { ad: 'Parantezli denklem', gorev: '2(x − 3) = 14 denkleminde x değerini bul.', denklem: '2(x − 3) = 14', dogru: '10', sec: ['10', '4', '11', '17'], acik: 'Önce iki tarafı 2’ye böl: x − 3 = 7. İki tarafa 3 ekle: x = 10.' }
  ];

  OY.oyun({
    anahtar: 'matematik-denklem-dengesi-onizleme-20261213-v1',
    gorevler: gorevler,
    serbest: null,
    kur: function (g, i, api) {
      var sahne = api.e('div', { class: 'denge-gorsel', role: 'img', 'aria-label': 'Eşitliğin iki tarafı: ' + g.denklem });
      var parcalar = g.denklem.split(' = ');
      sahne.appendChild(api.e('div', { class: 'denge-taraf' }, parcalar[0]));
      sahne.appendChild(api.e('div', { class: 'denge-esit', 'aria-hidden': 'true' }, '='));
      sahne.appendChild(api.e('div', { class: 'denge-taraf' }, parcalar[1]));
      api.alan.appendChild(sahne);
      api.alan.appendChild(api.e('p', { class: 'denge-ipucu' }, 'İpucu: Bilinmeyeni yalnız bırakırken eşitliğin iki tarafına da aynı işlemi uygula.'));
      api.soru({
        q: 'Denklemde <strong>x</strong> kaçtır?',
        sec: [g.dogru].concat(g.sec.filter(function (s) { return s !== g.dogru; })),
        acik: g.acik
      }, '🔎 Bilinmeyeni bul');
    }
  });
})();
