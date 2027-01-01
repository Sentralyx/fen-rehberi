// Üstteki seçici: dışına dokununca ya da Esc ile kapanır
(function () {
  var secici = document.querySelector(".secici");
  if (!secici) return;
  document.addEventListener("click", function (e) { if (!secici.contains(e.target)) secici.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") secici.open = false; });
})();

// «Bu konuda»: geniş ekranda açık durur; telefonda kapalı gelir, bağlantıya basınca kapanır
(function () {
  var liste = document.querySelector(".yan .icin");
  if (!liste) return;
  var genis = window.matchMedia("(min-width: 901px)");
  if (genis.matches) liste.open = true;
  liste.addEventListener("click", function (e) { if (e.target.closest("a") && !genis.matches) liste.open = false; });
})();

// Ekrana sığmayan tablolara yana kaydırma ipucu
(function () {
  var kaplar = document.querySelectorAll(".tablo-kap");
  if (!kaplar.length) return;
  function guncelle() {
    Array.prototype.forEach.call(kaplar, function (kap) {
      var ipucu = kap.nextElementSibling;
      var var_mi = ipucu && ipucu.className === "tablo-ipucu";
      var tasiyor = kap.clientWidth > 0 && kap.scrollWidth > kap.clientWidth + 2;
      if (tasiyor && !var_mi) {
        ipucu = document.createElement("p");
        ipucu.className = "tablo-ipucu";
        ipucu.textContent = "↔ Tablonun devamı için yana kaydır";
        kap.parentNode.insertBefore(ipucu, kap.nextSibling);
      } else if (!tasiyor && var_mi) {
        ipucu.parentNode.removeChild(ipucu);
      }
    });
  }
  guncelle();
  window.addEventListener("load", guncelle);
  window.addEventListener("resize", guncelle);
  // Açılır kutu içindeki tablolar ancak açılınca ölçülebilir
  document.addEventListener("toggle", guncelle, true);
})();

// «Kaldığın yerden devam et»: son açılan konu yalnızca bu tarayıcıda saklanır
(function () {
  var ANAHTAR = "site-son-konu";
  var yol = window.location.pathname;
  var baslik = document.querySelector(".ybas h1");
  // Eski kayıtlarda ders adı yoktur; adresten bulunur
  var DERSLER = { fen: "Fen", matematik: "Matematik", "sosyal-bilgiler": "Sosyal Bilgiler", turkce: "Türkçe",
    ingilizce: "İngilizce", "inkilap-tarihi": "İnkılap Tarihi" };
  try {
    if (baslik && document.body.classList.contains("y-konu")) {   // bütün bölümlerin konu sayfaları
      window.localStorage.setItem(ANAHTAR, JSON.stringify(
        { yol: yol, ad: baslik.textContent.trim(), yer: baslik.getAttribute("data-yer") || "" }));
    }
    var bag = document.getElementById("devam");
    if (!bag) return;
    var son = JSON.parse(window.localStorage.getItem(ANAHTAR) || "null");
    // Yalnızca site içi adres kabul edilir
    if (!son || typeof son.ad !== "string" || !/^\/(ortaokul|lise|yks|kpss)\/[a-z0-9\-\/]*$/.test(son.yol)) return;
    var yer = typeof son.yer === "string" ? son.yer : "";
    if (!yer) {
      var b = son.yol.split("/");
      if (b[1] === "kpss") yer = "KPSS";
      else if (DERSLER[b[2]] && /-sinif$/.test(b[3] || "")) yer = b[3].replace("-sinif", ". Sınıf") + " " + DERSLER[b[2]];
    }
    bag.href = son.yol;
    bag.querySelector("small").textContent = "Kaldığın yerden devam et" + (yer ? " · " + yer : "");
    bag.querySelector("b").textContent = son.ad;
    bag.hidden = false;
  } catch (e) { /* tarayıcı saklamaya izin vermiyorsa bağlantı gösterilmez */ }
})();

// Seçim kartlarında uzun sözcük ortadan bölünmesin: yalnız sığmayan başlığın yazısı sığacak kadar küçülür
(function () {
  var EN_KUCUK = 12; // px; bu boyutta da sığmayan başlık küçültülmez, eskisi gibi görünür
  var basliklar = document.querySelectorAll(".sk-yazi b");
  if (!basliklar.length) return;
  function sigdir(b) {
    b.style.fontSize = "";
    var kapali = b.closest && b.closest("details:not([open])");
    if (kapali && !b.closest("summary")) return; // kapalı bölümdeki kart: açılınca ölçülür
    var boyut = parseFloat(window.getComputedStyle(b).fontSize);
    for (var i = 0; i < 6; i++) {
      var yer = b.getBoundingClientRect().width;
      b.style.overflowWrap = "normal";
      b.style.maxWidth = "none"; // stildeki max-width ölçümü kırpmasın
      b.style.width = "min-content";
      var gereken = b.getBoundingClientRect().width; // en uzun sözcüğün genişliği
      b.style.overflowWrap = "";
      b.style.width = "";
      b.style.maxWidth = "";
      if (!yer || gereken <= yer + 0.05) return;
      if (boyut <= EN_KUCUK) break;
      boyut = Math.max(EN_KUCUK, Math.floor(boyut * yer / gereken * 10 - 1) / 10);
      b.style.fontSize = boyut + "px";
    }
    b.style.fontSize = "";
  }
  var bekleyen;
  function hepsi() {
    window.clearTimeout(bekleyen);
    bekleyen = window.setTimeout(function () { Array.prototype.forEach.call(basliklar, sigdir); }, 50);
  }
  Array.prototype.forEach.call(basliklar, sigdir);
  window.addEventListener("resize", hepsi);
  window.addEventListener("load", hepsi);
  document.addEventListener("toggle", hepsi, true);
  if (document.fonts) {
    document.fonts.ready.then(hepsi);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", hepsi);
  }
})();

// «Yukarı Çık»: yalnız uzun sayfada ve biraz aşağı inildiğinde görünür
(function () {
  var dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "yukari-cik";
  dugme.setAttribute("aria-label", "Yukarı çık");
  dugme.title = "Yukarı çık";
  dugme.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  dugme.addEventListener("click", function () {
    var sade = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: sade ? "auto" : "smooth" });
  });
  document.body.appendChild(dugme);
  function guncelle() {
    var uzun = document.documentElement.scrollHeight > window.innerHeight * 2;
    dugme.classList.toggle("acik", uzun && window.pageYOffset > 500);
  }
  window.addEventListener("scroll", guncelle, { passive: true });
  window.addEventListener("resize", guncelle);
  guncelle();
})();

