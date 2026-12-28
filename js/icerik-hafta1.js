// 1. HAFTA İÇERİĞİ
// Her aşama bir "ada", her etkinlik bir "ders"tir. Bir etkinlik, sırayla açılan ekranlardan oluşur.
const SVG_GIRIS = '<svg viewBox="0 0 80 60" width="70" height="52"><rect x="0" y="46" width="80" height="14" rx="4" fill="#8BC86A"/><circle cx="64" cy="14" r="9" fill="#FFC93C"/><path d="M10 46V28l14-12 14 12v18z" fill="#F4A259"/><path d="M7 30 24 15l17 15" fill="none" stroke="#C0392B" stroke-width="4" stroke-linecap="round"/><rect x="20" y="34" width="8" height="12" fill="#7A4B2A"/><circle cx="52" cy="34" r="4" fill="#5B3A29"/><path d="M48 46v-8h8v8" fill="#3A86FF"/><circle cx="63" cy="36" r="3.4" fill="#5B3A29"/><path d="M60 46v-7h6v7" fill="#FF6B9A"/></svg>';
const SVG_GELISME = '<svg viewBox="0 0 80 60" width="70" height="52"><path d="M10 22a10 10 0 0 1 12-9 13 13 0 0 1 25 2 9 9 0 0 1 2 18H14a8 8 0 0 1-4-11z" fill="#7D8597"/><path d="M34 31l-7 13h7l-4 13 13-17h-7l5-9z" fill="#FFC93C" stroke="#E07A00" stroke-width="1.5"/><circle cx="64" cy="40" r="13" fill="#EE6C2D"/><rect x="62" y="31" width="4" height="11" rx="2" fill="#fff"/><circle cx="64" cy="47" r="2.3" fill="#fff"/></svg>';
const SVG_SONUC = '<svg viewBox="0 0 80 60" width="70" height="52"><path d="M4 56 40 12l36 44z" fill="#8BC86A"/><path d="M40 12v-10" stroke="#5B3A29" stroke-width="3"/><path d="M41 2h16l-4 5 4 5H41z" fill="#EE6C2D"/><path d="M40 30c-3-6-12-4-11 2 1 5 11 11 11 11s10-6 11-11c1-6-8-8-11-2z" fill="#FF4D6D"/><path d="M14 52l4-4 4 4" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M58 52l4-4 4 4" fill="none" stroke="#fff" stroke-width="2.5"/></svg>';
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
          id: '1.2', no: '1.1', ad: 'Hikâyeyi Dinliyorum', ikon: '🎧',
          ekranlar: [
            { tur: 'nereden', baslik: 'Hayal et!',
              soru: 'Bir su damlasının yolculuğa çıktığını hayal edin. Sizce bu su damlası nereden nereye yolculuk ederdi?',
              sv: 'Föreställ dig att en vattendroppe ger sig ut på en resa. Varifrån och vart skulle den resa?',
              ipucu: 'Bu sözcüklerden birine dokunabilirsin.',
              oneriler: ['deniz', 'hava', 'bulut', 'gökyüzü', 'yağmur', 'toprak', 'nehir', 'çiçek'] },
            { tur: 'ekitap', metin: 'damla', kitap: 'damla', baslik: 'Hikâyeyi dinliyorum',
              kitapYonerge: 'Şimdi Küçük Su Damlası isimli hikâyeyi dinleyeceğiz. Küçük su damlasının yolculuğuna hazır mısın?',
              kitapSv: 'Nu ska vi lyssna på berättelsen ”Den lilla vattendroppen”. Är du redo för den lilla vattendroppens resa?',
              yonerge: 'Şimdi Küçük Bir Su Damlası isimli hikâyeyi dinleyeceğiz. Küçük su damlasının yolculuğuna hazır mısın? Renkli sözcüklere dokununca Türkçe anlamını ve İsveççesini görürsün. Sayfa bitince ▶ ile sayfayı çevir.' },
            { tur: 'dinleSec', baslik: '✨ Dinle ve doğru resme dokun! ✨', kulaklik: true,
              yonerge: 'Sözcüğü dinle. Doğru resmi bul.',
              sv: 'Lyssna på ordet. Hitta rätt bild.',
              ayri: [['damla', 'yağmur']],
              kartlar: [
                { tr: 'damla', emoji: '💧', resim: 'img/dinle/damla.webp' }, { tr: 'bulut', emoji: '☁️', resim: 'img/dinle/bulut.webp' },
                { tr: 'rüzgâr', emoji: '🌬️', resim: 'img/dinle/ruzgar.webp' }, { tr: 'yağmur', emoji: '🌧️', resim: 'img/dinle/yagmur.webp' },
                { tr: 'toprak', emoji: '🟫', resim: 'img/dinle/toprak.webp' }, { tr: 'tohum', emoji: '🌰', resim: 'img/dinle/tohum.webp' },
                { tr: 'kök', emoji: '🫚', resim: 'img/dinle/kok.webp' }, { tr: 'filiz', emoji: '🌱', resim: 'img/dinle/filiz.webp' }
              ] },
            { tur: 'eslestir', baslik: '🧩🔎 Sözcük ve anlamı', anlam: true, ikonlar: ['img/anlam/bulut.webp', 'img/anlam/yagmur.webp', 'img/anlam/tohum.webp', 'img/anlam/ruzgar.webp', 'img/anlam/toprak.webp', 'img/anlam/filiz.webp'],
              yonerge: 'Önce bir sözcüğe, sonra onun anlamına dokun.', dinleYonerge: true,
              sv: 'Tryck först på ett ord och sedan på vad ordet betyder.',
              ciftler: [['bulut', 'Gökyüzündeki beyaz, yumuşak görünen su buharı'], ['yağmur', 'Buluttan düşen su damlaları'], ['tohum', 'Bitkinin içinden çıktığı küçük tane'],
                        ['rüzgâr', 'Esen hava'], ['toprak', 'Bitkilerin büyüdüğü yer'], ['filiz', 'Tohumdan yeni çıkan küçük yeşil bitki']] },
            { tur: 'sirala', baslik: 'Damlanın yolculuğu',
              yonerge: 'Damlanın gittiği yerleri sırayla diz.', dinleYonerge: true,
              sv: 'Ordna platserna som droppen reser till i rätt ordning.',
              ogeler: ['🌊 Deniz', '☁️ Bulut', '🌧️ Yağmur', '🟫 Toprak', '🌸 Çiçek'],
              surukle: true, balon: 'Hadi, damlanın yolculuğunu sıraya dizelim! 🗺️💧',
              renkler: ['#A9DDEE', '#DCEFFB', '#B7D3EC', '#D9B48A', '#F7B8C6'],
              resimler: ['img/sira/deniz.webp', 'img/sira/bulut.webp', 'img/sira/yagmur.webp', 'img/sira/toprak.webp', 'img/sira/cicek.webp'] }
          ]
        },
        {
          id: '1.3', no: '1.2', ad: 'Hikâye Dedektifi', ikon: '🔍',
          ekranlar: [
            { tur: 'bilgi', sahne: 'dedektif', resim: 'img/dedektif/dedektif.webp', baslik: '🔍 Hikâye Dedektifi', metin: 'Dedektif şapkanı tak. Önce hikâye kartındaki bilgileri dikkatlice dinle.', sv: 'Ta på dig detektivhatten. Lyssna först noga på informationen på berättelsekortet.' },
            { tur: 'sesliKart', baslik: '🃏 Tür kartın: HİKÂYE', ust: '📖✨💧',
              resim: 'img/dedektif/tur-karti.webp?v=3', alanlar: [[29, 20.0, 42.4, 13.5], [12.4, 37.2, 36.8, 28.7], [50.6, 37.2, 36.8, 28.7], [12.4, 67.1, 75.2, 21.4]],
              acilir: { alan: 3, etiket: 'Anlatıcı kutusuna dokun', resim: 'img/dedektif/anlatici-kartlar.webp', alanlar: [[0.4, 0.6, 48.6, 98.6], [50.9, 0.6, 48.7, 98.6]],
                parcalar: ['Kahraman anlatıcı. İçerideki anlatıcı. Hikâyenin içindeki bir kahramandır. Olayları kendi gözünden anlatır. Örneğin, ben gittim, biz gördük!', 'Gözlemci anlatıcı. Dışarıdaki anlatıcı. Hikâyenin dışından birisidir. Her şeyi uzaktan görür ve anlatır. Örneğin, o uçtu, o gördü!'] },
              sv: 'Bra jobbat, detektiv! Texten vi läste är en berättelse. Ämne: vad texten handlar om – den här berättelsen handlar om en vattendroppes resa. Syfte: berättelser berättar om en händelse, roar läsaren och får hen att tänka. Berättare: en berättelse kan berättas av en person i berättelsen eller av någon utanför. Vem tror du är berättaren i ”Den lilla vattendroppen”? Tänk efter en stund.',
              giris: 'Tebrikler dedektif! Okuduğumuz metin bir hikâye. Hikâyeyi tanıyalım.',
              maddeler: [
                { ikon: '💡', ad: 'Konu', metin: 'Hikâyenin konusu, metnin ne anlattığıdır. Bu hikâye bir su damlasının yolculuğunu anlatıyor.' },
                { ikon: '🎯', ad: 'Amaç', metin: 'Hikâyeler bir olayı anlatır. Okuyucuyu eğlendirir ve düşündürür.' },
                { ikon: '🗣️', ad: 'Anlatıcı', metin: 'Hikâyeyi içindeki bir kahraman ya da dışından birisi anlatabilir. Sence “Küçük Su Damlası” hikâyesindeki anlatıcı hangisi? Biraz düşün.' }
              ] },
            { tur: 'sesliKart', resim: 'img/dedektif/yazmadan-once.webp?v=2',
              alanlar: [[17.7, 8.8, 67, 21.2], [8.8, 35.1, 39.6, 53.5], [53.1, 34.4, 40.4, 54.2]],
              sv: 'Min anteckningsbok. Innan du skriver en berättelse ska du bestämma: 1. För vem, om vad och varför ska du skriva? Vem är din läsare? Vad handlar berättelsen om? Vill du roa eller få läsaren att tänka? 2. Ska du berätta som en person i berättelsen (jag/vi) eller som någon utanför (han/hon/de)?',
              giris: 'Hikâye not defterim. Sen de bir hikâye yazmadan önce şunlara karar vermelisin.',
              maddeler: [
                { ad: 'Bir', metin: 'Kim için, hangi konuda ve hangi amaçla yazacaksın? Kim için? Okuyucun kim? Hangi konuda? Hikâyenin konusu ne? Hangi amaçla? Eğlendirmek mi, düşündürmek mi?' },
                { ad: 'İki', metin: 'Hikâyenin içindeki bir kahraman gibi mi, yoksa dışarıdan birisi gibi mi anlatacaksın? Kahraman anlatıcı: ben, biz. Dışarıdan anlatıcı: o, onlar.' }
              ] },
            { tur: 'bilgi', sahne: 'dedektif', resim: 'img/dedektif/dedektif.webp', baslik: '🔍 Hikâye Dedektifi', metin: 'Dedektif, şimdi “Küçük Su Damlası” hikâyesine ait altı soruyu cevaplayacağız.', sv: 'Detektiv, nu ska vi svara på sex frågor om berättelsen ”Den lilla vattendroppen”.' },
            { tur: 'coktan', soru: '“Küçük Su Damlası” hikâyesinin konusu nedir?', sv: 'Vad handlar berättelsen ”Den lilla vattendroppen” om?',
              secenekler: ['Bir çiftçinin ağaç sevgisi', 'Denizdeki balıkların yolculuğu', 'Bir su damlasının yolculuğu'], dogru: 2,
              ipucu: 'Hikâyede ne anlatılıyor?' },
            { tur: 'coktan', soru: '“Küçük Su Damlası” hikâyesinin amacı nedir?', sv: 'Vad är syftet med berättelsen ”Den lilla vattendroppen”?',
              secenekler: ['Yol tarifi vermek.', 'Hava durumu hakkında bilgi vermek.', 'Okuyucuyu düşündürmek ve eğlendirmek.'], dogru: 2,
              ipucu: 'Bu hikâye ne için yazılmıştır?' },
            { tur: 'coktan', soru: '“Küçük Su Damlası” hikâyesini kim yazmış?', sv: 'Vem har skrivit berättelsen ”Den lilla vattendroppen”?',
              secenekler: ['Bir gazeteci', 'Bir futbolcu', 'Bir yazar'], dogru: 2 },
            { tur: 'coktan', soru: '“Küçük Su Damlası” hikâyesi kim için yazılmıştır?', sv: 'Vem är berättelsen ”Den lilla vattendroppen” skriven för?',
              secenekler: ['Hemşireler', 'Çocuklar', 'Şoförler'], dogru: 1 },
            { tur: 'coktan', soru: '“Küçük Su Damlası” isimli hikâyeyi kim anlatıyor?', sv: 'Vem berättar berättelsen ”Den lilla vattendroppen”?',
              secenekler: ['Su damlası kendisi anlatıyor.', 'Olayları dışarıdan izleyen bir anlatıcı anlatıyor.'], dogru: 1,
              yanMetin: { metin: 'damla', p: 0 }, ikonlar: ['💧', '👀'],
              anlatici: { resimler: ['img/anlatici/kahraman.webp', 'img/anlatici/durbun.webp'], renkler: ['#EE8F35', '#F66399'] },
              ipucu: 'Hikâyeyi hikâyenin içinden bir kahraman mı, yoksa hikâyenin dışından birisi mi anlatıyor?',
              dogruMesaj: 'Harika dedektif!' },
            { tur: 'coktan', soru: 'Bu hikâyenin anlatıcısı kim?', secenekSoruda: 'Hikâyenin dışından birisi mi, yoksa hikâyenin içinden bir kahraman mı?', sv: 'Vem berättar den här berättelsen?',
              metinKutusu: { yonerge: '“Küçük Su Damlası” hikâyesi aşağıda farklı bir anlatıcı tarafından yazılmıştır. Giriş paragrafını oku ve anlatıcının kim olduğunu bul.',
                paragraflar: ['Ben küçük bir su damlasıyım. Denizde yüzüyordum. Öğlen oldu, hava ısınmaya başladı. Hava ısındıkça ben de değişmeye başladım.', 'Artık eskisinden daha hafiftim. Arkadaşlarımla birlikte gökyüzüne doğru uçmaya başladım. “Ooo, bu harika!” diye seslendim.'] },
              secenekler: ['Hikâyenin içinden bir kahraman', 'Hikâyenin dışından birisi'], dogru: 0, anlatici: { resimler: ['img/anlatici/kahraman.webp', 'img/anlatici/durbun.webp'], renkler: ['#EE8F35', '#F66399'] }, dogruMesaj: 'Süper! Bu metni su damlası anlatıyor.' }
          ]
        },
        {
          id: '1.4', no: '1.3', ad: 'Hikâyenin Önemli Unsurları', ikon: '🗺️',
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
            { tur: 'sesliKart', resim: 'img/bolumler/dort-parca.webp',
              alanlar: [[25.7, 15.8, 52.9, 9.2], [9.1, 28.6, 39.7, 28.9], [51.1, 28.6, 39.7, 28.9], [9.1, 59.7, 39.7, 28.9], [51.1, 59.7, 39.7, 28.9], [16.4, 91.7, 67.2, 6.9]],
              sv: 'Varje berättelse har fyra viktiga delar: huvudperson, plats, tid och händelse. 1. Huvudperson: den person, det djur eller den sak som saker händer. 2. Plats: där händelserna utspelar sig. 3. Tid: när händelserna sker. 4. Händelse: det som händer i berättelsen. Nu ska vi hitta de fyra delarna i berättelsen!',
              giris: 'Her hikâyede dört önemli parça vardır. Bunlar kahraman, yer, zaman ve olaydır.',
              maddeler: [
                { ikon: '🦸', ad: 'Kahraman', metin: 'Hikâyede başından olaylar geçen kişi, hayvan ya da varlıktır.' },
                { ikon: '📍', ad: 'Yer', metin: 'Hikâyede olayların geçtiği yerdir.' },
                { ikon: '⏰', ad: 'Zaman', metin: 'Hikâyede yaşanan olayların ne zaman olduğunu söyler.' },
                { ikon: '⚡', ad: 'Olay', metin: 'Hikâyede yaşanan olaylardır.' }
              ],
              son: 'Şimdi bu dört parçayı hikâyede bulalım!' },
            { tur: 'grupla', baslik: 'Sözcükler bize ne söylüyor?',
              yonerge: 'Her sözcüğü doğru sandığa yerleştir.', dinleYonerge: true, surukleIpucu: 'Bu sözcük hangi sandığa ait? Sürükle!',
              sv: 'Lägg varje ord i rätt kista: huvudperson, plats, tid eller händelse.',
              kutuResimler: ['img/bolumler/sandik-kahraman.webp', 'img/bolumler/sandik-yer.webp', 'img/bolumler/sandik-zaman.webp', 'img/bolumler/sandik-olay.webp'],
              kutular: ['🦸 Kahraman', '📍 Yer', '⏰ Zaman', '⚡ Olay'],
              ogeler: [
                { metin: 'su damlası', kutu: 0 }, { metin: 'tohum', kutu: 0 },
                { metin: 'deniz', kutu: 1 }, { metin: 'bulut', kutu: 1 }, { metin: 'toprak', kutu: 1 },
                { metin: 'öğlen', kutu: 2 }, { metin: 'önce', kutu: 2 }, { metin: 'sonra', kutu: 2 }, { metin: 'sonunda', kutu: 2 },
                { metin: 'yağmur yağması', kutu: 3 }, { metin: 'gökyüzüne uçmak', kutu: 3 }, { metin: 'çiçek açması', kutu: 3 }
              ] }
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
          id: '2.1', ad: 'Hikâyeyi Dinliyorum', ikon: '👨‍🌾',
          ekranlar: [
            { tur: 'ekitap', metin: 'ciftci', baslik: 'Çiftçi ve Oğulları',
              kitap: 'ciftci',
              kitapYonerge: 'Şimdi Çiftçi ve Oğulları isimli hikâyeyi dinleyeceğiz.',
              kitapSv: 'Nu ska vi lyssna på berättelsen ”Bonden och hans söner”.',
              yonerge: 'Şimdi Çiftçi ve Oğulları isimli hikâyeyi dinleyeceğiz. Renkli sözcüklere dokununca Türkçe anlamını ve İsveççesini görürsün. Sayfa bitince ▶ ile sayfayı çevir.' },
            { tur: 'sirala', baslik: 'Hikâyedeki olayları sırala',
              yonerge: 'Hikâyedeki olayları oluş sırasına göre diz.',
              ogeler: ['😠 Kardeşler kavga ediyor.', '🪵 Oğullar birer çubuk getiriyor.', '🪢 Baba çubukları iple bağlıyor.',
                       '💪 Kimse bağlı çubukları kıramıyor.', '✂️ Tek çubuklar kolayca kırılıyor.', '🤝 Kardeşler barışıyor.'],
              resimler: ['img/ciftci-olay/kavga.webp', 'img/ciftci-olay/getiriyor.webp', 'img/ciftci-olay/bagliyor.webp',
                         'img/ciftci-olay/kiramiyor.webp', 'img/ciftci-olay/kiriliyor.webp', 'img/ciftci-olay/barisiyor.webp'], kartli: true },
            { tur: 'coktan', soru: 'Çiftçi ve Oğulları bize hangi mesajı veriyor?', sv: 'Vilket budskap ger berättelsen oss?',
              secenekler: ['Birlikte olursak daha güçlü oluruz.', 'Çubuklar her zaman kırılır.', 'Çiftlikte çok hayvan olmalı.'], dogru: 0 }
          ]
        },
        {
          id: '2.2', ad: 'Hikâyenin Zihin Haritası', ikon: '🗺️',
          ekranlar: [
            { tur: 'zihinHaritasi', baslik: 'Hikâyenin zihin haritasını çıkar', metinAc: 'ciftci',
              yonerge: 'Önce aşağıdan bir sözcüğe, sonra haritada doğru kutuya dokun. İstersen hikâyeyi açıp yeniden bakabilirsin.',
              sv: 'Tryck först på ett ord och sedan på rätt gren i tankekartan.',
              merkez: 'Çiftçi ve Oğulları', merkezIkon: '👨‍🌾',
              baslikResim: 'img/ciftci-harita/baslik.webp', merkezResim: 'img/ciftci-harita/merkez.webp',
              dallar: ['🦸 Kahramanlar', '✨ Kahramanların özellikleri', '📍 Yer', '⏰ Zaman', '⚡ Sorun', '🌈 Sonuç'],
              kartlar: [
                { metin: 'çiftçi', dal: 0 }, { metin: 'dört oğul', dal: 0 },
                { metin: 'akıllı baba', dal: 1 }, { metin: 'kavgacı kardeşler', dal: 1 },
                { metin: 'çiftlik', dal: 2 }, { metin: 'bahçe', dal: 2 },
                { metin: 'bir zamanlar', dal: 3 }, { metin: 'bir gün', dal: 3 },
                { metin: 'kardeşlerin kavga etmesi', dal: 4 }, { metin: 'kardeşlerin birlik olması', dal: 5 }
              ],
              kendiYok: true,
              sonra: 'Haritan hazır! Hikâyenin bütün parçaları yerinde.' }
          ]
        },
        {
          id: '2.3', ad: 'Hikâyenin Bölümleri', ikon: '🧩',
          ekranlar: [
            { tur: 'sesliKart', baslik: 'Giriş, Gelişme ve Sonuç', stil: 'iskelet',
              resim: 'img/bolumler/giris-gelisme-sonuc.webp?v=2', alanlar: [[9, 5, 86, 15], [4.5, 22, 28, 61], [36, 22, 28.5, 63], [67.5, 22, 28.5, 61], [4.5, 87, 91, 10.5]],
              giris: 'Her hikâye üç bölümden oluşur: giriş, gelişme ve sonuç.',
              maddeler: [
                { ikon: SVG_GIRIS, ad: 'Giriş', metin: 'Hikâyenin başıdır. Yer, zaman ve kahramanlar tanıtılır.' },
                { ikon: SVG_GELISME, ad: 'Gelişme', metin: 'Kahramanların başından bir ya da birden fazla olay geçer. Bu bölümde bazen bir sorun ortaya çıkar. Bazen de sadece çok önemli bir olay olur.' },
                { ikon: SVG_SONUC, ad: 'Sonuç', metin: 'Bu bölümde sorunlar çözülür. Okuyucuya bir mesaj verilir.' }
              ],
              son: 'Şimdi Çiftçi ve Oğulları hikâyesinin bölümlerini bulalım!' },
            { tur: 'grupla', baslik: 'Hikâyenin Bölümleri', renkli: true,
              yonerge: 'Hikâyeye ait bilgileri doğru bölüme yerleştir.',
              sv: 'Placera informationen om berättelsen i rätt del.',
              kutular: ['🏠 Giriş', '🌋 Gelişme', '🌈 Sonuç'],
              kutuAciklama: ['Yer, zaman ve kahramanlar tanıtılır.', 'Olaylar olur, bir sorun yaşanır.', 'Sorun çözüme kavuşur.'],
              kutuResimler: ['img/bolumler/kutu-giris.webp?v=2', 'img/bolumler/kutu-gelisme.webp?v=2', 'img/bolumler/kutu-sonuc.webp?v=2'],
              ogeler: [
                { metin: 'Uzak bir ülkede yaşlı bir çiftçi ve dört oğlu yaşarmış.', kutu: 0 },
                { metin: 'Çiftçinin çok büyük bir çiftliği varmış.', kutu: 0 },
                { metin: 'Oğulları her gün kavga eder, babalarını dinlemezlermiş.', kutu: 1 },
                { metin: 'Kardeşler bağlı çubukları kıramamışlar.', kutu: 1 },
                { metin: 'Baba onlara birlikte olmanın gücünü anlatmış.', kutu: 2 },
                { metin: 'Kardeşler hatalarını anlamış ve bir daha kavga etmemişler.', kutu: 2 }
              ] },
            { tur: 'dogruYanlisRota', baslik: '🗺️ Doğru-Yanlış Rotası: Hazine Avı',
              yonerge: 'Her adımda cümleyi oku. Cümle doğruysa Doğru yoluna, yanlışsa Yanlış yoluna git.',
              sv: 'Läs meningen i varje steg. Välj vägen Rätt om meningen stämmer, annars vägen Fel.',
              cumleler: [
                { t: 'Her iki hikâyede de bir kahraman vardır.', d: true, a: 'Küçük Su Damlası hikâyesinin kahramanı bir su damlasıdır. Çiftçi ve Oğulları hikâyesinin kahramanları ise yaşlı çiftçi ve dört oğludur.' },
                { t: 'İki hikâyenin kahramanları birbirinden farklıdır.', d: true, a: 'Kahramanlar farklıdır: birinde bir su damlası, diğerinde bir baba ve oğulları vardır.' },
                { t: 'Her iki hikâyenin de sonuç bölümünde kahramanlar, yer ve zaman bilgisi verilir.', d: false, a: 'Kahramanlar, yer ve zaman bilgisi hikâyenin giriş bölümünde verilir. Sonuç bölümünde ise sorun çözülür.' },
                { t: 'Küçük Su Damlası hikâyesi bir çiftlikte geçer.', d: false, a: 'Çiftlik, Çiftçi ve Oğulları hikâyesinin yeridir. Küçük Su Damlası denizde, gökyüzünde ve toprakta geçer.' },
                { t: 'Sadece Küçük Su Damlası hikâyesinde bir sorun vardır.', d: false, a: 'Her iki hikâyede de bir sorun vardır. Su damlası yağmur olmak ister, kardeşler ise sürekli kavga eder.' },
                { t: 'Her iki hikâyenin gelişme bölümünde önemli bir olay olur.', d: true, a: 'Gelişme bölümünde su damlası yağmur olur, kardeşler ise bağlı çubukları kıramaz.' },
                { t: 'Sadece Küçük Su Damlası hikâyesinde sorun çözülür.', d: false, a: 'Her iki hikâyede de sorun çözülür. Su damlası çiçek olur, kardeşler birlik olmayı öğrenir.' },
                { t: 'Çiftçi ve Oğulları hikâyesi okuyucuya bir mesaj verir.', d: true, a: 'Bu hikâyenin mesajı şudur: Birlik olursak daha güçlü oluruz.' },
                { t: 'Her iki hikâyede de giriş, gelişme ve sonuç bölümleri vardır.', d: true, a: 'İki hikâye de aynı üç bölümden oluşur: giriş, gelişme ve sonuç.' }
              ] }
          ]
        },
        {
          id: '2.4', ad: 'Hikâyelerin Zaman Sözcükleri', ikon: '🔢',
          ekranlar: [
            { tur: 'grupla', baslik: 'Zaman sözcükleri', zamanTasarim: true,
              yonerge: 'Bu sözcükler hikâyenin neresinde kullanılır?', balon: 'Bu sözcüğü doğru yere koyalım! ⏱️✨', sv: 'Var i berättelsen används de här orden? I början, när händelserna ordnas eller i slutet?',
              kutuResimler: ['img/zaman/basla.webp', 'img/zaman/sirala.webp', 'img/zaman/bitir.webp'],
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
          id: '2.5', ad: 'Kahramanlar Konuşuyor', ikon: '💬',
          ekranlar: [
            { tur: 'sesliKart', baslik: '✨ Yazım ve Noktalama ✏️', stil: 'iskelet', resim: 'img/konusma/yazim-noktalama.webp',
              alanlar: [[0.6, 0.8, 98.9, 18.6], [0.6, 24.5, 31.5, 55.4], [34.2, 24.5, 31.6, 55.4], [67.9, 24.5, 31.6, 55.4], [0.6, 81.9, 98.9, 17.2]],
              giris: 'Hikâyede bir kahraman konuşunca onun söylediği sözü tırnak işareti içine yazarız.',
              maddeler: [
                { ikon: '🗣️', ad: 'Kim konuşuyor?', metin: 'Önce konuşan kişiyi yazarız ve virgül koyarız.' },
                { ikon: '❝❞', ad: 'Tırnak işareti', metin: 'Söylenen söz tırnak içine alınır. Söz büyük harfle başlar.' },
                { ikon: '❗', ad: 'Sözün sonu', metin: 'Sözün sonuna nokta, soru işareti ya da ünlem konur. Sonra dedi ya da diye sordu yazılır.' }
              ],
              son: 'Örnek: Baba, “Haydi, bu çubukları kırın!” dedi.' },
            { tur: 'platformGorev', baslik: '⭐ Yıldızları topla',
              yonerge: 'Doğru yazılmış cümleyi seç. Her doğru cevapta robot bir platform yukarı çıkar ve yıldız toplar.',
              sv: 'Välj meningen som är rätt skriven. Roboten hoppar upp och tar en stjärna.',
              sorular: [
                { soru: 'Hangisi doğru yazılmış?', secenekler: ['Baba haydi bu çubukları kırın dedi.', 'Baba, “Haydi, bu çubukları kırın!” dedi.', 'Baba “haydi bu çubukları kırın” dedi'], dogru: 1 },
                { soru: 'Hangisi doğru yazılmış?', secenekler: ['Su damlası, “Nereye gidiyoruz acaba?” diye sordu.', 'Su damlası nereye gidiyoruz acaba diye sordu.', 'Su damlası, “nereye gidiyoruz acaba.” diye sordu.'], dogru: 0 },
                { soru: 'Hangisi doğru yazılmış?', secenekler: ['Çocuklar, “baba bu çok kolay” demişler.', 'Çocuklar baba, bu çok kolay demişler.', 'Çocuklar, “Baba, bu çok kolay!” demişler.'], dogru: 2 },
                { soru: 'Hangisi doğru yazılmış?', secenekler: ['Tohum, “Merhaba, ben bir tohumum.” dedi.', 'Tohum “merhaba ben bir tohumum” dedi.', 'Tohum, merhaba, ben bir tohumum, dedi.'], dogru: 0 },
                { soru: 'Hangi cümlede tırnak işareti doğru yerde?', secenekler: ['Baba “dedi, birlikte olursanız güçlü olursunuz.”', 'Baba, “Birlikte olursanız güçlü olursunuz.” dedi.', '“Baba, birlikte olursanız” güçlü olursunuz dedi.'], dogru: 1 }
              ] },
            { tur: 'bilgi', maskot: 'mutlu',
              metin: 'Harika! Kendi hikâyende kahramanlarını konuşturursan tırnak işaretlerini unutma.' }
          ]
        }
      ]
    },

    // ───────────────────────── 3. AŞAMA ─────────────────────────
    {
      no: 3, ad: 'Birlikte Yazalım', resmiAd: 'Birlikte yazma', renk: 'gunes', ikon: '🤝',
      aciklama: 'Yazar arkadaşın Yazbot ile adım adım bir hikâye yaz.',
      etkinlikler: [
        {
          id: '3.1', ad: 'Yazbot ile Hikâye Atölyesi', ikon: '✍️',
          ekranlar: [
            { tur: 'birlikteYazma', // Yazbot ile birlikte yazma; aşağıdaki eski veriler artık kullanılmıyor.
              karakterler: [
                { id: 'korsan', ad: 'Neşeli korsan', resim: 'img/kahraman/korsan.webp' },
                { id: 'kiz', ad: 'Neşeli kız', resim: 'img/kahraman/kiz.webp' },
                { id: 'cocuk', ad: 'Yere düşen çocuk', resim: 'img/kahraman/cocuk.webp' }
              ],
              // Kartlarda kısa bilgi görünür; hazır cümlelerde aynı sıradaki "cumle" biçimi kullanılır ({yer}, {Zaman}).
              // {kahraman}, {ad}, {ad’ın}, {ad’a}: öğrencinin kahramanına verdiği ad (ekler ada göre uyumlanır).
              adimlar: [
                { ad: 'Plan yap', ikon: '📝', plan: true,
                  unsurlar: [
                    { k: 'kahraman', ad: 'Kahraman', ikon: '🦸', renk: '#ff7a59', soru: 'Hikâyenin kahramanı kim?', sv: 'Vem är huvudpersonen i berättelsen?',
                      adSoru: 'Bu kahramanın adı ne olsun?', adSv: 'Vad ska huvudpersonen heta?', tur: { korsan: ['neşeli bir korsan'], kiz: ['neşeli bir kız'], cocuk: ['küçük bir çocuk'] } },
                    { k: 'yer', ad: 'Yer', ikon: '📍', renk: '#3aa6ff', soru: 'Hikâye nerede geçiyor?', sv: 'Var utspelar sig berättelsen?',
                      secenekler: { korsan: ['Kayalık koy', 'Gemi', 'Mağara'], kiz: ['Hayvan barınağı', 'Evlerinin bahçesi', 'Çocuk parkı'], cocuk: ['Futbol sahası', 'Okul bahçesi', 'Mahalle'], hepsi: [] },
                      cumle: { korsan: ['kayalık bir koyda', '', 'karanlık bir mağarada'], kiz: ['hayvan barınağında', 'evlerinin bahçesinde', 'çocuk parkında'], cocuk: ['futbol sahasında', 'okul bahçesinde', 'mahallede'] } },
                    { k: 'zaman', ad: 'Zaman', ikon: '⏰', renk: '#9b6bff', soru: 'Hikâye ne zaman geçiyor?', sv: 'När utspelar sig berättelsen?',
                      secenekler: { korsan: ['Bir sabah', 'Güneş batarken', 'Bir sonbahar günü'], kiz: ['Güneşli bir pazar günü', 'Bir kış günü', 'Doğum günü'], cocuk: ['Akşamüstü', 'Bir cumartesi sabahı', 'Öğle arasında'], hepsi: [] },
                      cumle: { korsan: ['bir sabah', 'güneş batarken', 'bir sonbahar gününde'], kiz: ['güneşli bir pazar gününde', 'bir kış gününde', 'doğum gününde'], cocuk: ['akşamüstü', 'bir cumartesi sabahı', 'öğle arasında'] } },
                    { k: 'olay', ad: 'Olay', ikon: '⚡', renk: '#2fb36d', soru: 'Hikâyede ne olacak?', sv: 'Vad ska hända i berättelsen?',
                      secenekler: { korsan: ['Hazine', 'Kayıp ada', 'Fırtına'], kiz: ['Köpek sahiplenmek', 'Hayalimdeki bisiklet', 'Babaannesi geldi'], cocuk: ['Ayağı kaydı', 'Arkadaşı itti', 'Çukura düştü'], hepsi: [] } }
                  ] },
                // Giriş: üç cümleden biri seçilir, ardından öğrenci "Bu kaptan…" diye başlayan kendi cümlesini mutlaka yazar.
                { ad: 'Giriş', ikon: '🏠', soru: 'Kahramanımız kim, nerede yaşıyor? İlk cümlemizi seçelim.', tek: true,
                  kendiBas: { korsan: 'Bu kaptan', kiz: 'Bu kız', cocuk: 'Bu çocuk' },
                  secenekler: {
                    korsan: ['Çok eski zamanlarda, uzak denizlerdeki gizemli bir adada {kaptan} adında cesur bir korsan yaşarmış.', 'Bir zamanlar büyük bir gemide {kaptan} adında neşeli bir korsan yaşarmış.', 'Uzun yıllar önce, dalgalı bir denizin ortasındaki eski bir gemide {kaptan} adında unutkan bir korsan yaşarmış.'],
                    kiz: ['Çok eski zamanlarda, küçük bir kasabada {ad} adında neşeli bir kız yaşarmış.', 'Bir zamanlar çiçeklerle dolu bir bahçesi olan bir evde {ad} adında meraklı bir kız yaşarmış.', 'Uzun yıllar önce, kalabalık bir şehrin ortasındaki sarı bir evde {ad} adında hayvanları çok seven bir kız yaşarmış.'],
                    cocuk: ['Çok eski zamanlarda, küçük bir mahallede {ad} adında hareketli bir çocuk yaşarmış.', 'Bir zamanlar okulun hemen yanındaki bir evde {ad} adında futbolu çok seven bir çocuk yaşarmış.', 'Uzun yıllar önce, yeşil bir parkın karşısındaki küçük bir evde {ad} adında sakar bir çocuk yaşarmış.']
                  } },
                // Gelişme: üç cümleden biri seçilir, ardından öğrenci "Sonra…" diye başlayan kendi cümlesini mutlaka yazar.
                { ad: 'Gelişme', ikon: '🌋', soru: 'Kahramanımızın başına ne geldi? Okuru meraklandıralım.', tek: true,
                  kendiZorunlu: true, kendiSoru: 'Sonra neler olmuş? Yaz.',
                  // Plan kartındaki olaya göre üç cümle; {Zaman} ve {yer} seçilen zaman ve yerle dolar (kendisi yazdıysa o kısım çıkar).
                  secenekler: {
                    korsan: { olayli: [['{Zaman} {yer} eski bir hazine haritası bulmuş.', '{Zaman} {yer} üzerinde altın bir kilit olan gizemli bir sandık görmüş.', '{Zaman} {yer} yaşlı bir papağan ona saklı bir hazineden söz etmiş.'], ['{Zaman} {yer} kayıp bir adanın yerini gösteren eski bir harita bulmuş.', '{Zaman} {yer} denizcilerin yıllardır aradığı kayıp adayı bulmaya karar vermiş.', '{Zaman} {yer} bir şişenin içinden kayıp bir adadan söz eden bir mektup çıkmış.'], ['{Zaman} {yer} gökyüzü birden kararmış ve büyük bir fırtına başlamış.', '{Zaman} {yer} rüzgâr sertleşmiş ve dev dalgalar yükselmeye başlamış.', '{Zaman} {yer} {kaptan} beklemediği bir fırtınaya yakalanmış.']],
                      // Özel birleşim: Mağara + Fırtına (her zaman için) – fırtınadan mağaraya sığınma.
                      ozel: { '2-0-2': ['{Zaman} gökyüzü birden kararmış ve büyük bir fırtına başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} rüzgâr sertleşmiş ve dev dalgalar yükselmeye başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} {kaptan} beklemediği bir fırtınaya yakalanmış. Hemen karanlık bir mağaraya sığınmış.'], '2-1-2': ['{Zaman} gökyüzü birden kararmış ve büyük bir fırtına başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} rüzgâr sertleşmiş ve dev dalgalar yükselmeye başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} {kaptan} beklemediği bir fırtınaya yakalanmış. Hemen karanlık bir mağaraya sığınmış.'], '2-2-2': ['{Zaman} gökyüzü birden kararmış ve büyük bir fırtına başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} rüzgâr sertleşmiş ve dev dalgalar yükselmeye başlamış. Karanlık bir mağaraya sığınmış.', '{Zaman} {kaptan} beklemediği bir fırtınaya yakalanmış. Hemen karanlık bir mağaraya sığınmış.'] } },
                    kiz: { olayli: [['{Zaman} {yer} sahibini arayan küçük bir köpek görmüş.', '{Zaman} {yer} üşüyen bir yavru köpeğe rastlamış.', '{Zaman} {yer} küçük bir köpek ona doğru koşmuş ve yanından hiç ayrılmamış.'], ['{Zaman} {yer} kırmızı bir bisiklete binen bir çocuk görmüş ve onun gibi bir bisikleti çok istemiş.', '{Zaman} {yer} arkadaşları bisiklete binerken onun bir bisikleti olmadığı için çok üzülmüş.', '{Zaman} {yer} bir bisiklet yarışı yapılacağını duymuş ama onun bir bisikleti yokmuş.'], ['{Zaman} {yer} babaannesinin onları ziyarete geleceğini öğrenmiş.', '{Zaman} {yer} oynarken uzaktan babaannesinin geldiğini görmüş.', '{Zaman} {yer} babaannesinden ona bir sürpriz hazırladığını söyleyen bir mektup almış.']],
                      // Özel birleşim: yer-zaman-olay sırası (Hayvan barınağı, Doğum günü, Köpek sahiplenmek).
                      ozel: { '0-0-0': ['Güneşli bir pazar gününde hayvan barınağına gitmiş. Orada sahibini arayan küçük bir köpek görmüş.', 'Güneşli bir pazar gününde hayvan barınağına gitmiş. Orada üşüyen bir yavru köpeğe rastlamış.', 'Güneşli bir pazar gününde hayvan barınağına gitmiş. Orada küçük bir köpek ona doğru koşmuş ve yanından hiç ayrılmamış.'], '0-2-0': ['Doğum gününde ailesi onu hayvan barınağına götürmüş. Barınakta sahibini arayan küçük bir köpek görmüş.', 'Doğum gününde ailesi onu hayvan barınağına götürmüş. Barınakta üşüyen bir yavru köpeğe rastlamış.', 'Doğum gününde ailesi onu hayvan barınağına götürmüş. Barınakta küçük bir köpek ona doğru koşmuş ve yanından hiç ayrılmamış.'] } },
                    cocuk: { olayli: [['{Zaman} {yer} topun peşinden koşarken ayağı kaymış ve yere düşmüş.', '{Zaman} {yer} ıslak zeminde ayağı kaymış ve dizini yaralamış.', '{Zaman} {yer} gol atmak üzereyken ayağı kaymış ve düşmüş.'], ['{Zaman} {yer} top oynarken bir arkadaşı onu itmiş.', '{Zaman} {yer} topu kapmak isteyen bir arkadaşı onu itmiş ve {ad} yere düşmüş.', '{Zaman} {yer} bir arkadaşı onu itince {ad} çok üzülmüş.'], ['{Zaman} {yer} topun peşinden koşarken bir çukura düşmüş.', '{Zaman} {yer} önüne bakmadan yürürken derin bir çukura düşmüş.', '{Zaman} {yer} kimsenin görmediği bir çukura düşmüş ve oradan çıkamamış.']] },
                    genel: ['{Zaman} {yer} beklenmedik bir şey olmuş.', '{Zaman} {yer} birden her şey değişmiş.', '{Zaman} {yer} hiç unutmayacağı bir olay yaşamış.']
                  } },
                // Sonuç: cümle seçmek isteğe bağlı (en çok bir tane); öğrenci kendi cümlesini mutlaka yazar.
                { ad: 'Sonuç', ikon: '🌈', soru: 'Sorun nasıl çözüldü? Kahramanımız ne öğrendi?', tek: true, kendiZorunlu: true, secimSerbest: true,
                  // Plan kartındaki olaya göre üç sonuç cümlesi; olayı kendisi yazdıysa genel cümleler.
                  secenekler: {
                    korsan: { olayli: [['Sonunda {ad} haritayı takip ederek hazineyi bulmuş ve onu arkadaşlarıyla paylaşmış.', 'Sonunda {ad} sandığı açmış ve hazinenin altından da değerli olan dostluk olduğunu anlamış.', 'Sonunda {ad} hazineyi bulmuş ama asıl hazinenin cesaret olduğunu öğrenmiş.'], ['Sonunda {ad} kayıp adayı bulmuş ve oraya bayrağını dikmiş.', 'Sonunda {ad} adayı keşfetmiş ve gördüklerini herkese anlatmak için gemisine dönmüş.', 'Sonunda {ad} kayıp adaya ulaşmış ve hiç vazgeçmemenin önemini öğrenmiş.'], ['Sonunda fırtına dinmiş ve {ad} gemisini güvenli bir limana ulaştırmış.', 'Sonunda {ad} tayfasıyla birlikte çalışarak fırtınadan kurtulmuş.', 'Sonunda güneş yeniden doğmuş ve {ad} zor anlarda sakin kalmanın önemini öğrenmiş.']] },
                    kiz: { olayli: [['Sonunda {ad} küçük köpeği sahiplenmiş ve ona bir isim vermiş.', 'Sonunda {ad} köpeği evine götürmüş ve onunla en iyi arkadaş olmuş.', 'Sonunda {ad} köpeğine çok iyi bakmış ve hayvanları sevmenin ne güzel olduğunu öğrenmiş.'], ['Sonunda {ad} hayalindeki bisiklete kavuşmuş ve çok mutlu olmuş.', 'Sonunda {ad} bisikletine binmiş ve arkadaşlarıyla birlikte gezmiş.', 'Sonunda {ad} sabırla beklemenin güzel sonuçlar verdiğini öğrenmiş.'], ['Sonunda babaannesi gelmiş ve {ad} ona sımsıkı sarılmış.', 'Sonunda {ad} babaannesiyle birlikte kurabiye yapmış ve çok eğlenmiş.', 'Sonunda {ad} babaannesiyle geçirdiği günü hiç unutmamış.']] },
                    cocuk: { olayli: [['Sonunda arkadaşları {ad’a} yardım etmiş ve onu ayağa kaldırmış.', 'Sonunda {ad} dizini sardırmış ve kısa sürede iyileşmiş.', 'Sonunda {ad} koşarken daha dikkatli olması gerektiğini öğrenmiş.'], ['Sonunda arkadaşı özür dilemiş ve {ad} ile barışmışlar.', 'Sonunda {ad} arkadaşını affetmiş ve birlikte oynamaya devam etmişler.', 'Sonunda {ad} ve arkadaşı oyunda birbirine dikkat etmenin önemini öğrenmiş.'], ['Sonunda arkadaşları {ad’a} yardım etmiş ve onu çukurdan çıkarmışlar.', 'Sonunda {ad} yardım istemiş ve çukurdan kurtulmuş.', 'Sonunda {ad} yürürken önüne bakması gerektiğini öğrenmiş.']] },
                    genel: ['Sonunda {ad} bu sorunun üstesinden gelmiş.', 'Sonunda her şey yoluna girmiş ve {ad} çok mutlu olmuş.', 'Sonunda {ad} bu olaydan önemli bir ders almış.']
                  } },
                // Başlık: ya üç öneriden biri seçilir ya da öğrenci kendisi yazar; ikisi birlikte olmaz.
                { ad: 'Başlık', ikon: '🏷️', soru: 'Hikâyemize bir başlık seçelim.', baslik: true, yaDa: true,
                  secenekler: {
                    korsan: ['{ad’ın} Büyük Macerası', 'Denizlerin Cesur Kaptanı', 'Gizemli Yolculuk'],
                    kiz: ['{ad’ın} Unutulmaz Günü', 'Büyük Sürpriz', 'Mutluluğun Sırrı'],
                    cocuk: ['{ad’ın} Zor Günü', 'Cesur Çocuk', 'Gerçek Arkadaşlar']
                  } },
                { ad: 'Gözden geçir', ikon: '👀', gozdenGecir: true }
              ] }
          ]
        }
      ]
    },

    // ───────────────────────── 4. AŞAMA ─────────────────────────
    {
      no: 4, ad: 'Hikâyeni Yaz', resmiAd: 'Bireysel yazma', renk: 'mercan', ikon: '✏️',
      aciklama: 'Kendi hikâyeni yaz.',
      etkinlikler: [
        {
          id: '4.1', ad: 'Benim Hikâyem', ikon: '✏️',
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
                { ad: 'Plan yap', ikon: '📝', anahtar: 'plan', planOyun: true, sorular: [], baslaticilar: [],
                  unsurlar: [
                    { k: 'kahraman', ad: 'Karakterler', planAd: 'Hikâyenin kahramanı', ikon: '🦸', renk: '#ff7a59', soru: 'Hikâyenin kahramanı kim?', sv: 'Vem är huvudpersonen i berättelsen?', ornek: ['meraklı bir çocuk', 'cesur bir köpek', 'konuşan bir robot'] },
                    { k: 'yer', ad: 'Yer', ikon: '📍', renk: '#3aa6ff', soru: 'Hikâye nerede geçiyor?', sv: 'Var utspelar sig berättelsen?', ornek: ['ormanda', 'denizin kenarında', 'karlı bir dağda'] },
                    { k: 'zaman', ad: 'Zaman', ikon: '⏰', renk: '#9b6bff', soru: 'Hikâye ne zaman geçiyor?', sv: 'När utspelar sig berättelsen?', ornek: ['bir kış sabahı', 'yaz tatilinde', 'yağmurlu bir günde'] },
                    { k: 'olay', ad: 'Olay', ikon: '⚡', renk: '#2fb36d', soru: 'Hikâyede ne olacak?', sv: 'Vad ska hända i berättelsen?', ornek: [] }
                  ] },
                { ad: 'Giriş', ikon: '🏠', anahtar: 'serim',
                  sorular: ['Önce zamanı, yeri ve karakterlerini düşün. Kutulara kısa notlar yaz.', 'Sonra notlarını kullanarak girişini kendin yaz.'],
                  sv: 'Tänk först på tiden, platsen och dina karaktärer. Skriv korta anteckningar i rutorna. Skriv sedan din inledning själv med hjälp av anteckningarna.',
                  baslaticilar: [],
                  yaz: {
                    metin: 'Şimdi girişini yaz! Notlarını kullan ve cümlelerini birbirine bağla.',
                    sv: 'Skriv din inledning nu! Använd dina anteckningar och bind ihop dina meningar.',
                    baglar: [['Yeri anlatırken', ['O sabah…', 'O gün…', 'Orada…']], ['Karakteri tanıtırken', ['Burada … yaşıyordu.', 'Tam o sırada…']], ['Başka bir karaktere geçerken', ['Onun bir de … vardı.', 'Oysa…']]]
                  },
                  betimle: {
                    kahraman: { soru: 'Karakteri ya da karakterleri tarif et. Ne tür özellikleri var?', sv: 'Beskriv karaktären eller karaktärerna. Vilka egenskaper har de?' },
                    yer: { soru: 'Hikâyenin geçtiği yeri tarif et. Nasıl bir yer?', sv: 'Beskriv platsen där berättelsen utspelar sig. Hurdan är platsen?' },
                    zaman: { soru: 'Hikâyenin geçtiği zamanla ilgili detaylı bilgi ver.', sv: 'Berätta i detalj om tiden då berättelsen utspelar sig.' }
                  } },
                { ad: 'Gelişme', ikon: '🌋', anahtar: 'dugum',
                  sorular: ['Kahraman neler yaşadı?', 'Kahraman nasıl hissetti?'], sv: 'Vad var huvudpersonen med om? Hur kände sig huvudpersonen?',
                  baslaticilar: ['Ama bir gün…', 'Birden…', 'Çok korktu, çünkü…'] },
                { ad: 'Sonuç', ikon: '🌈', anahtar: 'cozum',
                  sorular: ['Sorun nasıl çözüldü?', 'Kahraman nasıl hissetti?', 'Hikâyenin verdiği mesaj nedir?'], sv: 'Hur löstes problemet? Hur kände sig huvudpersonen? Vilket budskap har berättelsen?',
                  baslaticilar: ['Sonunda…', 'O günden sonra…', 'Artık…'] },
                { ad: 'Başlık', ikon: '🏷️', anahtar: 'baslik', tekSatir: true,
                  sorular: ['Hikâyene merak uyandıran bir başlık bul.'], sv: 'Hitta på en rubrik som gör läsaren nyfiken på din berättelse.', baslaticilar: [] }
              ] },
            { tur: 'kitapYap' }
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
                { ad: 'Hikâyenin yapısı', maddeler: ['Hikâyemin bir başlığı var.', 'Giriş bölümünde kahramanımı, yeri ve zamanı tanıttım.', 'Gelişme bölümünde kahramanımın yaşadığı olayları anlattım.', 'Sonuç bölümünde sorunun nasıl çözüldüğünü anlattım.', 'Sonuç bölümüne hikâyenin verdiği mesajı yazdım.'] },
                { ad: 'Anlam bütünlüğü', maddeler: ['Olayları sırasıyla anlattım.', 'Sıralama sözcükleri kullandım (önce, sonra, bir gün, sonunda…).'] },
                { ad: 'Yazım ve noktalama', maddeler: ['Cümlelerime büyük harfle başladım.', 'Kişi ve yer adlarını büyük harfle yazdım.', 'Cümlelerimin sonuna nokta, soru işareti ya da ünlem koydum.', 'Konuşma cümlelerini tırnak içinde yazdım.', 'Türkçe harfleri (ç, ğ, ı, İ, ö, ş, ü) doğru kullandım.'] },
                { ad: 'Sözcük, görsel ve ses', maddeler: ['Hikâyenin konusuna uygun görseller seçtim.', 'Hikâyeye sesli okuma ekledim.'] }
              ],
              tamamla: ['Hikâyemde en çok beğendiğim bölüm … çünkü …', 'Bir dahaki hikâyemde … daha iyi yapmak istiyorum.'] }
          ]
        }
      ]
    }
  ]
};
