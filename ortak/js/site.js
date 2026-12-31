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