// Açılır ders kartları (sınıf ekranı): açık ders adrese yazılır; yenileyince ve geri dönünce aynı ders açık kalır
(function () {
  var kartlar = Array.prototype.slice.call(document.querySelectorAll("details.sk-ac, details.k-ders"));
  if (!kartlar.length) return;
  function anahtar(d) {
    var bag = d.querySelector(".k-tumu a");           // «… sayfası» bağlantısı: /ortaokul/<ders>/<n>-sinif/
    var parca = bag ? bag.getAttribute("href").split("/").filter(Boolean) : [];
    return "#ders-" + (parca[1] || kartlar.indexOf(d) + 1);
  }
  kartlar.forEach(function (d) {
    if (anahtar(d) === window.location.hash) { d.setAttribute("data-geri", ""); d.open = true; }
    d.addEventListener("toggle", function () {
      d.removeAttribute("data-geri");
      var acik = kartlar.filter(function (k) { return k.open; })[0];
      var yeni = acik ? anahtar(acik) : "";
      if (yeni !== window.location.hash && window.history.replaceState)
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + yeni);
    });
  });
})();

// ARAMA (15.12.2026): sayfa başlıklarında arar; dizin ilk açılışta yüklenir (ortak/js/arama-dizini.json)
(function () {
  var dugme = document.querySelector(".ara-dugme");
  if (!dugme) return;
  var dizin = null, kutu = null, girdi, liste, secili = -1;
  function sade(m) {
    return m.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
      .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[â]/g, "a").replace(/[î]/g, "i").replace(/[û]/g, "u");
  }
  function ciz() {
    var kelimeler = sade(girdi.value).split(/\s+/).filter(Boolean);
    liste.innerHTML = ""; secili = -1;
    if (!dizin) { liste.innerHTML = '<li class="ara-bos">Yükleniyor…</li>'; return; }
    if (!kelimeler.length) return;
    var bulunan = [];
    for (var i = 0; i < dizin.length && bulunan.length < 300; i++) {
      var ad = dizin[i][2], tamam = true, puan = 0;
      for (var k = 0; k < kelimeler.length; k++) {
        var yer = ad.indexOf(kelimeler[k]);
        if (yer < 0) { tamam = false; break; }
        puan += yer === 0 || ad.charAt(yer - 1) === " " ? 0 : 1;
      }
      if (tamam) bulunan.push([puan, dizin[i]]);
    }
    bulunan.sort(function (a, b) { return a[0] - b[0]; });
    if (!bulunan.length) { liste.innerHTML = '<li class="ara-bos">Sonuç bulunamadı.</li>'; return; }
    bulunan.slice(0, 30).forEach(function (b) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = b[1][0]; a.textContent = b[1][1]; li.appendChild(a); liste.appendChild(li);
    });
  }
  function isaretle(yon) {
    var ogeler = liste.querySelectorAll("li:not(.ara-bos)");
    if (!ogeler.length) return;
    if (secili >= 0) ogeler[secili].classList.remove("ara-secili");
    secili = (secili + yon + ogeler.length) % ogeler.length;
    ogeler[secili].classList.add("ara-secili");
    ogeler[secili].scrollIntoView({ block: "nearest" });
  }
  function ac() {
    if (!kutu) {
      kutu = document.createElement("dialog"); kutu.className = "ara-kutu";
      kutu.setAttribute("aria-label", "Sitede ara");
      kutu.innerHTML = '<form method="dialog"><input type="search" placeholder="Ders, konu veya test adı yazın" aria-label="Ara" autocomplete="off"><button class="ara-kapat" type="submit">Kapat</button></form><ul></ul>';
      document.body.appendChild(kutu);
      girdi = kutu.querySelector("input"); liste = kutu.querySelector("ul");
      girdi.addEventListener("input", ciz);
      girdi.addEventListener("keydown", function (o) {
        if (o.key === "ArrowDown") { o.preventDefault(); isaretle(1); }
        else if (o.key === "ArrowUp") { o.preventDefault(); isaretle(-1); }
        else if (o.key === "Enter") {
          o.preventDefault();
          var a = liste.querySelector(secili >= 0 ? "li.ara-secili a" : "li a");
          if (a) window.location.href = a.href;
        }
      });
      kutu.addEventListener("click", function (o) { if (o.target === kutu) kutu.close(); });
      fetch("/ortak/js/arama-dizini.json").then(function (r) { return r.json(); }).then(function (v) {
        dizin = v.map(function (s) { return [s[0], s[1], sade(s[1])]; }); ciz();
      }).catch(function () { liste.innerHTML = '<li class="ara-bos">Arama şu an açılamadı.</li>'; });
    }
    kutu.showModal(); girdi.focus(); girdi.select();
  }
  dugme.addEventListener("click", ac);
  document.addEventListener("keydown", function (o) {
    var h = document.activeElement && document.activeElement.tagName;
    if (o.key === "/" && h !== "INPUT" && h !== "TEXTAREA") { o.preventDefault(); ac(); }
  });
})();

