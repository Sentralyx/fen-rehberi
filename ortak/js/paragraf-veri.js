// Paragraf Yapbozu metinleri (elle yazılır). c: doğru sırayla cümleler, b: akışı bozan cümle.
// Sıra tek olsun diye her cümle, yalnız kendinden önceki cümlede geçen bir ayrıntıya ya da zaman sırasına bağlanır.
(function (w) {
  'use strict';

  // 1: beş cümle
  var BES = [
    { c: [
      'Ece, geçen bahar balkonlarındaki boş saksıya bir avuç fasulye tohumu ekti.',
      'Toprağın altında kalan bu tohumlar, bir hafta sonra ince yeşil filizler verdi.',
      'Filizler uzadıkça kendi ağırlığını taşıyamayıp yana yatmaya başladı.',
      'Bunun üzerine Ece, her birinin yanına birer çubuk dikti.',
      'Çubuklara sarılarak yükselen bitkiler, yaz ortasında ilk fasulyelerini verdi.'] },
    { c: [
      'Dedemin sandığından yıllar önce çalışmayı bırakmış bir cep saati çıktı.',
      'Onu çarşıdaki yaşlı saat ustasına götürdüm.',
      'Usta, büyüteciyle saatin içine uzun uzun baktıktan sonra küçük bir dişlinin kırıldığını söyledi.',
      'Aradığı parçayı bulması tam üç hafta sürdü.',
      'Yeni dişli takılır takılmaz duyduğum tik taklar, bana dedemin sesini hatırlattı.'] },
    { c: [
      'Okulumuzun kütüphanesi geçen yıla kadar neredeyse hiç kullanılmıyordu.',
      'Bu duruma üzülen sekizinci sınıflar, bir çözüm bulmak için toplandı.',
      'Toplantıda, her sınıfın haftada bir ders saatini orada geçirmesi kararlaştırıldı.',
      'Karar uygulanmaya başlayınca raflardaki kitaplar elden ele dolaşır oldu.',
      'O kadar ki yıl sonunda bazı kitapların yıpranan ciltlerini yenilemek gerekti.'] },
    { c: [
      'Sabah uyandığımda pencerenin dışı bembeyazdı.',
      'Geceden beri yağan kar, yolları tamamen kapatmıştı.',
      'Bu yüzden okul servisinin gelemeyeceği haberi çok geçmeden ulaştı.',
      'Haberi duyan kardeşim, atkısını kaptığı gibi bahçeye fırladı.',
      'Orada yaptığı kardan adamın burnu için de mutfaktan bir havuç istedi.'] },
    { c: [
      'Arılar güne, kovandan ayrılan birkaç kâşifin çevreyi dolaşmasıyla başlar.',
      'Bunlardan biri zengin bir çiçek tarlası bulduğunda hemen geri döner.',
      'Döndüğünde, peteğin üzerinde yaptığı bir dansla yerin yönünü ve uzaklığını anlatır.',
      'Dansı izleyen diğer arılar tarif edilen yere uçar.',
      'Oradan taşıdıkları nektar ise kovanda zamanla bala dönüşür.'] },
    { c: [
      'Mahallemizdeki yaşlı çınarın kesileceği söylentisi bir sabah herkesi telaşlandırdı.',
      'Söylentinin aslını öğrenmek isteyen komşular muhtara gitti.',
      'Muhtar, ağacın gövdesinde bir çürüme fark edildiğini ve uzman beklendiğini anlattı.',
      'Gelen uzman, inceleme sonunda çınarın kesilmeden tedavi edilebileceğini açıkladı.',
      'Bu müjdeyi alan mahalleli, akşam ağacın altında toplanıp çay içti.'] },
    { c: [
      'Yaz tatilinin ilk günü kardeşimle bir uçurtma yapmaya giriştik.',
      'Önce iki ince çıtayı artı biçiminde birbirine bağladık.',
      'Bağladığımız iskeletin üzerine renkli bir kâğıt gerip yapıştırdık.',
      'Yapıştırıcı kuruyunca altına uzun bir kuyruk, ortasına da ip ekledik.',
      'İpi sıkıca tutup tepeye doğru koşunca uçurtmamız süzülerek yükseldi.'] },
    { c: [
      'Teyzem, yıllar sonra ilk kez yoğurt mayalamayı denedi.',
      'Bunun için bir tencere sütü önce güzelce kaynattı.',
      'Kaynayan sütü parmağını yakmayacak kadar ılıyıncaya dek bekletti.',
      'Ilınan süte bir kaşık yoğurt karıştırıp tencereyi battaniyeye sardı.',
      'Sabah battaniyeyi açtığında kaşığın dik durduğu kıvamlı bir yoğurtla karşılaştı.'] },
    { c: [
      'Ormanda yürüyüş yaparken yaralı bir baykuşla karşılaştık.',
      'Ona dokunmadan hemen koruma görevlilerini aradık.',
      'Gelen ekip, kuşu bir kutuya alıp tedavi merkezine götürdü.',
      'Merkezde kanadındaki kırık sarıldı ve baykuş haftalarca dinlendi.',
      'İyileştiği anlaşılınca onu bulduğumuz yerde yeniden gökyüzüne bıraktılar.'] }
  ];

  // 2: altı cümle
  var ALTI = [
    { c: [
      'Kâğıdın hikâyesi çoğu zaman bir ormanda, ağaçların kesilmesiyle başlar.',
      'Kesilen gövdeler fabrikaya taşınır ve kabuklarından ayrılır.',
      'Soyulan odun, makinelerde küçük yongalara dönüştürülür.',
      'Bu yongalar su ve çeşitli maddelerle kaynatılınca lifli bir hamur elde edilir.',
      'İnce bir tabaka hâlinde yayılan hamur, silindirlerin arasından geçirilerek suyundan arındırılır.',
      'Kuruyan tabaka büyük rulolara sarılır ve artık defter, kitap olmaya hazırdır.'] },
    { c: [
      'Selim, okul tiyatrosunda rol almayı çok istiyor ama kalabalık önünde konuşmaktan korkuyordu.',
      'Korkusunu yenmek için önce aynanın karşısında tek başına çalıştı.',
      'Aynadaki seyirciye alışınca repliklerini ailesine okumaya başladı.',
      'Evdekilerin alkışından cesaret alarak seçmelere katıldı.',
      'Seçmelerde sesi titrese de küçük bir rol kazandı.',
      'Aylar sonra sahnede o rolü oynarken titreyen sesinden eser kalmamıştı.'] },
    { c: [
      'Deniz kaplumbağaları yumurtlamak için gece vakti kumsala çıkar.',
      'Burada arka ayaklarıyla derin bir çukur kazıp yumurtalarını içine bırakır.',
      'Ardından çukuru kumla örter ve geldiği yoldan denize döner.',
      'Kumun altında kalan yumurtalar, haftalar boyunca güneşin ısısıyla olgunlaşır.',
      'Süre dolunca kabuklarını kıran yavrular, hep birlikte yüzeye doğru tırmanır.',
      'Yüzeye ulaşır ulaşmaz da ışığın yansıdığı suya doğru koşmaya başlar.'] },
    { c: [
      'Ressam olmayı düşleyen Nehir’in ilk fırçası, annesinin eski makyaj fırçasıydı.',
      'Onunla yaptığı resimler evin duvarlarını kaplayınca babası ona gerçek bir boya takımı aldı.',
      'Nehir bu takımdaki renkleri birkaç ayda tüketti.',
      'Yenisini alacak parası olmadığı için pazardaki sebzelerden boya yapmayı denedi.',
      'Pancar ve ıspanaktan elde ettiği tonlar, resimlerine kimsede olmayan bir hava kattı.',
      'Yıllar sonra ilk sergisini gezenler de en çok bu doğal renkleri sordu.'] },
    { c: [
      'Bir mektubun yolculuğu, göndericinin zarfı kapatıp üzerine adresi yazmasıyla başlar.',
      'Pulu da yapıştırılan zarf, postaneye teslim edilir.',
      'Orada toplanan mektuplar, gidecekleri şehirlere göre ayrılır.',
      'Aynı şehre gidecek olanlar torbalara doldurulup yola çıkarılır.',
      'Varış yerine ulaşan torbalar açılır ve içindekiler mahalle mahalle dağıtıcılara verilir.',
      'Dağıtıcı da çantasındaki zarfı sonunda alıcının kapısına bırakır.'] },
    { c: [
      'Müzik öğretmenimiz, yıl sonu konseri için bir koro kuracağını duyurdu.',
      'Duyuruyu okuyan otuz kadar öğrenci hemen seçmelere katıldı.',
      'Seçilenler ses aralıklarına göre üç gruba ayrıldı.',
      'Her grup, kendi bölümünü ayrı ayrı çalıştı.',
      'Bölümler oturunca üç grup ilk kez birlikte söyledi.',
      'Konser gecesi salonu dolduran alkış, bu uyumun ödülüydü.'] },
    { c: [
      'Ayakkabımın tabanı açılınca onu köşedeki tamirciye götürdüm.',
      'Tamirci ayakkabıyı eline alıp açılan yeri dikkatle inceledi.',
      'İnceledikten sonra eski yapıştırıcının kalıntılarını kazıdı.',
      'Temizlenen yüzeye yeni yapıştırıcı sürüp bir süre bekledi.',
      'Ardından tabanı bastırarak yapıştırdı ve mengeneye sıkıştırdı.',
      'Ertesi gün aldığımda ayakkabım ilk günkü gibi sağlamdı.'] },
    { c: [
      'Kardeşim Umut, uzun zamandır bir akvaryum istiyordu.',
      'Annem sonunda razı olunca birlikte boş bir cam fanus aldık.',
      'Fanusun dibine yıkanmış çakılları serdik.',
      'Çakılların üzerine dinlendirilmiş suyu yavaşça boşalttık.',
      'Su durulup ısısı uygun hâle gelince iki küçük balığı içine bıraktık.',
      'Umut o akşam yeni arkadaşlarını izlerken yemeğini bile unuttu.'] }
  ];

  // 3: beş cümle + akışı bozan
  var BES_B = [
    { c: [
      'Babaannem her sonbaharda mutfağı küçük bir fabrikaya çevirir.',
      'İlk iş olarak pazardan kasa kasa domates alır.',
      'Aldıklarını güzelce yıkayıp büyük bir kazanda saatlerce kaynatır.',
      'Koyulaşan karışımı sıcakken kavanozlara doldurur.',
      'Ağzı sıkıca kapatılan bu kavanozlar, kış boyunca yemeklerimize yaz tadı katar.'],
      b: 'Domates, dünyanın birçok ülkesinde yetiştirilen bir bitkidir.' },
    { c: [
      'Mert, bisikletinin arka tekerleğinin indiğini okuldan çıkarken fark etti.',
      'Onu eve kadar yanında yürüterek götürmek zorunda kaldı.',
      'Evde iç lastiği çıkarıp su dolu bir leğene batırdı.',
      'Sudan kabarcık yükselen noktayı kalemle işaretledi.',
      'İşaretin üzerine yama yapıştırınca lastik bir daha hava kaçırmadı.'],
      b: 'Bisiklet sürmek, düzenli yapıldığında bacak kaslarını güçlendirir.' },
    { c: [
      'Köyün tek fırınında gün, herkes uykudayken başlar.',
      'Hasan Usta önce un, su, tuz ve mayayı büyük teknede yoğurur.',
      'Yoğurduğu hamurun üstünü örtüp kabarmasını bekler.',
      'İki katına çıkan hamuru eşit parçalara ayırarak onlara şekil verir.',
      'Fırından çıkan somunların kokusu sokağa yayıldığında köy de uyanmaya başlar.'],
      b: 'Ekmek, pek çok toplumda bereketin simgesi sayılır.' },
    { c: [
      'Belgesel ekibi, kar leoparını görüntülemek için dağa tırmandı.',
      'Ekiptekiler, hayvanın geçtiğini düşündükleri patikaya gizli kameralar yerleştirdi.',
      'Kameraları yerinde bırakıp kamp alanına döndüler ve beklemeye başladılar.',
      'İki hafta sonra kayıtları incelediklerinde yalnızca birkaç dağ keçisi gördüler.',
      'Tam umutlarını kesmişken son kayıtta uzun kuyruklu bir gölge belirdi.'],
      b: 'Dağcılık, iyi bir kondisyon ve sağlam ayakkabı gerektiren bir spordur.' },
    { c: [
      'Sınıf gazetesi çıkarmaya karar verdiğimizde hiçbirimizin deneyimi yoktu.',
      'Bu eksiği kapatmak için önce yerel bir gazetenin yazı işlerini ziyaret ettik.',
      'Ziyarette öğrendiğimiz gibi herkese ayrı bir görev verdik.',
      'Görevini alan arkadaşlar bir hafta içinde haberlerini ve röportajlarını teslim etti.',
      'Gelen yazıları sayfalara yerleştirince ilk sayımız ortaya çıktı.'],
      b: 'Televizyon, haberleri görüntülü olarak ulaştıran bir iletişim aracıdır.' },
    { c: [
      'Halk kütüphanesine ilk gidişimde nereden başlayacağımı bilemedim.',
      'Şaşkınlığımı fark eden görevli, önce beni üye yaptı.',
      'Üyelik kartımı uzatırken katalogdan nasıl arama yapılacağını gösterdi.',
      'Gösterdiği yolla aradığım romanın raf numarasını buldum.',
      'Numarayı izleyerek ulaştığım kitabı ödünç alıp eve döndüm.'],
      b: 'Kitaplar, eski çağlarda elle çoğaltıldığı için çok değerliydi.' },
    { c: [
      'Okul bahçesine kuş evi asmak, teknoloji dersinde aklımıza geldi.',
      'Fikrimizi beğenen öğretmenimiz, atölyeden artan tahtaları bize verdi.',
      'Tahtaları ölçüp keserek altı küçük yuva hazırladık.',
      'Hazır olan yuvaları rüzgâr almayan dallara bağladık.',
      'Üç hafta sonra birinin deliğinden minik bir serçe başını uzattı.'],
      b: 'Kuşların kemiklerinin içi boşluklu olduğu için vücutları hafiftir.' },
    { c: [
      'Dayım, köydeki boş tarlaya lavanta dikmeye karar verdi.',
      'Kararını uygulamadan önce toprağından örnek alıp inceletti.',
      'Sonuçlar olumlu çıkınca yüzlerce fideyi sıra sıra dikti.',
      'İki yıl boyunca fidelerin çevresindeki yabani otları temizledi.',
      'Emeğinin sonunda tarla mor bir denize dönüştü.'],
      b: 'Mor renk, ressamların kırmızı ile maviyi karıştırarak elde ettiği bir renktir.' }
  ];

  // 4: altı cümle + akışı bozan
  var ALTI_B = [
    { c: [
      'Zeynep, sokakta yağmurdan sırılsıklam olmuş minik bir köpek yavrusu buldu.',
      'Yavruyu montuna sarıp hemen eve götürdü.',
      'Evde onu havluyla kuruladıktan sonra veterinerin telefonda önerdiği mamayı önüne koydu.',
      'Karnı doyan misafir, kaloriferin yanında derin bir uykuya daldı.',
      'Uyandığında ise evin her köşesini koklayarak dolaşmaya başladı.',
      'Bu meraklı hâli gören annesi bile, onun artık ailede kalacağını kabul etti.'],
      b: 'Köpeklerin koku alma duyusu insanlarınkinden çok daha gelişmiştir.' },
    { c: [
      'Zeytin hasadı, sabahın erken saatinde ağaçların altına örtü serilmesiyle başlar.',
      'Serilen örtülerin üzerine dallardaki taneler sırıklarla ya da elle indirilir.',
      'İndirilen taneler yaprak ve çöplerinden ayıklanarak çuvallara konur.',
      'Çuvallar bekletilmeden yağhaneye götürülür.',
      'Orada yıkanan zeytinler ezilip hamur hâline getirilir.',
      'Bu hamurdan ayrılan altın sarısı sıvı, sofralarımıza gelecek yağdır.'],
      b: 'Zeytin dalı, yüzyıllardır barışın simgesi olarak kullanılır.' },
    { c: [
      'Gökyüzüne meraklı Arda, ilk teleskobunu kendisi yapmaya karar verdi.',
      'Bunun için önce kütüphaneden mercekleri anlatan bir kitap aldı.',
      'Kitaptaki çizime bakarak iki mercek ve karton bir boru temin etti.',
      'Mercekleri borunun iki ucuna yerleştirdi.',
      'Hazırladığı aleti ilk açık gecede Ay’a çevirdi.',
      'Gördüğü kraterler onu o kadar heyecanlandırdı ki sabaha kadar uyuyamadı.'],
      b: 'Güneş’e korumasız bakmak göze kalıcı zarar verebilir.' },
    { c: [
      'Ahşap oyuncak yapan Rıza amcanın işi, uygun kütüğü seçmekle başlar.',
      'Seçtiği kütüğü atölyesinde ince tahtalara ayırır.',
      'Tahtaların üzerine oyuncağın parçalarını kalemle çizer.',
      'Çizgileri izleyerek parçaları tek tek keser.',
      'Kesilen parçaların pürüzlü kenarlarını zımparayla düzeltir.',
      'Pürüzsüzleşen parçaları birleştirip boyadığında küçük bir tren ortaya çıkar.'],
      b: 'Günümüzde oyuncak mağazalarında plastik ürünler de satılmaktadır.' },
    { c: [
      'Takımımız turnuvanın ilk maçını farklı kaybedince soyunma odasında kimse konuşmadı.',
      'Sessizliği bozan kaptan, hatalarımızı tek tek kâğıda yazmamızı istedi.',
      'Yazdıklarımıza bakınca en büyük sorunun paslaşmamak olduğunu gördük.',
      'O hafta antrenmanlarda yalnızca pas çalıştık.',
      'Bu çalışmanın karşılığını ikinci maçta üç golle aldık.',
      'Üstelik bu gollerin her biri uzun bir paslaşmanın ardından gelmişti.'],
      b: 'Futbol, dünyada en çok izlenen spor dallarından biridir.' },
    { c: [
      'Mahalledeki parkın çöplerle dolması Irmak’ı uzun süredir rahatsız ediyordu.',
      'Bir gün bu rahatsızlığını arkadaşlarına açtı.',
      'Arkadaşları da aynı fikirde olunca cumartesi günü için temizlik planladılar.',
      'Planladıkları gün eldiven ve torbalarla parkta buluştular.',
      'Akşama kadar doldurdukları torbaları belediye ekibine teslim ettiler.',
      'Ekip, gördüğü bu çabaya karşılık parka üç yeni çöp kutusu yerleştirdi.'],
      b: 'Parklar, şehirlerde yaşayanların nefes aldığı yeşil alanlardır.' },
    { c: [
      'Matematik sınavından düşük not alan Kaan, önce defterini bir kenara fırlattı.',
      'Öfkesi geçince sınav kâğıdını masaya koyup yanlışlarını inceledi.',
      'İnceleme sonunda hataların çoğunun kesirlerden kaynaklandığını gördü.',
      'Bunun üzerine iki hafta boyunca her akşam kesir sorusu çözdü.',
      'Çözemediklerini de ertesi gün öğretmenine sordu.',
      'Bir sonraki sınavda aldığı sonuç, bu düzenli çalışmanın meyvesiydi.'],
      b: 'Sınavlar bazı okullarda aynı gün ve saatte yapılır.' },
    { c: [
      'Annemle geçen pazar bir limonata tezgâhı kurduk.',
      'İlk iş olarak bir sepet limonun kabuklarını rendeledik.',
      'Rendelenen kabukları şekerle ovup bir süre dinlendirdik.',
      'Dinlenen karışıma limon suyu ve soğuk su ekledik.',
      'Süzüp sürahiye aldığımız içeceği kapı önünde komşulara ikram ettik.',
      'Bardaklar boşaldıkça duyduğumuz övgüler bütün yorgunluğumuzu unutturdu.'],
      b: 'Limon ağacı ılıman iklimlerde yetişir.' }
  ];

  // 5 ve 6: iki paragraf karışık (dörder cümle); b: 6. basamakta araya giren cümle
  var IKILI = [
    { p: [
      ['Fırıncı Nuri Usta, sabah daha gün ağarmadan dükkânın ışığını yakar.',
       'İlk işi, akşamdan hazırladığı hamurun kabarıp kabarmadığına bakmaktır.',
       'Kabaran hamuru parçalara ayırıp tezgâhta biçimlendirir.',
       'Biçim verdiklerini de uzun saplı küreğiyle tek tek fırına sürer.'],
      ['Balıkçı Kemal Reis de gün doğmadan limana iner.',
       'Orada önce teknesinin motorunu ve ağlarını gözden geçirir.',
       'Eksik olmadığına emin olunca halatı çözüp açılır.',
       'Açıkta, martıların toplandığı bir noktada ağlarını suya bırakır.']],
      b: 'Erken kalkmak, gün içinde daha dinç hissetmeye yardımcı olabilir.' },
    { p: [
      ['Leylekler, havalar soğumaya başlayınca sürüler hâlinde toplanır.',
       'Toplanan sürü, güneydeki sıcak ülkelere doğru yola çıkar.',
       'Bu yolculukta kuşlar, yükselen sıcak havadan yararlanarak az kanat çırpar.',
       'Güneyde kışı geçirdikten sonra ilkbaharda eski yuvalarına dönerler.'],
      ['Somonlar hayata bir ırmağın serin sularında, çakılların arasında başlar.',
       'Yumurtadan çıkan yavrular bir süre büyüdükten sonra akıntıyla denize ulaşır.',
       'Denizde birkaç yıl beslenip irileşir.',
       'Zamanı gelince akıntıya karşı yüzerek doğdukları ırmağa geri döner.']],
      b: 'Bazı insanlar kuş gözlemini hobi olarak yapar.' },
    { p: [
      ['Elif’in ninesi, halı dokumaya yünü kirmende eğirerek başlar.',
       'Eğirdiği iplikleri kök boyalarla renklendirir.',
       'Boyanan iplikler kuruyunca tezgâhın başına oturur.',
       'Aylar süren düğümlerin sonunda ortaya kırmızı zeminli bir halı çıkar.'],
      ['Komşuları Veli dede ise çömlek yapmak için önce dere kenarından kil getirir.',
       'Getirdiği toprağı taşlarından ayıklayıp suyla yoğurur.',
       'Kıvamını bulan çamuru dönen çarkın üstünde biçimlendirir.',
       'Gölgede kuruttuğu kapları son olarak ocakta pişirir.']],
      b: 'El sanatları, müzelerde sık sık sergilenir.' },
    { p: [
      ['Ayşe, kompozisyon yarışmasına hazırlanırken önce konu üzerine bol bol okudu.',
       'Okuduklarından aklında kalanları küçük kartlara not etti.',
       'Kartları masaya dizip anlatacaklarının sırasını belirledi.',
       'Bu sıraya uyarak yazdığı yazıyı teslimden önce üç kez düzeltti.'],
      ['Kardeşi Emre’nin derdi ise bilim şenliğine yetiştireceği su roketiydi.',
       'Gövde için boş bir pet şişe buldu.',
       'Şişenin yanlarına kartondan kestiği kanatçıkları yapıştırdı.',
       'İçine biraz su koyup hava pompaladığında roket gökyüzüne fırladı.']],
      b: 'Yarışmalarda ödül olarak çoğu zaman kitap verilir.' },
    { p: [
      ['Bahçıvan Salih, fidan dikeceği gün önce toprağı belleyip havalandırır.',
       'Havalanan toprakta fidanın kökünden biraz geniş çukurlar açar.',
       'Kökleri incitmeden çukura yerleştirir ve üstünü kapatır.',
       'Son olarak her birine bol bol can suyu verir.'],
      ['Aşçı Gül Hanım’ın günü ise halden taze sebze seçmekle başlar.',
       'Aldıklarını mutfağa getirip sirkeli suda bekletir.',
       'Temizlenen sebzeleri incecik doğrar.',
       'Doğradıklarını kısık ateşte zeytinyağıyla pişirir.']],
      b: 'Bazı şehirlerde haftanın belirli günlerinde pazar kurulur.' },
    { p: [
      ['Kütüphaneci Sevgi Hanım, yeni gelen kitap kolisini sabah teslim aldı.',
       'Koliyi açıp kitapları listeyle karşılaştırdı.',
       'Listede eksik olmadığını görünce her birine bir kayıt numarası verdi.',
       'Numaralanan kitapları öğleden sonra ilgili raflara yerleştirdi.'],
      ['Müze görevlisi Tarık Bey’in önünde o gün kazıdan yeni gelmiş bir testi vardı.',
       'Üzerindeki toprağı yumuşak bir fırçayla sabırla temizledi.',
       'Temizlik bitince ortaya çıkan çatlakları özel bir maddeyle onardı.',
       'Onarılan eseri de cam bir bölmenin içine, ziyaretçilerin göreceği yere koydu.']],
      b: 'Sessiz ortamlar insanın dikkatini toplamasını kolaylaştırır.' },
    { p: [
      ['Terzi Nermin Hanım, sabah gelen müşterisinin önce ölçülerini aldı.',
       'Ölçülere göre kâğıttan bir kalıp çıkardı.',
       'Kalıbı kumaşın üzerine iğneleyip kenarlarından kesti.',
       'Kesilen parçaları da makinenin başında birbirine dikti.'],
      ['Marangoz Sami Usta’ya o gün bir masa siparişi geldi.',
       'Siparişi verenle tahtanın cinsini ve boyunu konuştu.',
       'Kararlaştırdıkları ağaçtan tahtaları biçti.',
       'Biçtiği parçaları çivi kullanmadan, geçmelerle birleştirdi.']],
      b: 'Meslek seçerken insanın ilgi alanlarını tanıması önemlidir.' },
    { p: [
      ['Gökçe, fen ödevi için mercimeğin çimlenmesini gözlemlemeye karar verdi.',
       'Bir avuç mercimeği ıslak pamuğun üzerine yaydı.',
       'Pamuğu her gün nemlendirip gördüklerini defterine yazdı.',
       'Bir hafta sonunda defterindeki notlardan filizlerin boy grafiğini çizdi.'],
      ['Arkadaşı Tuna ise ödev olarak bir hava durumu günlüğü tutacaktı.',
       'Bunun için balkona bir termometre astı.',
       'Termometredeki değeri her akşam aynı saatte okuyup kaydetti.',
       'Ay sonunda kayıtlarına bakarak en soğuk haftayı belirledi.']],
      b: 'Ödevleri son güne bırakmak insanı telaşlandırır.' }
  ];

  var V = { bes: BES, alti: ALTI, besB: BES_B, altiB: ALTI_B, ikili: IKILI };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
  else w.PY_VERI = V;
})(typeof window !== 'undefined' ? window : {});
