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
    ingilizce: "İngilizce", "din-kulturu": "Din Kültürü", "inkilap-tarihi": "İnkılap Tarihi" };
  try {
    if (baslik && document.getElementById("test")) {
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
