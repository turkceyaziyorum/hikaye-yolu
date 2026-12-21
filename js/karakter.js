/* Kahraman tasarlama: önce kız / erkek, sonra ten, saç, göz, kıyafet… */
(() => {
const CIZ = '#3b2a26';
const koyu = (h, o = .82) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * o))).toString(16).padStart(2, '0')).join('');
const Y = (d, f, ek = '') => `<path d="${d}" fill="${f}" stroke="${CIZ}" ${ek.includes('stroke-width') ? '' : 'stroke-width="3"'} stroke-linejoin="round" ${ek}/>`;
const cz = (d, r = CIZ, w = 2.5) => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const D = (x, y, r, f, s = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${CIZ}" stroke-width="${s}"` : ''}/>`;
let KAL = 1; // kol ve bacak kalınlığı
const uzuv = (d, w, f, uc = 'round') => (w *= KAL, `<path d="${d}" fill="none" stroke="${CIZ}" stroke-width="${w + 6}" stroke-linecap="${uc}"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="${uc}"/>`);
const ayna = g => `<g transform="translate(240 0) scale(-1 1)">${g}</g>`;
const iki = g => g + ayna(g);
const bukle = (l, f) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="${CIZ}"/>`).join('') + l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="${f}"/>`).join('');

/* ---- saç: [en arka, arka biçim, ön biçim, ön ek] ---- */
const ON = {
  yan: 'M66 104 C56 40 94 27 122 28 C152 27 184 40 174 104 C171 86 162 74 146 62 C128 76 96 78 82 80 C73 86 68 94 66 104Z',
  kakul: 'M66 108 C56 36 98 27 120 27 C142 27 184 36 174 108 C172 98 170 92 168 84 C150 90 90 90 72 84 C70 92 68 98 66 108Z',
  orta: 'M66 112 C54 36 98 27 120 29 C142 27 186 36 174 112 C172 86 142 74 120 46 C98 74 68 86 66 112Z',
};
const cift = l => l.flatMap(([x, y, r]) => [[x, y, r], [240 - x, y, r]]);
const TEPE = [[84, 46, 22], [156, 46, 22], [120, 36, 24], [68, 66, 20], [172, 66, 20]];
const KIVIR = { afro: [[54, 92, 20], [54, 116, 20], [66, 138, 17]], uzunkivircik: [[58, 92, 19], [50, 114, 19], [57, 138, 19], [49, 162, 19], [59, 186, 17]], kivircikkut: [[58, 92, 19], [51, 114, 20], [61, 137, 18]] };
const inceTel = r => iki([[55, 196], [64, 206]].map(([x, y]) => cz(`M${x + 8} 78 C${x} 96 ${x} 120 ${x} ${y}`, CIZ, 11) + cz(`M${x + 8} 78 C${x} 96 ${x} 120 ${x} ${y}`, r, 6.5) + `<path d="M${x} 112 V${y}" stroke="${koyu(r, .6)}" stroke-width="7" stroke-dasharray="2 6" fill="none"/>` + D(x, y, 5, '#ffb703', 2)).join(''));
const dikenler = (() => { let d = 'M68 94'; for (let i = 0; i <= 18; i++) { const a = (188 + i * 164 / 18) * Math.PI / 180, u = i % 2; d += ` L${(120 + (u ? 60 : 51) * Math.cos(a)).toFixed(1)} ${(92 + (u ? 68 : 56) * Math.sin(a)).toFixed(1)}`; } return d + ' L172 94 L165 73 C150 64 90 64 75 73Z'; })();
const SAC = {
  omuz: () => ['', 'M61 92 C52 26 188 26 179 92 L185 154 C192 170 180 174 172 167 C166 178 154 174 151 162 L150 130 H90 L89 162 C86 174 74 178 68 167 C60 174 48 170 55 154Z', ON.yan],
  bob: r => ['', 'M60 92 C50 24 190 24 180 92 C192 122 184 148 162 157 C152 158 150 150 150 138 H90 C90 150 88 158 78 157 C56 148 48 122 60 92Z', 'M62 126 C48 36 96 26 122 27 C156 26 192 44 178 126 C167 114 173 90 152 68 C142 60 134 54 128 45 C118 67 92 80 79 90 C72 100 74 116 62 126Z', cz('M128 45 C126 38 122 33 116 30', koyu(r))],
  inceorgu: r => ['', '', 'M67 100 C56 40 94 27 120 27 C146 27 184 40 173 100 C170 84 158 70 120 60 C82 70 70 84 67 100Z', iki(cz('M112 28 C104 38 102 50 104 63 M98 31 C88 44 84 58 86 71 M84 39 C74 52 71 66 73 82', koyu(r, .6), 2)) + inceTel(r)],
  afro: r => [bukle([...TEPE.map(([x, y, q]) => [x, y - 4, q]), ...cift([...KIVIR.afro, [48, 74, 20], [64, 46, 20]])], r), '', '', bukle([[74, 72, 12], [88, 60, 13], [104, 54, 13], [120, 52, 13], [136, 54, 13], [152, 60, 13], [166, 72, 12]], r)],
  uzunkivircik: r => [bukle([...TEPE, ...cift(KIVIR.uzunkivircik)], r), '', ON.orta],
  kivircikkut: r => [bukle([...TEPE, ...cift(KIVIR.kivircikkut)], r), '', ON.yan],
  kabarik: r => ['', '', 'M67 96 C58 68 60 50 74 43 C82 14 130 8 160 24 C184 34 184 64 173 96 C171 84 168 76 163 70 C150 61 130 64 112 65 C98 66 88 62 80 67 C74 74 70 84 67 96Z', cz('M80 48 C100 56 134 50 154 36 M92 34 C108 38 128 34 140 26', koyu(r))],
  kirpi: () => ['', '', dikenler],
  kase: r => ['', '', 'M66 106 C54 38 94 27 120 27 C146 27 186 38 174 106 L167 104 L166 80 C150 76 90 76 74 80 L73 104Z', cz('M92 62 V74 M106 58 V73 M120 57 V73 M134 58 V73 M148 62 V74', koyu(r))],
  duz: () => ['', 'M61 92 C52 26 188 26 179 92 L187 196 C188 218 160 216 156 200 L152 130 H88 L84 200 C80 216 52 218 53 196Z', ON.orta],
  dalgali: () => ['', 'M61 92 C52 26 188 26 179 92 C196 112 180 130 192 150 C202 172 184 184 190 202 C176 218 156 208 152 196 L150 130 H90 L88 196 C84 208 64 218 50 202 C56 184 38 172 48 150 C60 130 44 112 61 92Z', ON.yan],
  atkuyrugu: r => [Y('M156 44 C206 26 226 96 200 164 C196 172 188 168 188 160 C190 126 182 100 160 78Z', r) + cz('M176 60 C198 84 202 116 198 146', koyu(r)), '', ON.yan, D(168, 58, 8, '#ff5d8f')],
  orgu: r => ['', '', ON.orta, iki([124, 143, 162, 181].map((y, i) => `<ellipse cx="${64 - i}" cy="${y}" rx="${12 - i}" ry="12" fill="${r}" stroke="${CIZ}" stroke-width="3"/>` + cz(`M${57 - i} ${y - 3} Q${64 - i} ${y + 5} ${71 - i} ${y - 3}`, koyu(r), 2)).join('') + Y('M56 199 L52 212 L61 207 L70 212 L66 199Z', r) + D(61, 194, 6, '#ff5d8f'))],
  ikikuyruk: r => [iki(Y('M74 66 C34 48 22 104 40 146 C46 152 52 148 52 142 C54 114 62 98 78 90Z', r) + cz('M58 74 C42 92 40 116 45 134', koyu(r))), '', ON.kakul, iki(D(69, 74, 8, '#ffb703'))],
  topuzlar: r => [iki(D(76, 40, 20, r) + cz('M66 36 C72 28 82 30 86 38', koyu(r))), '', ON.kakul],
  topuz: r => [D(120, 24, 20, r) + cz('M110 22 C114 12 128 14 130 24', koyu(r)), '', ON.yan],
  kut: () => ['', 'M61 92 C52 26 188 26 179 92 L184 142 C182 156 160 154 156 144 H84 C80 154 58 156 56 142Z', ON.kakul],
  kivircikuzun: r => [bukle([[62, 70, 20], [50, 98, 20], [52, 128, 20], [62, 154, 18], [178, 70, 20], [190, 98, 20], [188, 128, 20], [178, 154, 18], [84, 46, 22], [156, 46, 22], [120, 36, 24]], r), '', '', bukle([[76, 66, 14], [94, 52, 15], [114, 47, 15], [134, 48, 15], [152, 55, 14], [166, 70, 13]], r)],
  kisa: () => ['', '', 'M67 94 C56 46 90 25 124 27 C158 25 184 48 173 94 C171 84 168 78 164 74 C156 64 148 66 140 68 C120 74 98 72 86 66 C78 72 70 82 67 94Z'],
  yandan: () => ['', '', 'M67 94 C54 46 84 22 132 23 C174 26 184 56 173 94 C171 84 168 78 165 74 C146 78 116 76 97 64 C94 72 84 78 76 81 C71 84 69 89 67 94Z'],
  dik: () => ['', '', 'M67 92 L58 62 L75 60 L70 34 L92 42 L102 16 L119 35 L138 14 L146 40 L168 31 L164 58 L182 62 L173 92 L164 74 C140 66 100 66 76 74Z'],
  daginik: () => ['', '', 'M66 96 C48 62 68 32 95 32 C104 18 140 18 147 32 C174 32 192 62 174 96 L168 78 L157 90 L149 71 L134 86 L122 69 L107 86 L97 70 L85 88 L76 76Z'],
  kivircik: r => ['', '', '', bukle([[72, 76, 14], [74, 54, 16], [92, 40, 17], [114, 33, 18], [138, 35, 17], [158, 46, 16], [168, 66, 15], [170, 82, 11], [96, 60, 13], [118, 56, 14], [142, 60, 13]], r)],
  uzunerkek: () => ['', 'M61 92 C52 26 188 26 179 92 L184 156 C180 166 162 162 156 152 H84 C78 162 60 166 56 156Z', ON.orta],
  kisacik: () => ['', '', 'M69 88 C62 48 94 37 120 37 C146 37 178 48 171 88 L165 70 C150 60 90 60 75 70Z'],
  kel: () => ['', '', ''],
};

