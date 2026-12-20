// Haber Editörü metinleri. Her cümle: «D|cümle|gerekçe» (D doğru, Y yanlış, B metinde bilgi yok).
(function (w) {
  'use strict';
  function m(baslik, metin, c) { return { baslik: baslik, metin: metin, c: c }; }
  w.HE_VERI = [
    // 1. basamak
    [
      m('A New Club', 'Ece joined the school drama club in September. The club meets on Mondays and Thursdays after lessons. Ece was very shy at first, but now she enjoys acting. Next month the club is going to perform a play for parents. Ece will play a doctor.', [
        'D|Ece is a member of a club at her school.|«joined the school drama club».',
        'Y|The club meets three times a week.|Yalnız pazartesi ve perşembe: iki kez.',
        'D|Ece feels differently about acting now.|Başta çekingendi, şimdi keyif alıyor.',
        'B|Ece’s parents are going to watch the play.|Oyun velilere; Ece’nin ailesinin geleceği yazmıyor.',
        'Y|The club has already performed the play.|«Next month … is going to perform»: henüz oynanmadı.',
        'B|Ece has to learn a lot of lines.|Rolün uzunluğu yazmıyor.',
        'D|There is a doctor in the play.|Ece doktoru oynayacak.',
        'Y|Ece was confident when she first joined.|«very shy at first».',
        'B|Ece’s best friend is in the club too.|Arkadaşından söz edilmiyor.']),
      m('Weekend Camp', 'Last weekend Kerem went camping with his uncle near a lake. They put up their tent on Saturday morning. In the afternoon it rained, so they could not go fishing. On Sunday the weather was sunny and Kerem caught two small fish. He put them back into the water.', [
        'D|Kerem did not go camping alone.|Amcasıyla (dayısıyla) gitti.',
        'Y|They went fishing on Saturday afternoon.|Yağmur yüzünden gidemediler.',
        'D|The weather changed from one day to the next.|Cumartesi yağmurlu, pazar güneşli.',
        'B|Kerem’s uncle caught more fish than Kerem.|Amcanın balık tutup tutmadığı yazmıyor.',
        'Y|Kerem took the fish home for dinner.|Balıkları suya geri bıraktı.',
        'B|The lake is far from Kerem’s home.|Uzaklık yazmıyor.',
        'D|They had a tent with them.|Cumartesi sabahı çadır kurdular.',
        'B|It was Kerem’s first camping trip.|İlk kez olup olmadığı yazmıyor.',
        'Y|Kerem did not catch anything on Sunday.|İki küçük balık tuttu.']),
      m('Helping at Home', 'In Selin’s family everybody has a job. Selin has to set the table and water the plants. Her brother Can has to take out the rubbish. Their father cooks dinner, and their mother washes the dishes. Selin does not have to tidy Can’s room, but she sometimes helps him do it.', [
        'D|Selin has more than one duty.|Sofra kurmak ve çiçek sulamak.',
        'Y|Selin’s mother cooks dinner.|Yemeği baba yapıyor.',
        'D|Can is responsible for the rubbish.|«has to take out the rubbish».',
        'Y|It is Selin’s duty to tidy Can’s room.|«does not have to»: görevi değil.',
        'D|Selin sometimes does something that is not her duty.|Zorunda olmadığı hâlde bazen yardım ediyor.',
        'B|Can is older than Selin.|Yaşları yazmıyor.',
        'B|Selin likes watering the plants.|Sevip sevmediği yazmıyor.',
        'Y|Nobody in the family washes the dishes.|Anne yıkıyor.',
        'B|The family has dinner at seven o’clock.|Saat yazmıyor.'])
    ],
    // 2. basamak: sayılar, saatler, sıklık
    [
      m('Swimming Days', 'Arda trains at the city pool. He swims on Tuesdays, Fridays and Saturdays, and on no other days. On school days his training starts at 5 p.m. and lasts ninety minutes. On Saturdays it starts at 9 a.m. and finishes at noon. On Sundays he visits his grandmother.', [
        'D|On Fridays Arda is still in training at quarter past six.|17.00’de başlayıp 90 dakika sürüyor: 18.30’da biter.',
        'Y|The Saturday training is as long as the Friday training.|Cumartesi 3 saat, cuma 1,5 saat.',
        'Y|Arda swims four times a week.|Salı, cuma, cumartesi: üç kez.',
        'D|Arda does not swim on the day he visits his grandmother.|Pazar antrenman yok.',
        'B|Arda’s grandmother lives in another city.|Nerede yaşadığı yazmıyor.',
        'Y|On Tuesdays Arda finishes at 7 p.m.|18.30’da biter.',
        'D|One of his training days is not a school day.|Cumartesi okul günü değil.',
        'B|Arda has won a swimming medal.|Madalyadan söz edilmiyor.',
        'B|Arda goes to the pool by bus.|Ulaşım yazmıyor.']),
      m('The Library Bus', 'A library bus visits our village every other Wednesday. It arrives at half past ten and leaves two hours later. Children can borrow up to four books and keep them until the next visit. This week Nil returned three books and borrowed four new ones. Her friend Ali forgot his library books at home.', [
        'Y|The bus comes to the village every week.|«every other Wednesday»: iki haftada bir.',
        'D|The bus is still in the village at noon.|10.30 + 2 saat = 12.30.',
        'D|A child can keep a borrowed book for two weeks.|Bir sonraki ziyarete kadar: iki hafta.',
        'Y|Nil took as many books as she brought back.|3 getirdi, 4 aldı.',
        'D|Nil borrowed the biggest number of books allowed.|En çok 4 kitap alınabiliyor.',
        'Y|Ali returned his books this week.|Kitaplarını evde unuttu.',
        'B|Ali was not allowed to borrow new books.|Yeni kitap alıp alamadığı yazmıyor.',
        'B|Nil’s favourite books are adventure stories.|Tür yazmıyor.',
        'B|There is also a library building in the village.|Köyde kütüphane binası olup olmadığı yazmıyor.']),
      m('Screen Time', 'In the past Deniz spent about four hours a day on her phone. Two months ago she set herself a limit: one hour on school days and two hours a day at the weekend. She now reads before she goes to bed and says she sleeps better. Her parents rarely have to remind her about the limit.', [
        'D|Deniz uses her phone less than in the past.|Eskiden 4 saat, şimdi 1–2 saat.',
        'Y|Deniz has the same limit every day.|Okul günü 1, hafta sonu 2 saat.',
        'D|From Monday to Friday of a school week, her limit is five hours in total.|5 gün × 1 saat.',
        'Y|Her parents have to remind her very often.|«rarely».',
        'Y|Her parents chose the limit for her.|«she set herself a limit»: kendisi koydu.',
        'B|Deniz has bought a new phone.|Yeni telefondan söz edilmiyor.',
        'D|Reading is now part of her evening.|Yatmadan önce okuyor.',
        'Y|Deniz says her sleep has become worse.|Daha iyi uyuduğunu söylüyor.',
        'B|Her school marks are higher now.|Notlar yazmıyor.'])
    ],
    // 3. basamak: karşılaştırma ve tercih
    [
      m('Choosing a Trip', 'Our class had to choose a trip. The science museum is nearer than the old castle, but the castle ticket is cheaper than the museum ticket. The national park is the farthest of the three places and it is free. Most students said they would rather see the castle than the museum. In the end we chose the park, because we did not want to pay.', [
        'D|The museum is the nearest of the three places.|Müze kaleden yakın; park en uzak.',
        'D|A museum ticket costs more than a castle ticket.|Kale bileti daha ucuz.',
        'Y|The class chose the closest place.|En uzaktaki parkı seçtiler.',
        'D|More students wanted the castle than the museum.|Çoğu kaleyi müzeye tercih etti.',
        'Y|The class will have to buy tickets for the park.|Park ücretsiz.',
        'B|The national park is more beautiful than the castle.|Güzellik karşılaştırılmıyor.',
        'Y|The castle is farther away than the park.|En uzak yer park.',
        'B|The students will travel to the park by train.|Ulaşım yazmıyor.',
        'B|The teacher wanted to go to the museum.|Öğretmenin isteği yazmıyor.']),
      m('Two Sports', 'Mert has tried both kayaking and paragliding. He thinks paragliding is more exciting, but it is also more expensive and, for him, more frightening. He would rather go kayaking every week than go paragliding once a year. His sister Ela has never tried either of them; she prefers skateboarding to any water sport.', [
        'D|Kayaking costs less than paragliding.|Paragliding daha pahalı.',
        'Y|Mert finds kayaking more exciting than paragliding.|Paragliding’i daha heyecanlı buluyor.',
        'D|Mert prefers kayaking often to paragliding very rarely.|«would rather go kayaking every week than … once a year».',
        'Y|Ela has been kayaking with her brother.|İkisini de hiç denemedi.',
        'D|Ela would choose skateboarding rather than canoeing.|Skateboarding’i her su sporuna tercih ediyor.',
        'B|Ela is afraid of water.|Korktuğu yazmıyor, yalnız tercih belirtiliyor.',
        'Y|Kayaking is more frightening than paragliding for Mert.|Onun için paragliding daha korkutucu.',
        'B|Mert goes kayaking every week now.|Yeğlediğini söylüyor; gerçekten her hafta gittiği yazmıyor.',
        'B|Ela is younger than Mert.|Yaşlar yazmıyor.']),
      m('Dinner Plans', 'Tonight Zeynep and her father are cooking. Zeynep wanted to make pizza, but there was no flour, so they are making pasta instead. Her father would rather use fresh tomatoes than a ready sauce, although it takes longer, so that is what they are doing. Zeynep’s little brother does not like spicy food, so they are not adding any pepper.', [
        'Y|They are going to eat pizza tonight.|Un yok; makarna yapıyorlar.',
        'D|The first idea was impossible because something was missing.|Un yoktu.',
        'D|Using fresh tomatoes is slower than using a ready sauce.|«it takes longer».',
        'Y|Zeynep’s father prefers ready sauce.|Taze domatesi yeğliyor.',
        'D|There will be no pepper in the meal.|Biber koymuyorlar.',
        'B|Zeynep’s brother is going to help them cook.|Yardım edeceği yazmıyor.',
        'B|Zeynep likes spicy food.|Onun damak tadı yazmıyor.',
        'B|Pasta is Zeynep’s father’s favourite food.|En sevdiği yemek yazmıyor.',
        'Y|Zeynep is cooking on her own.|Babasıyla birlikte.'])
    ],
    // 4. basamak: geçmiş zaman, present perfect
    [
      m('The Power Cut', 'The lights went out at 8 o’clock last night. At that moment my mother was ironing, my father was repairing a chair and I was downloading a film. My grandfather did not notice anything until my mother called him, because he had his eyes closed and was listening to his old battery radio. The electricity came back forty-five minutes later.', [
        'D|There was no electricity at half past eight.|20.00’de gitti, 20.45’te geldi.',
        'Y|Everyone in the family noticed the power cut at once.|Dede anne seslenene kadar fark etmedi.',
        'D|The grandfather’s radio did not need the electricity in the house.|Pilli radyo.',
        'Y|The mother was cooking when the lights went out.|Ütü yapıyordu.',
        'B|The writer finished downloading the film later.|Sonradan indirip indirmediği yazmıyor.',
        'Y|The electricity came back after half past nine.|45 dakika sonra: 20.45.',
        'B|The whole street was dark.|Sokaktan söz edilmiyor.',
        'D|At 8 o’clock the father was in the middle of a job.|Sandalye tamir ediyordu.',
        'B|The grandfather was sleeping.|Gözleri kapalıydı ve radyo dinliyordu; uyuduğu yazmıyor.']),
      m('A Long Friendship', 'Irmak has known Sude for seven years. They met in the first year of primary school. Sude moved to İzmir two years ago, so they cannot meet every day now. They have not stopped talking: they phone each other on Sundays. Irmak has visited İzmir once, and Sude has come back three times.', [
        'D|The girls were friends before Sude moved away.|7 yıldır tanışıyorlar, taşınma 2 yıl önce.',
        'D|Sude moved to İzmir about five years after the girls met.|7 − 2 = 5 yıl.',
        'Y|Sude has been in İzmir for seven years.|İki yıl önce taşındı; yedi yıl tanışıklık süresi.',
        'Y|The friends have lost touch.|Pazar günleri telefonlaşıyorlar.',
        'D|Sude has travelled back more often than Irmak has visited her.|3’e karşı 1.',
        'B|Irmak travelled to İzmir by plane.|Ulaşım yazmıyor.',
        'B|Sude is happier in İzmir.|Duygusu yazmıyor.',
        'Y|Irmak has never been to İzmir.|Bir kez gitti.',
        'B|Sude misses her old school.|Okulunu özleyip özlemediği yazmıyor.']),
      m('The Lost Project', 'Yesterday Emre’s computer stopped working while he was finishing his science project. He did not have a copy on a memory stick. Luckily, he sent the first four pages to his partner two days ago. The project has six pages, and he had to write only the last two again, which he did in the evening. His teacher has not read it yet.', [
        'D|The computer broke down before the project was complete.|Projeyi bitirirken bozuldu.',
        'Y|Emre lost all of his work.|İlk dört sayfa arkadaşındaydı.',
        'D|Emre had to write one third of the pages again.|6 sayfanın 2’si.',
        'Y|He sent the pages to his partner after the computer broke down.|İki gün önce gönderdi; bilgisayar dün bozuldu.',
        'Y|The teacher has already checked the project.|«has not read it yet».',
        'B|The computer has been repaired.|Tamir edilip edilmediği yazmıyor.',
        'B|Emre’s partner wrote some of the pages.|Kimin yazdığı yazmıyor.',
        'D|There was no copy on a memory stick.|«did not have a copy».',
        'B|Emre will get a high mark.|Not yazmıyor.'])
    ],
    // 5. basamak: birkaç kişi, birkaç bilgiyi birleştirme
    [
      m('The School Race', 'Four runners took part in the final: Aylin, Berk, Cem and Duru. Duru finished two seconds after Aylin. Berk was faster than Aylin but slower than Cem. Cem almost broke the school record, but he looked back near the end and missed it. Aylin trained for only two weeks, but she was pleased with her result.', [
        'D|Cem won the race.|Cem > Berk > Aylin > Duru.',
        'Y|Duru was faster than Berk.|Sıra: Cem, Berk, Aylin, Duru.',
        'D|Aylin came third.|İki kişi ondan hızlı, Duru ondan yavaş.',
        'Y|Cem broke the school record.|«almost»: az kalsın kırıyordu, kırmadı.',
        'Y|Aylin was unhappy because she did not win.|Sonucundan memnundu.',
        'B|Berk trained longer than Cem.|Berk ve Cem’in çalışma süresi yazmıyor.',
        'D|Two runners finished ahead of Aylin.|Cem ve Berk.',
        'B|Berk finished one second before Aylin.|Berk ile Aylin arasındaki fark yazmıyor.',
        'B|Duru was disappointed.|Duru’nun duygusu yazmıyor.']),
      m('Saving Water', 'Last year our school used 900 tonnes of water. In October the science club found that several taps were leaking and asked for new ones. The head teacher agreed, but the taps were not changed until March. Since then the monthly water bill has fallen by about a quarter. The club now wants to collect rainwater for the garden, although nobody has decided how to pay for the tank.', [
        'D|The leaks continued for some months after the club found them.|Ekimde bulundu, martta değişti.',
        'Y|The head teacher refused the club’s request.|Kabul etti.',
        'D|The school now pays less for water than before the new taps.|Fatura yaklaşık dörtte bir azaldı.',
        'Y|The club has already started to collect rainwater.|Henüz yalnız istiyorlar; deponun parası bile belli değil.',
        'D|There is a money question about the tank.|Parasının nasıl ödeneceğine karar verilmedi.',
        'B|The head teacher is a member of the science club.|Üyelik yazmıyor.',
        'B|The club wants to grow vegetables in the garden.|Ne yetiştirileceği yazmıyor.',
        'Y|The bill has fallen by about half.|Dörtte bir.',
        'B|The new taps were expensive.|Fiyat yazmıyor.']),
      m('The Robot Helper', 'Our town library has had a robot helper since January. It can find books and answer simple questions, but it cannot climb stairs, so it only works on the ground floor, where the children’s books are. Some older visitors still prefer to ask Mrs Kaya, the librarian. She says the robot has not taken her job; it has given her more time to run reading clubs.', [
        'D|The robot can help someone who is looking for a children’s book.|Çocuk kitapları giriş katında.',
        'Y|The robot works on every floor of the library.|Merdiven çıkamıyor, yalnız giriş katında.',
        'Y|Nobody asks Mrs Kaya for help any more.|Bazı yaşlı ziyaretçiler hâlâ ona soruyor.',
        'D|Mrs Kaya sees something good in the robot.|Ona daha çok zaman kazandırdı.',
        'D|The library has more than one floor.|Merdiven ve «ground floor» var.',
        'B|The robot can read stories aloud.|Bu yetenek yazmıyor.',
        'B|Children like the robot more than Mrs Kaya.|Çocukların tercihi yazmıyor.',
        'Y|Mrs Kaya lost her job in January.|İşini almadığını söylüyor.',
        'B|The library is going to buy a second robot.|Gelecek planı yazmıyor.'])
    ]
  ];
  if (typeof module !== 'undefined') module.exports = w.HE_VERI;
})(typeof window !== 'undefined' ? window : globalThis);
