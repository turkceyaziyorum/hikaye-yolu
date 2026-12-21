/* Kahraman tasarlama: önce kız / erkek, sonra ten, saç, göz, kıyafet… */
(() => {
const CIZ = '#3b2a26';
const koyu = (h, o = .82) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * o))).toString(16).padStart(2, '0')).join('');
const Y = (d, f, ek = '') => `<path d="${d}" fill="${f}" stroke="${CIZ}" ${ek.includes('stroke-width') ? '' : 'stroke-width="3"'} stroke-linejoin="round" ${ek}/>`;
const cz = (d, r = CIZ, w = 2.5) => `<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const D = (x, y, r, f, s = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${CIZ}" stroke-width="${s}"` : ''}/>`;
const uzuv = (d, w, f, uc = 'round') => `<path d="${d}" fill="none" stroke="${CIZ}" stroke-width="${w + 6}" stroke-linecap="${uc}"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="${uc}"/>`;
const ayna = g => `<g transform="translate(240 0) scale(-1 1)">${g}</g>`;
const iki = g => g + ayna(g);
const bukle = (l, f) => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="${CIZ}"/>`).join('') + l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="${f}"/>`).join('');

/* ---- saç: [en arka, arka biçim, ön biçim, ön ek] ---- */
const ON = {
  yan: 'M66 104 C56 40 94 27 122 28 C152 27 184 40 174 104 C171 86 162 74 146 62 C128 76 96 78 82 80 C73 86 68 94 66 104Z',
  kakul: 'M66 108 C56 36 98 27 120 27 C142 27 184 36 174 108 C172 98 170 92 168 84 C150 90 90 90 72 84 C70 92 68 98 66 108Z',
  orta: 'M66 112 C54 36 98 27 120 29 C142 27 186 36 174 112 C172 86 142 74 120 46 C98 74 68 86 66 112Z',
};
const SAC = {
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
  if (['atkuyrugu', 'ikikuyruk'].includes(k.sac)) { l[0] = `<g transform="translate(0 32)">${l[0]}</g>`; l[3] = ''; }
  if (['topuz', 'topuzlar'].includes(k.sac)) l[0] = ''; if (!['kel', 'kivircik', 'kivircikuzun'].includes(k.sac)) l[3] = (l[3] || '') + iki(Y('M67 60 V104 C75 101 80 92 83 78 V60Z', r));
  return l;
};
const kirp = (k, g) => g && SAPKA.includes(k.bas) ? `<clipPath id="hysp"><path d="M-40 66 H280 V400 H-40Z"/></clipPath><g clip-path="url(#hysp)">${g}</g>` : g;

/* ---- parçalar ---- */
function altParca(k) {
  const a = k.altRenk; let g = iki(uzuv('M104 252 L102 340', 20, k.ten));
  const c = { kisa: ['M102 322 L102 342', '#ffffff', []], uzun: ['M103 294 L102 342', '#ffffff', [[300, '#e5534b'], [307, '#3a86ff']]], renkli: ['M103 294 L102 342', '#ffd166', [[302, '#ef476f'], [314, '#ef476f'], [326, '#ef476f']]] }[k.corap];
  if (c) g += iki(uzuv(c[0], 20, c[1], 'butt') + c[2].map(([y, r]) => cz(`M94 ${y} H111`, r, 5)).join(''));
  if (k.ust === 'elbise') return g;
  if (k.alt === 'pantolon' || k.alt === 'tulum') g += iki(uzuv('M104 250 L102 334', 25, a, 'butt') + cz('M88 334 H116') + cz('M91 327 H114', koyu(a)));
  if (k.alt === 'sort') g += iki(uzuv('M104 250 L103 290', 27, a, 'butt') + cz('M88 290 H118'));
  if (k.alt === 'tayt') g += iki(uzuv('M104 250 L102 330', 21, a, 'butt') + cz('M90 330 H114'));
  if (k.alt === 'etek') return g + Y('M84 242 H156 L176 296 C150 306 90 306 64 296Z', a) + cz('M100 254 L92 298 M120 254 V302 M140 254 L148 298', koyu(a));
  return g + `<path d="M88 240 H152 V262 H88Z" fill="${a}"/>` + cz('M120 256 V274', koyu(a));
}
function ayakkabi(k) {
  const r = k.ayakRenk;
  return iki({
    spor: Y('M114 336 V358 H76 C72 346 86 344 91 335Z', r) + Y('M75 356 H115 V363 H77 C74 362 74 358 75 356Z', '#ffffff') + cz('M92 343 L100 347 M97 339 L105 343', '#ffffff', 3),
    bot: Y('M90 316 H115 V362 H76 C72 348 86 346 90 338Z', r) + cz('M91 324 H114', koyu(r), 4) + cz('M78 358 H114', koyu(r, .6), 4),
    babet: Y('M114 346 V361 H78 C74 351 86 350 92 345 C98 352 106 352 114 346Z', r) + D(88, 352, 3, '#ffffff', 0),
    sandalet: Y('M114 356 V362 H77 V357Z', r) + cz('M82 356 C86 346 96 346 100 356', r, 5) + cz('M92 340 H112', r, 5),
  }[k.ayak]);
}
function ustParca(k) {
  const t = k.ten, tk = koyu(t, .86), u = k.ustRenk, elbise = k.ust === 'elbise';
  const kol = 'M90 178 C76 198 70 222 68 246', kisaKol = 'M90 178 C83 189 78 200 75 210';
  const disKol = ['ceket', 'mont', 'hirka'].includes(k.dis), uzunKol = ['kazak', 'kapuson', 'gomlek'].includes(k.ust);
  let g = iki(uzuv(kol, 16, t) + D(67, 252, 10, t) + cz('M61 253 C62 257 65 258 67 257', tk, 2));
  g += iki(disKol ? uzuv(kol, k.dis === 'mont' ? 25 : 21, k.disRenk, 'butt') + cz('M55 243 L81 247') : uzunKol ? uzuv(kol, 19, u, 'butt') + cz('M57 244 L79 247') : uzuv(kisaKol, 21, u, 'butt') + cz('M64 206 L87 214'));
  g += `<path d="M108 142 V170 H132 V142Z" fill="${tk}"/>` + cz('M108 148 V166 M132 148 V166');
  const govde = 'M84 173 C92 163 104 162 110 162 C114 171 126 171 130 162 C136 162 148 163 156 173 L157 252 C140 257 100 257 83 252Z';
  g += Y(govde, u);
  if (k.ust === 'cizgili') g += [184, 201, 218, 235].map(y => `<path d="M85.5 ${y} Q120 ${y + 6} 154.5 ${y}" stroke="#ffffff" stroke-width="7" fill="none"/>`).join('');
  if (k.ust === 'yildizli') g += Y('M120 188 L126 202 L141 203 L129 213 L133 228 L120 220 L107 228 L111 213 L99 203 L114 202Z', '#ffd166', 'stroke-width="2"');
  if (k.ust === 'kalpli') g += Y('M120 228 C96 212 98 192 110 192 C116 192 119 196 120 200 C121 196 124 192 130 192 C142 192 144 212 120 228Z', u === '#ef476f' ? '#ffffff' : '#ef476f');
  if (k.ust === 'forma') g += cz('M93 174 L91 249 M147 174 L149 249', '#ffffff', 4) + `<text x="120" y="226" font-family="Arial, sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="#ffffff" stroke="${CIZ}" stroke-width="1">10</text>`;
  if (k.ust === 'gomlek') g += cz('M120 172 V253') + [192, 210, 228, 244].map(y => D(125, y, 2.4, '#ffffff', 1)).join('') + iki(Y('M110 161 L120 175 L106 184 L99 165Z', koyu(u, 1.15)));
  if (k.ust === 'kazak') g += cz('M86 245 C100 250 140 250 154 245', koyu(u), 3) + cz('M88 196 L96 206 L104 196 L112 206 L120 196 L128 206 L136 196 L144 206 L152 196', '#ffffff', 4);
  if (k.ust === 'kapuson') g += Y('M100 160 C98 180 142 180 140 160 C148 164 150 172 144 178 C132 190 108 190 96 178 C90 172 92 164 100 160Z', koyu(u, .9)) + Y('M98 222 H142 L149 244 H91Z', koyu(u, .92)) + cz('M112 184 V200 M128 184 V200', '#ffffff', 3);
  if (elbise) g += Y('M84 234 C100 240 140 240 156 234 L180 306 C150 318 90 318 60 306Z', u) + cz('M102 250 L90 308 M120 252 V313 M138 250 L150 308', koyu(u)) + Y('M84 230 C100 235 140 235 156 230 L157 241 C140 246 100 246 83 241Z', '#ffffff') + [[78, 296], [104, 302], [136, 302], [162, 296]].map(([x, y]) => D(x, y, 3.5, '#ffffff', 0)).join('');
  if (k.alt === 'tulum' && !elbise) g += iki(cz('M100 204 L96 166', CIZ, 12) + cz('M100 204 L96 166', k.altRenk, 7)) + Y('M97 200 H143 L146 256 H94Z', k.altRenk) + iki(D(101, 206, 3.5, '#ffd166', 1.5)) + Y('M108 216 H132 V234 H108Z', koyu(k.altRenk, .9));
  return g;
}
function disParca(k) {
  const r = k.disRenk, yarim = 'M83 172 C91 163 102 161 107 162 L105 258 H79Z';
  if (k.dis === 'ceket') return iki(Y(yarim, r) + Y('M107 162 L98 164 L94 182 L105 192Z', koyu(r, 1.2)) + cz('M85 232 H98', koyu(r, .7)));
  if (k.dis === 'hirka') return iki(Y(yarim, r) + cz('M82 250 H103', koyu(r), 4)) + [198, 218, 238].map(y => D(101, y, 3, '#ffffff', 1.5)).join('');
  if (k.dis === 'yelek') return iki(Y(yarim, r) + cz('M84 206 H104 M83 230 H103', koyu(r)));
  if (k.dis === 'mont') return Y('M83 172 C100 160 140 160 157 172 L163 262 C140 268 100 268 77 262Z', r) + cz('M84 194 C100 200 140 200 156 194 M82 218 C100 224 140 224 158 218 M80 242 C100 248 140 248 160 242', koyu(r), 3) + cz('M120 168 V265') + Y('M96 158 C100 176 140 176 144 158 C150 168 146 180 120 182 C94 180 90 168 96 158Z', '#fff8ec');
  if (k.dis === 'pelerin') return Y('M88 172 C100 160 140 160 152 172 C140 184 100 184 88 172Z', r) + D(120, 177, 5, '#ffd166', 2);
  return '';
}
function eldeParca(k) {
  const t = k.ten, el = D(173, 252, 10, t);
  return {
    cantasi: () => iki(cz('M97 166 C92 186 92 206 94 224', CIZ, 11) + cz('M97 166 C92 186 92 206 94 224', '#e2703a', 6)),
    baston: () => cz('M188 362 V236 C188 218 166 218 166 234', CIZ, 11) + cz('M188 362 V236 C188 218 166 218 166 234', '#9a6236', 6) + D(180, 250, 10, t),
    atki: () => Y('M130 172 L148 172 L152 222 L136 224Z', '#e5534b') + cz('M135 194 L149 192 M137 208 L150 206', '#ffffff', 4) + Y('M96 154 C104 168 136 168 144 154 C152 162 150 178 140 180 C126 186 112 186 100 180 C90 178 88 162 96 154Z', '#e5534b'),
    kitap: () => Y('M152 232 L190 226 L194 264 L156 270Z', '#3a86ff') + cz('M162 242 L183 239 M163 250 L178 248', '#ffffff', 3) + D(172, 259, 8, t),
    balon: () => cz('M174 250 C188 220 196 190 206 152', CIZ, 2) + `<ellipse cx="208" cy="124" rx="24" ry="29" fill="#ef476f" stroke="${CIZ}" stroke-width="3"/>` + cz('M197 110 C201 103 206 101 211 101', '#ffc2d1', 4) + el,
    cicek: () => cz('M174 262 L182 206', '#2f8f4e', 5) + [0, 72, 144, 216, 288].map(q => `<circle cx="${(182 + 11 * Math.cos(q * Math.PI / 180)).toFixed(1)}" cy="${(198 + 11 * Math.sin(q * Math.PI / 180)).toFixed(1)}" r="8" fill="#ff8fab" stroke="${CIZ}" stroke-width="2"/>`).join('') + D(182, 198, 6, '#ffd166', 2) + el,
    top: () => D(186, 272, 22, '#ff8c42') + cz('M164 272 H208 M186 250 V294 M170 257 C180 266 180 278 170 287 M202 257 C192 266 192 278 202 287', CIZ, 2) + D(173, 253, 9, t),
    asa: () => cz('M174 270 L190 196', CIZ, 9) + cz('M174 270 L190 196', '#8d5a34', 5) + Y('M195 166 L201 181 L217 182 L205 192 L209 208 L195 199 L181 208 L185 192 L173 182 L189 181Z', '#ffd166') + el,
  }[k.elde]?.() || '';
}
function yuzParca(k) {
  const kiz = k.cins === 'kiz', ortu = k.bas === 'basortu', t = k.ten, tk = koyu(t, .86), r = k.sacRenk, gz = k.goz, gr = k.gozRenk;
  let b = ortu ? '' : iki(D(68, 104, 11, t) + cz('M64 101 C68 99 70 104 67 108', tk));
  const buyuk = k.yas === 'yetiskin' || k.yas === 'yasli';
  b += Y(k.yas === 'cocuk' ? 'M69 96 C69 46 171 46 171 96 C174 134 152 153 120 153 C88 153 66 134 69 96Z' : !kiz && buyuk ? 'M69 94 C69 46 171 46 171 94 C171 124 165 141 144 153 C131 159 109 159 96 153 C75 141 69 124 69 94Z' : 'M70 94 C70 46 170 46 170 94 C170 128 147 157 120 157 C93 157 70 128 70 94Z', t);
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
  const kr = k.sac === 'kel' || ortu ? '#5a4033' : koyu(r, .7);
  b += iki(cz({ normal: 'M88 84 Q98 77 109 82', kalkik: 'M88 78 Q98 69 109 76', kizgin: 'M87 78 L110 88', uzgun: 'M87 88 Q98 78 109 77', kalin: 'M87 83 Q98 76 110 82' }[k.kas], kr, k.kas === 'kalin' ? 7 : 4.5));
  b += cz('M116 118 Q120 122 124 118', koyu(t, .6), 3);
  const ag = '#8a2f2f';
  b += {
    gulumse: cz('M106 131 Q120 143 134 131', ag, 3.5),
    kahkaha: Y('M103 129 Q120 134 137 129 C136 149 104 149 103 129Z', ag) + '<path d="M106 131.500 Q120 135 134 131.500 L133 135 Q120 139 107 135Z" fill="#ffffff"/><ellipse cx="120" cy="141.500" rx="7" ry="2.800" fill="#ff8a8a"/>',
    dis: Y('M104 129 Q120 133 136 129 Q134 143 120 143 Q106 143 104 129Z', '#ffffff') + cz('M107 135 Q120 138 133 135', '#cfcfcf', 1.5),
    uzgun: cz('M107 139 Q120 128 133 139', ag, 3.5),
    saskin: `<ellipse cx="120" cy="136" rx="7" ry="9" fill="${ag}" stroke="${CIZ}" stroke-width="2.5"/>`,
    dil: Y('M121 136 H133 V142 C133 151 121 151 121 142Z', '#ff8a8a', 'stroke-width="2"') + cz('M106 131 Q120 141 134 131', ag, 3.5),
    duz: cz('M108 134 H132', ag, 3.5),
  }[k.agiz];
  if (k.yas === 'yasli') { const kv = koyu(t, .72); b += iki(cz('M80 108 L73 105 M80 112 L73 113 M80 116 L74 121 M90 117 Q99 122 108 117 M101 124 Q94 131 97 140', kv, 2.4)) + cz('M100 74 Q120 69 140 74 M106 67 Q120 63 134 67', kv, 2.4); }
  if (k.yas === 'yetiskin') b += iki(cz('M102 126 Q98 130 99 134', koyu(t, .78), 2));
  if (!kiz && buyuk) {
    const agizBos = 'M104 131 Q120 126 136 131 Q132 146 120 146 Q108 146 104 131Z', ust = 'C160 126 146 122 134 122 C126 119 114 119 106 122 C94 122 80 126 70 108Z ';
    if (k.sakal === 'sakal') b += Y('M70 108 C74 146 94 166 120 166 C146 166 166 146 170 108 ' + ust + agizBos, r, 'fill-rule="evenodd"');
    if (k.sakal === 'uzunsakal') b += Y('M70 108 C72 150 96 204 120 206 C144 204 168 150 170 108 ' + ust + agizBos, r, 'fill-rule="evenodd"');
    if (k.sakal === 'biyik') b += Y('M120 124 C112 119 98 121 93 130 C104 133 114 131 120 128 C126 131 136 133 147 130 C142 121 128 119 120 124Z', r);
  }
  const cam = 'fill="#ffffff" fill-opacity=".18"';
  if (k.gozluk === 'yuvarlak') b += iki(`<circle cx="99" cy="104" r="17" ${cam} stroke="#26413c" stroke-width="4"/>` + cz('M82 101 L70 98', '#26413c', 4)) + cz('M116 102 Q120 98 124 102', '#26413c', 4);
  if (k.gozluk === 'kare') b += iki(`<rect x="82" y="90" width="34" height="28" rx="7" ${cam} stroke="#c1272d" stroke-width="4"/>` + cz('M82 99 L70 97', '#c1272d', 4)) + cz('M116 101 H124', '#c1272d', 4);
  if (k.gozluk === 'gunes') b += iki(Y('M81 92 H117 C118 112 112 119 100 119 C86 119 80 110 81 92Z', '#2b2d42') + cz('M88 98 L95 112', '#7d83a8', 4) + cz('M82 96 L70 94', '#2b2d42', 5)) + cz('M116 95 H124', '#2b2d42', 5);
  return b;
}
function basParca(k) {
  const r = k.sacRenk, br = k.basRenk;
  if (k.bas === 'basortu') return Y('M58 104 C48 22 192 22 182 104 C184 140 172 156 164 174 C146 198 94 198 76 174 C68 156 56 140 58 104Z M120 58 C90 58 74 80 75 106 C76 134 96 152 120 152 C144 152 164 134 165 106 C166 80 150 58 120 58Z', br, 'fill-rule="evenodd"') + cz('M72 72 C84 50 104 43 122 43 M90 170 C108 182 136 180 152 167', koyu(br), 3);
  const [, , on, on2] = sacAl(k);
  let h = '';
  if (on) h += Y(on, r) + (['dik', 'daginik', 'kisacik'].includes(k.sac) ? '' : cz('M86 47 C96 39 106 37 116 37', koyu(r, 1.35), 4));
  h = kirp(k, h + (on2 || ''));
  return h + ({
    kep: Y('M61 80 C50 2 190 2 179 80 C150 68 90 68 61 80Z', br) + cz('M120 25 V70 M90 33 C82 46 79 60 79 74 M150 33 C158 46 161 60 161 74', koyu(br)) + D(120, 23, 4.5, koyu(br), 2) + Y('M60 79 C86 62 154 62 180 79 C190 93 172 93 120 83 C68 93 50 93 60 79Z', koyu(br, .88)),
    bere: D(120, 13, 12, '#ffffff') + Y('M62 72 C52 2 188 2 178 72Z', br) + Y('M63 62 H177 C188 64 188 82 177 84 H63 C52 82 52 64 63 62Z', koyu(br, .88)) + cz('M72 65 V81 M88 65 V81 M104 65 V81 M120 65 V81 M136 65 V81 M152 65 V81 M168 65 V81', koyu(br, .7), 2.5),
    hasir: `<ellipse cx="120" cy="73" rx="84" ry="15" fill="#f2cf7e" stroke="${CIZ}" stroke-width="3"/>` + Y('M68 70 C62 4 178 4 172 70 C146 81 94 81 68 70Z', '#f7dc9a') + Y('M68 55 C94 66 146 66 172 55 L172 70 C146 81 94 81 68 70Z', br),
    tac: Y('M80 58 L74 20 L97 40 L120 10 L143 40 L166 20 L160 58 C140 66 100 66 80 58Z', '#ffcb3d') + D(120, 48, 5.5, '#ef476f', 2) + D(96, 49, 4, '#3a86ff', 2) + D(144, 49, 4, '#2fb36d', 2),
    kurdele: Y('M150 46 C134 28 126 34 130 52 C132 62 142 58 150 50 C160 62 172 62 172 50 C172 32 162 32 150 46Z', br) + D(150, 48, 6, koyu(br, .85)),
    bant: cz('M70 76 C80 46 160 46 170 76', CIZ, 14) + cz('M70 76 C80 46 160 46 170 76', br, 8.5),
  }[k.bas] || '');
}
/* yaşa göre: boy, baş büyüklüğü, genişlik, başın öne eğilmesi (x, y, derece) */
const BOYUT = { cocuk: [.8, 1, 1, 0, 0, 0], genc: [1.04, .86, .9, 0, 0, 0], yetiskin: [1.18, .8, 1.08, 0, 0, 0], yasli: [.98, .84, 1.06, 9, 9, 6] };
function svg(k, kutu) {
  const [arka1, arka2] = sacAl(k); let ark = '';
  if (k.bas !== 'basortu') ark = kirp(k, arka1 + (arka2 ? Y(arka2, koyu(k.sacRenk, .9)) : ''));
  let g = '';
  if (k.dis === 'pelerin') g += Y('M92 166 C70 210 58 270 50 322 C90 334 150 334 190 322 C182 270 170 210 148 166Z', koyu(k.disRenk, .9)) + iki(cz('M80 240 C75 270 72 296 71 322', koyu(k.disRenk, .75)));
  if (k.elde === 'cantasi') g += Y('M72 176 H168 C178 180 178 250 170 256 H70 C62 250 62 180 72 176Z', '#c95f2e');
  g += altParca(k) + ayakkabi(k) + ustParca(k) + disParca(k) + eldeParca(k);
  const ham = kutu && kutu !== TUM, [by1, ba, en1, dx, dy, don] = ham ? [1, 1, 1, 0, 0, 0] : BOYUT[k.yas];
  const en = { zayif: .88, orta: 1, tombul: 1.2 }[k.beden] * en1, omuz = 368 - 210 * by1 + dy;
  const gt = `translate(${(120 - 120 * en).toFixed(1)} ${(368 - 368 * by1).toFixed(1)}) scale(${en.toFixed(3)} ${by1})`, bt = `translate(${(120 - 120 * ba + dx).toFixed(1)} ${(omuz - 158 * ba).toFixed(1)}) scale(${ba}) rotate(${don} 120 158)`;
  return `<svg viewBox="${kutu || '0 -8 240 380'}" xmlns="http://www.w3.org/2000/svg"><g transform="${bt}">${ark}</g><g transform="${gt}">${g}</g><g transform="${bt}">${yuzParca(k)}${basParca(k)}</g></svg>`;
}