/* şapka takınca: saçın tepesi şapkanın içinde kalır, kuyruklar şapkanın altından çıkar */
const SAPKA = ['kep', 'bere', 'hasir'];
const sacAl = k => {
  const r = k.sacRenk, l = [...SAC[k.sac](r)];
  if (!SAPKA.includes(k.bas)) return l;
  if (k.sac === 'kivircikuzun') { l[0] = bukle([[60, 96, 19], [50, 116, 19], [53, 140, 19], [64, 160, 17], [180, 96, 19], [190, 116, 19], [187, 140, 19], [176, 160, 17]], r); l[3] = bukle([[78, 82, 11], [162, 82, 11]], r); }
  if (k.sac === 'kivircik') l[3] = bukle([[71, 86, 9], [169, 86, 9], [84, 78, 11], [156, 78, 11]], r);
  if (KIVIR[k.sac]) { l[0] = bukle(cift(KIVIR[k.sac].map(([x, y, q]) => [x, Math.max(y, 98), q])), r); if (k.sac === 'afro') l[3] = bukle([[74, 82, 10], [166, 82, 10]], r); }
  if (['atkuyrugu', 'ikikuyruk'].includes(k.sac)) { l[0] = `<g transform="translate(0 32)">${l[0]}</g>`; l[3] = ''; }
  if (['topuz', 'topuzlar'].includes(k.sac)) l[0] = ''; if (!['kel', 'kivircik', 'kivircikuzun', 'afro'].includes(k.sac)) l[3] = (l[3] || '') + iki(Y('M67 60 V104 C75 101 80 92 83 78 V60Z', r));
  return l;
};
const kirp = (k, g) => g && SAPKA.includes(k.bas) ? `<clipPath id="hysp"><path d="M-40 66 H280 V400 H-40Z"/></clipPath><g clip-path="url(#hysp)">${g}</g>` : g;

