// Öğretmen sayfası: verileri yalnızca OKUR. Silme ya da değiştirme yapan hiçbir çağrı yoktur
// (tek istisna: öğretmenin kendi şifresini değiştirmesi). Şifre yalnızca bellekte tutulur.
(() => {
const C = window.HY_CONFIG, $ = s => document.querySelector(s), kok = $('#kok');
let sifre = '', V = null, secili = null;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Etkinlik adları uygulamanın kendi içeriğinden gelir; öğrencinin ekranında görünen numara kullanılır.
const ETK = {};
((window.HY_ICERIK || {}).asamalar || []).forEach(a => (a.etkinlikler || a.dersler || Object.values(a).find(x => Array.isArray(x) && x[0] && x[0].id) || [])
  .forEach(e => { ETK[`${window.HY_ICERIK.hafta}|${e.id}`] = { no: e.no || e.id, ad: e.ad }; }));
const etk = (h, id) => ETK[`${h}|${id}`] || (h === 1 && id === '1.1' ? { no: 'Eski', ad: 'Hayal et! (artık ayrı etkinlik değil)' } : { no: id, ad: 'Etkinlik ' + id });

const tarih = t => t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const sure = sn => { sn = Math.round(sn || 0); return sn < 60 ? sn + ' sn' : sn < 3600 ? `${Math.floor(sn / 60)} dk ${sn % 60} sn` : `${Math.floor(sn / 3600)} sa ${Math.floor(sn % 3600 / 60)} dk`; };
const puanli = e => e.asama <= 2 && e.dogru_orani != null; // 3. aşamadan sonrası açık uçlu yazma, doğru oranı anlamlı değil
const ort = a => a.length ? Math.round(a.reduce((t, x) => t + x, 0) / a.length) : null;
const yuzde = x => x == null ? '–' : '%' + Math.round(x);
const ETIKET = { nereden: 'Nereden', nereye: 'Nereye', ipucuKullandi: 'İpucu kullandı', dinlemeSn: 'Dinleme süresi (sn)', toplam: 'Toplam soru', ilkDenemedeDogru: 'İlk denemede doğru', secilen: 'Seçtikleri', isabet: 'Doğru tahmin', harita: 'Zihin haritası', kendiKartlar: 'Kendi eklediği kartlar', ilkDenemedeYanlis: 'İlk denemede yanlış', hata: 'Hata', karakter: 'Kahraman' };
const DEGER = { kiz: 'kız', cocuk: 'çocuk', korsan: 'korsan' };
function duz(v) {
  if (v === true) return 'evet'; if (v === false) return 'hayır'; if (v == null || v === '') return '–';
  if (Array.isArray(v)) return v.length ? v.map(duz).join(', ') : 'yok';
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${ETIKET[k] || k}: ${duz(x)}`).join('; ');
  return DEGER[v] || String(v);
}
const yanitlar = y => Object.entries(y || {}).map(([k, v]) => {
  const m = k.match(/^(\d+)(.*)$/);
  return [m ? `${+m[1] + 1}. ekran${m[2] === '_tekrar' ? ' (ikinci yanıt)' : m[2] ? ' (ek soru)' : ''}` : (ETIKET[k] || k), v === 'tamam' ? 'tamamladı' : duz(v)];
});
const yardimMetni = y => { const a = { dinle: 'dinleme', sv: 'İsveççe ipucu', ipucu: 'ipucu', sozluk: 'sözlük', metin: 'metne bakma' }; return Object.entries(y || {}).filter(([, n]) => n > 0).map(([k, n]) => `${a[k] || k} ${n}`).join(', ') || 'yok'; };
// Yazılar: 3 = birlikte, 4 = bireysel, 5 = öz değerlendirme
function yaziOku(asama, v) {
  v = v || {};
  if (asama === 3) return { tur: 'Birlikte yazma', baslik: v.baslik, metin: v.govde };
  if (asama === 4) return { tur: 'Kendi hikâyesi', baslik: (v.adimlar || {}).baslik, metin: v.metinSon || v.metin || ['serim', 'dugum', 'cozum'].map(k => (v.adimlar || {})[k]).filter(Boolean).join('\n\n') };
  if (asama === 5) return { tur: 'Öz değerlendirme ve düzeltme', baslik: v.baslik, metin: [v.duzeltmeSonrasi && 'Düzeltilmiş hikâye:\n' + v.duzeltmeSonrasi, v.tamamla && 'Öz değerlendirme: ' + duz(v.tamamla), v.liste && 'Kontrol listesi: ' + duz(v.liste)].filter(Boolean).join('\n\n') };
  return { tur: asama + '. aşama', baslik: v.baslik, metin: v.metin || v.govde || duz(v) };
}

async function rpc(fn, govde) {
  const r = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, { method: 'POST', cache: 'no-store', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(govde) });
  if (!r.ok) throw new Error('sunucu');
  return r.json();
}
const DURUM = { yanlis: 'Şifre yanlış. Büyük-küçük harfe ve tirelere dikkat et.', kilit: 'Çok fazla yanlış deneme oldu. 15 dakika sonra yeniden dene.', kisa: 'Yeni şifre en az 10 karakter olmalı.' };
const BAGLANTI = 'Verilere ulaşılamadı. İnternetini kontrol et. Sorun sürerse Supabase projesi duraklatılmış olabilir; Supabase’e girip projeyi yeniden başlat.';

function girisEkrani(mesaj) {
  sifre = ''; V = null; secili = null;
  kok.innerHTML = `<form class="giris" id="gf"><h1>Öğretmen Sayfası</h1><p>Yazma Atölyesi öğrenci kayıtları</p>
    <input type="text" autocomplete="username" value="ogretmen" hidden>
    <label for="sf">Şifre</label><input id="sf" type="password" autocomplete="current-password" required autofocus>
    <button class="dolu" id="gir">Giriş yap</button><p class="hata" id="gHata" role="alert">${esc(mesaj || '')}</p></form>`;
  $('#gf').onsubmit = async e => {
    e.preventDefault(); const s = $('#sf').value.trim(); $('#gir').disabled = true; $('#gHata').textContent = '';
    try { const d = await rpc('ogretmen_verileri', { p_sifre: s }); if (d.durum !== 'ok') throw { m: DURUM[d.durum] }; sifre = s; V = d; ciz(); }
    catch (h) { $('#gHata').textContent = h.m || BAGLANTI; $('#gir').disabled = false; }
  };
}

const kayitlar = o => V.etkinlikler.filter(e => e.ogrenci_id === o.id);
function ozet(o) {
  const k = kayitlar(o), ilk = {};
  k.forEach(e => { const a = e.hafta + '|' + e.etkinlik; if (!ilk[a]) ilk[a] = e; });
  return { k, etkinlik: Object.keys(ilk).length, sure: k.reduce((t, e) => t + (e.sure_sn || 0), 0),
    ilkOrt: ort(Object.values(ilk).filter(puanli).map(e => +e.dogru_orani)), ort: ort(k.filter(puanli).map(e => +e.dogru_orani)),
    son: k.length ? k[k.length - 1].olusturma : null, yazi: V.yazilar.filter(y => y.ogrenci_id === o.id && y.asama <= 4).length };
}
const rozet = o => o.grup ? `<span class="rozet">${o.grup === 'test' ? 'deneme' : esc(o.grup)}</span>` : '';

function ciz() {
  kok.innerHTML = `<header><h1>Öğretmen Sayfası</h1>
    <button id="yenile">Yenile</button><button class="dolu" id="excel">Excel olarak indir</button><button id="yedek">Yedek indir</button><button id="degis">Şifreyi değiştir</button><button id="cikis">Çıkış</button></header><main id="ic"></main>`;
  $('#yenile').onclick = async e => { e.target.disabled = true; try { const d = await rpc('ogretmen_verileri', { p_sifre: sifre }); if (d.durum !== 'ok') return girisEkrani(DURUM[d.durum]); V = d; ciz(); } catch (h) { alert(BAGLANTI); e.target.disabled = false; } };
  $('#excel').onclick = e => indir(e.target, excelYap); $('#yedek').onclick = e => indir(e.target, yedekYap);
  $('#cikis').onclick = () => girisEkrani(); $('#degis').onclick = () => { $('#sifreForm').reset(); $('#sHata').textContent = ''; $('#sifreKutu').showModal(); };
  const o = V.ogrenciler.find(x => x.id === secili); o ? ogrenci(o) : liste();
}

function liste() {
  secili = null;
  $('#ic').innerHTML = `<section><h2>Öğrenciler (${V.ogrenciler.length})</h2><p class="not">Ayrıntıları görmek için öğrencinin koduna tıkla. Son güncelleme: ${tarih(V.zaman)}</p>
  <div class="kaydir"><table><thead><tr><th>Öğrenci</th><th class="s">Yaptığı etkinlik</th><th class="s">Toplam süre</th><th class="s">İlk yapışta doğru</th><th class="s">Bütün yapışlarda doğru</th><th class="s">Yazı</th><th>Son çalışma</th></tr></thead><tbody>
  ${V.ogrenciler.map(o => { const z = ozet(o); return `<tr><td><button class="ad" data-o="${o.id}">${esc(o.kod)}</button>${rozet(o)}</td><td class="s">${z.etkinlik}</td><td class="s">${sure(z.sure)}</td><td class="s">${yuzde(z.ilkOrt)}</td><td class="s">${yuzde(z.ort)}</td><td class="s">${z.yazi}</td><td>${tarih(z.son) || 'Henüz başlamadı'}</td></tr>`; }).join('')}
  </tbody></table></div></section>`;
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { secili = b.dataset.o; ogrenci(V.ogrenciler.find(x => x.id === secili)); scrollTo(0, 0); });
}

function ogrenci(o) {
  const z = ozet(o), grup = {};
  z.k.forEach(e => (grup[e.hafta + '|' + e.etkinlik] = grup[e.hafta + '|' + e.etkinlik] || []).push(e));
  const satir = Object.values(grup).sort((a, b) => a[0].hafta - b[0].hafta || a[0].etkinlik.localeCompare(b[0].etkinlik, 'tr', { numeric: true }));
  const yz = V.yazilar.filter(y => y.ogrenci_id === o.id).sort((a, b) => a.hafta - b.hafta || a.asama - b.asama);
  $('#ic').innerHTML = `<div class="ust"><button id="geri">← Bütün öğrenciler</button><h2>${esc(o.kod)}</h2>${rozet(o)}</div>
  <section><h2>Özet</h2><dl class="ozet"><div><dt>Yaptığı etkinlik</dt><dd>${z.etkinlik}</dd></div><div><dt>Toplam süre</dt><dd>${sure(z.sure)}</dd></div><div><dt>İlk yapışta doğru</dt><dd>${yuzde(z.ilkOrt)}</dd></div><div><dt>Bütün yapışlarda doğru</dt><dd>${yuzde(z.ort)}</dd></div></dl></section>
  <section><h2>Etkinlikler</h2><p class="not">Yanıtları görmek için etkinliğin adına tıkla. Yazma etkinliklerinde doğru oranı yoktur. Süreye, sayfanın açık bırakıldığı zaman da girer; 30 dakikayı geçenler işaretlidir.</p>
  ${satir.length ? `<div class="kaydir"><table><thead><tr><th class="s">Hafta</th><th>Etkinlik</th><th class="s">Kaç kez</th><th class="s">İlk doğru</th><th class="s">Son doğru</th><th class="s">Toplam süre</th><th>Son çalışma</th></tr></thead><tbody>
  ${satir.map((g, i) => { const a = etk(g[0].hafta, g[0].etkinlik), s = g[g.length - 1]; return `<tr><td class="s">${g[0].hafta}</td><td><button class="ad" data-a="${i}" aria-expanded="false">${esc(a.no)} ${esc(a.ad)}</button></td><td class="s">${g.length}</td><td class="s">${puanli(g[0]) ? yuzde(g[0].dogru_orani) : '–'}</td><td class="s">${puanli(s) ? yuzde(s.dogru_orani) : '–'}</td><td class="s">${sure(g.reduce((t, e) => t + (e.sure_sn || 0), 0))}</td><td>${tarih(s.olusturma)}</td></tr>
    <tr class="ayr" id="ayr${i}" hidden><td colspan="7">${g.map((e, n) => `<div class="deneme"><b>${n + 1}. kez</b>, ${tarih(e.olusturma)}. Süre: ${sure(e.sure_sn)}${e.sure_sn > 1800 ? '<span class="rozet u">uzun süre</span>' : ''}. ${puanli(e) ? `Doğru: ${yuzde(e.dogru_orani)}. ` : ''}Yardım: ${esc(yardimMetni(e.yardim))}.
      <ul>${yanitlar(e.yanit).map(([k, v]) => `<li>${esc(k)}: ${esc(v)}</li>`).join('')}</ul></div>`).join('')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>Bu öğrenci henüz etkinlik yapmadı.</p>'}</section>
  <section><h2>Yazılar</h2><p class="not">Burada yazının son hâli görünür. Önceki hâlleri yazı geçmişinde saklanır.</p>
  ${yz.length ? yz.map(y => { const r = yaziOku(y.asama, y.veri); return `<article class="yazi"><h3>${esc(r.baslik || 'Başlıksız')}</h3><small>${y.hafta}. hafta, ${esc(r.tur)}, ${tarih(y.guncelleme)}</small><div class="govde">${esc(r.metin || 'Henüz metin yok.')}</div></article>`; }).join('') + '<div class="gecmis" id="gecmis"><button id="gBtn">Yazı geçmişini göster</button></div>' : '<p>Bu öğrencinin henüz yazısı yok.</p>'}</section>`;
  $('#geri').onclick = liste;
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const r = $('#ayr' + b.dataset.a); r.hidden = !r.hidden; b.setAttribute('aria-expanded', String(!r.hidden)); });
  if ($('#gBtn')) $('#gBtn').onclick = async e => {
    e.target.disabled = true;
    try {
      const g = (await gecmis(o.id)).reverse();
      $('#gecmis').innerHTML = `<h3>Yazı geçmişi (${g.length} kayıt)</h3>` + g.map(x => { const r = yaziOku(x.asama, x.veri); return `<details><summary>${tarih(x.zaman)}, ${x.hafta}. hafta, ${esc(r.tur)}</summary><div class="yazi"><h3>${esc(r.baslik || 'Başlıksız')}</h3><div class="govde">${esc(r.metin || 'Henüz metin yok.')}</div></div></details>`; }).join('');
    } catch (h) { alert(h.m || BAGLANTI); e.target.disabled = false; }
  };
}
async function gecmis(id) { const d = await rpc('ogretmen_gecmis', { p_sifre: sifre, p_ogrenci: id }); if (d.durum !== 'ok') throw { m: DURUM[d.durum] }; return d.gecmis; }

// ───── İndirme ─────
async function indir(dugme, yap) {
  const y = dugme.textContent; dugme.disabled = true; dugme.textContent = 'Hazırlanıyor…';
  try {
    const d = await rpc('ogretmen_verileri', { p_sifre: sifre }); if (d.durum !== 'ok') throw { m: DURUM[d.durum] }; // her zaman en yeni veri
    const g = []; for (const s of d.gecmis_sayisi) g.push(...await gecmis(s.ogrenci_id));
    V = d; const [blob, ad] = yap(d, g), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch (h) { alert(h.m || BAGLANTI); }
  dugme.disabled = false; dugme.textContent = y;
}
const damga = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
const yedekYap = (d, g) => [new Blob([JSON.stringify({ yedek: 'hikaye-yolu', tarih: d.zaman, ogrenciler: d.ogrenciler, yazilar: d.yazilar, yazi_gecmisi: g, ilerleme: d.ilerleme, etkinlik_kayitlari: d.etkinlikler }, null, 1)], { type: 'application/json' }), `hikaye-yolu-yedek-${damga()}.json`];

function excelYap(d, g) {
  const o = Object.fromEntries(d.ogrenciler.map(x => [x.id, x])), kod = id => (o[id] || {}).kod || '', grp = id => (o[id] || {}).grup || '', sayac = {};
  const yaziSatir = (x, t) => { const r = yaziOku(x.asama, x.veri); return [x.kod || kod(x.ogrenci_id), grp(x.ogrenci_id), x.hafta, r.tur, r.baslik || '', r.metin || '', ((r.metin || '').match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || []).length, tarih(t)]; };
  return [xlsx([
    ['Öğrenciler', [['Kod', 'Grup', 'Yaptığı etkinlik', 'Toplam süre (dk)', 'İlk yapışta doğru (%)', 'Bütün yapışlarda doğru (%)', 'Yazı sayısı', 'Son çalışma'],
      ...d.ogrenciler.map(x => { const z = ozet.call(null, x); return [x.kod, x.grup || '', z.etkinlik, Math.round(z.sure / 6) / 10, z.ilkOrt, z.ort, z.yazi, tarih(z.son)]; })], [14, 12, 16, 16, 20, 26, 12, 18]],
    ['Etkinlik kayıtları', [['Kod', 'Grup', 'Hafta', 'Aşama', 'Etkinlik no', 'Etkinlik', 'Kaçıncı kez', 'Başlangıç', 'Bitiş', 'Süre (sn)', 'Deneme sayısı', 'Doğru (%)', 'Dinleme', 'İsveççe ipucu', 'İpucu', 'Sözlük', 'Yanıtlar'],
      ...d.etkinlikler.map(e => { const a = etk(e.hafta, e.etkinlik), s = e.ogrenci_id + e.hafta + e.etkinlik, y = e.yardim || {}; sayac[s] = (sayac[s] || 0) + 1;
        return [kod(e.ogrenci_id), grp(e.ogrenci_id), e.hafta, e.asama, a.no, a.ad, sayac[s], tarih(e.baslangic), tarih(e.bitis), e.sure_sn, e.deneme, puanli(e) ? +e.dogru_orani : null, y.dinle || 0, y.sv || 0, y.ipucu || 0, y.sozluk || 0, yanitlar(e.yanit).map(x => x.join(': ')).join('\n')]; })], [14, 10, 8, 8, 11, 30, 11, 17, 17, 10, 14, 10, 10, 13, 8, 8, 70]],
    ['Yazılar (son hâli)', [['Kod', 'Grup', 'Hafta', 'Tür', 'Başlık', 'Metin', 'Sözcük sayısı', 'Tarih'], ...d.yazilar.map(y => yaziSatir(y, y.guncelleme))], [14, 10, 8, 26, 26, 90, 14, 18]],
    ['Yazı geçmişi', [['Kod', 'Grup', 'Hafta', 'Tür', 'Başlık', 'Metin', 'Sözcük sayısı', 'Tarih'], ...g.map(y => yaziSatir(y, y.zaman))], [14, 10, 8, 26, 26, 90, 14, 18]]
  ]), `hikaye-yolu-veriler-${damga()}.xlsx`];
}

// Kitaplıksız, küçük bir .xlsx yazıcı (sıkıştırmasız zip).
function xlsx(sayfalar) {
  const x = t => String(t).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').slice(0, 32000).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sut = n => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const bas = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  const D = [];
  D.push(['[Content_Types].xml', `${bas}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sayfalar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`]);
  D.push(['_rels/.rels', `${bas}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`]);
  D.push(['xl/workbook.xml', `${bas}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sayfalar.map((s, i) => `<sheet name="${x(s[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`]);
  D.push(['xl/_rels/workbook.xml.rels', `${bas}<Relationships xmlns="${P}/relationships">${sayfalar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sayfalar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`]);
  D.push(['xl/styles.xml', `${bas}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE4F3EF"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`]);
  sayfalar.forEach(([, satirlar, gen], i) => D.push([`xl/worksheets/sheet${i + 1}.xml`, `${bas}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${gen.map((g, c) => `<col min="${c + 1}" max="${c + 1}" width="${g}" customWidth="1"/>`).join('')}</cols><sheetData>${satirlar.map((s, r) => `<row r="${r + 1}">${s.map((v, c) => v == null || v === '' ? '' : typeof v === 'number' ? `<c r="${sut(c)}${r + 1}" s="${r ? 0 : 1}"><v>${v}</v></c>` : `<c r="${sut(c)}${r + 1}" s="${r ? 0 : 1}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${sut(gen.length - 1)}${satirlar.length}"/></worksheet>`]));
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const y of b) c = T[(c ^ y) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const E = new TextEncoder(), par = [], mer = []; let yer = 0, mb = 0;
  const say = (...a) => { const b = new DataView(new ArrayBuffer(a.reduce((t, [, n]) => t + n, 0))); let p = 0; a.forEach(([v, n]) => { n === 2 ? b.setUint16(p, v, true) : b.setUint32(p, v, true); p += n; }); return new Uint8Array(b.buffer); };
  D.forEach(([ad, ic]) => {
    const n = E.encode(ad), b = E.encode(ic), c = crc(b), ort_ = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
    const h = say([0x04034b50, 4], ...ort_), m = say([0x02014b50, 4], [20, 2], ...ort_, [0, 2], [0, 2], [0, 2], [0, 4], [yer, 4]);
    par.push(h, n, b); mer.push(m, n); yer += h.length + n.length + b.length; mb += m.length + n.length;
  });
  return new Blob([...par, ...mer, say([0x06054b50, 4], [0, 2], [0, 2], [D.length, 2], [D.length, 2], [mb, 4], [yer, 4], [0, 2])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

$('#sVazgec').onclick = () => $('#sifreKutu').close();
$('#sifreForm').onsubmit = async e => {
  e.preventDefault(); const y = $('#yeni').value.trim(), h = t => { $('#sHata').textContent = t; };
  if (y.length < 10) return h(DURUM.kisa); if (y !== $('#yeni2').value.trim()) return h('İki yeni şifre aynı değil.');
  $('#sKaydet').disabled = true; h('');
  try { const d = await rpc('ogretmen_sifre_degistir', { p_eski: $('#eski').value.trim(), p_yeni: y }); if (d.durum !== 'ok') throw { m: DURUM[d.durum] }; sifre = y; $('#sifreKutu').close(); alert('Şifren değişti. Yeni şifreni güvenli bir yere yaz.'); }
  catch (x) { h(x.m || BAGLANTI); }
  $('#sKaydet').disabled = false;
};
window.__OGR = { xlsx, excelYap, yedekYap };
girisEkrani();
})();