// «Hata Bildir» (konu ve soru sayfaları) ve alt bilgide «Kullanım Koşulları» bağlantısı
(function () {
  var yol = window.location.pathname;
  var alt = document.querySelector("footer.alt");
  if (!alt) return;
  // Alt bilgi bağlantısı: eski üretilmiş sayfalarda da görünsün
  if (!alt.querySelector('a[href="/kosullar/"]')) {
    var gizlilik = alt.querySelector('a[href="/gizlilik/"]');
    if (gizlilik && gizlilik.parentNode && gizlilik.parentNode.tagName === "LI") {
      var li = document.createElement("li");
      li.innerHTML = '<a href="/kosullar/">Kullanım Koşulları</a>';
      gizlilik.parentNode.parentNode.appendChild(li);
    }
  }
  if (document.querySelector(".h404")) return;   // 404 sayfasında «Hata Bildir» çıkmaz (adres geçersiz olsa da /lise/... gibi görünür)
  // Hata Bildir: ortaokul, lise, YKS, KPSS içindeki konu, test ve alt sayfalarda (bölüm giriş sayfalarında değil)
  if (!/^\/(ortaokul|lise|yks|kpss)\/[^\/]+\/[^\/]+\//.test(yol)) return;
  if (document.querySelector(".hata-bildir")) return;
  var baslik = (document.title || "").replace(/\s*\|[^|]*$/, "");
  var konu = "Hata bildirimi: " + baslik;
  var govde = "Sayfa: " + window.location.href + "\nBaşlık: " + baslik +
    "\n\nHata nedir? (Lütfen hangi soru ya da cümlede olduğunu yazın)\n\n";
  var kutu = document.createElement("aside");
  kutu.className = "hata-bildir";
  kutu.innerHTML = '<div class="kap"><span>Bu sayfada bir hata ya da eksik mi gördün?</span> ' +
    '<a class="hata-bildir-dugme" href="mailto:iletisim@usders.com?subject=' + encodeURIComponent(konu) +
    "&body=" + encodeURIComponent(govde) + '">Hata Bildir</a></div>';
  alt.parentNode.insertBefore(kutu, alt);
})();

/* Konu videosu: «kapak + tıkla-oynat» (31.12.2026). Oynatıcı yalnız tıklayınca yüklenir. */
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".konu-video-oynat");
  if (!b) return;
  var f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0";
  f.title = b.dataset.baslik || "Video";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  b.replaceWith(f);
});

