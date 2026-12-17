// 1. HAFTA İÇERİĞİ
// Her aşama bir "ada", her etkinlik bir "ders"tir. Bir etkinlik, sırayla açılan ekranlardan oluşur.
// Ekran türleri: bilgi, tahmin, oku, kartlar, eslestir, sirala, coktan, grupla, kelimeSec, zihinHaritasi, bosluk,
//                rehberliYazma (3. aşama), bireyselYazma (4. aşama), kontrolListesi (5. aşama)

window.HY_ICERIK = {
  hafta: 1,
  baslik: '1. Hafta: Hikâye Yolculuğu',

  // Hikâye metinleri telif nedeniyle burada tutulmaz. Supabase'teki "metinler" tablosundadır ve
  // yalnızca geçerli bir öğrenci koduyla giriş yapıldıktan sonra yüklenir (metin_getir fonksiyonu).
  metinler: {},

  asamalar: [
    // ───────────────────────── 1. AŞAMA ─────────────────────────
    {
      no: 1, ad: 'Hikâyeyi Tanıyalım', resmiAd: 'Alan bilgisi oluşturma', renk: 'gok', ikon: '📖',
      aciklama: 'Küçük Su Damlası ile hikâyenin dünyasına gir.',
      etkinlikler: [
        {
          id: '1.1', ad: 'Bir Su Damlasının Yolculuğu', ikon: '💧',
          ekranlar: [
            { tur: 'nereden', baslik: 'Hayal et!',
              soru: 'Bir su damlasının yolculuğa çıktığını hayal edin. Sizce bu su damlası nereden nereye yolculuk ederdi?',
              sv: 'Föreställ dig att en vattendroppe ger sig ut på en resa. Varifrån och vart skulle den resa?',
              ipucu: 'Bu sözcüklerden birine dokunabilirsin.',
              oneriler: ['deniz', 'hava', 'bulut', 'gökyüzü', 'yağmur', 'toprak', 'nehir', 'çiçek'] },
            { tur: 'bilgi', maskot: 'mutlu',
              metin: 'Ne güzel bir tahmin! Küçük Bir Su Damlası isimli hikâyeyi dinleyeceğiz. Küçük su damlasının yolculuğuna hazır mısın?' }
          ]
        },
        {
          id: '1.2', ad: 'Hikâyeyi Dinliyorum', ikon: '🎧',
          ekranlar: [
            { tur: 'ekitap', metin: 'damla', baslik: 'Hikâyeyi dinliyorum',
              yonerge: 'Şimdi Küçük Bir Su Damlası isimli hikâyeyi dinleyeceğiz. Küçük su damlasının yolculuğuna hazır mısın? Renkli sözcüklere dokununca Türkçe anlamını ve İsveççesini görürsün. Sayfa bitince ▶ ile sayfayı çevir.' },
            { tur: 'dinleSec', baslik: '🎧 Dinle ve seç',
              yonerge: 'Sözcüğü dinle. Doğru resmi bul.',
              sv: 'Lyssna på ordet. Hitta rätt bild.',
              ayri: [['damla', 'yağmur']],
              kartlar: [
                { tr: 'damla', emoji: '💧' }, { tr: 'bulut', emoji: '☁️', resim: 'img/bulutlar.png' },
                { tr: 'rüzgâr', emoji: '🌬️', resim: 'img/bulut.png' }, { tr: 'yağmur', emoji: '🌧️', resim: 'img/yagmur.png' },
                { tr: 'toprak', emoji: '🟫', resim: 'img/toprak.png' }, { tr: 'tohum', emoji: '🌰', resim: 'img/tohum.png' },
                { tr: 'kök', emoji: '🫚', resim: 'img/kok.png' }, { tr: 'filiz', emoji: '🌱' }
              ] },
            { tur: 'eslestir', baslik: '🧩 Sözcük ve anlamı', anlam: true,
              yonerge: 'Önce bir sözcüğe, sonra onun anlamına dokun.',
              sv: 'Tryck först på ett ord och sedan på vad ordet betyder.',
              ciftler: [['bulut', 'Gökyüzündeki beyaz, yumuşak görünen su buharı'], ['yağmur', 'Buluttan düşen su damlaları'], ['tohum', 'Bitkinin içinden çıktığı küçük tane'],
                        ['rüzgâr', 'Esen hava'], ['toprak', 'Bitkilerin büyüdüğü yer'], ['filiz', 'Tohumdan yeni çıkan küçük yeşil bitki']] },
            { tur: 'sirala', baslik: 'Damlanın yolculuğu',
              yonerge: 'Damlanın gittiği yerleri sırayla diz.',
              ogeler: ['🌊 Deniz', '☁️ Bulut', '🌧️ Yağmur', '🟫 Toprak', '🌸 Çiçek'],
              resimler: ['img/deniz.png', 'img/bulutlar.png', 'img/yagmur.png', 'img/toprak.png', 'img/cicek.png'],
              sonra: 'Fen köşesi: Suyun denizden buluta, buluttan yağmura gitmesine suyun döngüsü denir. Hikâye, bu bilgiyi bir masal gibi anlatıyor.' }
          ]
        },
        {
          id: '1.3', ad: 'Hikâye Dedektifi', ikon: '🔍',
          ekranlar: [
            { tur: 'bilgi', sahne: 'dedektif', baslik: '🔍 Hikâye Dedektifi', metin: 'Dedektif şapkanı tak! Hikâye hakkında beş soru çözeceğiz.', sv: 'Ta på dig detektivhatten! Vi ska lösa fem frågor om berättelsen.' },
            { tur: 'coktan', soru: 'Metnin konusu nedir?', sv: 'Vad handlar texten om?',
              secenekler: ['Bir çiftçinin ağaç sevgisi', 'Denizdeki balıkların yolculuğu', 'Bir su damlasının yolculuğu'], dogru: 2,
              ipucu: 'Hikâyede ne anlatılıyor?' },
            { tur: 'coktan', soru: 'Metnin amacı nedir?', sv: 'Vad är syftet med texten?',
              secenekler: ['Yol tarifi vermek.', 'Hava durumu hakkında bilgi vermek.', 'Okuyucuyu düşündürmek ve eğlendirmek.'], dogru: 2,
              ipucu: 'Bu metin ne için yazılmıştır?' },
            { tur: 'coktan', soru: 'Metni kim yazmış?', sv: 'Vem har skrivit texten?',
              secenekler: ['Bir gazeteci', 'Bir futbolcu', 'Bir yazar'], dogru: 2 },
            { tur: 'coktan', soru: 'Metin kim için yazılmıştır?', sv: 'Vem är texten skriven för?',
              secenekler: ['Hemşireler', 'Çocuklar', 'Şoförler'], dogru: 1 },
            { tur: 'coktan', soru: 'Hikâyeyi kim anlatıyor?', sv: 'Vem berättar historien?',
              secenekler: ['Su damlası kendisi anlatıyor.', 'Tohum anlatıyor.', 'Olayları dışarıdan izleyen bir anlatıcı anlatıyor.'], dogru: 2,
              yanMetin: { metin: 'damla', p: 0 },
              ipucu: 'Hikâyeyi metnin içinden bir kahraman mı, yoksa metnin dışından birisi mi anlatıyor?',
              dogruMesaj: 'Harika dedektif!',
              sonraBilgi: [
                { tur: 'notKart', baslik: '🕵️ Dedektif notu: Anlatıcı kim?',
                  kartlar: [
                    { ikon: '🎭', baslik: 'İki çeşit anlatıcı',
                      paragraflar: ['Bir hikâye, **hikâyenin içindeki kahramanlardan biri** tarafından anlatılabilir.', 'Ya da **hikâyenin dışında olan birisi** tarafından anlatılabilir.'] },
                    { ikon: '🔭', baslik: 'Bizim hikâyemizde',
                      paragraflar: ['Bu hikâye, **hikâyenin dışından birisi** tarafından anlatılıyor. Anlatıcı her şeyi uzaktan görüyor ve bize anlatıyor.', 'Örneğin: _Su damlası gökyüzüne uçtu. Su damlası yere düştü._ Bu cümleleri anlatıcı söylüyor.'] }
                  ],
                  sv: 'En berättelse kan berättas av en person i berättelsen eller av någon utanför berättelsen. Vår berättelse berättas av någon utanför.' },
                { tur: 'coktan', soru: 'Bu metnin anlatıcısı kim?', sv: 'Vem berättar den här texten?',
                  metinKutusu: { baslik: '💧 Hikâyemizin girişi, başka bir anlatıcıyla:',
                    paragraflar: ['Ben küçük bir su damlasıyım. Denizde yüzüyordum. Öğlen oldu, hava ısınmaya başladı. Hava ısındıkça ben de değişmeye başladım.', 'Artık eskisinden daha hafiftim. Arkadaşlarımla birlikte gökyüzüne doğru uçmaya başladım. “Ooo, bu harika!” diye seslendim.'] },
                  secenekler: ['Hikâyenin içinden bir kahraman', 'Hikâyenin dışından birisi'], dogru: 0,
                  ipucu: 'Metinde “ben” diyen kim?', dogruMesaj: 'Süper! Bu metni su damlası anlatıyor.' }
              ] },
            { tur: 'sesliKart', baslik: '🃏 Tür kartın: HİKÂYE', ust: '📖✨💧',
              giris: 'Tebrikler dedektif! Okuduğumuz metin bir hikâye. Hikâyeyi tanıyalım.',
              maddeler: [
                { ikon: '💡', ad: 'Konu', metin: 'Hikâyenin konusu, metnin ne anlattığıdır. Bu hikâye bir su damlasının yolculuğunu anlatıyor.' },
                { ikon: '🎯', ad: 'Amaç', metin: 'Hikâyeler bir olayı anlatır. Okuyucuyu eğlendirir ve düşündürür.' },
                { ikon: '🗣️', ad: 'Anlatıcı', metin: 'Hikâyeyi içindeki bir kahraman ya da dışından birisi anlatabilir. Bizim hikâyemizi dışarıdan birisi anlatıyor.' }
              ],
              son: 'Sen de bir hikâye yazmadan önce kim için, hangi konuda ve hangi amaçla yazacağına karar vermelisin. Sonra hikâyeni içindeki bir kahraman gibi mi, yoksa dışarıdan birisi gibi mi anlatacağına karar ver.' }
          ]
        },
        {
          id: '1.4', ad: 'Hikâye Haritası', ikon: '🗺️',
          ekranlar: [
            { tur: 'kelimeSec', metin: 'damla', adet: 3,
              soru: 'Sence bu hikâyede en çok kullanılan üç sözcük hangisi?',
              sv: 'Vilka tre ord tror du används mest i berättelsen?',
              kelimeler: [
                { etiket: 'su damlası', kok: 'damla' }, { etiket: 'bulut', kok: 'bulut' }, { etiket: 'hava', kok: 'hava' },
                { etiket: 'tohum', kok: 'tohum' }, { etiket: 'çiçek', kok: 'çiçe' }, { etiket: 'rüzgâr', kok: 'rüzgâr' },
                { etiket: 'yağmur', kok: 'yağmur' }, { etiket: 'toprak', kok: 'toprağ|toprak' }, { etiket: 'deniz', kok: 'deniz' },
                { etiket: 'arkadaş', kok: 'arkadaş' }
              ] },
            { tur: 'sesliKart', baslik: '🧩 Hikâyenin dört parçası', ust: '🦸📍⏰⚡', stil: 'unsur',
              giris: 'Her hikâyede dört önemli parça vardır. Bunlar kahraman, yer, zaman ve olaydır.',
              maddeler: [
                { ikon: '🦸', ad: 'Kahraman', metin: 'Hikâyede başından olaylar geçen kişi, hayvan ya da varlıktır. Bizim kahramanımız küçük bir su damlası.' },
                { ikon: '📍', ad: 'Yer', metin: 'Olayların geçtiği yerdir. Deniz, gökyüzü, bulut ve toprak bu hikâyenin yerleridir.' },
                { ikon: '⏰', ad: 'Zaman', metin: 'Olayların ne zaman olduğunu söyler. Öğlen, önce, sonra ve sonunda gibi sözcükler zamanı gösterir.' },
                { ikon: '⚡', ad: 'Olay', metin: 'Hikâyede olan şeylerdir. Su damlası gökyüzüne uçtu, yağmur oldu ve bir tohumla buluştu.' }
              ],
              son: 'Şimdi bu dört parçayı hikâyede bulalım!' },
            { tur: 'grupla', baslik: 'Sözcükler bize ne söylüyor?',
              yonerge: 'Her sözcüğü doğru kutuya koy.',
              kutular: ['🦸 Kahraman', '📍 Yer', '⏰ Zaman', '⚡ Olay'],
              ogeler: [
                { metin: 'su damlası', kutu: 0 }, { metin: 'tohum', kutu: 0 },
                { metin: 'deniz', kutu: 1 }, { metin: 'bulut', kutu: 1 }, { metin: 'toprak', kutu: 1 },
                { metin: 'öğlen', kutu: 2 }, { metin: 'önce', kutu: 2 }, { metin: 'sonra', kutu: 2 }, { metin: 'sonunda', kutu: 2 },
                { metin: 'yağmur yağması', kutu: 3 }, { metin: 'gökyüzüne uçmak', kutu: 3 }, { metin: 'çiçek açması', kutu: 3 }
              ] },
            { tur: 'zihinHaritasi', baslik: 'Hikâyenin zihin haritasını çıkar', metinAc: 'damla',
              yonerge: 'Önce aşağıdan bir sözcüğe, sonra haritada doğru dala dokun. İstersen hikâyeyi açıp yeniden bakabilirsin.',
              sv: 'Tryck först på ett ord och sedan på rätt gren i tankekartan.',
              merkez: 'Küçük Su Damlası', merkezIkon: '💧',
              dallar: ['🦸 Kahraman', '✨ Kahramanın özellikleri', '📍 Yer', '⏰ Zaman', '💭 Hayali / sorunu', '🌸 Sonuç'],
              kartlar: [
                { metin: 'küçük bir su damlası', dal: 0 }, { metin: 'meraklı', dal: 1 }, { metin: 'hafif', dal: 1 },
                { metin: 'deniz', dal: 2 }, { metin: 'bulut', dal: 2 }, { metin: 'toprak', dal: 2 },
                { metin: 'bir gün öğlen', dal: 3 }, { metin: 'yağmur olup yere düşmek', dal: 4 },
                { metin: 'tohumla buluşup çiçek açmak', dal: 5 }
              ],
              kendiSoru: 'Haritaya senin eklemek istediğin bir sözcük var mı? Yaz ve hangi dala gideceğini seç. İstersen hiç eklemeden devam edebilirsin.',
              sonra: 'Haritan hazır! Hikâyenin bütün parçaları yerinde.' },
            { tur: 'bilgi', maskot: 'mutlu',
              metin: 'Süper! Haritan bize bir hikâyede kahraman, yer, zaman, bir sorun ya da hayal ve bir sonuç olduğunu gösteriyor. Kendi hikâyeni yazarken bu haritayı kullanacaksın.' }
          ]
        }
      ]
    },

    // ───────────────────────── 2. AŞAMA ─────────────────────────
    {
      no: 2, ad: 'Hikâyeyi Keşfedelim', resmiAd: 'Modelleme', renk: 'mor', ikon: '🧩',
      aciklama: 'Çiftçi ve Oğulları ile bir hikâyenin nasıl kurulduğunu keşfet.',
      etkinlikler: [
        {
          id: '2.1', ad: 'Hikâye Haritası', ikon: '🗺️',
          ekranlar: [
            { tur: 'oku', metin: 'ciftci', yonerge: 'Yeni hikâyemizi dinle ya da oku.' },
            { tur: 'grupla', baslik: 'Hikâyenin üç bölümü',
              yonerge: 'Her kartı hikâyenin doğru bölümüne koy.',
              kutular: ['🏠 Serim', '🌋 Düğüm', '🌈 Çözüm'],
              kutuAciklama: ['Kahramanları, yeri ve zamanı tanıtır; sorunu sezdirir.', 'Sorunun büyüdüğü, merak uyandıran bölümdür.', 'Sorun çözülür, kahramanların son durumu anlatılır.'],
              ogeler: [
                { metin: 'Uzak bir ülkede yaşlı bir çiftçi ve dört oğlu yaşarmış.', kutu: 0 },
                { metin: 'Oğulları her gün kavga eder, babalarını dinlemezlermiş.', kutu: 0 },
                { metin: 'Baba bir plan yapmış ve oğullarından birer çubuk getirmelerini istemiş.', kutu: 1 },
                { metin: 'Kardeşler bağlı çubukları kıramamışlar.', kutu: 1 },
                { metin: 'Baba onlara birlikte olmanın gücünü anlatmış.', kutu: 2 },
                { metin: 'Kardeşler hatalarını anlamış ve bir daha kavga etmemişler.', kutu: 2 }
              ] },
            { tur: 'bilgi', maskot: 'mutlu', baslik: 'Hikâyenin iskeleti',
              metin: 'SERİM: kim, nerede, ne zaman? DÜĞÜM: sorun büyüyor, merak ediyoruz. ÇÖZÜM: sorun çözülüyor. Her hikâyede bu üç bölüm vardır.' }
          ]
        },
        {
          id: '2.2', ad: 'Sahne Sıralama', ikon: '🎬',
          ekranlar: [
            { tur: 'sirala', baslik: 'Sahneleri sırala',
              yonerge: 'Hikâyedeki olayları oluş sırasına göre diz.',
              ogeler: ['😠 Kardeşler kavga ediyor.', '🪵 Oğullar birer çubuk getiriyor.', '🪢 Baba çubukları iple bağlıyor.',
                       '💪 Kimse bağlı çubukları kıramıyor.', '✂️ Tek çubuklar kolayca kırılıyor.', '🤝 Kardeşler barışıyor.'] },
            { tur: 'tahmin', baslik: 'Bir sahneyi anlat', gorsel: '🤝',
              soru: 'Son sahneyi bir cümleyle anlat. Kardeşler o günden sonra neler yapmış olabilir?',
              sv: 'Beskriv den sista scenen med en mening.',
              oneriler: ['O günden sonra', 'birlikte', 'yardım etmişler', 'oyun oynamışlar', 'çiftlikte'] }
          ]
        },
        {
          id: '2.3', ad: 'Unsur Kartı', ikon: '🃏',
          ekranlar: [
            { tur: 'grupla', baslik: 'İki hikâyeyi karşılaştır',
              yonerge: 'Her kart hangi hikâyeye ait?',
              kutular: ['💧 Küçük Su Damlası', '👨‍🌾 Çiftçi ve Oğulları'],
              ogeler: [
                { metin: 'Kahraman: bir su damlası', kutu: 0 }, { metin: 'Kahraman: yaşlı çiftçi ve dört oğlu', kutu: 1 },
                { metin: 'Yer: deniz, gökyüzü, toprak', kutu: 0 }, { metin: 'Yer: uzak bir ülkedeki çiftlik', kutu: 1 },
                { metin: 'Zaman: bir gün öğlen', kutu: 0 }, { metin: 'Zaman: bir zamanlar', kutu: 1 },
                { metin: 'Sorun: yağmur olma hayali', kutu: 0 }, { metin: 'Sorun: kardeşlerin kavgası', kutu: 1 },
                { metin: 'Çözüm: tohumla buluşup çiçek olur', kutu: 0 }, { metin: 'Çözüm: kardeşler birlik olur', kutu: 1 }
              ] },
            { tur: 'coktan', soru: 'İki hikâyede de olan şey hangisi?', sv: 'Vad finns i båda berättelserna?',
              secenekler: ['Konuşan hayvanlar', 'Serim, düğüm ve çözüm', 'Bir kral ve bir prenses'], dogru: 1 },
            { tur: 'coktan', soru: 'Çiftçi ve Oğulları bize hangi dersi veriyor?', sv: 'Vad lär oss berättelsen?',
              secenekler: ['Birlikte olursak daha güçlü oluruz.', 'Çubuklar her zaman kırılır.', 'Çiftlikte çok hayvan olmalı.'], dogru: 0 }
          ]
        },
        {
          id: '2.4', ad: '-dı mı, -mış mı?', ikon: '⏳',
          ekranlar: [
            { tur: 'bilgi', maskot: 'dusunen', baslik: 'İki hikâye, iki anlatım',
              metin: 'Küçük Su Damlası: “Hava ısındı.” → Olanları görmüş gibi anlatıyor (-dı). Çiftçi ve Oğulları: “Bir çiftçi yaşarmış.” → Duyduğunu anlatıyor, masal gibi (-mış).' },
            { tur: 'grupla', baslik: 'Cümleleri ayır',
              yonerge: 'Her cümleyi doğru kutuya koy.',
              kutular: ['👀 Gördüm, biliyorum (-dı)', '👂 Duydum, anlatılıyor (-mış)'],
              ogeler: [
                { metin: 'Hava ısındı.', kutu: 0 }, { metin: 'Bulut doldu.', kutu: 0 }, { metin: 'Tohum kök saldı.', kutu: 0 },
                { metin: 'Su damlası buluta girdi.', kutu: 0 },
                { metin: 'Baba bir plan yapmış.', kutu: 1 }, { metin: 'Çocuklar bahçeye koşmuşlar.', kutu: 1 },
                { metin: 'Çiftçinin dört oğlu varmış.', kutu: 1 }, { metin: 'Kardeşler barışmışlar.', kutu: 1 }
              ] },
            { tur: 'coktan', soru: 'Masallar çoğunlukla nasıl anlatılır?', sv: 'Hur berättas sagor oftast?',
              secenekler: ['-mış ile: “Bir varmış, bir yokmuş…”', '-acak ile: “Yarın gidecek…”', '-ıyor ile: “Şimdi gidiyor…”'], dogru: 0 }
          ]
        },
        {
          id: '2.5', ad: 'Sıralama Sözcükleri', ikon: '🔢',
          ekranlar: [
            { tur: 'grupla', baslik: 'Zaman sözcükleri',
              yonerge: 'Bu sözcükler hikâyenin neresinde kullanılır?',
              kutular: ['🚀 Başlarken', '➡️ Olayları sıralarken', '🏁 Bitirirken'],
              ogeler: [
                { metin: 'Bir zamanlar', kutu: 0 }, { metin: 'Bir gün', kutu: 0 }, { metin: 'Günlerden bir gün', kutu: 0 },
                { metin: 'Önce', kutu: 1 }, { metin: 'Sonra', kutu: 1 }, { metin: 'Ardından', kutu: 1 },
                { metin: 'Sonunda', kutu: 2 }, { metin: 'O günden sonra', kutu: 2 }
              ] },
            { tur: 'bosluk', baslik: 'Hikâyeyi tamamla',
              yonerge: 'Boşluğa dokun, sonra doğru sözcüğü seç.',
              parcalar: ['', ' küçük bir kedi yolunu kaybetmiş. ', ' çok korkmuş. ', ' bir kuş ona yardım etmek istemiş. ', ' kedi evini bulmuş. ', ' kuşla kedi en iyi arkadaş olmuşlar.'],
              cevaplar: ['Bir zamanlar', 'Önce', 'Sonra', 'Sonunda', 'O günden sonra'] }
          ]
        },
        {
          id: '2.6', ad: 'Konuşma Cümleleri', ikon: '💬',
          ekranlar: [
            { tur: 'bilgi', maskot: 'dusunen', baslik: 'Kahramanlar konuşunca',
              metin: 'Birinin söylediği sözü tırnak içine alırız: Baba, “Haydi, bu çubukları kırın!” dedi. Sözün sonunda nokta, soru ya da ünlem işareti olur.' },
            { tur: 'coktan', soru: 'Hangisi doğru yazılmış?',
              secenekler: ['Baba haydi bu çubukları kırın dedi.', 'Baba, “Haydi, bu çubukları kırın!” dedi.', 'Baba “haydi bu çubukları kırın” dedi'], dogru: 1 },
            { tur: 'coktan', soru: 'Hangisi doğru yazılmış?',
              secenekler: ['Su damlası, “Nereye gidiyoruz acaba?” diye sordu.', 'Su damlası nereye gidiyoruz acaba diye sordu.', 'Su damlası, “nereye gidiyoruz acaba.” diye sordu.'], dogru: 0 },
            { tur: 'coktan', soru: 'Hangisi doğru yazılmış?',
              secenekler: ['Çocuklar, “baba bu çok kolay” demişler.', 'Çocuklar baba, bu çok kolay demişler.', 'Çocuklar, “Baba, bu çok kolay!” demişler.'], dogru: 2 },
            { tur: 'bilgi', maskot: 'mutlu',
              metin: 'Harika! Kendi hikâyende kahramanlarını konuşturursan tırnak işaretlerini unutma.' }
          ]
        }
      ]
    },

    // ───────────────────────── 3. AŞAMA ─────────────────────────
    {
      no: 3, ad: 'Birlikte Yazalım', resmiAd: 'Birlikte yazma', renk: 'gunes', ikon: '🤝',
      aciklama: 'Yazar arkadaşın Kalemi ile adım adım bir hikâye yaz.',
      etkinlikler: [
        {
          id: '3.1', ad: 'Kalemi ile Hikâye Atölyesi', ikon: '✍️',
          ekranlar: [
            { tur: 'rehberliYazma',
              karakterler: [
                { id: 'kar', ad: 'Yolunu kaybeden kar tanesi', emoji: '❄️' },
                { id: 'kus', ad: 'Uçmayı bilmeyen yavru kuş', emoji: '🐦' },
                { id: 'sincap', ad: 'Ormandaki küçük sincap', emoji: '🐿️' }
              ],
              adimlar: [
                { ad: 'Plan yap', ikon: '📝', soru: 'Hikâyemizi kimin için yazıyoruz?',
                  secenekler: { hepsi: ['Bu hikâyeyi küçük kardeşlerimiz için yazıyoruz.', 'Bu hikâyeyi sınıf arkadaşlarımız için yazıyoruz.', 'Bu hikâyeyi ailemiz için yazıyoruz.'] }, plan: true },
                { ad: 'Serim', ikon: '🏠', soru: 'Kahramanımız kim, nerede yaşıyor? İlk cümlemizi seçelim.',
                  baslatici: ['Bir gün…', 'Bir zamanlar…', 'Bir varmış, bir yokmuş…'],
                  secenekler: {
                    kar: ['Bir zamanlar, karlı bir dağda Pamuk adında küçük bir kar tanesi yaşarmış.', 'Pamuk çok meraklıymış ve dağın aşağısını görmek istermiş.'],
                    kus: ['Bir zamanlar, yüksek bir ağaçta Cik adında küçük bir kuş yaşarmış.', 'Bütün kardeşleri uçabiliyormuş ama Cik bir türlü uçamıyormuş.'],
                    sincap: ['Bir zamanlar, büyük bir ormanda Fındık adında küçük bir sincap yaşarmış.', 'Fındık kış için yiyecek toplamayı hiç sevmezmiş.']
                  } },
                { ad: 'Düğüm', ikon: '🌋', soru: 'Kahramanımızın başına ne geldi? Okuru meraklandıralım.',
                  baslatici: ['Ama bir gün…', 'Birden…', 'Çok korktu, çünkü…'],
                  secenekler: {
                    kar: ['Ama bir gün güçlü bir rüzgâr esmiş ve Pamuk’u uzaklara savurmuş.', 'Pamuk bir şehrin ortasına düşmüş. Yolunu kaybetmiş ve çok korkmuş.'],
                    kus: ['Ama bir gün annesi yiyecek aramaya gitmiş ve büyük bir fırtına çıkmış.', 'Dal sallanmaya başlamış. Cik çok korkmuş, çünkü yuvası düşmek üzereymiş.'],
                    sincap: ['Ama bir gün kar yağmaya başlamış ve her yer bembeyaz olmuş.', 'Fındık’ın hiç yiyeceği yokmuş. Karnı çok acıkmış.']
                  } },
                { ad: 'Çözüm', ikon: '🌈', soru: 'Sorun nasıl çözüldü? Kahramanımız ne öğrendi?',
                  baslatici: ['Sonunda…', 'O günden sonra…', 'Artık…'],
                  secenekler: {
                    kar: ['Sonunda küçük bir kız Pamuk’u avucuna almış ve onu bir kardan adamın burnuna koymuş.', 'Pamuk artık yalnız değilmiş. Yeni yerinde çok mutluymuş.'],
                    kus: ['Sonunda Cik kanatlarını açmış ve ilk kez uçmuş!', 'O günden sonra Cik korkularıyla cesurca yüzleşmiş.'],
                    sincap: ['Sonunda arkadaşları Fındık ile yiyeceklerini paylaşmışlar.', 'O günden sonra Fındık her sonbahar çalışkan bir sincap olmuş.']
                  } },
                { ad: 'Başlık', ikon: '🏷️', soru: 'Hikâyemize bir başlık seçelim.',
                  secenekler: {
                    kar: ['Pamuk’un Büyük Yolculuğu', 'Yolunu Kaybeden Kar Tanesi'],
                    kus: ['Cik Uçmayı Öğreniyor', 'Fırtınadaki Küçük Kuş'],
                    sincap: ['Fındık ve Kış', 'Paylaşan Arkadaşlar']
                  }, baslik: true },
                { ad: 'Gözden geçir', ikon: '👀', gozdenGecir: true,
                  sorular: ['Olaylar sırayla anlatılıyor mu?', 'Cümleler büyük harfle başlıyor mu?', 'Cümlelerin sonunda nokta, soru ya da ünlem işareti var mı?'] }
              ] }
          ]
        }
      ]
    },

    // ───────────────────────── 4. AŞAMA ─────────────────────────
    {
      no: 4, ad: 'Hikâyeni Yaz', resmiAd: 'Bireysel yazma', renk: 'mercan', ikon: '✏️',
      aciklama: 'Bir resim seç ve kendi hikâyeni yaz.',
      etkinlikler: [
        {
          id: '4.1', ad: 'Resmini Seç, Hikâyeni Yaz', ikon: '🖼️',
          ekranlar: [
            { tur: 'bireyselYazma', hedefCumle: 8,
              resimler: [
                { id: 'yaprak', ad: 'Son Yaprak', sahne: '🌳🍂💨🐿️',
                  aciklama: 'Sonbaharda rüzgârlı bir günde, ağacın dalında tek başına kalmış sarı bir yaprak. Yerde başka yapraklar ve bir sincap.',
                  sorular: ['Yaprak neden dalda tek başına kalmış?', 'Rüzgâr onu nereye götürecek?', 'Yolda kiminle karşılaşacak?'],
                  sozcukler: [['yaprak', 'löv'], ['dal', 'gren'], ['rüzgâr', 'vind'], ['sonbahar', 'höst'], ['sincap', 'ekorre'], ['uçmak', 'flyga']] },
                { id: 'kopek', ad: 'Parktaki Yavru Köpek', sahne: '🌨️🪑🐶👧',
                  aciklama: 'Karlı bir parkta bankın altında titreyen, boynunda kırmızı tasma olan küçük bir köpek. Uzakta eldivenli bir çocuk.',
                  sorular: ['Köpek nereden gelmiş?', 'Çocuk onu fark edecek mi?', 'Köpek evine nasıl dönecek?'],
                  sozcukler: [['yavru köpek', 'valp'], ['park', 'park'], ['bank', 'bänk'], ['titremek', 'darra'], ['tasma', 'halsband'], ['sahip', 'ägare']] },
                { id: 'kizak', ad: 'Kırık Kızak', sahne: '⛰️🛷💥👦👧',
                  aciklama: 'Karla kaplı bir tepede, kırık bir kızağın başında üzgün duran iki kardeş. Arkada kızakla kayan çocuklar.',
                  sorular: ['Kızak nasıl kırıldı?', 'Kardeşler kavga mı edecek, birlikte bir çözüm mü bulacak?', 'Hikâye nasıl bitecek?'],
                  sozcukler: [['kızak', 'pulka'], ['tepe', 'backe'], ['kar', 'snö'], ['kırılmak', 'gå sönder'], ['kardeş', 'syskon'], ['tamir etmek', 'laga']] }
              ],
              adimlar: [
                { ad: 'Plan yap', ikon: '📝', anahtar: 'plan',
                  sorular: ['Kimin için ve neden yazıyorsun?', 'Hikâyen ne hakkında olacak?'],
                  baslaticilar: ['Bu hikâye … hakkında.', 'Bu hikâyeyi … için yazıyorum.'] },
                { ad: 'Serim', ikon: '🏠', anahtar: 'serim',
                  sorular: ['Kahramanın kim? Nasıl biri?', 'Hikâye nerede ve ne zaman geçiyor?'],
                  baslaticilar: ['Bir gün…', 'Bir zamanlar…', 'Bir varmış, bir yokmuş…'] },
                { ad: 'Düğüm', ikon: '🌋', anahtar: 'dugum',
                  sorular: ['Kahramanının başına ne geldi?', 'Ne hissetti?'],
                  baslaticilar: ['Ama bir gün…', 'Birden…', 'Çok korktu, çünkü…'] },
                { ad: 'Çözüm', ikon: '🌈', anahtar: 'cozum',
                  sorular: ['Sorun nasıl çözüldü?', 'Kahramanının son durumu ne?'],
                  baslaticilar: ['Sonunda…', 'O günden sonra…', 'Artık…'] },
                { ad: 'Başlık', ikon: '🏷️', anahtar: 'baslik', tekSatir: true,
                  sorular: ['Hikâyene merak uyandıran bir başlık bul.'], baslaticilar: [] }
              ] }
          ]
        }
      ]
    },

    // ───────────────────────── 5. AŞAMA ─────────────────────────
    {
      no: 5, ad: 'Hikâyemi Kontrol Ediyorum', resmiAd: 'Yansıtma', renk: 'yaprak', ikon: '🔎',
      aciklama: 'Hikâyeni kontrol et ve öğretmenine gönder.',
      etkinlikler: [
        {
          id: '5.1', ad: 'Kontrol Editörü', ikon: '✅',
          ekranlar: [
            { tur: 'kontrolListesi',
              bolumler: [
                { ad: 'Hikâyenin yapısı', maddeler: ['Hikâyemin bir başlığı var.', 'Serimde kahramanımı, yeri ve zamanı tanıttım.', 'Düğümde kahramanımın başına gelen sorunu anlattım.', 'Çözümde sorunun nasıl çözüldüğünü anlattım.', 'Hikâyem seçtiğim resme uygun.'] },
                { ad: 'Anlam bütünlüğü', maddeler: ['Olayları sırasıyla anlattım.', 'Sıralama sözcükleri kullandım (önce, sonra, bir gün, sonunda…).', 'Hikâyemi baştan sona bir kez daha okudum.'] },
                { ad: 'Dil ve anlatım', maddeler: ['Hikâyemin her yerinde aynı zamanı kullandım (-dı ya da -mış).', 'Aynı sözcüğü çok tekrar etmedim.', 'Eksik ya da yanlış yazılmış sözcükleri düzelttim.'] },
                { ad: 'Yazım ve noktalama', maddeler: ['Cümlelerime büyük harfle başladım.', 'Kişi ve yer adlarını büyük harfle yazdım.', 'Cümlelerimin sonuna nokta, soru işareti ya da ünlem koydum.', 'Konuşma cümlelerini tırnak içinde yazdım.', 'Türkçe harfleri (ç, ğ, ı, İ, ö, ş, ü) doğru kullandım.'] },
                { ad: 'Sözcük, görsel ve ses', maddeler: ['Hikâyeme resmimi ekledim.', 'Hikâyemi sesli okuyup dinledim.'] }
              ],
              tamamla: ['Hikâyemde en çok beğendiğim bölüm … çünkü …', 'Bir dahaki hikâyemde … daha iyi yapmak istiyorum.'] }
          ]
        }
      ]
    }
  ]
};
