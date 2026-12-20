// Kitabımı yapıyorum: öğrencinin hikâyesinden e-kitap (4. aşama sonu)
window.HY_KITAP = function (kok, veri, cb = {}) {
const $ = s => kok.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kucuk = s => s.toLocaleLowerCase('tr');
kok.innerHTML = `<div class="hk"><div class="bulunan" id="bulunan"></div><div class="duzen"><section><div class="sekmeler" id="sekmeler"></div><div class="sayfa" id="sayfa"></div>
<div class="araclar"><button class="btn b" id="buyut">➕ Büyüt</button><button class="btn b" id="kucult">➖ Küçült</button><button class="btn b" id="aynala">⇋ Ters çevir</button><button class="btn b" id="sil">🗑️ Sil</button><span style="flex:1"></span><button class="btn" id="oku">📖 Kitabımı oku</button></div></section>
<aside class="kart"><div class="ptab" id="ptab"></div><div id="panel"></div></aside></div>
<div class="okuma" id="okumaK"><div class="sayfa" id="okSayfa"></div><div class="alt"><button class="btn b" id="okGeri">◀</button><span id="okNo"></span><button class="btn b" id="okIleri">▶</button><button class="btn" id="okKapat">✕ Kapat</button></div></div></div>`;

// ── Sözlük: kök → tür ve resim. Türkçe ekler için kök, sözcüğün başıyla eşleşir (köpe → köpeğe, köpekler).
const SOZ = [
  // yerler
  ['park', 'yer', 'park'], ['bank', 'yer', 'park'], ['orman', 'yer', 'orman'], ['ağaçlı', 'yer', 'orman'], ['ev', 'yer', 'ev', true], ['oda', 'yer', 'ev'], ['mutfa', 'yer', 'ev'],
  ['okul', 'yer', 'okul'], ['sınıf', 'yer', 'okul'], ['tepe', 'yer', 'tepe'], ['dağ', 'yer', 'tepe'], ['deniz', 'yer', 'deniz'], ['sahil', 'yer', 'deniz'], ['göl', 'yer', 'deniz', true],
  ['çiftli', 'yer', 'ciftlik'], ['köy', 'yer', 'ciftlik', true], ['ahır', 'yer', 'ciftlik'], ['şehir', 'yer', 'sehir'], ['şehr', 'yer', 'sehir'], ['sokak', 'yer', 'sehir'], ['sokağ', 'yer', 'sehir'], ['cadde', 'yer', 'sehir'],
  ['bahçe', 'yer', 'bahce'], ['gökyüz', 'yer', 'gok'], ['bulut', 'yer', 'gok'],
  // hava / zaman
  ['kar', 'hal', 'kar', true], ['karlı', 'hal', 'kar'], ['kış', 'hal', 'kar'], ['yağmur', 'hal', 'yagmur'], ['fırtına', 'hal', 'yagmur'], ['gece', 'hal', 'gece'], ['karardı', 'hal', 'gece'], ['karanlı', 'hal', 'gece'], ['akşam', 'hal', 'gece'],
  ['sonbahar', 'hal', 'sonbahar'], ['yaprak', 'hal', 'sonbahar'], ['sabah', 'hal', 'gunduz'], ['güneş', 'hal', 'gunduz'], ['yaz', 'hal', 'gunduz', true],
  // karakterler
  ['köpe', 'kar', '🐶'], ['kedi', 'kar', '🐱'], ['kuş', 'kar', '🐦'], ['tavşan', 'kar', '🐰'], ['sincap', 'kar', '🐿️'], ['ayı', 'kar', '🐻', true], ['tilki', 'kar', '🦊'], ['at', 'kar', '🐴', true], ['inek', 'kar', '🐮'], ['koyun', 'kar', '🐑'], ['tavuk', 'kar', '🐔'], ['balık', 'kar', '🐟'], ['kelebe', 'kar', '🦋'], ['fare', 'kar', '🐭'], ['kurba', 'kar', '🐸'], ['baykuş', 'kar', '🦉'], ['ördek', 'kar', '🦆'],
  ['dede', 'kar', '👴'], ['nine', 'kar', '👵'], ['anne', 'kar', '👩'], ['baba', 'kar', '👨'], ['öğretmen', 'kar', '🧑‍🏫'], ['çiftçi', 'kar', '👨‍🌾'], ['kardeş', 'kar', '🧒'], ['kız', 'kar', '👧', true], ['çocu', 'kar', '🧒'], ['oğl', 'kar', '👦'], ['arkadaş', 'kar', '🧑'], ['kardan adam', 'kar', '⛄'], ['robot', 'kar', '🤖'], ['ejderha', 'kar', '🐉'], ['peri', 'kar', '🧚'],
  // eşyalar
  ['kızak', 'esya', '🛷'], ['kızağ', 'esya', '🛷'], ['top', 'esya', '⚽', true], ['taş', 'esya', '🪨'], ['ağaç', 'esya', '🌳'], ['ağac', 'esya', '🌳'], ['çiçe', 'esya', '🌸'], ['balon', 'esya', '🎈'], ['kitap', 'esya', '📚'], ['çanta', 'esya', '🎒'], ['anahtar', 'esya', '🗝️'], ['hediye', 'esya', '🎁'], ['pasta', 'esya', '🍰'], ['elma', 'esya', '🍎'], ['bisiklet', 'esya', '🚲'], ['araba', 'esya', '🚗'], ['gemi', 'esya', '⛵'], ['tekne', 'esya', '⛵'], ['uçurtma', 'esya', '🪁'], ['şemsiye', 'esya', '☂️'], ['atkı', 'esya', '🧣'], ['eldiven', 'esya', '🧤'], ['çubu', 'esya', '🪵'], ['ip', 'esya', '🪢', true], ['mektup', 'esya', '✉️'], ['harita', 'esya', '🗺️'], ['sandık', 'esya', '🧰'], ['fener', 'esya', '🔦'], ['oyuncak', 'esya', '🧸'],
  ['kalp', 'esya', '❤️'], ['ağla', 'esya', '😢'], ['üzül', 'esya', '😢'], ['kızdı', 'esya', '😠'], ['kavga', 'esya', '💢'], ['kork', 'esya', '😨'], ['mutlu', 'esya', '😀'], ['havla', 'esya', '💬']
];
const YER_AD = { park: 'Park', orman: 'Orman', ev: 'Ev', okul: 'Okul', tepe: 'Tepe', deniz: 'Deniz', ciftlik: 'Çiftlik', sehir: 'Şehir', bahce: 'Bahçe', gok: 'Gökyüzü' };
const HAL_AD = { gunduz: 'gündüz', gece: 'gece', kar: 'karlı', yagmur: 'yağmurlu', sonbahar: 'sonbahar' };
const HAYVAN = [["img/hayvan/h01.png", "kedi"], ["img/hayvan/h02.png", "köpek"], ["img/hayvan/h03.png", "tavşan"], ["img/hayvan/h04.png", "kuş"], ["img/hayvan/h05.png", "sincap"], ["img/hayvan/h06.png", "keçi"], ["img/hayvan/h07.png", "inek"], ["img/hayvan/h08.png", "koyun"], ["img/hayvan/h09.png", "at"], ["img/hayvan/h10.png", "tavuk"], ["img/hayvan/h11.png", "ördek"], ["img/hayvan/h12.png", "tavuk"], ["img/hayvan/h13.png", "domuz"], ["img/hayvan/h14.png", "kaz"], ["img/hayvan/h15.png", "aslan"], ["img/hayvan/h16.png", "kaplan"], ["img/hayvan/h17.png", "fil"], ["img/hayvan/h18.png", "maymun"], ["img/hayvan/h19.png", "ayı"], ["img/hayvan/h20.png", "tilki"], ["img/hayvan/h21.png", "kurt"], ["img/hayvan/h22.png", "zürafa"], ["img/hayvan/h23.png", "geyik"], ["img/hayvan/h24.png", "uğur böceği"], ["img/hayvan/h25.png", "baykuş"], ["img/hayvan/h26.png", "kaplumbağa"], ["img/hayvan/h27.png", "yunus"], ["img/hayvan/h28.png", "kurbağa"], ["img/hayvan/h29.png", "balina"], ["img/hayvan/h30.png", "bukalemun"], ["img/hayvan/h31.png", "ahtapot"], ["img/hayvan/h32.png", "papağan"], ["img/hayvan/h33.png", "yengeç"], ["img/hayvan/h34.png", "balık"], ["img/hayvan/h35.png", "kelebek"], ["img/hayvan/h36.png", "denizanası"], ["img/hayvan/h37.png", "arı"], ["img/hayvan2/a001.png", "köpek"], ["img/hayvan2/a002.png", "köpek"], ["img/hayvan2/a003.png", "köpek"], ["img/hayvan2/a004.png", "kedi"], ["img/hayvan2/a005.png", "kedi"], ["img/hayvan2/a006.png", "kedi"], ["img/hayvan2/a007.png", "kedi"], ["img/hayvan2/a008.png", "kedi"], ["img/hayvan2/a009.png", "kaplan"], ["img/hayvan2/a010.png", "ayı"], ["img/hayvan2/a011.png", "koala"], ["img/hayvan2/a012.png", "tavşan"], ["img/hayvan2/a013.png", "tavşan"], ["img/hayvan2/a014.png", "maymun"], ["img/hayvan2/a015.png", "maymun"], ["img/hayvan2/a016.png", "maymun"], ["img/hayvan2/a017.png", "fil"], ["img/hayvan2/a018.png", "balina"], ["img/hayvan2/a019.png", "balık"], ["img/hayvan2/a020.png", "köpekbalığı"], ["img/hayvan2/a021.png", "balık"], ["img/hayvan2/a022.png", "köpekbalığı"], ["img/hayvan2/a023.png", "denizatı"], ["img/hayvan2/a024.png", "balina"], ["img/hayvan2/a025.png", "yılan"], ["img/hayvan2/a026.png", "kartal"], ["img/hayvan2/a027.png", "kuş"], ["img/hayvan2/a028.png", "kuş"], ["img/hayvan2/a029.png", "köpekbalığı"], ["img/hayvan2/a030.png", "ejderha"], ["img/hayvan2/a031.png", "tek boynuzlu at"], ["img/hayvan2/a032.png", "dinozor"], ["img/hayvan2/a033.png", "kutup ayısı"], ["img/hayvan2/a034.png", "maymun"], ["img/hayvan2/a035.png", "köpek"], ["img/hayvan2/a036.png", "köpek"], ["img/hayvan2/a037.png", "tavşan"], ["img/hayvan2/a038.png", "geyik"], ["img/hayvan2/a039.png", "deve"], ["img/hayvan2/a040.png", "eşek"], ["img/hayvan2/a041.png", "ceylan"], ["img/hayvan2/a042.png", "tırtıl"], ["img/hayvan2/a043.png", "solucan"], ["img/hayvan2/a044.png", "civciv"], ["img/hayvan2/a045.png", "akrep"], ["img/hayvan2/a046.png", "kedi"], ["img/hayvan2/a047.png", "balık"], ["img/hayvan2/a048.png", "balık"], ["img/hayvan2/a049.png", "penguen"], ["img/hayvan2/a050.png", "penguen"], ["img/hayvan2/a051.png", "penguen"], ["img/hayvan2/a052.png", "penguen"], ["img/hayvan2/a053.png", "penguen"], ["img/hayvan2/a054.png", "baykuş"], ["img/hayvan2/a055.png", "penguen"], ["img/hayvan2/a056.png", "baykuş"], ["img/hayvan2/a057.png", "baykuş"], ["img/hayvan2/a058.png", "baykuş"], ["img/hayvan2/a059.png", "baykuş"], ["img/hayvan2/a060.png", "baykuş"], ["img/hayvan2/a061.png", "kuş"], ["img/hayvan2/a062.png", "tavuk"], ["img/hayvan2/a063.png", "tavuk"], ["img/hayvan2/a064.png", "tavuk"], ["img/hayvan2/a065.png", "ördek"], ["img/hayvan2/a066.png", "ördek"], ["img/hayvan2/a067.png", "kaz"], ["img/hayvan2/a068.png", "devekuşu"], ["img/hayvan2/a069.png", "hindi"], ["img/hayvan2/a070.png", "güvercin"], ["img/hayvan2/a071.png", "martı"], ["img/hayvan2/a072.png", "papağan"], ["img/hayvan2/a073.png", "ördek"], ["img/hayvan2/a074.png", "kuş"], ["img/hayvan2/a075.png", "kelebek"], ["img/hayvan2/a076.png", "kelebek"], ["img/hayvan2/a077.png", "kelebek"], ["img/hayvan2/a078.png", "uğur böceği"], ["img/hayvan2/a079.png", "uğur böceği"], ["img/hayvan2/a080.png", "uğur böceği"], ["img/hayvan2/a081.png", "uğur böceği"], ["img/hayvan2/a082.png", "arı"], ["img/hayvan2/a083.png", "sinek"], ["img/hayvan2/a084.png", "sinek"], ["img/hayvan2/a085.png", "sivrisinek"], ["img/hayvan2/a086.png", "kelebek"], ["img/hayvan2/a087.png", "böcek"], ["img/hayvan2/a088.png", "tırtıl"], ["img/hayvan2/a089.png", "tırtıl"], ["img/hayvan2/a090.png", "solucan"], ["img/hayvan2/a091.png", "kırkayak"], ["img/hayvan2/a092.png", "kırkayak"], ["img/hayvan2/a093.png", "karınca"], ["img/hayvan2/a094.png", "böcek"], ["img/hayvan2/a095.png", "böcek"], ["img/hayvan2/a096.png", "çekirge"], ["img/hayvan2/a097.png", "çekirge"], ["img/hayvan2/a098.png", "örümcek"], ["img/hayvan2/a099.png", "örümcek"], ["img/hayvan2/a100.png", "akrep"], ["img/hayvan2/a101.png", "kirpi"], ["img/hayvan2/a102.png", "kirpi"], ["img/hayvan2/a103.png", "sincap"], ["img/hayvan2/a104.png", "fare"], ["img/hayvan2/a105.png", "fare"], ["img/hayvan2/a106.png", "fare"], ["img/hayvan2/a107.png", "fare"], ["img/hayvan2/a108.png", "fare"], ["img/hayvan2/a109.png", "porsuk"], ["img/hayvan2/a110.png", "porsuk"], ["img/hayvan2/a111.png", "rakun"], ["img/hayvan2/a112.png", "ornitorenk"], ["img/hayvan2/a113.png", "kunduz"], ["img/hayvan2/a114.png", "koala"], ["img/hayvan2/a115.png", "kanguru"], ["img/hayvan2/a116.png", "kanguru"], ["img/hayvan2/a117.png", "zebra"], ["img/hayvan2/a118.png", "zebra"], ["img/hayvan2/a119.png", "kurt"], ["img/hayvan2/a120.png", "tilki"], ["img/hayvan2/a121.png", "kurt"], ["img/hayvan2/a122.png", "geyik"], ["img/hayvan2/a123.png", "geyik"], ["img/hayvan2/a124.png", "koyun"], ["img/hayvan2/a125.png", "koyun"], ["img/hayvan2/a126.png", "keçi"], ["img/hayvan2/a127.png", "lama"], ["img/hayvan2/a128.png", "yılan"], ["img/hayvan2/a129.png", "yılan"], ["img/hayvan2/a130.png", "yılan"], ["img/hayvan2/a131.png", "yılan"], ["img/hayvan2/a132.png", "kertenkele"], ["img/hayvan2/a133.png", "ejderha"], ["img/hayvan2/a134.png", "bukalemun"], ["img/hayvan2/a135.png", "semender"], ["img/hayvan2/a136.png", "kurbağa"], ["img/hayvan2/a137.png", "kurbağa"], ["img/hayvan2/a138.png", "timsah"], ["img/hayvan2/a139.png", "kaplumbağa"], ["img/hayvan2/a140.png", "kaplumbağa"], ["img/hayvan2/a141.png", "suaygırı"], ["img/hayvan2/a142.png", "suaygırı"], ["img/hayvan2/a143.png", "gergedan"], ["img/hayvan2/a144.png", "manda"], ["img/hayvan2/a145.png", "yengeç"], ["img/hayvan2/a146.png", "yengeç"], ["img/hayvan2/a147.png", "böcek"], ["img/hayvan2/a148.png", "yengeç"], ["img/hayvan2/a149.png", "ahtapot"], ["img/hayvan2/a150.png", "deniz canavarı"], ["img/hayvan2/a151.png", "ejderha"], ["img/hayvan2/a152.png", "tek boynuzlu at"]];
const FOTO = [["img/sahne/s04.webp", "Gece", "gece ay yıldız dere nehir orman"], ["img/sahne/s05.webp", "Araba yolculuğu", "araba yolculuk yol"], ["img/sahne/s07.webp", "Ay", "ay uzay astronot dünya"], ["img/sahne/s08.webp", "Bal kabağı", "kabak cadı"], ["img/sahne/s09.webp", "Benzin istasyonu", "benzin araba"], ["img/sahne/s10.webp", "Cami bahçesi", "cami bayram"], ["img/sahne/s11.webp", "Cami", "cami bayram namaz"], ["img/sahne/s12.webp", "Deniz", "deniz dalga kum"], ["img/sahne/s13.webp", "Dere", "dere orman nehir"], ["img/sahne/s14.webp", "Doğa", "orman ağaç doğa"], ["img/sahne/s15.webp", "Ebeveyn odası", "ev oda yatak anne baba"], ["img/sahne/s16.webp", "Eczane", "eczane ilaç hasta"], ["img/sahne/s17.webp", "Evin bahçesi", "bahçe ev"], ["img/sahne/s18.webp", "Fabrika", "fabrika"], ["img/sahne/s19.webp", "Fabrikanın içi", "fabrika makine"], ["img/sahne/s20.webp", "Gemi", "gemi deniz kaptan"], ["img/sahne/s21.webp", "Giyim mağazası", "mağaza elbise alışveriş"], ["img/sahne/s22.webp", "Gökkuşağı ve kır", "gökkuşağı çiçek kır"], ["img/sahne/s23.webp", "Gökyüzü", "gökyüzü bulut uç"], ["img/sahne/s24.webp", "Göl", "göl su"], ["img/sahne/s25.webp", "Güneş doğuyor", "sabah güneş"], ["img/sahne/s26.webp", "Hastane bahçesi", "hastane ambulans"], ["img/sahne/s27.webp", "Hastane odası", "hastane hasta doktor"], ["img/sahne/s28.webp", "Havaalanı", "havaalan uçak"], ["img/sahne/s29.webp", "Uçak", "uçak havaalan yolculuk"], ["img/sahne/s30.webp", "Hayvanat bahçesi", "hayvanat hayvan"], ["img/sahne/s31.webp", "Kafe", "kafe pasta"], ["img/sahne/s32.webp", "Kamp", "kamp çadır ateş"], ["img/sahne/s33.webp", "Karlı dağ", "kar dağ tepe kış"], ["img/sahne/s34.webp", "Kulübe", "kulübe orman"], ["img/sahne/s35.webp", "Kuşlar uçuyor", "kuş gökyüzü"], ["img/sahne/s36.webp", "Köy", "köy"], ["img/sahne/s37.webp", "Kümes", "kümes tavuk civciv yumurta"], ["img/sahne/s38.webp", "Kütüphane", "kütüphane kitap"], ["img/sahne/s39.webp", "Karlı orman", "kar kış orman"], ["img/sahne/s40.webp", "Karlı pencere", "kar kış ev"], ["img/sahne/s41.webp", "Karlı sokak", "kar kış sokak"], ["img/sahne/s42.webp", "Lokanta", "lokanta yemek"], ["img/sahne/s43.webp", "Mağara", "mağara karanlık"], ["img/sahne/s44.webp", "Mutfak", "mutfak ev yemek"], ["img/sahne/s45.webp", "Okul bahçesi", "okul"], ["img/sahne/s46.webp", "Orman", "orman ağaç"], ["img/sahne/s47b.webp", "Oturma odası", "ev oda salon"], ["img/sahne/s48b.webp", "Akşam odası", "ev oda akşam"], ["img/sahne/s49b.webp", "Gece odası", "ev oda gece"], ["img/sahne/s50.webp", "Salon", "ev salon oda"], ["img/sahne/s51.webp", "Oyuncakçı", "oyuncak"], ["img/sahne/s52.webp", "Palmiyeler", "palmiye ada"], ["img/sahne/s53.webp", "Piknik", "piknik park"], ["img/sahne/s54.webp", "Plaj", "plaj deniz kum yaz"], ["img/sahne/s55.webp", "Sahil", "sahil deniz ada"], ["img/sahne/s56.webp", "Tiyatro sahnesi", "tiyatro sahne gösteri"], ["img/sahne/s57.webp", "Sonbahar", "sonbahar yaprak"], ["img/sahne/s58.webp", "Su altı", "deniz balık su"], ["img/sahne/s59.webp", "Balonlar", "balon"], ["img/sahne/s60.webp", "Sıcak hava balonu", "balon"], ["img/sahne/s61.webp", "Sınıf", "sınıf okul öğretmen ders"], ["img/sahne/s64.webp", "Gül", "gül çiçek"], ["img/sahne/s65.webp", "Yılbaşı", "yılbaşı"], ["img/sahne/s66.webp", "Cadı gecesi", "cadı gece ay"], ["img/sahne/s67.webp", "Telesiyej", "kar kayak dağ"], ["img/sahne/s68.webp", "Uzay gemisi", "uzay"], ["img/sahne/s69.webp", "Roket", "roket uzay ay"], ["img/sahne/s70.webp", "Uzay", "uzay gezegen yıldız"], ["img/sahne/s71.webp", "Volkan", "volkan dağ"], ["img/sahne/s72.webp", "Yatak odası", "ev oda yatak"], ["img/sahne/s73.webp", "Yağmurlu akşam", "yağmur şehir akşam"], ["img/sahne/s74.webp", "Yağmurlu pencere", "yağmur ev"], ["img/sahne/s75.webp", "Yağmurlu park", "yağmur park"], ["img/sahne/s76.webp", "Zindan", "zindan karanlık"], ["img/sahne/s77.webp", "Çiftlik", "çiftlik inek ahır"], ["img/sahne/s78.webp", "Çocuk parkı", "park salıncak kaydırak"], ["img/sahne/s79.webp", "Çöl", "çöl kum deve"], ["img/sahne/s80.webp", "Akşam şehir", "şehir akşam"], ["img/sahne/s81.webp", "Gün batımı", "şehir akşam"], ["img/sahne/s82.webp", "Alacakaranlık", "şehir akşam"], ["img/sahne/s83.webp", "Gece şehir", "şehir gece"], ["img/sahne/s84.webp", "Şehir caddesi", "şehir sokak cadde"], ["img/sahne/s85.webp", "Şelale", "şelale su orman"], ["img/sahne/s86.webp", "Lunapark", "lunapark eğlence dönme"], ["img/sahne/s87.webp", "Banyo", "banyo ev yıkan"], ["img/sahne/s88.webp", "Basketbol sahası", "basketbol top saha"], ["img/sahne/s89.webp", "Elma bahçesi", "elma bahçe ağaç"], ["img/sahne/s90.webp", "Futbol sahası", "futbol maç top saha stadyum"], ["img/sahne/s91.webp", "Market", "market alışveriş"], ["img/sahne/s92.webp", "Otobüs", "otobüs yolculuk"], ["img/sahne/s93.webp", "Portakal bahçesi", "portakal bahçe ağaç"], ["img/sahne/s94.webp", "Taksi", "taksi araba şehir"], ["img/sahne/s95.webp", "Otobüs terminali", "terminal otobüs"], ["img/sahne/s96.webp", "Tramvay", "tramvay şehir"], ["img/sahne/s97.webp", "Tren penceresi", "tren yolculuk"], ["img/sahne/s98.webp", "Tren içi", "tren yolculuk"], ["img/sahne/s99.webp", "Tren istasyonu", "tren istasyon"], ["img/sahne/s100.webp", "Vapur", "vapur deniz"], ["img/sahne/s101.webp", "Yılbaşı meydanı", "yılbaşı kar havai"], ["img/sahne/s01.webp", "Mavi desen", "desen"], ["img/sahne/s02.webp", "Gül kurusu desen", "desen"], ["img/sahne/s03.webp", "Pembe desen", "desen"], ["img/sahne/s06.webp", "Mavi kareler", "desen"], ["img/sahne/s62.webp", "Kırmızı desen", "desen"], ["img/sahne/s63.webp", "Pembe benekler", "desen"]];
const fotoSirala = metin => { const w = kucuk(metin).replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  return FOTO.map(f => [f, f[2].split(' ').filter(t => w.some(x => t.length < 4 ? x === t : x.startsWith(t.slice(0, Math.max(4, t.length - 1))))).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const GENEL_ESYA = ['🌳', '🌲', '🌸', '🌷', '🍄', '🪨', '☀️', '🌙', '⭐', '☁️', '❄️', '🌈', '💧', '🏠', '🪑', '⚽', '🎈', '🎁', '📚', '🎒', '🧸', '🍎', '❤️', '💬', '❗', '❓', '😀', '😢', '😠', '😨', '😮'];
const GENEL_KAR = ['👧', '👦', '🧒', '👩', '👨', '👵', '👴', '🐶', '🐱', '🐰', '🐦', '🐿️', '🦊', '🐻', '🐴', '🐮', '🐸', '🦉', '⛄', '🤖', '🧚', '🐉'];

function cozumle(metin) {
  const sozler = kucuk(metin).replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean), tam = ' ' + sozler.join(' ') + ' ';
  const b = { yer: new Set(), hal: new Set(), kar: new Map(), esya: new Map() };
  SOZ.forEach(([kok, tur, deger, tamSoz]) => {
    const var_ = kok.includes(' ') ? (tam.includes(' ' + kok) ? kok : null) : sozler.find(s => tamSoz ? (s === kok || (s.startsWith(kok) && /^(ler|lar|da|de|ta|te|a|e|ı|i|u|ü|ın|in|un|ün|dan|den|la|le|ı?n?da|i?n?de)$/.test(s.slice(kok.length)))) : s.startsWith(kok));
    if (!var_) return;
    if (tur === 'yer' || tur === 'hal') b[tur].add(deger); else if (!b[tur].has(deger)) b[tur].set(deger, var_);
  });
  return b;
}

// ── Sahne üretici: yer × hâl
function sahne(yer, hal) {
  const gok = { gunduz: ['#8fd3ff', '#dff3ff'], gece: ['#1f2a5a', '#3a4a8a'], kar: ['#cfdff0', '#eef5fb'], yagmur: ['#8a9bb0', '#c5d0dc'], sonbahar: ['#ffcf9a', '#fff0d6'] }[hal];
  const zemin = hal === 'kar' ? '#ffffff' : hal === 'sonbahar' ? '#c9a24a' : hal === 'gece' ? '#2f5a3a' : '#8fd16a';
  let g = `<defs><linearGradient id="g${yer}${hal}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gok[0]}"/><stop offset="1" stop-color="${gok[1]}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g${yer}${hal})"/>`;
  if (hal === 'gunduz' || hal === 'sonbahar') g += '<circle cx="345" cy="52" r="26" fill="#ffd84d"/>';
  if (hal === 'gece') g += '<circle cx="335" cy="55" r="24" fill="#fff6c4"/><circle cx="346" cy="48" r="21" fill="#1f2a5a"/>' + [[40, 40], [110, 80], [190, 30], [250, 95], [70, 120], [300, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('');
  if (hal === 'yagmur') g += '<g fill="#7d8597"><ellipse cx="110" cy="50" rx="60" ry="22"/><ellipse cx="290" cy="45" rx="70" ry="24"/></g>';
  const agac = (x, y, s = 1) => `<rect x="${x - 5 * s}" y="${y}" width="${10 * s}" height="${40 * s}" fill="#7a4b2a"/><circle cx="${x}" cy="${y - 6 * s}" r="${26 * s}" fill="${hal === 'sonbahar' ? '#e07a2e' : hal === 'kar' ? '#e6eef5' : '#3f9a3a'}"/>`;
  const cam = (x, y, s = 1) => `<rect x="${x - 4 * s}" y="${y + 40 * s}" width="${8 * s}" height="${18 * s}" fill="#6b4226"/><path d="M${x} ${y - 30 * s} L${x + 28 * s} ${y + 42 * s} H${x - 28 * s}Z" fill="${hal === 'kar' ? '#dfe9f2' : '#2f7d3a'}" stroke="${hal === 'kar' ? '#2f7d3a' : 'none'}" stroke-width="3"/>`;
  const ic = yer === 'ev' || yer === 'okul';
  if (ic) {
    g = `<rect width="400" height="300" fill="${yer === 'ev' ? '#fbe6c8' : '#e9f5e1'}"/><rect x="40" y="40" width="120" height="96" rx="6" fill="url(#gp${hal})" stroke="#fff" stroke-width="8"/><defs><linearGradient id="gp${hal}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gok[0]}"/><stop offset="1" stop-color="${gok[1]}"/></linearGradient></defs><path d="M100 40 V136 M40 88 H160" stroke="#fff" stroke-width="6"/>${hal === 'kar' ? '<g fill="#fff"><circle cx="60" cy="60" r="3"/><circle cx="130" cy="70" r="3"/><circle cx="80" cy="110" r="3"/></g>' : hal === 'gece' ? '<circle cx="130" cy="62" r="9" fill="#fff6c4"/>' : ''}<rect y="225" width="400" height="75" fill="${yer === 'ev' ? '#c98b55' : '#d9b98a'}"/>`;
    g += yer === 'ev' ? '<rect x="230" y="150" width="140" height="75" rx="14" fill="#ee6c2d"/><rect x="238" y="120" width="124" height="44" rx="12" fill="#ff9a5c"/><ellipse cx="200" cy="270" rx="120" ry="14" fill="#7b5cd6" opacity=".5"/>' : '<rect x="200" y="40" width="170" height="100" rx="6" fill="#2d5a45" stroke="#a0643a" stroke-width="8"/><text x="285" y="100" fill="#fff" font-size="28" text-anchor="middle" font-family="Nunito" font-weight="900">A B C</text><rect x="60" y="195" width="90" height="30" fill="#a0643a"/><rect x="240" y="195" width="90" height="30" fill="#a0643a"/>';
    return `<svg viewBox="0 0 400 300">${g}</svg>`;
  }
  const yerler = {
    park: `<rect y="200" width="400" height="100" fill="${zemin}"/><path d="M170 300 Q200 240 260 200" stroke="#e8d3a8" stroke-width="40" fill="none"/><rect x="250" y="205" width="100" height="9" rx="4" fill="#a0643a"/><rect x="258" y="214" width="7" height="24" fill="#7a4b2a"/><rect x="336" y="214" width="7" height="24" fill="#7a4b2a"/>${agac(60, 160)}${agac(130, 175, .7)}`,
    orman: `<rect y="210" width="400" height="90" fill="${zemin}"/>${[30, 100, 170, 240, 310, 380].map((x, i) => cam(x, 150 + i % 2 * 12, 1.1)).join('')}`,
    tepe: `<path d="M0 230 L110 110 L200 190 L290 120 L400 215 V300 H0Z" fill="${hal === 'kar' ? '#fff' : '#7cc45a'}"/><path d="M110 110 L140 145 L92 142Z M290 120 L315 150 L270 148Z" fill="#fff"/>${cam(350, 185, .7)}${cam(40, 190, .6)}`,
    deniz: `<rect y="150" width="400" height="150" fill="${hal === 'gece' ? '#1a3a6a' : '#2f8fdc'}"/><path d="M0 162 Q25 152 50 162 T100 162 T150 162 T200 162 T250 162 T300 162 T350 162 T400 162" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/><path d="M240 300 Q320 225 400 236 V300Z" fill="${hal === 'kar' ? '#fff' : '#f2d08a'}"/>`,
    ciftlik: `<rect y="200" width="400" height="100" fill="${zemin}"/><rect x="230" y="120" width="120" height="90" fill="#c0392b"/><path d="M220 125 L290 75 L360 125Z" fill="#8e2a20"/><rect x="275" y="160" width="30" height="50" fill="#fff"/>${[20, 60, 100, 140, 180].map(x => `<rect x="${x}" y="215" width="6" height="34" fill="#a0643a"/>`).join('')}<rect x="15" y="224" width="175" height="5" fill="#a0643a"/><rect x="15" y="238" width="175" height="5" fill="#a0643a"/>`,
    sehir: `${[[20, 110, 60], [90, 80, 70], [170, 130, 50], [230, 70, 80], [320, 105, 65]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${300 - y}" fill="${['#9aa8c7', '#b9c3dc', '#8794b8', '#a8b4d0', '#95a3c4'][i]}"/>` + Array.from({ length: 4 }, (_, k) => `<rect x="${x + 10}" y="${y + 15 + k * 28}" width="12" height="14" fill="${hal === 'gece' ? '#ffd84d' : '#e6f0ff'}"/><rect x="${x + w - 22}" y="${y + 15 + k * 28}" width="12" height="14" fill="${hal === 'gece' ? '#ffd84d' : '#e6f0ff'}"/>`).join('')).join('')}<rect y="250" width="400" height="50" fill="#5a5f6a"/><path d="M0 275 H400" stroke="#fff" stroke-width="4" stroke-dasharray="24 18"/>`,
    bahce: `<rect y="195" width="400" height="105" fill="${zemin}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 46}" y="170" width="10" height="45" rx="3" fill="#fff"/>`).join('')}<rect x="0" y="182" width="400" height="6" fill="#fff"/>${hal === 'kar' ? '' : [40, 90, 150, 210, 270, 330].map((x, i) => `<rect x="${x}" y="235" width="3" height="20" fill="#3f9a3a"/><circle cx="${x + 1}" cy="232" r="8" fill="${['#ff6b9a', '#ffd84d', '#ff8a3d', '#b86bff', '#ff6b6b', '#6bc8ff'][i]}"/>`).join('')}`,
    gok: `${[[80, 120], [240, 90], [160, 210], [330, 200]].map(([x, y]) => `<g fill="${hal === 'gece' ? '#4a5a9a' : '#fff'}"><ellipse cx="${x}" cy="${y}" rx="48" ry="19"/><ellipse cx="${x + 26}" cy="${y - 11}" rx="28" ry="19"/></g>`).join('')}`
  };
  g += yerler[yer] || yerler.park;
  if (hal === 'kar') g += Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 260}" r="${2 + i % 3}" fill="#fff"/>`).join('');
  if (hal === 'yagmur') g += Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 53) % 400} ${70 + (i * 37) % 200} l-6 14" stroke="#cfe3ff" stroke-width="2.5" stroke-linecap="round"/>`).join('');
  if (hal === 'sonbahar') g += Array.from({ length: 12 }, (_, i) => `<ellipse cx="${(i * 71) % 400}" cy="${100 + (i * 29) % 180}" rx="5" ry="3" fill="${i % 2 ? '#e07a2e' : '#c94b2a'}" transform="rotate(${i * 30} ${(i * 71) % 400} ${100 + (i * 29) % 180})"/>`).join('');
  return `<svg viewBox="0 0 400 300">${g}</svg>`;
}
function onSahne(b) {
  const yerler = [...b.yer], haller = [...b.hal].filter(h => h !== 'gunduz'), tumYer = Object.keys(YER_AD), tumHal = Object.keys(HAL_AD), sec = [], ekle = (y, h) => { if (sec.length < 10 && !sec.some(s => s.y === y && s.h === h)) sec.push({ y, h }); };
  yerler.forEach(y => haller.forEach(h => ekle(y, h)));            // metindeki yer + metindeki hava
  yerler.forEach(y => ekle(y, 'gunduz'));                          // metindeki yer, gündüz
  yerler.forEach(y => tumHal.forEach(h => ekle(y, h)));            // metindeki yerin diğer hâlleri
  haller.forEach(h => tumYer.forEach(y => ekle(y, h)));            // metindeki hava, başka yerler
  tumYer.forEach(y => ekle(y, 'gunduz'));
  return sec;
}