/* ---- seçenekler ---- */
const RENK = ['#ef476f', '#ff8c42', '#ffd166', '#2fb36d', '#3aa6ff', '#3a5fcd', '#8e5bd6', '#ff8fc7', '#ffffff', '#8a94a6', '#3a3f55', '#8d5a34'];
const SACR = ['#2b1d1a', '#5a3825', '#8d5a34', '#c98a4b', '#f0c867', '#d9622b', '#a8322d', '#d9d9de', '#ff8fc7', '#3aa6ff'];
const TEN = ['#ffe0cc', '#f9cfb0', '#f0b98f', '#dda06f', '#c08052', '#9a6240', '#74462d', '#503021'];
const BAS = '34 -6 172 172', BOY = '34 150 172 172', AYAK = '54 268 132 100', TUM = '0 -8 240 380';
const kat = (ad, ikon, a, kutu, sec, renk) => ({ ad, ikon, a, kutu, sec, renk });
const katlar = k => { const kz = k.cins === 'kiz', cc = !['yetiskin', 'yasli'].includes(k.yas), yok = ['yok', 'Yok']; return [
  kat('Ten', '🖐️', null, null, null, ['ten', TEN]),
  kat('Yaş', '🎂', 'yas', TUM, [['cocuk', 'Çocuk'], ['genc', 'Genç'], ['yetiskin', 'Yetişkin'], ['yasli', 'Yaşlı']]),
  kat('Vücut', '🧍', 'beden', TUM, [['zayif', 'Zayıf'], ['orta', 'Orta'], ['tombul', 'Tombul']]),
  kat('Saç', '💇', 'sac', kz ? '14 -6 212 224' : BAS, kz ? [['duz', 'Uzun düz'], ['dalgali', 'Dalgalı'], ['atkuyrugu', 'At kuyruğu'], ['orgu', 'Örgülü'], ['ikikuyruk', 'İki kuyruk'], ['topuzlar', 'İki topuz'], ['topuz', 'Topuz'], ['kut', 'Küt'], ['kivircikuzun', 'Kıvırcık']] : [['kisa', 'Kısa'], ['yandan', 'Yana taralı'], ['dik', 'Dik'], ['daginik', 'Dağınık'], ['kivircik', 'Kıvırcık'], ['uzunerkek', 'Uzun'], ['kisacik', 'Çok kısa'], ['kel', 'Saçsız']], ['sacRenk', SACR]),
  kat('Göz', '👁️', 'goz', BAS, [['acik', 'Açık'], ['gulen', 'Gülen'], ['saskin', 'Şaşkın'], ['yarim', 'Sakin'], ['uykulu', 'Uykulu']], ['gozRenk', ['#6b4226', '#2b1d1a', '#3a86d8', '#3f9b5f', '#a3813c', '#7d8794']]),
  kat('Kaş', '🤨', 'kas', BAS, [['normal', 'Normal'], ['kalkik', 'Kalkık'], ['kalin', 'Kalın'], ['uzgun', 'Üzgün'], ['kizgin', 'Kızgın']]),
  kat('Ağız', '👄', 'agiz', BAS, [['gulumse', 'Gülümseyen'], ['kahkaha', 'Kahkaha'], ['dis', 'Dişli'], ['dil', 'Dil çıkaran'], ['duz', 'Ciddi'], ['uzgun', 'Üzgün'], ['saskin', 'Şaşkın']]),
  kat('Yüz', '😊', 'yanak', BAS, [['pembe', 'Pembe yanak'], ['cil', 'Çilli'], ['sade', 'Sade']]),
  ...(!kz && !cc ? [kat('Sakal', '🧔', 'sakal', BAS, [yok, ['biyik', 'Bıyık'], ['sakal', 'Sakal'], ['uzunsakal', 'Uzun sakal']], ['sacRenk', SACR])] : []),
  kat('Gözlük', '👓', 'gozluk', BAS, [yok, ['yuvarlak', 'Yuvarlak'], ['kare', 'Kare'], ['gunes', 'Güneş gözlüğü']]),
  kat('Üst', '👕', 'ust', BOY, [['tisort', 'Tişört'], ['cizgili', 'Çizgili'], ['yildizli', 'Yıldızlı'], ...(kz ? [['kalpli', 'Kalpli'], ['elbise', 'Elbise']] : []), ['forma', 'Forma'], ['gomlek', 'Gömlek'], ['kazak', 'Kazak'], ['kapuson', 'Kapüşonlu']], ['ustRenk', RENK]),
  kat('Alt', '👖', 'alt', '34 194 172 172', [['pantolon', 'Pantolon'], ['sort', 'Şort'], ['tulum', 'Tulum'], ...(kz ? [['etek', 'Etek'], ['tayt', 'Tayt']] : [])], ['altRenk', RENK]),
  kat('Dış giyim', '🧥', 'dis', BOY, [yok, ['ceket', 'Ceket'], ['hirka', 'Hırka'], ['yelek', 'Yelek'], ['mont', 'Mont'], ['pelerin', 'Pelerin']], ['disRenk', RENK]),
  kat('Çorap', '🧦', 'corap', AYAK, [yok, ['kisa', 'Kısa'], ['uzun', 'Uzun'], ['renkli', 'Renkli']]),
  kat('Ayakkabı', '👟', 'ayak', AYAK, [['spor', 'Spor'], ['bot', 'Bot'], ...(kz ? [['babet', 'Babet']] : []), ['sandalet', 'Sandalet']], ['ayakRenk', RENK]),
  kat('Şapka', '🧢', 'bas', BAS, [yok, ['kep', 'Kep'], ['bere', 'Bere'], ['hasir', 'Hasır şapka'], ['tac', 'Taç'], ...(kz ? [['kurdele', 'Kurdele'], ['bant', 'Saç bandı'], ['basortu', 'Başörtüsü']] : [])], ['basRenk', RENK]),
  kat('Eşya', '🎒', 'elde', TUM, [yok, ['cantasi', 'Sırt çantası'], ['atki', 'Atkı'], ['kitap', 'Kitap'], ['balon', 'Balon'], ['cicek', 'Çiçek'], ['top', 'Top'], ['asa', 'Sihirli değnek'], ['baston', 'Baston']]),
]; };
/* her yaşın kendi görünüşü: yaş değişince yalnızca öğrencinin elle değiştirmediği parçalar değişir */
const YAS = {
  kiz: {
    cocuk: { sac: 'ikikuyruk', sacRenk: '#8d5a34', ust: 'cizgili', ustRenk: '#ff8fc7', alt: 'etek', altRenk: '#3a5fcd', dis: 'yok', disRenk: '#ffd166', corap: 'uzun', ayak: 'spor', ayakRenk: '#ef476f', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'kahkaha' },
    genc: { sac: 'atkuyrugu', sacRenk: '#8d5a34', ust: 'kapuson', ustRenk: '#8e5bd6', alt: 'tayt', altRenk: '#3a3f55', dis: 'yok', disRenk: '#ffd166', corap: 'kisa', ayak: 'spor', ayakRenk: '#3aa6ff', gozluk: 'yok', elde: 'cantasi', sakal: 'yok', agiz: 'dis' },
    yetiskin: { sac: 'dalgali', sacRenk: '#5a3825', ust: 'gomlek', ustRenk: '#ffffff', alt: 'etek', altRenk: '#3a3f55', dis: 'ceket', disRenk: '#3a5fcd', corap: 'yok', ayak: 'babet', ayakRenk: '#3a3f55', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'gulumse' },
    yasli: { sac: 'topuz', sacRenk: '#d9d9de', ust: 'elbise', ustRenk: '#a05c8c', alt: 'etek', altRenk: '#8d5a34', dis: 'hirka', disRenk: '#2f8f7a', corap: 'kisa', ayak: 'babet', ayakRenk: '#8d5a34', gozluk: 'yuvarlak', elde: 'baston', sakal: 'yok', agiz: 'gulumse' },
  },
  erkek: {
    cocuk: { sac: 'kisa', sacRenk: '#5a3825', ust: 'yildizli', ustRenk: '#2fb36d', alt: 'sort', altRenk: '#3a5fcd', dis: 'yok', disRenk: '#ffd166', corap: 'uzun', ayak: 'spor', ayakRenk: '#ff8c42', gozluk: 'yok', elde: 'yok', sakal: 'yok', agiz: 'kahkaha' },
    genc: { sac: 'daginik', sacRenk: '#5a3825', ust: 'kapuson', ustRenk: '#ff8c42', alt: 'pantolon', altRenk: '#3a3f55', dis: 'yok', disRenk: '#ffd166', corap: 'kisa', ayak: 'spor', ayakRenk: '#3aa6ff', gozluk: 'yok', elde: 'cantasi', sakal: 'yok', agiz: 'dis' },
    yetiskin: { sac: 'yandan', sacRenk: '#2b1d1a', ust: 'gomlek', ustRenk: '#ffffff', alt: 'pantolon', altRenk: '#3a3f55', dis: 'ceket', disRenk: '#3a5fcd', corap: 'yok', ayak: 'bot', ayakRenk: '#8d5a34', gozluk: 'yok', elde: 'yok', sakal: 'biyik', agiz: 'gulumse' },
    yasli: { sac: 'kisacik', sacRenk: '#d9d9de', ust: 'gomlek', ustRenk: '#f3e3c3', alt: 'pantolon', altRenk: '#7a6248', dis: 'hirka', disRenk: '#8d5a34', corap: 'yok', ayak: 'bot', ayakRenk: '#5a3825', gozluk: 'yuvarlak', elde: 'baston', sakal: 'sakal', agiz: 'gulumse' },
  },
};
const yasAl = (k, yas) => {
  const n = { ...k, yas }, e = YAS[k.cins][k.yas], y = YAS[k.cins][yas];
  Object.keys(y).forEach(a => { if (k[a] === e[a]) n[a] = y[a]; });
  return n;
};
const yeni = cins => ({ cins, yas: 'cocuk', beden: 'orta', ten: TEN[1], goz: 'acik', gozRenk: '#6b4226', kas: 'normal', yanak: 'pembe', bas: 'yok', basRenk: '#ef476f', ...YAS[cins].cocuk });
/* bir seçeneğin küçük resmi: o seçenek görünsün diye üstünü örten şeyler kaldırılır */
function kucukResim(k, q, v) {
  if (q.a === 'yas') return svg(yasAl(k, v), q.kutu);
  const n = { ...k, [q.a]: v };
  if (q.a === 'sac') n.bas = 'yok';
  if (['goz', 'kas', 'agiz'].includes(q.a)) n.gozluk = 'yok';
  if (q.a === 'goz' || q.a === 'kas') n.sac = k.cins === 'kiz' ? 'topuz' : 'kisa';
  if (q.a === 'ust' || q.a === 'alt') { n.dis = 'yok'; n.elde = 'yok'; }
  if (q.a === 'alt') n.ust = k.ust === 'elbise' ? 'tisort' : k.ust;
  if (q.a === 'dis') n.elde = 'yok';
  if (q.a === 'corap' || q.a === 'ayak') { n.alt = 'sort'; if (n.ust === 'elbise') n.ust = 'tisort'; n.elde = 'yok'; }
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
  if (n.goz === 'uykulu') n.goz = 'acik';
  if (n.yas === 'yasli') { n.sacRenk = '#d9d9de'; if (n.elde === 'yok') n.elde = 'baston'; }
  return n;
}
window.HY_KARAKTER = { svg, katlar, yeni, rastgele, kucukResim, yasAl };
})();
