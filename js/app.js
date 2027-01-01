(() => {
'use strict';
const C = window.HY_CONFIG, I = window.HY_ICERIK, H = I.hafta;
const app = document.getElementById('app');
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rastgele = a => a[Math.floor(Math.random() * a.length)];
const trKucuk = s => s.toLocaleLowerCase('tr');
const TEST = new URLSearchParams(location.search).has('test');
// ?sifirla=1 → bu cihazdaki tüm kayıtları siler (giriş, ilerleme, yazılar), ilk kez giriyormuş gibi başlar.
if (new URLSearchParams(location.search).has('sifirla')) {
  Object.keys(localStorage).filter(k => k.startsWith('hy_')).forEach(k => localStorage.removeItem(k));
  history.replaceState(null, '', location.pathname);
}
// Deneme verileri 23 Aralık 2026'da yeniden silindi: her cihazda eski kopyalar bir kez temizlenir, sonraki kayıtlara dokunulmaz.
const TEMIZLIK = '2026-12-23';
if (localStorage.getItem('hy_temizlik') !== TEMIZLIK) {
  Object.keys(localStorage).filter(k => k.startsWith('hy_')).forEach(k => localStorage.removeItem(k));
  localStorage.setItem('hy_temizlik', TEMIZLIK);
}
const OVGU = ['Harika!', 'Süper!', 'Aferin!', 'Çok iyi!', 'Mükemmel!', 'Bravo!', 'Tam isabet!'];
const cumleSay = t => (t.match(/[^.!?…]*[a-zçğıöşüâ][^.!?…]*[.!?…]+/gi) || []).length;

// ───────────── Durum ve yerel kayıt ─────────────
const S = { kod: null, ad: '', ilerleme: {}, yazilar: {}, ogretmen: [] };
const LS = k => `hy_${S.kod}_h${H}_${k}`;
function kaydetYerel() {
  localStorage.setItem(LS('ilerleme'), JSON.stringify(S.ilerleme));
  localStorage.setItem(LS('yazilar'), JSON.stringify(S.yazilar));
}
// Sıfırlanan deneme: bu andan önce bitirilmiş 4. aşama yazıları cihazdan ya da eski bir sekmeden geri gelmesin.
const SIFIR4 = '2026-12-21T15:05:27.000Z';
const eski4 = v => !!(v && v.bitti && v.bitti < SIFIR4);
function yukleYerel() {
  try {
    S.ilerleme = JSON.parse(localStorage.getItem(LS('ilerleme')) || '{}');
    S.yazilar = JSON.parse(localStorage.getItem(LS('yazilar')) || '{}');
    I.metinler = JSON.parse(localStorage.getItem(LS('metinler')) || '{}');
  } catch (e) { S.ilerleme = {}; S.yazilar = {}; I.metinler = {}; }
  if (eski4(S.yazilar[4])) { delete S.yazilar[4]; delete S.ilerleme['4.1']; kaydetYerel(); }
}
// Hikâye metinleri uygulama dosyalarında değil, Supabase'te durur; yalnızca geçerli kodla gelir.
async function metinleriYukle() {
  try {
    const m = await rpc('metin_getir', { p_kod: S.kod, p_hafta: H });
    if (m && Object.keys(m).length) { I.metinler = m; localStorage.setItem(LS('metinler'), JSON.stringify(m)); }
  } catch (e) { /* önbellekteki metinlerle devam */ }
  sesleriGetir();
  // Resimli kitapları girişten hemen sonra arka planda hazırla; 1.2'de beklemeden açılsın.
  Object.entries(I.metinler || {}).forEach(([ad, v]) => { if (v && v.kitapAnahtar) kitapCoz(ad, v.kitapAnahtar).catch(() => {}); });
  return I.metinler;
}
// Hazır ses kayıtları (tr-TR Ahmet, ince ton). Telif nedeniyle Supabase'te durur; yalnızca bellekte tutulur.
let KAYIT = {};
async function sesleriGetir() {
  if (Object.keys(KAYIT).length) return;
  try { const k = await rpc('ses_getir', { p_kod: S.kod, p_hafta: H }); if (k) KAYIT = k; } catch (e) { /* tarayıcı sesiyle devam */ }
}
function sesAnahtar(m) {
  const s = m.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim(); let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
let calan = null;
// ses/liste.json: uygulamayla gelen ses dosyalarının anahtarları.
let DOSYA_SES = new Set();
fetch('ses/liste.json?v=239').then(r => r.json()).then(l => { DOSYA_SES = new Set(l); }).catch(() => {});

// ───────────── Supabase ─────────────
async function rpc(fn, body) {
  const r = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
const KUYRUK = 'hy_kuyruk';
async function guvenliRpc(fn, body) {
  try { return await rpc(fn, body); }
  catch (e) {
    const q = JSON.parse(localStorage.getItem(KUYRUK) || '[]'); q.push({ fn, body });
    localStorage.setItem(KUYRUK, JSON.stringify(q)); return null;
  }
}
async function kuyrukGonder() {
  const q = JSON.parse(localStorage.getItem(KUYRUK) || '[]').filter(x => !eski4(x.body && x.body.p_veri)); if (!q.length) return;
  const kalan = [];
  for (const x of q) { try { await rpc(x.fn, x.body); } catch (e) { kalan.push(x); } }
  localStorage.setItem(KUYRUK, JSON.stringify(kalan));
}
async function senkron() {
  try {
    await kuyrukGonder();
    await metinleriYukle();
    const il = await rpc('ilerleme_getir', { p_kod: S.kod, p_hafta: H });
    (il || []).forEach(x => {
      const o = S.ilerleme[x.etkinlik] || {};
      S.ilerleme[x.etkinlik] = { asama: x.asama, xp: Math.max(o.xp || 0, x.xp), yildiz: Math.max(o.yildiz || 0, x.yildiz) };
    });
    const yz = await rpc('yazi_getir', { p_kod: S.kod, p_hafta: H });
    S.ogretmen = [];
    (yz || []).forEach(x => {
      if (x.asama === 4 && eski4(x.veri)) return;
      if (!S.yazilar[x.asama]) S.yazilar[x.asama] = x.veri;
      if (x.ogretmen_geri_bildirim) S.ogretmen.push(x);
    });
    kaydetYerel();
    return true;
  } catch (e) { return false; }
}
const yaziZamanlayici = {};
function yaziKaydet(asama, hemen) {
  kaydetYerel();
  clearTimeout(yaziZamanlayici[asama]);
  const gonder = () => guvenliRpc('yazi_kaydet', { p_kod: S.kod, p_hafta: H, p_asama: asama, p_veri: S.yazilar[asama] });
  if (hemen) return gonder();
  yaziZamanlayici[asama] = setTimeout(gonder, 1500);
}

// ───────────── Ses, konuşma, konfeti ─────────────
let AC;
// Yıldız alınınca parıltı halkası ve dağılan küçük yıldızlar.
function yildizPatla(sahne, y) {
  if (!sahne) return; const r = sahne.getBoundingClientRect(), b = y.getBoundingClientRect(), x = b.left - r.left + b.width / 2, yy = b.top - r.top + b.height / 2;
  const halka = document.createElement('i'); halka.className = 'pf-halka'; halka.style.left = x + 'px'; halka.style.top = yy + 'px'; sahne.appendChild(halka); setTimeout(() => halka.remove(), 800);
  for (let k = 0; k < 10; k++) { const p = document.createElement('span'); p.className = 'pf-kivilcim'; p.textContent = k % 2 ? '✨' : '⭐';
    const a = k / 10 * Math.PI * 2, d = 50 + Math.random() * 30; p.style.left = x + 'px'; p.style.top = yy + 'px';
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px'); sahne.appendChild(p); setTimeout(() => p.remove(), 900); }
}
// Hazine sandığı çizimi; açık hâlinde altınlar parlar.
// Rota robotu: yolun eğrisini (180,200 → kenar) izleyerek yürür; geri=true ise başa döner.
function robotYuru(R, ux, son, geri) {
  const P = (t) => { const u = 1 - t, p0 = [180, 200], p1 = [180, 130], p2 = [ux === 70 ? 70 : 290, 130], p3 = [ux === 70 ? 60 : 300, 60];
    return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]); };
  const t0 = performance.now(), SURE = 900;
  const adim = now => { let k = Math.min(1, (now - t0) / SURE); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const t = (geri ? 1 - k : k) * son, [x, y] = P(t);
    R.style.left = x / 360 * 100 + '%'; R.style.bottom = (1 - y / 200) * 100 + '%';
    if (k < 1 && R.isConnected) requestAnimationFrame(adim); };
  requestAnimationFrame(adim);
}
function sandikSVG(acik) {
  return `<svg viewBox="0 0 120 100" class="sandik${acik ? ' acik' : ''}" aria-hidden="true">
    ${acik ? '<g class="sk-altin"><circle cx="45" cy="44" r="9" fill="#ffd84d" stroke="#e0a800" stroke-width="2"/><circle cx="62" cy="38" r="9" fill="#ffd84d" stroke="#e0a800" stroke-width="2"/><circle cx="78" cy="46" r="9" fill="#ffd84d" stroke="#e0a800" stroke-width="2"/><path d="M60 14l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff36b"/></g>' : ''}
    <rect x="16" y="50" width="88" height="44" rx="8" fill="#b5651d" stroke="#6b3a10" stroke-width="4"/>
    <g class="sk-kapak"><path d="M16 52 V40 a44 22 0 0 1 88 0 V52 Z" fill="#cf7a2e" stroke="#6b3a10" stroke-width="4"/><rect x="52" y="22" width="16" height="30" fill="#ffc93c" stroke="#a87400" stroke-width="2"/></g>
    <rect x="16" y="56" width="88" height="8" fill="#ffc93c" stroke="#a87400" stroke-width="2"/><rect x="52" y="50" width="16" height="44" fill="#ffc93c" stroke="#a87400" stroke-width="2"/>
    <rect x="54" y="62" width="12" height="14" rx="3" fill="#6b3a10"/><circle cx="60" cy="68" r="2.5" fill="#ffc93c"/></svg>`;
}
function ses(tur) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    // Tarayıcı sesi henüz açmadıysa notaları biriktirme; biriken sesler sonra topluca çalıp görüntüyle uyumsuz olur.
    if (AC.state !== 'running') { AC.resume(); return; }
    const notalar = { dogru: [[660, 0], [880, .09]], yanlis: [[230, 0], [170, .13]], bitti: [[523, 0], [659, .11], [784, .22], [1047, .33]], tik: [[520, 0]], yildiz: [[988, 0], [1319, .07], [1568, .14], [1976, .21], [2637, .3]] }[tur];
    notalar.forEach(([f, t]) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
      o.type = tur === 'yanlis' ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(tur === 'tik' ? .06 : .16, s + .02);
      g.gain.exponentialRampToValueAtTime(.0001, s + .2);
      o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + .22);
    });
  } catch (e) { /* ses yoksa sessiz devam */ }
}
let trSes = null;
// Yalnızca Türkçe ses kullanılır. Öncelik: doğal (Natural/Online) erkek sesi → diğer Türkçe sesler.
// Erkek sesi biraz ince tonla (pitch) okutulur; böylece çocuk sesine yaklaşır.
let sesTon = 1.15;
function sesleriYukle() {
  const tr = speechSynthesis.getVoices().filter(x => x.lang && x.lang.toLowerCase().replace('_', '-').startsWith('tr'));
  const puanla = x => (/natural|online|neural/i.test(x.name) ? 4 : 0) + (/ahmet|tolga|erkek|male/i.test(x.name) ? 2 : 0) + (/google/i.test(x.name) ? 1 : 0);
  trSes = tr.sort((a, b) => puanla(b) - puanla(a))[0] || null;
  sesTon = trSes && /ahmet|tolga|erkek|male/i.test(trSes.name) ? 1.35 : 1.15;
}
if ('speechSynthesis' in window) { sesleriYukle(); speechSynthesis.onvoiceschanged = sesleriYukle; }
function konus(metin, bitti, hiz) {
  if (typeof D === 'object' && D) D._sonKonus = Date.now();
  // Yeni bir ses başlarken öncekini sustur: iki ses asla üst üste çalmaz.
  if (calan) { const o = calan; calan = null; o._iptal = true; o.pause(); }
  if ('speechSynthesis' in window && speechSynthesis.speaking) speechSynthesis.cancel();
  const anahtar = sesAnahtar(metin);
  if (TEST) (window.__KONUS = window.__KONUS || []).push(metin);
  // Uygulamayla gelen hazır ses dosyaları (ses/ klasörü; birlikte yazmanın sabit cümleleri).
  // Gemini (Aoede) ile hazırlanmış sesler .wav olarak gelir (liste.json'da "anahtar.wav").
  const wav = DOSYA_SES.has(anahtar + '.wav');
  if (wav || (!KAYIT[anahtar] && DOSYA_SES.has(anahtar))) { // .wav (Gemini Aoede/Charon) eski Supabase kaydından önce gelir.
    const a = new Audio('ses/' + anahtar + (wav ? '.wav' : '.mp3')); a.playbackRate = 1.0; calan = a; let tamam = false;
    const son = () => { if (tamam || a._iptal) return; tamam = true; if (calan === a) calan = null; bitti && bitti(); };
    a.onended = son; a.onerror = son; a._son = son; a.play().catch(son); return;
  }
  const kayit = KAYIT[anahtar];
  if (TEST && !kayit && metin) (window.__EKSIK = window.__EKSIK || new Set()).add(metin);
  if (kayit) {
    const a = new Audio('data:audio/mpeg;base64,' + kayit); calan = a; let tamam = false;
    const son = () => { if (tamam || a._iptal) return; tamam = true; if (calan === a) calan = null; bitti && bitti(); };
    a.playbackRate = hiz && hiz < .8 ? .8 : 1; a.onended = son; a.onerror = son; a._son = son;
    a.onloadedmetadata = () => setTimeout(son, (a.duration / a.playbackRate + 1.5) * 1000);
    setTimeout(() => { if (!a.duration) son(); }, 4000);
    a.play().catch(son); return;
  }
  if (!('speechSynthesis' in window)) { bilgiKutusu('Bu cihazda sesli okuma yok.'); bitti && bitti(); return; }
  // Şapkalı harfler (hikâye, rüzgâr) bazı seslerde yanlış okunur; tarayıcı sesine düz harfle verilir.
  const u = new SpeechSynthesisUtterance(metin.replace(/[“”"]/g, '').replace(/â/g, 'a').replace(/Â/g, 'A').replace(/î/g, 'i').replace(/û/g, 'u'));
  if (!trSes) sesleriYukle();
  if (!trSes && speechSynthesis.getVoices().length) {
    // Türkçe ses yoksa yabancı aksanla okutmak yerine uyar.
    if (!konus._uyari) { konus._uyari = 1; bilgiKutusu('Bu tarayıcıda Türkçe ses yok. En iyi ses için Microsoft Edge kullan.', 6000); }
    setTimeout(() => bitti && bitti(), Math.min(6000, 300 + metin.length * 55)); return;
  }
  u.lang = 'tr-TR'; if (trSes) u.voice = trSes; u.rate = hiz || .9; u.pitch = sesTon;
  u.onend = () => bitti && bitti(); u.onerror = () => bitti && bitti();
  speechSynthesis.speak(u);
}
function sustur() { if (calan) { const a = calan; calan = null; a.pause(); a._son && a._son(); } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function konfeti() {
  const cv = $('#konfeti'), ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const renk = ['#2BA6E8', '#9B6CF0', '#F5B100', '#FF6B6B', '#2FC27A'];
  const p = Array.from({ length: 150 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5, vx: (Math.random() - .5) * 4,
    vy: 2 + Math.random() * 4, r: 6 + Math.random() * 6, c: rastgele(renk), a: Math.random() * 6 }));
  let t = 0;
  (function ad() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    p.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += .05; q.a += .1; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.fillStyle = q.c; ctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); ctx.restore(); });
    if (++t < 220) requestAnimationFrame(ad); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}
function bilgiKutusu(html, sure = 3500) {
  document.querySelectorAll('.sozluk-kutu').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'sozluk-kutu'; d.innerHTML = html; document.body.appendChild(d);
  setTimeout(() => d.remove(), sure);
}

// ───────────── Maskot: Yazbot (sevimli yazar robot) ─────────────
function maskot(mod = 'mutlu', ek = '') {
  const K = '#1E3A34';
  const agiz = mod === 'uzgun'
    ? `<path d="M50 82 Q60 76 70 82" stroke="#7CF0D8" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<path d="M49 77 Q60 87 71 77" stroke="#7CF0D8" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const ekstra = mod === 'dedektif'
    ? '<g transform="translate(100 104)"><line x1="8" y1="8" x2="18" y2="18" stroke="#7a5a2f" stroke-width="7" stroke-linecap="round"/><circle r="11" fill="#e9f6ff" fill-opacity=".85" stroke="#7a5a2f" stroke-width="5"/></g>'
    : mod === 'dusunen' ? '<text x="96" y="34" font-size="28" font-weight="900" fill="#EE6C2D" font-family="Nunito">?</text>'
    : mod === 'kalem' ? `<g transform="translate(102 112) rotate(30)"><rect x="-4" y="-22" width="8" height="30" rx="2" fill="#FFC53D" stroke="${K}" stroke-width="2"/><path d="M-4 8 L0 17 L4 8 Z" fill="#F6D9B0" stroke="${K}" stroke-width="2"/></g>` : '';
  return `<svg class="maskot ${ek}" viewBox="0 0 120 150" aria-label="Yazbot">
    <line x1="60" y1="22" x2="60" y2="8" stroke="${K}" stroke-width="3"/><circle class="anten" cx="60" cy="7" r="6" fill="#EE6C2D" stroke="${K}" stroke-width="2.5"/>
    <rect x="14" y="44" width="10" height="22" rx="5" fill="#EE6C2D" stroke="${K}" stroke-width="2.5"/><rect x="96" y="44" width="10" height="22" rx="5" fill="#EE6C2D" stroke="${K}" stroke-width="2.5"/>
    <rect x="22" y="22" width="76" height="68" rx="26" fill="#F4F7F6" stroke="${K}" stroke-width="3"/>
    <rect x="32" y="36" width="56" height="44" rx="18" fill="#1E3A34"/>
    <ellipse cx="47" cy="56" rx="6" ry="8" fill="#7CF0D8"/><ellipse cx="73" cy="56" rx="6" ry="8" fill="#7CF0D8"/>
    <circle cx="49" cy="53" r="2" fill="#fff"/><circle cx="75" cy="53" r="2" fill="#fff"/>
    ${agiz}
    <ellipse cx="34" cy="74" rx="4" ry="2.5" fill="#FF8FA3" opacity=".8"/><ellipse cx="86" cy="74" rx="4" ry="2.5" fill="#FF8FA3" opacity=".8"/>
    <rect x="34" y="94" width="52" height="40" rx="16" fill="#F4F7F6" stroke="${K}" stroke-width="3"/>
    <rect x="47" y="104" width="26" height="14" rx="5" fill="#13806F"/><circle cx="60" cy="111" r="3" fill="#7CF0D8"/>
    <rect x="26" y="98" width="10" height="26" rx="5" fill="#F4F7F6" stroke="${K}" stroke-width="2.5"/><rect x="84" y="98" width="10" height="26" rx="5" fill="#F4F7F6" stroke="${K}" stroke-width="2.5"/>
    <rect x="42" y="132" width="13" height="12" rx="4" fill="#EE6C2D" stroke="${K}" stroke-width="2.5"/><rect x="65" y="132" width="13" height="12" rx="4" fill="#EE6C2D" stroke="${K}" stroke-width="2.5"/>
    ${ekstra}</svg>`;
}

// ───────────── Açılış: 6 haftalık yazar yolculuğu ─────────────
function acilis() {
  sustur(); D = null; document.body.classList.add('genis'); document.body.classList.remove('kitapli'); window.scrollTo(0, 0);
  // Öğrenci en az bir etkinliği bitirdiyse "devam et", hiç başlamadıysa "başla" görür.
  const basladiMi = !!localStorage.getItem('hy_kod') && Object.keys(S.ilerleme || {}).length > 0;
  const xs = [70, 230, 390, 550, 710, 870], ys = [250, 170, 250, 170, 250, 170];
  const yol = `M10 290 ` + xs.map((x, i) => `L${x} ${ys[i]}`).join(' ') + ' L1010 110';
  app.innerHTML = `<div class="acilis">
    <div class="a-ust">${logoHTML()}<button class="a-gec" id="aGec">Geç ›</button></div>
    <div class="a-baslik"><div class="k-ust-yazi"><span class="nokta"></span>YAZARLIK ATÖLYESİ</div>
      <h1>Yazarlık Atölyesine <em>hoş geldin!</em></h1>
      <p>Yazar olma yolculuğuna başlıyoruz. <b>6 haftayı</b> tamamla, gerçek bir yazar ol!</p></div>
    <div class="a-sahne">
      <svg class="a-yol" viewBox="0 0 1040 340" preserveAspectRatio="xMidYMid meet">
        <path d="${yol}" class="ay-arka"/><path d="${yol}" class="ay-on" id="ayOn"/>
        ${xs.map((x, i) => `<g class="ay-d" id="ayd${i}"><circle cx="${x}" cy="${ys[i]}" r="30"/><text x="${x}" y="${ys[i] + 7}">${i + 1}</text>
          <text class="ay-ad" x="${x}" y="${ys[i] + 62}">${i + 1}. Hafta</text></g>`).join('')}
        <g id="ayBayrak" class="ay-bayrak"><line x1="1000" y1="110" x2="1000" y2="40" stroke="#1E3A34" stroke-width="4"/><path d="M1000 42 L1036 54 L1000 66 Z" fill="#EE6C2D"/><text x="985" y="140">🏆</text></g>
      </svg>
      <div class="a-robot" id="aRobot">${maskot('kalem')}</div>
      <div class="a-balon" id="aBalon">Hadi başlayalım!</div><button class="a-ses" id="aSes">🔊 Sesi açmak için dokun</button>
    </div>
    <div class="a-final" id="aFinal"><h2>🏆 6 haftanın sonunda sen de bir yazar olacaksın!</h2><p>Her hafta yeni bir metin yazacak, adım adım ilerleyeceksin.</p></div>
    <div class="a-dugmeler">${basladiMi ? '<button class="btn" id="aDevam">Yolculuğa devam et ↻</button>' : '<button class="btn" id="aBasla">Yolculuğa başla →</button>'}</div>
  </div>`;
  const bitir = () => { localStorage.setItem('hy_acilis', '1'); giris(true); };
  if ($('#aDevam')) $('#aDevam').onclick = bitir;
  // Tarayıcılar sesi ancak bir dokunuştan sonra açar: ilk dokunuşta sesi aç, ipucunu gizle.
  const sesAc = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) {} const i = $('#aSes'); if (i) i.remove(); };
  app.querySelector('.acilis').addEventListener('pointerdown', sesAc, { once: true });
  $('#aGec').onclick = bitir; if ($('#aBasla')) $('#aBasla').onclick = bitir;
  const svg = app.querySelector('.a-yol'), robot = $('#aRobot'), balon = $('#aBalon'), path = $('#ayOn');
  const L = path.getTotalLength(); path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
  const nokta = (x, y) => { const r = svg.getBoundingClientRect(), s = Math.min(r.width / 1040, r.height / 340), ox = (r.width - 1040 * s) / 2, oy = (r.height - 340 * s) / 2;
    return [ox + x * s, oy + y * s, s]; };
  // her haftanın yol üzerindeki uzunluk noktasını bul
  const hedef = xs.map((x, i) => { let lo = 0, hi = L; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (path.getPointAtLength(m).x < x) lo = m; else hi = m; } return hi; });
  hedef.push(L);
  const sozler = ['1. hafta: Hikâye yazıyorum!', '2. hafta: Yeni bir metin!', '3. hafta: Yazmaya devam!', '4. hafta: Yarısını geçtim!', '5. hafta: Az kaldı!', '6. hafta: Son adım!', 'Hedef: Yazar olmak! 🏆'];
  const sonraki = f => setTimeout(() => f(performance.now()), 16);
  let t0 = null, adim = -1, tur = 0; const SURE = 9000;
  const tSes = x => { if (tur === 0) ses(x); }; // ses yalnızca ilk turda çalar
  const kare = ts => {
    if (!app.contains(svg)) return;
    if (t0 === null) t0 = ts;
    const oran = Math.min(1, (ts - t0) / SURE), uz = oran * L, p = path.getPointAtLength(uz);
    path.style.strokeDashoffset = L - uz;
    const [px, py, s] = nokta(p.x, p.y);
    robot.style.transform = `translate(${px - 45}px, ${py - 118}px)`;
    const yeni = hedef.findIndex(h => uz < h - 1); const gecilen = yeni === -1 ? 6 : yeni;
    if (gecilen > adim + 1 || (gecilen === adim + 1 && gecilen > 0 && adim < gecilen - 1)) {}
    while (adim < gecilen - 1 || (oran >= 1 && adim < 6)) {
      adim++;
      if (adim < 6) { $('#ayd' + adim).classList.add('yandi'); tSes('dogru'); }
      balon.textContent = sozler[adim]; balon.classList.remove('pop'); void balon.offsetWidth; balon.classList.add('pop');
    }
    balon.style.transform = `translate(${px - 10}px, ${py - 170}px)`;
    if (oran < 1) sonraki(kare);
    else { $('#ayBayrak').classList.add('yandi'); robot.classList.add('zipla'); tSes('bitti'); konfeti(); setTimeout(konfeti, 900);
      setTimeout(() => $('#aFinal').classList.add('goster'), 600);
      setTimeout(yenidenBaslat, 4500); }
  };
  // Sona gelince birkaç saniye sonra robot başa dönüp yolculuğu yeniden yapar.
  function yenidenBaslat() {
    if (!app.contains(svg)) return;
    app.querySelectorAll('.ay-d.yandi').forEach(g => g.classList.remove('yandi'));
    $('#ayBayrak').classList.remove('yandi'); robot.classList.remove('zipla');
    t0 = null; adim = -1; tur++; balon.textContent = 'Hadi yine başlayalım!';
    path.style.strokeDashoffset = L;
    setTimeout(() => sonraki(kare), 700);
  }
  setTimeout(() => sonraki(kare), 900);
}

// ───────────── İlerleme kuralları ─────────────
const DUZ = []; I.asamalar.forEach(a => a.etkinlikler.forEach(e => DUZ.push({ a, e })));
const tamam = id => !!S.ilerleme[id];
const acik = i => TEST || i === 0 || tamam(DUZ[i - 1].e.id);
const asamaTamam = a => a.etkinlikler.every(e => tamam(e.id));

// Haftalar: yalnızca açılan haftaların türü yazılır, diğerleri "yakında" görünür.
const HAFTALAR = [
  { no: 1, tur: 'Hikâye', ikon: '📖', renk: 'yesil', acik: true, alt: 'Bir olay anlat, kahramanını yaşat.' },
  { no: 2, renk: 'turuncu' }, { no: 3, renk: 'mavi' }, { no: 4, renk: 'pembe' }, { no: 5, renk: 'sari' }, { no: 6, renk: 'mor' }
];
const ADIMLAR = [
  { ikon: '📖', ad: 'Tanı', alt: 'Metni oku, dinle.' },
  { ikon: '🔍', ad: 'Keşfet', alt: 'Nasıl yazılmış, bul.' },
  { ikon: '🤝', ad: 'Birlikte yaz', alt: 'Adım adım dene.' },
  { ikon: '✏️', ad: 'Kendin yaz', alt: 'Kendi metnini yaz.' },
  { ikon: '✅', ad: 'Kontrol et', alt: 'Gözden geçir, gönder.' }
];
function logoHTML() { return '<div class="logo"><span class="logo-k">✏️<i></i></span>Yazma Atölyesi</div>'; }
function yolculukSVG() {
  // 6 haftalık zikzak yolculuk çizgisi; robot bu yol üzerinde sürekli yürür.
  const xs = [50, 170, 290, 410, 530, 650], ys = [170, 120, 170, 120, 170, 110];
  const yol = xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${ys[i]}`).join(' ');
  return `<svg class="yolculuk" viewBox="0 0 730 260" aria-hidden="true">
    <path d="${yol}" class="yol-arka"/><path d="${yol}" class="yol-on" id="kYol"/>
    ${xs.map((x, i) => `<g class="y-dugum" style="--g:${i * .5}s"><circle cx="${x}" cy="${ys[i]}" r="17"/><text x="${x}" y="${ys[i] + 6}">${i + 1}</text>
      <text class="y-ad" x="${x}" y="${ys[i] + 46}">${i + 1}. Hafta</text></g>`).join('')}
    <circle cx="${xs[5] + 34}" cy="${ys[5] - 30}" r="26" fill="#FFD84D" stroke="#EE6C2D" stroke-width="3"/><text x="${xs[5] + 34}" y="${ys[5] - 18}" font-size="34" text-anchor="middle">🏆</text>
  </svg>`;
}