// ── Karakter tasarımcısı
const SECENEK = {
  boy: [['cocuk', 'Küçük'], ['genc', 'Büyük'], ['yasli', 'Yaşlı']],
  ten: ['#ffe0c7', '#f3c29b', '#d9a066', '#a86b3c', '#6b4226'],
  sac: [['kisa', 'Kısa'], ['uzun', 'Uzun'], ['orgu', 'Örgülü'], ['kivircik', 'Kıvırcık'], ['kel', 'Kel']],
  sacRenk: [['#f2c94c', 'Sarı'], ['#d35400', 'Kızıl'], ['#2b1d14', 'Siyah'], ['#7a4b2a', 'Kahverengi'], ['#d9d9d9', 'Beyaz']],
  yuz: [['gozluk', '👓 Gözlük'], ['biyik', 'Bıyık'], ['sakal', 'Sakal'], ['cil', 'Çil']],
  ifade: [['mutlu', '😀'], ['uzgun', '😢'], ['korkmus', '😨'], ['saskin', '😮'], ['kizgin', '😠']],
  kiyafet: ['#e5534b', '#3a86ff', '#2fb36d', '#ffc93c', '#7b5cd6', '#ee6c2d', '#1e3a34'],
  aksesuar: [['sapka', '🎩 Şapka'], ['bere', 'Bere'], ['atki', 'Atkı'], ['canta', 'Çanta']]
};
let K = { boy: 'cocuk', ten: '#f3c29b', sac: 'kisa', sacRenk: '#d35400', yuz: new Set(['cil']), ifade: 'mutlu', kiyafet: '#3a86ff', aksesuar: new Set(['atki']) };
function karakterSVG(k) {
  const s = k.boy === 'cocuk' ? .82 : 1, sr = k.boy === 'yasli' ? '#d9d9d9' : k.sacRenk, ty = k.boy === 'cocuk' ? 14 : 0;
  const govde = `<path d="M30 ${120} Q30 90 60 88 Q90 90 90 120 V150 H30Z" fill="${k.kiyafet}"/><rect x="36" y="150" width="18" height="26" rx="6" fill="#3a3f55"/><rect x="66" y="150" width="18" height="26" rx="6" fill="#3a3f55"/><rect x="33" y="172" width="23" height="9" rx="4" fill="#1e1e1e"/><rect x="64" y="172" width="23" height="9" rx="4" fill="#1e1e1e"/><circle cx="26" cy="122" r="7" fill="${k.ten}"/><circle cx="94" cy="122" r="7" fill="${k.ten}"/>`;
  let sacArka = '', sacOn = '';
  if (k.sac === 'uzun') sacArka = `<path d="M30 52 Q28 100 40 104 H80 Q92 100 90 52Z" fill="${sr}"/>`;
  if (k.sac === 'orgu') sacArka = `<path d="M33 60 Q24 95 30 108" stroke="${sr}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M87 60 Q96 95 90 108" stroke="${sr}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="30" cy="110" r="5" fill="#e5534b"/><circle cx="90" cy="110" r="5" fill="#e5534b"/>`;
  if (k.sac !== 'kel') sacOn = k.sac === 'kivircik' ? [36, 46, 56, 66, 76, 84].map((x, i) => `<circle cx="${x}" cy="${36 + (i % 2) * 4}" r="10" fill="${sr}"/>`).join('') : `<path d="M32 58 Q30 26 60 24 Q90 26 88 58 Q78 40 60 42 Q42 40 32 58Z" fill="${sr}"/>`;
  else if (k.boy === 'yasli') sacOn = `<path d="M32 60 Q34 50 38 54 M88 60 Q86 50 82 54" stroke="#d9d9d9" stroke-width="6" fill="none"/>`;
  const goz = { mutlu: '<circle cx="50" cy="58" r="3.5" fill="#1e1e1e"/><circle cx="70" cy="58" r="3.5" fill="#1e1e1e"/>', uzgun: '<circle cx="50" cy="59" r="3.5" fill="#1e1e1e"/><circle cx="70" cy="59" r="3.5" fill="#1e1e1e"/><path d="M44 51 L54 54 M76 51 L66 54" stroke="#1e1e1e" stroke-width="2"/><path d="M48 64 q-2 6 0 8" stroke="#6bc8ff" stroke-width="3" fill="none"/>', korkmus: '<circle cx="50" cy="58" r="5" fill="#fff" stroke="#1e1e1e" stroke-width="2"/><circle cx="70" cy="58" r="5" fill="#fff" stroke="#1e1e1e" stroke-width="2"/><circle cx="50" cy="58" r="2" fill="#1e1e1e"/><circle cx="70" cy="58" r="2" fill="#1e1e1e"/>', saskin: '<circle cx="50" cy="58" r="4.5" fill="#1e1e1e"/><circle cx="70" cy="58" r="4.5" fill="#1e1e1e"/>', kizgin: '<circle cx="50" cy="59" r="3.5" fill="#1e1e1e"/><circle cx="70" cy="59" r="3.5" fill="#1e1e1e"/><path d="M43 51 L55 55 M77 51 L65 55" stroke="#1e1e1e" stroke-width="3"/>' }[k.ifade];
  const agiz = { mutlu: '<path d="M52 70 Q60 78 68 70" stroke="#8a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>', uzgun: '<path d="M52 75 Q60 68 68 75" stroke="#8a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>', korkmus: '<ellipse cx="60" cy="73" rx="5" ry="4" fill="#8a2a2a"/>', saskin: '<circle cx="60" cy="73" r="5" fill="#8a2a2a"/>', kizgin: '<path d="M52 74 H68" stroke="#8a2a2a" stroke-width="3" stroke-linecap="round"/>' }[k.ifade];
  let yuz = '';
  if (k.boy === 'yasli') yuz += '<path d="M44 50 q6-3 12 0 M64 50 q6-3 12 0" stroke="#b07a55" stroke-width="1.5" fill="none"/>';
  if (k.yuz.has('cil')) yuz += [[46, 66], [50, 68], [72, 66], [69, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#b0663a"/>`).join('');
  if (k.yuz.has('sakal')) yuz += `<path d="M38 66 Q40 92 60 94 Q80 92 82 66 Q74 82 60 82 Q46 82 38 66Z" fill="${sr}"/>`;
  if (k.yuz.has('biyik')) yuz += `<path d="M48 69 Q54 64 60 68 Q66 64 72 69 Q66 72 60 70 Q54 72 48 69Z" fill="${sr}"/>`;
  if (k.yuz.has('gozluk')) yuz += '<circle cx="50" cy="58" r="8" fill="none" stroke="#1e3a34" stroke-width="2.5"/><circle cx="70" cy="58" r="8" fill="none" stroke="#1e3a34" stroke-width="2.5"/><path d="M58 58 H62" stroke="#1e3a34" stroke-width="2.5"/>';
  let aks = '';
  if (k.aksesuar.has('atki')) aks += '<path d="M40 88 Q60 98 80 88 V96 Q60 106 40 96Z" fill="#e5534b"/><rect x="66" y="94" width="9" height="22" rx="3" fill="#e5534b"/>';
  if (k.aksesuar.has('canta')) aks += '<rect x="84" y="104" width="16" height="22" rx="5" fill="#a0643a"/>';
  if (k.aksesuar.has('sapka')) aks += '<rect x="30" y="30" width="60" height="7" rx="3" fill="#1e1e1e"/><rect x="40" y="6" width="40" height="27" rx="4" fill="#1e1e1e"/><rect x="40" y="26" width="40" height="5" fill="#e5534b"/>';
  if (k.aksesuar.has('bere')) aks += '<path d="M32 46 Q32 20 60 18 Q88 20 88 46Z" fill="#7b5cd6"/><circle cx="60" cy="16" r="6" fill="#fff"/>';
  return `<svg viewBox="0 0 120 190" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${60 - 60 * s} ${ty + 190 - 190 * s}) scale(${s})">${sacArka}${govde}<circle cx="60" cy="60" r="28" fill="${k.ten}"/>${sacOn}${goz}${agiz}${yuz}${aks}</g></svg>`;
}
const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

// ── Kitap
let SAYFALAR = [], p = 0, secili = null, ptab = 'sahne', BUL = null, tasarimlar = [];
const cumle = t => (t.match(/[^.!?…]+[.!?…]+[”"]?|[^.!?…]+$/g) || []).map(x => x.trim()).filter(Boolean);
function kitapYap() {
  const gel = cumle(veri.gelisme || ''), parca = [];
  const n = gel.length <= 3 ? gel.length : gel.length <= 6 ? 2 : 3;
  for (let i = 0; i < gel.length; i += Math.max(1, n)) parca.push(gel.slice(i, i + Math.max(1, n)).join(' '));
  BUL = cozumle([veri.baslik, veri.giris, veri.gelisme, veri.sonuc].join(' '));
  const sahneler = onSahne(BUL);
  const yeni = [{ ad: '📕 Kapak', kapak: true, baslik: veri.baslik, yazar: veri.yazar }, { ad: '🏠 Giriş', metin: veri.giris },
    ...parca.map((m, i) => ({ ad: `🌋 Gelişme ${parca.length > 1 ? i + 1 : ''}`, metin: m })), { ad: '🌈 Sonuç', metin: veri.sonuc }];
  const tumFoto = fotoSirala([veri.baslik, veri.giris, veri.gelisme, veri.sonuc].join(' '));
  yeni.forEach((s, i) => { const f = fotoSirala(s.metin || s.baslik || '')[0] || tumFoto[0]; s.sahne = f ? { r: f[0] } : (sahneler[Math.min(i, sahneler.length - 1)] || { y: 'park', h: 'gunduz' }); s.cik = []; });
  const k = veri.kayit;
  if (k && k.sayfalar && k.sayfalar.length === yeni.length) { yeni.forEach((s, i) => { s.sahne = k.sayfalar[i].sahne || s.sahne; s.cik = k.sayfalar[i].cik || []; }); tasarimlar = k.tasarimlar || []; }
  else { const ilk = [...BUL.kar.keys()][0]; if (ilk) yeni[0].cik.push({ e: ilk, x: 50, y: 66, s: 18 }); }
  SAYFALAR = yeni;
  $('#bulunan').innerHTML = `🔎 <b>Hikâyende bulduklarım:</b> ${[...BUL.yer].map(y => `<span>📍 ${YER_AD[y]}</span>`).join('')}${[...BUL.hal].map(h => `<span>🌦️ ${HAL_AD[h]}</span>`).join('')}${[...BUL.kar.entries()].map(([e, k]) => `<span>${e} ${k}</span>`).join('')}${[...BUL.esya.entries()].map(([e, k]) => `<span>${e} ${k}</span>`).join('')}<br><small class="not">Kitabın ${SAYFALAR.length} sayfa oldu: kapak, giriş, ${parca.length} gelişme sayfası ve sonuç. Her sayfaya sahne seç; karakter ve eşya ekle.</small>`;
  p = 0; secili = null; ciz(); panel();
}
const kaydet = () => { if (cb.kaydet) cb.kaydet({ sayfalar: SAYFALAR.map(s => ({ sahne: s.sahne, cik: s.cik })), tasarimlar }); };
function sayfaHTML(s, duzen) {
  const cik = s.cik.map((c, i) => `<div class="cik ${duzen && secili === i ? 'sec' : ''}" data-i="${i}" style="left:${c.x}%;top:${c.y}%;${c.img ? `width:${c.s}cqw;height:${c.s * (c.h ? 1 : 1.58)}cqw` : `font-size:${c.s}cqw`};transform:translate(-50%,-50%) scaleX(${c.f ? -1 : 1})">${c.img ? `<img src="${c.img}" alt="">` : c.e}${duzen && secili === i ? '<span class="tut"></span>' : ''}</div>`).join('');
  const yazi = s.kapak ? `<div class="kapakYazi"><h1>${esc(s.baslik)}</h1><p>Yazan: ${esc(s.yazar)}</p></div>` : `<div class="metin">${esc(s.metin)}</div>`;
  return `<div class="arka">${s.sahne.r ? `<img src="${s.sahne.r}" alt="">` : sahne(s.sahne.y, s.sahne.h)}</div>${cik}${yazi}`;
}
function ciz() {
  $('#sekmeler').innerHTML = SAYFALAR.map((s, i) => `<button class="sekme ${i === p ? 'simdi' : ''}" data-i="${i}">${s.ad}</button>`).join('');
  kok.querySelectorAll('.sekme').forEach(b => b.onclick = () => { p = +b.dataset.i; secili = null; ciz(); if (ptab === 'sahne') panel(); });
  $('#sayfa').innerHTML = sayfaHTML(SAYFALAR[p], true);
  kok.querySelectorAll('#sayfa .cik').forEach(el => el.onpointerdown = e => {
    e.preventDefault();
    if (e.target.classList.contains('tut')) {
      const c = SAYFALAR[p].cik[+el.dataset.i], r = $('#sayfa').getBoundingClientRect(), mx = r.left + c.x / 100 * r.width, my = r.top + c.y / 100 * r.height;
      const d0 = Math.hypot(e.clientX - mx, e.clientY - my) || 1, s0 = c.s;
      const boyut = ev => { c.s = Math.max(4, Math.min(70, s0 * Math.hypot(ev.clientX - mx, ev.clientY - my) / d0)); el.style[c.img ? 'width' : 'fontSize'] = c.s + 'cqw'; if (c.img) el.style.height = c.s * (c.h ? 1 : 1.58) + 'cqw'; };
      const bitir = () => { removeEventListener('pointermove', boyut); removeEventListener('pointerup', bitir); kaydet(); };
      addEventListener('pointermove', boyut); addEventListener('pointerup', bitir); return;
    }
    secili = +el.dataset.i; kok.querySelectorAll('#sayfa .cik').forEach(x => { x.classList.toggle('sec', x === el); const t = x.querySelector('.tut'); if (t && x !== el) t.remove(); }); if (!el.querySelector('.tut')) el.insertAdjacentHTML('beforeend', '<span class="tut"></span>');
    const r = $('#sayfa').getBoundingClientRect(), c = SAYFALAR[p].cik[secili];
    const tasi = ev => { c.x = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); c.y = Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100)); el.style.left = c.x + '%'; el.style.top = c.y + '%'; };
    const bit = () => { removeEventListener('pointermove', tasi); removeEventListener('pointerup', bit); kaydet(); };
    addEventListener('pointermove', tasi); addEventListener('pointerup', bit);
  });
  kaydet();
}
const ekleCik = c => { SAYFALAR[p].cik.push({ x: 50, y: 48, ...c }); secili = SAYFALAR[p].cik.length - 1; ciz(); };
function panel() {
  const T = [['sahne', '🖼️ Sahneler'], ['kar', '🦸 Karakterler'], ['hayvan', '🐾 Hayvanlar'], ['esya', '🎒 Eşyalar'], ['tasarla', '🎨 Tasarla']];
  $('#ptab').innerHTML = T.map(([k, a]) => `<button class="${ptab === k ? 'sec' : ''}" data-k="${k}">${a}</button>`).join('');
  kok.querySelectorAll('#ptab button').forEach(b => b.onclick = () => { ptab = b.dataset.k; panel(); });
  const P = $('#panel');
  if (ptab === 'sahne') {
    const S = onSahne(BUL), sayfaM = SAYFALAR[p].metin || SAYFALAR[p].baslik || '', uy = [...new Set([...fotoSirala(sayfaM), ...fotoSirala(SAYFALAR.map(x => x.metin || x.baslik || '').join(' '))])];
    const fb = f => `<button data-f="${f[0]}" class="${SAYFALAR[p].sahne.r === f[0] ? 'secS' : ''}"><img class="fs" src="${f[0]}" alt="" loading="lazy"><small>${esc(f[1])}</small></button>`;
    const ciz2 = q => { const qq = kucuk(q || '').trim(), tum = qq ? FOTO.filter(f => kucuk(f[1] + ' ' + f[2]).includes(qq)) : FOTO;
      P.innerHTML = `${uy.length ? `<div class="bas">⭐ Hikâyene uygun sahneler</div><div class="izgara">${uy.map(fb).join('')}</div>` : ''}
        <div class="bas">🖼️ Bütün sahneler (${FOTO.length})</div><input class="ara" id="sahneAra" placeholder="🔍 Ara: orman, kar, okul, deniz…" value="${esc(q || '')}">
        <div class="izgara">${tum.length ? tum.map(fb).join('') : '<p class="not">Bulunamadı.</p>'}</div>
        <div class="bas">✏️ Çizilmiş sahneler</div><div class="izgara">${S.map((s, i) => `<button data-i="${i}">${sahne(s.y, s.h)}<small>${YER_AD[s.y]} · ${HAL_AD[s.h]}</small></button>`).join('')}</div>`;
      P.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { SAYFALAR[p].sahne = S[+b.dataset.i]; ciz(); });
      P.querySelectorAll('button[data-f]').forEach(b => b.onclick = () => { SAYFALAR[p].sahne = { r: b.dataset.f }; ciz(); ciz2($('#sahneAra').value); });
      const ar = $('#sahneAra'); ar.oninput = () => { const v = ar.value; ciz2(v); const y = $('#sahneAra'); y.focus(); y.setSelectionRange(v.length, v.length); }; };
    ciz2('');
  } else if (ptab === 'hayvan') {
    const metin = kucuk(SAYFALAR.map(x => x.metin || x.baslik || '').join(' ')), ilk = HAYVAN.filter(h => metin.includes(h[1].slice(0, 4))), son = HAYVAN.filter(h => !ilk.includes(h));
    P.innerHTML = `<div class="bas">🐾 Hayvanlar (${HAYVAN.length})</div><input class="ara" id="hAra" placeholder="🔍 Ara: köpek, kuş, balık…"><div class="izgara k" id="hIz"></div>`;
    const doldur = q => { const qq = kucuk(q).trim(), l = qq ? HAYVAN.filter(h => h[1].includes(qq)) : [...ilk, ...son];
      $('#hIz').innerHTML = l.length ? l.map(h => `<button data-h="${h[0]}" title="${h[1]}"><img class="hy" src="${h[0]}" alt="${h[1]}" loading="lazy"></button>`).join('') : '<p class="not">Bulunamadı.</p>';
      P.querySelectorAll('[data-h]').forEach(b => b.onclick = () => ekleCik({ img: b.dataset.h, s: 18, h: 1 })); };
    $('#hAra').oninput = e => doldur(e.target.value); doldur('');
  } else if (ptab === 'kar' || ptab === 'esya') {
    const bul = [...BUL[ptab].keys()], genel = (ptab === 'kar' ? GENEL_KAR : GENEL_ESYA).filter(e => !bul.includes(e));
    P.innerHTML = (ptab === 'kar' && tasarimlar.length ? `<div class="bas">🎨 Senin tasarladıkların</div><div class="izgara k">${tasarimlar.map((t, i) => `<button data-t="${i}"><img src="${t}" alt=""></button>`).join('')}</div>` : '') +
      '' + `<div class="bas">⭐ Hikâyende geçenler</div><div class="izgara k">${bul.length ? bul.map(e => `<button data-e="${e}">${e}</button>`).join('') : '<p class="not">Bulamadım.</p>'}</div><div class="bas">Diğerleri</div><div class="izgara k">${genel.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>`;
    P.querySelectorAll('[data-e]').forEach(b => b.onclick = () => ekleCik({ e: b.dataset.e, s: 13 }));
    P.querySelectorAll('[data-h]').forEach(b => b.onclick = () => ekleCik({ img: b.dataset.h, s: 18, h: 1 }));
    P.querySelectorAll('[data-t]').forEach(b => b.onclick = () => ekleCik({ img: tasarimlar[+b.dataset.t], s: 13 }));
  } else tasarla();
}
function tasarla() {
  const satir = (ad, anahtar, coklu, renk) => `<div class="sec-satir"><b>${ad}</b>${SECENEK[anahtar].map(o => { const v = Array.isArray(o) ? o[0] : o, et = Array.isArray(o) ? o[1] : '', aktif = coklu ? K[anahtar].has(v) : K[anahtar] === v; return renk ? `<button class="renk ${aktif ? 'sec' : ''}" style="background:${v}" data-a="${anahtar}" data-v="${v}" title="${et}"></button>` : `<button class="${aktif ? 'sec' : ''}" data-a="${anahtar}" data-v="${v}">${et}</button>`; }).join('')}</div>`;
  $('#panel').innerHTML = `<div class="bas">Kendi kahramanını tasarla</div><div class="tas"><div class="onz">${karakterSVG(K)}</div><div>
    ${satir('Boy', 'boy')}${satir('Ten rengi', 'ten', false, true)}${satir('Saç', 'sac')}${satir('Saç rengi', 'sacRenk', false, true)}${satir('Yüz', 'yuz', true)}${satir('İfade', 'ifade')}${satir('Kıyafet rengi', 'kiyafet', false, true)}${satir('Aksesuar', 'aksesuar', true)}
    </div></div><p style="margin:10px 0 0"><button class="btn" id="kaydetK" style="width:100%">➕ Kahramanımı sayfaya ekle</button></p>`;
  $('#panel').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a, v = b.dataset.v; if (K[a] instanceof Set) { K[a].has(v) ? K[a].delete(v) : K[a].add(v); } else K[a] = v; tasarla(); });
  $('#kaydetK').onclick = () => { const u = svgUrl(karakterSVG(K)); tasarimlar.push(u); ekleCik({ img: u, s: 20, x: 70, y: 55 }); };
}
const sec = f => { if (secili === null) return; f(SAYFALAR[p].cik[secili]); ciz(); };
$('#buyut').onclick = () => sec(c => c.s = Math.min(60, c.s * 1.2)); $('#kucult').onclick = () => sec(c => c.s = Math.max(4, c.s / 1.2));
$('#aynala').onclick = () => sec(c => c.f = !c.f); $('#sil').onclick = () => { if (secili === null) return; SAYFALAR[p].cik.splice(secili, 1); secili = null; ciz(); };
let o = 0;
function okCiz() {
  const s = SAYFALAR[o], k = $('#okSayfa'); k.innerHTML = sayfaHTML(s, false); k.style.animation = 'none'; void k.offsetWidth; k.style.animation = '';
  $('#okNo').textContent = `${o + 1} / ${SAYFALAR.length}`;
  cb.konus && cb.konus(s.kapak ? `${s.baslik}. Yazan: ${s.yazar}` : s.metin);
}
$('#oku').onclick = () => { if (cb.okundu) cb.okundu(); o = 0; $('#okumaK').classList.add('acik'); okCiz(); };
$('#okGeri').onclick = () => { if (o > 0) { o--; okCiz(); } }; $('#okIleri').onclick = () => { if (o < SAYFALAR.length - 1) { o++; okCiz(); } };
$('#okKapat').onclick = () => { $('#okumaK').classList.remove('acik'); cb.sustur && cb.sustur(); };
kitapYap();
};
