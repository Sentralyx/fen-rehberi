// Test motoru: sayfadaki TEST_SORULARI dizisini #test alanına çizer.
(function () {
  function testiKur(alan, testSorulari, ayarlar) {
  if (!alan || !testSorulari) return;
  ayarlar = ayarlar || {};

  var harfler = ["A", "B", "C", "D", "E"];
  var toplam = testSorulari.length;
  var cevaplanan, dogruSayisi;
  // Yalnız 8. sınıf Teknoloji testlerinde sorular arası cevap ipucunu önle.
  var topluGeriBildirim = /^\/ortaokul\/teknoloji-ve-tasarim\/8-sinif\//.test(window.location.pathname);
  var bekleyenGeriBildirim;
  // Matematik sayfaları kesir ve şekil içeren, üretici tarafından hazırlanmış HTML verir (TEST_HTML)
  var htmlModu = typeof ayarlar.html === "boolean" ? ayarlar.html : (typeof TEST_HTML !== "undefined" && TEST_HTML);
  function metinYaz(el, deger) { if (htmlModu) el.innerHTML = deger; else el.textContent = deger; }

  // Üst kısım: ilerleme çubuğu ve sayaç
  var ust = document.createElement("div");
  ust.className = "test-ust";
  var cubuk = document.createElement("div");
  cubuk.className = "test-ilerleme";
  var dolgu = document.createElement("div");
  cubuk.appendChild(dolgu);
  var sayac = document.createElement("span");
  sayac.className = "test-sayac";
  ust.appendChild(cubuk);
  ust.appendChild(sayac);
  if (topluGeriBildirim) {
    var bilgi = document.createElement("p");
    bilgi.textContent = "Doğru cevaplar ve açıklamalar tüm soruları yanıtladığında gösterilir.";
    alan.appendChild(bilgi);
  }

  var sorular = document.createElement("div");

  // Sonuç kartı
  var sonuc = document.createElement("div");
  sonuc.className = "sonuc";
  var sonucBaslik = document.createElement("div");
  sonucBaslik.textContent = ayarlar.baslik ? ayarlar.baslik + " — Sonucun" : "Test Sonucun";
  var puan = document.createElement("div");
  puan.className = "sonuc-puan";
  var mesaj = document.createElement("p");
  mesaj.className = "sonuc-mesaj";
  var tekrar = document.createElement("button");
  tekrar.type = "button";
  tekrar.className = "btn btn-sari";
  tekrar.textContent = "Testi Tekrar Çöz ↻";
  sonuc.appendChild(sonucBaslik);
  sonuc.appendChild(puan);
  sonuc.appendChild(mesaj);
  sonuc.appendChild(tekrar);

  alan.appendChild(ust);
  alan.appendChild(sorular);
  alan.appendChild(sonuc);

  function guncelle() {
    dolgu.style.width = (cevaplanan / toplam * 100) + "%";
    sayac.textContent = cevaplanan + " / " + toplam + " soru";
  }

  function bitir() {
    bekleyenGeriBildirim.forEach(function (goster) { goster(); });
    puan.textContent = dogruSayisi + " / " + toplam;
    var oran = dogruSayisi / toplam;
    if (oran === 1) mesaj.textContent = "Mükemmel! Hepsini doğru yaptın 🏆";
    else if (oran >= 0.6) mesaj.textContent = "Çok iyi! Küçük bir tekrarla tam puan senin 👏";
    else mesaj.textContent = "Konuyu bir kez daha oku, sonra tekrar dene 💪";
    sonuc.style.display = "block";
    sonuc.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function ciz() {
    cevaplanan = 0;
    dogruSayisi = 0;
    bekleyenGeriBildirim = [];
    sorular.innerHTML = "";
    sonuc.style.display = "none";
    guncelle();

    testSorulari.forEach(function (s, i) {
      var kutu = document.createElement("div");
      kutu.className = "soru";

      var metin = document.createElement("p");
      metinYaz(metin, (i + 1) + ". " + s.soru);
      kutu.appendChild(metin);

      if (s.gorsel) {
        var resim = document.createElement("img");
        resim.className = "soru-gorsel";
        resim.src = s.gorsel.src;
        resim.alt = s.gorsel.alt;
        resim.width = s.gorsel.en;
        resim.height = s.gorsel.boy;
        resim.loading = "lazy";
        resim.decoding = "async";
        kutu.appendChild(resim);
      }

      var aciklama = document.createElement("div");
      aciklama.className = "aciklama";
      metinYaz(aciklama, "💡 " + s.aciklama);

      var butonlar = [];
      s.secenekler.forEach(function (secenek, j) {
        var b = document.createElement("button");
        b.className = "secenek";
        b.type = "button";
        var harf = document.createElement("span");
        harf.className = "harf";
        harf.textContent = harfler[j];
        var yazi = document.createElement("span");
        metinYaz(yazi, secenek);
        b.appendChild(harf);
        b.appendChild(yazi);
        b.addEventListener("click", function () {
          butonlar.forEach(function (x) { x.disabled = true; });
          if (j === s.dogru) {
            dogruSayisi++;
          }
          function geriBildirimGoster() {
            b.style.outline = "";
            b.style.outlineOffset = "";
            butonlar[s.dogru].classList.add("dogru");
            if (j !== s.dogru) b.classList.add("yanlis");
            aciklama.style.display = "block";
          }
          if (topluGeriBildirim) {
            b.setAttribute("aria-pressed", "true");
            b.style.outline = "2px solid currentColor";
            b.style.outlineOffset = "-3px";
            bekleyenGeriBildirim.push(geriBildirimGoster);
          } else {
            geriBildirimGoster();
          }
          cevaplanan++;
          guncelle();
          if (cevaplanan === toplam) bitir();
        });
        butonlar.push(b);
        kutu.appendChild(b);
      });

      kutu.appendChild(aciklama);
      sorular.appendChild(kutu);
    });
  }

  tekrar.addEventListener("click", function () {
    ciz();
    alan.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  ciz();
  }

  // Konu içine serpiştirilen tek soruluk çoktan seçmeli kutular: <div class="ara-soru" data-soru='{JSON}'></div>
  // Sayfa testine ve puanına katılmaz; cevap verilince doğru şık ve açıklama hemen gösterilir.
  Array.prototype.forEach.call(document.querySelectorAll(".ara-soru[data-soru]"), function (alan) {
    var s;
    try { s = JSON.parse(alan.getAttribute("data-soru")); } catch (e) { return; }
    var harfler = ["A", "B", "C", "D", "E"];
    alan.removeAttribute("data-soru");
    var etiket = document.createElement("div");
    etiket.className = "ara-soru-etiket";
    etiket.textContent = "🎯 Hemen dene";
    var kutu = document.createElement("div");
    kutu.className = "soru";
    var metin = document.createElement("p");
    metin.textContent = s.soru;
    kutu.appendChild(metin);
    var aciklama = document.createElement("div");
    aciklama.className = "aciklama";
    aciklama.textContent = "💡 " + s.aciklama;
    var sonuc = document.createElement("p");
    sonuc.className = "ara-sonuc";
    sonuc.setAttribute("role", "status");
    sonuc.setAttribute("aria-live", "polite");
    sonuc.style.fontWeight = "700";
    sonuc.style.margin = "8px 0 0";
    var butonlar = [];
    s.secenekler.forEach(function (secenek, j) {
      var b = document.createElement("button");
      b.className = "secenek";
      b.type = "button";
      var harf = document.createElement("span");
      harf.className = "harf";
      harf.textContent = harfler[j];
      var yazi = document.createElement("span");
      yazi.textContent = secenek;
      b.appendChild(harf);
      b.appendChild(yazi);
      b.addEventListener("click", function () {
        butonlar.forEach(function (x) { x.disabled = true; });
        butonlar[s.dogru].classList.add("dogru");
        if (j !== s.dogru) b.classList.add("yanlis");
        sonuc.textContent = j === s.dogru ? "Doğru" : "Yanlış. Doğru cevap: " + harfler[s.dogru];
        aciklama.style.display = "block";
      });
      butonlar.push(b);
      kutu.appendChild(b);
    });
    kutu.appendChild(sonuc);
    kutu.appendChild(aciklama);
    alan.appendChild(etiket);
    alan.appendChild(kutu);
  });

  // Seviye tanımları yalnız ilgili 8. sınıf ders sayfalarında etkinleşir.
  if (/^\/ortaokul\/(?:fen|matematik|turkce|inkilap-tarihi|ingilizce|teknoloji-ve-tasarim)\/8-sinif\//.test(window.location.pathname) &&
      typeof TEST_GRUPLARI !== "undefined" && Array.isArray(TEST_GRUPLARI)) {
    TEST_GRUPLARI.forEach(function (grup) {
      var sorular = grup.sorular || (typeof TEST_SORULARI !== "undefined" ? TEST_SORULARI : null);
      testiKur(document.getElementById(grup.alan), sorular, grup);
    });
  } else if (typeof TEST_SORULARI !== "undefined") {
    testiKur(document.getElementById("test"), TEST_SORULARI);
  }
})();