// ───────────── Karşılama ve giriş ─────────────
function giris(acilisGecildi = false) {
  const kayitli = localStorage.getItem('hy_kod');
  if (!kayitli && !acilisGecildi) { acilis(); return; }
  if (kayitli) { S.kod = kayitli; S.ad = localStorage.getItem('hy_ad') || ''; yukleYerel(); harita(); senkron().then(ok => ok && !D && harita()); return; }
  document.body.classList.add('genis');
  app.innerHTML = `
  <header class="k-ust">${logoHTML()}<nav><a href="#" id="kGeri">← Başa dön</a><a href="#nasil">Nasıl ilerlerim?</a><a href="#haftalar">Haftalar</a>
    <button class="btn kucuk" id="ustGir">Giriş yap</button></nav></header>
  <section class="k-hero">
    <div class="k-sol">
      <div class="k-ust-yazi"><span class="nokta"></span>YAZAR OLMA YOLCULUĞU</div>
      <h1>Yazma Atölyesine <em>hoş geldin</em>, genç yazar<b>.</b></h1>
      <p class="k-giris">6 hafta boyunca okuyacak, keşfedecek ve kendi Türkçe metinlerini yazacaksın. Her adımda biraz daha yazar olacaksın!</p>
      <div class="k-kod">
        <input id="kod" placeholder="Yazar kodun" maxlength="16" autocomplete="off" autocapitalize="characters">
        <button class="btn" id="gir">Yolculuğa başla →</button>
      </div>
      <div class="hata" id="hata"></div>
      <button class="a-tekrar" id="aTekrar">▶ Yolculuğu tekrar izle</button>
      <div class="k-rozetler"><span>✓ Kendi hızında</span><span>✓ Türkçe ve İsveççe destek</span><span>✓ Sesli okuma</span></div>
    </div>
    <div class="k-sag">
      <div class="k-sag-baslik">BİR YAZARIN YOLCULUĞU</div>
      <div class="k-kart">
        <div class="k-balon"><small>YOLCULUĞUN SONUNDA</small><b>Bir fikirden bir hikâyeye!<br>6 haftanın sonunda sen de bir yazar olacaksın.</b></div>
        ${yolculukSVG()}
        <div class="k-maskot">${maskot('kalem', 'zipla')}</div>
      </div>
    </div>
  </section>
  <section class="k-bolum" id="nasil">
    <h2>Oku, keşfet, yaz</h2><p class="k-alt">Her hafta aynı beş adımla ilerlersin. Bir adımı bitirince sonraki açılır.</p>
    <div class="k-adimlar">${ADIMLAR.map((a, i) => `<div class="k-adim"><div class="k-adim-ikon">${a.ikon}</div><div class="k-no">${i + 1}</div><h3>${a.ad}</h3><p>${a.alt}</p></div>`).join('')}</div>
  </section>
  <section class="k-bolum gri" id="haftalar">
    <h2>6 hafta, 6 yazma serüveni</h2><p class="k-alt">Her hafta yeni bir metin türü ve yeni bir yazma görevi seni bekliyor.</p>
    <div class="k-haftalar">${HAFTALAR.map(h => `<div class="k-hafta ${h.acik ? '' : 'kapali'}">
      <div class="k-hafta-ust h-${h.renk}"><span>${h.no}. Hafta</span><div class="k-hafta-ikon">${h.acik ? h.ikon : '🔒'}</div></div>
      <div class="k-hafta-govde"><h3>${h.acik ? esc(h.tur) + ' yazıyorum' : 'Yakında açılacak'}</h3><p>${h.acik ? esc(h.alt) : 'Önceki haftayı bitirince bu serüven açılır.'}</p>
      ${h.acik ? `<ul>${ADIMLAR.map(a => `<li>${a.ikon} ${a.ad}</li>`).join('')}</ul>` : ''}</div></div>`).join('')}</div>
  </section>
  <footer class="k-alt-bilgi">${logoHTML()}<span>İsveç’teki genç yazarlar için Türkçe yazma atölyesi</span></footer>`;
  const gir = async () => {
    const k = $('#kod').value.trim().toUpperCase(); if (!k) { $('#kod').focus(); return; }
    $('#gir').disabled = true;
    try {
      const r = await rpc('giris', { p_kod: k });
      if (!r) { $('#hata').textContent = 'Bu kodu bulamadım. Öğretmenine sor.'; ses('yanlis'); $('#gir').disabled = false; return; }
      S.kod = r.kod; S.ad = r.takma_ad || '';
    } catch (e) { $('#hata').textContent = 'İnternete bağlanamadım. Bağlantını kontrol et.'; $('#gir').disabled = false; return; }
    localStorage.setItem('hy_kod', S.kod); localStorage.setItem('hy_ad', S.ad);
    yukleYerel(); await senkron(); ses('bitti'); harita();
  };
  $('#gir').onclick = gir; $('#kod').onkeydown = e => { if (e.key === 'Enter') gir(); };
  // Robot yolculuk çizgisi üzerinde sürekli ileri-geri yürür.
  { const yolEl = $('#kYol'), svg = yolEl.ownerSVGElement, rob = app.querySelector('.k-maskot'), kart = app.querySelector('.k-kart'), L = yolEl.getTotalLength(), SURE = 9000; let t0 = null;
    const adim = ts => { if (!app.contains(rob)) return; if (t0 === null) t0 = ts; const o = ((ts - t0) % SURE) / SURE;
      const p = yolEl.getPointAtLength(o * L), m = svg.getScreenCTM(), k = kart.getBoundingClientRect();
      if (m) { const x = p.x * m.a + m.e - k.left, y = p.y * m.d + m.f - k.top; rob.style.transform = `translate(${x - 42}px, ${y - 96}px) `; }
      requestAnimationFrame(adim); };
    requestAnimationFrame(adim); }
  $('#aTekrar').onclick = acilis; $('#kGeri').onclick = e => { e.preventDefault(); acilis(); };
  $('#ustGir').onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); $('#kod').focus(); };
}