/* ---- parçalar ---- */
const ELBISE = ['elbise', 'bayanelbise'];
function altParca(k) {
  const a = k.altRenk; let g = iki(uzuv('M104 252 L102 340', 20, k.ten));
  const c = { kisa: ['M102 322 L102 342', '#ffffff', []], uzun: ['M103 294 L102 342', '#ffffff', [[300, '#e5534b'], [307, '#3a86ff']]], renkli: ['M103 294 L102 342', '#ffd166', [[302, '#ef476f'], [314, '#ef476f'], [326, '#ef476f']]] }[k.corap];
  if (c) g += iki(uzuv(c[0], 20, c[1], 'butt') + c[2].map(([y, r]) => cz(`M94 ${y} H111`, r, 5)).join(''));
  if (ELBISE.includes(k.ust)) return g;
  if (['pantolon', 'tulum', 'kumas'].includes(k.alt)) g += iki(uzuv('M104 250 L102 334', 25, a, 'butt') + cz('M88 334 H116') + cz('M91 327 H114', koyu(a)));
  if (k.alt === 'kumas') g += iki(cz('M101 264 V326', koyu(a, a === '#ffffff' ? .8 : 1.45), 2));
  if (k.alt === 'sort') g += iki(uzuv('M104 250 L103 290', 27, a, 'butt') + cz('M88 290 H118'));
  if (k.alt === 'tayt') g += iki(uzuv('M104 250 L102 330', 21, a, 'butt') + cz('M90 330 H114'));
  if (k.alt === 'midi' || k.alt === 'maksi') return g; // etekParca, ayakkabının üstüne çizilir
  if (k.alt === 'etek') return g + Y('M84 242 H156 L176 296 C150 306 90 306 64 296Z', a) + cz('M100 254 L92 298 M120 254 V302 M140 254 L148 298', koyu(a));
  return g + `<path d="M88 240 H152 V262 H88Z" fill="${a}"/>` + cz('M120 256 V274', koyu(a));
}
function etekParca(k) {
  const a = k.altRenk;
  if (ELBISE.includes(k.ust)) return '';
  if (k.alt === 'midi') return Y('M84 242 H156 C160 268 166 294 171 319 C146 327 94 327 69 319 C74 294 80 268 84 242Z', a) + cz('M101 256 L92 320 M120 256 V324 M139 256 L148 320', koyu(a)) + cz('M72 311 C96 319 144 319 168 311', koyu(a), 3);
  if (k.alt === 'maksi') return Y('M84 242 H156 C162 280 170 316 178 348 C148 358 92 358 62 348 C70 316 78 280 84 242Z', a) + cz('M100 256 C96 290 90 322 84 350 M113 256 L108 354 M127 256 L132 354 M140 256 C144 290 150 322 156 350', koyu(a)) + cz('M68 326 C96 335 144 335 172 326', koyu(a), 3);
  return '';
}
function ayakkabi(k) {
  const r = k.ayakRenk;
  return iki({
    spor: Y('M114 336 V358 H76 C72 346 86 344 91 335Z', r) + Y('M75 356 H115 V363 H77 C74 362 74 358 75 356Z', '#ffffff') + cz('M92 343 L100 347 M97 339 L105 343', '#ffffff', 3),
    bot: Y('M90 316 H115 V362 H76 C72 348 86 346 90 338Z', r) + cz('M91 324 H114', koyu(r), 4) + cz('M78 358 H114', koyu(r, .6), 4),
    klasik: Y('M114 338 V357 H75 C70 346 85 346 92 337Z', r) + Y('M74 356 H115 V362 H75Z', koyu(r, .5), 'stroke-width="2"') + cz('M90 346 L100 350 M95 341 L104 345', koyu(r, .55), 2),
    babet: Y('M114 346 V361 H78 C74 351 86 350 92 345 C98 352 106 352 114 346Z', r) + D(88, 352, 3, '#ffffff', 0),
    sandalet: Y('M114 356 V362 H77 V357Z', r) + cz('M82 356 C86 346 96 346 100 356', r, 5) + cz('M92 340 H112', r, 5),
  }[k.ayak]);
}
function ustParca(k) {
  const tb = k.beden === 'tombul' ? 5 : 0, t = k.ten, tk = koyu(t, .86), u = k.ustRenk, elbise = k.ust === 'elbise', bayan = k.ust === 'bayanelbise';
  const kol = 'M90 178 C76 198 70 222 68 246', kisaKol = 'M90 178 C83 189 78 200 75 210';
  const disKol = ['ceket', 'mont', 'hirka', 'yagmurluk', 'orguhirka', 'blazer'].includes(k.dis), uzunKol = ['kazak', 'kapuson', 'gomlek', 'kareli', 'kravatli', 'vyaka', 'bayanelbise'].includes(k.ust);
  let g = iki(uzuv(kol, 16, t) + D(67, 252, 10, t) + cz('M61 253 C62 257 65 258 67 257', tk, 2));
  g += iki(disKol ? uzuv(kol, k.dis === 'mont' ? 25 : k.dis === 'yagmurluk' ? 23 : 21, k.disRenk, 'butt') + cz(`M${55 + tb} 243.5 L81 247`) : uzunKol ? uzuv(kol, 19, u, 'butt') + cz(`M${57 + tb} 244.5 L79 247`) : uzuv(kisaKol, 21, u, 'butt') + cz('M64 206 L87 214'));
  g += `<path d="M108 142 V170 H132 V142Z" fill="${tk}"/>` + cz('M108 148 V166 M132 148 V166');
  const govde = 'M84 173 C92 163 104 162 110 162 C114 171 126 171 130 162 C136 162 148 163 156 173 L157 252 C140 257 100 257 83 252Z';
  g += Y(govde, u);
  if (k.ust === 'cizgili') g += [184, 201, 218, 235].map(y => `<path d="M85.5 ${y} Q120 ${y + 6} 154.5 ${y}" stroke="#ffffff" stroke-width="7" fill="none"/>`).join('');
  if (k.ust === 'yildizli') g += Y('M120 188 L126 202 L141 203 L129 213 L133 228 L120 220 L107 228 L111 213 L99 203 L114 202Z', '#ffd166', 'stroke-width="2"');
  if (k.ust === 'kalpli') g += Y('M120 228 C96 212 98 192 110 192 C116 192 119 196 120 200 C121 196 124 192 130 192 C142 192 144 212 120 228Z', u === '#ef476f' ? '#ffffff' : '#ef476f');
  if (k.ust === 'forma') g += cz('M93 174 L91 249 M147 174 L149 249', '#ffffff', 4) + `<text x="120" y="226" font-family="Arial, sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="#ffffff" stroke="${CIZ}" stroke-width="1">10</text>`;
  if (k.ust === 'kareli') g += cz('M97 170 L95 251 M109 166 L108 253 M131 166 L132 253 M143 170 L145 251', '#ffffff99', 4) + cz('M87 190 Q120 195 153 190 M86 210 Q120 215 154 210 M85 230 Q120 235 155 230', koyu(u, .6), 3);
  if (k.ust === 'polo') g += cz('M120 172 V198') + [182, 193].map(y => D(124, y, 2.4, '#ffffff', 1)).join('') + iki(Y('M110 161 L120 175 L106 184 L99 165Z', koyu(u, 1.15)) + cz('M88 246 L100 248', koyu(u), 3));
  if (k.ust === 'vyaka') g += Y('M105 162 L120 194 L135 162Z', '#ffffff') + iki(Y('M109 160 L119 172 L110 180 L102 164Z', '#ffffff', 'stroke-width="2"')) + cz('M102 164 L120 199 L138 164', koyu(u, .7), 5) + cz('M85 244 C100 249 140 249 155 244', koyu(u, .7), 4);
  if (bayan) g += Y('M106 161 L120 186 L134 161Z', t) + `<path d="M108 156 H132 L131 164 H109Z" fill="${tk}"/>` + Y('M84 232 C100 238 140 238 156 232 C160 262 168 294 174 321 C146 330 94 330 66 321 C72 294 80 262 84 232Z', u) + cz('M101 246 L91 322 M120 248 V326 M139 246 L149 322', koyu(u)) + Y('M84 229 C100 234 140 234 156 229 L157 239 C140 244 100 244 83 239Z', koyu(u, .7)) + D(120, 238, 5, '#ffcb3d', 2);
  if (['gomlek', 'kareli', 'kravatli'].includes(k.ust)) g += cz('M120 172 V253') + [192, 210, 228, 244].map(y => D(125, y, 2.4, '#ffffff', 1)).join('') + iki(Y('M110 161 L120 175 L106 184 L99 165Z', koyu(u, 1.15)));
  if (k.ust === 'kravatli') { const kv = u === '#ef476f' ? '#3a5fcd' : '#c1272d'; g += Y('M116 184 H124 L129 224 L120 236 L111 224Z', kv, 'stroke-width="2.5"') + Y('M114 173 H126 L123 185 H117Z', kv, 'stroke-width="2.5"') + cz('M114 206 L125 199 M113 219 L127 210', '#ffffffaa', 2.5); }
  if (k.ust === 'kazak') g += cz('M86 245 C100 250 140 250 154 245', koyu(u), 3) + cz('M88 196 L96 206 L104 196 L112 206 L120 196 L128 206 L136 196 L144 206 L152 196', '#ffffff', 4);
  if (k.ust === 'kapuson') g += Y('M100 160 C98 180 142 180 140 160 C148 164 150 172 144 178 C132 190 108 190 96 178 C90 172 92 164 100 160Z', koyu(u, .9)) + Y('M98 222 H142 L149 244 H91Z', koyu(u, .92)) + cz('M112 184 V200 M128 184 V200', '#ffffff', 3);
  if (elbise) g += Y('M84 234 C100 240 140 240 156 234 L180 306 C150 318 90 318 60 306Z', u) + cz('M102 250 L90 308 M120 252 V313 M138 250 L150 308', koyu(u)) + Y('M84 230 C100 235 140 235 156 230 L157 241 C140 246 100 246 83 241Z', '#ffffff') + [[78, 296], [104, 302], [136, 302], [162, 296]].map(([x, y]) => D(x, y, 3.5, '#ffffff', 0)).join('');
  if (k.alt === 'tulum' && !elbise && !bayan) g += iki(cz('M100 204 L96 166', CIZ, 12) + cz('M100 204 L96 166', k.altRenk, 7)) + Y('M97 200 H143 L146 256 H94Z', k.altRenk) + iki(D(101, 206, 3.5, '#ffd166', 1.5)) + Y('M108 216 H132 V234 H108Z', koyu(k.altRenk, .9));
  return g;
}
function disParca(k) {
  const r = k.disRenk, yarim = 'M83 172 C91 163 102 161 107 162 L105 258 H79Z';
  if (k.dis === 'ceket') return iki(Y(yarim, r) + Y('M107 162 L98 164 L94 182 L105 192Z', koyu(r, 1.2)) + cz('M85 232 H98', koyu(r, .7)));
  if (k.dis === 'hirka') return iki(Y(yarim, r) + cz('M82 250 H103', koyu(r), 4)) + [198, 218, 238].map(y => D(101, y, 3, '#ffffff', 1.5)).join('');
  const orgu = (xs, y1, y2) => cz(xs.flatMap(x => { const l = []; for (let y = y1; y <= y2; y += 9) l.push(`M${x - 3} ${y} L${x} ${y + 4} L${x + 3} ${y}`); return l; }).join(' '), koyu(r, .72), 2);
  const lastik = (x1, x2, y) => { let d = ''; for (let x = x1; x <= x2; x += 5) d += `M${x} ${y} V${y + 9} `; return cz(d.trim(), koyu(r, .72), 2); };
  if (k.dis === 'orguhirka') return iki(Y(yarim, r) + orgu([87, 95], 186, 232) + Y('M79 244 H105 V259 H78Z', koyu(r, .9)) + lastik(83, 101, 247) + cz('M103 166 V242', koyu(r, .72), 3) + cz('M71 206 L79 209 M68 217 L77 220 M66 228 L75 231', koyu(r, .72), 2)) + [192, 212, 232].map(y => D(103, y, 4, '#a8703f', 1.8)).join('');
  if (k.dis === 'orguyelek') return Y('M87 171 C91 165 98 163 103 162 L120 198 L137 162 C142 163 149 165 153 171 L157 254 C140 259 100 259 83 254Z', r) + iki(orgu([92, 101], 194, 234) + cz('M103 164 L120 200', koyu(r, .72), 4)) + orgu([111, 120, 129], 212, 234) + cz('M84 241 C100 246 140 246 156 241', koyu(r, .72), 2.5) + cz('M90 245 V253 M97 246 V254 M104 247 V255 M111 248 V256 M118 248 V256 M125 248 V256 M132 247 V255 M139 247 V255 M146 246 V254', koyu(r, .72), 2);
  if (k.dis === 'sal') return iki(cz('M56 228 L52 239 M66 230 L64 242 M77 229 L77 241 M88 225 L90 237 M99 219 L102 231 M110 212 L114 223', r, 3.5)) + Y('M94 158 C74 166 58 196 52 226 C78 238 102 222 120 205 C138 222 162 238 188 226 C182 196 166 166 146 158 C140 176 100 176 94 158Z', r) + iki(cz('M58 217 C80 226 102 211 118 196', koyu(r, 1.3), 4) + cz('M64 204 C82 212 100 200 114 187', koyu(r, .75), 3)) + D(120, 190, 6, '#ffcb3d', 2);
  if (k.dis === 'blazer') return iki(Y('M83 172 C91 163 102 161 107 162 L120 210 V256 C106 262 90 262 78 258Z', r) + Y('M107 161 L97 164 L91 185 L100 188 L97 194 L120 214Z', koyu(r, .82)) + cz('M85 234 H101', koyu(r, .6), 3)) + D(116, 222, 3.2, '#ffcb3d', 1.5) + D(116, 238, 3.2, '#ffcb3d', 1.5) + Y('M141 200 L145 193 L149 200Z', '#ffffff', 'stroke-width="1.5"') + cz('M139 201 H151', koyu(r, .6), 3);
  if (k.dis === 'yelek') return iki(Y(yarim, r) + cz('M84 206 H104 M83 230 H103', koyu(r)));
  if (k.dis === 'mont') return Y('M83 172 C100 160 140 160 157 172 L163 262 C140 268 100 268 77 262Z', r) + cz('M84 194 C100 200 140 200 156 194 M82 218 C100 224 140 224 158 218 M80 242 C100 248 140 248 160 242', koyu(r), 3) + cz('M120 168 V265') + Y('M96 158 C100 176 140 176 144 158 C150 168 146 180 120 182 C94 180 90 168 96 158Z', '#fff8ec');
  if (k.dis === 'yagmurluk') return Y('M83 172 C100 160 140 160 157 172 L160 246 L172 296 C146 305 94 305 68 296 L80 246Z', r) + cz('M71 288 C96 297 144 297 169 288', koyu(r), 3) + cz('M126 176 V301') + cz('M88 190 L92 214', '#ffffff99', 4)
    + iki(Y('M80 244 H104 V252 H79Z', koyu(r, .9)) + cz('M82 256 L80 272 H102 V256', koyu(r, .75))) + [196, 218, 240, 262].map(y => D(118, y, 3.6, '#ffffff', 2)).join('')
    + Y('M94 156 C84 168 90 186 120 188 C150 186 156 168 146 156 C142 172 98 172 94 156Z', koyu(r, .9)) + cz('M112 186 V202 M130 186 V200', '#ffffff', 3);
  if (k.dis === 'pelerin') return Y('M88 172 C100 160 140 160 152 172 C140 184 100 184 88 172Z', r) + D(120, 177, 5, '#ffd166', 2);
  return '';
}
const bastonParca = k => cz('M188 362 V236 C188 218 166 218 166 234', CIZ, 11) + cz('M188 362 V236 C188 218 166 218 166 234', '#9a6236', 6) + D(180, 250, 10, k.ten);
function eldeParca(k) {
  const t = k.ten, el = D(173, 252, 10, t);
  return {
    cantasi: () => iki(cz('M97 166 C92 186 92 206 94 224', CIZ, 11) + cz('M97 166 C92 186 92 206 94 224', '#e2703a', 6)),
    atki: () => Y('M130 172 L148 172 L152 222 L136 224Z', '#e5534b') + cz('M135 194 L149 192 M137 208 L150 206', '#ffffff', 4) + Y('M96 154 C104 168 136 168 144 154 C152 162 150 178 140 180 C126 186 112 186 100 180 C90 178 88 162 96 154Z', '#e5534b'),
    kitap: () => Y('M152 232 L190 226 L194 264 L156 270Z', '#3a86ff') + cz('M162 242 L183 239 M163 250 L178 248', '#ffffff', 3) + D(172, 259, 8, t),
    balon: () => cz(k.beden === 'tombul' ? 'M174 250 C180 220 184 190 186 152' : 'M174 250 C188 220 196 190 206 152', CIZ, 2) + `<ellipse cx="${k.beden === 'tombul' ? 188 : 208}" cy="124" rx="24" ry="29" fill="#ef476f" stroke="${CIZ}" stroke-width="3"/>` + cz(k.beden === 'tombul' ? 'M177 110 C181 103 186 101 191 101' : 'M197 110 C201 103 206 101 211 101', '#ffc2d1', 4) + el,
    cicek: () => cz('M174 262 L182 206', '#2f8f4e', 5) + [0, 72, 144, 216, 288].map(q => `<circle cx="${(182 + 11 * Math.cos(q * Math.PI / 180)).toFixed(1)}" cy="${(198 + 11 * Math.sin(q * Math.PI / 180)).toFixed(1)}" r="8" fill="#ff8fab" stroke="${CIZ}" stroke-width="2"/>`).join('') + D(182, 198, 6, '#ffd166', 2) + el,
    top: () => D(186, 272, 22, '#ff8c42') + cz('M164 272 H208 M186 250 V294 M170 257 C180 266 180 278 170 287 M202 257 C192 266 192 278 202 287', CIZ, 2) + D(173, 253, 9, t),
    asa: () => cz('M174 270 L190 196', CIZ, 9) + cz('M174 270 L190 196', '#8d5a34', 5) + Y('M195 166 L201 181 L217 182 L205 192 L209 208 L195 199 L181 208 L185 192 L173 182 L189 181Z', '#ffd166') + el,
  }[k.elde]?.() || '';
}
let KASLAR = ''; // kaşlar saçın üstüne, şapkanın altına çizilir
function yuzParca(k) {
  const kiz = k.cins === 'kiz', ortu = k.bas === 'basortu', t = k.ten, tk = koyu(t, .86), r = k.sacRenk, gz = k.goz, gr = k.gozRenk;
  let b = ortu ? '' : iki(D(68, 104, 11, t) + cz('M64 101 C68 99 70 104 67 108', tk));
  const buyuk = k.yas === 'yetiskin' || k.yas === 'yasli';
  if (k.beden === 'tombul' && !ortu) b += Y('M86 138 C88 172 152 172 154 138Z', tk);
  b += Y(k.yas === 'cocuk' ? 'M69 96 C69 46 171 46 171 96 C174 134 152 153 120 153 C88 153 66 134 69 96Z' : !kiz && buyuk ? 'M69 94 C69 46 171 46 171 94 C171 124 165 141 144 153 C131 159 109 159 96 153 C75 141 69 124 69 94Z' : 'M70 94 C70 46 170 46 170 94 C170 128 147 157 120 157 C93 157 70 128 70 94Z', t);
  if (k.beden === 'zayif') b += iki(cz('M80 126 Q88 131 90 139', koyu(t, .78), 2.2));
  if (kiz && buyuk && !ortu) b += iki(D(66, 121, 4.5, k.yas === 'yasli' ? '#ffffff' : '#ffcb3d', 2));
  if (k.yanak !== 'sade') b += iki(`<ellipse cx="87" cy="124" rx="10" ry="6.5" fill="#ff7b7b" opacity="${k.yas === 'cocuk' ? .5 : buyuk ? .18 : .3}"/>`);
  if (k.yanak === 'cil') b += iki([[80, 119], [88, 117], [94, 122], [84, 125]].map(([x, y]) => D(x, y, 1.7, koyu(t, .62), 0)).join(''));
  const kirpik = kiz ? cz('M89 95 L82 90 M92 91 L87 85') : '', bu = gz === 'saskin';
  const go = { cocuk: 1.08, genc: .98, yetiskin: .8, yasli: .72 }[k.yas], yuzB = b; b = '';
  if (gz === 'gulen') b += iki(cz('M89 106 Q99 93 109 106', CIZ, 4) + (kiz ? cz('M89 104 L83 101') : ''));
  else if (gz === 'uykulu') b += iki(cz('M89 103 Q99 111 109 103', CIZ, 4));
  else {
    b += iki(`<ellipse cx="99" cy="104" rx="${bu ? 13 : 11}" ry="${bu ? 15 : 13}" fill="#ffffff" stroke="${CIZ}" stroke-width="2.5"/>` + D(100, 105, bu ? 6 : 8, gr, 0) + D(100, 105, bu ? 3 : 4.5, '#1d1614', 0) + kirpik) + D(97, 101, 2.8, '#ffffff', 0) + D(137, 101, 2.8, '#ffffff', 0);
    if (gz === 'yarim') b += iki(Y('M87 100 C88 87 110 87 111 100Z', t, 'stroke-width="2.5"'));
  }
  b = yuzB + `<g transform="translate(0 ${(104 - 104 * go).toFixed(1)}) scale(1 ${go})">${b}</g>`;
  const kr = k.kasRenk || (k.sac === 'kel' || ortu ? '#5a4033' : koyu(r, .7));
  const kasDolu = d => `<path d="${d}" fill="${kr}" stroke="${kr}" stroke-width="1.5" stroke-linejoin="round"/>`;
  KASLAR = iki({
    kemerli: () => kasDolu('M85 88 C89 77 101 73 111 81 C102 79 93 82 85 88Z'), blok: () => kasDolu('M85 87 C88 76 99 74 109 76 L111 84 C102 81 93 82 85 87Z'),
    ince: () => cz('M87 85 Q98 74 110 82', kr, 2.4), duz: () => cz('M87 82 L110 82', kr, 4.5), kisa: () => cz('M94 77 Q102 71 109 78', kr, 5.5), dalgali: () => cz('M86 84 Q91 77 97 81 T110 79', kr, 4),
  }[k.kas]?.() || cz({ normal: 'M88 84 Q98 77 109 82', kalkik: 'M88 78 Q98 69 109 76', kizgin: 'M87 78 L110 88', uzgun: 'M87 88 Q98 78 109 77', kalin: 'M87 83 Q98 76 110 82' }[k.kas], kr, k.kas === 'kalin' ? 7 : 4.5));
  b += cz('M116 118 Q120 122 124 118', koyu(t, .6), 3);
  const ag = '#8a2f2f', dr = k.dudakRenk || (kiz ? '#c9566b' : '#b5705a'), ic = '#4a1218', cizgi = k.dudakRenk || ag, ds = 'stroke-width="2"', dil = (y, q = 9) => `<ellipse cx="120" cy="${y}" rx="${q}" ry="3" fill="#ff7f93"/>`;
  b += {
    gulumse: cz('M106 131 Q120 143 134 131', cizgi, 3.5),
    kahkaha: Y('M103 129 Q120 134 137 129 C136 149 104 149 103 129Z', ag) + '<path d="M106 131.500 Q120 135 134 131.500 L133 135 Q120 139 107 135Z" fill="#ffffff"/><ellipse cx="120" cy="141.500" rx="7" ry="2.800" fill="#ff8a8a"/>' + (k.dudakRenk ? cz('M103 129 Q120 134 137 129 C136 149 104 149 103 129Z', dr, 3.5) : ''),
    dis: Y('M104 129 Q120 133 136 129 Q134 143 120 143 Q106 143 104 129Z', '#ffffff') + cz('M107 135 Q120 138 133 135', '#cfcfcf', 1.5) + (k.dudakRenk ? cz('M104 129 Q120 133 136 129 Q134 143 120 143 Q106 143 104 129Z', dr, 3.5) : ''),
    uzgun: cz('M107 139 Q120 128 133 139', cizgi, 3.5),
    saskin: `<ellipse cx="120" cy="136" rx="7" ry="9" fill="${ag}" stroke="${k.dudakRenk || CIZ}" stroke-width="${k.dudakRenk ? 3.5 : 2.5}"/>`,
    dil: Y('M121 136 H133 V142 C133 151 121 151 121 142Z', '#ff8a8a', ds) + cz('M106 131 Q120 141 134 131', cizgi, 3.5),
    duz: cz('M108 134 H132', cizgi, 3.5),
    genis: Y('M98 126 Q120 135 142 126 C138 151 102 151 98 126Z', ic, ds) + '<path d="M101 128.500 Q120 136 139 128.500 L136.500 134 Q120 140 103.500 134Z" fill="#ffffff"/>' + dil(143) + cz('M98 126 C102 151 138 151 142 126', dr, 3),
    dudak: Y('M104 133 C110 128 115 126 120 129 C125 126 130 128 136 133 C130 143 110 143 104 133Z', dr, ds) + cz('M106 133 Q113 135 120 133 Q127 135 134 133', koyu(dr, .55), 2) + cz('M115 138.500 H121', '#ffffff99', 2),
    acikdudak: Y('M101 130 C108 125 115 123 120 126 C125 123 132 125 139 130 C134 150 106 150 101 130Z', dr, ds) + `<path d="M105 131 Q120 129 135 131 C130 143 110 143 105 131Z" fill="${ic}"/><path d="M106 131 Q120 129.500 134 131 L131 134.500 Q120 136 109 134.500Z" fill="#ffffff"/>` + dil(138, 6),
    dolgun: Y('M99 129 C107 122 114 121 120 125 C126 121 133 122 141 129 C138 154 102 154 99 129Z', dr, ds) + '<path d="M103 130 Q120 134 137 130 C133 142 107 142 103 130Z" fill="#ffffff"/>' + cz('M103 130 Q120 134 137 130 C133 142 107 142 103 130Z', ic, 1.5) + cz('M113 147 H122', '#ffffff99', 2.2),
    buruk: Y('M103 141 C108 131 114 128 120 130 C126 128 132 131 137 141 C130 138 126 142 120 142 C114 142 110 138 103 141Z', dr, ds) + cz('M107 138 Q120 132 133 138', koyu(dr, .55), 2),
    korkmus: Y('M107 127 C112 122 128 122 133 127 C137 134 137 143 133 149 C128 153 112 153 107 149 C103 143 103 134 107 127Z', ic, ds) + '<path d="M109 127 Q120 124 131 127 L130 131 Q120 133 110 131Z M110 146 Q120 143 130 146 L130 148.500 Q120 151 110 148.500Z" fill="#ffffff"/>' + dil(142.5, 7) + cz('M107 127 C112 122 128 122 133 127 M107 149 C112 153 128 153 133 149', dr, 3),
    gergin: Y('M104 133 Q110 127 116 130 Q120 132 124 130 Q130 127 136 133 Q138 142 130 142 Q120 139 110 142 Q102 142 104 133Z', dr, ds) + '<path d="M108 134.500 Q114 131.500 120 134 Q126 131.500 132 134.500 Q130 138 120 136.500 Q110 138 108 134.500Z" fill="#ffffff" stroke="#4a1218" stroke-width="1.300"/>',
  }[k.agiz];
  if (k.yas === 'yasli') { const kv = koyu(t, .72); b += iki(cz('M80 108 L73 105 M80 112 L73 113 M80 116 L74 121 M90 117 Q99 122 108 117 M101 124 Q94 131 97 140', kv, 2.4)) + cz('M100 74 Q120 69 140 74 M106 67 Q120 63 134 67', kv, 2.4); }
  if (k.yas === 'yetiskin') b += iki(cz('M102 126 Q98 130 99 134', koyu(t, .78), 2));
  if (!kiz && buyuk) {
    const agizBos = 'M104 131 Q120 126 136 131 Q132 146 120 146 Q108 146 104 131Z', ust = 'C160 126 146 122 134 122 C126 119 114 119 106 122 C94 122 80 126 70 108Z ';
    const sr = k.sakalRenk || r;
    if (k.sakal === 'kirli') b += `<path d="M70 108 C74 142 90 156 120 156 C150 156 166 142 170 108 ${ust}${agizBos}" fill="${sr}" fill-opacity=".3" fill-rule="evenodd"/>` + iki([[78, 128], [84, 136], [90, 130], [92, 142], [99, 136], [100, 147], [108, 150], [116, 151], [98, 126], [106, 126], [86, 145]].map(([x, y]) => D(x, y, 1.1, koyu(sr, .8), 0)).join(''));
    if (k.sakal === 'sakal') b += Y('M70 108 C74 146 94 166 120 166 C146 166 166 146 170 108 ' + ust + agizBos, sr, 'fill-rule="evenodd"');
    if (k.sakal === 'uzunsakal') b += Y('M70 108 C72 150 96 204 120 206 C144 204 168 150 170 108 ' + ust + agizBos, sr, 'fill-rule="evenodd"');
    if (k.sakal === 'biyik') b += Y('M120 124 C112 119 98 121 93 130 C104 133 114 131 120 128 C126 131 136 133 147 130 C142 121 128 119 120 124Z', sr);
    if (k.sakal === 'gur') b += Y('M69 100 C68 156 96 180 120 184 C144 180 172 156 171 100 C162 124 148 122 134 121 C126 117 114 117 106 121 C92 122 78 124 69 100Z ' + agizBos, sr, 'fill-rule="evenodd"') + iki(cz('M86 142 Q90 156 100 164 M108 158 Q112 168 119 172', koyu(sr), 2.5)) + Y('M120 124 C112 118 97 121 92 131 C104 134 114 131 120 128 C126 131 136 134 148 131 C143 121 128 118 120 124Z', koyu(sr, .9));
    if (k.sakal === 'keci') b += Y('M97 130 C100 119 114 119 120 122 C126 119 140 119 143 130 C146 152 134 167 120 167 C106 167 94 152 97 130Z ' + agizBos, sr, 'fill-rule="evenodd"');
  }
  const cam = 'fill="#ffffff" fill-opacity=".18"';
  if (k.gozluk === 'yuvarlak') b += iki(`<circle cx="99" cy="104" r="17" ${cam} stroke="#26413c" stroke-width="4"/>` + cz('M82 101 L70 98', '#26413c', 4)) + cz('M116 102 Q120 98 124 102', '#26413c', 4);
  if (k.gozluk === 'kare') b += iki(`<rect x="82" y="90" width="34" height="28" rx="7" ${cam} stroke="#c1272d" stroke-width="4"/>` + cz('M82 99 L70 97', '#c1272d', 4)) + cz('M116 101 H124', '#c1272d', 4);
  if (k.gozluk === 'gunes') b += iki(Y('M81 92 H117 C118 112 112 119 100 119 C86 119 80 110 81 92Z', '#2b2d42') + cz('M88 98 L95 112', '#7d83a8', 4) + cz('M82 96 L70 94', '#2b2d42', 5)) + cz('M116 95 H124', '#2b2d42', 5);
  return b;
}
function basParca(k) {
  const r = k.sacRenk, br = k.basRenk;
  if (k.bas === 'basortu') return KASLAR + Y('M58 104 C48 22 192 22 182 104 C184 140 172 156 164 174 C146 198 94 198 76 174 C68 156 56 140 58 104Z M120 58 C90 58 74 80 75 106 C76 134 96 152 120 152 C144 152 164 134 165 106 C166 80 150 58 120 58Z', br, 'fill-rule="evenodd"') + cz('M72 72 C84 50 104 43 122 43 M90 170 C108 182 136 180 152 167', koyu(br), 3);
  const [, , on, on2] = sacAl(k);
  let h = '';
  if (on) h += Y(on, r) + (['dik', 'daginik', 'kisacik', 'kirpi', 'inceorgu', 'kabarik'].includes(k.sac) ? '' : cz('M86 47 C96 39 106 37 116 37', koyu(r, 1.35), 4));
  h = kirp(k, h + (on2 || '')) + KASLAR;
  return h + ({
    kep: Y('M61 80 C50 2 190 2 179 80 C150 68 90 68 61 80Z', br) + cz('M120 25 V70 M90 33 C82 46 79 60 79 74 M150 33 C158 46 161 60 161 74', koyu(br)) + D(120, 23, 4.5, koyu(br), 2) + Y('M60 79 C86 62 154 62 180 79 C190 93 172 93 120 83 C68 93 50 93 60 79Z', koyu(br, .88)),
    bere: D(120, 13, 12, '#ffffff') + Y('M62 72 C52 2 188 2 178 72Z', br) + Y('M63 62 H177 C188 64 188 82 177 84 H63 C52 82 52 64 63 62Z', koyu(br, .88)) + cz('M72 65 V81 M88 65 V81 M104 65 V81 M120 65 V81 M136 65 V81 M152 65 V81 M168 65 V81', koyu(br, .7), 2.5),
    hasir: `<ellipse cx="120" cy="73" rx="84" ry="15" fill="#f2cf7e" stroke="${CIZ}" stroke-width="3"/>` + Y('M68 70 C62 4 178 4 172 70 C146 81 94 81 68 70Z', '#f7dc9a') + Y('M68 55 C94 66 146 66 172 55 L172 70 C146 81 94 81 68 70Z', br),
    tac: Y('M80 58 L74 20 L97 40 L120 10 L143 40 L166 20 L160 58 C140 66 100 66 80 58Z', '#ffcb3d') + D(120, 48, 5.5, '#ef476f', 2) + D(96, 49, 4, '#3a86ff', 2) + D(144, 49, 4, '#2fb36d', 2),
    kurdele: Y('M150 46 C134 28 126 34 130 52 C132 62 142 58 150 50 C160 62 172 62 172 50 C172 32 162 32 150 46Z', br) + D(150, 48, 6, koyu(br, .85)),
    bant: cz('M70 76 C80 46 160 46 170 76', CIZ, 14) + cz('M70 76 C80 46 160 46 170 76', br, 8.5),
  }[k.bas] || '');
}
/* zayıf / tombul: çizimin eni yüksekliğe göre daralır ya da genişler (göbek ve yanaklar en çok) */
const can = (y, m, g) => Math.exp(-(((y - m) / g) ** 2));
const EN = {
  zayif: { kal: .7, govde: y => .8 - .06 * can(y, 235, 40), bas: y => .95 - .1 * can(y, 134, 32) },
  tombul: { kal: 1.25, govde: y => 1.14 + .32 * can(y, 236, 34), bas: y => 1.05 + .19 * can(y, 134, 34) },
};
function bicim(g, f) {
  const X = (x, y) => (120 + (x - 120) * f(y)).toFixed(1);
  const yol = d => {
    let o = '', x = 0, y = 0, bx = 0, by = 0;
    const cizgi = (a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b - y) / 10)); for (let i = 1; i <= n; i++) { const yy = y + (b - y) * i / n; o += `L${X(x + (a - x) * i / n, yy)} ${yy.toFixed(1)} `; } x = a; y = b; };
    for (const [, h, r] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
      const n = (r.match(/-?[\d.]+/g) || []).map(Number);
      if (h === 'Z') { if (Math.abs(y - by) > 10) cizgi(bx, by); o += 'Z '; x = bx; y = by; }
      else if (h === 'H') n.forEach(a => cizgi(a, y));
      else if (h === 'V') n.forEach(b => cizgi(x, b));
      else if (h === 'L') for (let i = 0; i < n.length; i += 2) cizgi(n[i], n[i + 1]);
      else { o += h; for (let i = 0; i < n.length; i += 2) { o += `${X(n[i], n[i + 1])} ${n[i + 1]} `; x = n[i]; y = n[i + 1]; } if (h === 'M') { bx = x; by = y; } }
    }
    return o.trim();
  };
  return g.replace(/ d="([^"]+)"/g, (_, d) => ` d="${yol(d)}"`)
    .replace(/cx="([-\d.]+)" cy="([-\d.]+)"(?: rx="([\d.]+)")?/g, (_, x, y, r) => `cx="${X(+x, +y)}" cy="${y}"` + (r ? ` rx="${(r * f(+y)).toFixed(1)}"` : ''))
    .replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/g, (_, x, y, w) => `<rect x="${X(+x, +y)}" y="${y}" width="${(w * f(+y)).toFixed(1)}"`);
}