// Akıllı Tahta Modu: testlere tam ekran ve A−/A+ (ortaokul, lise, TYT, AYT, KPSS). Tam ekran mantığı oyunlardaki gibidir (requestFullscreen).
// Yazı ölçeği bütün testlerde ve sayfalarda ortaktır, tarayıcıda saklanır; test yeniden çizilse de yeni soruya geçilse de korunur.
(function () {
  var ANAHTAR = "tahtaOlcek", ADIMLAR = [1, 1.15, 1.3, 1.5, 1.75, 2, 2.4];
  var olcek = 1, sarmallar = [];
  try {
    var kayit = parseFloat(window.localStorage.getItem(ANAHTAR));
    if (ADIMLAR.indexOf(kayit) > -1) olcek = kayit;
  } catch (e) {}


  // ---- Test sesleri: doğru şıkta «Çift zil», yanlış şıkta «Tahta tık-tık» (Web Audio ile kodda üretilir; ses dosyası yoktur) ----
  var SES_ANAHTAR = "testSesi", sesAcik = true, sesBaglam = null, sesGiris = null;
  try { if (window.localStorage.getItem(SES_ANAHTAR) === "0") sesAcik = false; } catch (e) {}
  var NOTA = { F3: 174.61, A3: 220, D4: 293.66, E4: 329.63, C5: 523.25, G5: 783.99, C6: 1046.5 };

  function sesBaslat() {
    if (!sesBaglam) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      sesBaglam = new AC();
      var c = sesBaglam, ana = c.createGain(), sik = c.createDynamicsCompressor();
      ana.gain.value = 0.6 * 2.2;
      sik.threshold.value = -16; sik.knee.value = 20; sik.ratio.value = 4; sik.attack.value = 0.003; sik.release.value = 0.2;
      ana.connect(sik); sik.connect(c.destination);
      var n = Math.floor(c.sampleRate * 0.7), yb = c.createBuffer(2, n, c.sampleRate);
      for (var k = 0; k < 2; k++) {
        var d = yb.getChannelData(k);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
      }
      var yanki = c.createConvolver(), kuru = c.createGain(), islak = c.createGain();
      yanki.buffer = yb; kuru.gain.value = 0.85; islak.gain.value = 0.22;
      sesGiris = c.createGain();
      sesGiris.connect(kuru); kuru.connect(ana);
      sesGiris.connect(yanki); yanki.connect(islak); islak.connect(ana);
    }
    if (sesBaglam.state === "suspended") sesBaglam.resume();
    return true;
  }
  function sesZarf(g, t, at, bitis, tepe) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(tepe, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + bitis);
  }
  function sesZil(f, t, sure, v) {
    var c = sesBaglam, tas = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
    tas.type = "sine"; tas.frequency.value = f; mod.type = "sine"; mod.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.02, t + sure * 0.6);
    mod.connect(mg); mg.connect(tas.frequency);
    var ust = c.createOscillator(), ug = c.createGain();
    ust.type = "sine"; ust.frequency.value = f * 2; ug.gain.value = 0.22; ust.connect(ug); ug.connect(g);
    tas.connect(g); g.connect(sesGiris); sesZarf(g, t, 0.004, sure, v);
    [tas, mod, ust].forEach(function (x) { x.start(t); x.stop(t + sure + 0.05); });
  }
  function sesTel(f, t, sure, v) {
    var c = sesBaglam, a = c.createOscillator(), b = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(), bg = c.createGain();
    a.type = "triangle"; a.frequency.value = f; b.type = "sine"; b.frequency.value = f * 2; bg.gain.value = 0.35;
    b.connect(bg); bg.connect(g);
    fl.type = "lowpass"; fl.frequency.setValueAtTime(f * 7, t); fl.frequency.exponentialRampToValueAtTime(f * 1.8, t + sure);
    a.connect(g); g.connect(fl); fl.connect(sesGiris); sesZarf(g, t, 0.004, sure, v);
    a.start(t); b.start(t); a.stop(t + sure + 0.05); b.stop(t + sure + 0.05);
  }
  function sesMarimba(f, t, sure, v) {
    var c = sesBaglam;
    [[f, sure, v], [f * 4, sure * 0.22, v * 0.3]].forEach(function (p) {
      var os = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
      os.type = "sine"; os.frequency.value = p[0]; fl.type = "lowpass"; fl.frequency.value = 2600;
      os.connect(g); g.connect(fl); fl.connect(sesGiris); sesZarf(g, t, 0.003, p[1], p[2]);
      os.start(t); os.stop(t + p[1] + 0.05);
    });
  }
  function dogruSesi() {
    if (!sesBaslat()) return;
    var t = sesBaglam.currentTime + 0.03;
    sesZil(NOTA.G5, t, 0.5, 0.26); sesZil(NOTA.C6, t + 0.16, 0.7, 0.26); sesTel(NOTA.C5, t + 0.16, 0.55, 0.12);
  }
  function yanlisSesi() {
    if (!sesBaslat()) return;
    var t = sesBaglam.currentTime + 0.03;
    sesMarimba(NOTA.D4, t, 0.38, 0.5); sesMarimba(NOTA.D4, t + 0.17, 0.5, 0.36);
  }
  function sesDugmeYaz() {
    sarmallar.forEach(function (w) {
      var d = w.querySelector(".tahta-ses-dugme");
      d.textContent = sesAcik ? "🔊 Ses açık" : "🔇 Ses kapalı";
      d.setAttribute("aria-pressed", sesAcik ? "true" : "false");
    });
  }
  function sesDegistir() {
    sesAcik = !sesAcik;
    try { window.localStorage.setItem(SES_ANAHTAR, sesAcik ? "1" : "0"); } catch (e) {}
    sesDugmeYaz();
  }

  function kaydet() { try { window.localStorage.setItem(ANAHTAR, String(olcek)); } catch (e) {} }
  function tamMi(w) { return document.fullscreenElement === w || document.webkitFullscreenElement === w || w.classList.contains("tahta-sahte"); }

  function durumuYaz() {
    sarmallar.forEach(function (w) {
      var tam = tamMi(w);
      w.style.setProperty("--tahta-o", String(olcek));
      w.classList.toggle("tahta-tam", tam);
      w.classList.toggle("tahta-ak", tam || olcek > 1);
      var d = w.querySelector(".tahta-tam-dugme");
      d.textContent = tam ? "✕ Tam ekranı kapat" : "🖥️ Tam ekran (akıllı tahta)";
      d.setAttribute("aria-pressed", tam ? "true" : "false");
      w.querySelector(".tahta-yuzde").textContent = "%" + Math.round(olcek * 100);
      w.querySelector(".tahta-k").disabled = olcek <= ADIMLAR[0];
      w.querySelector(".tahta-b").disabled = olcek >= ADIMLAR[ADIMLAR.length - 1];
    });
    document.documentElement.classList.toggle("tahta-sabit", sarmallar.some(function (w) { return w.classList.contains("tahta-sahte"); }));
    // Geniş formüllerin kaydırma durumu yeniden hesaplansın (lise-test.js bu olayı dinler)
    sesDugmeYaz();
    window.dispatchEvent(new Event("resize"));
  }

  function adim(yon) {
    var i = ADIMLAR.indexOf(olcek) + yon;
    if (i < 0 || i >= ADIMLAR.length) return;
    olcek = ADIMLAR[i];
    kaydet();
    durumuYaz();
  }

  function tamEkranDegistir(w) {
    if (tamMi(w)) {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
      w.classList.remove("tahta-sahte");
      durumuYaz();
      return;
    }
    // İlk kez tam ekrana girerken arka sıradan okunsun diye yazı büyür; sonra öğretmen ayarlar.
    if (olcek < 1.5) { olcek = 1.5; kaydet(); }
    var ac = w.requestFullscreen || w.webkitRequestFullscreen;
    function sahte() { w.classList.add("tahta-sahte"); durumuYaz(); }
    if (ac) {
      var s;
      try { s = ac.call(w); } catch (e) { sahte(); return; }
      if (s && s.catch) s.catch(sahte);
    } else sahte(); // tam ekran desteklemeyen tarayıcıda (telefon) sayfayı kaplayan görünüm
    durumuYaz();
  }

  function sarmala(alan) {
    var w = document.createElement("div");
    w.className = "tahta-sarmal";
    var ara = document.createElement("div");
    ara.className = "tahta-ara";
    ara.setAttribute("role", "toolbar");
    ara.setAttribute("aria-label", "Akıllı tahta modu");
    ara.innerHTML =
      '<span class="tahta-sol"><button type="button" class="tahta-dugme tahta-tam-dugme"></button>' +
      '<button type="button" class="tahta-dugme tahta-ses-dugme"></button></span>' +
      '<span class="tahta-yazi"><button type="button" class="tahta-dugme tahta-k" aria-label="Yazıyı küçült">A−</button>' +
      '<span class="tahta-yuzde" aria-live="polite"></span>' +
      '<button type="button" class="tahta-dugme tahta-b" aria-label="Yazıyı büyüt">A+</button></span>';
    alan.parentNode.insertBefore(w, alan);
    w.appendChild(ara);
    w.appendChild(alan);
    ara.querySelector(".tahta-tam-dugme").addEventListener("click", function () { tamEkranDegistir(w); });
    ara.querySelector(".tahta-ses-dugme").addEventListener("click", sesDegistir);
    // Cevap seçilince (quiz.js / lise-test.js doğru ve yanlış sınıfını ekledikten sonra) ses çalar. Toplu geri bildirimli testte sınıf sonradan eklendiği için ses çalmaz.
    w.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".secenek, .lsecenek") : null;
      if (!b || !sesAcik) return;
      if (b.classList.contains("yanlis")) yanlisSesi(); else if (b.classList.contains("dogru")) dogruSesi();
    });
    ara.querySelector(".tahta-k").addEventListener("click", function () { adim(-1); });
    ara.querySelector(".tahta-b").addEventListener("click", function () { adim(1); });
    sarmallar.push(w);
  }

  function kur() {
    var alanlar = [];
    Array.prototype.forEach.call(document.querySelectorAll(".test-ust"), function (u) { if (u.parentElement) alanlar.push(u.parentElement); });
    Array.prototype.forEach.call(document.querySelectorAll(".ltest-ic"), function (a) { alanlar.push(a); });
    if (!alanlar.length) return;
    alanlar.forEach(sarmala);
    document.addEventListener("fullscreenchange", durumuYaz);
    document.addEventListener("webkitfullscreenchange", durumuYaz);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      sarmallar.forEach(function (w) { if (w.classList.contains("tahta-sahte")) { w.classList.remove("tahta-sahte"); durumuYaz(); } });
    });
    durumuYaz();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur); else kur();
})();