// ───────────── Harita ─────────────
function harita() {
  Object.keys(KITAP_CER).forEach(kitapCerceveAt);
  sustur(); D = null; document.body.classList.remove('genis', 'kitapli');
  const xp = Object.values(S.ilerleme).reduce((t, x) => t + (x.xp || 0), 0);
  const yildiz = Object.values(S.ilerleme).reduce((t, x) => t + (x.yildiz || 0), 0);
  const aktif = I.asamalar.find(a => !asamaTamam(a)) || I.asamalar[I.asamalar.length - 1];
  const siradaki = DUZ.findIndex((x, i) => acik(i) && !tamam(x.e.id));
  // Sıradaki etkinlik kitapla açılıyorsa kitabı haritadayken arka planda kur.
  // Bütün kitaplı etkinliklerin kitapları haritadayken arka planda kurulur (öğrenci hangisini açarsa açsın hazır olsun).
  DUZ.forEach(d => d.e.ekranlar.forEach(x => { if (x.tur === 'ekitap' && x.kitap) { const p = kitapCerceve(x.kitap, (I.metinler[x.metin] || {}).kitapAnahtar); if (p) p.catch(() => {}); } }));
  const bitenSayi = DUZ.filter(x => tamam(x.e.id)).length;
  const OFS = [0, 60, 85, 60, 0, -60, -85, -60];
  let html = `<div class="ustbar">${logoHTML()}<div class="bosluk"></div><div class="rozet" title="Yazar puanı">✏️ ${xp}</div><div class="rozet" title="Yıldız">⭐ ${yildiz}</div>
    <button class="ikon-btn" id="basa" title="Başlangıç ekranı">🏠</button><button class="ikon-btn" id="cikis" title="Çıkış">🚪</button></div>
    <div class="h-karsilama"><div class="h-metin"><small>1. HAFTA · ${esc(HAFTALAR[0].tur.toLocaleUpperCase('tr'))}</small>
      <h1>Merhaba${S.ad ? ', ' + esc(S.ad) : ''}! ${bitenSayi === DUZ.length ? '1. haftayı bitirdin! 🎉' : bitenSayi ? 'Yazar yolculuğun sürüyor.' : 'Yazar yolculuğun başlıyor.'}</h1>
      <p>${bitenSayi === DUZ.length ? 'Tebrikler, ilk hikâyeni yazdın! Yazar olmaya bir adım daha yaklaştın.' : `${DUZ.length} etkinlikten ${bitenSayi} tanesini bitirdin. Sıradaki adıma hazır mısın?`}</p></div>
      ${maskot(bitenSayi === DUZ.length ? 'mutlu' : 'kalem', 'zipla')}</div>
    <div class="asama-serit">${I.asamalar.map(a => {
      const n = a.etkinlikler.filter(e => tamam(e.id)).length, t = a.etkinlikler.length;
      return `<div class="adim ${a === aktif ? 'su-an' : ''}"><div class="cubuk"><i class="r-${a.renk}" style="width:${n / t * 100}%;box-shadow:none"></i></div>${a.ikon} ${esc(ADIMLAR[a.no - 1].ad)}</div>`;
    }).join('')}</div>`;
  S.ogretmen.forEach(o => {
    html += `<div class="ogretmen-mektup"><b>💌 Öğretmeninden mektup var!</b><p style="margin:8px 0 0;font-weight:600;white-space:pre-wrap">${esc(o.ogretmen_geri_bildirim)}</p></div>`;
  });
  html += '<div class="harita">';
  let sayac = 0;
  I.asamalar.forEach(a => {
    const ilk = DUZ.findIndex(x => x.a === a), kilitli = !acik(ilk);
    html += `<div class="ada r-${a.renk} ${kilitli ? 'kilitli' : ''}"><div class="buyuk">${kilitli ? '🔒' : a.ikon}</div><div>
      <div class="no">${a.no}. aşama · ${esc(a.resmiAd)}</div><h2>${esc(a.ad)}</h2><p>${esc(a.aciklama)}</p></div></div><div class="yol">`;
    a.etkinlikler.forEach(e => {
      const i = DUZ.findIndex(x => x.e === e), ac = acik(i), bitti = tamam(e.id), y = (S.ilerleme[e.id] || {}).yildiz || 0;
      html += `<div class="dugum-kap" style="left:${OFS[sayac++ % OFS.length]}px;position:relative">
        <button class="dugum r-${a.renk} ${ac ? '' : 'kilitli'} ${i === siradaki ? 'siradaki' : ''}" data-i="${i}" aria-label="${esc(e.ad)}">
          ${bitti ? '✔️' : e.ikon}${bitti ? `<span class="yildizlar">${'⭐'.repeat(y)}</span>` : ''}</button>
        <div class="dugum-ad">${esc(e.no || e.id)} ${esc(e.ad)}</div></div>`;
    });
    html += '</div>';
  });
  html += '</div>';
  app.innerHTML = html;
  app.querySelectorAll('.dugum').forEach(b => b.onclick = async () => {
    const i = +b.dataset.i;
    if (!acik(i)) { ses('yanlis'); bilgiKutusu('🔒 Önce önceki etkinliği bitir!'); return; }
    ses('tik');
    const gereken = DUZ[i].e.ekranlar.filter(x => x.tur === 'oku' || x.tur === 'ekitap' || x.tur === 'kelimeSec' || x.metinAc || x.yanMetin).map(x => x.metin || x.metinAc || x.yanMetin.metin);
    const eksik = () => gereken.some(k => !I.metinler[k]);
    if (eksik()) {
      bilgiKutusu('📖 Hikâye yükleniyor…', 2000);
      await metinleriYukle();
      if (eksik()) { ses('yanlis'); bilgiKutusu('Hikâyeyi yükleyemedim. İnternet bağlantını kontrol edip tekrar dene.', 4000); return; }
    }
    dersBaslat(DUZ[i].a, DUZ[i].e);
  });
  $('#basa').onclick = () => { ses('tik'); acilis(); };
  $('#cikis').onclick = () => {
    if (confirm('Çıkış yapmak istiyor musun?')) { localStorage.removeItem('hy_kod'); localStorage.removeItem('hy_ad'); location.reload(); }
  };
  const s = app.querySelector('.siradaki'); if (s) setTimeout(() => s.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
}

// ───────────── Ders motoru ─────────────
let D = null;
function dersBaslat(a, e) {
  D = { a, e, ekranlar: e.ekranlar.map((x, i) => ({ ...x, _i: i })), i: 0, dogru: 0, toplam: 0, deneme: 0, seri: 0, enIyiSeri: 0,
    yardim: { dinle: 0, sv: 0, ipucu: 0, sozluk: 0 }, yanit: {}, baslangic: new Date().toISOString() };
  // Bu derste resimli kitap varsa, öğrenci önceki ekrandayken kitabı arka planda kur; ekrana gelince beklemeden görünsün.
  D.ekranlar.forEach(x => { if (x.tur === 'ekitap' && x.kitap) { const p = kitapCerceve(x.kitap, (I.metinler[x.metin] || {}).kitapAnahtar); if (p) p.catch(() => {}); } });
  ekranGoster();
}
function puan(dogruMu, sayilsin = true) {
  D.deneme++;
  if (sayilsin) { D.toplam++; if (dogruMu) D.dogru++; }
  if (dogruMu) { D.seri++; D.enIyiSeri = Math.max(D.enIyiSeri, D.seri); ses('dogru'); } else { D.seri = 0; ses('yanlis'); }
  seriGuncelle();
}
function seriGuncelle() { const s = $('#seri'); if (s) s.textContent = D.seri >= 2 ? `🔥 ${D.seri}` : ''; }
// Ekran açılınca yönerge bir kez kendiliğinden okunur; ekranın kendi sesi (sözcük, cümle) ondan sonra gelir.
function yonergeSonra(ek, sonra) {
  if (ek.yonerge && D._yonEk !== ek && D.ekranlar[D.i] === ek) { D._yonEk = ek; konus(ek.yonerge, () => setTimeout(sonra, 250)); }
  else sonra();
}
function ekranGoster() {
  sustur(); D._kilit = false; D._yonEk = null;
  const ek = D.ekranlar[D.i], acilis = Date.now();
  // Kendiliğinden ses çalmayan ekranlarda yönergeyi (Dinle düğmesinin metnini) okut; yardım sayacına yazılmaz.
  setTimeout(() => {
    if (D.ekranlar[D.i] !== ek || D._yonEk === ek || (D._sonKonus || 0) >= acilis) return;
    D._yonEk = ek;
    if (ek.yonerge && !ek.kitap) { sustur(); konus(ek.yonerge); return; }
    const b = $('#govde') && $('#govde').querySelector('[data-dinle], [data-oku]'); if (!b) return;
    const once = D.yardim.dinle; b.click(); D.yardim.dinle = once;
  }, 800);
  app.innerHTML = `<div class="ders"><div class="ders-ust"><button class="kapat" id="kapat" aria-label="Kapat">✕</button>
    <div class="ilerleme"><i style="width:${D.i / D.ekranlar.length * 100}%"></i></div><div class="seri" id="seri"></div></div>
    <div class="ders-govde" id="govde"></div></div><div class="alt-bar" id="altbar"></div>`;
  $('#kapat').onclick = () => { if (confirm('Etkinlikten çıkmak istiyor musun? Bu etkinliğe sonra baştan başlarsın.')) harita(); };
  seriGuncelle();
  document.body.classList.toggle('genis', ek.tur === 'kitapYap');
  document.body.classList.toggle('kitapli', !!ek.kitap); // resimli kitap daha geniş gösterilir
  RENDER[ek.tur]($('#govde'), ek);
  window.scrollTo(0, 0);
}
function bar({ etiket = 'DEVAM', aktif = true, tikla, durum, mesaj, detay } = {}) {
  const b = $('#altbar'); if (!b) return;
  b.className = 'alt-bar' + (durum ? ' ' + durum : '');
  b.innerHTML = `<div class="ic">${mesaj ? `<div class="mesaj">${durum === 'dogru' ? '✅ ' : durum === 'yanlis' ? '💭 ' : ''}${mesaj}</div>` : ''}${detay ? `<div class="detay">${detay}</div>` : ''}
    <button class="btn tam ${durum === 'dogru' ? 'yesil' : durum === 'yanlis' ? 'kirmizi' : ''}" id="altbtn" ${aktif ? '' : 'disabled'}>${etiket}</button></div>`;
  $('#altbtn').onclick = () => {
    // Öğrencinin yazdığı yerlerde anlamsız sözcük varsa ilerlemez (ör. "DDDD", "sdfgh").
    const yazi = [...document.querySelectorAll('#govde textarea, #govde input.metin-gir, #govde input[type=text]')].filter(t => t.offsetParent && !t.readOnly).map(t => t.value).join(' ');
    const kotu = anlamsizSozcukler(yazi);
    if (kotu.length) { ses('yanlis'); bilgiKutusu(`Bu sözcükler anlamlı görünmüyor: ${kotu.slice(0, 3).map(k => '“' + k + '”').join(', ')}. Lütfen gerçek sözcüklerle yaz.`, 3500); return; }
    ses('tik'); tikla && tikla();
  };
}
// Basit denetim: sözcük gerçek bir sözcüğe benziyor mu? (Türkçe ve İsveççe harfler.)
function anlamsizSozcukler(metin) {
  const sesli = /[aeıioöuüåäy]/i, kotu = [];
  (metin.match(/[\p{L}]+/gu) || []).forEach(s => {
    const k = s.toLocaleLowerCase('tr');
    const sorun = (k.length >= 2 && !sesli.test(k)) // hiç sesli harf yok
      || /([^aeıioöuüåä])\1\1/.test(k)              // aynı ünsüz üç kez: ddd
      || /([aeıioöuüåä])\1\1\1/.test(k)            // aynı ünlü dört kez: aaaa
      || /[^aeıioöuüåäy]{5,}/.test(k);                // beş ünsüz yan yana
    if (sorun && !kotu.includes(s)) kotu.push(s);
  });
  return kotu;
}
function ileri() { D.i++; if (D.i >= D.ekranlar.length) dersBitir(); else ekranGoster(); }
function basHTML(ek, baslik) {
  return `${baslik || ek.baslik ? `<h3>${esc(baslik || ek.baslik)}</h3>` : ''}${ek.yonerge ? `<p class="yonerge">${esc(ek.yonerge)}</p>` : ''}
    <div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button>${ek.sv ? '<button class="ikon-btn" data-sv>🇸🇪 Svenska</button>' : ''}${ek.ipucu ? '<button class="ikon-btn" data-ipucu>💡 İpucu</button>' : ''}</div>
    ${ek.sv ? `<div class="sv" data-svk>🇸🇪 ${esc(ek.sv)}</div>` : ''}${ek.ipucu ? `<div class="sv" data-ipk>💡 ${esc(ek.ipucu)}</div>` : ''}`;
}
// 4. aşama yönergeleri: her yönergenin kendi ses ve İsveççe düğmesi vardır.
let svAcik = false; // İsveççe bir kez açılınca bütün adımlarda açık kalır
const yonergeHTML = (tr, sv, kucuk) => `<div class="yardim-sira yn${kucuk ? ' yn-k' : ''}"><button class="ikon-btn" data-oku="${esc(tr)}" title="Dinle" aria-label="Dinle">🔊${kucuk ? '' : ' Dinle'}</button><button class="ikon-btn" data-svac title="Svenska" aria-label="Svenska">🇸🇪${kucuk ? '' : ' Svenska'}</button></div><div class="sv" data-svyn lang="sv">🇸🇪 ${esc(sv)}</div>`;
function yonergeBagla(g) {
  const goster = () => { g.querySelectorAll('[data-svyn]').forEach(x => x.classList.toggle('acik', svAcik)); g.querySelectorAll('[data-svac]').forEach(x => x.classList.toggle('aktif', svAcik)); };
  g.querySelectorAll('[data-oku]').forEach(b => b.onclick = () => { D.yardim.dinle++; sustur(); konus(b.dataset.oku); });
  g.querySelectorAll('[data-svac]').forEach(b => b.onclick = () => { svAcik = !svAcik; if (svAcik) D.yardim.sv++; goster(); });
  goster();
}
function yardimBagla(g, dinleMetin) {
  const d = g.querySelector('[data-dinle]'); if (d) d.onclick = () => { D.yardim.dinle++; sustur(); konus(dinleMetin); };
  const s = g.querySelector('[data-sv]'); if (s) s.onclick = () => { D.yardim.sv++; g.querySelector('[data-svk]').classList.toggle('acik'); s.classList.toggle('aktif'); };
  const p = g.querySelector('[data-ipucu]'); if (p) p.onclick = () => { D.yardim.ipucu++; g.querySelector('[data-ipk]').classList.toggle('acik'); p.classList.toggle('aktif'); };
}
function sozIsaretle(cumle, sozluk) {
  const anahtar = Object.keys(sozluk).map(k => {
    const kok = k.replace(/(mek|mak)$/, ''); const v = [kok]; if (/k$/.test(kok)) v.push(kok.slice(0, -1) + 'ğ'); return { k, v };
  });
  return cumle.split(/(\s+|[.,!?;:“”"…]+)/).map(t => {
    const l = trKucuk(t); const m = t.trim() && anahtar.find(a => a.v.some(v => l.startsWith(v)));
    return m ? `<span class="soz" data-k="${esc(m.k)}">${esc(t)}</span>` : esc(t);
  }).join('');
}

function siraOge(ek, x) {
  const r = ek.resimler && ek.resimler[x.i];
  return r ? `<img class="sira-resim" src="${r}" alt="">${esc(x.t.replace(/^\S+\s/, ''))}` : esc(x.t);
}
function metinPenceresi(anahtar) {
  const m = I.metinler[anahtar]; D.yardim.metin = (D.yardim.metin || 0) + 1;
  const d = document.createElement('div'); d.className = 'metin-pencere';
  d.innerHTML = `<div class="mp-kutu"><button class="kapat mp-kapat" aria-label="Kapat">✕</button><h4>${m.gorsel} ${esc(m.baslik)}</h4>${m.paragraflar.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
  d.onclick = e => { if (e.target === d || e.target.classList.contains('mp-kapat')) d.remove(); };
  document.body.appendChild(d);
}
// Şifreli resimli e-kitap (kitap/<ad>/): dosyalar açık depoda şifreli durur; anahtar yalnız öğrenci koduyla Supabase'ten gelir.
const KITAP_HAZIR = {};
function kitapCoz(ad, anahtar) {
  if (!KITAP_HAZIR[ad]) KITAP_HAZIR[ad] = kitapCozAsil(ad, anahtar).catch(e => { delete KITAP_HAZIR[ad]; throw e; });
  return KITAP_HAZIR[ad];
}
// Kitap çerçevesi gövdeye bağlı bir tutucuda kurulur ve hiç taşınmaz (iframe taşınırsa yeniden yüklenir);
// kitap ekranında tutucu, ekrandaki yer tutucunun üstüne konumlanır.
const KITAP_CER = {};
function kitapCerceve(ad, anahtar) {
  const v = KITAP_CER[ad]; if (v && v.f.isConnected) return v.hazir;
  if (!anahtar) return null;
  const tut = document.createElement('div'); tut.className = 'rk-tutucu';
  const f = document.createElement('iframe'); f.className = 'rk-cerceve'; f.setAttribute('allow', 'autoplay'); tut.appendChild(f);
  const k = { f, tut, h: 0 };
  k.boy = e => { if (e.source === f.contentWindow && e.data && e.data.hyKitap === 'boy') { k.h = e.data.h; f.style.height = k.h + 'px'; } };
  addEventListener('message', k.boy);
  k.hazir = kitapCoz(ad, anahtar).then(html => {
    f.srcdoc = html.replace('</head>', '<style>.gomulu body { padding-bottom: 0 !important; }</style></head>');
    document.body.appendChild(tut); return k;
  }).catch(e => { delete KITAP_CER[ad]; throw e; });
  KITAP_CER[ad] = k; return k.hazir;
}
function kitapCerceveAt(ad) { const k = KITAP_CER[ad]; if (!k) return; removeEventListener('message', k.boy); k.tut.remove(); delete KITAP_CER[ad]; }
async function kitapCozAsil(ad, anahtar) {
  const ham = Uint8Array.from(atob(anahtar), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['decrypt']);
  const r = await fetch(`kitap/${ad}/kitap.bin?v=239`);
  if (!r.ok) throw new Error('Dosya indirilemedi (' + r.status + ')');
  const b = new Uint8Array(await r.arrayBuffer());
  const acik = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
  return new TextDecoder().decode(acik);
}
function resimliKitap(g, ek, m) {
  const t0 = Date.now(); let bitti = false;
  const yon = ek.kitapYonerge || ek.yonerge;
  g.innerHTML = basHTML({ baslik: ek.baslik || 'Hikâyeyi dinliyorum', yonerge: yon, sv: ek.kitapSv }) + `<div class="rk-kutu"><div class="rk-bos"><div class="rk-yukleniyor"><span class="rk-kitap-ikon">📖</span><b>Kitap açılıyor…</b><i><em></em></i></div></div></div>`;
  yardimBagla(g, yon);
  // Yönerge dinlenirken kitabın kendi okuması dursun.
  const dn = g.querySelector('[data-dinle]'), dnEski = dn.onclick;
  dn.onclick = () => { try { F && F.contentWindow.stopCurrentPlayback(); } catch (e) {} dnEski(); };
  // Sözlük: her sayfanın okuması bitince o sayfadaki sözcüklerle açılır ve yanıp söner.
  // Öğrenci Sözlük'e dokunmadan sayfayı çeviremez (son sayfada DEVAM açılmaz). Bir kez bakılan sayfa yeniden kilitlenmez.
  const SZ = m.sozluk || {}, szVar = Object.keys(SZ).length > 0, bakildi = new Set();
  let szSayfa = -1, szBekle = false, sonBekle = false;
  const kucuk = s => s.toLocaleLowerCase('tr').replace(/[âÂ]/g, 'a');
  let F = null;
  const kitapW = () => F && F.contentWindow;
  const sayfaSozcukleri = i => { try { const w = kitapW(), t = kucuk((w.eval('storyPages')[i].sentences || w.eval('storyPages')[i].blocks.flatMap(b => b.sentences)).map(s => typeof s === 'string' ? s : s.text).join(' '));
    return Object.keys(SZ).filter(k => { const kk = kucuk(k); return t.includes(/m[ae]k$/.test(kk) ? kk.slice(0, -3) : kk); }); /* fiiller kökle aranır: küsmek → küs */ } catch (e) { return []; } };
  let kutu = null, dg, pn, kt, cp;
  const kilit = acik => { const w = kitapW(); if (!w) return; try { w.hySozlukBekle = acik; w.updateNavigationButtons(); } catch (e) {} };
  const cipCiz = ks => {
    cp.innerHTML = ks.map(k => `<button class="rk-sz-cip" data-w="${esc(k)}">${esc(k)}</button>`).join(''); kt.innerHTML = '';
    cp.querySelectorAll('.rk-sz-cip').forEach(c => c.onclick = () => {
      const w = c.dataset.w, v = SZ[w] || {};
      cp.querySelectorAll('.rk-sz-cip').forEach(x => x.classList.toggle('secili', x === c));
      kt.innerHTML = `<div class="rk-sz-baslik">${esc(w)} <button class="rk-sz-ses" aria-label="Dinle">🔊</button></div>
        <p><b>Türkçe:</b> ${esc(v.tr || '')}</p><p lang="sv"><b>🇸🇪 Svenska:</b> ${esc(v.sv || '')}</p>`;
      const oku = () => { try { kitapW().stopCurrentPlayback(); } catch (e) {} sustur(); konus(w); };
      kt.querySelector('.rk-sz-ses').onclick = oku; oku(); D.yardim.sozluk++;
    });
  };
  if (szVar) {
    kutu = document.createElement('div'); kutu.className = 'rk-sozluk';
    kutu.innerHTML = `<button class="rk-sz-dugme" disabled aria-expanded="false">📖 Sözlük <small>(sayfa okununca açılır)</small></button>
      <div class="rk-sz-panel" hidden><p class="rk-sz-not">Bu sayfadaki sözcükler. Bilmediğin sözcüğe dokun.</p>
      <div class="rk-sz-cipler"></div><div class="rk-sz-kart" aria-live="polite"></div></div>`;
    g.querySelector('.rk-kutu').after(kutu);
    dg = kutu.querySelector('.rk-sz-dugme'); pn = kutu.querySelector('.rk-sz-panel'); kt = kutu.querySelector('.rk-sz-kart'); cp = kutu.querySelector('.rk-sz-cipler');
    dg.onclick = () => {
      pn.hidden = !pn.hidden; dg.setAttribute('aria-expanded', !pn.hidden); ses('tik');
      if (!pn.hidden) pn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (szBekle) { szBekle = false; bakildi.add(szSayfa); dg.classList.remove('yanip'); kilit(false); if (sonBekle) { sonBekle = false; ac(); } }
    };
  }
  // Sayfa okunmaya başlayınca sözlük kapanır; sayfa bitince o sayfanın sözcükleriyle açılır.
  const szKapat = () => { if (!szVar) return; szBekle = false; dg.disabled = true; dg.classList.remove('yanip'); pn.hidden = true; dg.setAttribute('aria-expanded', false);
    dg.innerHTML = '📖 Sözlük <small>(sayfa okununca açılır)</small>'; kilit(false); };
  const sayfaBitti = (i, son) => {
    const ks = szVar ? sayfaSozcukleri(i) : [];
    if (!ks.length) { if (szVar) { dg.disabled = true; dg.innerHTML = '📖 Sözlük <small>(bu sayfada yeni sözcük yok)</small>'; } if (son) ac(); return; }
    szSayfa = i; cipCiz(ks); dg.disabled = false; dg.innerHTML = '📖 Sözlük';
    if (bakildi.has(i)) { if (son) ac(); return; }
    szBekle = true; dg.classList.add('yanip'); kilit(true); if (son) sonBekle = true;
  };
  const ac = () => {
    if (bitti) return; bitti = true; ses('dogru');
    bar({ durum: 'dogru', mesaj: 'Harika! Hikâyeyi dinledin.', etiket: 'HAZIRSAN DEVAM EDELİM', tikla: () => { D.yanit[ek._i] = { dinlemeSn: Math.round((Date.now() - t0) / 1000) }; ileri(); } });
  };
  bar({ etiket: 'ÖNCE HİKÂYEYİ DİNLE 🎧', aktif: false });
  // Anahtar cihazdaki eski kayıtta yoksa Supabase'ten yeniden iste (yalnız geçerli kodla gelir).
  const anahtarAl = async () => m.kitapAnahtar || ((await metinleriYukle())[ek.metin] || {}).kitapAnahtar;
  const yukle = (deneme = 0) => anahtarAl().then(a => { if (!a) throw new Error('Kitap anahtarı gelmedi (yazar kodu?)'); return kitapCerceve(ek.kitap, a); }).then(k => {
    if (!g.isConnected) return;
    const f = k.f; F = f; f.title = m.baslik || 'Hikâye';
    const yer = document.createElement('div'); yer.className = 'rk-yer'; g.querySelector('.rk-kutu').appendChild(yer);
    // Kitabın üst şeridi (başlık) dışındaki kısmı, yani resim ve düğmeler, ekrana sığacak kadar büyük olsun.
    const ustPay = () => { try { const st = f.contentDocument.getElementById('stageContainer'); return st ? st.getBoundingClientRect().top : 0; } catch (e) { return 0; } };
    // Çiftçi kitabında başlık şeridi dahil kitabın tamamı ekrana sığdırılır; Damla kitabında eski hesap (resim ve düğmeler) sürer.
    const tamSig = ek.kitap === 'ciftci';
    let gen = 0, oturdu = 0; // Çiftçi kitabı boyutu oturunca görünür (öğrenci büyüyüp küçülmesini görmesin).
    const yerlestir = () => {
      if (!g.isConnected) { kitapCerceveAt(ek.kitap); return false; }
      const kutuW = g.querySelector('.rk-kutu').clientWidth, bar = document.querySelector('.alt-bar');
      const A = innerHeight - (bar ? bar.offsetHeight : 90) - 10;
      if (!gen) gen = kutuW;
      if (k.h) { // Kitabın tamamı (başlık şeridi, resim, metin, düğmeler) ekran yüksekliğine sığsın; okuma başlayınca kitabın üstüne kaydırılır.
        let hedef;
        if (tamSig) { // Kitabın içine dokunulmaz: kitap tam genişlikte kurulur, ekrana sığmıyorsa bütünüyle (resim, metin, düğmeler birlikte) orantılı küçültülür.
          hedef = kutuW; oturdu++;
        } else { const icH = k.h - ustPay(); hedef = Math.max(300, Math.min(kutuW, Math.floor(f.offsetWidth * A / Math.max(1, icH)))); }
        if (Math.abs(hedef - gen) > (tamSig ? 16 : 6) || gen > kutuW) { gen = Math.min(hedef, kutuW); oturdu = 0; } else oturdu++; }
      const olcek = tamSig && k.h ? Math.min(1, (A - 8) / k.h) : 1;
      yer.style.width = gen + 'px'; yer.style.height = Math.ceil((k.h || 0) * olcek) + 'px';
      if (tamSig) Object.assign(k.tut.style, { transform: olcek < 1 ? `scale(${olcek})` : '', transformOrigin: 'top center' });
      const r = yer.getBoundingClientRect();
      Object.assign(k.tut.style, { left: (r.left + scrollX) + 'px', top: (r.top + scrollY) + 'px', width: gen + 'px' });
      if (k.h && (!tamSig || oturdu >= 2) && !k.tut.classList.contains('acik')) { k.tut.classList.add('acik'); f.classList.add('hazir'); const bos = g.querySelector('.rk-bos'); if (bos) bos.remove(); }
      return true;
    };
    const dongu = () => { if (yerlestir()) setTimeout(dongu, 250); };
    const ro = new ResizeObserver(() => { if (!yerlestir()) ro.disconnect(); }); ro.observe(g); dongu();
    const dinle = e => {
      if (!g.isConnected) { window.removeEventListener('message', dinle); return; }
      if (e.source !== f.contentWindow || !e.data || !e.data.hyKitap) return;
      if (e.data.hyKitap === 'basladi') { D._yonEk = ek; sustur(); szKapat();
        // Okuma başlayınca resim ve düğmeler tam görünsün.
        const r = yer.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (tamSig ? 0 : ustPay()) - 8, behavior: 'smooth' }); return; }
      if (e.data.hyKitap === 'boy') yerlestir();
      // Devam yalnız son sayfanın sesli okuması bitince açılır.
      // Sayfa okununca sözlük açılır; son sayfada DEVAM, sözlüğe bakılınca açılır.
      else if (e.data.hyKitap === 'sayfa') sayfaBitti(e.data.sayfa, e.data.son);
    };
    window.addEventListener('message', dinle);
  }).catch(hata => {
    console.error('Resimli kitap açılamadı:', hata);
    if (!g.isConnected) return;
    if (deneme < 2) { setTimeout(() => { if (g.isConnected) yukle(deneme + 1); }, 1500); return; }
    g.querySelector('.rk-kutu').innerHTML = `<div class="rk-yukleniyor">Kitap açılamadı. Sayfayı yenileyip tekrar dene.<br><small>${esc(String(hata && hata.message || hata))}</small></div>`;
  });
  yukle();
}
// SAYFA_SERBEST: geçici olarak true; sesli okuma bitmeden ilerlemeye izin verir. Kilidi geri açmak için false yap.
const SAYFA_SERBEST = true;
// E-kitap sayfa resimleri (Küçük Su Damlası, 7 sayfa)
function sayfaResmi(i) {
  const damla = (x, y, k = 1, yuz = 'mutlu') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -26 C10 -10 18 0 18 10 A18 18 0 0 1 -18 10 C-18 0 -10 -10 0 -26Z" fill="#5cc8ff" stroke="#2a6fb0" stroke-width="2"/><ellipse cx="-6" cy="2" rx="4" ry="6" fill="#fff" opacity=".6"/><circle cx="-6" cy="8" r="2.6" fill="#1a2a4a"/><circle cx="6" cy="8" r="2.6" fill="#1a2a4a"/>${yuz === 'sasi' ? '<ellipse cx="0" cy="17" rx="3" ry="4" fill="#1a2a4a"/>' : '<path d="M-6 15 Q0 21 6 15" stroke="#1a2a4a" stroke-width="2" fill="none"/>'}</g>`;
  const bulut = (x, y, k = 1, ek = '') => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="10" rx="62" ry="20" fill="${ek || '#fff'}"/><circle cx="-26" cy="0" r="24" fill="${ek || '#fff'}"/><circle cx="8" cy="-12" r="30" fill="${ek || '#fff'}"/><circle cx="36" cy="4" r="20" fill="${ek || '#fff'}"/></g>`;
  const gunes = '<circle cx="330" cy="38" r="22" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="4" stroke-linecap="round"><path d="M330 6v-6M330 70v6M298 38h-6M362 38h6M308 16l-4-4M352 60l4 4M352 16l4-4M308 60l-4 4"/></g>';
  const deniz = '<path d="M0 120 Q30 110 60 120 T120 120 T180 120 T240 120 T300 120 T360 120 T420 120 V170 H0Z" fill="#3aa8dc"/><path d="M0 132 Q30 124 60 132 T120 132 T180 132 T240 132 T300 132 T360 132 T420 132" stroke="#bfeefb" stroke-width="3" fill="none"/>';
  const toprak = '<rect y="110" width="400" height="60" fill="#8a5a2c"/><path d="M0 110 Q50 100 100 110 T200 110 T300 110 T400 110" fill="#5fae3e" stroke="#4a8f2e" stroke-width="4"/>';
  const S = [
    `<rect width="400" height="170" fill="#bfe8ff"/>${gunes}${deniz}${damla(170, 118, 1.1)}${damla(110, 128, .7)}${damla(240, 130, .7)}`,
    `<rect width="400" height="170" fill="#a9dcff"/>${gunes}${deniz}${damla(150, 80, .9)}${damla(200, 55, .7)}${damla(250, 90, .7)}<path d="M150 112 v-10 M200 85 v-10 M250 120 v-10" stroke="#fff" stroke-width="3" stroke-dasharray="3 4"/>`,
    `<rect width="400" height="170" fill="#8fd0ff"/>${bulut(200, 70, 1.3)}${damla(205, 70, .9)}<path d="M300 40 q20 -6 40 0 M290 60 q25 -6 50 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 150 Q120 120 200 150 T380 150 V170 H30Z" fill="#7cc24f" opacity=".7"/>`,
    `<rect width="400" height="170" fill="#c9d8e8"/>${bulut(200, 50, 1.4, '#9fb3c8')}<path d="M0 150 H400 V170 H0Z" fill="#7cc24f"/>${[110, 150, 190, 230, 270, 300].map((x, k) => damla(x, 105 + (k % 3) * 14, .55)).join('')}`,
    `<rect width="400" height="170" fill="#d7f0ff"/>${gunes}<path d="M0 120 Q100 100 200 120 T400 120 V170 H0Z" fill="#7cc24f"/>${damla(200, 100, 1.2)}<path d="M150 70 l6 -12 l6 12 M240 64 l6 -12 l6 12" stroke="#ffd23f" stroke-width="4" fill="none"/>`,
    `<rect width="400" height="170" fill="#d7f0ff"/>${toprak}${damla(150, 128, .8)}<ellipse cx="230" cy="140" rx="14" ry="10" fill="#d9a65a" stroke="#8a5226" stroke-width="2"/><circle cx="226" cy="138" r="1.8"/><circle cx="234" cy="138" r="1.8"/><path d="M226 144 q4 3 8 0" stroke="#000" fill="none"/><path d="M170 130 q20 -14 44 6" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/>`,
    `<rect width="400" height="170" fill="#d7f0ff"/>${gunes}${toprak}${[[90, '#ff7aa8'], [150, '#ffd23f'], [210, '#ff9a3c'], [270, '#b58cff'], [320, '#ff6b6b']].map(([x, c]) => `<path d="M${x} 112 V72" stroke="#3f9a3a" stroke-width="4"/><path d="M${x} 96 q-12 -6 -16 4 q10 4 16 -4" fill="#4fae44"/><g transform="translate(${x} 66)">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="7" ry="12" cy="-10" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="6" fill="#ffd23f"/></g>`).join('')}${damla(180, 140, .5)}`
    ,`<rect width="400" height="170" fill="#8fd0ff"/><path d="M0 150 Q100 135 200 150 T400 150 V170 H0Z" fill="#7cc24f"/>${[60, 120, 260, 330].map(x => `<path d="M${x} 150 l8 -14 l8 14Z" fill="#2f8a48"/>`).join('')}<rect x="170" y="140" width="14" height="10" fill="#fff"/><path d="M168 140 l9 -7 l9 7Z" fill="#d4572e"/><rect x="210" y="142" width="12" height="8" fill="#fff"/><path d="M208 142 l8 -6 l8 6Z" fill="#d4572e"/>${bulut(200, 45, 1.2)}${damla(200, 72, .8, 'sasi')}<path d="M190 92 L150 130 M210 92 L250 130" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/>`
  ];
  return `<svg viewBox="0 0 400 170" role="img" aria-hidden="true">${S[[1, 2, 7, 3, 4, 5, 6][i]] || ''}</svg>`;
}
// Çiftçi ve Oğulları e-kitabının sayfa resimleri
function ciftciResmi(i) {
  const baba = (x, y, k = 1, ag = 'mutlu') => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-16 20 Q-20 52 -14 62 H14 Q20 52 16 20Z" fill="#4f8f3a" stroke="#2f5e22" stroke-width="2"/><path d="M-9 22 V40 M9 22 V40" stroke="#2f5e22" stroke-width="3"/>
    <circle r="17" fill="#f6c9a0" stroke="#b8865a" stroke-width="2"/><path d="M-14 4 Q0 30 14 4 Q8 12 0 12 Q-8 12 -14 4Z" fill="#fff" stroke="#ccc"/>
    <circle cx="-6" cy="-3" r="2.4" fill="#2a2a2a"/><circle cx="6" cy="-3" r="2.4" fill="#2a2a2a"/>${ag === 'konus' ? '<ellipse cx="0" cy="8" rx="3" ry="3.5" fill="#7a3a2a"/>' : '<path d="M-4 8 Q0 11 4 8" stroke="#7a3a2a" stroke-width="2" fill="none"/>'}
    <path d="M-28 -12 Q0 -20 28 -12 L18 -16 Q0 -38 -18 -16Z" fill="#f2c94c" stroke="#b8902a" stroke-width="2"/><path d="M-18 -16 Q0 -22 18 -16" stroke="#c0392b" stroke-width="3" fill="none"/></g>`;
  const RENK = ['#e74c3c', '#3498db', '#f39c12', '#9b59b6'];
  const ogul = (x, y, n, yuz = 'mutlu', k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-12 16 Q-14 40 -10 46 H10 Q14 40 12 16Z" fill="${RENK[n]}"/><rect x="-9" y="44" width="7" height="12" rx="2" fill="#34495e"/><rect x="2" y="44" width="7" height="12" rx="2" fill="#34495e"/>
    <circle r="14" fill="#f6c9a0" stroke="#b8865a" stroke-width="1.5"/><path d="M-14 -3 Q-12 -17 0 -16 Q13 -17 14 -3 Q8 -10 0 -9 Q-8 -10 -14 -3Z" fill="${['#5a3a1a', '#2a2a2a', '#8a5a2a', '#3a2a1a'][n]}"/>
    ${yuz === 'kizgin' ? '<path d="M-9 -6 L-3 -3 M9 -6 L3 -3" stroke="#2a2a2a" stroke-width="2"/><circle cx="-5" cy="1" r="2" fill="#2a2a2a"/><circle cx="5" cy="1" r="2" fill="#2a2a2a"/><path d="M-5 9 Q0 5 5 9" stroke="#7a3a2a" stroke-width="2" fill="none"/>'
      : yuz === 'uzgun' ? '<circle cx="-5" cy="0" r="2" fill="#2a2a2a"/><circle cx="5" cy="0" r="2" fill="#2a2a2a"/><path d="M-5 9 Q0 5 5 9" stroke="#7a3a2a" stroke-width="2" fill="none"/>'
      : yuz === 'zorlan' ? '<path d="M-8 -1 h5 M3 -1 h5" stroke="#2a2a2a" stroke-width="2.4"/><rect x="-5" y="5" width="10" height="5" rx="2" fill="#fff" stroke="#7a3a2a"/>'
      : yuz === 'gul' ? '<path d="M-8 0 q3 -4 6 0 M2 0 q3 -4 6 0" stroke="#2a2a2a" stroke-width="2" fill="none"/><path d="M-6 5 Q0 13 6 5Z" fill="#7a3a2a"/>'
      : '<circle cx="-5" cy="0" r="2" fill="#2a2a2a"/><circle cx="5" cy="0" r="2" fill="#2a2a2a"/><path d="M-5 6 Q0 10 5 6" stroke="#7a3a2a" stroke-width="2" fill="none"/>'}
    <ellipse cx="-9" cy="5" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/><ellipse cx="9" cy="5" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/></g>`;
  const cubuk = (x, y, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><rect x="-3" y="-30" width="6" height="60" rx="3" fill="#a0692e" stroke="#6e4220" stroke-width="1.5"/><path d="M3 -12 l6 -5" stroke="#6e4220" stroke-width="2"/></g>`;
  const demet = (x, y, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${[-9, -3, 3, 9].map(d => `<rect x="${d - 3}" y="-32" width="6" height="64" rx="3" fill="#a0692e" stroke="#6e4220" stroke-width="1.5"/>`).join('')}<rect x="-14" y="-6" width="28" height="7" rx="3" fill="#e74c3c"/><rect x="-14" y="12" width="28" height="5" rx="2" fill="#e74c3c"/></g>`;
  const cimen = '<rect y="125" width="400" height="45" fill="#7cc24f"/><path d="M0 125 Q50 116 100 125 T200 125 T300 125 T400 125" fill="#8fd65a"/>';
  const gunes = '<circle cx="350" cy="34" r="18" fill="#ffd23f"/>';
  const ahir = '<g transform="translate(300 62)"><path d="M-40 20 L0 -16 L40 20Z" fill="#c0392b"/><rect x="-34" y="18" width="68" height="46" fill="#e74c3c" stroke="#a0302a" stroke-width="2"/><rect x="-12" y="34" width="24" height="30" fill="#fff3d6"/><path d="M-12 34 L12 64 M12 34 L-12 64" stroke="#c0392b" stroke-width="3"/></g>';
  const koyun = (x, y) => `<g transform="translate(${x} ${y})">${[-10, 0, 10].map(d => `<circle cx="${d}" cy="0" r="9" fill="#fff" stroke="#ddd"/>`).join('')}<circle cx="16" cy="-2" r="6" fill="#3a3a3a"/><path d="M-8 8 v8 M6 8 v8" stroke="#3a3a3a" stroke-width="3"/></g>`;
  const tavuk = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="9" ry="7" fill="#fff" stroke="#ddd"/><circle cx="7" cy="-7" r="5" fill="#fff" stroke="#ddd"/><path d="M11 -7 l4 1 -4 2Z" fill="#f39c12"/><path d="M6 -12 q2 -3 4 0" fill="#e74c3c"/></g>`;
  const balon = (x, y, w, metin) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="28" rx="12" fill="#fff" stroke="#888"/><path d="M14 28 l-6 9 14 -9Z" fill="#fff" stroke="#888"/><text x="${w / 2}" y="19" text-anchor="middle" font-size="13" font-weight="800" fill="#333">${metin}</text></g>`;
  const kalp = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 6 C-10 -4 -10 -12 -4 -12 C-1 -12 0 -9 0 -8 C0 -9 1 -12 4 -12 C10 -12 10 -4 0 6Z" fill="#ff5a7a"/>`;
  const S = [
    `<rect width="400" height="170" fill="#bfe8ff"/>${gunes}${cimen}${ahir}${koyun(70, 130)}${koyun(120, 140)}${tavuk(230, 145)}${tavuk(260, 150)}${baba(175, 78, 1)}`,
    `<rect width="400" height="170" fill="#ffe0cc"/>${cimen}${ogul(80, 78, 0, 'kizgin')}${ogul(150, 80, 1, 'kizgin')}${ogul(250, 80, 2, 'kizgin')}${ogul(320, 78, 3, 'kizgin')}<path d="M190 40 l12 14 -8 2 12 16" stroke="#e74c3c" stroke-width="4" fill="none"/><text x="200" y="30" text-anchor="middle" font-size="22">💢</text>`,
    `<rect width="400" height="170" fill="#e8f4ff"/>${cimen}${baba(80, 78, 1.05, 'konus')}${balon(110, 18, 150, 'Kavga etmeyin!')}${ogul(240, 84, 0, 'kizgin', .9)}${ogul(285, 86, 1, 'kizgin', .9)}${ogul(330, 84, 2, 'kizgin', .9)}${ogul(370, 86, 3, 'kizgin', .9)}`,
    `<rect width="400" height="170" fill="#bfe8ff"/>${gunes}${cimen}${[40, 90, 360].map(x => `<g><rect x="${x - 5}" y="80" width="10" height="45" fill="#8a5a2c"/><circle cx="${x}" cy="72" r="26" fill="#4caf50"/></g>`).join('')}${baba(150, 74, .9, 'konus')}${balon(170, 14, 130, 'Çubuk getirin!')}${ogul(220, 86, 0, 'mutlu', .85)}${cubuk(236, 90, 20, .6)}${ogul(260, 88, 1, 'mutlu', .85)}${cubuk(276, 92, 20, .6)}${ogul(300, 86, 2, 'mutlu', .85)}${cubuk(316, 90, 20, .6)}${ogul(340, 88, 3, 'mutlu', .85)}`,
    `<rect width="400" height="170" fill="#fff3d6"/>${cimen}${baba(150, 74, 1.1, 'konus')}${demet(215, 95, 0, 1)}<path d="M200 90 q-20 -20 -10 -40" stroke="#e74c3c" stroke-width="3" fill="none"/>${balon(240, 20, 130, 'Kırabilir misiniz?')}`,
    `<rect width="400" height="170" fill="#e8f4ff"/>${cimen}${ogul(200, 70, 0, 'zorlan', 1.3)}${demet(200, 80, 90, .9)}${[[150, 50], [250, 45], [240, 70]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -6 C4 0 5 3 0 6 C-5 3 -4 0 0 -6Z" fill="#5cc8ff"/>`).join('')}${ogul(70, 88, 1, 'uzgun', .8)}${ogul(320, 88, 2, 'uzgun', .8)}${ogul(360, 90, 3, 'uzgun', .8)}`,
    `<rect width="400" height="170" fill="#f0eaff"/>${cimen}${baba(70, 76, 1)}${demet(130, 100, -20, .8)}${ogul(190, 84, 0, 'uzgun', .9)}${ogul(240, 86, 1, 'uzgun', .9)}${ogul(290, 84, 2, 'uzgun', .9)}${ogul(340, 86, 3, 'uzgun', .9)}${balon(200, 14, 170, 'Biz kıramıyoruz.')}`,
    `<rect width="400" height="170" fill="#fffbe0"/>${cimen}${[0, 1, 2, 3].map(n => { const x = 60 + n * 95; return `${ogul(x, 80, n, 'gul', .95)}${cubuk(x - 12, 108, -35, .5)}${cubuk(x + 12, 108, 35, .5)}<text x="${x}" y="40" text-anchor="middle" font-size="18">💥</text>`; }).join('')}`,
    `<rect width="400" height="170" fill="#e6fff0"/>${cimen}${baba(110, 74, 1.15, 'konus')}${demet(200, 92, 0, 1)}<circle cx="200" cy="92" r="42" fill="#ffd23f" opacity=".25"/>${[[250, 40], [270, 70], [235, 115]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="16">✨</text>`).join('')}${balon(250, 92, 140, 'Birlikte güçlüsünüz!')}`,
    `<rect width="400" height="170" fill="#ffd9a8"/><circle cx="200" cy="130" r="60" fill="#ffb347" opacity=".6"/>${cimen}${ogul(130, 80, 0, 'gul')}${ogul(175, 78, 1, 'gul')}${ogul(225, 78, 2, 'gul')}${ogul(270, 80, 3, 'gul')}<path d="M138 96 Q200 112 262 96" stroke="#f6c9a0" stroke-width="8" fill="none" stroke-linecap="round"/>${kalp(200, 30, 1.6)}${kalp(150, 40)}${kalp(250, 40)}${baba(340, 80, .9)}`
  ];
  return `<svg viewBox="0 0 400 170" role="img" aria-hidden="true">${S[i] || ''}</svg>`;
}
function dedektifSVG() {
  return `<svg viewBox="0 0 320 170" class="dedektif-svg" aria-hidden="true">
  <rect width="320" height="170" rx="18" fill="#fff3d6"/><circle cx="270" cy="34" r="16" fill="#ffd23f"/>
  ${[[30, 150], [62, 138], [96, 150], [130, 138]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#c9a06a" opacity=".6"/>`).join('')}
  <g transform="translate(205 60)"><rect x="-40" y="-30" width="80" height="62" rx="6" fill="#fffdf6" stroke="#c49a62" stroke-width="3"/><path d="M-28 -14 H28 M-28 -2 H28 M-28 10 H16" stroke="#c49a62" stroke-width="3"/><text x="0" y="-36" text-anchor="middle" font-size="16">❓</text></g>
  <g transform="translate(95 92)">
   <path d="M-30 -42 Q0 -60 30 -42 L26 -30 H-26Z" fill="#8a5a2c" stroke="#5e3515" stroke-width="2"/><rect x="-36" y="-32" width="72" height="8" rx="4" fill="#6e4220"/>
   <circle cy="0" r="30" fill="#5cc8ff" stroke="#2a6fb0" stroke-width="3"/><circle cx="-10" cy="-4" r="5" fill="#1a2a4a"/><circle cx="11" cy="-4" r="5" fill="#1a2a4a"/><circle cx="-8" cy="-6" r="1.8" fill="#fff"/><circle cx="13" cy="-6" r="1.8" fill="#fff"/>
   <path d="M-9 12 Q0 20 10 12" stroke="#1a2a4a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-20" cy="8" rx="5" ry="3" fill="#ff9aa8" opacity=".7"/><ellipse cx="21" cy="8" rx="5" ry="3" fill="#ff9aa8" opacity=".7"/>
   <path d="M-20 26 Q-24 50 -16 60 H16 Q24 50 20 26Z" fill="#c9783a" stroke="#8a4a1a" stroke-width="2"/>
   <g class="buyutec"><circle cx="58" cy="-6" r="22" fill="#e8f7ff" fill-opacity=".6" stroke="#6e4220" stroke-width="6"/><path d="M42 10 L22 32" stroke="#6e4220" stroke-width="8" stroke-linecap="round"/><path d="M48 -14 q6 -6 14 -4" stroke="#fff" stroke-width="3" fill="none"/></g>
  </g>
  ${[[245, 128], [290, 100], [170, 22]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -8 L2.4 -2.4 L8 0 L2.4 2.4 L0 8 L-2.4 2.4 L-8 0 L-2.4 -2.4Z" fill="#ffb020"/>`).join('')}</svg>`;
}
function damlaYolcuSVG() {
  return `<svg viewBox="0 0 360 200" class="damla-yolcu" role="img" aria-label="Bavulunu alıp uçağa koşan su damlası">
  <path d="M10 180 H350" stroke="#9ad0ec" stroke-width="4" stroke-dasharray="14 10"/>
  <g class="ucak"><path d="M200 150 Q205 112 250 110 H338 Q356 112 356 130 Q356 150 338 152 H215 Q200 152 200 150Z" fill="#fff" stroke="#3a7bd5" stroke-width="3"/>
   <path d="M330 112 L346 70 H356 L352 114Z" fill="#3a7bd5"/><path d="M270 140 L300 170 H316 L300 140Z" fill="#3a7bd5" opacity=".85"/>
   <path d="M204 136 Q206 120 222 118 L224 136Z" fill="#9fd8ff" stroke="#3a7bd5" stroke-width="2"/>
   <circle cx="275" cy="126" r="5" fill="#9fd8ff"/><circle cx="292" cy="126" r="5" fill="#9fd8ff"/><circle cx="309" cy="126" r="5" fill="#9fd8ff"/><circle cx="326" cy="126" r="5" fill="#9fd8ff"/>
   <rect x="236" y="118" width="20" height="30" rx="3" fill="#ffe7a0" stroke="#3a7bd5" stroke-width="2"/><path d="M236 118 L222 114 V146 L236 148Z" fill="#dfe9f7" stroke="#3a7bd5" stroke-width="2"/>
   <path d="M232 148 L206 178 M256 148 L232 178" stroke="#8a94a6" stroke-width="3"/><path d="M228 153 H252 M222 160 H246 M216 167 H240 M210 174 H234" stroke="#8a94a6" stroke-width="3"/>
   <path d="M220 152 V170 M330 152 V170" stroke="#555" stroke-width="3"/><circle cx="220" cy="174" r="6" fill="#333"/><circle cx="330" cy="174" r="6" fill="#333"/></g>
  <g class="kosan"><ellipse cx="110" cy="182" rx="38" ry="5" fill="#000" opacity=".1"/>
   <path class="bacak1" d="M100 150 L88 178 H76" stroke="#2a6fb0" stroke-width="6" fill="none" stroke-linecap="round"/><path class="bacak2" d="M118 150 L132 176 H144" stroke="#2a6fb0" stroke-width="6" fill="none" stroke-linecap="round"/>
   <path d="M110 40 C130 75 150 100 150 125 A40 40 0 0 1 70 125 C70 100 90 75 110 40Z" fill="#5cc8ff" stroke="#2a6fb0" stroke-width="3"/>
   <ellipse cx="96" cy="100" rx="9" ry="14" fill="#fff" opacity=".55"/>
   <circle cx="100" cy="116" r="8" fill="#fff"/><circle cx="124" cy="116" r="8" fill="#fff"/><circle cx="103" cy="117" r="4" fill="#1a2a4a"/><circle cx="127" cy="117" r="4" fill="#1a2a4a"/>
   <path d="M102 134 Q113 146 126 134" fill="#e8505b" stroke="#1a2a4a" stroke-width="2"/><ellipse cx="90" cy="130" rx="6" ry="3" fill="#ff9aa8" opacity=".7"/><ellipse cx="136" cy="130" rx="6" ry="3" fill="#ff9aa8" opacity=".7"/>
   <path d="M76 118 Q60 130 52 146" stroke="#2a6fb0" stroke-width="6" fill="none" stroke-linecap="round"/>
   <g transform="translate(20 140) rotate(-6)"><rect width="44" height="34" rx="6" fill="#ff8a3c" stroke="#a84a10" stroke-width="3"/><path d="M14 0 V-8 H30 V0" fill="none" stroke="#a84a10" stroke-width="4"/><path d="M0 12 H44" stroke="#ffd23f" stroke-width="4"/><circle cx="12" cy="24" r="4" fill="#5cc8ff"/><path d="M28 20 l4 8 l4 -8z" fill="#fff"/></g>
   <path d="M146 112 Q168 96 178 80" stroke="#2a6fb0" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="180" cy="77" r="5" fill="#5cc8ff" stroke="#2a6fb0" stroke-width="2"/>
   <path d="M40 100 h-22 M46 118 h-30 M50 84 h-16" stroke="#9ad0ec" stroke-width="4" stroke-linecap="round"/></g></svg>`;
}

// ───────────── Ekran türleri ─────────────
const RENDER = {
  bilgi(g, ek) {
    const svBtn = ek.sv ? '<button class="ikon-btn" data-sv>🇸🇪 Svenska</button>' : '', svKutu = ek.sv ? `<div class="sv" data-svk>🇸🇪 ${esc(ek.sv)}</div>` : '';
    if (ek.sahne === 'hazir') {
      g.innerHTML = `<div class="hz-sahne"><svg viewBox="0 0 400 230" class="hz-svg" aria-hidden="true">
        <defs><linearGradient id="hzG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient></defs>
        <rect width="400" height="230" fill="url(#hzG)"/><circle cx="340" cy="48" r="26" fill="#ffd84d" class="hz-gunes"/>
        <g class="hz-bulut"><ellipse cx="80" cy="50" rx="34" ry="16" fill="#fff"/><ellipse cx="104" cy="42" rx="22" ry="15" fill="#fff"/></g>
        <g class="hz-bulut b2"><ellipse cx="230" cy="34" rx="28" ry="12" fill="#fff"/><ellipse cx="250" cy="28" rx="18" ry="12" fill="#fff"/></g>
        <path class="hz-dalga" d="M0 182 Q25 170 50 182 T100 182 T150 182 T200 182 T250 182 T300 182 T350 182 T400 182 T450 182 V230 H0Z" fill="#2f8fdc"/>
        <path class="hz-dalga d2" d="M0 196 Q25 186 50 196 T100 196 T150 196 T200 196 T250 196 T300 196 T350 196 T400 196 T450 196 V230 H0Z" fill="#1f6fb8"/>
        <g class="hz-damla"><path d="M200 92 C182 122 170 138 170 156 a30 30 0 0 0 60 0 c0-18-12-34-30-64z" fill="#4fb3ff" stroke="#1f6fb8" stroke-width="3"/>
          <ellipse cx="188" cy="138" rx="5" ry="9" fill="#fff" opacity=".7"/><circle cx="190" cy="152" r="4" fill="#1e3a34"/><circle cx="210" cy="152" r="4" fill="#1e3a34"/>
          <path d="M190 164 Q200 173 210 164" stroke="#1e3a34" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="182" cy="162" r="4" fill="#ff9db5" opacity=".7"/><circle cx="218" cy="162" r="4" fill="#ff9db5" opacity=".7"/>
          <rect x="222" y="132" width="20" height="26" rx="6" fill="#ee6c2d"/><path d="M226 132 q6-10 12 0" stroke="#b84a14" stroke-width="3" fill="none"/></g>
        <text x="60" y="130" font-size="22" class="hz-yildiz">✨</text><text x="300" y="120" font-size="20" class="hz-yildiz s2">✨</text>
      </svg><div class="hz-balon">${esc(ek.metin)}</div><div class="hz-bilet">🎫 Yolculuk bileti: <b>Deniz → Gökyüzü → Toprak</b></div></div>
      <div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button>${svBtn}</div>${svKutu}`;
      yardimBagla(g, ek.metin); setTimeout(() => { if (g.isConnected) { sustur(); konus(ek.metin); } }, 400);
      bar({ etiket: 'HAZIRIM! 🚀', tikla: ileri }); return;
    }
    g.innerHTML = ek.sahne === 'dedektif'
      ? `${ek.baslik ? `<h3${ek.resim ? ' class="ds-baslik"' : ''}>${esc(ek.baslik)}${ek.resim ? ' <span>✨</span>' : ''}</h3>` : ''}<div class="dedektif-sahne${ek.resim ? ' resimli' : ''}">${ek.resim ? `<div class="ds-cerceve"><img src="${ek.resim}" alt="Dedektif şapkalı su damlası, büyüteçle hikâye kartına bakıyor"></div>` : dedektifSVG()}<div class="ds-balon">${esc(ek.metin)}</div></div>
        <div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button>${svBtn}</div>${svKutu}`
      : `${ek.baslik ? `<h3>${esc(ek.baslik)}</h3>` : ''}<div class="maskot-sira">${maskot(ek.maskot || 'mutlu', 'zipla')}<div class="balon">${esc(ek.metin)}</div></div>
      <div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button>${svBtn}</div>${svKutu}`;
    yardimBagla(g, ek.metin);
    if (ek.sahne === 'dedektif') {
      // Yönerge okunup bitmeden DEVAM açılmaz.
      bar({ etiket: 'DİNLİYORUM… 🎧', aktif: false });
      setTimeout(() => { if (g.isConnected) { sustur(); konus(ek.metin, () => { if (g.isConnected) bar({ etiket: 'DEVAM', tikla: ileri }); }); } }, 400);
      return;
    }
    bar({ etiket: 'DEVAM', tikla: ileri });
  },

  // Nereden → Nereye: çocuk iki kutuya kendisi yazar; ipucuna basarsa örnek sözcükler görünür.
  nereden(g, ek) {
    g.innerHTML = basHTML(ek) + `<div class="yolcu-gorsel">${damlaYolcuSVG()}</div>
      <div class="balon tek">${esc(ek.soru)}</div>
      <div class="yon-kutular">
        <label class="yon-kutu"><span>Nereden?</span><input id="nrd" maxlength="40" autocomplete="off" placeholder="Buraya yaz…"></label>
        <div class="yon-ok">➜</div>
        <label class="yon-kutu"><span>Nereye?</span><input id="nry" maxlength="40" autocomplete="off" placeholder="Buraya yaz…"></label>
      </div>
      <div class="cipler" id="nrc" hidden>${ek.oneriler.map(o => `<button class="cip">${esc(o)}</button>`).join('')}</div>
      <p class="yonerge kucuk" id="nrn" hidden>Önce bir kutuya dokun, sonra sözcüğü seç.</p>`;
    yardimBagla(g, ek.soru);
    const a = g.querySelector('#nrd'), b = g.querySelector('#nry'); let son = a;
    [a, b].forEach(x => x.onfocus = () => { son = x; });
    const ip = g.querySelector('[data-ipucu]');
    if (ip) ip.onclick = () => { D.yardim.ipucu++; g.querySelector('#nrc').hidden = false; g.querySelector('#nrn').hidden = false; ip.classList.add('aktif'); };
    g.querySelectorAll('#nrc .cip').forEach(c => c.onclick = () => {
      const hedef = !son.value.trim() ? son : !a.value.trim() ? a : !b.value.trim() ? b : son;
      hedef.value = c.textContent; ses('tik'); son = hedef === a ? b : a; guncelle(); });
    const guncelle = () => bar({ etiket: 'DEVAM', aktif: a.value.trim().length >= 2 && b.value.trim().length >= 2, tikla: () => {
      D.yanit[ek._i] = { nereden: a.value.trim(), nereye: b.value.trim(), ipucuKullandi: !g.querySelector('#nrc').hidden }; ses('dogru');
      bar({ durum: 'dogru', mesaj: 'Çok güzel bir tahmindi!', etiket: 'DEVAM', tikla: ileri });
    } });
    a.oninput = b.oninput = guncelle; guncelle();
  },

  // E-kitap: her paragraf bir sayfa. Sesli okuma cümleleri işaretler, sayfayı çocuk çevirir.
  // Sesli okuma bir kez bitmeden devam düğmesi açılmaz.
  // SAYFA_SERBEST (üstte tanımlı) geçici olarak true; kilidi geri açmak için false yap.
  ekitap(g, ek) {
    const m = I.metinler[ek.metin], t0 = Date.now();
    if (ek.kitap) return resimliKitap(g, ek, m || {});
    const sayfalar = m.paragraflar.map(p => p.match(/[^.!?…]+[.!?…]+[”"]?\s*|[^.!?…]+$/g) || [p]);
    const okunan = new Set();
    let s = 0, jeton = 0, yavas = false, bitti = false;
    g.innerHTML = `<h3>${esc(ek.baslik || 'Hikâyeyi dinliyorum')}</h3><p class="yonerge">${esc(ek.yonerge)}</p>
      <div class="yardim-sira"><button class="ikon-btn" id="oynat">🔊 Sayfayı dinle</button><button class="ikon-btn" id="dur">⏸ Dur</button><button class="ikon-btn" id="hiz">🐢 Yavaş</button></div>
      <div class="ekitap"><div class="ek-sayfa" id="sayfa"></div>
      <div class="ek-alt"><button class="ek-ok" id="geri" aria-label="Önceki sayfa">◀</button><span id="sno"></span><button class="ek-ok" id="ileriS" aria-label="Sonraki sayfa">▶</button></div></div>`;
    const ciz = (yon) => {
      const el = g.querySelector('#sayfa');
      el.innerHTML = `<div class="ek-resim">${ek.metin === 'ciftci' ? ciftciResmi(s) : `<img src="img/damla/s${s + 1}.webp" alt="">`}</div>${s === 0 ? `<h4>${m.gorsel} ${esc(m.baslik)}</h4>` : ''}<p>${sayfalar[s].map((c, i) => `<span class="cumle" data-c="${i}">${sozIsaretle(c, m.sozluk)}</span>`).join('')}</p>
        ${s === sayfalar.length - 1 ? '<div class="ek-son">🌸 Son 🌸</div>' : ''}`;
      el.classList.remove('cevir-ileri', 'cevir-geri'); void el.offsetWidth; if (yon) el.classList.add(yon);
      g.querySelector('#sno').textContent = `${s + 1} / ${sayfalar.length}`;
      g.querySelector('#geri').disabled = s === 0; g.querySelector('#ileriS').disabled = s === sayfalar.length - 1 || (!SAYFA_SERBEST && !okunan.has(s));
      if (SAYFA_SERBEST && s === sayfalar.length - 1) kilidiAc();
      g.querySelector('#ileriS').classList.toggle('dikkat', okunan.has(s) && s < sayfalar.length - 1);
      el.querySelectorAll('.soz').forEach(z => z.onclick = () => {
        D.yardim.sozluk++; const v = m.sozluk[z.dataset.k]; durdur();
        bilgiKutusu(`<b>${esc(z.dataset.k)}</b>: ${esc(v.tr)}<br>🇸🇪 ${esc(v.sv)}`, 6000); konus(z.dataset.k);
      });
    };
    const isaret = i => g.querySelectorAll('.cumle').forEach(c => c.classList.toggle('okunuyor', +c.dataset.c === i));
    const durdur = () => { jeton++; sustur(); isaret(-1); };
    const kilidiAc = () => {
      if (bitti) return; bitti = true; ses('dogru');
      bar({ durum: 'dogru', mesaj: 'İstersen bir kez de kendin okuyabilirsin.', etiket: 'HAZIRSAN DEVAM EDELİM', tikla: () => { durdur(); D.yanit[ek._i] = { dinlemeSn: Math.round((Date.now() - t0) / 1000) }; ileri(); } });
    };
    // Yalnızca açık sayfayı okur; ▶ düğmesi sayfa sonuna kadar dinlenmeden açılmaz.
    const oku = (j, i) => {
      if (j !== jeton || !g.isConnected) return;
      if (i >= sayfalar[s].length) {
        isaret(-1); okunan.add(s);
        // Son sayfa sesli okunup bitince devam açılır.
        if (s === sayfalar.length - 1) kilidiAc();
        else { const b = g.querySelector('#ileriS'); b.disabled = false; b.classList.add('dikkat'); }
        return;
      }
      isaret(i); const bas = Date.now();
      konus(sayfalar[s][i], () => { if (j !== jeton) return; setTimeout(() => oku(j, i + 1), Math.max(0, 400 - (Date.now() - bas))); }, yavas ? .75 : .95);
    };
    const sayfaOku = () => { durdur(); D.yardim.dinle++; oku(jeton, 0); };
    g.querySelector('#oynat').onclick = sayfaOku;
    g.querySelector('#dur').onclick = durdur;
    g.querySelector('#hiz').onclick = e => { yavas = !yavas; e.currentTarget.classList.toggle('aktif', yavas); };
    g.querySelector('#geri').onclick = () => { durdur(); s--; ciz('cevir-geri'); };
    g.querySelector('#ileriS').onclick = () => { durdur(); s++; ciz('cevir-ileri'); setTimeout(() => { if (g.isConnected) sayfaOku(); }, 650); };
    ciz();
    bar({ etiket: 'ÖNCE HİKÂYEYİ DİNLE 🎧', aktif: false });
    setTimeout(() => { if (g.isConnected && g.querySelector('#sayfa')) yonergeSonra(ek, () => { if (g.isConnected && g.querySelector('#sayfa')) { durdur(); oku(jeton, 0); } }); }, 600);
  },

  // Renkli bilgi kartı: açılınca sesli okunur; okuma bitince devam açılır.
  sesliKart(g, ek) {
    if (ek.resim) g.innerHTML = `${ek.baslik ? `<h3>${esc(ek.baslik)}</h3>` : ""}<div class="sk-resimli"><img src="${ek.resim}" alt="${esc([ek.giris, ...ek.maddeler.map(x => x.ad + ': ' + x.metin), ek.son].join(' '))}">
      ${ek.alanlar.map((r, i) => `<div class="sk-alan" data-p="${i}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"></div>`).join('')}${ek.secim ? ek.secim.alanlar.map((r, i) => `<button class="sk-secim" data-s="${i}" hidden style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" aria-label="${esc(ek.secim.etiketler[i])}"><i>✔</i></button>`).join('') : ''}${ek.acilir ? `<button class="sk-acilir-dugme" style="left:${ek.alanlar[ek.acilir.alan][0]}%;top:${ek.alanlar[ek.acilir.alan][1]}%;width:${ek.alanlar[ek.acilir.alan][2]}%;height:${ek.alanlar[ek.acilir.alan][3]}%" hidden aria-label="${esc(ek.acilir.etiket || 'Aç')}"><span>👆 ${esc(ek.acilir.etiket || 'Dokun')}</span></button>` : ''}</div>
      ${ek.acilir ? `<div class="sk-resimli sk-acilir" hidden><img src="${ek.acilir.resim}" alt="${esc(ek.acilir.parcalar.join(' '))}">${ek.acilir.alanlar.map((r, i) => `<div class="sk-alan" data-q="${i}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"></div>`).join('')}</div>` : ''}
      <div class="yardim-sira"><button class="ikon-btn" id="oynat">🔊 Yeniden dinle</button>${ek.sv ? '<button class="ikon-btn" data-sv>🇸🇪 Svenska</button>' : ''}</div>${ek.sv ? `<div class="sv" data-svk lang="sv">🇸🇪 ${esc(ek.sv)}</div>` : ''}`;
    else g.innerHTML = `<h3>${esc(ek.baslik)}</h3><div class="sesli-kart ${ek.stil || ''}">
      ${ek.ust ? `<div class="sk-ust">${ek.ust}</div>` : ''}${ek.giris ? `<p class="sk-giris" data-p="0">${esc(ek.giris)}</p>` : ''}
      <div class="sk-izgara">${ek.maddeler.map((x, i) => `<div class="sk-madde r${i}" data-p="${i + 1}"><span class="sk-ikon">${x.ikon}</span><b>${esc(x.ad)}</b><span>${esc(x.metin)}</span></div>`).join('')}</div>
      ${ek.son ? `<p class="sk-giris son${ek.solaDayali ? ' sola' : ''}" data-p="${ek.maddeler.length + 1}">${esc(ek.son).replace(/\n/g, '<br>')}</p>` : ''}</div>
      <div class="yardim-sira"><button class="ikon-btn" id="oynat">🔊 Yeniden dinle</button>${ek.sv ? '<button class="ikon-btn" data-sv>🇸🇪 Svenska</button>' : ''}</div>${ek.sv ? `<div class="sv" data-svk lang="sv">🇸🇪 ${esc(ek.sv)}</div>` : ''}`;
    yardimBagla(g, '');
    const parcalar = [ek.giris || '', ...ek.maddeler.map(x => x.ad + '. ' + x.metin), ek.son || ''];
    let jeton = 0, bitti = false;
    const isaret = i => g.querySelectorAll('[data-p]').forEach(p => p.classList.toggle('okunuyor', +p.dataset.p === i));
    let acildi = !ek.acilir;
    const ac = () => {
      if (ek.secim && !D.yanit[ek._i]) {
        // Okuma bitti: öğrenci iki seçenekten birine dokunarak kararını verir.
        const bs = g.querySelectorAll('.sk-secim'); bs.forEach(b => { b.hidden = false; b.onclick = () => {
          bs.forEach(x => x.classList.toggle('secili', x === b)); bs.forEach(x => x.classList.add('durdu')); ses('dogru');
          D.yanit[ek._i] = { secim: ek.secim.etiketler[+b.dataset.s] }; ac(); }; });
        bar({ etiket: 'KARARINI VER ✏️', aktif: false }); return;
      }
      if (!acildi) {
        // Okuma bitti: ilgili kutu yanıp söner; öğrenci dokununca bilgi kartları açılır ve okunur.
        const d = g.querySelector('.sk-acilir-dugme'); d.hidden = false; ses('tik');
        d.onclick = () => { if (acildi) return; acildi = true; d.remove(); const k = g.querySelector('.sk-acilir'); k.hidden = false;
          k.scrollIntoView({ behavior: 'smooth', block: 'start' }); jeton++; sustur(); const j = jeton;
          const isq = i => k.querySelectorAll('[data-q]').forEach(p => p.classList.toggle('okunuyor', +p.dataset.q === i));
          const okuQ = i => { if (j !== jeton || !g.isConnected) return; if (i >= ek.acilir.parcalar.length) { isq(-1); ac(); return; }
            isq(i); konus(ek.acilir.parcalar[i], () => setTimeout(() => okuQ(i + 1), 300)); };
          setTimeout(() => okuQ(0), 500); };
        bar({ etiket: 'ÖNCE KUTUYA DOKUN 👆', aktif: false }); return;
      }
      if (bitti) return; bitti = true; bar({ etiket: 'DEVAM', tikla: () => { jeton++; sustur(); ileri(); } }); };
    const oku = (j, i) => {
      if (j !== jeton) return;
      if (i >= parcalar.length) { isaret(-1); ac(); return; }
      if (!parcalar[i]) { oku(j, i + 1); return; }
      isaret(i); konus(parcalar[i], () => { if (j === jeton) setTimeout(() => oku(j, i + 1), 300); });
    };
    g.querySelector('#oynat').onclick = () => { jeton++; sustur(); D.yardim.dinle++; oku(jeton, 0); };
    if (ek.acilir) g.querySelector('#oynat').onclick = () => { jeton++; sustur(); D.yardim.dinle++; const k = g.querySelector('.sk-acilir'); if (k && !k.hidden) { const j = jeton, P = ek.acilir.parcalar; const isq = i => k.querySelectorAll('[data-q]').forEach(p => p.classList.toggle('okunuyor', +p.dataset.q === i)); const q = i => { if (j !== jeton) return; if (i >= P.length) { isq(-1); return; } isq(i); konus(P[i], () => setTimeout(() => q(i + 1), 300)); }; q(0); } else oku(jeton, 0); };
    bar({ etiket: 'DİNLİYORUM… 🎧', aktif: false });
    setTimeout(() => { if (g.isConnected && g.querySelector('.sesli-kart, .sk-resimli')) oku(jeton, 0); }, 500);
  },

  // Not kartı: paragraflar; **kalın**, _eğik_ biçimlendirme. 🔊 Dinle ile sesli okunur.
  notKart(g, ek) {
    const bicim = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>');
    const duz = s => s.replace(/\*\*|_/g, '');
    if (ek.kartlar) ek.paragraflar = ek.kartlar.flatMap(k => k.paragraflar);
    g.innerHTML = `<h3>${esc(ek.baslik)}</h3><div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button>${ek.sv ? '<button class="ikon-btn" data-sv>🇸🇪 Svenska</button>' : ''}</div>
      ${ek.sv ? `<div class="sv" data-svk>🇸🇪 ${esc(ek.sv)}</div>` : ''}` + (ek.kartlar
      ? `<div class="bk-sira">${ek.kartlar.map((k, j) => `<div class="bk-kart bk${j}"><div class="bk-rozet">${j + 1}</div><div class="bk-ikon">${k.ikon}</div><h4>${esc(k.baslik)}</h4>${k.paragraflar.map(p => `<p>${bicim(p)}</p>`).join('')}</div>`).join('')}</div>`
      : `<div class="balon not-kart">${ek.paragraflar.map(p => `<p>${bicim(p)}</p>`).join('')}</div>`);
    yardimBagla(g, '');
    let jeton = 0;
    const devam = () => bar({ etiket: 'DEVAM', tikla: () => { jeton++; sustur(); ileri(); } });
    // Kartlı notlar kendiliğinden okunur; DEVAM okuma bitince açılır.
    const oto = !!ek.kartlar;
    const oku = (j, i) => { if (j !== jeton || !g.isConnected) return; if (i >= ek.paragraflar.length) { if (oto) devam(); return; }
      konus(duz(ek.paragraflar[i]), () => setTimeout(() => oku(j, i + 1), 300)); };
    g.querySelector('[data-dinle]').onclick = () => { jeton++; sustur(); D.yardim.dinle++; oku(jeton, 0); };
    if (oto) { bar({ etiket: 'DİNLİYORUM… 🎧', aktif: false }); setTimeout(() => yonergeSonra(ek, () => { if (g.isConnected) { jeton++; oku(jeton, 0); } }), 600); } else devam();
  },

  tahmin(g, ek) {
    g.innerHTML = basHTML(ek) + `<div class="maskot-sira">${maskot('dusunen')}<div class="balon">${ek.gorsel ? `<div style="font-size:42px">${ek.gorsel}</div>` : ''}${esc(ek.soru)}</div></div>
      <textarea id="ta" placeholder="Buraya yaz…"></textarea><div class="cipler">${(ek.oneriler || []).map(o => `<button class="cip">${esc(o)}</button>`).join('')}</div>`;
    yardimBagla(g, ek.soru);
    const ta = g.querySelector('#ta');
    const guncelle = () => bar({ etiket: 'DEVAM', aktif: ta.value.trim().length >= 2, tikla: () => {
      D.yanit[ek._i] = ta.value.trim(); ses('dogru');
      bar({ durum: 'dogru', mesaj: rastgele(['Çok güzel bir fikir!', 'Harika hayal gücü!', 'Bunu öğretmenin de okuyacak!']), etiket: 'DEVAM', tikla: ileri });
    } });
    g.querySelectorAll('.cip').forEach(c => c.onclick = () => { ta.value = (ta.value.trim() + ' ' + c.textContent).trim(); ses('tik'); guncelle(); });
    ta.oninput = guncelle; guncelle();
  },

  oku(g, ek) {
    const m = I.metinler[ek.metin], t0 = Date.now(), cumleler = [];
    let html = `<h3>Hikâye zamanı!</h3><p class="yonerge">${esc(ek.yonerge)}</p>
      <div class="yardim-sira"><button class="ikon-btn" id="oynat">🔊 Dinle</button><button class="ikon-btn" id="dur">⏸ Dur</button><button class="ikon-btn" id="hiz">🐢 Yavaş</button></div>
      <div class="okuma"><h4>${m.gorsel} ${esc(m.baslik)}</h4>`;
    m.paragraflar.forEach(p => {
      html += '<p>';
      (p.match(/[^.!?…]+[.!?…]+[”"]?\s*|[^.!?…]+$/g) || [p]).forEach(c => { html += `<span class="cumle" data-c="${cumleler.length}">${sozIsaretle(c, m.sozluk)}</span>`; cumleler.push(c); });
      html += '</p>';
    });
    g.innerHTML = html + `<div class="kaynak">${esc(m.kaynak)}</div></div>`;
    g.querySelectorAll('.soz').forEach(s => s.onclick = () => {
      D.yardim.sozluk++; const v = m.sozluk[s.dataset.k];
      bilgiKutusu(`<b>${esc(s.dataset.k)}</b>: ${esc(v.tr)}<br>🇸🇪 ${esc(v.sv)}`, 5000); sustur(); calisiyor = false; konus(s.dataset.k);
    });
    let calisiyor = false, yavas = false;
    const isaret = i => g.querySelectorAll('.cumle').forEach(c => c.classList.toggle('okunuyor', +c.dataset.c === i));
    const oynat = i => {
      if (!calisiyor) return;
      if (i >= cumleler.length) { calisiyor = false; isaret(-1); return; }
      isaret(i); const el = g.querySelector(`[data-c="${i}"]`); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      konus(cumleler[i], () => oynat(i + 1), yavas ? .7 : .9);
    };
    $('#oynat').onclick = () => { D.yardim.dinle++; sustur(); calisiyor = true; oynat(0); };
    $('#dur').onclick = () => { calisiyor = false; sustur(); isaret(-1); };
    $('#hiz').onclick = e => { yavas = !yavas; e.currentTarget.classList.toggle('aktif', yavas); };
    bar({ etiket: 'OKUDUM', tikla: () => { calisiyor = false; sustur(); D.yanit[ek._i] = { okumaSn: Math.round((Date.now() - t0) / 1000) }; ileri(); } });
  },

  // İskelet tablosu: cümleler iki hikâyenin giriş/gelişme/sonuç hücrelerine yerleştirilir.
  iskeletTablo(g, ek) {
    const C = kar(ek.cumleler.map((c, i) => ({ ...c, i }))); let sec = null, biten = 0, hata = 0;
    g.innerHTML = basHTML(ek) + `<div class="it-ust"><span></span>${ek.sutunlar.map((s, j) => `<span class="it-s s${j}">${esc(s)}</span>`).join('')}</div>
      <div class="it-tablo">${ek.satirlar.map((r, i) => `<div class="it-b r${i}">${esc(r)}</div>${ek.sutunlar.map((_, j) => `<button class="it-h" data-h="${i}-${j}">?</button>`).join('')}`).join('')}</div>
      <div class="it-havuz">${C.map(c => `<button class="it-k" data-i="${c.i}">${esc(c.t)}</button>`).join('')}</div>`;
    yardimBagla(g, ek.yonerge || '');
    bar({ etiket: 'DEVAM', aktif: false });
    const hedef = on => g.querySelectorAll('.it-h:not(.dolu)').forEach(h => h.classList.toggle('hedef', on));
    g.querySelectorAll('.it-k').forEach(k => k.onclick = () => { g.querySelectorAll('.it-k').forEach(x => x.classList.remove('sec')); k.classList.add('sec'); sec = k; hedef(true); ses('tik'); sustur(); konus(k.textContent); });
    g.querySelectorAll('.it-h').forEach(h => h.onclick = () => {
      if (!sec || h.classList.contains('dolu')) return; const c = ek.cumleler[sec.dataset.i]; hedef(false);
      if (c.h === h.dataset.h) { h.textContent = c.t; h.classList.add('dolu'); sec.remove(); sec = null; biten++; puan(true, true); ses('dogru');
        if (biten === ek.cumleler.length) { D.yanit[ek._i] = { hata }; bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: esc(ek.sonra), etiket: 'DEVAM', tikla: ileri }); konus(ek.sonra); } }
      else { hata++; puan(false, false); const k = sec; k.classList.remove('salla'); void k.offsetWidth; k.classList.add('salla'); k.classList.remove('sec'); sec = null; h.classList.add('red'); setTimeout(() => h.classList.remove('red'), 450); }
    });
  },

  // Doğru mu, yanlış mı: cümleler sırayla gelir, 👍 / 👎 ile cevaplanır.
  dogruYanlis(g, ek) {
    let n = 0, ilk = true, ilkDogru = 0;
    const ciz = () => {
      const c = ek.cumleler[n];
      g.innerHTML = basHTML(ek) + `<div class="ds-noktalar">${ek.cumleler.map((_, k) => `<i class="${k < n ? 'tamam' : k === n ? 'simdi' : ''}"></i>`).join('')}</div>
        <div class="dy-kart">${esc(c.t)}</div><div class="dy-dug"><button class="dy-b evet" data-c="1">👍<small>Doğru</small></button><button class="dy-b hayir" data-c="0">👎<small>Yanlış</small></button></div><div class="dy-mesaj" id="dyM"></div>`;
      yardimBagla(g, c.t); setTimeout(() => { if (g.isConnected) { sustur(); yonergeSonra(ek, () => { if (g.isConnected) konus(c.t); }); } }, 300);
      g.querySelectorAll('.dy-b').forEach(b => b.onclick = () => {
        if (D._kilit) return;
        if (+b.dataset.c === (c.d ? 1 : 0)) { D._kilit = true; puan(true, ilk); if (ilk) ilkDogru++; b.classList.add('dogru'); const m = g.querySelector('#dyM'); m.className = 'dy-mesaj iyi'; m.textContent = '✔ ' + c.a; sustur(); konus(c.a);
          setTimeout(() => { D._kilit = false; n++; ilk = true; if (n < ek.cumleler.length) ciz(); else { D.yanit[ek._i] = { ilkDenemedeDogru: ilkDogru, toplam: n };
            g.querySelector('.ds-noktalar').innerHTML = ek.cumleler.map(() => '<i class="tamam"></i>').join('');
            bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: `${n} cümlenin ${ilkDogru} tanesini ilk denemede bildin!`, etiket: 'DEVAM', tikla: ileri }); } }, 2600); }
        else { puan(false, ilk); ilk = false; b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis'); const m = g.querySelector('#dyM'); m.className = 'dy-mesaj kotu'; m.textContent = 'Bir daha düşün!'; }
      });
    };
    bar({ etiket: 'DEVAM', aktif: false }); ciz();
  },

  // Doğru-yanlış rotası (hazine avı): başta hedef gösterilir; her doğru yolda robot hazine sandığına bir adım yaklaşır.
  dogruYanlisRota(g, ek) {
    let n = 0, ilk = true, ilkDogru = 0; const N = ek.cumleler.length;
    const HEDEF = 'Hedefin hazine sandığı! Doğru yolları bulursan hazine sandığına ulaşacaksın.';
    const SONU = 'Tebrikler! Hazine sandığına ulaştın!';
    const iz = () => `<div class="hz-iz">${ek.cumleler.map((_, k) => `<span class="hz-tas ${k < n ? 'tamam' : k === n ? 'simdi' : ''}">${k < n ? '🪙' : k === n ? '🤖' : ''}</span>`).join('<i></i>')}<i></i><span class="hz-hedef ${n >= N ? 'ulasti' : ''}">${sandikSVG(n >= N)}</span></div>`;
    const giris = () => {
      g.innerHTML = basHTML(ek) + `<div class="hz-giris"><div class="hz-isik"></div><div class="hz-buyuk">${sandikSVG(false)}</div>
        <div class="hz-baslik">🗺️ Hazine avı başlıyor!</div><p>${esc(HEDEF)}</p>${iz()}
        <div class="hz-kural"><span>✔ DOĞRU</span> ya da <span class="y">✘ YANLIŞ</span> tabelasını seç, robotu doğru yoldan götür.</div></div>`;
      yardimBagla(g, HEDEF); setTimeout(() => { if (g.isConnected) { sustur(); yonergeSonra(ek, () => { if (g.isConnected) konus(HEDEF); }); } }, 400);
      bar({ etiket: 'MACERAYA BAŞLA 🚀', tikla: () => { sustur(); ciz(); } });
    };
    const bitis = () => {
      D.yanit[ek._i] = { ilkDenemedeDogru: ilkDogru, toplam: N };
      g.innerHTML = basHTML(ek) + `<div class="hz-giris son"><div class="hz-isik"></div><div class="hz-buyuk acik">${sandikSVG(true)}</div>
        <div class="hz-baslik">🏆 Hazine sandığına ulaştın!</div>${iz()}<div class="hz-altin">${'🪙'.repeat(Math.max(1, ilkDogru))}</div></div>`;
      yardimBagla(g, SONU); ses('bitti'); konfeti(); setTimeout(() => { if (g.isConnected) konus(SONU); }, 300);
      bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: `${N} sorunun ${ilkDogru} tanesinde ilk denemede doğru yolu seçtin!`, etiket: 'DEVAM', tikla: ileri });
    };
    const ciz = () => {
      bar({ etiket: 'YOLU SEÇ 👆', aktif: false });
      const c = ek.cumleler[n], sol = Math.random() < .5;
      const yol = (taraf, dogruMu) => `<button class="rt-yol ${taraf}" data-c="${dogruMu ? 1 : 0}"><span class="rt-direk"></span><span class="rt-tabela ${dogruMu ? 'd' : 'y'} ${taraf}"><em><b>${dogruMu ? '✔' : '✘'}</b>${dogruMu ? 'DOĞRU' : 'YANLIŞ'}</em></span></button>`;
      g.innerHTML = basHTML(ek) + iz() + `
        <div class="rt-kart"><span class="rt-kart-ust">Bu cümle doğru mu?</span>${esc(c.t)}</div>
        <div class="rt-alan"><svg class="rt-svg" viewBox="0 0 360 200" preserveAspectRatio="none">
          <defs><linearGradient id="rtG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset=".28" stop-color="#d8f1ff"/><stop offset=".29" stop-color="#bfe6a8"/><stop offset="1" stop-color="#9fd486"/></linearGradient></defs>
          <rect width="360" height="200" fill="url(#rtG)"/><path d="M0 58 Q60 34 120 54 T240 50 T360 56 V64 H0Z" fill="#8cc56f"/>
          <path d="M180 205 C180 130 70 130 60 60" class="rt-iz"/><path d="M180 205 C180 130 290 130 300 60" class="rt-iz"/><ellipse cx="180" cy="190" rx="22" ry="12.1" class="rt-tas"/><ellipse cx="180" cy="160" rx="20" ry="11.0" class="rt-tas"/><ellipse cx="153" cy="147" rx="17" ry="9.4" class="rt-tas"/><ellipse cx="120" cy="127" rx="15" ry="8.2" class="rt-tas"/><ellipse cx="90" cy="109" rx="14" ry="7.7" class="rt-tas"/><ellipse cx="70" cy="88" rx="13" ry="7.2" class="rt-tas"/><ellipse cx="60" cy="64" rx="12" ry="6.6" class="rt-tas"/><ellipse cx="207" cy="147" rx="17" ry="9.4" class="rt-tas"/><ellipse cx="240" cy="127" rx="15" ry="8.2" class="rt-tas"/><ellipse cx="270" cy="109" rx="14" ry="7.7" class="rt-tas"/><ellipse cx="290" cy="88" rx="13" ry="7.2" class="rt-tas"/><ellipse cx="300" cy="64" rx="12" ry="6.6" class="rt-tas"/></svg>
          <span class="rt-agac" style="left:1%;top:30%"><svg viewBox="0 0 60 80" class="rt-svg-agac"><rect x="26" y="50" width="8" height="28" rx="3" fill="#7a4b2a"/><path d="M30 56 L22 46 M30 62 L39 52" stroke="#7a4b2a" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="30" r="20" fill="#3f9a3a"/><circle cx="17" cy="40" r="13" fill="#4caf45"/><circle cx="43" cy="40" r="13" fill="#3a8f35"/><circle cx="30" cy="20" r="14" fill="#5cc052"/><circle cx="24" cy="24" r="5" fill="#7fd36f" opacity=".7"/></svg></span><span class="rt-agac" style="right:1%;top:34%"><svg viewBox="0 0 60 90" class="rt-svg-agac"><rect x="26" y="70" width="8" height="18" rx="2" fill="#6b4226"/><path d="M30 4 L48 34 H40 L54 56 H44 L58 76 H2 L16 56 H6 L20 34 H12 Z" fill="#2f7d3a"/><path d="M30 4 L40 22 L30 18 Z M30 30 L46 54 L30 46 Z" fill="#3f9a4a"/></svg></span><span class="rt-agac k" style="left:44%;top:36%">🌼</span><span class="rt-agac k" style="left:12%;top:86%">🍄</span><span class="rt-agac k" style="right:4%;top:84%">🌷</span><span class="rt-agac k" style="left:44%;top:50%">🌸</span><span class="rt-agac k" style="left:60%;top:42%">🌼</span><span class="rt-agac k" style="left:24%;top:78%">🍄</span><span class="rt-agac k" style="left:37%;top:38%">🍄</span><span class="rt-agac" style="left:12%;top:58%;width:70px"><svg viewBox="0 0 100 64" class="rt-cali"><ellipse cx="50" cy="60" rx="44" ry="5" fill="rgba(0,0,0,.15)"/><g><circle cx="22" cy="46" r="14" fill="#3c9a2f" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="12.200000000000001" cy="39.0" r="6.3" fill="#3c9a2f"/><circle cx="22" cy="34.1" r="6.3" fill="#3c9a2f"/><circle cx="31.799999999999997" cy="39.0" r="6.3" fill="#3c9a2f"/></g><g><circle cx="40" cy="40" r="16" fill="#46ad36" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="28.8" cy="32.0" r="7.2" fill="#46ad36"/><circle cx="40" cy="26.4" r="7.2" fill="#46ad36"/><circle cx="51.2" cy="32.0" r="7.2" fill="#46ad36"/></g><g><circle cx="60" cy="44" r="15" fill="#3c9a2f" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="49.5" cy="36.5" r="6.8" fill="#3c9a2f"/><circle cx="60" cy="31.25" r="6.8" fill="#3c9a2f"/><circle cx="70.5" cy="36.5" r="6.8" fill="#3c9a2f"/></g><g><circle cx="78" cy="48" r="13" fill="#46ad36" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="68.9" cy="41.5" r="5.9" fill="#46ad36"/><circle cx="78" cy="36.95" r="5.9" fill="#46ad36"/><circle cx="87.1" cy="41.5" r="5.9" fill="#46ad36"/></g><g><circle cx="32" cy="30" r="13" fill="#52bd40" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="22.9" cy="23.5" r="5.9" fill="#52bd40"/><circle cx="32" cy="18.950000000000003" r="5.9" fill="#52bd40"/><circle cx="41.1" cy="23.5" r="5.9" fill="#52bd40"/></g><g><circle cx="52" cy="26" r="14" fill="#5cc84a" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="42.2" cy="19.0" r="6.3" fill="#5cc84a"/><circle cx="52" cy="14.1" r="6.3" fill="#5cc84a"/><circle cx="61.8" cy="19.0" r="6.3" fill="#5cc84a"/></g><g><circle cx="70" cy="32" r="12" fill="#52bd40" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="61.6" cy="26.0" r="5.4" fill="#52bd40"/><circle cx="70" cy="21.8" r="5.4" fill="#52bd40"/><circle cx="78.4" cy="26.0" r="5.4" fill="#52bd40"/></g></svg></span><span class="rt-agac" style="right:13%;top:70%;width:100px"><svg viewBox="0 0 100 64" class="rt-cali"><ellipse cx="50" cy="60" rx="44" ry="5" fill="rgba(0,0,0,.15)"/><g><circle cx="22" cy="46" r="14" fill="#3c9a2f" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="12.200000000000001" cy="39.0" r="6.3" fill="#3c9a2f"/><circle cx="22" cy="34.1" r="6.3" fill="#3c9a2f"/><circle cx="31.799999999999997" cy="39.0" r="6.3" fill="#3c9a2f"/></g><g><circle cx="40" cy="40" r="16" fill="#46ad36" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="28.8" cy="32.0" r="7.2" fill="#46ad36"/><circle cx="40" cy="26.4" r="7.2" fill="#46ad36"/><circle cx="51.2" cy="32.0" r="7.2" fill="#46ad36"/></g><g><circle cx="60" cy="44" r="15" fill="#3c9a2f" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="49.5" cy="36.5" r="6.8" fill="#3c9a2f"/><circle cx="60" cy="31.25" r="6.8" fill="#3c9a2f"/><circle cx="70.5" cy="36.5" r="6.8" fill="#3c9a2f"/></g><g><circle cx="78" cy="48" r="13" fill="#46ad36" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="68.9" cy="41.5" r="5.9" fill="#46ad36"/><circle cx="78" cy="36.95" r="5.9" fill="#46ad36"/><circle cx="87.1" cy="41.5" r="5.9" fill="#46ad36"/></g><g><circle cx="32" cy="30" r="13" fill="#52bd40" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="22.9" cy="23.5" r="5.9" fill="#52bd40"/><circle cx="32" cy="18.950000000000003" r="5.9" fill="#52bd40"/><circle cx="41.1" cy="23.5" r="5.9" fill="#52bd40"/></g><g><circle cx="52" cy="26" r="14" fill="#5cc84a" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="42.2" cy="19.0" r="6.3" fill="#5cc84a"/><circle cx="52" cy="14.1" r="6.3" fill="#5cc84a"/><circle cx="61.8" cy="19.0" r="6.3" fill="#5cc84a"/></g><g><circle cx="70" cy="32" r="12" fill="#52bd40" stroke="#1d4d1a" stroke-width="2.5"/><circle cx="61.6" cy="26.0" r="5.4" fill="#52bd40"/><circle cx="70" cy="21.8" r="5.4" fill="#52bd40"/><circle cx="78.4" cy="26.0" r="5.4" fill="#52bd40"/></g></svg></span>
          <div class="rt-uzak">${sandikSVG(false)}<small>${N - n} adım kaldı</small></div>
          ${yol('sol', sol)}${yol('sag', !sol)}<div class="rt-robot" id="rtR">${maskot('mutlu')}</div></div>
        <div class="rt-geri" id="dyM"></div>`;
      yardimBagla(g, c.t); setTimeout(() => { if (g.isConnected) { sustur(); yonergeSonra(ek, () => { if (g.isConnected) konus(c.t); }); } }, 300);
      const R = g.querySelector('#rtR'), m = g.querySelector('#dyM');
      g.querySelectorAll('.rt-yol').forEach(b => b.onclick = () => {
        if (D._kilit) return; D._kilit = true; sustur();
        robotYuru(R, b.classList.contains('sol') ? 70 : 290, .5, false);
        if (+b.dataset.c === (c.d ? 1 : 0)) {
          puan(true, ilk); if (ilk) ilkDogru++; b.classList.add('dogru');
          const tas = g.querySelectorAll('.hz-tas')[n]; if (tas) { tas.className = 'hz-tas tamam'; tas.textContent = '🪙'; }
          // Geri bildirim "evet/hayır" demez: doğru bilgiyi cümle olarak verir.
          m.className = 'rt-geri iyi'; m.innerHTML = `<div class="rt-g-bas">🎯 Aferin!</div><div class="rt-g-not">📌 ${esc(c.a)}</div>`; bar({ etiket: 'BİLGİ NOTU OKUNUYOR… 🎧', aktif: false }); setTimeout(() => m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 400);
          const sonraki = () => { if (!g.isConnected) return; D._kilit = false; n++; ilk = true; if (n < N) ciz(); else bitis(); };
          setTimeout(() => konus('Aferin!', () => setTimeout(() => konus(c.a, () => { if (!g.isConnected) return; bar({ etiket: n + 1 < N ? 'YOLA DEVAM ➜' : 'SANDIĞA ULAŞ 🗝️', tikla: () => { sustur(); bar({ etiket: 'DEVAM', aktif: false }); sonraki(); } }); }), 250)), 500);
        } else {
          puan(false, ilk); ilk = false; b.classList.add('kapali'); m.className = 'rt-geri kotu'; m.innerHTML = '<div class="rt-g-bas">🚧 Bu yol kapalı.</div><div class="rt-g-not">Cümleyi bir daha oku.</div>';
          setTimeout(() => { robotYuru(R, b.classList.contains('sol') ? 70 : 290, .5, true); b.classList.remove('kapali'); setTimeout(() => { D._kilit = false; }, 900); }, 1300);
        }
      });
    };
    bar({ etiket: 'DEVAM', aktif: false }); giris();
  },

  // Platform görevi: yan görünüşlü basamaklar; her doğru cevapta robot bir basamak zıplar ve yıldızı alır.
  platformGorev(g, ek) {
    const N = ek.sorular.length; let n = 0, ilk = true, ilkDogru = 0;
    const gen = 100 / (N + 1.7), yuk = i => 34 + i * 22;
    g.innerHTML = basHTML(ek) + `<div class="pf-sahne">
        <div class="pf-gok"></div><span class="pf-bulut" style="left:8%;top:14px">☁️</span><span class="pf-bulut b2" style="left:58%;top:6px">☁️</span>
        ${Array.from({ length: N + 1 }, (_, i) => `<div class="pf-blok" style="left:${i * gen}%;width:${(i === N ? gen * 1.7 : gen) + .4}%;height:${yuk(i)}px"><i></i></div>
          ${i ? `<span class="pf-yildiz" id="pfY${i}" style="left:calc(${i * gen + gen / 2}% - 15px);bottom:${yuk(i) + 44}px">⭐</span>` : ''}
          ${i === 1 || i === N - 1 ? `<span class="pf-cali" style="left:calc(${i * gen}% + 4px);bottom:${yuk(i)}px"></span>` : ''}`).join('')}
        <div class="pf-bayrak" style="left:calc(${N * gen + gen * 1.25}%);bottom:${yuk(N)}px"><b></b></div>
        <div class="pf-robot" id="pfR" style="left:calc(${gen / 2}% - 26px);bottom:${yuk(0) - 14}px">${maskot('mutlu')}</div>
        <div class="pf-skor" id="pfS">⭐ 0 / ${N}</div></div>
      <div class="pf-panel"><div class="pf-no" id="pfNo"></div><div id="pfSoru"></div></div>`;
    yardimBagla(g, ek.yonerge || '');
    const R = g.querySelector('#pfR');
    const soru = () => {
      const q = ek.sorular[n], sira = kar(q.secenekler.map((t, i) => ({ t, i })));
      g.querySelector('#pfNo').textContent = `Görev ${n + 1} / ${N}`;
      g.querySelector('#pfSoru').innerHTML = `<div class="pf-q">${esc(q.soru)}</div>${sira.map((o, j) => `<button class="pf-sec" data-i="${o.i}"><span class="pf-harf">${'ABC'[j]}</span>${esc(o.t)}</button>`).join('')}`;
      g.querySelectorAll('.pf-sec').forEach(b => b.onclick = () => {
        if (D._kilit) return;
        if (+b.dataset.i === q.dogru) {
          D._kilit = true; puan(true, ilk); if (ilk) ilkDogru++; b.classList.add('dogru'); n++;
          R.style.left = `calc(${n * gen + gen / 2}% - 26px)`; R.style.bottom = (yuk(n) - 14) + 'px'; R.classList.remove('zipla'); void R.offsetWidth; R.classList.add('zipla');
          setTimeout(() => { const y = g.querySelector('#pfY' + n); if (y) { yildizPatla(g.querySelector('.pf-sahne'), y); y.classList.add('alindi'); } ses('yildiz'); const sk = g.querySelector('#pfS'); sk.textContent = `⭐ ${n} / ${N}`; sk.classList.remove('parla'); void sk.offsetWidth; sk.classList.add('parla'); }, 520);
          setTimeout(() => { D._kilit = false; ilk = true;
            if (n < N) soru(); else { D.yanit[ek._i] = { ilkDenemedeDogru: ilkDogru, toplam: N }; konfeti(); g.querySelector('.pf-bayrak').classList.add('yandi');
              g.querySelector('#pfNo').textContent = '🏆 Görev tamamlandı!'; g.querySelector('#pfSoru').innerHTML = `<div class="pf-q">Zirvedesin! ${N} yıldızın hepsini topladın!</div>`;
              bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: `${N} sorunun ${ilkDogru} tanesini ilk denemede bildin!`, etiket: 'DEVAM', tikla: ileri }); } }, 1500);
        } else { puan(false, ilk); ilk = false; b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis'); R.classList.remove('salla'); void R.offsetWidth; R.classList.add('salla'); bilgiKutusu('Tırnak işaretlerine ve büyük harfe bak. Bir daha dene!', 2200); }
      });
    };
    bar({ etiket: 'DEVAM', aktif: false }); soru();
  },

  // Dinle ve seç: Türkçe sözcük sesli okunur, çocuk doğru resmi seçer.
  dinleSec(g, ek) {
    const turlar = kar(ek.kartlar.map((k, i) => ({ ...k, i }))); let n = 0, ilk = true, ilkDogru = 0;
    const R = ['#ffe1ec', '#fff1c4', '#d9f7e3', '#dcecff'];
    const ciz = () => {
      const h = turlar[n]; const sec = kar([h, ...kar(ek.kartlar.filter((k, i) => i !== h.i && !(ek.ayri || []).some(c => c.includes(h.tr) && c.includes(k.tr)))).slice(0, 3)]);
      g.innerHTML = basHTML(ek) + `<div class="ds-ust"><div class="ds-noktalar">${turlar.map((_, k) => `<i class="${k < n ? 'tamam' : k === n ? 'simdi' : ''}"></i>`).join('')}</div>
        ${ek.kulaklik ? `<div class="dsx-sahne"><button class="dsx-hop" id="dsOyn" aria-label="Sözcüğü dinle"><span class="dsx-daire">🔊</span><b>DİNLE 🔊</b></button>
          <div class="dsx-maskot"><div class="dsx-balon">Kulaklarını aç ve dinle! 🎧</div><img src="img/dinle/damla-kulaklik.webp" alt=""></div></div></div>`
        : `<button class="ds-hoparlor" id="dsOyn" aria-label="Sözcüğü dinle">🔊</button><div class="ds-ipucu">Dinle ve doğru resme dokun!</div></div>`}
        <div class="ds-izgara${ek.kulaklik ? ' dsx' : ''}">${sec.map((k, j) => `<button class="ds-kart" data-i="${k.i}" style="${ek.kulaklik ? `--c:${['#F08A8A', '#F5C842', '#8BD169', '#6AAFE8'][j]}` : `background:${R[j]}`}">${k.resim ? `<img src="${k.resim}" alt="">` : `<span class="e">${k.emoji}</span>`}</button>`).join('')}</div>`;
      yardimBagla(g, ek.yonerge || '');
      const oyn = () => { sustur(); konus(h.tr); const b = g.querySelector('#dsOyn'); b.classList.remove('caliyor'); void b.offsetWidth; b.classList.add('caliyor'); };
      g.querySelector('#dsOyn').onclick = oyn; setTimeout(() => { if (g.isConnected) yonergeSonra(ek, () => { if (g.isConnected) oyn(); }); }, 350);
      g.querySelectorAll('.ds-kart').forEach(b => b.onclick = () => {
        if (D._kilit) return;
        if (+b.dataset.i === h.i) {
          D._kilit = true; puan(true, ilk); if (ilk) ilkDogru++; b.classList.add('dogru');
          b.insertAdjacentHTML('beforeend', `<span class="ds-etiket">${esc(h.tr)}</span>`);
          setTimeout(() => { D._kilit = false; n++; ilk = true;
            if (n < turlar.length) ciz();
            else { D.yanit[ek._i] = { ilkDenemedeDogru: ilkDogru, toplam: turlar.length }; g.querySelector('.ds-noktalar').innerHTML = turlar.map(() => '<i class="tamam"></i>').join('');
              bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: `${turlar.length} sözcüğün ${ilkDogru} tanesini ilk denemede buldun!`, etiket: 'DEVAM', tikla: ileri }); }
          }, 1300);
        } else { puan(false, ilk); ilk = false; b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis'); setTimeout(oyn, 500); }
      });
    };
    bar({ etiket: 'DEVAM', aktif: false }); ciz();
  },

  kartlar(g, ek) {
    g.innerHTML = basHTML(ek) + `<div class="kart-izgara">${ek.kartlar.map((k, i) => `<button class="kart" data-i="${i}"><div class="ic">
      <div class="yuz">${k.resim ? `<img class="kart-resim" src="${k.resim}" alt="" onerror="this.outerHTML='<span class=e>${k.emoji}</span>'">` : `<span class="e">${k.emoji}</span>`}${esc(k.tr)}</div><div class="yuz arka"><span class="e">🇸🇪</span>${esc(k.sv)}</div></div></button>`).join('')}</div>`;
    yardimBagla(g, ek.kartlar.map(k => k.tr).join(', '));
    const gorulen = new Set();
    bar({ etiket: 'DEVAM', aktif: false });
    g.querySelectorAll('.kart').forEach(b => b.onclick = () => {
      b.classList.toggle('cevrik'); sustur(); konus(ek.kartlar[b.dataset.i].tr); gorulen.add(b.dataset.i); ses('tik');
      if (gorulen.size === ek.kartlar.length) bar({ etiket: 'DEVAM', tikla: ileri });
    });
  },

  eslestir(g, ek) {
    const sol = kar(ek.ciftler.map((c, i) => ({ t: c[0], i }))), sag = kar(ek.ciftler.map((c, i) => ({ t: c[1], i })));
    const R = ['#ff7aa8', '#ffb020', '#38c172', '#3a9bf0', '#a46cf0', '#ff7043'];
    if (ek.anlam) g.innerHTML = basHTML(ek) + `<div class="eslestir anlam-oyun">${sol.map((x, k) => `<button class="secenek sol" data-y="s" data-i="${x.i}" style="--r:${R[k % R.length]};grid-row:${k + 1}">${ek.ikonlar ? `<i aria-hidden="true">${ek.ikonlar[x.i].includes('/') ? `<img src="${ek.ikonlar[x.i]}" alt="">` : ek.ikonlar[x.i]}</i>` : ''}<span>${esc(x.t)}</span></button>`).join('')}
      ${sag.map((x, k) => `<button class="secenek sag" data-y="g" data-i="${x.i}" style="grid-row:${k + 1}">${esc(x.t)}</button>`).join('')}</div>`;
    else g.innerHTML = basHTML(ek) + `<div class="eslestir ${ek.anlam ? 'anlam-oyun' : ''}"><div class="secenekler">${sol.map((x, k) => `<button class="secenek" data-y="s" data-i="${x.i}" ${ek.anlam ? `style="--r:${R[k % R.length]}"` : ''}>${ek.ikonlar ? `<i>${ek.ikonlar[x.i]}</i>` : ''}<span>${esc(x.t)}</span></button>`).join('')}</div>
      <div class="secenekler">${sag.map(x => `<button class="secenek" data-y="g" data-i="${x.i}">${ek.anlam ? '' : '🇸🇪 '}${esc(x.t)}</button>`).join('')}</div></div>`;
    yardimBagla(g, ek.dinleYonerge ? ek.yonerge : ek.ciftler.map(c => c[0]).join(', '));
    let secili = null, biten = 0; const hatali = new Set();
    bar({ etiket: 'DEVAM', aktif: false });
    g.querySelectorAll('.eslestir .secenek').forEach(b => b.onclick = () => {
      if (!secili || secili.dataset.y === b.dataset.y) {
        if (secili) secili.classList.remove('secili'); secili = b; b.classList.add('secili'); ses('tik');
        if (b.dataset.y === 's' || ek.anlam) { sustur(); konus((b.querySelector('span') || b).textContent.trim()); } return;
      }
      const a = secili; secili = null; a.classList.remove('secili');
      const solI = (a.dataset.y === 's' ? a : b).dataset.i;
      if (a.dataset.i === b.dataset.i) {
        if (ek.anlam) {
          // Anlam parçası, sözcüğün satırına kayar, onun açık rengini alır ve iki parça birleşir.
          const sl = a.dataset.y === 's' ? a : b, sg = sl === a ? b : a, kap = sl.parentNode;
          const satir = sl.style.gridRow.split('/')[0].trim(), yer = [...kap.querySelectorAll('.sag')].find(x => x.style.gridRow.split('/')[0].trim() === satir);
          const tumu = [...kap.querySelectorAll('.sag')], once = new Map(tumu.map(x => [x, x.getBoundingClientRect().top]));
          if (yer && yer !== sg) { yer.style.gridRow = sg.style.gridRow; sg.style.gridRow = satir; }
          tumu.forEach(x => { const d = once.get(x) - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,1.3,.5,1)' }); });
          sg.style.setProperty('--r', sl.style.getPropertyValue('--r'));
          setTimeout(() => { [sl, sg].forEach(x => x.classList.add('birlesti')); ses('dogru'); }, 460);
        } else [a, b].forEach(x => { x.classList.add('dogru'); setTimeout(() => x.classList.add('bitti'), 350); });
        puan(true, !hatali.has(solI)); biten++;
        if (biten === ek.ciftler.length) bar({ durum: 'dogru', mesaj: rastgele(OVGU), etiket: 'DEVAM', tikla: ileri });
      } else {
        [a, b].forEach(x => { x.classList.add('yanlis'); setTimeout(() => x.classList.remove('yanlis'), 450); });
        puan(false, !hatali.has(solI)); hatali.add(solI);
      }
    });
  },

  sirala(g, ek) {
    if (ek.surukle) return RENDER.siralaSurukle(g, ek);
    let havuz = kar(ek.ogeler.map((t, i) => ({ t, i })));
    while (havuz.length > 1 && havuz.every((x, k) => x.i === k)) havuz = kar(havuz);
    let hedef = [], ilk = true;
    const ciz = () => {
      g.innerHTML = basHTML(ek) + `<div class="${ek.kartli ? 'sira-kartli' : ''}"><div class="hedef-alan">${hedef.length ? hedef.map((x, k) => `<button class="sira-oge" data-h="${k}"><span class="n">${k + 1}</span>${siraOge(ek, x)}</button>`).join('')
        : '<div class="bos">👇 Aşağıdakilere sırayla dokun</div>'}</div><div class="havuz">${havuz.map((x, k) => `<button class="sira-oge" data-p="${k}">${siraOge(ek, x)}</button>`).join('')}</div></div>`;
      yardimBagla(g, ek.dinleYonerge ? ek.yonerge : (hedef.length ? hedef : havuz).map(x => x.t.replace(/^\S+\s/, '')).join('. '));
      g.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { hedef.push(havuz.splice(+b.dataset.p, 1)[0]); ses('tik'); ciz(); });
      g.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { havuz.push(hedef.splice(+b.dataset.h, 1)[0]); ciz(); });
      bar({ etiket: 'KONTROL ET', aktif: havuz.length === 0, tikla: kontrol });
    };
    const kontrol = () => {
      const ok = hedef.every((x, k) => x.i === k);
      puan(ok, ilk);
      g.querySelectorAll('[data-h]').forEach((b, k) => b.classList.add(hedef[k].i === k ? 'dogru' : 'yanlis'));
      if (ok) {
        D.yanit[ek._i] = { ilkDenemedeDogru: ilk };
        bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: esc(ek.sonra || ''), etiket: 'DEVAM', tikla: ileri });
      } else {
        ilk = false;
        bar({ durum: 'yanlis', mesaj: 'Neredeyse!', detay: 'Kırmızı olanların yerini değiştir.', etiket: 'TEKRAR DENE', tikla: () => {
          let n = 0; while (n < hedef.length && hedef[n].i === n) n++;
          havuz = havuz.concat(hedef.slice(n)); hedef = hedef.slice(0, n); ciz();
        } });
      }
    };
    ciz();
  },

  // Sırala (tasarım): satırlar sürüklenerek ya da iki satıra dokunarak yer değiştirir.
  siralaSurukle(g, ek) {
    let sira = kar(ek.ogeler.map((t, i) => i)); while (sira.length > 1 && sira.every((x, k) => x === k)) sira = kar(sira);
    let ilk = true, secili = null;
    const ad = t => t.replace(/^\S+\s/, '');
    g.innerHTML = basHTML(ek) + `<div class="srx-maskot"><div class="dsx-balon">${esc(ek.balon || 'Hadi, sıraya dizelim!')}</div><img src="img/sira/damla-gezgin.webp" alt=""></div>
      <div class="srx-kagit"><span class="srx-ataş">📎</span><span class="srx-raptiye">📌</span><div class="srx-liste">${sira.map(i => `<div class="srx-oge" data-i="${i}" style="--c:${ek.renkler[i]}" role="button" tabindex="0">
        <img src="${ek.resimler[i]}" alt="" draggable="false"><b>${esc(ad(ek.ogeler[i]))}</b><span class="srx-tut" aria-hidden="true">⠿ ☰</span></div>`).join('')}</div></div>`;
    yardimBagla(g, ek.yonerge);
    const L = g.querySelector('.srx-liste');
    const temizle = () => L.querySelectorAll('.srx-oge').forEach(x => x.classList.remove('dogru', 'yanlis'));
    const flip = f => { const ilkY = new Map([...L.children].map(x => [x, x.getBoundingClientRect().top])); f();
      [...L.children].forEach(x => { if (x.classList.contains('tasiniyor')) return; const d = ilkY.get(x) - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); }); };
    L.querySelectorAll('.srx-oge').forEach(o => {
      let basY = null, oy = 0, oynadi = false;
      o.onpointerdown = e => { if (D._kilit) return; basY = e.clientY; oy = 0; oynadi = false; o.setPointerCapture(e.pointerId); };
      o.onpointermove = e => { if (basY === null) return; const dy = e.clientY - basY;
        if (!oynadi && Math.abs(dy) < 6) return; if (!oynadi) { oynadi = true; temizle(); o.classList.add('tasiniyor'); if (secili) { secili.classList.remove('secili'); secili = null; } }
        o.style.transform = `translateY(${dy - oy}px)`;
        const k = [...L.children].filter(x => x !== o), r = o.getBoundingClientRect(), orta = r.top + r.height / 2;
        let hedef = k.find(x => { const q = x.getBoundingClientRect(); return orta < q.top + q.height / 2; });
        const once = o.getBoundingClientRect().top;
        if ((hedef || null) !== o.nextElementSibling) { flip(() => L.insertBefore(o, hedef || null)); oy += o.getBoundingClientRect().top - once; o.style.transform = `translateY(${dy - oy}px)`; ses('tik'); } };
      o.onpointerup = o.onpointercancel = () => { if (basY === null) return; basY = null;
        if (oynadi) { o.classList.remove('tasiniyor'); o.style.transform = ''; return; }
        // Dokunma: iki satıra sırayla dokunulursa yer değiştirirler.
        if (!secili) { secili = o; o.classList.add('secili'); ses('tik'); return; }
        if (secili === o) { o.classList.remove('secili'); secili = null; return; }
        const a = secili, b = o; secili = null; a.classList.remove('secili'); temizle();
        flip(() => { const n = b.nextElementSibling; if (n === a) L.insertBefore(a, b); else { L.insertBefore(b, a); L.insertBefore(a, n); } }); ses('tik'); };
    });
    const kontrol = () => {
      const s2 = [...L.children].map(x => +x.dataset.i), ok = s2.every((x, k) => x === k);
      puan(ok, ilk); [...L.children].forEach((x, k) => x.classList.add(s2[k] === k ? 'dogru' : 'yanlis'));
      if (ok) { D._kilit = true; D.yanit[ek._i] = { ilkDenemedeDogru: ilk }; bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: esc(ek.sonra || ''), etiket: 'DEVAM', tikla: () => { D._kilit = false; ileri(); } }); }
      else { ilk = false; bar({ durum: 'yanlis', mesaj: 'Neredeyse!', detay: 'Kırmızı olanların yerini değiştir.', etiket: 'TEKRAR DENE', tikla: () => { temizle(); bar({ etiket: 'KONTROL ET', tikla: kontrol }); } }); }
    };
    bar({ etiket: 'KONTROL ET', tikla: kontrol });
  },

  coktan(g, ek) {
    const s = kar(ek.secenekler.map((t, i) => ({ t, i }))); let sec = null;
    g.innerHTML = basHTML(ek, ek.soru) + (ek._tekrar ? '<p class="yonerge">🔁 Bu soruyu bir daha deneyelim.</p>' : '') +
      (ek.metinKutusu ? `${ek.metinKutusu.yonerge ? `<p class="mk-yonerge">${esc(ek.metinKutusu.yonerge)}</p>` : ''}<div class="metin-kutusu">${ek.metinKutusu.baslik ? `<div class="mk-ust">${esc(ek.metinKutusu.baslik)}</div>` : ''}${ek.metinKutusu.paragraflar.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : '') +
      `<div class="secenekler">${s.map(x => `<button class="secenek" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>`;
    yardimBagla(g, (ek.metinKutusu ? (ek.metinKutusu.yonerge || '') + ' ' + ek.metinKutusu.paragraflar.join(' ') + ' ' : '') + ek.soru + ' ' + ek.secenekler.join('. '));
    // Şıklar ekranda göründüğü sırayla, tek tek okunur.
    const dn = g.querySelector('[data-dinle]');
    if (dn) dn.onclick = () => { D.yardim.dinle++; sustur();
      // secenekSoruda: önce soru ve yönerge, sonra şıklar (soru biçiminde), en son paragraflar okunur.
      const parca = ek.secenekSoruda && ek.metinKutusu ? [ek.soru + ' ' + (ek.metinKutusu.yonerge || ''), ek.secenekSoruda, ...ek.metinKutusu.paragraflar] : [(ek.metinKutusu ? (ek.metinKutusu.yonerge || '') + ' ' + ek.metinKutusu.paragraflar.join(' ') + ' ' : '') + ek.soru, ...s.map(x => x.t)];
      const sira = j => { if (!g.isConnected) return; if (j >= parca.length) return ac(); konus(parca[j], () => setTimeout(() => sira(j + 1), 250)); }; sira(0); };
    // Soru ve şıklar okunup bitmeden şıklar seçilemez.
    const sc0 = g.querySelector('.secenekler'); sc0.classList.add('kilitli');
    const ac = () => sc0.classList.remove('kilitli'); setTimeout(ac, 45000);
    if (ek.yanMetin && I.metinler[ek.yanMetin.metin]) {
      const sc = g.querySelector('.secenekler'), m = I.metinler[ek.yanMetin.metin];
      sc.insertAdjacentHTML('beforebegin', `<div class="a-defter"><div class="a-pin">📖 Hikâyenin ilk paragrafı</div><p>${esc(m.paragraflar[ek.yanMetin.p || 0])}</p></div>`);
      sc.classList.add('renkli-sec'); const R = ['#38c172', '#3a9bf0', '#ff7aa8', '#ffb020'];
      sc.querySelectorAll('.secenek').forEach((b, k) => { const j = +b.dataset.i; b.style.setProperty('--r', R[j % R.length]); if (ek.ikonlar) b.insertAdjacentHTML('afterbegin', `<i>${ek.ikonlar[j]}</i>`); });
    }
    if (ek.anlatici) {
      // Anlatıcı soruları: büyüteçli başlık, kitap görünümlü paragraf, resimli renkli şıklar.
      g.classList.add('ant'); g.querySelector('h3')?.insertAdjacentHTML('afterbegin', '<img class="ant-buyutec" src="img/anlatici/buyutec.webp" alt="">');
      let k = g.querySelector('.a-defter');
      if (!k && (k = g.querySelector('.metin-kutusu'))) { k.className = 'a-defter'; k.insertAdjacentHTML('afterbegin', '<div class="a-pin">📖 Hikâyenin ilk paragrafı</div>'); }
      if (k) { k.classList.add('ant-kitap'); k.insertAdjacentHTML('beforeend', '<img class="ant-dedektif" src="img/anlatici/dedektif-damla.webp" alt="">'); }
      const sc = g.querySelector('.secenekler'); sc.classList.add('renkli-sec');
      sc.querySelectorAll('.secenek').forEach(b => { const j = +b.dataset.i; b.style.setProperty('--r', ek.anlatici.renkler[j]);
        b.querySelector('i')?.remove(); b.insertAdjacentHTML('afterbegin', `<img src="${ek.anlatici.resimler[j]}" alt="">`); });
    }
    bar({ etiket: 'KONTROL ET', aktif: false });
    const bs = g.querySelectorAll('.secenek');
    const kontrol = () => {
      D._kilit = true; const ok = sec === ek.dogru;
      puan(ok, !ek._tekrar); D.yanit[ek._i + (ek._tekrar ? '_tekrar' : '')] = ek.secenekler[sec];
      bs.forEach(b => { if (+b.dataset.i === ek.dogru && ok) b.classList.add('dogru'); else if (+b.dataset.i === sec && !ok) b.classList.add('yanlis'); });
      // Doğru cevaptan sonra gösterilecek bilgi ekranı varsa hemen arkasına eklenir.
      if (ok && ek.sonraBilgi && !D.ekranlar.some(x => x._bilgiIcin === ek._i)) D.ekranlar.splice(D.i + 1, 0, ...[].concat(ek.sonraBilgi).map((s, k) => ({ ...s, _bilgiIcin: ek._i, _i: ek._i + '_bilgi' + k })));
      if (ok) bar({ durum: 'dogru', mesaj: ek.dogruMesaj || rastgele(OVGU), etiket: 'DEVAM', tikla: ileri });
      else {
        if (!ek._tekrar) D.ekranlar.push({ ...ek, _tekrar: true });
        bar({ durum: 'yanlis', mesaj: 'Olmadı, ama sorun değil!', detay: (ek.ipucu ? '💡 ' + esc(ek.ipucu) + '<br>' : '') + (ek._tekrar ? 'Doğru cevap: <b>' + esc(ek.secenekler[ek.dogru]) + '</b>' : 'Bu soruyu birazdan tekrar soracağım.'), etiket: 'DEVAM', tikla: ileri });
      }
    };
    bs.forEach(b => b.onclick = () => {
      if (D._kilit) return; bs.forEach(x => x.classList.remove('secili')); b.classList.add('secili'); sec = +b.dataset.i; ses('tik');
      bar({ etiket: 'KONTROL ET', tikla: kontrol });
    });
  },

  grupla(g, ek) {
    const sira = kar(ek.ogeler.map((o, i) => ({ ...o, i }))); const yer = ek.kutular.map(() => []);
    let k = 0, ilk = true;
    const ciz = () => {
      const akt = sira[k];
      if (ek.zamanTasarim) g.innerHTML = `<div class="zmn-ust"><div>${basHTML(ek).replace(/^<h3>([^<]*)<\/h3>/, '<h3>$1 <span class="zmn-saat">⏱️</span></h3>')}</div>
        <div class="zmn-sayac"><img src="img/zaman/sayac.webp?v=2" alt=""><b>${akt ? `${k + 1} / ${sira.length}` : '✓'}</b></div></div>
        <div class="zmn-orta">
        ${akt ? `<div class="gr-aktif zmn-kart" id="akt"><span>${esc(akt.metin)}</span></div>` : '<div class="zmn-kart bitti"><span>🎉 Hepsi yerinde!</span></div>'}</div>
        <div class="zmn-kutular">${ek.kutular.map((kt, j) => `<button class="gr-kutu grs-kutu zmn-kutu z${j}" data-j="${j}" ${akt ? '' : 'disabled'}><div class="zmn-bas">${esc(kt)}</div>
        <img src="${ek.kutuResimler[j]}" alt="" draggable="false"><div class="zmn-yer">${yer[j].map(t => `<span class="yerlesen">${esc(t)}</span>`).join('')}</div></button>`).join('')}</div>`;
      else if (ek.kutuResimler) g.innerHTML = basHTML(ek) + `<div class="grs"><div class="grs-ust"><span class="grs-madalya">🏅</span><div><b>${akt ? `Soru ${k + 1} / ${sira.length}` : 'Tamamlandı!'}</b>
        <div class="grs-yildiz">${sira.map((x, i) => `<i class="${i < k ? 'dolu' : ''}">★</i>`).join('')}</div></div></div>
        <div class="grs-pano">${akt ? `<div class="gr-aktif grs-kart" id="akt">${esc(akt.metin)}<span class="grs-el">👆</span></div><div class="grs-ipucu">${esc(ek.surukleIpucu || 'Doğru bölüme sürükle!')}</div>` : '<div class="grs-bitti">🎉 Bütün bilgiler yerinde!</div>'}</div>
        <div class="grs-kutular${ek.kutular.length === 4 ? ' k4' : ''}">${ek.kutular.map((kt, j) => `<button class="gr-kutu grs-kutu r${j}" data-j="${j}" ${akt ? '' : 'disabled'} aria-label="${esc(kt)}"><img src="${ek.kutuResimler[j]}" alt="${esc(kt)}" draggable="false">
        <div class="grs-yer">${yer[j].map(t => `<div class="yerlesen">${esc(t)}</div>`).join('')}</div></button>`).join('')}</div></div>`;
      else g.innerHTML = basHTML(ek) + (akt ? `<div class="gr-sira">${k + 1} / ${sira.length}</div><div class="gr-aktif" id="akt">${esc(akt.metin)}</div>` : '') +
        `<div class="gr-kutular">${ek.kutular.map((kt, j) => `<button class="gr-kutu${ek.renkli ? ' renkli r' + j : ''}" data-j="${j}" ${akt ? '' : 'disabled'}><div class="bas">${esc(kt)}</div>
        ${ek.kutuAciklama ? `<div class="alt">${esc(ek.kutuAciklama[j])}</div>` : ''}${yer[j].map(t => `<div class="yerlesen">${esc(t)}</div>`).join('')}</button>`).join('')}</div>`;
      yardimBagla(g, akt ? akt.metin : ek.kutular.map(t => t.replace(/^[^\p{L}]+/u, '')).join(', '));
      // dinleYonerge: önce yönergeyi, sonra sıradaki sözcüğü oku (ikisi de kayıtlı sesle).
      if (ek.dinleYonerge) g.querySelector('[data-dinle]').onclick = () => { D.yardim.dinle++; sustur(); konus(ek.yonerge, () => { if (akt && g.isConnected) setTimeout(() => konus(akt.metin), 250); }); };
      g.querySelectorAll('.gr-kutu').forEach(b => b.onclick = () => {
        if (!akt) return; const j = +b.dataset.j;
        if (j === akt.kutu) {
          puan(true, ilk); yer[j].push(akt.metin); if (ek.siraliGoster) yer[j].sort((a, b) => ek.ogeler.findIndex(o => o.metin === a) - ek.ogeler.findIndex(o => o.metin === b)); k++; ilk = true; ciz();
          if (k >= sira.length) { D.yanit[ek._i] = 'tamam'; bar({ durum: 'dogru', mesaj: rastgele(OVGU), etiket: 'DEVAM', tikla: ileri }); }
        } else {
          puan(false, ilk); ilk = false;
          const a = g.querySelector('#akt'); a.classList.remove('yanlis'); void a.offsetWidth; a.classList.add('yanlis');
          bilgiKutusu('Tekrar dene! Başka bir kutu seç.', 2000);
        }
      });
      // Sürükle-bırak: kartı tutup bir bölümün üstüne bırak (dokunup seçmek de çalışır).
      const kart = ek.kutuResimler && g.querySelector('#akt');
      if (kart) kart.onpointerdown = e => {
        e.preventDefault(); kart.setPointerCapture(e.pointerId); const x0 = e.clientX, y0 = e.clientY; let ust = null;
        kart.classList.add('tutuluyor');
        kart.onpointermove = m => { kart.style.transform = `translate(${m.clientX - x0}px, ${m.clientY - y0}px) rotate(-2deg)`;
          kart.style.visibility = 'hidden'; const el = document.elementFromPoint(m.clientX, m.clientY); kart.style.visibility = '';
          const b = el && el.closest('.grs-kutu'); if (b !== ust) { if (ust) ust.classList.remove('ustte'); ust = b; if (b) b.classList.add('ustte'); } };
        kart.onpointerup = kart.onpointercancel = () => { kart.onpointermove = kart.onpointerup = kart.onpointercancel = null;
          kart.classList.remove('tutuluyor'); kart.style.transform = '';
          if (ust) { ust.classList.remove('ustte'); ust.click(); } else konus(akt.metin); };
      };
    };
    bar({ etiket: 'DEVAM', aktif: false }); ciz();
  },

  // A8 Zihin Haritası: ortada hikâye, çevresinde dallar. Havuz kartları otomatik denetlenir;
  // çocuğun kendi kartları puanlanmaz, yanıtla birlikte öğretmene gider.
  zihinHaritasi(g, ek) {
    const yer = ek.dallar.map(() => []), kendi = ek.dallar.map(() => []), hata = new Set();
    const havuz = kar(ek.kartlar.map((k, i) => ({ ...k, i }))); let sec = null, ro, yeniJ = -1;
    const cizgiler = () => {
      const zh = g.querySelector('.zh'), svg = g.querySelector('.zh-cizgi'); if (!zh) return;
      const r = zh.getBoundingClientRect(), m = zh.querySelector('.zh-merkez').getBoundingClientRect();
      const mx = m.left + m.width / 2 - r.left, my = m.top + m.height / 2 - r.top;
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      svg.innerHTML = [...zh.querySelectorAll('.zh-dal')].map(d => { const b = d.getBoundingClientRect(), j = +d.dataset.j;
        return `<line class="${yer[j].length || kendi[j].length ? 'dolu' : ''}" x1="${mx}" y1="${my}" x2="${b.left + b.width / 2 - r.left}" y2="${b.top + b.height / 2 - r.top}"/>`; }).join('');
    };
    const ciz = () => {
      const bitti = !havuz.length;
      const say = ek.kartlar.length - havuz.length;
      g.innerHTML = basHTML(ek) + (ek.baslikResim ? `<img class="zh-baslik-resim" src="${ek.baslikResim}" alt="">` : '') +
        (ek.merkezResim ? `<div class="zh-sayac">${ek.kartlar.map((k, i) => `<i class="${i < say ? 'dolu' : ''} ${i === say - 1 && yeniJ >= 0 ? 'yeni' : ''}">★</i>`).join('')}</div>` : '') +
        `<div class="zh ${ek.merkezResim ? 'zh-resimli' : ''}"><svg class="zh-cizgi"></svg>
        <div class="zh-merkez">${ek.merkezResim ? `<img src="${ek.merkezResim}" alt="${esc(ek.merkez)}">` : `<span>${ek.merkezIkon || '📖'}</span><b>${esc(ek.merkez)}</b>`}</div>
        ${ek.dallar.map((d, j) => `<button class="zh-dal zd${j} ${sec !== null ? 'hedef' : ''}" data-j="${j}" ${bitti ? 'disabled' : ''}><div class="bas">${esc(ek.merkezResim ? d.replace(/^[^\p{L}]+/u, '') : d)}</div>
          ${yer[j].map((t, n) => `<span class="zh-pil ${j === yeniJ && n === yer[j].length - 1 ? 'yeni' : ''}">${esc(t)}</span>`).join('')}${kendi[j].map(t => `<span class="zh-pil kendi">${esc(t)}</span>`).join('')}</button>`).join('')}</div>` +
        (bitti && ek.kendiYok ? '' : bitti
          ? `<div class="zh-kendi"><div class="maskot-sira">${maskot('dusunen')}<div class="balon">${esc(ek.kendiSoru || 'Haritaya eklemek istediğin bir sözcük var mı? Yaz ve dalını seç.')}</div></div>
              <div class="zh-form"><input id="zhK" maxlength="30" placeholder="Sözcüğün…" autocomplete="off"><select id="zhD">${ek.dallar.map((d, j) => `<option value="${j}">${esc(d)}</option>`).join('')}</select></div>
              <button class="btn beyaz tam" id="zhEkle">➕ Haritaya ekle</button></div>`
          : `<div class="cipler">${havuz.map(k => `<button class="cip ${sec === k.i ? 'secili' : ''}" data-i="${k.i}">${esc(k.metin)}</button>`).join('')}</div>`);
      yardimBagla(g, ek.yonerge || ek.baslik || '');
      if (ek.metinAc) { const mb = document.createElement('button'); mb.className = 'btn beyaz metin-ac'; mb.textContent = '📖 Hikâyeyi aç'; mb.onclick = () => metinPenceresi(ek.metinAc); g.querySelector('.yardim-sira').appendChild(mb); }
      if (ro) ro.disconnect(); ro = new ResizeObserver(cizgiler); ro.observe(g.querySelector('.zh')); cizgiler();
      g.querySelectorAll('.cip').forEach(c => c.onclick = () => { sec = +c.dataset.i; ses('tik'); konus(ek.kartlar[sec].metin); ciz(); });
      g.querySelectorAll('.zh-dal').forEach(b => b.onclick = () => {
        if (sec === null) { bilgiKutusu('Önce aşağıdan bir sözcük seç.', 1800); return; }
        const j = +b.dataset.j, k = ek.kartlar[sec];
        if (j === k.dal) {
          puan(true, !hata.has(sec)); yer[j].push(k.metin); havuz.splice(havuz.findIndex(x => x.i === sec), 1); sec = null; yeniJ = j; ciz(); yeniJ = -1;
          if (!havuz.length) bitir();
        } else {
          puan(false, !hata.has(sec)); hata.add(sec);
          b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla'); bilgiKutusu('Bu dal olmadı. Başka bir dal dene!', 1800);
        }
      });
      const e = g.querySelector('#zhEkle');
      if (e) e.onclick = () => {
        const t = g.querySelector('#zhK').value.trim(); if (t.length < 2) { bilgiKutusu('Önce bir sözcük yaz.', 1800); return; }
        kendi[+g.querySelector('#zhD').value].push(t); ses('dogru'); ciz(); bitir();
      };
    };
    const bitir = () => {
      D.yanit[ek._i] = { ilkDenemedeYanlis: [...hata].map(i => ek.kartlar[i].metin),
        kendiKartlar: ek.dallar.flatMap((d, j) => kendi[j].map(t => ({ dal: d, metin: t }))),
        harita: Object.fromEntries(ek.dallar.map((d, j) => [d, [...yer[j], ...kendi[j]]])) };
      bar({ durum: 'dogru', mesaj: rastgele(OVGU), detay: esc(ek.sonra || 'Haritan hazır!'), etiket: 'DEVAM', tikla: () => { if (ro) ro.disconnect(); ileri(); } });
    };
    bar({ etiket: 'DEVAM', aktif: false }); ciz();
  },

  kelimeSec(g, ek) {
    const m = I.metinler[ek.metin];
    const sozler = trKucuk(m.paragraflar.join(' ')).split(/[\s.,!?;:“”"…]+/).filter(Boolean);
    const say = kok => sozler.filter(t => kok.split('|').some(k => t.startsWith(k))).length;
    const secili = new Set();
    g.innerHTML = basHTML(ek, ek.soru) + `<p class="yonerge">${ek.adet} sözcük seç.</p><div class="cipler">${ek.kelimeler.map((k, i) => `<button class="cip" data-i="${i}">${esc(k.etiket)}</button>`).join('')}</div><div id="sonuc"></div>`;
    yardimBagla(g, ek.soru);
    const kontrol = () => {
      const s = ek.kelimeler.map((k, i) => ({ ...k, i, n: say(k.kok) })).sort((a, b) => b.n - a.n);
      const ust = s.slice(0, ek.adet).map(x => x.i), isabet = [...secili].filter(i => ust.includes(i)).length;
      const max = s[0].n || 1;
      g.querySelector('#sonuc').innerHTML = `<h3>Hikâyedeki sözcük bulutu</h3><div class="bulut-sonuc">${kar(s).map(x =>
        `<span class="${secili.has(x.i) ? 'tahmin' : ''}" style="font-size:${15 + Math.round(x.n / max * 26)}px">${esc(x.etiket)} <small>(${x.n})</small></span>`).join('')}</div>`;
      g.querySelectorAll('.cip').forEach(c => c.disabled = true);
      D.yanit[ek._i] = { secilen: [...secili].map(i => ek.kelimeler[i].etiket), isabet };
      ses('dogru');
      // Hiç tahmin tutmadıysa övgü verilmez; doğru sözcükler gösterilir.
      const msj = isabet >= 2 ? 'Tam bir kelime avcısısın!' : isabet === 1 ? 'İyi tahmin!' : 'Bu kez olmadı.';
      const son = isabet ? `Senin ${isabet} tahminin tuttu.` : 'Hiçbir tahminin tutmadı ama sorun değil!';
      bar({ durum: isabet ? 'dogru' : 'yanlis', mesaj: msj, detay: `En çok kullanılanlar: <b>${s.slice(0, 3).map(x => esc(x.etiket)).join(', ')}</b>. ${son}`, etiket: 'DEVAM', tikla: ileri });
      sustur(); konus(`${msj} En çok kullanılanlar: ${s.slice(0, 3).map(x => x.etiket).join(', ')}. ${son}`);
      g.querySelector('#sonuc').scrollIntoView({ behavior: 'smooth' });
    };
    g.querySelectorAll('.cip').forEach(c => c.onclick = () => {
      const i = +c.dataset.i;
      if (secili.has(i)) secili.delete(i); else if (secili.size < ek.adet) secili.add(i); else return;
      c.classList.toggle('secili', secili.has(i)); ses('tik');
      bar({ etiket: 'KONTROL ET', aktif: secili.size === ek.adet, tikla: kontrol });
    });
    bar({ etiket: 'KONTROL ET', aktif: false });
  },

  bosluk(g, ek) {
    const dolu = ek.cevaplar.map(() => null), hata = new Set(); let akt = 0;
    const secenek = kar(ek.cevaplar.map((c, i) => ({ c, i })));
    const ciz = () => {
      let h = '';
      ek.parcalar.forEach((p, i) => { h += esc(p); if (i < ek.cevaplar.length) h += `<span class="bosluk-yer ${dolu[i] != null ? 'dolu' : ''} ${i === akt ? 'aktif' : ''}" data-b="${i}">${dolu[i] != null ? esc(dolu[i]) : '&nbsp;?&nbsp;'}</span>`; });
      g.innerHTML = basHTML(ek) + `<div class="bosluk-metin">${h}</div><div class="cipler" style="margin-top:16px">${secenek.map(x => `<button class="cip ${dolu[x.i] != null ? 'kullanildi' : ''}" data-c="${esc(x.c)}">${esc(x.c)}</button>`).join('')}</div>`;
      yardimBagla(g, ek.parcalar.map((p, i) => p + (i < dolu.length ? (dolu[i] || '...') : '')).join(' '));
      g.querySelectorAll('.bosluk-yer').forEach(b => b.onclick = () => { if (dolu[+b.dataset.b] == null) { akt = +b.dataset.b; ciz(); } });
      g.querySelectorAll('.cip').forEach(c => c.onclick = () => {
        if (akt < 0) return;
        if (c.dataset.c === ek.cevaplar[akt]) {
          puan(true, !hata.has(akt)); dolu[akt] = c.dataset.c; akt = dolu.findIndex(x => x == null); ciz();
          if (akt < 0) { D.yanit[ek._i] = 'tamam'; bar({ durum: 'dogru', mesaj: rastgele(OVGU), etiket: 'DEVAM', tikla: ileri }); }
        } else {
          puan(false, !hata.has(akt)); hata.add(akt); c.classList.add('yanlis'); setTimeout(() => c.classList.remove('yanlis'), 400);
        }
      });
    };
    bar({ etiket: 'DEVAM', aktif: false }); ciz();
  },

  // ── 3. aşama: Yazbot ile birlikte yazma ──
  // Yazbot ile birlikte yazma (js/birlikte-yazma.js). Hikâye hazır olunca 3. aşama yazısı kaydedilir.
  birlikteYazma(g, ek) {
    birlikteYazmaBaslat(g, { bar, konus, sustur,
      kaydet: k => { S.yazilar[3] = { karakter: k.plan.karakter, plan: k.plan, parcalar: k.parcalar, baslik: k.baslik, govde: k.govde }; D.yanit[ek._i] = { karakter: k.plan.karakter }; yaziKaydet(3, true); },
      devam: () => { sustur(); ileri(); }
    });
  },

  // Eski birlikte yazma (artık kullanılmıyor; içerikte tur: 'birlikteYazma').
  rehberliYazma(g, ek) {
    const R = { karakter: null, adim: 0, secim: {}, kendi: {}, plan: {} };
    const planAdim = ek.adimlar.find(a => a.plan);
    const metinAl = () => {
      // Öğrenci isterse kendi cümlesini seçtiği cümlenin önüne alır (R.once).
      const ad = i => { const p = [...(R.secim[i] || []), (R.kendi[i] || '').trim()]; if (R.once && R.once[i]) p.reverse(); return p.filter(Boolean).join(' '); };
      const bIdx = ek.adimlar.findIndex(a => a.baslik);
      const govde = ek.adimlar.map((a, i) => (a.plan || a.baslik || a.gozdenGecir) ? '' : ad(i)).filter(Boolean).join('\n\n');
      return { baslik: ad(bIdx), govde, plan: planOzet(), planKart: R.plan };
    };
    const ust = () => `<div class="taslak-adimlar">${ek.adimlar.map((a, i) => `<span class="ta ${i === R.adim ? 'aktif' : i < R.adim ? 'bitti' : ''}">${a.ikon} ${esc(a.ad)}</span>`).join('')}</div>`;
    // Dolan plan kartları sonraki adımlarda da üstte görünür (bireysel yazmadaki gibi).
    const serit = () => planAdim ? `<div class="pl-serit">${planAdim.unsurlar.map(u => `<span style="--r:${u.renk}" title="${u.ad}"><i>${u.ikon}</i>${esc((R.plan[u.k] || '…').trim())}</span>`).join('')}</div>` : '';
    const onizleme = () => { const m = metinAl(); return m.govde || m.baslik ? `<div class="hikaye-onizleme">${m.baslik ? `<h4>${esc(m.baslik)}</h4>` : ''}${esc(m.govde)}</div>` : ''; };
    // Hazır cümleler plana göre: {yer}/{Zaman} kartta seçilen öneriyle dolar (öğrenci kendisi yazdıysa o cümle gösterilmez),
    // olaya bağlı cümleler seçilen olaya göre gelir. Kendi kahramanını yazan öğrenci cümlelerini kendisi yazar.
    // Ada ek: "Ela" → Ela’nın / Ela’ya, "Can" → Can’ın / Can’a (ünlü uyumu ve kaynaştırma).
    const adEk = (ad, tur) => { const l = ad.toLocaleLowerCase('tr'), u = (l.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0], ses = /[aeıioöuü]$/.test(l);
      return ad + '’' + (tur === 'in' ? (ses ? 'n' : '') + ({ a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[u]) + 'n' : (ses ? 'y' : '') + ('aıou'.includes(u) ? 'a' : 'e')); };
    const hazir = a => {
      const v = a.secenekler[R.karakter]; if (!v || !R.ad) return [];
      const U = planAdim ? planAdim.unsurlar : [], un = k => U.find(u => u.k === k) || { secenekler: {} }, sira = k => (un(k).secenekler[R.karakter] || []).indexOf(R.plan[k]);
      const doldur = x => x.replace('{kahraman}', `${R.ad} adında ${un('kahraman').tur[R.karakter][0]}`).replace('{ad’ın}', adEk(R.ad, 'in')).replace('{ad’a}', adEk(R.ad, 'a')).replace('{kaptan}', /^kaptan\b/i.test(R.ad) ? R.ad : 'Kaptan ' + R.ad).split('{ad}').join(R.ad);
      if (v.olay) { const i = sira('olay'); return i < 0 ? [] : v.olay[i].map(doldur); }
      if (v.olayli) {
        // Gelişme: olaya göre üç cümle; yer ve zaman kartta seçildiyse cümlenin başına yerleşir, öğrenci kendisi yazdıysa o kısım çıkar.
        const i = sira('olay'), yi = sira('yer'), zi = sira('zaman'), l = i < 0 ? a.secenekler.genel : v.olayli[i];
        const oz = v.ozel && v.ozel[`${yi}-${zi}-${i}`];
        const yer = yi < 0 ? '' : un('yer').cumle[R.karakter][yi], zm = zi < 0 ? '' : un('zaman').cumle[R.karakter][zi];
        return (oz || l).map(x => { const t = doldur(x.replace('{Zaman}', zm).replace('{yer}', yer)).replace(/\s+/g, ' ').trim(); return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1); });
      }
      const yi = sira('yer'), zi = sira('zaman'), yer = yi < 0 ? null : un('yer').cumle[R.karakter][yi], zm = zi < 0 ? null : un('zaman').cumle[R.karakter][zi];
      return v.filter(x => (!x.includes('{yer}') || yer) && (!x.includes('{Zaman}') || zm))
        .map(x => doldur(x.replace('{yer}', yer).replace('{Zaman}', zm && zm.charAt(0).toLocaleUpperCase('tr') + zm.slice(1))).replace(/\s+/g, ' ').trim());
    };
    const planOzet = () => { const P = R.plan, n = t => t.trim().replace(/[.\s]+$/, ''); return planAdim.unsurlar.filter(u => (P[u.k] || '').trim()).map(u => `${u.ad}: ${n(P[u.k])}.`).join(' '); };
    // Plan: dört kart. Kahraman kartında üç resimden biri seçilir ve ona ad verilir; diğer kartlarda kahramana uygun üç öneri var, çocuk birini seçer ya da kendisi yazar.
    const planSec = () => {
      const BAS = ['Hikâyemizi birlikte planlayalım! Dört kartı da dolduralım.', 'Nu planerar vi vår berättelse tillsammans! Vi fyller i alla fyra korten.'];
      const OK = ['Harika! Planımız hazır. Şimdi hikâyemizi yazmaya başlayalım.', 'Toppen! Vår plan är klar. Nu börjar vi skriva vår berättelse.'];
      const U = planAdim.unsurlar, P = R.plan, dolu = u => (P[u.k] || '').trim().length > 1; let acik = null, yeni = null;
      const KH = U.find(x => x.k === 'kahraman'), oneri = u => u.k === 'kahraman' ? [] : u.secenekler[R.karakter] || [];
      let khSec = R.karakter;
      const ciz = () => {
        const n = U.filter(dolu).length, hepsi = n === U.length, u = U.find(x => x.k === acik), sec = u && oneri(u);
        g.innerHTML = `${ust()}<div class="pl-ust"><div class="maskot-sira">${maskot(hepsi ? 'mutlu' : 'kalem', hepsi ? 'zipla' : '')}<div class="balon">${hepsi ? '🎉 ' + OK[0] : BAS[0]}</div></div>${yonergeHTML(...(hepsi ? OK : BAS))}
          <div class="pl-yildiz">${U.map((x, i) => `<span class="${i < n ? 'dolu' : ''}">⭐</span>`).join('')}</div></div>
          <div class="pl-izgara">${U.map(x => `<button class="pl-kart ${dolu(x) ? 'bitti' : ''} ${yeni === x.k ? 'yeni' : ''} ${acik === x.k ? 'acik' : ''}" data-k="${x.k}" style="--r:${x.renk}"><span class="pl-ikon">${x.ikon}</span><b>${x.ad}</b><span class="pl-deger">${dolu(x) ? esc(P[x.k].trim()) : 'Dokun ve seç'}</span>${dolu(x) ? '<span class="pl-tik">✓</span>' : ''}</button>`).join('')}</div>
          ${u ? `<div class="pl-panel" style="--r:${u.renk}"><h4>${u.ikon} ${esc(u.soru)}</h4>${yonergeHTML(u.k === 'kahraman' ? `${u.soru} ${u.adSoru}` : [u.soru, ...sec.map(x => x.replace(/\.$/, '') + '.')].join(' '), u.k === 'kahraman' ? `${u.sv} ${u.adSv}` : u.sv, true)}
            ${u.k === 'kahraman' ? `<div class="kh-sec">${ek.karakterler.map((k, i) => `<button class="secenek ${khSec === k.id ? 'secili' : ''}" data-i="${i}" aria-label="${esc(k.ad)}"><img src="${k.resim}" alt=""></button>`).join('')}</div><p class="kh-ad">✏️ ${esc(u.adSoru)}</p>`
              : `<div class="secenekler">${sec.map((x, i) => `<button class="secenek ${P[u.k] === x ? 'secili' : ''}" data-i="${i}">${esc(x)}</button>`).join('')}</div>`}
            <input class="metin-gir" id="plGir" placeholder="${u.k === 'kahraman' ? 'Kahramanının adını yaz…' : 'İstersen kendin yaz…'}" value="${esc(u.k === 'kahraman' ? R.ad || '' : sec.includes(P[u.k]) ? '' : P[u.k] || '')}"><button class="ikon-btn pl-tamam" id="plTamam">✔ Tamam</button></div>` : ''}
          ${n ? `<div class="pl-ozet">📝 ${esc(planOzet())}</div>` : ''}`;
        yonergeBagla(g);
        g.querySelectorAll('.pl-kart').forEach(b => b.onclick = () => { yeni = null; acik = acik === b.dataset.k ? null : b.dataset.k; ses('tik'); sustur(); ciz(); if (acik) { konus(U.find(x => x.k === acik).soru); g.querySelector('.pl-panel').scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
        if (u) {
          const gir = g.querySelector('#plGir');
          const kapat = v => { if (v.trim().length > 1) {
            if (u.k === 'kahraman') {
              // Kahraman değişince önceki kahramana ait öneriler kartlardan silinir.
              if (khSec !== R.karakter) { U.forEach(x => { if (x !== KH && Object.values(x.secenekler).some(l => l.includes(P[x.k]))) delete P[x.k]; }); R.secim = {}; R.kendi = {}; }
              R.karakter = khSec; R.ad = v.trim().split(/\s+/).map(w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)).join(' '); v = `${R.ad}, ${KH.tur[khSec][0]}`; // özel ad: her sözcük büyük harfle
            }
            P[u.k] = v; ses('dogru'); yeni = u.k; const sira = U.find(x => !dolu(x)); acik = sira ? sira.k : null; } ciz(); const pn = g.querySelector('.pl-panel'); if (pn) pn.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
          // Kahraman: resme dokununca seçilir, ad yazılıp Tamam'a basılınca kart dolar.
          const khTamam = () => { if (!khSec) { ses('yanlis'); bilgiKutusu('Önce bir kahraman seç.', 1800); return; } if (gir.value.trim().length < 2) { ses('yanlis'); bilgiKutusu('Kahramanına bir ad ver.', 1800); gir.focus(); return; } kapat(gir.value); };
          g.querySelectorAll('.pl-panel .secenek').forEach(b => b.onclick = () => { if (u.k !== 'kahraman') return kapat(sec[+b.dataset.i]);
            khSec = ek.karakterler[+b.dataset.i].id; ses('tik'); g.querySelectorAll('.kh-sec .secenek').forEach(x => x.classList.toggle('secili', x === b)); gir.focus(); });
          gir.onkeydown = e => { if (e.key === 'Enter') u.k === 'kahraman' ? khTamam() : gir.value.trim() && kapat(gir.value); };
          g.querySelector('#plTamam').onclick = () => u.k === 'kahraman' ? khTamam() : kapat(gir.value.trim() ? gir.value : P[u.k] || '');
        }
        bar({ etiket: hepsi ? 'YAZMAYA BAŞLAYALIM ✏️' : `${n} / ${U.length} KART`, aktif: hepsi, tikla: () => { ses('dogru'); sustur(); R.adim++; adimCiz(); window.scrollTo(0, 0); } });
      };
      ciz(); if (!U.every(dolu)) konus(BAS[0]);
    };
    const adimCiz = () => {
      const a = ek.adimlar[R.adim];
      if (a.gozdenGecir) return gozdenGecir();
      if (a.plan) return planSec();
      const sec = hazir(a); const tek = a.baslik || a.tek;
      // Zorunlu kendi cümlesi: alan "Bu kaptan" gibi bir başlangıçla açılır; devamını öğrenci yazar.
      const kb = a.kendiBas && R.karakter && a.kendiBas[R.karakter], zor = !!kb || (a.kendiZorunlu && sec.length);
      R.secim[R.adim] = R.secim[R.adim] || [];
      if (kb && !(R.kendi[R.adim] || '').trim()) R.kendi[R.adim] = kb + ' ';
      g.innerHTML = `${ust()}${serit()}<div class="maskot-sira">${maskot('kalem')}<div class="balon">${esc(a.soru)}</div></div>
        <div class="yardim-sira"><button class="ikon-btn" data-dinle>🔊 Dinle</button></div>
        <p class="yonerge">${!sec.length ? 'Cümleni kendin yaz.' : a.yaDa && sec.length ? 'Bir başlık seç ya da kendi başlığını yaz.' : a.secimSerbest && zor ? 'İstersen bir cümle seç. Sonra aşağıya kendi cümleni mutlaka yaz.' : kb || a.kendiSoru ? 'Bir cümle seç. Sonra aşağıya kendi cümleni yaz.' : tek ? 'Birini seç.' : 'Beğendiğin cümlelere dokun. İstersen kendi cümleni de ekle.'}</p>
        <div class="secenekler">${sec.map((s, i) => `<button class="secenek ${R.secim[R.adim].includes(s) ? 'secili' : ''}" data-i="${i}">${esc(s)}</button>`).join('')}</div>
        <p class="yonerge" style="margin-top:16px">${a.kendiSoru ? `✏️ ${esc(a.kendiSoru)}` : kb ? `✏️ Şimdi sen yaz: “${esc(kb)}…” diye başlayan bir cümle kur.` : zor ? '✏️ Şimdi sen yaz: kendi cümleni kur.' : a.yaDa && sec.length ? '✏️ Ya da kendi başlığını yaz:' : sec.length ? '✏️ Kendi cümlen (isteğe bağlı):' : '✏️ Kendi cümlen:'}</p>
        ${a.baslatici ? `<div class="cipler">${a.baslatici.map(b => `<button class="cip" data-b="${esc(b)}">${esc(b)}</button>`).join('')}</div>` : ''}
        <textarea id="kendi" placeholder="Buraya yazabilirsin…" style="min-height:80px">${esc(R.kendi[R.adim] || '')}</textarea>
        <div id="sira"></div><div id="oniz">${onizleme()}</div>`;
      yardimBagla(g, a.soru + ' ' + sec.join(' '));
      const guncel = () => {
        g.querySelector('#oniz').innerHTML = onizleme();
        // İki cümle de varsa hangisinin önce geleceğini öğrenci seçer.
        R.once = R.once || {};
        const sk = g.querySelector('#sira'), ikisi = !a.yaDa && R.secim[R.adim].length && (R.kendi[R.adim] || '').trim();
        sk.innerHTML = ikisi ? `<div class="yardim-sira"><button class="ikon-btn ${!R.once[R.adim] ? 'aktif' : ''}" data-sira="0">⬆️ Seçtiğim cümle önce</button><button class="ikon-btn ${R.once[R.adim] ? 'aktif' : ''}" data-sira="1">⬆️ Benim cümlem önce</button></div>` : '';
        sk.querySelectorAll('[data-sira]').forEach(b => b.onclick = () => { R.once[R.adim] = b.dataset.sira === '1'; ses('tik'); guncel(); });
        const kendi = (R.kendi[R.adim] || '').trim(), kendiYeter = (kb && kendi.toLocaleLowerCase('tr').startsWith(kb.toLocaleLowerCase('tr')) ? kendi.slice(kb.length) : kendi).trim().length > 2;
        const dolu = zor ? (a.secimSerbest || R.secim[R.adim].length) && kendiYeter : R.secim[R.adim].length || kendiYeter;
        bar({ etiket: R.adim === ek.adimlar.length - 2 ? 'GÖZDEN GEÇİR' : 'SONRAKİ ADIM', aktif: !!dolu, tikla: () => { ses('dogru'); R.adim++; adimCiz(); window.scrollTo(0, 0); } });
      };
      g.querySelectorAll('.secenek').forEach(b => b.onclick = () => {
        const s = sec[+b.dataset.i]; let l = R.secim[R.adim];
        if (tek) l = l.includes(s) ? [] : [s]; else l = l.includes(s) ? l.filter(x => x !== s) : sec.filter(x => x === s || l.includes(x));
        if (a.yaDa && l.length) { R.kendi[R.adim] = ''; ta.value = ''; }
        R.secim[R.adim] = l; g.querySelectorAll('.secenek').forEach(x => x.classList.toggle('secili', l.includes(sec[+x.dataset.i]))); ses('tik'); guncel();
      });
      const ta = g.querySelector('#kendi');
      // Başlıkta öneri ile kendi yazdığı birlikte olmaz: yazmaya başlayınca seçim kalkar.
      ta.oninput = () => { R.kendi[R.adim] = ta.value; if (a.yaDa && ta.value.trim() && R.secim[R.adim].length) { R.secim[R.adim] = []; g.querySelectorAll('.secenek').forEach(x => x.classList.remove('secili')); } guncel(); };
      g.querySelectorAll('[data-b]').forEach(c => c.onclick = () => { ta.value = (ta.value.trim() + ' ' + c.dataset.b.replace('…', ' ')).trim() + ' '; ta.focus(); R.kendi[R.adim] = ta.value; guncel(); });
      guncel();
    };
    // Gözden geçir: hikâye düzenlenebilir alanlarda gelir; öğrenci başlığı ve metni burada düzeltebilir.
    const gozdenGecir = () => {
      const m = metinAl(), d = R.duz = R.duz || { baslik: m.baslik, govde: m.govde };
      g.innerHTML = `${ust()}<div class="maskot-sira">${maskot('dedektif')}<div class="balon">Hikâyemizi baştan sona okuyalım ve kontrol edelim.</div></div>
        <div class="yardim-sira"><button class="ikon-btn" id="dinleH">🔊 Hikâyeyi dinle</button></div>
        <p class="yonerge">✏️ Yanlış gördüğün yeri burada düzeltebilirsin.</p>
        <div class="hikaye-onizleme"><input id="ggBaslik" value="${esc(d.baslik)}" style="width:100%;text-align:center;font-weight:800;font-size:1.15em;border:none;background:transparent;font-family:inherit;color:inherit">
        <textarea id="ggGovde" style="width:100%;min-height:320px;border:none;background:transparent;font:inherit;color:inherit;line-height:inherit;resize:vertical">${esc(d.govde)}</textarea></div>`;
      const gb = g.querySelector('#ggBaslik'), gv = g.querySelector('#ggGovde');
      gb.oninput = () => { d.baslik = gb.value; }; gv.oninput = () => { d.govde = gv.value; };
      $('#dinleH').onclick = () => { D.yardim.dinle++; sustur(); konus(`${d.baslik}. ${d.govde}`); };
      bar({ etiket: 'HİKÂYEMİZ HAZIR', tikla: () => {
        S.yazilar[3] = { karakter: R.karakter, secimler: R.secim, kendi: R.kendi, ...metinAl(), baslik: d.baslik.trim(), govde: d.govde.trim() };
        D.yanit[ek._i] = { karakter: R.karakter }; yaziKaydet(3, true); ileri();
      } });
    };
    adimCiz();
  },

  // ── 4. aşama: bireysel yazma ──
  bireyselYazma(g, ek) {
    const Y = S.yazilar[4] = S.yazilar[4] || { resim: null, adimlar: {}, adim: 0 };
    const PLAN_BAS = ['Hikâyeni planlayalım! Dört kartın hepsini doldur.', 'Nu planerar vi din berättelse! Fyll i alla fyra korten.'];
    const PLAN_OK = ['Harika! Planın hazır. Şimdi hikâyeni yazmaya başlayabilirsin.', 'Toppen! Din plan är klar. Nu kan du börja skriva din berättelse.'];
    const BIRLES = [`Bütün adımları birleştirdim! Hikâyeni oku. İstersen burada düzeltebilirsin. Hikâyen en az ${ek.hedefCumle} cümle olsun.`, `Jag har satt ihop alla steg! Läs din berättelse. Du kan ändra här om du vill. Berättelsen ska ha minst ${ek.hedefCumle} meningar.`];
    const resim = () => ek.resimler.find(r => r.id === Y.resim);
    const ust = () => `<div class="taslak-adimlar">${ek.adimlar.map((a, i) => `<span class="ta ${i === Y.adim ? 'aktif' : i < Y.adim ? 'bitti' : ''}">${a.ikon} ${esc(a.ad)}</span>`).join('')}<span class="ta ${Y.adim >= ek.adimlar.length ? 'aktif' : ''}">👀 Gözden geçir</span></div>`;
    const birlestir = () => ['serim', 'dugum', 'cozum'].map(k => (Y.adimlar[k] || '').trim()).filter(Boolean).join('\n\n');
    const resimSec = () => {
      g.innerHTML = `<h3>Resmini seç</h3><div class="maskot-sira">${maskot('mutlu', 'zipla')}<div class="balon">Üç resme dikkatle bak. Hangisi sana bir hikâye anlatıyor? Birini seç!</div></div>
        <div class="secenekler">${ek.resimler.map(r => `<button class="resim-kart ${Y.resim === r.id ? 'secili' : ''}" data-r="${r.id}"><div class="sahne">${r.sahne}</div><h4>${esc(r.ad)}</h4><p>${esc(r.aciklama)}</p></button>`).join('')}</div>`;
      bar({ etiket: 'BU RESMİ SEÇİYORUM', aktif: !!Y.resim, tikla: () => { Y.adim = 0; yaziKaydet(4); adimCiz(); } });
      g.querySelectorAll('.resim-kart').forEach(b => b.onclick = () => {
        Y.resim = b.dataset.r; g.querySelectorAll('.resim-kart').forEach(x => x.classList.toggle('secili', x === b)); ses('tik'); konus(resim().ad);
        bar({ etiket: 'BU RESMİ SEÇİYORUM', tikla: () => { Y.adim = 0; yaziKaydet(4); adimCiz(); } });
      });
    };
    // Plandaki karakterler (asıl karakter + olayda ve zamanda geçenler). Plan değişince güncellenir; yazılanlar korunur.
    const karakterler = () => {
      const B = Y.betim = Y.betim || { karakterler: [], silinen: [], yer: '', zaman: '' }, p = Y.plan || {}, imza = [p.kahraman, p.olay, p.zaman].join('|');
      if (B.imza !== imza) {
        const adlar = window.HY_KARAKTER_BUL(p), eski = B.karakterler;
        B.karakterler = [...adlar.filter(ad => !B.silinen.includes(ad)).map(ad => eski.find(x => x.ad === ad) || { ad, metin: '' }), ...eski.filter(x => !adlar.includes(x.ad) && (x.elle || (x.metin || '').trim()))];
        if (!B.karakterler.length && adlar.length) B.karakterler = [{ ad: adlar[0], metin: '' }];
        B.imza = imza;
      }
      return B.karakterler;
    };
    const adimCiz = yerinde => {
      if (yerinde !== true) window.scrollTo(0, 0);
      karakterler();
      if (Y.adim >= ek.adimlar.length) return birlestirCiz();
      const a = ek.adimlar[Y.adim];
      if (a.planOyun) return planCiz(a);
      const PL = Y.plan || {}, PU = (ek.adimlar.find(x => x.planOyun) || {}).unsurlar || [];
      const serit = PU.some(u => PL[u.k]) ? `<div class="pl-serit">${PU.map(u => `<span style="--r:${u.renk}" title="${u.ad}"><i>${u.ikon}</i>${esc(u.k === 'kahraman' ? (karakterler().map(x => x.ad).join(', ') || '…') : (PL[u.k] || '…').trim())}</span>`).join('')}</div>` : '';
      const BT = a.betimle && PU.length ? Y.betim : null;
      if (BT) {
        // Kutular yalnızca nottur; yazma alanına hiçbir şey aktarılmaz, girişi baştan sona öğrenci yazar.
        // Eski sürümün hazır koyduğu ilk cümle, öğrenci devamını yazmadıysa kaldırılır.
        if (BT.ilk && (Y.adimlar[a.anahtar] || '').trim() === BT.ilk) Y.adimlar[a.anahtar] = '';
        delete BT.ilk;
      }
      const deger = v => v ? `<div class="bt-deger">${esc(v)}</div>` : '';
      const kutu = (h, v, ad) => `<textarea class="bt-yaz" data-bt="${h}" placeholder="Kısa notlar yaz…" aria-label="${esc(ad)}">${esc(v || '')}</textarea>`;
      const betim = BT ? `<div class="bt-izgara">${['zaman', 'yer', 'kahraman'].map((k, i) => { const u = PU.find(x => x.k === k), q = a.betimle[k];
        return `<div class="bt-kart" style="--r:${u.renk}"><div class="bt-bas"><i>${u.ikon}</i><b>${i + 1}. ${u.ad}</b></div><p class="bt-soru">${esc(q.soru)}</p>${yonergeHTML(q.soru, q.sv, true)}${k === 'kahraman'
          ? BT.karakterler.map((x, j) => `<div class="bt-kar"><div class="bt-ad">${deger(x.ad)}${BT.karakterler.length > 1 ? `<button class="bt-sil" data-sil="${j}" title="Bu karakteri çıkar" aria-label="${esc(x.ad)} karakterini çıkar">✕</button>` : ''}</div>${kutu('k' + j, x.metin, x.ad)}</div>`).join('') + '<div class="bt-ekle"><input id="btAd" placeholder="Başka karakter…" aria-label="Başka karakterin adı"><button data-ekle>➕ Ekle</button></div>'
          : deger((PL[k] || '').trim()) + kutu(k, BT[k], u.ad)}</div>`; }).join('')}</div>` : '';
      g.innerHTML = `${ust()}${serit}
        <div class="maskot-sira">${maskot('kalem')}<div class="balon"><ul class="soru-liste">${a.sorular.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
</div></div>
        ${yonergeHTML(a.sorular.join(' '), a.sv)}
        ${betim}
        ${a.baslaticilar.length ? `<div class="pl-ipucu"><b>💡 İpucu</b>${a.baslaticilar.map(b => `<span>${esc(b)}</span>`).join('')}</div>` : ''}
        ${betim ? `<div class="gy"><h3>🏠 Hikâyemin girişi</h3><p class="gy-soru">${esc(a.yaz.metin)}</p>${yonergeHTML(a.yaz.metin, a.yaz.sv, true)}
          <div class="pl-ipucu gy-bag"><b>💡 Cümlelerini bağlamak için ipuçları</b>${a.yaz.baglar.map(([ad, l]) => `<div><i>${esc(ad)}</i>${l.map(x => `<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div></div>` : ''}
        ${a.tekSatir ? `<input class="metin-gir" id="ta" placeholder="Başlığın…" value="${esc(Y.adimlar[a.anahtar] || '')}">` : `<textarea id="ta" placeholder="${betim ? 'Girişini buraya yaz…' : 'Buraya yaz…'}">${esc(Y.adimlar[a.anahtar] || '')}</textarea>`}
        <div class="sayac" id="sayac"></div>
        ${Y.adim > 0 ? '<button class="ikon-btn" id="geri" style="margin-top:8px">⬅ Önceki adım</button>' : ''}`;
      yonergeBagla(g);
      const ta = g.querySelector('#ta');
      const guncel = () => {
        Y.adimlar[a.anahtar] = ta.value; yaziKaydet(4);
        if (!a.tekSatir) g.querySelector('#sayac').textContent = `${cumleSay(ta.value)} cümle`;
        const yeter = ta.value.trim().length >= (a.tekSatir ? 2 : 8);
        bar({ etiket: Y.adim === ek.adimlar.length - 1 ? 'HİKÂYEMİ BİRLEŞTİR' : 'SONRAKİ ADIM', aktif: yeter, tikla: () => { ses('dogru'); Y.adim++; yaziKaydet(4); adimCiz(); } });
      };
      ta.oninput = guncel;
      if (BT) {
        const boy = (t, en) => { t.style.height = 'auto'; t.style.height = Math.max(en, t.scrollHeight + 4) + 'px'; };
        g.querySelectorAll('[data-bt]').forEach(t => { boy(t, 150); t.oninput = () => { boy(t, 150); const h = t.dataset.bt; if (h[0] === 'k') BT.karakterler[+h.slice(1)].metin = t.value; else BT[h] = t.value; yaziKaydet(4); }; });
        g.querySelectorAll('[data-sil]').forEach(c => c.onclick = () => { const x = BT.karakterler[+c.dataset.sil]; if ((x.metin || '').trim() && !confirm(`${x.ad} için yazdığın notlar silinsin mi?`)) return;
          BT.karakterler.splice(+c.dataset.sil, 1); BT.silinen.push(x.ad); yaziKaydet(4); adimCiz(true); });
        const adG = g.querySelector('#btAd'), ekleK = () => { const ad = adG.value.trim(); if (!ad) return adG.focus(); BT.karakterler.push({ ad, metin: '', elle: true }); BT.silinen = BT.silinen.filter(x => x !== ad); yaziKaydet(4); adimCiz(true); g.querySelector(`[data-bt=k${BT.karakterler.length - 1}]`).focus(); };
        g.querySelector('[data-ekle]').onclick = ekleK; adG.onkeydown = e => { if (e.key === 'Enter') ekleK(); };
        boy(ta, 220); ta.oninput = () => { boy(ta, 220); guncel(); };
      }
      const gb = g.querySelector('#geri'); if (gb) gb.onclick = () => { Y.adim--; adimCiz(); };
      guncel();
    };
    const planCiz = a => {
      const P = Y.plan = Y.plan || {}; let acik = null, yeni = null;
      const tamam = () => a.unsurlar.filter(u => (P[u.k] || '').trim().length > 1).length;
      const ozet = () => [P.kahraman && `Hikâyemin kahramanı ${P.kahraman.trim()}.`, (P.zaman || P.yer) && `Hikâye ${[P.zaman, P.yer].filter(Boolean).map(x => x.trim()).join(', ')} geçiyor.`, P.olay && `Olay: ${P.olay.trim()}.`].filter(Boolean).join(' ');
      const ciz = () => {
        const n = tamam(), hepsi = n === a.unsurlar.length;
        g.innerHTML = `${ust()}<div class="pl-ust"><div class="maskot-sira">${maskot(hepsi ? 'mutlu' : 'kalem', hepsi ? 'zipla' : '')}<div class="balon">${hepsi ? '🎉 ' + PLAN_OK[0] : PLAN_BAS[0]}</div></div>${yonergeHTML(...(hepsi ? PLAN_OK : PLAN_BAS))}
          <div class="pl-yildiz">${a.unsurlar.map((u, i) => `<span class="${i < n ? 'dolu' : ''}">⭐</span>`).join('')}</div></div>
          <div class="pl-izgara">${a.unsurlar.map(u => { const v = (P[u.k] || '').trim(); return `<button class="pl-kart ${v.length > 1 ? 'bitti' : ''} ${yeni === u.k ? 'yeni' : ''} ${acik === u.k ? 'acik' : ''}" data-k="${u.k}" style="--r:${u.renk}"><span class="pl-ikon">${u.ikon}</span><b>${u.planAd || u.ad}</b><span class="pl-deger">${v.length > 1 ? esc(v) : 'Dokun ve yaz'}</span>${v.length > 1 ? '<span class="pl-tik">✓</span>' : ''}</button>`; }).join('')}</div>
          ${acik ? (() => { const u = a.unsurlar.find(x => x.k === acik); return `<div class="pl-panel" style="--r:${u.renk}"><h4>${u.ikon} ${esc(u.soru)}</h4>${yonergeHTML(u.soru, u.sv, true)}${u.ornek.length ? `<div class="pl-ipucu"><b>💡 İpucu</b>${u.ornek.map(o => `<span>${esc(o)}</span>`).join('')}</div>` : ''}
            <input class="metin-gir" id="plGir" placeholder="Kendin yaz…" value="${esc(P[u.k] || '')}"><button class="ikon-btn pl-tamam" id="plTamam">✔ Tamam</button></div>`; })() : ''}
          ${n ? `<div class="pl-ozet">📝 ${esc(ozet())}</div>` : ''}`;
        yonergeBagla(g);
        g.querySelectorAll('.pl-kart').forEach(b => b.onclick = () => { yeni = null; acik = acik === b.dataset.k ? null : b.dataset.k; ses('tik'); ciz(); if (acik) { konus(a.unsurlar.find(x => x.k === acik).soru); const i = g.querySelector('#plGir'); i && i.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
        const gir = g.querySelector('#plGir');
        if (gir) {
          const kaydetP = () => { P[acik] = gir.value; Y.adimlar.plan = ozet(); yaziKaydet(4); };
          gir.oninput = kaydetP;
          const kapat = () => { kaydetP(); if (gir.value.trim().length > 1) { ses('dogru'); yeni = acik; const sira = a.unsurlar.find(x => !(P[x.k] || '').trim()); acik = sira ? sira.k : null; } ciz(); const pn = g.querySelector('.pl-panel'); if (pn) pn.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
          gir.onkeydown = e => { if (e.key === 'Enter') kapat(); };
          g.querySelector('#plTamam').onclick = kapat;
        }
        bar({ etiket: hepsi ? 'YAZMAYA BAŞLA ✏️' : `${n} / ${a.unsurlar.length} KART`, aktif: hepsi, tikla: () => { ses('dogru'); Y.adimlar.plan = ozet(); Y.adim++; yaziKaydet(4); adimCiz(); } });
      };
      ciz(); if (!tamam()) konus(PLAN_BAS[0]);
    };
    const birlestirCiz = () => {
      if (!Y.metin) Y.metin = birlestir();
      g.innerHTML = `${ust()}<h3>📖 Hikâyem</h3><div class="maskot-sira">${maskot('mutlu', 'zipla')}<div class="balon">${BIRLES[0]}</div></div>${yonergeHTML(...BIRLES)}
        <input class="metin-gir" id="bas" value="${esc(Y.adimlar.baslik || '')}" style="text-align:center;font-weight:900;margin-bottom:10px">
        <textarea id="ta" style="min-height:260px">${esc(Y.metin)}</textarea><div class="sayac" id="sayac"></div>
        <div class="yardim-sira"><button class="ikon-btn" id="dinleH">🔊 Hikâyemi dinle</button><button class="ikon-btn" id="geri">⬅ Adımlara dön</button><button class="ikon-btn" id="yenile">🔄 Adımlardan yeniden birleştir</button></div>`;
      yonergeBagla(g);
      const ta = g.querySelector('#ta'), bas = g.querySelector('#bas');
      const guncel = () => {
        Y.metin = ta.value; Y.adimlar.baslik = bas.value; yaziKaydet(4);
        const n = cumleSay(ta.value); g.querySelector('#sayac').textContent = `${n} cümle ${n >= ek.hedefCumle ? '✅' : `(hedef: ${ek.hedefCumle})`}`;
        bar({ etiket: 'HİKÂYEM TAMAM', aktif: ta.value.trim().length > 20, tikla: () => {
          Y.dinlendi = Y.dinlendi || false; Y.bitti = new Date().toISOString(); yaziKaydet(4, true);
          D.yanit[ek._i] = { cumle: n }; ileri();
        } });
      };
      ta.oninput = guncel; bas.oninput = guncel;
      $('#dinleH').onclick = () => { D.yardim.dinle++; Y.dinlendi = true; sustur(); konus(`${bas.value}. ${ta.value}`); };
      $('#geri').onclick = () => { Y.adim = ek.adimlar.length - 1; adimCiz(); };
      $('#yenile').onclick = () => { if (confirm('Burada yaptığın düzeltmeler silinip adımlardaki yazıların yeniden birleştirilsin mi?')) { Y.metin = birlestir(); birlestirCiz(); } };
      guncel();
    };
    adimCiz();
  },

  // ── 4. aşama sonu: hikâyeden e-kitap ──
  kitapYap(g, ek) {
    const Y = S.yazilar[4] = S.yazilar[4] || { adimlar: {} }, A = Y.adimlar || {};
    const metin = (Y.metin || '').trim(), par = metin.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    let giris = A.serim || '', gelisme = A.dugum || '', sonuc = A.cozum || '';
    if (par.length >= 3) { giris = par[0]; sonuc = par[par.length - 1]; gelisme = par.slice(1, -1).join(' '); }
    else if (metin && !giris) { giris = metin; }
    const kok = document.createElement('div'), KITAP = ['Hikâyenden bir kitap yaptım! Her sayfaya bir sahne seç. Karakter ve eşya ekle. İstersen kendi kahramanını tasarla.', 'Jag har gjort en bok av din berättelse! Välj en bakgrund till varje sida. Lägg till figurer och saker. Om du vill kan du skapa din egen huvudperson.'];
    g.innerHTML = `<h3>📚 Kitabımı yapıyorum</h3><div class="maskot-sira">${maskot('mutlu', 'zipla')}<div class="balon">${KITAP[0]}</div></div>${yonergeHTML(...KITAP)}`;
    yonergeBagla(g); g.appendChild(kok);
    konus(KITAP[0]);
    const bitir = () => bar({ etiket: 'KİTABIM HAZIR 📚', tikla: () => { Y.kitapBitti = new Date().toISOString(); yaziKaydet(4, true); D.yanit[ek._i] = { sayfa: (Y.kitap && Y.kitap.sayfalar || []).length }; ileri(); } });
    window.HY_KITAP(kok, { baslik: (A.baslik || '').trim() || 'Hikâyem', yazar: S.ad || S.kod || '', giris, gelisme, sonuc, kayit: Y.kitap }, {
      kaydet: k => { Y.kitap = k; yaziKaydet(4); },
      konus: t => { sustur(); konus(t); }, sustur,
      okundu: () => { D.yardim.dinle++; }
    });
    bitir();
  },

  // ── 5. aşama: kontrol listesi ──
  kontrolListesi(g, ek) {
    const Y4 = S.yazilar[4] || {}; const once = Y4.metin || '';
    const K = { cevap: {}, tamamla: ek.tamamla.map(() => ''), metin: once, baslik: (Y4.adimlar || {}).baslik || '' };
    const tum = ek.bolumler.flatMap(b => b.maddeler);
    let n = 0;
    g.innerHTML = `<h3>Hikâyemi kontrol ediyorum</h3><div class="maskot-sira">${maskot('dedektif', 'zipla')}<div class="balon">Her maddeyi oku ve hikâyene bak. Yaptıysan <b>Evet</b>, yapmadıysan <b>Hayır</b> de. Hayır dediğin şeyi hemen düzeltebilirsin!</div></div>
      ${once ? '' : '<p class="yonerge">⚠️ Önce 4. aşamada hikâyeni yazmalısın.</p>'}
      <details id="hk" ${once ? '' : 'open'}><summary class="btn beyaz tam" style="list-style:none">📖 Hikâyemi aç / düzelt</summary>
        <input class="metin-gir" id="bas" value="${esc(K.baslik)}" style="text-align:center;font-weight:900;margin:12px 0 8px">
        <textarea id="ta" style="min-height:220px">${esc(K.metin)}</textarea>
        <div class="yardim-sira"><button class="ikon-btn" id="dinleH">🔊 Hikâyemi dinle</button></div></details>
      ${ek.bolumler.map(b => `<div class="kl-bolum">${esc(b.ad)}</div>${b.maddeler.map(m => { const i = n++; return `<div class="kl-madde" id="m${i}"><div class="m">${i + 1}. ${esc(m)}</div>
        <div class="eh"><button class="evet" data-i="${i}" data-v="evet">Evet</button><button class="hayir" data-i="${i}" data-v="hayir">Hayır</button></div></div><div class="kl-ipucu" id="ip${i}" hidden>✏️ Düzeltmek ister misin? Yukarıdan hikâyeni aç ve düzelt. Sonra Evet’e dokun.</div>`; }).join('')}`).join('')}
      <div class="kl-bolum">Kendimi değerlendiriyorum</div>
      ${ek.tamamla.map((t, i) => `<p style="margin:8px 0 4px">${esc(t)}</p><textarea data-t="${i}" style="min-height:70px"></textarea>`).join('')}`;
    const ta = g.querySelector('#ta'), bas = g.querySelector('#bas');
    ta.oninput = () => { K.metin = ta.value; };
    bas.oninput = () => { K.baslik = bas.value; };
    $('#dinleH').onclick = () => { D.yardim.dinle++; sustur(); konus(`${bas.value}. ${ta.value}`); };
    const kontrol = () => {
      const hazir = tum.every((_, i) => K.cevap[i]) && K.tamamla.every(t => t.trim().length >= 3);
      bar({ etiket: '💌 ÖĞRETMENİME GÖNDER', aktif: hazir, tikla: gonder });
    };
    g.querySelectorAll('.eh button').forEach(b => b.onclick = () => {
      const i = b.dataset.i; K.cevap[i] = b.dataset.v; ses('tik');
      g.querySelectorAll(`.eh button[data-i="${i}"]`).forEach(x => x.classList.toggle('secili', x === b));
      g.querySelector('#m' + i).classList.toggle('hayir', b.dataset.v === 'hayir');
      g.querySelector('#ip' + i).hidden = b.dataset.v !== 'hayir';
      if (b.dataset.v === 'hayir') g.querySelector('#hk').open = true;
      kontrol();
    });
    g.querySelectorAll('[data-t]').forEach(t => t.oninput = () => { K.tamamla[+t.dataset.t] = t.value; kontrol(); });
    const gonder = () => {
      const liste = tum.map((m, i) => ({ madde: m, cevap: K.cevap[i] }));
      S.yazilar[5] = { liste, tamamla: K.tamamla, duzeltmeOncesi: once, duzeltmeSonrasi: K.metin, baslik: K.baslik, gonderim: new Date().toISOString() };
      if (S.yazilar[4]) { S.yazilar[4].metinSon = K.metin; S.yazilar[4].adimlar = { ...(S.yazilar[4].adimlar || {}), baslik: K.baslik }; yaziKaydet(4, true); }
      yaziKaydet(5, true);
      D.yanit[ek._i] = { evet: liste.filter(x => x.cevap === 'evet').length, hayir: liste.filter(x => x.cevap === 'hayir').length, duzeltildi: K.metin !== once };
      ileri();
    };
    kontrol();
  }
};

// ───────────── Ders sonu ─────────────
function dersBitir() {
  sustur();
  const oran = D.toplam ? D.dogru / D.toplam : 1;
  const yildiz = oran >= .9 ? 3 : oran >= .7 ? 2 : 1, xp = 10 + 5 * yildiz;
  const once = S.ilerleme[D.e.id] || {}, asamaOnceden = asamaTamam(D.a);
  S.ilerleme[D.e.id] = { asama: D.a.no, xp: Math.max(xp, once.xp || 0), yildiz: Math.max(yildiz, once.yildiz || 0) };
  kaydetYerel();
  guvenliRpc('etkinlik_kaydet', { p_kod: S.kod, p_hafta: H, p_asama: D.a.no, p_etkinlik: D.e.id, p_baslangic: D.baslangic, p_bitis: new Date().toISOString(),
    p_deneme: D.deneme, p_dogru_orani: Math.round(oran * 100), p_yardim: D.yardim, p_yanit: D.yanit, p_xp: xp, p_yildiz: yildiz });
  const asamaBitti = !asamaOnceden && asamaTamam(D.a), sonraki = I.asamalar[D.a.no];
  ses('bitti'); konfeti();
  app.innerHTML = `<div class="sonuc">${maskot('mutlu', 'zipla')}
    <h2>${D.a.no === 2 && D.e === D.a.etkinlikler[D.a.etkinlikler.length - 1] ? `${D.a.ikon} İkinci aşamayı tamamladın!` : asamaBitti ? `${D.a.ikon} ${D.a.no}. aşama tamamlandı!` : 'Etkinlik tamamlandı!'}</h2>
    <div class="buyuk-yildiz">${'⭐'.repeat(yildiz)}<span style="opacity:.2">${'⭐'.repeat(3 - yildiz)}</span></div>
    <div class="kutucuklar"><div class="kutucuk"><small>PUAN</small><b>✏️ ${xp}</b></div>
      ${D.toplam ? `<div class="kutucuk"><small>DOĞRU</small><b>🎯 %${Math.round(oran * 100)}</b></div>` : ''}
      ${D.enIyiSeri >= 2 ? `<div class="kutucuk"><small>EN UZUN SERİ</small><b>🔥 ${D.enIyiSeri}</b></div>` : ''}</div>
    ${asamaBitti && sonraki ? `<p style="font-size:18px">Yeni ada açıldı: <b>${sonraki.ikon} ${esc(sonraki.ad)}</b></p>` : ''}
    ${asamaBitti && !sonraki ? '<p style="font-size:18px">Hikâyen öğretmenine gönderildi. Öğretmenin okuduktan sonra sana bir mektup yazacak! 💌</p>' : ''}
    ${yildiz < 3 && D.toplam ? '<p style="color:var(--soluk)">Daha çok yıldız için bu etkinliği sonra yeniden oynayabilirsin.</p>' : ''}
  </div><div class="alt-bar" id="altbar"></div>`;
  bar({ etiket: 'DEVAM', tikla: harita });
}

window.anlamsizSozcukler = anlamsizSozcukler; window.bilgiKutusu = window.bilgiKutusu || bilgiKutusu;
if (TEST) window.__HY = { get D() { return D; }, get M() { return I.metinler; }, S, DUZ, dersBaslat, harita, sesAnahtar };
giris();
})();
