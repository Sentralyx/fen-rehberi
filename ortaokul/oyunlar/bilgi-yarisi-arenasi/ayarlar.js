/* Bilgi Adası – ayar dosyası.
   YENİ DERS EKLEMEK İÇİN: 1) aşağıdaki listeye bir satır ekle,
   2) sorular/<sınıf>-sinif/<kod>.js dosyasını aynı biçimde yaz (örnek: sorular/5-sinif/turkce.js).
   Başka hiçbir yere dokunmak gerekmez; tahta, renkler ve soru havuzları otomatik kurulur.
   YENİ SINIF EKLEMEK İÇİN: SINIFLAR içine bir kayıt ekle ve sorular/<n>-sinif/ klasörünü doldur.
   Ders listesi = sitede o sınıfta yayında olan ortaokul dersleri.
   Din Kültürü dersi siteden tamamen kaldırıldığı için (2027) listede YOKTUR; geri eklenmez.
   OYUN TEK DERSLİDİR: her dersin kendi sayfasından index.html?sinif=5&ders=fen gibi açılır ve
   yalnız o dersin sorularını sorar. Ders adresle verilmezse kurulum ekranında ders seçilir. */
window.BILGI_ADASI = {
  siniflar: {
    5: {
      yol: 'sorular/5-sinif/',
      dersler: [
        { kod: 'turkce',     ad: 'Türkçe',                       ikon: '📖', renk: '#e76f51' },
        { kod: 'matematik',  ad: 'Matematik',                    ikon: '➗', renk: '#3b82f6' },
        { kod: 'fen',        ad: 'Fen Bilimleri',                ikon: '🔬', renk: '#16a34a' },
        { kod: 'sosyal',     ad: 'Sosyal Bilgiler',              ikon: '🌍', renk: '#d97706' },
        { kod: 'ingilizce',  ad: 'İngilizce',                    ikon: '🔤', renk: '#8b5cf6' },
        { kod: 'bilisim',    ad: 'Bilişim Teknolojileri',        ikon: '💻', renk: '#64748b' }
      ]
    }
  },
  varsayilanSinif: 5
};
