// Ağ Mimarı (5-6. sınıf Bilişim): okul planında ağ cihazlarını yerleştir, kablola, bütçeyi aşmadan isterleri sağla.
// Planlar oyun_ag_kanit.js ile üretilir (en ucuz çözümü hesaplanır) ve bu dosyadaki denetleyiciyle sınanır.
// oyun_bilisim.py ortak/js'e kopyalar.
(function (w) {
  'use strict';

  var FIYAT = { sw: 4, yon: 5, ap: 4 };
  var KAPI = { pc: 1, yaz: 1, sun: 1, yedek: 1, modem: 1, tab: 1, mtab: 1, sw: 4, ap: 1, ic: 2, mis: 1, net: 1 };
  var ADI = {
    pc: ['🖥️', 'Bilgisayar', 'PC'], yaz: ['🖨️', 'Yazıcı', 'Yazıcı'], sun: ['🗄️', 'Sunucu', 'Sunucu'],
    yedek: ['💾', 'Yedek sunucu', 'Yedek'], tab: ['📱', 'Öğretmen tableti', 'Tablet'], mtab: ['🧳', 'Misafir tableti', 'Misafir'],
    modem: ['🌐', 'Modem (fiber hat)', 'Modem'], sw: ['🔀', 'Anahtar', 'Anahtar'], yon: ['🧭', 'Yönlendirici', 'Yönl.'],
    ap: ['📶', 'Erişim noktası', 'Erişim']
  };
  var PORT = { ic: 'İç ağ', mis: 'Misafir', net: 'İnternet' };

  function sira(v, oda) { return [oda % v.en, Math.floor(oda / v.en)]; }
  function uzaklik(v, a, b) { var x = sira(v, a), y = sira(v, b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]); }
  function duvarVar(v, a, b) { return v.duvar.some(function (d) { return (d[0] === a && d[1] === b) || (d[0] === b && d[1] === a); }); }
  // Erişim noktası kendi odasını ve kalın duvarla ayrılmamış komşu odaları kapsar.
  function kapsar(v, ap, oda) { return ap === oda || (uzaklik(v, ap, oda) === 1 && !duvarVar(v, ap, oda)); }

  // Bağlantı ucu: cihaz kimliği ya da yönlendirici kapısı «kimlik.ic|mis|net»
  function coz(u) { var p = u.split('.'); return { id: p[0], kapi: p[1] || '' }; }
  function harita(v, kur) {
    var H = {};
    v.cihaz.concat(kur.yer).forEach(function (c) { H[c.id] = c; });
    return H;
  }
  function tabletMi(t) { return t === 'tab' || t === 'mtab'; }
  function kabloUcreti(v, H, bag) {
    var a = H[coz(bag[0]).id], b = H[coz(bag[1]).id];
    return tabletMi(a.tur) || tabletMi(b.tur) ? 0 : 1 + uzaklik(v, a.oda, b.oda);
  }
  function ucret(v, kur) {
    var H = harita(v, kur), t = 0;
    kur.yer.forEach(function (c) { t += FIYAT[c.tur]; });
    kur.bag.forEach(function (b) { t += kabloUcreti(v, H, b); });
    return t;
  }

  // Bağlantı kurulabilir mi? Kurulamıyorsa nedenini döndürür, kurulabiliyorsa ''.
  function baglanamaz(v, kur, u1, u2) {
    var H = harita(v, kur), x = coz(u1), y = coz(u2), a = H[x.id], b = H[y.id];
    if (x.id === y.id) return 'Bir cihaz kendisine bağlanamaz.';
    if (kur.bag.some(function (l) {
      var p = coz(l[0]).id, q = coz(l[1]).id;
      return (p === x.id && q === y.id) || (p === y.id && q === x.id);
    })) return 'Bu iki cihaz zaten bağlı.';
    var tablet = tabletMi(a.tur) ? a : tabletMi(b.tur) ? b : null;
    if (tablet) {
      var diger = tablet === a ? b : a;
      if (diger.tur !== 'ap') return 'Tablet yalnız erişim noktasına kablosuz bağlanır.';
      if (!kapsar(v, diger.oda, tablet.oda)) return 'Sinyal bu odaya ulaşmıyor. Kapsama: kendi odası ve kalın duvarsız komşu odalar.';
      if (dolu(kur, H, diger.id, '', true) >= 2) return 'Bir erişim noktasına en çok 2 tablet bağlanır.';
      if (dolu(kur, H, tablet.id, '', true) >= 1) return 'Bu tablet zaten bir erişim noktasına bağlı.';
      return '';
    }
    var uclar = [[a, x], [b, y]];
    for (var i = 0; i < 2; i++) {
      var c = uclar[i][0], k = uclar[i][1].kapi, kap = c.tur === 'yon' ? k : c.tur;
      if (dolu(kur, H, c.id, k, false) >= KAPI[kap])
        return (c.tur === 'yon' ? 'Yönlendiricinin «' + PORT[k] + '» kapısı' : ADI[c.tur][1] + ' kapıları') + ' dolu.';
    }
    if ((x.kapi === 'net') !== (b.tur === 'modem') && x.kapi) return 'İnternet kapısına yalnız modem takılır; modem başka kapıya takılmaz.';
    if ((y.kapi === 'net') !== (a.tur === 'modem') && y.kapi) return 'İnternet kapısına yalnız modem takılır; modem başka kapıya takılmaz.';
    if ((a.tur === 'modem' && b.tur !== 'yon') || (b.tur === 'modem' && a.tur !== 'yon')) return 'Modem yalnız yönlendiriciye bağlanır.';
    return '';
  }
  // Bir cihazın (yönlendiricide belirli kapının) kullanılan kapı sayısı
  function dolu(kur, H, id, kapi, kablosuz) {
    var n = 0;
    kur.bag.forEach(function (l) {
      var p = coz(l[0]), q = coz(l[1]), tab = tabletMi(H[p.id].tur) || tabletMi(H[q.id].tur);
      if (tab !== kablosuz) return;
      if (p.id === id && p.kapi === kapi) n++;
      if (q.id === id && q.kapi === kapi) n++;
    });
    return n;
  }

  // Yerel ağda «id» cihazından erişilen uçlar (veri yalnız anahtar, erişim noktası ve yönlendirici kapısından geçer)
  function erisim(kur, H, id) {
    var komsu = {};
    kur.bag.forEach(function (l) {
      (komsu[l[0]] = komsu[l[0]] || []).push(l[1]);
      (komsu[l[1]] = komsu[l[1]] || []).push(l[0]);
    });
    var gor = {}, sirada = [id];
    gor[id] = 1;
    while (sirada.length) {
      var u = sirada.shift(), x = coz(u), t = H[x.id].tur;
      if (u !== id && t !== 'sw' && t !== 'ap' && t !== 'yon') continue;
      (komsu[u] || []).forEach(function (s) { if (!gor[s]) { gor[s] = 1; sirada.push(s); } });
    }
    return gor;
  }

  // İsterler: [{ad, tamam}]
  function denetle(v, kur) {
    var H = harita(v, kur);
    function tur() { var a = [].slice.call(arguments); return v.cihaz.filter(function (c) { return a.indexOf(c.tur) >= 0; }); }
    var personel = tur('pc', 'tab'), hizmet = tur('yaz', 'sun', 'yedek'), misafir = tur('mtab'), L = [];
    var E = {};
    v.cihaz.forEach(function (c) { E[c.id] = erisim(kur, H, c.id); });
    function hepsi(l, f) { return l.every(f); }
    L.push({ ad: 'Bilgisayarlar' + (tur('tab').length ? ' ve öğretmen tabletleri' : '') + ' yazıcıya ulaşır.',
      tamam: hepsi(personel, function (p) { return hepsi(tur('yaz'), function (h) { return E[p.id][h.id]; }); }) });
    if (tur('sun', 'yedek').length)
      L.push({ ad: 'Bilgisayarlar' + (tur('tab').length ? ' ve öğretmen tabletleri' : '') + ' her sunucuya yerel ağdan ulaşır.',
        tamam: hepsi(personel, function (p) { return hepsi(tur('sun', 'yedek'), function (h) { return E[p.id][h.id]; }); }) });
    var modem = tur('modem')[0];
    if (modem) {
      var yon = kur.yer.filter(function (c) { return c.tur === 'yon'; })[0];
      var hat = !!yon && !!E[modem.id][yon.id + '.net'];
      var net = function (c) { return hat && !!(E[c.id][yon.id + '.ic'] || E[c.id][yon.id + '.mis']); };
      L.push({ ad: 'Bütün bilgisayarlar ve tabletler internete çıkar.', tamam: hepsi(tur('pc', 'tab', 'mtab'), net) });
      // Okulun cihazları misafir tarafında duramaz; misafir de iç ağ tarafında duramaz.
      var misafirde = function (c) { return !!yon && !!E[c.id][yon.id + '.mis']; };
      L.push({ ad: 'Okulun hiçbir cihazı «Misafir» kapısının tarafında durmaz' + (misafir.length ? '; misafir tableti yalnız o kapıdan çıkar.' : '.'),
        tamam: !hizmet.concat(tur('pc', 'tab')).some(misafirde) &&
          hepsi(misafir, function (m) { return misafirde(m) && !E[m.id][yon.id + '.ic']; }) });
    }
    if (misafir.length)
      L.push({ ad: 'Misafir tableti yazıcıya, sunuculara ve bilgisayarlara ULAŞAMAZ.',
        tamam: hepsi(misafir, function (m) { return !hizmet.concat(tur('pc', 'tab')).some(function (h) { return E[m.id][h.id]; }); }) });
    if (tur('yedek').length) {
      var takili = function (s) {
        return kur.bag.reduce(function (a, l) {
          var p = coz(l[0]).id, q = coz(l[1]).id, o = p === s ? q : q === s ? p : null;
          if (o && H[o].tur === 'sw') a.push(o);
          return a;
        }, []);
      };
      var s1 = takili(tur('sun')[0].id), s2 = takili(tur('yedek')[0].id);
      L.push({ ad: 'Sunucu ile yedek sunucu aynı anahtara takılmaz (anahtar bozulursa ikisi birden kopmasın).',
        tamam: !s1.some(function (s) { return s2.indexOf(s) >= 0; }) });
    }
    var u = ucret(v, kur);
    L.push({ ad: 'Toplam ücret bütçeyi (' + v.butce + ') geçmez.', tamam: u <= v.butce });
    return L;
  }

  // Planı aynalar (ücretler değişmez); aynı plan farklı görünür.
  function ayna(v, yatay, dikey) {
    var c = JSON.parse(JSON.stringify(v));
    function m(o) { var p = sira(v, o); return (dikey ? v.boy - 1 - p[1] : p[1]) * v.en + (yatay ? v.en - 1 - p[0] : p[0]); }
    c.cihaz.forEach(function (x) { x.oda = m(x.oda); });
    c.duvar = c.duvar.map(function (d) { return [m(d[0]), m(d[1])]; });
    c.cozum.yer.forEach(function (x) { x.oda = m(x.oda); });
    return c;
  }

  var cekirdek = { FIYAT: FIYAT, KAPI: KAPI, ADI: ADI, uzaklik: uzaklik, duvarVar: duvarVar, kapsar: kapsar,
    ucret: ucret, baglanamaz: baglanamaz, denetle: denetle, ayna: ayna };
  if (typeof module !== 'undefined' && module.exports) { module.exports = cekirdek; return; }

  // ---------------------------------------------------------------- arayüz
  var kok = w.document.getElementById('oyun');
  if (!kok || !w.AG_VERI) return;
  var D = w.AG_VERI;
  var ANAHTAR = 'agMimari1';
  var rekor = {};
  try { rekor = JSON.parse(w.localStorage.getItem(ANAHTAR)) || {}; } catch (e) { rekor = {}; }
  var S = { basamak: 0, no: -1 };

  function el(t, sinif, metin) {
    var e = w.document.createElement(t);
    if (sinif) e.className = sinif;
    if (metin !== undefined) e.textContent = metin;
    return e;
  }
  function dugme(sinif, metin, f) { var b = el('button', sinif, metin); b.type = 'button'; b.addEventListener('click', f); return b; }

  function yeniPlan() {
    var B = D[S.basamak], n;
    do { n = Math.floor(Math.random() * B.plan.length); } while (B.plan.length > 1 && n === S.no);
    S.no = n;
    S.v = ayna(B.plan[n], Math.random() < 0.5, Math.random() < 0.5);
    bastan();
  }
  function bastan() {
    S.kur = { yer: [], bag: [] };
    S.hak = 3; S.sayac = 0; S.sonuc = null; S.bitti = false;
    S.arac = 'bagla'; S.secili = null; S.kapiSor = null; S.mesaj = '';
    ciz();
  }
  function degisti() { S.sonuc = null; S.mesaj = ''; }

  function adEtiketi(c) {
    var ayni = S.v.cihaz.concat(S.kur.yer).filter(function (x) { return x.tur === c.tur; });
    return ADI[c.tur][2] + (ayni.length > 1 ? ' ' + (ayni.indexOf(c) + 1) : '');
  }
  function ucAdi(u) {
    var x = coz(u), c = harita(S.v, S.kur)[x.id];
    return adEtiketi(c) + (x.kapi ? ' (' + PORT[x.kapi] + ')' : '');
  }

  function bagla(u1, u2) {
    var neden = baglanamaz(S.v, S.kur, u1, u2);
    if (neden) S.mesaj = neden;
    else { degisti(); S.kur.bag.push([u1, u2]); }
    S.secili = null; S.kapiSor = null;
    ciz();
  }
  function cihazaDokun(c) {
    if (S.bitti) return;
    if (S.arac === 'sok') {
      if (!FIYAT[c.tur]) { S.mesaj = 'Okulun cihazları sökülmez; bağlantısını listeden sil.'; return ciz(); }
      degisti();
      S.kur.yer = S.kur.yer.filter(function (x) { return x !== c; });
      S.kur.bag = S.kur.bag.filter(function (l) { return coz(l[0]).id !== c.id && coz(l[1]).id !== c.id; });
      return ciz();
    }
    if (S.arac !== 'bagla') { S.arac = 'bagla'; }
    S.mesaj = '';
    if (S.secili && coz(S.secili).id === c.id) { S.secili = null; S.kapiSor = null; return ciz(); }
    if (c.tur === 'yon') {
      var diger = S.secili && harita(S.v, S.kur)[coz(S.secili).id];
      if (diger && diger.tur === 'modem') return bagla(S.secili, c.id + '.net');
      if (diger && tabletMi(diger.tur)) return bagla(S.secili, c.id);
      S.kapiSor = c.id;
      return ciz();
    }
    if (!S.secili) { S.secili = c.id; S.kapiSor = null; return ciz(); }
    var ilk = harita(S.v, S.kur)[coz(S.secili).id];
    bagla(c.tur === 'modem' && ilk.tur === 'yon' ? coz(S.secili).id + '.net' : S.secili, c.id);
  }
  function kapiSec(kapi) {
    var u = S.kapiSor + '.' + kapi;
    S.kapiSor = null;
    if (S.secili) return bagla(S.secili, u);
    S.secili = u;
    ciz();
  }
  function odayaDokun(oda) {
    if (S.bitti || !FIYAT[S.arac]) return;
    var B = D[S.basamak], t = S.arac;
    if (S.kur.yer.filter(function (x) { return x.tur === t; }).length >= B.ekipman[t]) { S.mesaj = 'Bu cihazdan en çok ' + B.ekipman[t] + ' tane kurulabilir.'; return ciz(); }
    if (S.v.cihaz.concat(S.kur.yer).filter(function (x) { return x.oda === oda; }).length >= 4) { S.mesaj = 'Bu odada yer kalmadı.'; return ciz(); }
    degisti();
    S.kur.yer.push({ id: t + (++S.sayac), tur: t, oda: oda });
    S.arac = 'bagla';
    ciz();
  }

  function sina() {
    if (S.bitti || S.hak < 1) return;
    S.hak--;
    S.sonuc = denetle(S.v, S.kur);
    var tamam = S.sonuc.every(function (x) { return x.tamam; });
    if (tamam) {
      var u = ucret(S.v, S.kur);
      S.yildiz = 1 + (u === S.v.enAz ? 1 : 0) + (S.hak === 2 ? 1 : 0);
      S.bitti = true;
      if (!(rekor[S.basamak] >= S.yildiz)) {
        rekor[S.basamak] = S.yildiz;
        try { w.localStorage.setItem(ANAHTAR, JSON.stringify(rekor)); } catch (e) { /* kayıt yoksa sorun değil */ }
      }
    } else if (S.hak === 0) S.bitti = true;
    ciz();
    var d = kok.querySelector('.am-sonuc');
    if (d) d.scrollIntoView({ block: 'nearest' });
  }

  function ciz() {
    var B = D[S.basamak], v = S.v, H = harita(v, S.kur), u = ucret(v, S.kur);
    kok.textContent = '';
    var secim = el('div', 'am-secim');
    D.forEach(function (b, i) {
      var d = dugme('am-no' + (i === S.basamak ? ' aktif' : '') + (rekor[i] ? ' cozuldu' : ''), '', function () { S.basamak = i; S.no = -1; yeniPlan(); });
      d.appendChild(el('span', '', String(i + 1)));
      d.appendChild(el('small', '', rekor[i] ? '★'.repeat(rekor[i]) : '☆'));
      d.setAttribute('aria-label', (i + 1) + '. basamak: ' + b.ad);
      secim.appendChild(d);
    });
    kok.appendChild(secim);
    kok.appendChild(el('h2', 'am-baslik', (S.basamak + 1) + '. ' + B.ad));
    kok.appendChild(el('p', 'am-not', B.not));

    var ister = el('ul', 'am-ister');
    (S.sonuc || denetle(v, { yer: [], bag: [] })).forEach(function (x) {
      ister.appendChild(el('li', S.sonuc ? (x.tamam ? 'dogru' : 'yanlis') : '', (S.sonuc ? (x.tamam ? '✔ ' : '✘ ') : '• ') + x.ad));
    });
    kok.appendChild(ister);

    var durum = el('div', 'am-durum');
    durum.appendChild(el('strong', u > v.butce ? 'asti' : '', '💰 Ücret ' + u + ' / Bütçe ' + v.butce));
    durum.appendChild(el('strong', '', '🔎 Sınama hakkı ' + S.hak));
    kok.appendChild(durum);

    var araclar = el('div', 'am-araclar');
    function arac(kod, yazi) {
      var d = dugme('am-arac' + (S.arac === kod ? ' aktif' : ''), yazi, function () { S.arac = kod; S.secili = null; S.kapiSor = null; S.mesaj = ''; ciz(); });
      d.disabled = S.bitti;
      d.setAttribute('aria-pressed', S.arac === kod);
      araclar.appendChild(d);
    }
    arac('bagla', '🔌 Bağla');
    ['sw', 'yon', 'ap'].forEach(function (t) {
      if (!B.ekipman[t]) return;
      var kalan = B.ekipman[t] - S.kur.yer.filter(function (x) { return x.tur === t; }).length;
      arac(t, ADI[t][0] + ' ' + ADI[t][1] + ' · ' + FIYAT[t] + ' (' + kalan + ')');
    });
    arac('sok', '🗑️ Sök');
    kok.appendChild(araclar);

    var yonerge = S.mesaj || (FIYAT[S.arac] ? ADI[S.arac][1] + ' kurmak için bir odaya dokun.' :
      S.arac === 'sok' ? 'Sökmek istediğin ağ cihazına dokun.' :
      S.secili ? ucAdi(S.secili) + ' seçildi. Bağlanacağı cihaza dokun.' : 'Bağlamak için önce bir cihaza, sonra ötekine dokun.');
    var y = el('p', 'am-yonerge' + (S.mesaj ? ' uyari' : ''), yonerge);
    y.setAttribute('role', 'status');
    kok.appendChild(y);
    if (S.kapiSor) {
      var k = el('div', 'am-kapi');
      k.appendChild(el('span', '', 'Yönlendiricinin hangi kapısı?'));
      ['ic', 'mis', 'net'].forEach(function (p) { k.appendChild(dugme('am-btn', PORT[p], function () { kapiSec(p); })); });
      kok.appendChild(k);
    }

    var plan = el('div', 'am-plan');
    plan.style.gridTemplateColumns = 'repeat(' + v.en + ', minmax(0, 1fr))';
    var secOda = S.kur.yer.filter(function (x) { return x.tur === 'ap'; });
    var cip = {};
    for (var o = 0; o < v.en * v.boy; o++) (function (oda) {
      var p = sira(v, oda), h = el('div', 'am-oda');
      if (p[0] + 1 < v.en && duvarVar(v, oda, oda + 1)) h.className += ' duvar-sag';
      if (p[1] + 1 < v.boy && duvarVar(v, oda, oda + v.en)) h.className += ' duvar-alt';
      if (secOda.some(function (a) { return kapsar(v, a.oda, oda); })) h.className += ' sinyal';
      if (FIYAT[S.arac] && !S.bitti) h.className += ' hedef';
      h.appendChild(dugme('am-oda-ad', String.fromCharCode(65 + p[1]) + (p[0] + 1), function (ev) { ev.stopPropagation(); odayaDokun(oda); }));
      h.addEventListener('click', function () { odayaDokun(oda); });
      v.cihaz.concat(S.kur.yer).filter(function (c) { return c.oda === oda; }).forEach(function (c) {
        var d = dugme('am-cip t-' + c.tur + (S.secili && coz(S.secili).id === c.id ? ' secili' : ''), '', function (ev) {
          ev.stopPropagation();
          if (FIYAT[S.arac]) return odayaDokun(oda);
          cihazaDokun(c);
        });
        d.appendChild(el('span', '', ADI[c.tur][0]));
        d.appendChild(el('small', '', adEtiketi(c)));
        cip[c.id] = d;
        h.appendChild(d);
      });
      plan.appendChild(h);
    })(o);
    var tel = w.document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    tel.setAttribute('class', 'am-tel');
    tel.setAttribute('aria-hidden', 'true');
    plan.appendChild(tel);
    kok.appendChild(plan);
    S.cizTel = function () {
      var r = plan.getBoundingClientRect();
      tel.textContent = '';
      S.kur.bag.forEach(function (l) {
        var a = cip[coz(l[0]).id].getBoundingClientRect(), b = cip[coz(l[1]).id].getBoundingClientRect();
        var c = w.document.createElementNS('http://www.w3.org/2000/svg', 'line');
        c.setAttribute('x1', a.left + a.width / 2 - r.left); c.setAttribute('y1', a.top + a.height / 2 - r.top);
        c.setAttribute('x2', b.left + b.width / 2 - r.left); c.setAttribute('y2', b.top + b.height / 2 - r.top);
        var mis = l.some(function (s) { return coz(s).kapi === 'mis'; });
        c.setAttribute('class', (tabletMi(H[coz(l[0]).id].tur) || tabletMi(H[coz(l[1]).id].tur) ? 'kablosuz' : 'kablo') + (mis ? ' misafir' : ''));
        tel.appendChild(c);
      });
    };
    S.cizTel();

    var liste = el('ul', 'am-bag');
    S.kur.bag.forEach(function (l, i) {
      var li = el('li', '', ucAdi(l[0]) + ' — ' + ucAdi(l[1]) + ' · ' + (kabloUcreti(v, H, l) || 'kablosuz'));
      var sil = dugme('am-sil', '✕', function () { degisti(); S.kur.bag.splice(i, 1); ciz(); });
      sil.setAttribute('aria-label', 'Bağlantıyı sil');
      sil.disabled = S.bitti;
      li.appendChild(sil);
      liste.appendChild(li);
    });
    kok.appendChild(liste);

    var alt = el('div', 'am-kontrol');
    var s = dugme('am-btn am-ana', '▶ Ağı sına', sina);
    s.disabled = S.bitti;
    alt.appendChild(s);
    alt.appendChild(dugme('am-btn', '↺ Bu planı baştan kur', function () { S.kur = { yer: [], bag: [] }; S.secili = null; S.kapiSor = null; if (S.hak > 0 && !S.bitti) { degisti(); ciz(); } else yeniPlan(); }));
    alt.appendChild(dugme('am-btn', '🎲 Yeni plan', yeniPlan));
    kok.appendChild(alt);

    if (S.sonuc) {
      var tamam = S.sonuc.every(function (x) { return x.tamam; });
      var m = el('div', 'am-sonuc ' + (tamam ? 'dogru' : 'yanlis'));
      if (tamam) {
        m.appendChild(el('strong', '', 'Ağ çalışıyor! ' + '★'.repeat(S.yildiz) + '☆'.repeat(3 - S.yildiz)));
        m.appendChild(el('p', '', u === v.enAz ? 'Bu planın en ucuz kurulumunu buldun.' : 'Daha ucuzu var: ' + v.enAz + ' ile de kurulabiliyor.'));
        if (S.basamak + 1 < D.length) m.appendChild(dugme('am-btn am-ana', 'Sonraki basamak ›', function () { S.basamak++; S.no = -1; yeniPlan(); }));
      } else if (S.hak > 0) {
        m.appendChild(el('strong', '', 'Ağda sorun var.'));
        m.appendChild(el('p', '', '✘ işaretli istere bak; nedenini bağlantıları izleyerek kendin bul.'));
      } else {
        m.appendChild(el('strong', '', 'Sınama hakkın bitti.'));
        m.appendChild(el('p', '', 'Yeni bir planla tekrar dene. Önce ağını kâğıtta tasarla.'));
        m.appendChild(dugme('am-btn am-ana', '🎲 Yeni plan', yeniPlan));
      }
      kok.appendChild(m);
    }
  }

  w.addEventListener('resize', function () { if (S.cizTel) S.cizTel(); });
  w.document.addEventListener('fullscreenchange', function () { w.setTimeout(function () { if (S.cizTel) S.cizTel(); }, 100); });
  yeniPlan();
})(typeof window !== 'undefined' ? window : {});