/* yaşa göre: boy, baş büyüklüğü, genişlik, başın öne eğilmesi (x, y, derece) */
const BOYUT = { cocuk: [.8, 1, 1, 0, 0, 0], genc: [1.04, .86, .9, 0, 0, 0], yetiskin: [1.18, .8, 1.08, 0, 0, 0], yasli: [.98, .84, 1.06, 9, 9, 6] };
function svg(k, kutu) {
  const [arka1, arka2] = sacAl(k); let ark = '';
  if (k.bas !== 'basortu') ark = kirp(k, arka1 + (arka2 ? Y(arka2, koyu(k.sacRenk, .9)) : ''));
  let g = '';
  if (k.dis === 'pelerin') g += Y('M92 166 C70 210 58 270 50 322 C90 334 150 334 190 322 C182 270 170 210 148 166Z', koyu(k.disRenk, .9)) + iki(cz('M80 240 C75 270 72 296 71 322', koyu(k.disRenk, .75)));
  if (k.elde === 'cantasi') g += Y('M72 176 H168 C178 180 178 250 170 256 H70 C62 250 62 180 72 176Z', '#c95f2e');
  const E = EN[k.beden]; KAL = E ? E.kal : 1;
  g += altParca(k) + ayakkabi(k) + etekParca(k) + ustParca(k) + disParca(k);
  KAL = 1;
  if (k.beden === 'tombul') g += cz('M94 232 Q120 249 146 232', '#00000030', 3);
  const elde = eldeParca(k), giyilen = ['cantasi', 'atki'].includes(k.elde);
  if (giyilen) g += elde;
  if (E) g = bicim(g, E.govde);
  const tut = x => E ? `<g transform="translate(${(53 * (E.govde(252) - 1)).toFixed(1)} 0)">${x}</g>` : x;
  if (!giyilen) g += tut(elde);
  if (k.baston === 'var' && k.yas === 'yasli') g += giyilen || !elde ? tut(bastonParca(k)) : ayna(tut(bastonParca(k))); // el doluysa öbür elde
  let on = yuzParca(k) + basParca(k);
  if (E) { on = bicim(on, E.bas); ark = bicim(ark, E.bas); }
  const ham = kutu && kutu !== TUM, [by1, ba, en1, dx, dy, don] = ham ? [1, 1, 1, 0, 0, 0] : BOYUT[k.yas];
  const en = en1, omuz = 368 - 210 * by1 + dy;
  const gt = `translate(${(120 - 120 * en).toFixed(1)} ${(368 - 368 * by1).toFixed(1)}) scale(${en.toFixed(3)} ${by1})`, bt = `translate(${(120 - 120 * ba + dx).toFixed(1)} ${(omuz - 158 * ba).toFixed(1)}) scale(${ba}) rotate(${don} 120 158)`;
  return `<svg viewBox="${kutu || '0 -8 240 380'}" xmlns="http://www.w3.org/2000/svg"><g transform="${bt}">${ark}</g><g transform="${gt}">${g}</g><g transform="${bt}">${on}</g></svg>`;
}

