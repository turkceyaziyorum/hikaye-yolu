/* Öğrencinin planındaki karakterleri bulur: "Dedektif Sincap" + "Yavru filin uyku arkadaşı kaybolacak" → Dedektif Sincap, Yavru fil */
(() => {
const kucuk = s => (s || '').toLocaleLowerCase('tr'), buyukBas = s => s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : s;
const L = s => s.split(',').map(x => x.trim()).filter(Boolean);
// kök|yumuşamış kök
const HAYVAN = L('ahtapot,arı,aslan,at,ayı,balık|balığ,balina,baykuş,boğa,ceylan,civciv,deve,dinozor,domuz,ejderha,eşek|eşeğ,fare,fil,fok,geyik|geyiğ,goril,güvercin,hamster,horoz,inek|ineğ,kanguru,kaplan,kaplumbağa,karga,karınca,kartal,katır,kedi,keçi,kelebek|kelebeğ,kertenkele,kirpi,koala,koyun,köpek|köpeğ,köstebek|köstebeğ,kurbağa,kurt|kurd,kuş,kuzu,kunduz,leylek|leyleğ,martı,maymun,midilli,ördek|ördeğ,örümcek|örümceğ,panda,papağan,penguen,puma,rakun,salyangoz,sansar,serçe,sincap|sincab,solucan,tavşan,tavuk|tavuğ,tay,tilki,timsah,tırtıl,uğurböceği,yarasa,yengeç|yengec,yılan,yunus,zebra,zürafa,çita,köpekbalığı');
const INSAN = L('abi,abla,adam,ağabey,amca,anne,anneanne,arkadaş,aşçı,astronot,avcı,baba,babaanne,balerin,balıkçı,bebek|bebeğ,bekçi,berber,bakkal,büyücü,büyükanne,büyükbaba,cadı,canavar,cin,cüce,çiftçi,çoban,çocuk|çocuğ,dayı,dede,dedektif,denizci,denizkızı,dev,doktor,futbolcu,garson,gezgin,hayalet,hemşire,hırsız,ikiz,itfaiyeci,kadın,kahraman,kaptan,kardeş,kız,komşu,korsan,kral,kraliçe,kuzen,melek|meleğ,müdür,nine,oğlan,öğrenci,öğretmen,padişah,palyaço,peri,pilot,polis,prens,prenses,robot,savaşçı,sihirbaz,sultan,şef,şoför,şövalye,teyze,uzaylı,vampir,yaşlı adam,yengeç,zombi,kaşif,bilim insanı,unicorn');
const SAHIP = "(?:l[ae]r)?(?:[ıiuü]m|[ıiuü]n|s?[ıiuü]|[ıiuü]m[ıiuü]z)?(?:n?[ıiuü]n|n?[dt][ae]n?|n[ae]|[yn]?[ae]|[yn]?[ıiuü]|yl[ae]|l[ae]|n[ıiuü]n)?";
const KOK = [...HAYVAN, ...INSAN].filter(x => !x.includes(' ')).map(x => { const y = x.split('|'), k = y[0], un = /[aeıioöuü]$/.test(k);
  return { k, hayvan: HAYVAN.includes(x), re: new RegExp('^(?:' + y.join('|') + ')' + (un ? '(?:' + SAHIP + '|m[ıiuü]?[nz]?(?:[ıiuü]n|[ıiuü]|[ae]|l[ae]|d[ae]n?)?)' : SAHIP) + '$') }; }).sort((a, b) => b.k.length - a.k.length);
// kök gibi görünen ama karakter olmayan sözcükler
const DEGIL = new Set(L('ata,cini,ayın,aya,ayda,atta,taya'));
const SIFAT = new Set(L('yavru,küçük,minik,büyük,kocaman,dev,yaşlı,genç,cesur,korkak,akıllı,zeki,komik,sevimli,tatlı,güzel,yakışıklı,çirkin,uzun,kısa,şişman,zayıf,tombul,mavi,kırmızı,sarı,yeşil,beyaz,siyah,kara,pembe,mor,turuncu,kahverengi,gri,yaramaz,tembel,çalışkan,uslu,kötü,iyi,üzgün,mutlu,kızgın,yalnız,kayıp,hasta,yaralı,sihirli,büyülü,gizemli,konuşan,uçan,yeni,eski,zengin,fakir,yoksul,garip,tuhaf,sokak,orman,meraklı,neşeli,utangaç,yardımsever,hızlı,yavaş,aç,susuz,evsiz,sadık,usta,ünlü,güçlü,çılgın,şaşkın,sakar,dürüst,nazik,kibar,küçücük,minicik,şirin'));
const AD = new Set(L('ada,ahmet,ali,alp,arda,asya,aslı,ayaz,aylin,ayşe,azra,barış,berat,beren,berk,burak,can,cem,cemre,ceren,defne,demir,deniz,derin,duru,ebru,ece,ecrin,efe,ege,ela,elif,emir,emine,emre,enes,eren,esra,eylül,fatma,hakan,hasan,hatice,hüseyin,ibrahim,ipek,irem,kaan,kemal,kerem,leyla,mehmet,melis,merve,mert,meryem,mete,mina,mira,mustafa,naz,nehir,nil,ömer,ozan,öykü,pelin,poyraz,rüzgar,selin,selim,sena,sude,tuna,umut,veli,yağız,yağmur,yaman,yiğit,yusuf,zehra,zeynep,emma,erik,anna,oscar,lucas,maja,alma,liam,hugo,astrid,pamuk,boncuk,karabaş,minnoş,tekir,fındık'));
const YERLER = new Set(L('türkiye,isveç,stockholm,göteborg,malmö,uppsala,ankara,istanbul,izmir,antalya,bursa,konya,trabzon,avrupa,asya,afrika,amerika,almanya,norveç,danimarka,finlandiya,dünya,mars,venüs,ay,güneş,karadeniz,akdeniz,ege,kapadokya,noel,ramazan,bayram'));
// "dedektif tilki", "kız kardeş" tek karakterdir; "Kurt tavşanı", "polis tilkiyi" iki ayrı karakterdir
const MESLEK = new Set(L('dedektif,polis,doktor,kaptan,korsan,astronot,kral,kraliçe,şövalye,robot,öğretmen,aşçı,itfaiyeci,pilot,sihirbaz,hemşire,futbolcu'));
const birlesik = (a, ka, b, kb) => kucuk(a) === ka.k && ((MESLEK.has(ka.k) && kb.hayvan && !/^[yn]?[ıiuü]$/.test(kucuk(b).slice(kb.k.length))) || (ka.k === 'kız' && ['kardeş', 'çocuk'].includes(kb.k)));
const sozler = s => (s || '').replace(/[.,!?;:"“”()…]/g, ' ').split(/\s+/).filter(Boolean);
const govde = w => w.split(/['’]/)[0];
const kokBul = w => { const k = kucuk(w).replace(/['’]/g, ''); if (DEGIL.has(k)) return null; return KOK.find(x => x.re.test(k)) || null; };
const sifatMi = w => { const k = kucuk(w); return SIFAT.has(k) || ['bir', 'çok', 'en', 'daha', 'biraz'].includes(k) || (k.length >= 6 && !k.endsWith('yaşlı') && /(?:[lsd][ıiuü]z?|c[iı]k|c[uü]k)$/.test(k) && /(?:l[ıiuü]|s[ıiuü]z|c[iı]k|c[uü]k)$/.test(k) && !kokBul(k)); };
const kokler = s => sozler(s).map(kokBul).filter(Boolean).map(x => x.k);

// "Kahraman" kartı: "Elif ve Can", "bir kedi ile köpek" → ayrı ayrı; "cesur ve meraklı bir çocuk" → tek karakter
function bol(metin) {
  const s = (metin || '').trim().replace(/[.!]+$/, ''); if (!s) return [];
  const p = s.split(/\s*,\s*|\s+(?:ve|ile|&|\+)\s+|\n+|\s*&\s*/).map(x => x.trim()).filter(Boolean);
  if (p.length > 1 && p.some(x => sozler(x).every(sifatMi))) {
    // sıfat sırası: sıfatları kendinden sonraki parçayla birleştir
    const ay = [...s.matchAll(/\s*,\s*|\s+(?:ve|ile|&|\+)\s+|\n+|\s*&\s*/g)].map(m => m[0]), c = []; let b = '';
    p.forEach((x, i) => { b += x; if (sozler(x).every(sifatMi) && i < p.length - 1) b += ay[i] || ' '; else { c.push(b); b = ''; } });
    return c;
  }
  return p;
}
// Olay ve zaman: içinde geçen canlılar ve özel adlar
function metindeBul(metin) {
  const w = sozler(metin), c = [], cogu = w.filter(x => /^[A-ZÇĞİÖŞÜ]/.test(x)).length > w.length * .6;
  for (let i = 0; i < w.length; i++) {
    const g = govde(w[i]), kg = kucuk(g), ek = kucuk(w[i].split(/['’]/)[1] || ''), k = kokBul(w[i]);
    if (/^[A-ZÇĞİÖŞÜ]/.test(g) && !YERLER.has(kg) && (AD.has(kg) || (ek && /^(?:n?[ıiuü]n|y?l[ae]|[yn]?[ıiuü])$/.test(ek)) && !kokBul(g)) && !(i && AD.has(kg) && cogu && k)) { c.push({ ad: g, kok: kg }); continue; }
    if (!k) continue;
    const son = w[i + 1] && kucuk(w[i + 1]), sk = son && kokBul(w[i + 1]), on = i ? kucuk(w[i - 1]) : '';
    if (sk && birlesik(w[i], k, w[i + 1], sk)) continue;                       // "dedektif tilki": ikinci sözcükte birleşir
    if (/^(?:oyuncak|oyuncağ|uyku|peluş|kardan)/.test(on) && k.k !== 'adam') continue; // uyku arkadaşı, oyuncak ayı: eşya
    if (/^(?:kostüm|maske|resm|heykel|oyuncağ[ıi]$|masal|film|kitab)/.test(son || '') && kucuk(w[i]) === k.k) continue;
    let ad = k.k, j = i - 1;
    if (on === 'kardan') { ad = 'kardan ' + ad; j--; }
    if (k.k === 'adam' && on !== 'kardan' && !j) j = 0;
    const onk = j >= 0 && kokBul(w[j]); if (onk && birlesik(w[j], onk, w[i], k)) { ad = onk.k + ' ' + ad; j--; }
    while (j >= 0 && (sifatMi(w[j]))) { const x = kucuk(w[j]); if (!['bir', 'çok', 'en', 'daha', 'biraz'].includes(x)) ad = x + ' ' + ad; j--; }
    c.push({ ad, kok: k.k });
  }
  return c;
}
/* Dönen liste: önce asıl karakter(ler), sonra olayda ve zamanda geçenler; aynı karakter iki kez yazılmaz. */
function bul(plan) {
  const l = bol(plan && plan.kahraman).map(ad => ({ ad: buyukBas(ad), kokler: [...kokler(ad), ...sozler(ad).map(x => kucuk(govde(x))).filter(x => AD.has(x))] }));
  [plan && plan.olay, plan && plan.zaman].forEach(m => metindeBul(m).forEach(x => {
    if (l.some(y => y.kokler.includes(x.kok) || kucuk(y.ad) === kucuk(x.ad))) return;
    if (x.kok === 'kahraman') return;
    l.push({ ad: buyukBas(x.ad), kokler: [x.kok, ...kokler(x.ad)] });
  }));
  return l.map(x => x.ad).slice(0, 5);
}
window.HY_KARAKTER_BUL = bul;
})();

/* Plandaki zamandan ilk cümle: "bir yaz sabahı" → "Bir yaz sabahıydı."  "doğum gününde" → "Doğum günüydü." */
window.HY_ZAMAN_CUMLE = metin => {
  const kucuk = s => s.toLocaleLowerCase('tr'), buyut = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const m = (metin || '').replace(/\s+/g, ' ').trim().replace(/[\s.,;:!?…]+$/, '');
  if (m.length < 2) return '';
  if (/[.!?…]\s/.test(m)) return buyut(m) + '.';
  const k = kucuk(m), dolayli = () => `Hikâye ${m.charAt(0).toLocaleLowerCase('tr') + m.slice(1)} geçiyordu.`;
  if (['bir gün', 'günlerden bir gün', 'günün birinde'].includes(k)) return 'Günlerden bir gündü.';
  if (['bir zamanlar', 'eskiden', 'çok eskiden', 'evvel zaman içinde'].includes(k)) return 'Çok eski zamanlardı.';
  // ek-fiil: sabahı+ydı, gün+dü, kış+tı
  const ekle = s => {
    const son = kucuk(s), u = (son.match(/[aeıioöuüâîû](?=[^aeıioöuüâîû]*$)/) || ['e'])[0];
    const v = /saat$/.test(son) ? 'i' : 'aıâ'.includes(u) ? 'ı' : 'eiî'.includes(u) ? 'i' : 'ouû'.includes(u) ? 'u' : 'ü';
    return s + (/[aeıioöuüâîû]$/.test(son) ? 'yd' : /[fstkçşhp]$/.test(son) ? 't' : 'd') + v;
  };
  const bolum = m.split(' '), w = bolum.pop(), l = kucuk(w), on = bolum.length ? bolum.join(' ') + ' ' : '', bitir = s => buyut(on + s) + '.';
  const say = l.match(/^(\d+)(?:[.:](\d\d))?(?:['’]?[dt][ae])?$/);
  if (say) {
    if (say[1].length === 4) return bitir(say[1] + ' yılıydı');
    const n = +(say[2] && +say[2] ? say[2] : say[1]), t = n % 10 ? ['', 'di', 'ydi', 'tü', 'tü', 'ti', 'ydı', 'ydi', 'di', 'du'][n % 10] : { 0: 'dı', 10: 'du', 20: 'ydi', 30: 'du', 40: 'tı', 50: 'ydi' }[n] || 'dı';
    return bitir(say[1] + (say[2] ? '.' + say[2] : '') + "'" + t);
  }
  // zaten cümleyse olduğu gibi: "bir yaz sabahıydı", "yağmur yağıyordu", "akşamdı"
  if (/(yd[ıiuü]|yordu|m[ıiuü]şt[ıiuü]|(gün|sabah|akşam|kış|yaz|bahar|zaman|lar|ler|tatil|bayram)[dt][ıiuü]|vard[ıi]|yoktu)$/.test(l)) return bitir(w);
  // yüklem eki almayan zaman anlatımları: "güneş doğarken", "eve dönünce", "gelecekte"
  if (/(ken|[ıiuü]nc[ae]|[dt][ıiuü]ğ[ıiuü](nda|nde|m[dt][ae])|[dt][ae]n|ları|leri|ip|ıp|up|üp)$/.test(l) && !/^(erkenden|erken|düğün.*)$/.test(l) || ['gelecekte', 'geçmişte', 'ileride', 'hep', 'şimdi'].includes(l) || /^her /.test(k)) return dolayli();
  const OZEL = { kışın: 'kış', yazın: 'yaz', güzün: 'güz', baharın: 'bahar', sabahleyin: 'sabah', geceleyin: 'gece', akşamleyin: 'akşam', öğleyin: 'öğle', erkenden: 'erken' };
  if (OZEL[l]) return bitir(ekle(OZEL[l]));
  let kok = w;
  const kes = w.match(/^(.+)['’][dt][ae]$/);
  if (kes) return bitir(ekle(kes[1] + "'"));
  if (/[dt][ae]$/.test(l) && !['hafta', 'orta'].includes(l) && l.length > 4) {
    kok = w.slice(0, -2);
    // iyelikten sonra gelen "n" düşer: gününde → günü, tatilinde → tatili (ama günde → gün, düğünde → düğün)
    if (/[ıiuü]n$/.test(kucuk(kok)) && !/^(gün|bugün|dün|düğün|yarın|ekin|yakın|salgın|akın)$/.test(kucuk(kok))) kok = kok.slice(0, -1);
  }
  if (/^(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)$/.test(kucuk(kok))) return bitir(kok + ' ayıydı');
  return bitir(ekle(kok));
};
