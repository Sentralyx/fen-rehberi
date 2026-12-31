// Lise testleri: sayfada birden çok test grubu olabilir. Veri: window.LISE_TESTLER = {kod: [soru, ...]}
(function () {
  var harfler = ["A", "B", "C", "D", "E"];

  // Satıra sığmayan formül kendi içinde kayar; sığanlara kaydırma çubuğu konmaz.
  function genisleriIsaretle(kok) {
    Array.prototype.forEach.call(kok.querySelectorAll(".lf"), function (f) {
      var kutu = f.parentElement;
      while (kutu && getComputedStyle(kutu).display === "inline") kutu = kutu.parentElement;
      f.classList.remove("genis");
      if (!kutu || !f.offsetWidth) return;
      var k = kutu.getBoundingClientRect(), r = f.getBoundingClientRect();
      // 2 px pay: kutusu içeriği kadar olan yerlerde yuvarlama farkı taşma sayılmasın
      if (r.width > k.width + 2 || r.right > k.right + 2) f.classList.add("genis");
    });
  }
  function hepsiniIsaretle() { genisleriIsaretle(document); }
  if (document.fonts) document.fonts.ready.then(hepsiniIsaretle);
  window.addEventListener("resize", hepsiniIsaretle);
  document.addEventListener("toggle", function (e) { if (e.target.open) genisleriIsaretle(e.target); }, true);

  function el(etiket, sinif, html) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function kur(kutu, sorular) {
    var cevaplanan = 0, dogru = 0;
    kutu.innerHTML = "";
    var sayac = el("p", "ltest-sayac");
    sayac.setAttribute("aria-live", "polite");
    kutu.appendChild(sayac);
    function yaz() {
      sayac.textContent = cevaplanan + " / " + sorular.length + " soru cevaplandı" +
        (cevaplanan === sorular.length ? " · Sonuç: " + dogru + " / " + sorular.length + " doğru" : "");
    }
    yaz();

    sorular.forEach(function (s, i) {
      var soru = el("div", "lsoru");
      soru.appendChild(el("div", "lsoru-metin", '<b class="lsoru-no">' + (i + 1) + ".</b> " + s.soru));
      var aciklama = el("div", "laciklama", s.aciklama);
      aciklama.hidden = true;
      aciklama.setAttribute("aria-live", "polite");
      var dugmeler = [];
      s.secenekler.forEach(function (secenek, j) {
        var b = el("button", "lsecenek", '<span class="lharf">' + harfler[j] + "</span><span>" + secenek + "</span>");
        b.type = "button";
        b.addEventListener("click", function () {
          dugmeler.forEach(function (x) { x.disabled = true; });
          dugmeler[s.dogru].classList.add("dogru");
          var bildi = j === s.dogru;
          if (bildi) dogru++; else b.classList.add("yanlis");
          aciklama.insertAdjacentHTML("afterbegin",
            "<strong>" + (bildi ? "Doğru. " : "Yanlış. Doğru cevap " + harfler[s.dogru] + ". ") + "</strong>");
          aciklama.hidden = false;
          genisleriIsaretle(soru);
          cevaplanan++;
          yaz();
        });
        dugmeler.push(b);
        soru.appendChild(b);
      });
      soru.appendChild(aciklama);
      kutu.appendChild(soru);
    });

    var tekrar = el("button", "ltekrar", "Bu testi yeniden çöz");
    tekrar.type = "button";
    tekrar.addEventListener("click", function () {
      kur(kutu, sorular);
      kutu.parentElement.scrollIntoView({ block: "start" });
    });
    kutu.appendChild(tekrar);
  }

  // Bir test ilk açıldığında çizilir; sayfa böylece hızlı açılır.
  Array.prototype.forEach.call(document.querySelectorAll("details.ltest"), function (d) {
    var kutu = d.querySelector(".ltest-ic");
    function ac() {
      if (d.open && !kutu.firstChild) {
        kur(kutu, window.LISE_TESTLER[d.getAttribute("data-test")]);
        genisleriIsaretle(kutu);
      }
    }
    d.addEventListener("toggle", ac);
    ac();
  });
})();