// 404 sayfası araması: üst menüdeki aramayla aynı dizini (ortak/js/arama-dizini.json) kullanır
(function () {
  var girdi = document.getElementById("h404-girdi");
  if (!girdi) return;
  var liste = document.querySelector(".h404-sonuc"), dizin = null;
  function sade(m) {
    return m.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
      .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[â]/g, "a").replace(/[î]/g, "i").replace(/[û]/g, "u");
  }
  function ciz() {
    var kelimeler = sade(girdi.value).split(/\s+/).filter(Boolean);
    liste.innerHTML = "";
    if (!kelimeler.length) return;
    if (!dizin) { liste.innerHTML = '<li class="ara-bos">Yükleniyor…</li>'; return; }
    var bulunan = [];
    for (var i = 0; i < dizin.length && bulunan.length < 300; i++) {
      var ad = dizin[i][2], tamam = true, puan = 0;
      for (var k = 0; k < kelimeler.length; k++) {
        var yer = ad.indexOf(kelimeler[k]);
        if (yer < 0) { tamam = false; break; }
        puan += yer === 0 || ad.charAt(yer - 1) === " " ? 0 : 1;
      }
      if (tamam) bulunan.push([puan, dizin[i]]);
    }
    bulunan.sort(function (a, b) { return a[0] - b[0]; });
    if (!bulunan.length) { liste.innerHTML = '<li class="ara-bos">Sonuç bulunamadı.</li>'; return; }
    bulunan.slice(0, 30).forEach(function (b) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = b[1][0]; a.textContent = b[1][1]; li.appendChild(a); liste.appendChild(li);
    });
  }
  var yukleniyor = false;
  function yukle() {     // dizin ilk odaklanmada ya da ilk yazışta yüklenir
    if (yukleniyor) return;
    yukleniyor = true;
    fetch("/ortak/js/arama-dizini.json").then(function (r) { return r.json(); }).then(function (v) {
      dizin = v.map(function (s) { return [s[0], s[1], sade(s[1])]; }); ciz();
    }).catch(function () { liste.innerHTML = '<li class="ara-bos">Arama şu an açılamadı.</li>'; });
  }
  girdi.addEventListener("input", function () { yukle(); ciz(); });
  girdi.addEventListener("focus", yukle);
  girdi.closest("form").addEventListener("submit", function (o) {
    o.preventDefault();
    var a = liste.querySelector("li a");
    if (a) window.location.href = a.href;
  });
})();

