// Kalkınma Masası: sınırlı bütçe ve yılla yatırım seçme, neden-sonuç oyunu.
// Yerler ve sayılar hayalîdir. Kurallar 6. ve 7. sınıf «Hayatımızdaki Ekonomi» konularına dayanır.
// Kart alanları: bedel; gelir ve is (çalışırsa, yıllık); gecikme (kaç yıl sonra işler);
// gerek: [[kart|kart, neden]]; enaz: [çevre puanı, neden]; cevre (yıllık etki); koru (zararını kapattığı kartlar).
(function (w) {
  'use strict';
  var HAK = 3;

  function K(id, simge, ad, bedel, gelir, is, acik, ek) {
    var k = { id: id, simge: simge, ad: ad, bedel: bedel, gelir: gelir, is: is, acik: acik, gecikme: 0, gerek: [], enaz: null, cevre: 0, koru: [] };
    for (var a in ek || {}) k[a] = ek[a];
    return k;
  }

  var SEVIYELER = [
    {
      ad: 'Yayla Peyniri', sinif: '5-6. sınıf', yil: 3, hamle: 1, para: 6, taban: 3, cevre: 8,
      gorev: 'Sütü ziyan olan yaylada 3 yılda yıllık yatırım gelirini <b>6</b>, iş sayısını <b>5</b> yap.',
      dosya: [
        'Yaylada çok süt üretiliyor; toprak yol yağışta kapanıyor, süt beklerken bozuluyor.',
        'İlçe marketleri peyniri dışarıdan getiriyor; yerli peynire alıcı hazır.',
        'Köyde peynir yapımının eğitimini almış kimse yok.',
        'Yaylaya yılda birkaç gezgin uğruyor.'
      ],
      hedef: { gelir: 6, is: 5 },
      kartlar: [
        K('otel', '🏨', 'Yayla oteli', 6, 2, 2, 'Gezginler için 20 yataklı otel.', { gerek: [['yol', 'Yol kötü olduğu için konuk gelmedi.'], ['tanitim', 'Yaylayı bilen az; oda boş kaldı.']] }),
        K('yol', '🛣️', 'Yayla yolu', 4, 0, 1, 'Köyden ilçeye kaplamalı yol.'),
        K('mandira', '🧀', 'Peynir mandırası', 5, 6, 4, 'Sütü peynire çeviren küçük işletme.', { gerek: [['yol', 'Süt ve peynir taşınamadı.'], ['kurs', 'Peynir yapımını bilen çalışan yok.']] }),
        K('tanitim', '📣', 'Yayla tanıtımı', 2, 0, 0, 'Afiş ve internet duyurusu.'),
        K('kurs', '🎓', 'Peynircilik kursu', 2, 0, 0, 'Köylüler için kurs. Bitmesi bir yıl sürer.', { gecikme: 1 }),
        K('tank', '🥛', 'Süt soğutma tankı', 3, 2, 1, 'Çiğ sütü soğuk tutup ilçeye satar.', { gerek: [['yol', 'Soğutulan süt yolda kaldı.']] })
      ],
      neden: 'Ham madde (süt) ve alıcı tek başına yetmez: ulaşım (yol) ve yetişmiş iş gücü (kurs) olmadan üretim dağıtıma, dağıtım da tüketime ulaşamaz.'
    },
    {
      ad: 'Ovanın Suyu', sinif: '6. sınıf', yil: 4, hamle: 2, para: 9, taban: 2, cevre: 7,
      gorev: '4 yılda yıllık yatırım gelirini <b>13</b>, iş sayısını <b>7</b> yap; çevre puanı en az <b>6</b> olsun ve son yıl azalmasın.',
      dosya: [
        'Ovada domates yetişiyor ama yağış az; sulamasız ürün çok düşük.',
        'Yaşlı çiftçiler: «Tarlaya su salınca birkaç yılda toprak çoraklaşır.»',
        'Damla sulamayı bu köyde daha önce kuran da kullanan da olmadı.',
        'Pompa ve makineler için elektrik hattı ovaya ulaşmıyor.',
        'Taze domates hasat haftasında ucuza gidiyor; salça ise yıl boyu satılıyor.'
      ],
      hedef: { gelir: 13, is: 7, cevre: 6 },
      kartlar: [
        K('salma', '🌊', 'Salma sulama kanalı', 2, 5, 2, 'Suyu açık kanaldan tarlaya salar. Ucuz ve hemen işler.', { cevre: -2, enaz: [5, 'Toprak yorulup çoraklaştı; ürün alınamadı.'] }),
        K('elektrik', '⚡', 'Elektrik hattı', 3, 0, 0, 'Ovaya enerji getirir.'),
        K('egitim', '🎓', 'Sulama eğitimi', 2, 0, 0, 'Çiftçiler yeni yöntem öğrenir. Bir yıl sürer.', { gecikme: 1 }),
        K('damla', '💧', 'Damla sulama', 5, 5, 2, 'Suyu borularla kökün dibine verir.', { gerek: [['elektrik', 'Pompayı çalıştıracak elektrik yok.'], ['egitim', 'Sistemi kullanmayı bilen yok; borular tıkandı.']] }),
        K('salca', '🏭', 'Salça fabrikası', 7, 6, 4, 'Domatesi işleyip kavanozlar.', { gerek: [['elektrik', 'Makineler elektriksiz çalışmadı.'], ['salma|damla', 'İşlenecek kadar domates üretilemedi.']] }),
        K('hal', '🚚', 'Taze domates pazarı', 3, 2, 1, 'Domatesi toplayıp şehre taze satar.', { gerek: [['salma|damla', 'Satacak kadar domates yok.']] }),
        K('avm', '🏬', 'Alışveriş merkezi', 8, 3, 4, 'İlçeye büyük mağazalar.', { cevre: -1, gerek: [['elektrik', 'Elektrik olmadan açılamadı.']] }),
        K('fidan', '🌳', 'Rüzgâr perdesi fidanları', 3, 0, 0, 'Tarla kenarlarına ağaç. Toprağı korur.', { cevre: 1 })
      ],
      neden: 'Ucuz ve hızlı yöntem (salma sulama) ilk yıllar kazandırır ama toprağı yorar; kaynak bozulunca ona dayanan üretim de durur. Enerji ve eğitim önce, kalıcı üretim sonra gelir.'
    },
    {
      ad: 'Kıyının Balığı', sinif: '6. sınıf', yil: 4, hamle: 2, para: 6, taban: 2, cevre: 7,
      gorev: '4 yılda yıllık yatırım gelirini <b>15</b>, iş sayısını <b>9</b> yap; deniz (çevre) puanı en az <b>5</b> olsun ve son yıl azalmasın.',
      dosya: [
        'Balıkçılar ağlarını her mevsim atıyor; üreme döneminde bile avlanılıyor.',
        'Avlanan balığın bir bölümü satılamadan bozuluyor.',
        'Kıyıda elektrik yok; depo ve makineler çalıştırılamıyor.',
        'Balığı işleyip paketlemeyi bilen yok; gençler iş arıyor.',
        'Büyük şehirdeki alıcılar yalnız soğuk zincirle gelen balığı alıyor.'
      ],
      hedef: { gelir: 15, is: 9, cevre: 5 },
      kartlar: [
        K('tekne', '🚤', 'Yeni tekneler', 4, 5, 3, 'Daha büyük ağ, daha çok av.', { cevre: -2, enaz: [5, 'Denizde balık azaldı; tekneler boş döndü.'] }),
        K('trol', '🎣', 'Dip ağı filosu', 6, 7, 3, 'Deniz dibini tarayarak çok balık toplar.', { cevre: -3, enaz: [5, 'Deniz dibi boşaldı; av kalmadı.'] }),
        K('kural', '📋', 'Üreme dönemi av yasağı', 2, 0, 0, 'Balıkçı birliği kurallı avlanır.', { koru: ['tekne'] }),
        K('elektrik', '⚡', 'Elektrik hattı', 3, 0, 0, 'Kıyıya enerji getirir.'),
        K('soguk', '❄️', 'Soğuk hava deposu', 4, 3, 1, 'Balık bozulmadan saklanır.', { gerek: [['elektrik', 'Depo elektriksiz soğutamadı.'], ['tekne|trol', 'Depoya konacak balık yok.']] }),
        K('kurs', '🎓', 'Gıda işleme kursu', 2, 0, 0, 'Gençler öğrenir. Bir yıl sürer.', { gecikme: 1 }),
        K('isleme', '🏭', 'Balık işleme atölyesi', 6, 5, 4, 'Balığı temizleyip paketler.', { gerek: [['soguk', 'Balık işlenmeden bozuldu.'], ['kurs', 'İşlemeyi bilen çalışan yok.']] }),
        K('arac', '🚚', 'Soğutuculu kamyon', 4, 4, 2, 'Büyük şehre soğuk zincirle satış.', { gerek: [['soguk', 'Yüklenecek soğuk balık yok.']] }),
        K('lunapark', '🎡', 'Sahil lunaparkı', 7, 3, 2, 'Yazın eğlence alanı.', { gerek: [['elektrik', 'Elektriksiz dönmedi.']] })
      ],
      neden: 'Kaynağı koruyan kural gelir getirmez ama gelirin sürmesini sağlar. Balık; depo, taşıma ve işleme zinciriyle değerlenir: her halka bir öncekine bağlıdır.'
    },
    {
      ad: 'Maden Kasabası', sinif: '6-7. sınıf', yil: 5, hamle: 2, para: 9, taban: 2, cevre: 7,
      gorev: '5 yılda yıllık yatırım gelirini <b>15</b>, iş sayısını <b>12</b> yap; çevre puanı en az <b>7</b> olsun ve son yıl azalmasın.',
      dosya: [
        'Dağda işletilebilecek maden var; yıkama suyu olduğu gibi dereye verilirse dere kirlenir.',
        'Kasabanın arıcıları temiz çiçekli alan istiyor; kirli dere çiçeği de arıyı da etkiliyor.',
        'Maden bir gün tükenecek: kasaba tek bir işe bağlı kalmak istemiyor.',
        'Yük treni istasyonu uzakta; kamyon yolu bozuk olduğu için ağır yük çıkamıyor.',
        'Balı kavanozlayıp satacak bilgiye sahip kimse henüz yok.'
      ],
      hedef: { gelir: 15, is: 12, cevre: 7 },
      kartlar: [
        K('yol', '🛣️', 'Yük yolu', 4, 0, 1, 'İstasyona sağlam yol.'),
        K('maden', '⛏️', 'Maden ocağı', 5, 7, 5, 'En çok geliri getiren iş.', { cevre: -2, gerek: [['yol', 'Çıkan maden taşınamadı.']] }),
        K('aritma', '🚰', 'Arıtma tesisi', 4, 0, 1, 'Maden suyunu temizleyip geri kullanır.', { koru: ['maden'] }),
        K('agac', '🌳', 'Ağaçlandırma', 3, 0, 1, 'Çıplak yamaçlara ağaç dikilir.', { cevre: 1 }),
        K('ari', '🐝', 'Arıcılık', 3, 3, 2, 'Yayla çiçeklerinden bal.', { enaz: [7, 'Çevre bozulunca arılar zayıfladı.'] }),
        K('kurs', '🎓', 'Gıda ve paketleme kursu', 2, 0, 0, 'Bir yıl sürer.', { gecikme: 1 }),
        K('paket', '🍯', 'Bal paketleme evi', 4, 5, 3, 'Balı markalayıp satar.', { gerek: [['ari', 'Paketlenecek bal üretilemedi.'], ['kurs', 'Paketlemeyi bilen yok.']] }),
        K('mobilya', '🌲', 'Kereste ve mobilya', 5, 5, 4, 'Ormandan ağaç keserek üretir.', { cevre: -2, gerek: [['yol', 'Mobilyalar taşınamadı.']] }),
        K('beton', '🏗️', 'Taş kırma ocağı', 4, 4, 3, 'Yamaçtan taş kırar.', { cevre: -2 }),
        K('heykel', '⛲', 'Meydan süslemesi', 4, 0, 0, 'Çeşme ve heykel.')
      ],
      neden: 'Gelir yüksek diye her işi açmak çevreyi bozar ve temiz çevreye dayanan işleri durdurur. Arıtma ve ağaçlandırma harcama gibi görünür; çeşitli ve sürdürülebilir ekonomiyi mümkün kılar.'
    },
    {
      ad: 'Dünyaya Açılan Atölye', sinif: '7. sınıf', yil: 5, hamle: 2, para: 11, taban: 2, cevre: 7,
      gorev: '5 yılda yıllık yatırım gelirini <b>18</b>, iş sayısını <b>12</b> yap; çevre puanı en az <b>6</b> olsun ve son yıl azalmasın.',
      dosya: [
        'İlçede keten yetişiyor, evlerde dokuma biliniyor; ama gençler makineli atölyede çalışmayı bilmiyor.',
        'Atölye makineleri için trifaze elektrik gerekiyor; mahallede yok.',
        'Boyasız keten ucuza gidiyor. Boyanın atık suyu temizlenmeden bırakılırsa tarlalar zarar görür.',
        'Dışarıdaki alıcılar ürünü internetten görüp sipariş veriyor; ilçede hızlı internet yok.',
        'Siparişin ulaşması için düzenli kargo gerekiyor.',
        'Aynı desen yıllardır satılıyor; alıcılar yeni tasarım arıyor. Tasarım ekibi ancak atölyede çalışmış ustalarla kurulabilir.'
      ],
      hedef: { gelir: 18, is: 12, cevre: 6 },
      kartlar: [
        K('elektrik', '⚡', 'Trifaze elektrik', 3, 0, 0, 'Sanayi tipi enerji.'),
        K('kurs', '🎓', 'Atölye eğitimi', 2, 0, 0, 'Bir yıl sürer.', { gecikme: 1 }),
        K('tarla', '🌱', 'Keten tarlaları', 3, 2, 2, 'Ham keten satışı.', { enaz: [5, 'Toprak ve su kirlendi; keten yetişmedi.'] }),
        K('atolye', '🧵', 'Dokuma atölyesi', 5, 4, 4, 'Keteni kumaşa çevirir.', { gerek: [['elektrik', 'Makineler çalışmadı.'], ['kurs', 'Makine kullanan usta yok.'], ['tarla', 'Dokunacak keten yok.']] }),
        K('boya', '🎨', 'Boyahane', 4, 5, 3, 'Kumaşı boyar; satış değeri yükselir.', { cevre: -2, gerek: [['atolye', 'Boyanacak kumaş yok.']] }),
        K('aritma', '🚰', 'Arıtma tesisi', 4, 0, 1, 'Boya suyunu temizler.', { koru: ['boya'] }),
        K('internet', '🌐', 'Hızlı internet', 3, 0, 0, 'İlçeye geniş bant hattı.'),
        K('kargo', '📦', 'Kargo merkezi', 3, 1, 1, 'Paketleri düzenli toplar.'),
        K('satis', '🛒', 'İnternetten satış', 3, 6, 1, 'Dünyanın her yerinden sipariş.', { gerek: [['internet', 'Siparişler açılamadı.'], ['kargo', 'Sipariş gönderilemedi.'], ['atolye', 'Satacak ürün yok.']] }),
        K('tasarim', '💡', 'Tasarım (AR-GE) ekibi', 4, 5, 2, 'Yeni desen ve ürün geliştirir. Bir yıl sürer.', { gecikme: 1, gerek: [['atolye', 'Deneyecek atölye yok.'], ['satis', 'Yeni ürünü ulaştıracak satış yolu yok.']] }),
        K('reklam', '📣', 'Büyük reklam kampanyası', 5, 2, 0, 'Her yerde ilan.', { gerek: [['atolye', 'Reklamı yapılan ürün ortada yok.']] }),
        K('kurutma', '🚜', 'Yakma ile tarla temizliği', 1, 2, 0, 'Anız yakılır; ucuz ve hızlı.', { cevre: -2 })
      ],
      neden: 'Küresel pazara çıkmak bir zincir ister: enerji ve eğitim → üretim → iletişim ve kargo → satış → AR-GE. Zincirin bir halkası eksikse reklam ya da boya tek başına kazandırmaz.'
    }
  ];

  function kart(b, id) {
    for (var i = 0; i < b.kartlar.length; i++) if (b.kartlar[i].id === id) return b.kartlar[i];
    return null;
  }

  function bas(b) { return { yil: 0, para: b.para, cevre: b.cevre, kurulu: {}, gelir: 0, is: 0 }; }

  // Kurulu kartlardan bu yıl çalışanlar ve çalışmayanların nedeni
  function calisanlar(b, s) {
    var acik = {}, neden = {}, degisti = true;
    while (degisti) {
      degisti = false;
      b.kartlar.forEach(function (k) {
        if (acik[k.id] || s.kurulu[k.id] === undefined) return;
        if (s.yil - s.kurulu[k.id] < k.gecikme) return;
        if (k.enaz && s.cevre < k.enaz[0]) return;
        for (var i = 0; i < k.gerek.length; i++) if (!k.gerek[i][0].split('|').some(function (x) { return acik[x]; })) return;
        acik[k.id] = true; degisti = true;
      });
    }
    b.kartlar.forEach(function (k) {
      if (acik[k.id] || s.kurulu[k.id] === undefined) return;
      if (s.yil - s.kurulu[k.id] < k.gecikme) { neden[k.id] = 'Hazırlık sürüyor; gelecek yıl işler.'; return; }
      if (k.enaz && s.cevre < k.enaz[0]) { neden[k.id] = k.enaz[1]; return; }
      for (var i = 0; i < k.gerek.length; i++) if (!k.gerek[i][0].split('|').some(function (x) { return acik[x]; })) { neden[k.id] = k.gerek[i][1]; return; }
    });
    return { acik: acik, neden: neden };
  }

  // Seçilen yatırımlarla bir yıl geçer
  function yilGec(b, s, secim) {
    var kurulu = {}, a, para = s.para;
    for (a in s.kurulu) kurulu[a] = s.kurulu[a];
    secim.forEach(function (id) { kurulu[id] = s.yil; para -= kart(b, id).bedel; });
    var t = { yil: s.yil, para: para, cevre: s.cevre, kurulu: kurulu };
    var c = calisanlar(b, t), korunan = {}, gelir = 0, is = 0, cevre = s.cevre;
    b.kartlar.forEach(function (k) { if (c.acik[k.id]) k.koru.forEach(function (x) { korunan[x] = true; }); });
    b.kartlar.forEach(function (k) {
      if (!c.acik[k.id]) return;
      gelir += k.gelir; is += k.is;
      if (!(k.cevre < 0 && korunan[k.id])) cevre += k.cevre;
    });
    cevre = Math.max(0, Math.min(10, cevre));
    var net = 0;
    b.kartlar.forEach(function (k) { if (c.acik[k.id] && !(k.cevre < 0 && korunan[k.id])) net += k.cevre; });
    return { net: net, yil: s.yil + 1, para: para + gelir + b.taban, cevre: cevre, kurulu: kurulu, gelir: gelir, is: is, acik: c.acik, neden: c.neden };
  }

  function kazandi(b, s) {
    var h = b.hedef;
    return s.gelir >= h.gelir && s.is >= h.is && (h.cevre === undefined || (s.cevre >= h.cevre && s.net >= 0));
  }

  // Bu yıl seçilebilecek bütün yatırım kümeleri (boş dahil)
  function secenekler(b, s) {
    var aday = b.kartlar.filter(function (k) { return s.kurulu[k.id] === undefined && k.bedel <= s.para; });
    var sonuc = [[]];
    aday.forEach(function (k, i) {
      sonuc.push([k.id]);
      if (b.hamle > 1) for (var j = i + 1; j < aday.length; j++) if (k.bedel + aday[j].bedel <= s.para) sonuc.push([k.id, aday[j].id]);
    });
    return sonuc;
  }

  var KM = { SEVIYELER: SEVIYELER, HAK: HAK, bas: bas, yilGec: yilGec, kazandi: kazandi, secenekler: secenekler, kart: kart, calisanlar: calisanlar };
  if (typeof module !== 'undefined' && module.exports) { module.exports = KM; return; }

  /* ---------- Oyun ekranı ---------- */
  var OY = w.OY, e = OY.e;

  function kur(b, i, api) {
    var s, secim, hak = HAK, bitti, gecmis;
    var kutu = e('div', { class: 'km' });
    api.alan.appendChild(kutu);

    function dugme(yazi, sinif, tik) {
      var d = e('button', { type: 'button', class: sinif }, yazi);
      d.addEventListener('click', tik);
      return d;
    }
    function yeni() { s = bas(b); secim = []; bitti = false; gecmis = null; ciz(); }

    function harcanan() { return secim.reduce(function (t, id) { return t + kart(b, id).bedel; }, 0); }

    function durumKutu(ad, deger, hedef, tamam) {
      return '<div class="km-durum' + (tamam ? ' tamam' : '') + '"><span>' + ad + '</span><b>' + deger + '</b>' +
        (hedef === undefined ? '' : '<small>hedef ' + hedef + '</small>') + '</div>';
    }

    function ciz() {
      var h = b.hedef;
      kutu.innerHTML = '';
      var haklar = '';
      for (var n = 0; n < HAK; n++) haklar += n < hak ? '●' : '○';
      kutu.appendChild(e('p', { class: 'km-ust', html: '<span>📅 Yıl <b>' + Math.min(s.yil + 1, b.yil) + ' / ' + b.yil + '</b></span>' +
        '<span>Deneme hakkı: <b class="km-hak" aria-label="' + hak + ' hak kaldı">' + haklar + '</b></span>' }));
      kutu.appendChild(e('div', { class: 'km-durumlar', html:
        durumKutu('💰 Kasa', s.para - harcanan()) +
        durumKutu('📈 Yatırım geliri', s.gelir, h.gelir, s.gelir >= h.gelir) +
        durumKutu('👷 İş', s.is, h.is, s.is >= h.is) +
        durumKutu('🌿 Çevre', s.cevre + '/10', h.cevre, h.cevre !== undefined && s.cevre >= h.cevre) }));
      var dosya = e('details', { class: 'km-dosya' });
      if (!s.yil) dosya.setAttribute('open', '');
      dosya.innerHTML = '<summary>🔎 Gözlem dosyası (kararlarını buna göre ver)</summary><ul>' +
        b.dosya.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul>';
      kutu.appendChild(dosya);

      if (gecmis) kutu.appendChild(e('div', { class: 'km-rapor', 'aria-live': 'polite', html: gecmis }));

      var liste = e('div', { class: 'km-kartlar' });
      b.kartlar.forEach(function (k) {
        var kurulu = s.kurulu[k.id] !== undefined, secili = secim.indexOf(k.id) >= 0;
        var rozet = '';
        if (kurulu) rozet = s.acik[k.id] ? '✅ Çalışıyor'
          : (s.yil - 1 - s.kurulu[k.id] < k.gecikme ? '⏳ Hazırlanıyor' : '⛔ Çalışmıyor');
        var kazanc = [];
        if (k.gelir) kazanc.push('+' + k.gelir + ' gelir');
        if (k.is) kazanc.push('+' + k.is + ' iş');
        var d = e('button', { type: 'button', class: 'km-kart' + (secili ? ' secili' : '') + (kurulu ? ' kurulu' : ''), 'aria-pressed': secili ? 'true' : 'false', 'data-id': k.id });
        d.innerHTML = '<span class="km-ad">' + k.simge + ' ' + k.ad + '</span><span class="km-bedel">' + (kurulu ? rozet : '💰 ' + k.bedel) + '</span>' +
          '<span class="km-acik">' + k.acik + '</span><span class="km-kazanc">' + (kazanc.length ? 'İşlerse her yıl: ' + kazanc.join(' · ') : 'Doğrudan gelir getirmez') + '</span>';
        d.disabled = bitti || kurulu || (!secili && (secim.length >= b.hamle || k.bedel > s.para - harcanan()));
        d.addEventListener('click', function () {
          var y = secim.indexOf(k.id);
          if (y >= 0) secim.splice(y, 1); else secim.push(k.id);
          ciz();
          var odak = kutu.querySelector('[data-id="' + k.id + '"]');
          if (odak) odak.focus({ preventScroll: true });
        });
        liste.appendChild(d);
      });
      kutu.appendChild(liste);

      var alt = e('div', { class: 'km-dugmeler' });
      if (!bitti) {
        alt.appendChild(dugme(secim.length ? '▶ Yılı bitir (' + secim.length + ' yatırım)' : '▶ Yatırım yapmadan yılı bitir', 'btn btn-yesil', ilerle));
        if (s.yil) alt.appendChild(dugme('↺ Planı baştan yap (1 hak)', 'oy-arac', function () { harca(); }));
        alt.appendChild(e('small', {}, 'Bir yılda en çok ' + b.hamle + ' yatırım. Biten yıl geri alınamaz.'));
      } else if (bitti === 'kayip') {
        alt.appendChild(hak > 0
          ? dugme('🔄 Yeni deneme', 'btn btn-sari', yeni)
          : dugme(i ? '🔄 Hakkın bitti: önceki göreve dön' : '🔄 Hakkın bitti: yeniden başla', 'btn btn-sari', function () {
            if (i) document.querySelectorAll('.oy-chip')[i - 1].click(); else { hak = HAK; yeni(); }
          }));
      }
      kutu.appendChild(alt);
    }

    function harca() {
      hak--;
      if (hak > 0) return yeni();
      bitti = 'kayip'; secim = [];
      gecmis = '<p><b>Deneme hakkın bitti.</b> Gözlem dosyasını yeniden düşün.</p>';
      ciz();
    }

    function ilerle() {
      var onceki = s.cevre;
      var t = yilGec(b, s, secim);
      var satir = ['<b>' + t.yil + '. yıl sonu:</b> yatırım geliri ' + t.gelir + ', ilçe katkısı ' + b.taban + '.' +
        (t.cevre < onceki ? ' Çevre puanı ' + onceki + ' → <b>' + t.cevre + '</b> (azaldı).' : t.cevre > onceki ? ' Çevre puanı ' + onceki + ' → <b>' + t.cevre + '</b> (arttı).' : '')];
      var sorun = b.kartlar.filter(function (k) { return t.neden[k.id]; })
        .map(function (k) { return '<li>' + k.simge + ' ' + k.ad + ': ' + t.neden[k.id] + '</li>'; });
      if (sorun.length) satir.push('<ul>' + sorun.join('') + '</ul>');
      s = t; secim = [];
      gecmis = '<p>' + satir.join('</p>');
      if (t.yil >= b.yil) {
        if (kazandi(b, t)) {
          bitti = 'tamam'; ciz();
          api.bitir('🎉 Plan başarılı!', b.neden);
          api.sonuc.scrollIntoView({ block: 'nearest' });
          return;
        }
        hak--; bitti = 'kayip';
        var eksik = [];
        if (b.hedef.cevre !== undefined && t.cevre >= b.hedef.cevre && t.net < 0) eksik.push('son yıl çevre puanı hâlâ azalıyor');
        if (t.gelir < b.hedef.gelir) eksik.push('gelir ' + t.gelir + ' / ' + b.hedef.gelir);
        if (t.is < b.hedef.is) eksik.push('iş ' + t.is + ' / ' + b.hedef.is);
        if (b.hedef.cevre !== undefined && t.cevre < b.hedef.cevre) eksik.push('çevre ' + t.cevre + ' / ' + b.hedef.cevre);
        gecmis += '<p class="km-kaybetti">Süre doldu, hedef tutmadı: <b>' + eksik.join(', ') + '</b>.' +
          (hak ? ' Hangi yatırım geç kaldı ya da boşa gitti?' : ' Deneme hakkın bitti.') + '</p>';
      }
      ciz();
      kutu.querySelector('.km-ust').scrollIntoView({ block: 'start' }); // telefonda rapor görünsün
    }

    yeni();
  }

  var gorevler = SEVIYELER.map(function (b) {
    var g = {};
    for (var a in b) g[a] = b[a];
    g.gorev = '<small>' + b.sinif + ' · </small>' + b.gorev;
    return g;
  });
  OY.oyun({ anahtar: 'sosyal-kalkinma-masasi-v1', gorevler: gorevler, serbest: null, kur: function (g, i, api) { kur(SEVIYELER[i], i, api); } });
})(typeof window !== 'undefined' ? window : {});
