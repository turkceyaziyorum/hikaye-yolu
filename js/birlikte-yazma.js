// 3. aşama: Yazbot ile birlikte yazma (onizleme/birlikte-yazma.js'ten taşındı).
// Kız ve yere düşen çocuk için yer, olay, zaman ve cümleler BİRLİKTE YAZMA/Kitap1.xlsx'e dayanır.
// Seçim sırası: kahraman → yer → olay → zaman. Olaylar ve zamanlar seçilen yere bağlıdır.
// bitti.bar: uygulamanın alt düğmesi; bitti.kaydet(kayit): hikâye hazır olunca çağrılır; bitti.devam: sonraki ekrana geçer.
function birlikteYazmaBaslat(g, bitti) {
  g.innerHTML = `<div class="bw">
  <div class="adimlar" id="adimlar"></div>
  <div class="serit" id="serit"></div>
  <div class="destek"><b id="dBaslik"></b>
    <div class="cubuk"><i class="y" id="dY"></i><i class="o" id="dO"></i></div>
    <small><span>🤖 Yazbot</span><span>Sen ✏️</span></small></div>
  <div class="sahne"><div class="robot">🤖<small>Yazbot</small></div><div class="dusunce" id="dusunce"></div></div>
  <div class="sayfa" id="sayfa"><h4>📖 HİKÂYEMİZ</h4></div>
  <div class="lejant"><span><i style="background:#e3efff"></i>Yazbot'un cümleleri</span><span><i style="background:#ffe6d3"></i>Senin cümlelerin</span></div>
  <div id="sira"></div></div>`;
const $ = s => g.querySelector(s);
const bekle = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const buyuk = t => t.charAt(0).toLocaleUpperCase('tr') + t.slice(1);

// Bir olayın giriş ve gelişmesi parçalardan oluşur: { y } Yazbot'un yazdığı, { s } öğrencinin yazdığı (s: alanın başlangıcı).
// Yer tutucular: {Ad} {Ad’a} {Ad de} {zaman} {Zaman}. zamanCumle: kartta görünenden farklı cümle biçimi.
const KARAKTER = [
  { id: 'kiz', ad: 'Neşeli kız', resim: 'img/kahraman/kiz.webp', kim: 'Bu kız', yerler: [
    { ad: 'Çocuk parkı', zamanlar: ['Bir pazar günü', 'Güneşli bir yaz günü', 'Bir gün okuldan sonra'], olaylar: [
      { ad: 'Kahramanın oyuncağını paylaşmaması',
        giris: [{ y: '{Ad} adında bencil bir kız varmış. Arkadaşlarıyla eşyalarını paylaşmazmış.' }, { s: 'Bu kız ' }, { y: '{Zaman} {Ad} parka gitmiş. Oyuncak bebeğini de yanında götürmüş.' }],
        gelisme: [{ y: 'Parkta arkadaşı bebekle oynamak istemiş. {Ad} “Hayır, o benim!” demiş.' }, { s: 'Arkadaşı ' }] },
      { ad: 'Kahramanın pamuk şeker yemek istemesi',
        giris: [{ y: '{Ad} adında çok neşeli bir kız varmış.' }, { s: 'Bu kız ' }, { y: '{Zaman} {Ad} parka gitmiş. Arkadaşlarıyla oyun oynuyormuş. Parka pamuk şekerci gelmiş. Bütün çocuklar pamuk şekercinin etrafına toplanmış.' }],
        gelisme: [{ y: '{Ad de} pamuk şeker almak istemiş. Hemen eve koşmuş. Annesinden para almış ve koşarak parka geri gelmiş.' }, { s: 'Ama ' }] } ] },
    { ad: 'Okul', zamanlar: ['Bir pazartesi günü', 'Günlerden bir gün', 'Okuma bayramında'], olaylar: [
      { ad: 'Kahramanın ödevini yapmaması',
        giris: [{ y: 'Bir zamanlar {Ad} adında unutkan bir kız varmış. Sorumluluklarını zamanında yerine getirmezmiş.' }, { s: 'Bu kız ' }, { y: '{Zaman} okula gelmiş. Dersin sonunda öğretmen öğrencilerin ödevlerini toplamaya başlamış.' }],
        gelisme: [{ y: '{Ad} o anda ödevini yapmadığını hatırlamış. Öğretmeni ödevini getirmesini istemiş.' }, { s: 'Ama ' }] },
      { ad: 'Kahramanın okuma yarışması için heyecanlanması',
        giris: [{ y: 'Bir zamanlar {Ad} adında utangaç bir kız varmış. Kitap okumayı çok severmiş.' }, { s: 'Bu kız ' }, { y: '{Zaman} okulda hızlı okuma yarışması düzenlenmiş. {Ad} yarışmaya katılmak istememiş. Ama öğretmeni bu isteğini kabul etmemiş.' }],
        gelisme: [{ y: 'Çok korktuğu o gün gelmiş. Yarışma başlamış. Sıra {Ad’a} gelmiş. Adı söylenince kalbi hızla atmış.' }, { s: '' }] } ] },
    { ad: 'Hayvan barınağı', zamanlar: ['Bir ilkbahar günü', 'Bir hafta sonu', 'Dünya Hayvanları Koruma Günü'], zamanCumle: [, , 'Dünya Hayvanları Koruma Günü’nde'], olaylar: [
      { ad: 'Kahramanın kaybolması',
        giris: [{ y: 'Bir zamanlar {Ad} adında sevimli bir kız varmış. Tavşanları çok severmiş.' }, { s: 'Bu kız ' }, { y: '{Zaman} sınıfıyla hayvan barınağına gitmiş.' }],
        gelisme: [{ y: 'Barınaktaki tavşanları görmüş. Arkadaşlarından ayrılmış ve hemen tavşanların yanına gitmiş. Arkadaşları yollarına devam etmiş.' }, { s: '' }] },
      { ad: 'Kahramanın köpeklerden korkması',
        giris: [{ y: 'Bir zamanlar {Ad} adında bir kız varmış. Bu kız köpeklerden çok korkarmış.' }, { s: 'Bu kız ' }, { y: '{Zaman} sınıf gezisi düzenlenmiş. {Ad} arkadaşıyla hayvan barınağına gitmiş.' }],
        gelisme: [{ y: 'Barınaktaki tavşanları beslemeye başlamışlar. Bir anda kocaman bir köpek {Ad’a} doğru koşmaya başlamış.' }, { s: '' }] } ] } ] },
  { id: 'cocuk', ad: 'Yere düşen çocuk', resim: 'img/kahraman/cocuk.webp', kim: 'Bu çocuk', yerler: [
    { ad: 'Futbol sahası', zamanlar: ['Bir cumartesi günü', 'Yağmurlu bir gün', 'Bir gün okuldan sonra'], olaylar: [
      { ad: 'Kahramanın ayağının kayması',
        giris: [{ y: 'Bir zamanlar {Ad} adında sporcu bir çocuk varmış. Futbol oynamayı çok severmiş.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} {Ad} arkadaşlarıyla futbol sahasına gitmiş. Maç başlamış.' }],
        gelisme: [{ y: '{Ad} topu kapmış ve kaleye doğru koşmaya başlamış.' }, { s: '' }] },
      { ad: 'Kahramanın futbol seçmelerinde düşmesi',
        giris: [{ y: 'Bir zamanlar {Ad} adında çok başarılı bir sporcu çocuk varmış. Hayali kaleci olmakmış.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} futbol sahasında kaleci seçmeleri yapılıyormuş. Sıra ona gelmiş.' }, { y: '{Ad} kaleye geçmiş.', yeniP: true, dus: 'Şimdi kahramanımızı kaleye geçireyim.' }],
        gelisme: [{ y: 'Rakip kaleye sert bir şut atmış.' }, { s: '{Ad} ' }] } ] },
    { ad: 'Okul bahçesi', zamanlar: ['Bir pazartesi günü', 'Günlerden bir gün', 'Karlı bir kış günü'], olaylar: [
      { ad: 'Kahramanın oynarken düşmesi',
        giris: [{ y: 'Bir zamanlar {Ad} adında hareketli bir çocuk varmış. Arkadaşlarıyla hep yakalamaca oynarmış.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} {Ad} teneffüste arkadaşlarıyla yakalamaca oynamaya başlamış.' }],
        gelisme: [{ y: 'Bir arkadaşı onu yakalamak için koşmuş ve onu itmiş.' }, { s: '' }] },
      { ad: 'Kahramanın buzda kayması',
        giris: [{ y: 'Bir zamanlar {Ad} adında aceleci bir çocuk varmış. Her yere koşarak gidermiş.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} {Ad} okula geç kalmış. Okul bahçesi buz tutmuş.' }],
        gelisme: [{ y: 'Zil çalınca {Ad} sınıfa koşmaya başlamış. Bir anda ayağı buzda kaymış.' }, { s: '' }] } ] },
    { ad: 'Mahalle', zamanlar: ['Bir cumartesi sabahı', 'Bir akşamüstü', 'Bir yaz tatilinde'], olaylar: [
      { ad: 'Kahramanın bisikletten düşmesi',
        giris: [{ y: 'Bir zamanlar {Ad} adında sevimli bir çocuk varmış. {Ad} bisiklet sürmeyi çok severmiş.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} {Ad} bisikletiyle mahallede dolaşmaya çıkmış.' }],
        gelisme: [{ y: 'Bir anda bir köpek onu kovalamaya başlamış. Çok korkmuş. Köpekten kaçarken yoldaki taşa çarpmış ve yere düşmüş.' }, { s: '' }] },
      { ad: 'Kahramanın çukura düşmesi',
        giris: [{ y: 'Bir zamanlar {Ad} adında dalgın bir çocuk varmış. Yürürken hep başka yerlere bakarmış.' }, { s: 'Bu çocuk ' }, { y: '{Zaman} {Ad} mahallede arkadaşının evine gidiyormuş.' }],
        gelisme: [{ y: 'Yolda gökyüzündeki uçurtmalara bakmış. Önündeki çukuru görmemiş ve içine düşmüş.' }, { s: '' }] } ] } ] }
];

const P = { karakter: -1, ad: '', yer: -1, olay: -1, zaman: -1 };
const K = () => KARAKTER[P.karakter], Y = () => K().yerler[P.yer], O = () => Y().olaylar[P.olay];
const sonUnlu = ad => (ad.toLocaleLowerCase('tr').match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
const adA = ad => ad + '’' + (/[aeıioöuü]$/i.test(ad) ? 'y' : '') + ('aıou'.includes(sonUnlu(ad)) ? 'a' : 'e');
const adDe = ad => ad + ' ' + ('aıou'.includes(sonUnlu(ad)) ? 'da' : 'de');
const ad = () => P.ad;
function doldur(x) {
  const zm = (Y().zamanCumle || [])[P.zaman] || Y().zamanlar[P.zaman], a = ad();
  return x.split('{Ad’a}').join(adA(a)).split('{Ad de}').join(adDe(a)).split('{Ad}').join(a)
    .split('{Zaman}').join(zm).split('{zaman}').join(zm.toLocaleLowerCase('tr'));
}

// Parçaları akışa çevirir: Yazbot parçası düşünce + cümle, öğrenci parçası yönerge + başlangıç.
function bolum(parcalar, tur) {
  let ilkY = true, ogrenciGecti = false;
  return parcalar.map(p => {
    if (p.y !== undefined) {
      const dus = p.dus || (tur === 'giris' ? (ilkY ? 'Hikâyeye kahramanımızı tanıtarak başlayayım.' : 'Şimdi hikâyemizin nerede ve ne zaman geçtiğini anlatayım.')
        : 'Şimdi olayı ben başlatayım, en heyecanlı kısmı sen yaz.');
      // Girişte öğrencinin cümlesinden sonra gelen Yazbot cümlesi yeni paragrafla başlar.
      const yeniP = !!p.yeniP || (tur === 'giris' && ogrenciGecti);
      ilkY = false; return { y: dus, c: doldur(p.y), yeniP };
    }
    ogrenciGecti = true;
    return tur === 'giris'
      ? { s: `Sıra sende! ${ad()} nasıl biri? Cümleyi tamamla.`, ipucu: 'Kahramanın nasıl hissettiğini ya da neleri yapmayı sevdiğini yaz.', ses: 'Sıra sende! Kahramanımız nasıl biri? Cümleyi tamamla. Kahramanın nasıl hissettiğini ya da neleri yapmayı sevdiğini yaz.', sv: `Din tur! Hur är ${ad()}? Avsluta meningen. Skriv hur huvudpersonen känner sig eller vad hen tycker om att göra.`, bas: doldur(p.s) }
      : { s: 'Sıra sende! Sonra ne olmuş? En büyük gelişmeyi sen yaz.', ipucu: `Unutma, olayımız: “${O().ad}”. Birkaç cümle yazabilirsin.`, sv: 'Din tur! Vad hände sedan? Skriv den största händelsen själv. Kom ihåg vad som händer i berättelsen. Du kan skriva flera meningar.', bas: doldur(p.s), uzun: true };
  });
}
// Girişte öğrenci yazdıysa girişin son paragrafı olayın yerini ve zamanını anlatır; gelişmenin ilk cümlesi o paragrafta sürer.
function gelismeAkisi() { const l = bolum(O().gelisme, 'gelisme'); const gs = O().giris; if (gs.length && gs[gs.length - 1].s !== undefined && l[0] && l[0].c) l[0].devam = true; /* giriş öğrencinin cümlesiyle bitiyorsa aynı paragrafta sürer */ return l; }
function akisKur() {
  return [
    { ad: '🏠 Giriş', destek: [60, 40], baslik: 'Girişte Yazbot yol gösterir.', akis: bolum(O().giris, 'giris') },
    { ad: '🌋 Gelişme', destek: [50, 50], baslik: 'Gelişmeyi ben başlatırım, en büyük gelişmeyi sen yazarsın.', akis: gelismeAkisi() },
    { ad: '🌈 Sonuç', destek: [15, 85], baslik: 'Sonuçta sen yazarsın, Yazbot yalnızca ipucu verir.', akis: [
      { y: 'Bir hikâyenin sonunda sorun çözülür. Bu kez yazmayı sana bırakıyorum.' },
      { s: 'Sıra sende! Sorun nasıl çözülmüş? Kahramanımız ne öğrenmiş?', ipucu: 'İstersen “Sonunda…” diye başlayabilirsin.', sv: 'Din tur! Hur löstes problemet? Vad lärde sig huvudpersonen? Om du vill kan du börja med “Sonunda…” (Till slut…).' } ] }
  ];
}
let ADIM = [];
const S = { adim: -1, adimIc: 0, metin: [[], [], []] };

function ustCiz() {
  const adlar = ['📝 Plan yap', '🏠 Giriş', '🌋 Gelişme', '🌈 Sonuç', '🏷️ Başlık', '👀 Gözden geçir'];
  // Geçilmiş aşamalara dokununca geri dönülür (Yazbot yazarken ve hikâye bittikten sonra değil).
  const donulur = i => !S.son && !S.mesgul && i <= 4 && (i < S.adim + 1 || (i === S.adim + 1 && i >= 1 && i <= 3 && S.metin[i - 1].some(x => x.k === 'o')));
  $('#adimlar').innerHTML = adlar.map((a, i) => `<span class="${i === S.adim + 1 ? 'aktif' : i < S.adim + 1 ? 'bitti' : ''} ${donulur(i) ? 'don' : ''}" data-don="${i}" title="${donulur(i) ? 'Geri dön ve düzelt' : ''}">${a}${donulur(i) ? ' ✏️' : ''}</span>`).join('')
    + (S.adim >= 0 && !S.son ? '<div class="geri-not" style="width:100%;margin:4px 0 0">✏️ Düzeltmek istediğin aşamaya dokunabilirsin.</div>' : '');
  g.querySelectorAll('[data-don]').forEach(b => b.onclick = () => { const i = +b.dataset.don; if (donulur(i)) i === 0 ? planaDon() : duzelt(i - 1); });
  const kart = [['#ff7a59', '🦸', P.ad && P.karakter >= 0 ? ad() : 'Kahraman'], ['#3aa6ff', '📍', P.yer < 0 ? 'Yer' : Y().ad], ['#2fb36d', '⚡', P.olay < 0 ? 'Olay' : O().ad], ['#9b6bff', '⏰', P.zaman < 0 ? 'Zaman' : Y().zamanlar[P.zaman]]];
  $('#serit').innerHTML = kart.map(([r, i, t]) => `<span style="--r:${r}">${i} ${esc(t)}</span>`).join('');
  const d = S.adim < 0 ? [100, 0] : S.adim > 2 ? [15, 85] : ADIM[S.adim].destek;
  $('#dBaslik').textContent = S.adim < 0 ? 'Önce hikâyemizi planlayalım.' : S.adim > 2 ? 'Hikâyemiz hazır!' : ADIM[S.adim].baslik;
  $('#dY').style.width = d[0] + '%'; $('#dO').style.width = d[1] + '%';
}
// Paragraflar: her bölüm, yeniP işaretli cümlelerde bölünür. Düz metin olarak da alınabilir (gözden geçirme için).
const paragraflar = () => { const ps = []; S.metin.forEach((b, bi) => b.forEach((x, i) => { const onceki = bi > 0 && S.metin[bi - 1][S.metin[bi - 1].length - 1]; // önceki bölüm öğrencinin cümlesiyle bitmediyse yeni paragraf
  if (!ps.length || x.yeniP || (i === 0 && !(x.devam && onceki && onceki.k === 'o'))) ps.push([]); ps[ps.length - 1].push(x); })); return ps; };
function sayfaCiz() {
  // Gözden geçirmeden sonra öğrencinin düzenlediği son hâl gösterilir (renksiz, çünkü artık metnin tamamı onun).
  if (S.son) { $('#sayfa').innerHTML = `<h4>📖 HİKÂYEMİZ</h4>${S.son.baslik ? `<p style="text-align:center;font-weight:900">${esc(S.son.baslik)}</p>` : ''}${S.son.govde.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}`; return; }
  // Bir bölüm, yeniP işaretli cümlelerde paragraflara ayrılır.
  const bolum = paragraflar().map(l => `<p>${l.map(x => `<span class="c-${x.k}">${esc(x.t)}</span>`).join(' ')}</p>`).join('');
  $('#sayfa').innerHTML = `<h4>📖 HİKÂYEMİZ</h4>${S.baslik ? `<p style="text-align:center;font-weight:900">${esc(S.baslik)}</p>` : ''}${bolum || '<p class="bos">Hikâyemiz burada büyüyecek…</p>'}`;
}
// Konuşma bitince çözülen söz döner; böylece Yazbot sözünü bitirmeden sonraki adıma geçilmez.
// Uygulamanın sesi kullanılır: hazır kayıt (neşeli erkek çocuk sesi) varsa o çalar, yoksa cihazın en iyi Türkçe sesi okur.
function konus(t) { return new Promise(res => { let bitti_ = false; const son = () => { if (!bitti_) { bitti_ = true; res(); } }; try { bitti.konus(t, son); } catch (e) { son(); } setTimeout(son, 1500 + t.length * 120); }); }
async function yaz(el, t, hiz) { el.classList.add('imlec'); for (let i = 1; i <= t.length; i++) { el.textContent = t.slice(0, i); await bekle(hiz); } el.classList.remove('imlec'); }
function btn(t, aktif, f) { bitti.bar({ etiket: t, aktif: !!aktif, tikla: f }); }

// Plan: bireysel yazmadaki gibi dört renkli kart. Kartlar sırayla açılır: kahraman → yer → olay → zaman.
// Bir kart dolunca sıradaki kendiliğinden açılır; önceki dolmadan sonraki kilitlidir. Yer değişirse olay ve zaman sıfırlanır.
let plAcik = 'kahraman', plYeni = null, khGecici = -1;
const KARTLAR = [
  { k: 'kahraman', ad: 'Kahraman', ikon: '🦸', renk: '#fe7e5b', soru: 'Hikâyenin kahramanı kim?', sv: 'Huvudperson', svSoru: 'Vem är huvudpersonen i berättelsen?', dolu: () => P.karakter >= 0 && !!P.ad, deger: () => ad() },
  { k: 'yer', ad: 'Yer', ikon: '📍', renk: '#41a5f1', soru: 'Hikâye nerede geçiyor?', sv: 'Plats', svSoru: 'Var utspelar sig berättelsen?', dolu: () => P.yer >= 0, deger: () => Y().ad, liste: () => K().yerler.map(y => y.ad) },
  { k: 'olay', ad: 'Olay', ikon: '⚡', renk: '#3bb874', soru: 'Hikâyede ne olacak?', sv: 'Händelse', svSoru: 'Vad händer i berättelsen?', dolu: () => P.olay >= 0, deger: () => O().ad, liste: () => Y().olaylar.map(o => o.ad) },
  { k: 'zaman', ad: 'Zaman', ikon: '⏰', renk: '#a167ef', soru: 'Hikâye ne zaman geçiyor?', sv: 'Tid', svSoru: 'När utspelar sig berättelsen?', dolu: () => P.zaman >= 0, deger: () => Y().zamanlar[P.zaman], liste: () => Y().zamanlar }
];
// Seçeneklerin İsveççesi: kartta Svenska açıkken her seçeneğin altında görünür.
const SV = {
  'Çocuk parkı': 'Lekplats', 'Okul': 'Skola', 'Hayvan barınağı': 'Djurhem', 'Futbol sahası': 'Fotbollsplan', 'Okul bahçesi': 'Skolgård', 'Mahalle': 'Kvarter',
  'Bir pazar günü': 'En söndag', 'Güneşli bir yaz günü': 'En solig sommardag', 'Bir gün okuldan sonra': 'En dag efter skolan', 'Bir pazartesi günü': 'En måndag',
  'Günlerden bir gün': 'En dag', 'Okuma bayramında': 'På läsfesten', 'Bir ilkbahar günü': 'En vårdag', 'Bir hafta sonu': 'En helg',
  'Dünya Hayvanları Koruma Günü': 'Världsdjurens dag', 'Bir cumartesi günü': 'En lördag', 'Yağmurlu bir gün': 'En regnig dag', 'Karlı bir kış günü': 'En snöig vinterdag',
  'Bir cumartesi sabahı': 'En lördagsmorgon', 'Bir akşamüstü': 'En eftermiddag', 'Bir yaz tatilinde': 'Under ett sommarlov',
  'Kahramanın oyuncağını paylaşmaması': 'Huvudpersonen vill inte dela sin leksak', 'Kahramanın pamuk şeker yemek istemesi': 'Huvudpersonen vill äta sockervadd',
  'Kahramanın ödevini yapmaması': 'Huvudpersonen har inte gjort läxan', 'Kahramanın okuma yarışması için heyecanlanması': 'Huvudpersonen är nervös inför lästävlingen',
  'Kahramanın kaybolması': 'Huvudpersonen går vilse', 'Kahramanın köpeklerden korkması': 'Huvudpersonen är rädd för hundar',
  'Kahramanın ayağının kayması': 'Huvudpersonen halkar', 'Kahramanın futbol seçmelerinde düşmesi': 'Huvudpersonen ramlar på fotbollsuttagningen',
  'Kahramanın oynarken düşmesi': 'Huvudpersonen ramlar när hen leker', 'Kahramanın buzda kayması': 'Huvudpersonen halkar på isen',
  'Kahramanın bisikletten düşmesi': 'Huvudpersonen ramlar av cykeln', 'Kahramanın çukura düşmesi': 'Huvudpersonen ramlar ner i en grop'
};
let svPlan = false;
// Yönergelerin İsveççe desteği: düğme metni açar ve kapatır (sesli okunmaz). Yeni bölüme geçince kapalı gelir.
const svYon = sv => sv ? `<button class="pl-svbtn" data-svyon="${esc(sv)}" style="margin:0 0 8px">🇸🇪 Svenska</button><div class="pl-svsoru" lang="sv" hidden>🇸🇪 ${esc(sv)}</div>` : '';
g.addEventListener('click', e => { const b = e.target.closest('[data-svyon]'); if (!b) return; const k = b.nextElementSibling; k.hidden = !k.hidden; svPlan = !k.hidden; });
function planCiz() {
  ustCiz();
  const n = KARTLAR.filter(x => x.dolu()).length, hepsi = n === 4, sira = KARTLAR.findIndex(x => !x.dolu());
  const kilitli = i => sira >= 0 && i > sira, u = KARTLAR.find(x => x.k === plAcik);
  const ozet = [P.karakter >= 0 && P.ad && `Hikâyemin kahramanı ${ad()}.`, P.yer >= 0 && `Yer: ${Y().ad}.`, P.olay >= 0 && `Olay: ${O().ad}.`, P.zaman >= 0 && `Zaman: ${Y().zamanlar[P.zaman]}.`].filter(Boolean).join(' ');
  $('#dusunce').textContent = hepsi ? '🎉 Harika! Planımız hazır. Şimdi hikâyemizi yazmaya başlayalım.' : 'Hikâyemizi birlikte planlayalım! Dört kartı da dolduralım.';
  $('#sira').innerHTML = `<div class="pl-yildiz">${KARTLAR.map((x, i) => `<span class="${i < n ? 'dolu' : ''}">⭐</span>`).join('')}</div>
    <div class="pl-izgara">${KARTLAR.map((x, i) => `<button class="pl-kart ${x.dolu() ? 'bitti' : ''} ${plYeni === x.k ? 'yeni' : ''} ${plAcik === x.k ? 'acik' : ''} ${kilitli(i) ? 'kilit' : ''}" data-kart="${x.k}" style="--r:${x.renk}"><img class="pl-resim" src="img/unsur/${x.k}.webp" alt="">${kilitli(i) ? '<span class="pl-kilit">🔒</span>' : ''}<b>${x.ad}</b><span class="pl-sv" lang="sv">🇸🇪 ${x.sv}</span><span class="pl-deger">${x.dolu() ? esc(x.deger()) : kilitli(i) ? `Önce ${KARTLAR[sira].ad.toLocaleLowerCase('tr')}` : 'Dokun ve seç'}</span>${x.dolu() ? '<span class="pl-tik">✓</span>' : ''}</button>`).join('')}</div>
    ${u ? `<div class="pl-panel" style="--r:${u.renk}"><h4>${u.ikon} ${esc(u.soru)} <button class="pl-svbtn" id="plSv">🇸🇪 Svenska</button></h4><div class="pl-svsoru" id="plSvK" lang="sv" hidden>🇸🇪 ${esc(u.svSoru)}</div>${u.k === 'kahraman'
      ? `<div class="kh">${KARAKTER.map((k, i) => `<button class="${(khGecici >= 0 ? khGecici : P.karakter) === i ? 'secili' : ''}" data-kh="${i}"><img src="${k.resim}" alt="${esc(k.ad)}"></button>`).join('')}</div>
         <input id="adGir" placeholder="Kahramanının adını yaz…" value="${esc(P.ad)}"><button class="pl-tamam" id="plTamam">✔ Tamam</button>`
      : `<div class="secler">${u.liste().map((x, i) => `<button class="${P[u.k] === i ? 'secili' : ''}" data-i="${i}">${esc(x)}${SV[x] ? `<small class="sec-sv" lang="sv" hidden>🇸🇪 ${esc(SV[x])}</small>` : ''}</button>`).join('')}</div>`}</div>` : ''}
    ${n ? `<div class="pl-ozet">📝 ${esc(ozet)}</div>` : ''}`;
  // İsveççe destek: düğme soruyu açar ve kapatır (sesli okunmaz).
  const svB = $('#plSv'); if (svB) svB.onclick = () => { const k = $('#plSvK'); k.hidden = !k.hidden; svPlan = !k.hidden; g.querySelectorAll('.sec-sv').forEach(s => s.hidden = !svPlan); };
  // Kart dolunca sıradaki boş kart açılır.
  const ileriKart = k => { plYeni = k; const s = KARTLAR.find(x => !x.dolu()); plAcik = s ? s.k : null; planCiz(); const pn = $('.pl-panel'); if (pn) { pn.scrollIntoView({ block: 'center', behavior: 'smooth' }); konus(KARTLAR.find(x => x.k === plAcik).soru); } };
  g.querySelectorAll('[data-kart]').forEach((b, i) => b.onclick = () => { if (kilitli(i)) return; plYeni = null; plAcik = plAcik === b.dataset.kart ? null : b.dataset.kart; planCiz(); if (plAcik) konus(KARTLAR[i].soru); });
  g.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => { khGecici = +b.dataset.kh; g.querySelectorAll('[data-kh]').forEach(x => x.classList.toggle('secili', x === b)); $('#adGir').focus(); });
  const tamamKh = () => {
    const yeniK = khGecici >= 0 ? khGecici : P.karakter, isim = $('#adGir').value.trim().split(/\s+/).filter(Boolean).map(buyuk).join(' ');
    if (yeniK < 0 || !isim) { konus(yeniK < 0 ? 'Önce bir kahraman seç.' : 'Kahramanının adını yaz.'); return; }
    if (typeof anlamsizSozcukler === 'function' && anlamsizSozcukler(isim).length) { konus('Bu ad anlamlı görünmüyor. Gerçek bir ad yaz.'); if (typeof bilgiKutusu === 'function') bilgiKutusu('Bu ad anlamlı görünmüyor. Gerçek bir ad yaz.', 3000); return; }
    if (yeniK !== P.karakter) Object.assign(P, { yer: -1, olay: -1, zaman: -1 });
    P.karakter = yeniK; P.ad = isim; khGecici = -1; ileriKart('kahraman');
  };
  if ($('#plTamam')) { $('#plTamam').onclick = tamamKh; $('#adGir').onkeydown = e => { if (e.key === 'Enter') tamamKh(); }; }
  g.querySelectorAll('.secler [data-i]').forEach(b => b.onclick = () => { const k = u.k; P[k] = +b.dataset.i; if (k === 'yer') { P.olay = -1; P.zaman = -1; } ileriKart(k); });
  btn(hepsi ? 'YAZMAYA BAŞLAYALIM ✏️' : `${n} / 4 KART`, hepsi, () => { ADIM = akisKur(); S.adim = 0; S.adimIc = 0; $('#sira').innerHTML = ''; ilerle(); window.scrollTo(0, 0); });
}

async function yazbotSirasi(x) {
  S.mesgul = true; ustCiz(); $('#sira').innerHTML = ''; btn('Yazbot yazıyor…', false);
  const d = $('#dusunce'); const sesY = konus(x.y); await yaz(d, x.y, 22); await sesY; await bekle(300);
  if (x.c) {
    const b = S.metin[S.adim]; sayfaCiz();
    const ps = $('#sayfa').querySelectorAll('p'); const hedef = (b.length && !x.yeniP) || (x.devam && ps.length && !$('#sayfa .bos')) ? ps[ps.length - 1] : null;
    if (hedef) hedef.insertAdjacentHTML('beforeend', ' <span class="c-y" id="yeni"></span>');
    else { const bos = $('#sayfa .bos'); if (bos) bos.remove(); $('#sayfa').insertAdjacentHTML('beforeend', '<p><span class="c-y" id="yeni"></span></p>'); }
    await yaz($('#yeni'), x.c, 30); b.push({ k: 'y', t: x.c, yeniP: x.yeniP, devam: x.devam }); sayfaCiz();
  }
  S.adimIc++; await bekle(400); S.mesgul = false; ilerle();
}
function ogrenciSirasi(x) {
  $('#dusunce').textContent = x.s; konus(x.ses || (x.ipucu ? x.s + ' ' + x.ipucu : x.s)); // x.ses: hazır kaydı olan okunuş (ad yerine "kahramanımız")
  $('#sira').innerHTML = `<div class="sira"><h3>✏️ ${esc(x.s)}</h3><p class="ipucu">💡 ${esc(x.ipucu)}</p>${svYon(x.sv)}<textarea id="ta" placeholder="Buraya yaz…" style="${x.uzun ? 'min-height:120px' : ''}">${esc(x.bas || '')}</textarea></div>`;
  const ta = $('#ta'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  let eklendi = false; // çift tıklamada cümle iki kez eklenmesin
  const kontrol = () => btn('CÜMLEMİ EKLE ✔', ta.value.trim().length - (x.bas || '').trim().length > 3, async () => {
    if (eklendi) return; eklendi = true; S.mesgul = true; btn('CÜMLEMİ EKLE ✔', false);
    let t = buyuk(ta.value.trim()); if (!/[.!?…]$/.test(t)) t += '.';
    S.metin[S.adim].push({ k: 'o', t }); sayfaCiz(); $('#sira').innerHTML = '';
    $('#dusunce').textContent = 'Harika bir cümle! Hikâyemiz büyüyor. 🎉'; await konus('Harika bir cümle! Hikâyemiz büyüyor.');
    S.adimIc++; await bekle(300); S.mesgul = false; ilerle();
  });
  ta.oninput = kontrol; kontrol();
}
function ilerle() {
  ustCiz();
  if (S.adim === 3) return baslikAdimi();
  const x = ADIM[S.adim].akis[S.adimIc];
  if (!x) return btn(S.adim < 2 ? 'SONRAKİ BÖLÜM →' : 'BAŞLIĞA GEÇ →', true, () => { S.adim++; S.adimIc = 0; ilerle(); window.scrollTo(0, 0); });
  x.s ? ogrenciSirasi(x) : yazbotSirasi(x);
}
function baslikAdimi() {
  const t = 'Hikâyemiz bitti! Şimdi ona bir ad verelim. Başlığı sen seç.'; $('#dusunce').textContent = t; konus(t);
  $('#sira').innerHTML = `<div class="sira"><h3>🏷️ Hikâyemizin başlığı ne olsun?</h3><p class="ipucu">💡 Hikâyede en önemli şey neydi?</p>${svYon('Vad ska vår berättelse heta? Vad var det viktigaste i berättelsen?')}<textarea id="ta" placeholder="Başlığı yaz…"></textarea></div>`;
  const ta = $('#ta');
  ta.oninput = () => btn('GÖZDEN GEÇİR 👀', ta.value.trim().length > 2, () => {
    S.baslik = ta.value.trim(); sayfaCiz(); gozdenGecir();
  });
  btn('GÖZDEN GEÇİR 👀', false);
}

sayfaCiz();
// Geri dönünce kalınan yere dönmek için: o anki adımı yeniden çizer.
function devamEt() { bitti.sustur(); if (S.adim === 4) gozdenGecir(); else if (S.adim === 3) baslikAdimi(); else ilerle(); }
// Plan değişirse Yazbot'un cümleleri de değişir; bu yüzden hikâye baştan yazılır (önce sorulur).
function planaDon() {
  const t = 'Planı değiştirirsen hikâyeyi baştan yazarız. Emin misin?'; $('#dusunce').textContent = t; konus(t);
  $('#sira').innerHTML = `<div class="sira"><h3>📝 Planı değiştirmek ister misin?</h3><p class="ipucu">⚠️ Yazdığın cümleler silinir, hikâyeye yeniden başlarız.</p>
    <div class="duz-btn"><button class="kaydet" id="evet">Evet, planı değiştir</button><button class="vazgec" id="hayir">Vazgeç</button></div></div>`;
  btn('…', false);
  $('#hayir').onclick = devamEt;
  $('#evet').onclick = () => { S.adim = -1; S.adimIc = 0; S.metin = [[], [], []]; S.baslik = ''; plAcik = 'kahraman'; plYeni = null; sayfaCiz(); planCiz(); window.scrollTo(0, 0); };
}
// Bir bölümü düzelt: öğrencinin cümleleri değiştirilebilir ya da silinebilir; Yazbot'un cümleleri yol göstermek için görünür.
function duzelt(j) {
  const adlar = ['🏠 Giriş', '🌋 Gelişme', '🌈 Sonuç', '🏷️ Başlık'];
  const t = `${adlar[j].split(" ").slice(1).join(" ")} bölümüne döndük. Cümlelerini istediğin gibi düzeltebilirsin.`; $('#dusunce').textContent = t; konus(t);
  const govde = j === 3 ? `<input id="duzB" value="${esc(S.baslik || '')}" style="width:100%;border:2px solid #ffc49b;border-radius:12px;padding:10px;font:inherit;font-size:18px;font-weight:800">`
    : S.metin[j].map((x, i) => x.k === 'y' ? `<div class="duz-y">🤖 ${esc(x.t)}</div>` : `<textarea class="duz-o" data-d="${i}">${esc(x.t)}</textarea>`).join('');
  $('#sira').innerHTML = `<div class="sira"><h3>✏️ ${adlar[j]} bölümünü düzelt</h3><p class="ipucu">💡 Turuncu kutulardaki senin cümlelerin. Değiştirebilir, ekleme yapabilir ya da silebilirsin.</p>${svYon('De orange rutorna är dina meningar. Du kan ändra, lägga till eller ta bort.')}${govde}
    <div class="duz-btn"><button class="vazgec" id="vazgec">Vazgeç</button></div></div>`;
  btn('DÜZELTMELERİ KAYDET ✔', true, () => {
    if (j === 3) { const v = $('#duzB').value.trim(); if (v) S.baslik = v; }
    else {
      g.querySelectorAll('[data-d]').forEach(ta => { let v = ta.value.trim(); if (v) { v = buyuk(v); if (!/[.!?…]$/.test(v)) v += '.'; } S.metin[j][+ta.dataset.d].t = v; });
      S.metin[j] = S.metin[j].filter(x => x.t);
    }
    sayfaCiz(); devamEt();
  });
  $('#vazgec').onclick = devamEt;
  $('#sira').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
planCiz();

// Gözden geçir: başlık ve hikâyenin tamamı (Yazbot'un cümleleri dahil) düzenlenebilir; öğrenci ekler, siler, değiştirir.
function gozdenGecir() {
  S.adim = 4; ustCiz();
  $('#dBaslik').textContent = 'Gözden geçirmeyi sen yaparsın.'; $('#dY').style.width = '0%'; $('#dO').style.width = '100%';
  const t = 'Hikâyemizi birlikte okuyalım. İstediğin yeri değiştirebilir, yeni cümleler ekleyebilir ya da silebilirsin.'; $('#dusunce').textContent = t; konus(t);
  const govde = paragraflar().map(l => l.map(x => x.t).join(' ')).join('\n\n');
  $('#sira').innerHTML = `<div class="sira"><h3>👀 Hikâyemizi gözden geçirelim</h3>${svYon('Läs vår berättelse tillsammans. Du kan ändra, lägga till eller ta bort vad du vill.')}
    <p class="ipucu">💡 Kendine sor:</p>
    <ul class="ipucu" style="margin:0 0 10px;padding-left:22px;line-height:1.6">
      <li>Her cümle büyük harfle başlıyor mu?</li><li>Cümlelerin sonunda nokta var mı?</li>
      <li>Özel adlar büyük harfle mi yazılmış?</li><li>Hikâyede eklemek ya da çıkarmak istediğin bir şey var mı?</li></ul>
    <p class="ipucu">🏷️ Başlık</p><input id="ggB" class="gg" value="${esc(S.baslik || '')}" style="width:100%;border:2px solid #ffc49b;border-radius:12px;padding:10px;font:inherit;font-size:18px;font-weight:800;margin-bottom:10px">
    <p class="ipucu">📖 Hikâye</p><textarea id="ggG" style="min-height:320px;line-height:1.6">${esc(govde)}</textarea>
    <div class="yardim-sira" style="margin-top:8px"><button id="ggDinle" style="border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:800;background:#eef5ff;color:#2b5c9e;cursor:pointer">🔊 Hikâyeyi dinle</button></div></div>`;
  $('#ggDinle').onclick = () => konus(($('#ggB').value + '. ' + $('#ggG').value).replace(/\s+/g, ' '));
  btn('HİKÂYEMİZ HAZIR 📚', true, () => {
    S.son = { baslik: $('#ggB').value.trim(), govde: $('#ggG').value.trim() }; bitti.sustur(); sayfaCiz();
    $('#sira').innerHTML = '<p class="bitis">🎉 Birlikte bir hikâye yazdık!</p>'; $('#dusunce').textContent = 'Sen de artık tek başına yazmaya hazırsın!'; bitti.kaydet({ ...S.son, plan: { karakter: KARAKTER[P.karakter].id, ad: P.ad, yer: Y().ad, olay: O().ad, zaman: Y().zamanlar[P.zaman] }, parcalar: S.metin }); btn('DEVAM ➜', true, bitti.devam);
    $('#sayfa').scrollIntoView({ behavior: 'smooth' });
  });
}
}