/* ---- seçenekler ---- */
const RENK = ['#ef476f', '#ff8c42', '#ffd166', '#2fb36d', '#3aa6ff', '#3a5fcd', '#8e5bd6', '#ff8fc7', '#ffffff', '#8a94a6', '#3a3f55', '#8d5a34'];
const SACR = ['#111111', '#2b1d1a', '#5a3825', '#8d5a34', '#c98a4b', '#e3b887', '#f0c867', '#d9622b', '#a8322d', '#d9d9de', '#ff8fc7', '#3aa6ff'];
const TEN = ['#ffe0cc', '#f9cfb0', '#f0b98f', '#dda06f', '#c08052', '#9a6240', '#74462d', '#503021'];
const BAS = '34 -6 172 172', BOY = '34 150 172 172', AYAK = '54 268 132 100', TUM = '0 -8 240 380';
const kat = (ad, ikon, a, kutu, sec, renk) => ({ ad, ikon, a, kutu, sec, renk });
const katlar = k => { const kz = k.cins === 'kiz', cc = !['yetiskin', 'yasli'].includes(k.yas), yok = ['yok', 'Yok'], by = !cc; return [
  kat('Ten', '🖐️', null, null, null, ['ten', TEN]),
  kat('Yaş', '🎂', 'yas', TUM, [['cocuk', 'Çocuk'], ['genc', 'Genç'], ['yetiskin', 'Yetişkin'], ['yasli', 'Yaşlı']]),
  kat('Vücut', '🧍', 'beden', TUM, [['zayif', 'Zayıf'], ['orta', 'Normal'], ['tombul', 'Tombul']]),
  kat('Saç', '💇', 'sac', kz ? '14 -6 212 224' : BAS, kz ? [['duz', 'Uzun düz'], ['dalgali', 'Dalgalı'], ['atkuyrugu', 'At kuyruğu'], ['orgu', 'Örgülü'], ['ikikuyruk', 'İki kuyruk'], ['topuzlar', 'İki topuz'], ['topuz', 'Topuz'], ['kut', 'Küt'], ['kivircikuzun', 'Kıvırcık'], ['omuz', 'Omuz boyu'], ['bob', 'Yana ayrık küt'], ['inceorgu', 'İnce örgüler'], ['afro', 'Afro'], ['uzunkivircik', 'Uzun kıvırcık'], ['kivircikkut', 'Kıvırcık küt'], ['kivircik', 'Kısa kıvırcık'], ['kel', 'Saçsız']] : [['kisa', 'Kısa'], ['yandan', 'Yana taralı'], ['dik', 'Dik'], ['daginik', 'Dağınık'], ['kivircik', 'Kıvırcık'], ['uzunerkek', 'Uzun'], ['kisacik', 'Çok kısa'], ['kabarik', 'Kabarık'], ['kirpi', 'Kirpi'], ['kase', 'Düz kâküllü'], ['afro', 'Afro'], ['inceorgu', 'İnce örgüler'], ['kel', 'Saçsız']], ['sacRenk', SACR]),
  kat('Göz', '👁️', 'goz', BAS, [['acik', 'Açık'], ['gulen', 'Gülen'], ['saskin', 'Şaşkın'], ['yarim', 'Sakin'], ['uykulu', 'Uykulu']], ['gozRenk', ['#6b4226', '#2b1d1a', '#3a86d8', '#3f9b5f', '#a3813c', '#7d8794']]),
  kat('Kaş', '🤨', 'kas', '66 58 108 84', [['normal', 'Normal'], ['kalkik', 'Kalkık'], ['kalin', 'Kalın'], ['uzgun', 'Üzgün'], ['kizgin', 'Kızgın'], ['kemerli', 'Kemerli'], ['ince', 'İnce'], ['duz', 'Düz'], ['kisa', 'Kısa'], ['dalgali', 'Dalgalı'], ['blok', 'Dolgun']], ['kasRenk', SACR.slice(0, 10)]),
  kat('Ağız', '👄', 'agiz', '78 104 84 62', [['gulumse', 'Gülümseyen'], ['kahkaha', 'Kahkaha'], ['dis', 'Dişli'], ['dil', 'Dil çıkaran'], ['duz', 'Ciddi'], ['uzgun', 'Üzgün'], ['saskin', 'Şaşkın'], ['genis', 'Kocaman gülüş'], ['dudak', 'Dudaklı'], ['acikdudak', 'Konuşan'], ['dolgun', 'Dolgun dudaklı'], ['buruk', 'Buruk'], ['korkmus', 'Korkmuş'], ['gergin', 'Gergin']], ['dudakRenk', ['#b5705a', '#7d2435', '#f0629a', '#d9102f', '#a81e7f']]),
  kat('Yüz', '😊', 'yanak', BAS, [['pembe', 'Pembe yanak'], ['cil', 'Çilli'], ['sade', 'Sade']]),
  ...(!kz && !cc ? [kat('Sakal', '🧔', 'sakal', '14 -6 212 224', [yok, ['kirli', 'Kirli sakal'], ['biyik', 'Bıyık'], ['sakal', 'Sakal'], ['uzunsakal', 'Uzun sakal'], ['gur', 'Gür sakal'], ['keci', 'Keçi sakalı']], ['sakalRenk', SACR.slice(0, 10)])] : []),
  kat('Gözlük', '👓', 'gozluk', BAS, [yok, ['yuvarlak', 'Yuvarlak'], ['kare', 'Kare'], ['gunes', 'Güneş gözlüğü']]),
  kat('Üst', '👕', 'ust', BOY, [['tisort', 'Tişört'], ['cizgili', 'Çizgili'], ['yildizli', 'Yıldızlı'], ...(kz ? [['kalpli', 'Kalpli'], ['elbise', 'Elbise']] : []), ...(kz && by ? [['bayanelbise', 'Bayan elbisesi']] : []), ['forma', 'Forma'], ['gomlek', 'Gömlek'], ['kareli', 'Kareli gömlek'], ...(!kz && by ? [['kravatli', 'Kravatlı gömlek'], ['polo', 'Polo tişört']] : []), ['vyaka', 'V yaka kazak'], ['kazak', 'Kazak'], ['kapuson', 'Kapüşonlu']], ['ustRenk', RENK]),
  kat('Alt', '👖', 'alt', '34 194 172 172', [['pantolon', 'Pantolon'], ['sort', 'Şort'], ['tulum', 'Tulum'], ...(kz ? [['etek', 'Etek'], ['tayt', 'Tayt']] : []), ...(kz ? [['midi', 'Diz altı etek'], ['maksi', 'Maksi etek']] : []), ...(by ? [['kumas', 'Kumaş pantolon']] : [])], ['altRenk', RENK]),
  kat('Dış giyim', '🧥', 'dis', BOY, [yok, ['ceket', 'Ceket'], ['hirka', 'Hırka'], ['orguhirka', 'Örgü hırka'], ['yelek', 'Yelek'], ['orguyelek', 'Örgü yelek'], ...(by ? [['blazer', 'Blazer ceket']] : []), ...(kz ? [['sal', 'Şal']] : []), ['mont', 'Mont'], ['yagmurluk', 'Yağmurluk'], ['pelerin', 'Pelerin']], ['disRenk', RENK]),
  kat('Çorap', '🧦', 'corap', AYAK, [yok, ['kisa', 'Kısa'], ['uzun', 'Uzun'], ['renkli', 'Renkli']]),
  kat('Ayakkabı', '👟', 'ayak', AYAK, [['spor', 'Spor'], ['bot', 'Bot'], ...(kz ? [['babet', 'Babet']] : []), ...(by ? [['klasik', 'Klasik']] : []), ['sandalet', 'Sandalet']], ['ayakRenk', RENK]),
  kat('Şapka', '🧢', 'bas', BAS, [yok, ['kep', 'Kep'], ['bere', 'Bere'], ['hasir', 'Hasır şapka'], ['tac', 'Taç'], ...(kz ? [['kurdele', 'Kurdele'], ['bant', 'Saç bandı'], ['basortu', 'Başörtüsü']] : [])], ['basRenk', RENK]),
  kat('Eşya', '🎒', 'elde', TUM, [yok, ['cantasi', 'Sırt çantası'], ['atki', 'Atkı'], ['kitap', 'Kitap'], ['balon', 'Balon'], ['cicek', 'Çiçek'], ['top', 'Top'], ['asa', 'Sihirli değnek']]),
  ...(k.yas === 'yasli' ? [kat('Baston', '🦯', 'baston', TUM, [['var', 'Var'], yok])] : []),
]; };
/* her yaşın kendi görünüşü: yaş değişince yalnızca öğrencinin elle değiştirmediği parçalar değişir */
const YAS = {
  kiz: {
    cocuk: { sac: 'ikikuyruk', sacRenk: '#8d5a34', ust: 'cizgili', ustRenk: '#ff8fc7', alt: 'etek', altRenk: '#3a5fcd', dis: 'yok', disRenk: '#ffd166', corap: 'uzun', ayak: 'spor', ayakRenk: '#ef476f', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'kahkaha', baston: 'yok' },
    genc: { sac: 'atkuyrugu', sacRenk: '#8d5a34', ust: 'kapuson', ustRenk: '#8e5bd6', alt: 'tayt', altRenk: '#3a3f55', dis: 'yok', disRenk: '#ffd166', corap: 'kisa', ayak: 'spor', ayakRenk: '#3aa6ff', gozluk: 'yok', elde: 'cantasi', sakal: 'yok', agiz: 'dis', baston: 'yok' },
    yetiskin: { sac: 'dalgali', sacRenk: '#5a3825', ust: 'gomlek', ustRenk: '#ffffff', alt: 'etek', altRenk: '#3a3f55', dis: 'ceket', disRenk: '#3a5fcd', corap: 'yok', ayak: 'babet', ayakRenk: '#3a3f55', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'gulumse', baston: 'yok' },
    yasli: { sac: 'topuz', sacRenk: '#d9d9de', ust: 'elbise', ustRenk: '#a05c8c', alt: 'etek', altRenk: '#8d5a34', dis: 'hirka', disRenk: '#2f8f7a', corap: 'kisa', ayak: 'babet', ayakRenk: '#8d5a34', gozluk: 'yuvarlak', elde: 'yok', baston: 'var', sakal: 'yok', agiz: 'gulumse' },
  },
  erkek: {
    cocuk: { sac: 'kisa', sacRenk: '#5a3825', ust: 'yildizli', ustRenk: '#2fb36d', alt: 'sort', altRenk: '#3a5fcd', dis: 'yok', disRenk: '#ffd166', corap: 'uzun', ayak: 'spor', ayakRenk: '#ff8c42', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'kahkaha', baston: 'yok' },
    genc: { sac: 'daginik', sacRenk: '#5a3825', ust: 'kapuson', ustRenk: '#ff8c42', alt: 'pantolon', altRenk: '#3a3f55', dis: 'yok', disRenk: '#ffd166', corap: 'kisa', ayak: 'spor', ayakRenk: '#3aa6ff', gozluk: 'yok', elde: 'cantasi', sakal: 'yok', agiz: 'dis', baston: 'yok' },
    yetiskin: { sac: 'yandan', sacRenk: '#2b1d1a', ust: 'gomlek', ustRenk: '#ffffff', alt: 'pantolon', altRenk: '#3a3f55', dis: 'ceket', disRenk: '#3a5fcd', corap: 'yok', ayak: 'bot', ayakRenk: '#8d5a34', gozluk: 'yok', elde: 'yok', sakal: 'biyik', agiz: 'gulumse', baston: 'yok' },
    yasli: { sac: 'kisacik', sacRenk: '#d9d9de', ust: 'gomlek', ustRenk: '#f3e3c3', alt: 'pantolon', altRenk: '#7a6248', dis: 'hirka', disRenk: '#8d5a34', corap: 'yok', ayak: 'bot', ayakRenk: '#5a3825', gozluk: 'yuvarlak', elde: 'yok', baston: 'var', sakal: 'yok', agiz: 'gulumse' },
  },
};
const yasAl = (k, yas) => {
  const n = { ...k, yas }, e = YAS[k.cins][k.yas], y = YAS[k.cins][yas];
  Object.keys(y).forEach(a => { if (k[a] === e[a]) n[a] = y[a]; });
  katlar(n).forEach(q => { if (q.a && !q.sec.some(o => o[0] === n[q.a])) n[q.a] = y[q.a] || 'yok'; });
  return n;
};
const yeni = cins => ({ cins, yas: 'cocuk', beden: 'orta', ten: TEN[1], goz: 'acik', gozRenk: '#6b4226', kas: 'normal', yanak: 'pembe', bas: 'yok', basRenk: '#ef476f', ...YAS[cins].cocuk });
/* bir seçeneğin küçük resmi: o seçenek görünsün diye üstünü örten şeyler kaldırılır */
function kucukResim(k, q, v) {
  if (q.a === 'yas') return svg(yasAl(k, v), q.kutu);
  const n = { ...k, [q.a]: v };
  if (q.a === 'sac') n.bas = 'yok';
  if (['goz', 'kas', 'agiz'].includes(q.a)) n.gozluk = 'yok';
  if (q.a === 'goz' || q.a === 'kas') n.bas = 'yok';
  if (q.a === 'agiz') n.sakal = 'yok';
  if (q.a === 'goz') n.sac = k.cins === 'kiz' ? 'topuz' : 'kisa';
  if (q.a === 'kas') n.sac = 'kisacik';
  if (q.a === 'ust' || q.a === 'alt') { n.dis = 'yok'; n.elde = 'yok'; }
  if (q.a === 'alt') n.ust = ELBISE.includes(k.ust) ? 'tisort' : k.ust;
  if (q.a === 'dis') n.elde = 'yok';
  if (q.a === 'corap' || q.a === 'ayak') { n.alt = 'sort'; if (ELBISE.includes(n.ust)) n.ust = 'tisort'; n.elde = 'yok'; }
  if (q.a === 'corap') n.ayak = 'spor';
  return svg(n, q.kutu);
}
const sec = l => l[Math.floor(Math.random() * l.length)];
function rastgele(k) {
  const n = yasAl(yeni(k.cins), k.yas);
  katlar(n).forEach(q => {
    if (q.a && q.a !== 'yas') n[q.a] = ['dis', 'bas', 'elde', 'gozluk'].includes(q.a) && Math.random() < .55 ? 'yok' : sec(q.sec)[0];
    if (q.renk) n[q.renk[0]] = sec(q.renk[1]);
  });
  delete n.kasRenk; delete n.sakalRenk; if (n.cins === 'erkek' || Math.random() < .5) delete n.dudakRenk;
  if (n.cins === 'kiz' && n.sac === 'kel') n.sac = 'omuz';
  if (n.goz === 'uykulu') n.goz = 'acik';
  if (n.yas === 'yasli') n.sacRenk = '#d9d9de';
  return n;
}
window.HY_KARAKTER = { svg, katlar, yeni, rastgele, kucukResim, yasAl };
})();