// Merkezi arka plan: sayfanın adresinden en özel tanımı seçer. Kaynak: fen-araclar/arkaplan/
(function () {
  var TANIM = {"kpss": {"g": {"masaustu": "/ortak/img/arkaplan/kahraman/kpss.webp?v=a4225d71"}, "karartma": 0, "konum": "46% center"}, "lise": {"g": {"masaustu": "/ortak/img/arkaplan/kahraman/lise.webp?v=2aaf79db"}, "karartma": 0, "konum": "42% center"}, "platform": {"g": {"masaustu": "/ortak/img/arkaplan/platform/masaustu.webp?v=15780db7", "mobil": "/ortak/img/arkaplan/platform/mobil.webp?v=ea42328c"}, "karartma": 0, "konum": "12% top"}, "yks": {"g": {"masaustu": "/ortak/img/arkaplan/kahraman/yks.webp?v=929be395"}, "karartma": 0, "konum": "46% center"}};
  var kok = document.documentElement, govde = document.body;
  // Kendi manzarası olan sayfalar ve elle kapatılanlar dışarıda kalır
  if (govde.classList.contains("y-ortaokul") || govde.getAttribute("data-arkaplan") === "kapali") return;

  // Genelden özele anahtar zinciri. arkaplan_sistemi.py içindeki zincir() ile aynı kural.
  function zincir(yol) {
    var p = yol.replace(/index\.html$/, "").split("/").filter(Boolean);
    if (/^(ortaokul|lise|yks|kpss)$/.test(p[0] || "")) {
      for (var i = 2; i < p.length; i++) {
        if (/^\d+-sinif$/.test(p[i])) { p.splice(1, 0, p.splice(i, 1)[0]); break; }
      }
    }
    return ["platform"].concat(p.map(function (_, n) { return p.slice(0, n + 1).join("/"); }));
  }

  // Renk ve test_sade her seviyeden alta geçer. Görünüm ayarları ise ait oldukları görselle birlikte gelir:
  // kendi görseli olan seviye üsttekilerin ayarını devralmaz; görselsiz alt seviye yalnız yazdığını değiştirir.
  var GORUNUM = ["opaklik", "karartma", "bulaniklik", "konum", "animasyon"];
  var ayar = {}, adaylar = [];
  zincir(window.location.pathname).forEach(function (anahtar, sira, tumu) {
    if (!Object.prototype.hasOwnProperty.call(TANIM, anahtar)) return;
    var t = TANIM[anahtar];
    if (t.yalniz_bu_sayfa && sira !== tumu.length - 1) return;   // alt sayfalara geçmez
    if (t.kapali) { ayar = {}; adaylar = []; }
    if (t.renk) ayar.renk = t.renk;
    if (typeof t.test_sade === "boolean") ayar.test_sade = t.test_sade;
    if (t.g) adaylar.unshift({ g: t.g, a: {} });     // en özel görsel en önde
    if (adaylar.length) GORUNUM.forEach(function (k) { if (k in t) adaylar[0].a[k] = t[k]; });
  });

  if (ayar.renk) {
    govde.style.setProperty("--d", ayar.renk[0]);
    govde.style.setProperty("--da", ayar.renk[1]);
  }
  var testSade = ayar.test_sade !== false;
  var testSayfasi = govde.getAttribute("data-sayfa") === "test" || /\/test(ler)?(\/|$)/.test(window.location.pathname);
  if (!adaylar.length || (testSade && testSayfasi)) return;

  var telefon = window.matchMedia("(max-width: 700px)");
  var katman = null, resim = null, istek = 0;

  function sayi(deger, yoksa) { return typeof deger === "number" ? deger : yoksa; }

  function katmanKur(a) {
    kaldir();
    katman = document.createElement("div");
    katman.className = "ap-katman";
    katman.setAttribute("aria-hidden", "true");
    resim = document.createElement("div");
    resim.className = "ap-resim" + (a.animasyon && a.animasyon !== "yok" ? " ap-" + a.animasyon : "");
    var ortu = document.createElement("div");
    ortu.className = "ap-ortu";
    ortu.style.opacity = sayi(a.karartma, 0.2);
    var bulanik = sayi(a.bulaniklik, 0);
    if (bulanik > 0) {
      resim.style.filter = "blur(" + bulanik + "px)";
      resim.style.top = resim.style.right = resim.style.bottom = resim.style.left = (-2 * bulanik) + "px";
    }
    resim.style.opacity = sayi(a.opaklik, 1);
    resim.style.backgroundPosition = a.konum || "center center";
    katman.appendChild(resim);
    katman.appendChild(ortu);
    govde.insertBefore(katman, govde.firstChild);
  }

  // Görsel önce ayrı yüklenir; yalnız sorunsuz açılırsa sayfaya uygulanır. Bozuksa bir üst seviye denenir.
  function yukle() {
    var sira = ++istek, i = 0;
    (function dene() {
      if (i >= adaylar.length) { kaldir(); return; }
      var aday = adaylar[i++], g = aday.g;
      var adres = (telefon.matches ? g.mobil || g.masaustu : g.masaustu || g.mobil);
      var deneme = new Image();
      deneme.onload = function () {
        if (sira !== istek) return;
        katmanKur(aday.a);
        resim.style.backgroundImage = 'url("' + adres + '")';
        kok.classList.add("ap-var");
      };
      deneme.onerror = function () { if (sira === istek) dene(); };
      deneme.src = adres;
    })();
  }
  function kaldir() {
    if (katman) { govde.removeChild(katman); katman = resim = null; }
    kok.classList.remove("ap-var");
  }

  // Konu sayfasındaki test ekranın ortasına gelince arka plan sadeleşir
  var test = document.querySelector("section.test");
  if (testSade && test && "IntersectionObserver" in window) {
    new IntersectionObserver(function (g) {
      kok.classList.toggle("ap-sade", g[g.length - 1].isIntersecting);
    }, { rootMargin: "-40% 0px -40% 0px" }).observe(test);
  }

  function basla() {
    yukle();
    if (telefon.addEventListener) telefon.addEventListener("change", yukle);
  }
  // Sayfanın kendi içeriği yüklendikten sonra
  if (document.readyState === "complete") basla();
  else window.addEventListener("load", basla);
})();
