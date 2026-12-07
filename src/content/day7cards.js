// DAY 7 · the 12 things on Maja's research wall, drawn as what they really are (photo, newspaper, map …).
// CARD_ART[pair][side] = { svg, r } – r is how crooked it hangs. The order matches PAIRS in day7.js.
const NEWS = "Georgia,'Times New Roman',serif", TYPE = "'Courier New',Courier,monospace", HAND = "'Patrick Hand','Segoe Print','Comic Sans MS',cursive", SANS = 'Arial,Helvetica,sans-serif';
// one line of text; w squeezes it to a fixed width so it always fits, whatever fonts the computer has
const t = (x, y, size, font, fill, s, w = 0, x2 = '') => `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${fill}" ${w ? `textLength="${w}" lengthAdjust="spacingAndGlyphs"` : ''} ${x2}>${s}</text>`;
const INK = '#22293f', RED = '#c22a22', BLACK = '#26231f';
// repeatable "random" numbers, so a torn edge looks the same every time
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// a sheet with torn edges: which sides are torn, e.g. 'tb' = top and bottom
function torn(x, y, w, h, sides, seed) {
  const r = rng(seed), p = [], j = (on, a) => (on ? (r() - 0.5) * a : 0), N = 26;
  for (let i = 0; i <= N; i++) p.push([x + w * i / N, y + j(sides.includes('t'), 5)]);
  for (let i = 1; i <= N; i++) p.push([x + w + j(sides.includes('r'), 5), y + h * i / N]);
  for (let i = 1; i <= N; i++) p.push([x + w - w * i / N, y + h + j(sides.includes('b'), 5)]);
  for (let i = 1; i < N; i++) p.push([x + j(sides.includes('l'), 5), y + h - h * i / N]);
  return p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');
}
const specks = (n, x, y, w, h, c, seed, o = 0.25) => { const r = rng(seed); return `<g fill="${c}" opacity="${o}">${Array.from({ length: n }, () => `<circle cx="${(x + r() * w).toFixed(1)}" cy="${(y + r() * h).toFixed(1)}" r="${(0.3 + r() * 0.8).toFixed(1)}"/>`).join('')}</g>`; };
// tiny unreadable newspaper lines
const greek = (x, y, w, n, seed, c = '#5d564a') => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { let q = x, s = ''; const end = x + (i === n - 1 ? w * 0.6 : w); while (q < end - 3) { const l = Math.min(3 + r() * 9, end - q); s += `M${q.toFixed(1)} ${y + i * 4.4}h${l.toFixed(1)}`; q += l + 1.8; } return `<path d="${s}" stroke="${c}" stroke-width="1.5" opacity=".75"/>`; }).join(''); };
const wrap = (w, h, body, r = 0) => ({ r, svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>` });
const tape = (x, y, a, w = 46) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="-7" width="${w}" height="14" fill="#efe6b8" opacity=".72"/><path d="M${-w / 2} -7v14M${w / 2} -7v14" stroke="#cfc48e" stroke-dasharray="2 1.5"/></g>`;

// ---------- 1a · school photo ----------
const helmet = `<path d="M0 22C0 4 14 -4 30 -4S60 5 61 22C50 27 12 28 0 22Z" fill="#d3251e"/><path d="M4 19C6 6 17 0 30 0" stroke="#ff8b7a" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#7d120e"><path d="M12 14q3 -9 8 -11l3 2q-6 5 -7 11z"/><path d="M27 13q0 -10 2 -13h4q2 5 1 13z"/><path d="M43 14q0 -8 -4 -13l5 2q6 5 5 11z"/></g><path d="M0 22q30 7 61 0v4q-31 7 -61 0z" fill="#2b2b2f"/><path d="M8 26q6 16 20 17M54 26q-10 16 -26 17" stroke="#26262a" stroke-width="2.4" fill="none"/><rect x="25" y="40" width="8" height="6" rx="1.5" fill="#3a3a40"/>`;
const photo = wrap(172, 206, `
  <defs><linearGradient id="sfB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa3bd"/><stop offset=".5" stop-color="#4d7492"/><stop offset="1" stop-color="#2b4c69"/></linearGradient><radialGradient id="sfL" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#d5e6ee" stop-opacity=".75"/><stop offset="1" stop-color="#d5e6ee" stop-opacity="0"/></radialGradient><linearGradient id="sfS" x1="0" x2="1"><stop offset="0" stop-color="#f6d3b2"/><stop offset=".65" stop-color="#eebf98"/><stop offset="1" stop-color="#d49c76"/></linearGradient><linearGradient id="sfH" x1="0" x2="1"><stop offset="0" stop-color="#8a6140"/><stop offset=".45" stop-color="#6b4a2e"/><stop offset="1" stop-color="#452d1a"/></linearGradient><clipPath id="sfC"><rect x="12" y="12" width="148" height="158"/></clipPath></defs>
  <rect x="2" y="2" width="168" height="202" rx="2" fill="#f7f3e8"/><rect x="2" y="2" width="168" height="202" rx="2" fill="none" stroke="#d8cfb8"/>
  <g clip-path="url(#sfC)"><rect x="12" y="12" width="148" height="158" fill="url(#sfB)"/>
    <g stroke="#a9c5d6" opacity=".28" fill="none" stroke-width="7">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-10 + i * 36} 190q${22 - i * 6} -80 ${6 + i * 5} -190"/>`).join('')}</g><rect x="12" y="12" width="148" height="158" fill="url(#sfL)"/>
    <path d="M57 120C44 92 50 34 86 33c37 -1 44 52 32 88z" fill="url(#sfH)"/>
    <path d="M28 172c2 -34 22 -42 40 -46h36c20 4 40 14 42 46z" fill="#c75a5a"/><path d="M28 172c2 -34 22 -42 38 -45l10 45zM146 172c-2 -34 -22 -42 -38 -45l-12 45z" fill="#3f6188"/><path d="M66 127l8 22 4 23M108 127l-9 22 -3 23" stroke="#7d9cbd" stroke-width="2" fill="none" stroke-dasharray="3 2"/><path d="M38 150q-5 10 -5 22M137 150q5 10 5 22" stroke="#2e4a6b" stroke-width="2" fill="none"/>
    <path d="M76 104v22q10 12 21 0v-22z" fill="#dba77f"/><path d="M75 127q11 13 23 0" stroke="#e9c777" stroke-width="1.3" fill="none"/><circle cx="86.500" cy="134" r="2" fill="#e9c777"/>
    <path d="M61 74C60 50 72 42 87 42s27 9 26 33c-1 22 -14 38 -26 38s-25 -16 -26 -39z" fill="url(#sfS)"/>
    <ellipse cx="70" cy="90" rx="7" ry="4.500" fill="#e78f7c" opacity=".4"/><ellipse cx="104" cy="90" rx="7" ry="4.500" fill="#e78f7c" opacity=".4"/>
    <path d="M59 82C56 48 70 36 88 36c20 0 31 14 27 46c-3 -14 -7 -23 -14 -28c-8 5 -26 7 -33 5c-5 6 -8 13 -9 23z" fill="url(#sfH)"/><path d="M70 42c8 -5 22 -6 32 2M62 60c2 -8 5 -13 9 -16M57 92q-2 18 2 28M117 92q2 16 -1 28" stroke="#a97c53" stroke-width="1.5" fill="none" opacity=".8"/>
    <path d="M68 71q5 -4 11 -1M95 70q6 -3 11 1" stroke="#4a301c" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <g><ellipse cx="74" cy="79" rx="5.200" ry="3.600" fill="#fff"/><ellipse cx="100" cy="79" rx="5.200" ry="3.600" fill="#fff"/><circle cx="74.500" cy="79" r="2.900" fill="#4d7a6d"/><circle cx="100.500" cy="79" r="2.900" fill="#4d7a6d"/><circle cx="74.500" cy="79" r="1.400"/><circle cx="100.500" cy="79" r="1.400"/><circle cx="75.600" cy="77.800" r=".9" fill="#fff"/><circle cx="101.600" cy="77.800" r=".9" fill="#fff"/><path d="M68.500 78q5 -5 11 0M94.500 78q5 -5 11 0" stroke="#3a2415" stroke-width="1.600" fill="none"/></g>
    <path d="M87 80q-3 8 -3 11q3 3 7 0" stroke="#c98d68" stroke-width="1.600" fill="none"/><path d="M77 97q10 4 20 0q-3 8 -10 8t-10 -8z" fill="#fff" stroke="#b5544c" stroke-width="1.600"/>
    <g fill="#b97a50" opacity=".55"><circle cx="80" cy="88" r=".8"/><circle cx="83" cy="86" r=".7"/><circle cx="93" cy="87" r=".8"/><circle cx="96" cy="89" r=".7"/></g>
    <g transform="translate(94 133) rotate(-9)">${helmet}</g><path d="M118 172q2 -10 14 -12q10 0 14 6l2 8z" fill="#3f6188"/><path d="M106 158q6 -5 13 -1q4 3 0 6q-8 3 -13 -5z" fill="#eebf98"/><path d="M109 160l8 1M110 157l8 1" stroke="#c98d68"/>
    <path d="M12 12h56L12 110z" fill="#fff" opacity=".1"/><path d="M160 60L118 170" stroke="#fff" opacity=".22"/></g>
  <rect x="12" y="12" width="148" height="158" fill="none" stroke="#0003"/><path d="M152 204l18 -18v18z" fill="#d9d2bf"/><path d="M152 204l3 -13 15 -5z" fill="#fffdf6" stroke="#cfc7b1" stroke-width=".7"/>
  ${t(22, 193, 19, HAND, INK, 'L.K., 3.g, 2006', 112)}`, -2);

// ---------- 1b · typed witness statement ----------
const witness = wrap(250, 206, `
  <rect x="3" y="3" width="244" height="200" fill="#f3eedd"/><rect x="3" y="3" width="244" height="200" fill="none" stroke="#d2c8ab"/>${specks(40, 5, 5, 240, 196, '#8a7a55', 11)}
  <g fill="#7d5a36"><circle cx="13" cy="60" r="4"/><circle cx="13" cy="146" r="4"/></g>
  <g transform="translate(37 28)" fill="none" stroke="#39404f"><circle r="13" fill="#e6dfc8"/><circle r="10" stroke-width=".7"/><path d="M-6 -4h12v5q0 5 -6 8q-6 -3 -6 -8z" fill="#39404f"/><path d="M-6 -6l2 -4 4 3 4 -3 2 4z" fill="#39404f"/></g>
  ${t(58, 25, 13, SANS, '#39404f', 'NÆSTVED POLITI', 112, 'font-weight="bold"')}${t(58, 38, 11, SANS, '#39404f', 'AFHØRINGSRAPPORT · 2006', 134)}<path d="M24 47H236" stroke="#39404f" stroke-width="1.500"/>
  <g stroke="#9b927a" stroke-width=".8" fill="none"><path d="M24 70H236M130 47v23"/></g>${t(28, 56, 7.5, SANS, '#6d6752', 'Vidne')}${t(134, 56, 7.5, SANS, '#6d6752', 'J.nr.')}${t(28, 67, 12, TYPE, BLACK, 'Jytte M., Sandby', 96)}<rect x="134" y="58" width="88" height="10" fill="#17161a"/><path d="M134 60l88 -1M136 67l86 1" stroke="#17161a"/>
  <g fill="#ffe25a" opacity=".85"><path d="M24 128l134 -2 1 19 -135 1z"/></g>
  ${[['"Hun cyklede hjem fra festen', 0, 206], ['ved ét-tiden. Jeg kunne se', 1, 198], ['hendes', 2, 0]].map(([s, i, w]) => t(26, 94 + i * 24, 15, TYPE, BLACK, i === 2 ? '' : s, w)).join('')}
  ${t(26, 142, 15, TYPE, BLACK, 'hendes røde hjelm', 130, 'font-weight="bold"')}${t(26, 166, 15, TYPE, BLACK, 'i lygteskæret."', 110)}
  <path d="M144 190q8 -18 13 -5t9 -6t12 4t14 -7t24 5" stroke="#23408a" stroke-width="1.600" fill="none"/><path d="M140 194H232" stroke="#9b927a"/>${t(26, 194, 9, TYPE, '#6d6752', 'Oplæst og vedtaget.', 96)}
  <g transform="translate(196 152) rotate(-13)" opacity=".6" fill="none" stroke="#a8352c"><rect x="-38" y="-12" width="76" height="24" rx="3" stroke-width="2.200"/>${t(-31, 6, 15, SANS, '#a8352c', 'MODTAGET', 62, 'stroke="none" font-weight="bold"')}</g>
  <g fill="none" stroke="#8a5a2c" opacity=".3"><circle cx="216" cy="26" r="21" stroke-width="3"/><circle cx="217" cy="27" r="19" stroke-width="1"/><path d="M240 40q4 8 1 14" stroke-width="2"/></g>`, 1);

// ---------- 2a + 4a · newspaper cuttings ----------
const dots = (id) => `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.500" cy="1.500" r=".8" fill="#1c1a17"/></pattern>`;
const news = (seed, sides, h, body, r) => wrap(260, h, `<polygon points="${torn(4, 4, 252, h - 8, sides, seed)}" fill="#e9dfc0"/><polygon points="${torn(4, 4, 252, h - 8, sides, seed)}" fill="none" stroke="#c3b184" stroke-width="1.500"/>${specks(90, 6, 6, 246, h - 14, '#8a7440', seed)}<path d="M4 ${h / 2 + 8}q126 -5 252 2" fill="none" stroke="#b7a67a" opacity=".6"/>${body}`, r);
const party = news(31, 'tbl', 200, `<defs>${dots('np1')}<clipPath id="np1c"><rect x="14" y="88" width="120" height="84"/></clipPath></defs>
  ${t(14, 21, 11, NEWS, '#3a342a', 'SJÆLLANDSKE', 84, 'font-weight="bold"')}${t(178, 21, 10, NEWS, '#3a342a', 'DET SKER · 2006', 68)}<path d="M12 26H248M12 28.500H248" stroke="#3a342a" stroke-width=".9"/>
  ${t(13, 52, 25, NEWS, BLACK, 'Sommerfest på', 160, 'font-weight="bold"')}${t(13, 78, 25, NEWS, BLACK, 'Sandby Strand', 160, 'font-weight="bold"')}
  <g clip-path="url(#np1c)"><rect x="14" y="88" width="120" height="84" fill="#8d8878"/><rect x="14" y="88" width="120" height="36" fill="#5d594e"/><circle cx="112" cy="101" r="7" fill="#e9e2cb"/><path d="M14 124h120v12H14z" fill="#b4ae9a"/><path d="M20 128h30M60 131h40M96 127h26" stroke="#e4ddc7"/><path d="M14 136q50 -6 120 2v36H14z" fill="#cfc7ae"/>
    <path d="M14 100q30 14 60 2t60 4" stroke="#2b2822" fill="none"/>${[22, 36, 50, 64, 80, 96, 110, 124].map((x, i) => `<circle cx="${x}" cy="${106 + (i % 3) * 2}" r="3.200" fill="#f6efd9" stroke="#2b2822" stroke-width=".6"/>`).join('')}
    <path d="M22 148l4 -20h36l4 20z" fill="#302d27"/><path d="M20 148h50v5H20z" fill="#191714"/><g fill="#e6dec6"><circle cx="34" cy="132" r="3"/><path d="M31 136h6l1 12h-8z"/><circle cx="52" cy="132" r="3"/><path d="M49 136h6l1 12h-8z"/></g><path d="M33 141l14 -5" stroke="#191714" stroke-width="2"/>
    <g fill="#23211c">${[78, 88, 97, 108, 118, 128, 30, 42, 58, 70].map((x, i) => { const y = 152 + (i % 3) * 6; return `<circle cx="${x}" cy="${y}" r="3.400"/><path d="M${x - 4} ${y + 18}q0 -15 4 -15t4 15z"/><path d="M${x - 3} ${y + 5}l-4 -9M${x + 3} ${y + 5}l5 -8" stroke="#23211c" stroke-width="1.600"/>`; }).join('')}</g><rect x="14" y="88" width="120" height="84" fill="url(#np1)" opacity=".42"/></g><rect x="14" y="88" width="120" height="84" fill="none" stroke="#3a342a" stroke-width=".8"/>
  ${greek(14, 179, 118, 3, 5)}
  <rect x="140" y="88" width="108" height="50" fill="none" stroke="${BLACK}" stroke-width="1.500"/>${t(147, 104, 14, NEWS, BLACK, 'Lørdag', 46)}${t(147, 129, 22, NEWS, BLACK, 'd. 15. juli', 94, 'font-weight="bold"')}
  ${t(141, 154, 13, NEWS, BLACK, '– musik til langt', 102)}${t(141, 170, 13, NEWS, BLACK, 'ud på natten', 80)}${greek(141, 179, 106, 3, 9)}
  <path d="M182 34h64v48h-64z" fill="none"/><g transform="translate(214 58)" stroke="${BLACK}" fill="${BLACK}"><path d="M-12 14v-28l20 -5v27" fill="none" stroke-width="2.500"/><ellipse cx="-16" cy="15" rx="5" ry="3.800"/><ellipse cx="4" cy="9" rx="5" ry="3.800"/></g>`, 1.500);
const stopped = news(77, 'tbr', 200, `<defs>${dots('np2')}<clipPath id="np2c"><rect x="128" y="90" width="120" height="80"/></clipPath></defs>
  ${t(14, 20, 10, NEWS, '#3a342a', 'JULI 2006', 50, 'font-weight="bold"')}${t(176, 20, 10, NEWS, '#3a342a', 'INDLAND · side 5', 70)}<path d="M12 25H248" stroke="#3a342a"/>
  ${t(13, 50, 24, NEWS, BLACK, 'Eftersøgning indstillet', 234, 'font-weight="bold"')}${t(13, 77, 24, NEWS, BLACK, 'efter tre døgn', 152, 'font-weight="bold"')}
  <path d="M70 62c24 -9 92 -7 100 6c5 13 -44 18 -78 15c-32 -3 -42 -14 -18 -22M72 60c30 -6 60 -5 80 -2" fill="none" stroke="${RED}" stroke-width="2.600" stroke-linecap="round"/>
  ${t(13, 103, 13, NEWS, BLACK, '17-årige Lotte Kjær', 106, 'font-weight="bold"')}${t(13, 118, 13, NEWS, BLACK, 'er stadig sporløst', 102)}${t(13, 133, 13, NEWS, BLACK, 'forsvundet.', 62)}${greek(13, 142, 106, 11, 21)}
  <g clip-path="url(#np2c)"><rect x="128" y="90" width="120" height="80" fill="#a39d8a"/><path d="M128 90h120v22H128z" fill="#c9c2ac"/><path d="M128 112h120v14H128z" fill="#7a7566"/><path d="M134 116h26M170 120h40M206 115h34" stroke="#b6af9a"/><path d="M128 126q60 -7 120 2v44H128z" fill="#bdb59d"/><path d="M128 110q20 -9 34 0z" fill="#57534a"/>
    <g fill="#1f1d19">${[146, 176, 224].map((x, i) => `<g transform="translate(${x} ${130 + (i % 2) * 5})"><circle cy="-10" r="4.200"/><path d="M-5 -13q5 -5 10 0l2 2h-13z"/><path d="M-6 16l1 -20q5 -4 10 0l2 20h-5l-2 -9 -2 9z"/><path d="M5 -2l11 7" stroke="#1f1d19" stroke-width="2.400"/></g>`).join('')}
    <g transform="translate(168 142)"><path d="M-6 0q8 -5 18 -1l6 -5 4 2 3 4 -6 2 -3 4 -1 8h-3l-1 -6h-10l-2 6h-3z"/></g><g transform="translate(206 150)"><path d="M-6 0q8 -5 18 -1l6 -5 4 2 3 4 -6 2 -3 4 -1 8h-3l-1 -6h-10l-2 6h-3z"/></g></g><path d="M162 137l8 5M192 142l18 9" stroke="#1f1d19"/><rect x="128" y="90" width="120" height="80" fill="url(#np2)" opacity=".42"/></g><rect x="128" y="90" width="120" height="80" fill="none" stroke="#3a342a" stroke-width=".8"/>
  ${t(128, 182, 10, NEWS, '#3a342a', 'Politiets hunde søgte forgæves.', 118, 'font-style="italic"')}`, -1.500);

// ---------- 2b · an 11-year-old's calendar page (July 2006 starts on a Saturday) ----------
const calendar = wrap(232, 206, `
  <rect x="4" y="10" width="224" height="192" fill="#fffaf0"/><polygon points="${torn(4, 8, 224, 12, 't', 5)}" fill="#fffaf0"/><g fill="#b08453">${Array.from({ length: 14 }, (_, i) => `<circle cx="${14 + i * 15.700}" cy="13" r="2.800"/>`).join('')}</g>
  <path d="M4 20h224v36H4z" fill="#ffd35c"/><path d="M4 56q28 -14 56 -4t60 -3t60 2t48 -3v8H4z" fill="#7cc47a"/><path d="M4 48q24 -8 42 2v6H4z" fill="#5aa860"/>
  <g transform="translate(26 36)"><circle r="8" fill="#ff9c2f"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 -10.500v-4" stroke="#ff9c2f" stroke-width="2" transform="rotate(${i * 36})"/>`).join('')}</g>
  <g transform="translate(194 40) scale(.85)"><path d="M-14 4q0 -10 12 -10h10q8 0 9 8v12h-4l-1 -8h-16l-1 8h-4v-8z" fill="#8a5a34"/><path d="M12 0l4 -15 9 -3 8 8 -2 4 -7 0 -4 12z" fill="#8a5a34"/><path d="M15 -14q-7 6 -6 16" stroke="#3c2412" stroke-width="4" fill="none"/><path d="M-14 -2q-7 4 -5 14" stroke="#3c2412" stroke-width="3.500" fill="none"/><circle cx="26" cy="-13" r="1.200"/></g>
  ${t(66, 47, 24, SANS, '#b03a6a', 'JULI 2006', 92, 'font-weight="bold"')}
  <g font-family="${SANS}" font-size="9" font-weight="bold" text-anchor="middle">${['MA', 'TI', 'ON', 'TO', 'FR', 'LØ', 'SØ'].map((d, i) => `<text x="${22 + i * 31}" y="69" fill="${i > 4 ? '#c23a3a' : '#4a6a8a'}">${d}</text>`).join('')}</g>
  <g stroke="#cdbf9d" stroke-width=".9">${Array.from({ length: 7 }, (_, i) => `<path d="M7 ${73 + i * 20.500}H224"/>`).join('')}${Array.from({ length: 8 }, (_, i) => `<path d="M${7 + i * 31} 73V196"/>`).join('')}</g>
  <g font-family="${SANS}" font-size="9">${Array.from({ length: 31 }, (_, i) => { const n = i + 5, c = n % 7, r = Math.floor(n / 7); return `<text x="${10 + c * 31}" y="${83 + r * 20.500}" fill="${c > 4 ? '#c23a3a' : '#55503f'}" ${i === 14 ? 'font-weight="bold" font-size="12"' : ''}>${i + 1}</text>`; }).join('')}</g>
  <g fill="none" stroke="#8d6fc0" stroke-width="1.400"><path d="M84 101l8 7M92 101l-8 7M53 101l8 7M61 101l-8 7"/></g>${t(104, 113, 9, HAND, '#2f8a5a', 'svøm!', 24)}<path d="M215 106c-4 -6 -10 -1 -5 4l5 4 5 -4c5 -5 -1 -10 -5 -4z" fill="#e8589a"/>
  <path d="M161 112c10 -6 33 -5 35 6c2 12 -10 20 -22 19c-14 0 -19 -15 -8 -24c5 -4 18 -6 26 -2" fill="none" stroke="${RED}" stroke-width="2.800" stroke-linecap="round"/>
  <path d="M166 135q-8 10 -20 14M146 149l8 -6M146 149l9 1" stroke="${RED}" stroke-width="2" fill="none"/>
  <path stroke="#d9c98a" d="M12 139q70 -5 134 1l3 52q-70 4 -138 0z" fill="#fff6bf"/>${t(17, 154, 15, HAND, '#2a50b8', '15/7 – Lotte skal', 122)}${t(17, 169, 15, HAND, '#2a50b8', 'til fest. Ingen baby-', 124)}${t(17, 185, 15, HAND, '#2a50b8', 'sitter i aften', 90)}
  <g transform="translate(126 181)" fill="none" stroke="#2a50b8" stroke-width="1.700"><circle r="9"/><circle cx="-3" cy="-2.500" r=".8" fill="#2a50b8"/><circle cx="3" cy="-2.500" r=".8" fill="#2a50b8"/><path d="M-4.500 5q4.500 -5 9 0"/><path d="M-3 0v3" stroke="#5aa0e8"/></g>`, 2);

// ---------- 3a · map of Sandby ----------
const house = (x, y, a = 0) => `<rect x="${x}" y="${y}" width="8" height="6" fill="#b5533f" stroke="#6d2c20" stroke-width=".7" transform="rotate(${a} ${x} ${y})"/>`;
const tree = (x, y) => `<circle cx="${x}" cy="${y}" r="4.200" fill="#6f9a5d" stroke="#4b7340" stroke-width=".7"/><circle cx="${x - 1}" cy="${y - 1}" r="1.500" fill="#97bb82"/>`;
const map = wrap(260, 206, `
  <defs><clipPath id="mpC"><rect x="5" y="5" width="250" height="196"/></clipPath><pattern id="mpF" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 3h6" stroke="#cdbb7a" stroke-width="1"/></pattern></defs>
  <rect x="5" y="5" width="250" height="196" fill="#eae3bf"/><g clip-path="url(#mpC)">
    <path d="M5 5h84l10 46 -94 22z" fill="#dfd39a"/><path d="M5 5h84l10 46 -94 22z" fill="url(#mpF)"/><path d="M170 5h85v62l-70 -8z" fill="#d6dca8"/><path d="M5 112l66 -6 8 36 -74 10z" fill="#d6dca8"/>
    <g fill="none" stroke="#c19a62" stroke-width=".8" opacity=".8"><path d="M196 16q22 -8 40 6t2 26t-40 -2t-2 -30z"/><path d="M205 22q14 -4 24 5t0 15t-24 -2t0 -18z"/><path d="M213 27q7 -2 11 3t-2 7t-10 -2t1 -8z"/></g>
    <path d="M102 5q8 20 4 40t14 40t-2 34t8 36" stroke="#7fb0cf" stroke-width="2.200" fill="none"/>
    <path d="M5 166q36 -17 74 -10t82 -8t94 -2v60H5z" fill="#f1dfa2"/><path d="M5 178q36 -16 76 -9t84 -8t90 -2v48H5z" fill="#9cc9e2"/><g fill="none" stroke="#74abcb"><path d="M5 186q38 -15 78 -8t82 -8t90 -2M5 194q38 -14 78 -7t82 -8t90 -2" opacity=".7"/></g>
    <path d="M5 98q50 -12 98 -6t90 -4t62 -10" stroke="#8a5a2c" stroke-width="7.500" fill="none"/><path d="M5 98q50 -12 98 -6t90 -4t62 -10" stroke="#f6c65c" stroke-width="5" fill="none"/>
    <path d="M142 90q6 28 -2 64" stroke="#8a7b5a" stroke-width="4" fill="none"/><path d="M142 90q6 28 -2 64" stroke="#fffdf0" stroke-width="2.200" fill="none"/><path d="M142 118q34 -2 66 8" stroke="#fffdf0" stroke-width="2.200" fill="none"/><path d="M150 88q-8 -20 -4 -38" stroke="#8a7b5a" stroke-width="1.500" stroke-dasharray="4 3" fill="none"/>
    ${[[152, 98], [164, 96, 6], [176, 104, -8], [154, 124], [168, 126, 5], [182, 130, 12], [194, 102], [128, 102, -4], [126, 124, 8], [122, 138]].map((q) => house(...q)).join('')}
    <g transform="translate(196 116)"><rect x="-5" y="-4" width="11" height="8" fill="#fff" stroke="#4a4438"/><rect x="-10" y="-5" width="6" height="10" fill="#fff" stroke="#4a4438"/><path d="M-7 -5v-9M-10 -11h6" stroke="#4a4438" stroke-width="1.400"/></g>
    ${[[20, 32], [28, 26], [24, 41], [34, 36], [40, 28], [33, 46], [46, 40], [44, 50], [238, 110], [246, 118], [240, 126], [248, 106], [60, 128], [68, 122]].map((q) => tree(...q)).join('')}
    <rect x="138" y="37" width="18" height="12" fill="#7a4a30" stroke="#3c2415" transform="rotate(-8 147 43)"/><path d="M138 43l18 -2" stroke="#3c2415"/>
    <g stroke="#8c8460" stroke-width=".5" opacity=".6"><path d="M67 5v196M130 5v196M193 5v196M5 54h250M5 103h250M5 152h250"/></g>
    ${t(10, 91, 11, SANS, '#5c3a16', 'LANDEVEJEN', 66, 'font-weight="bold" transform="rotate(-7 10 91)"')}${t(206, 100, 15, NEWS, '#3a342a', 'Sandby', 44, 'font-weight="bold"')}${t(20, 172, 10, NEWS, '#7a5d22', 'Sandby Strand', 64, 'font-style="italic" transform="rotate(-6 20 172)"')}${t(172, 190, 14, NEWS, '#336f95', 'Smålandshavet', 76, 'font-style="italic"')}
    <g fill="#fff" opacity=".35"><path d="M88 5h3v196h-3zM172 5h2v196h-2zM5 102h250v2H5z"/></g><g stroke="#6b6038" opacity=".4"><path d="M91.500 5v196M174.500 5v196M5 104.500h250"/></g></g>
  <path d="M118 46c-5 -22 16 -34 34 -31s32 16 26 33s-28 22 -42 17s-20 -14 -18 -24M121 40c6 -16 22 -24 38 -20" fill="none" stroke="${RED}" stroke-width="4.200" stroke-linecap="round"/>${t(186, 46, 17, HAND, RED, 'laden?', 54)}
  <g transform="translate(28 152)"><circle r="0"/></g><g transform="translate(30 134)"><circle r="14" fill="#fffdf0" opacity=".85" stroke="#4a4438"/><path d="M0 -11l4 11h-8z" fill="${RED}"/><path d="M0 11l4 -11h-8z" fill="#4a4438"/>${t(-4, -16, 13, SANS, '#3a342a', 'N', 0, 'font-weight="bold"')}</g>
  <g transform="translate(14 193)"><rect x="-4" y="-11" width="76" height="15" fill="#fffdf0" opacity=".85"/><path d="M0 0h16" stroke="#222" stroke-width="3"/><path d="M16 0h16" stroke="#222" stroke-width="1"/><path d="M32 0h16" stroke="#222" stroke-width="3"/>${t(0, -4, 7, SANS, '#222', '0')}${t(52, 1, 9, SANS, '#222', '500 m')}</g><rect x="5" y="5" width="250" height="196" fill="none" stroke="#a6986a"/>`, -1);

// ---------- 3b · yellow sticky note ----------
const sticky = wrap(204, 196, `
  <defs><linearGradient id="stG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eed45a"/><stop offset=".16" stop-color="#fbe883"/><stop offset="1" stop-color="#f7df68"/></linearGradient></defs>
  <path d="M6 6h192v160q-6 18 -24 24H6z" fill="url(#stG)"/><path d="M198 166q-22 -2 -27 4q-3 8 3 20q18 -8 24 -24z" fill="#d9bd45"/><path d="M198 166q-22 -2 -27 4" stroke="#b89c2e" fill="none"/>
  ${[['Hundepatruljen søgte', 172], ['langs vandet.', 106], ['Aldrig NORD for vejen.', 178]].map(([s, w], i) => t(14, 40 + i * 28, 19, HAND, INK, s, w)).join('')}<path d="M67 101q24 -4 46 0M69 105q22 -3 42 1" stroke="${INK}" stroke-width="1.700" fill="none"/>
  ${t(14, 146, 32, HAND, RED, 'HVORFOR?', 146, 'font-weight="bold"')}<path d="M16 155q70 -7 142 -2M24 162q60 -6 128 -2" stroke="${RED}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g fill="${INK}" opacity=".75">${[[30, 178], [56, 172], [82, 180], [108, 174]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(70)"><ellipse cx="0" cy="2.500" rx="4" ry="3.200"/><circle cx="-4.500" cy="-2" r="1.600"/><circle cx="-1.500" cy="-4" r="1.600"/><circle cx="2" cy="-4" r="1.600"/><circle cx="5" cy="-1.800" r="1.600"/></g>`).join('')}</g><path d="M132 190q20 -2 30 -9" stroke="#5a9ac0" stroke-width="2" fill="none" opacity="0"/>`, 3);

// ---------- 4b · archive index card ----------
const index = wrap(256, 182, `
  <path d="M4 18h30l6 -13h64l6 13h142v158H4z" fill="#f2e9cf"/><path d="M4 18h30l6 -13h64l6 13h142v158H4z" fill="none" stroke="#c9ba8e"/>${t(48, 17, 11, TYPE, BLACK, '2006 / 07', 50, 'font-weight="bold"')}
  <path d="M4 50H252" stroke="#c4453c" stroke-width="1.600"/><g stroke="#9db8cc" stroke-width=".9">${[70, 90, 110, 130, 150, 170].map((y) => `<path d="M4 ${y}H252"/>`).join('')}</g><path d="M40 18V176" stroke="#c4453c" stroke-width=".8" opacity=".6"/>${specks(50, 6, 22, 244, 150, '#8a7440', 41)}
  ${t(46, 42, 17, TYPE, BLACK, 'NÆSTVED POLITI – ARKIV', 200, 'font-weight="bold"')}${t(46, 66, 13, TYPE, BLACK, 'J.nr.:', 44)}${t(98, 67, 21, TYPE, BLACK, '0718/2006', 106, 'font-weight="bold"')}${t(46, 87, 13, TYPE, BLACK, 'Vedr.: KJÆR, Lotte', 150)}
  ${t(46, 118, 20, HAND, '#1f3f9a', 'Hvem gav ordren til', 168)}${t(46, 142, 20, HAND, '#1f3f9a', 'at stoppe?', 92)}<path d="M66 147q36 -4 70 0M68 151q30 -4 64 0" stroke="${RED}" stroke-width="2" fill="none"/>${t(46, 168, 17, HAND, RED, '→ Bestil sagen i arkivet!', 186)}
  <g transform="translate(206 92) rotate(-16)" opacity=".5" stroke="#2c4f7c" fill="none"><circle r="26" stroke-width="2"/><circle r="21" stroke-width=".8"/>${t(-16, 4, 11, SANS, '#2c4f7c', 'ARKIV', 32, 'stroke="none" font-weight="bold"')}</g><circle cx="20" cy="158" r="6" fill="#b08453" stroke="#c9ba8e" stroke-width="2"/>`, -2);

// ---------- 5a · surveillance-style photo of Torben + Maja's note ----------
const torben = wrap(252, 206, `
  <defs><linearGradient id="tbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6a72"/><stop offset="1" stop-color="#2d373c"/></linearGradient><linearGradient id="tbS" x1="0" x2="1"><stop offset="0" stop-color="#e2b698"/><stop offset="1" stop-color="#b07f60"/></linearGradient><clipPath id="tbC"><rect x="13" y="13" width="112" height="118"/></clipPath></defs>
  <g transform="rotate(-2 70 90)"><rect x="4" y="4" width="130" height="166" fill="#f8f5ec" stroke="#d6cfbd"/><g clip-path="url(#tbC)"><rect x="13" y="13" width="112" height="118" fill="url(#tbB)"/><g fill="#46535a"><rect x="13" y="24" width="34" height="80"/><rect x="92" y="34" width="36" height="72"/></g><g fill="#d9bd73" opacity=".85">${[[18, 32], [32, 32], [18, 50], [100, 44], [114, 44], [100, 62]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="10"/>`).join('')}</g>
    <path d="M22 134c2 -26 18 -34 32 -37h30c16 3 30 12 33 37z" fill="#5a4632"/><path d="M54 97l14 22 16 -22 -5 -5h-19z" fill="#e6e2d8"/><path d="M66 106l3 -4 4 4 3 24h-12z" fill="#7a2c2c"/><path d="M54 96l-12 12 22 26M84 96l12 12 -20 26" fill="#463624"/><path d="M42 108l22 26M96 108l-20 26" stroke="#2c2116" stroke-width="1.500"/>
    <path d="M59 82h21v14q-10 9 -21 0z" fill="#b88868"/><path d="M46 62c-2 -20 8 -30 23 -30s26 10 24 31c-1 18 -12 31 -23 31s-22 -13 -24 -32z" fill="url(#tbS)"/><path d="M45 62c-5 -22 7 -36 25 -36s29 12 24 36c-2 -8 -3 -13 -6 -17c-10 -6 -27 -5 -36 0c-4 4 -6 10 -7 17z" fill="#b8b0a0"/><path d="M50 40q8 -11 20 -11M56 45q10 -6 26 -2M90 42q4 8 3 16" stroke="#8d8678" stroke-width="1.500" fill="none"/><path d="M44 62q-4 2 -1 9l4 4M94 62q4 2 1 9l-4 4" fill="#c9987a"/>
    <path d="M52 56q7 -4 12 0M75 56q6 -4 12 0" stroke="#8d8678" stroke-width="3" fill="none"/><g fill="#dfe9ee55" stroke="#22262a" stroke-width="1.800"><rect x="50" y="59" width="16" height="11" rx="3"/><rect x="73" y="59" width="16" height="11" rx="3"/><path d="M66 63h7M50 62l-5 -1M89 62l5 -1"/></g><circle cx="58" cy="65" r="1.800"/><circle cx="81" cy="65" r="1.800"/><path d="M70 64q-5 10 -4 12q3 3 8 0" stroke="#946548" stroke-width="1.500" fill="none"/><path d="M58 84q11 -4 23 0q-4 -7 -12 -5q-8 -2 -11 5z" fill="#a39c8c"/><path d="M62 87q7 -2 14 0" stroke="#7d4438" stroke-width="1.600" fill="none"/><path d="M52 74q-1 5 2 9M87 74q1 5 -2 9M56 50q12 -3 26 0" stroke="#a87858" fill="none"/>
    <path d="M13 13h46L13 90z" fill="#fff" opacity=".1"/><g fill="none" stroke="#fff" opacity=".0"/></g><rect x="13" y="13" width="112" height="118" fill="none" stroke="#0004"/>${t(16, 149, 15, HAND, INK, 'Torben Kjær', 88)}${t(16, 164, 13, HAND, INK, 'Lottes stedfar', 78)}</g>
  <g transform="translate(112 62) rotate(3)"><polygon points="${torn(0, 0, 134, 134, 'bl', 9)}" fill="#fbf8ee"/><polygon points="${torn(0, 0, 134, 134, 'bl', 9)}" fill="none" stroke="#d3ccb8"/><g stroke="#a9c4da" stroke-width=".9">${[34, 55, 76, 97, 118].map((y) => `<path d="M4 ${y}H133"/>`).join('')}</g>
    ${t(10, 30, 18, HAND, RED, 'Fredag 27/11', 104, 'font-weight="bold"')}${[['Han vil kun mødes,', 116], ['hvor ingen kan se', 108], ['os sammen.', 70], ['I mørke.', 54]].map(([s, w], i) => t(10, 52 + i * 21, 15.5, HAND, INK, s, w)).join('')}<path d="M10 119q28 -4 56 0" stroke="${INK}" stroke-width="1.800" fill="none"/>${tape(66, 0, -4, 54)}</g>`, 1);

// ---------- 5b · parking ticket ----------
const ticket = wrap(150, 214, `
  <polygon points="${torn(6, 5, 138, 204, 'tb', 14)}" fill="#fbfaf4"/><polygon points="${torn(6, 5, 138, 204, 'tb', 14)}" fill="none" stroke="#cfcabb"/><g opacity=".5" stroke="#d3cfc2" fill="none"><path d="M6 70l60 14 78 -22M40 209l20 -80 84 40M6 150l54 -20"/></g><path d="M6 70l60 14 -6 46 -54 20z" fill="#00000008"/>
  <rect x="16" y="14" width="26" height="26" rx="4" fill="#1f5fae"/>${t(22, 35, 22, SANS, '#fff', 'P', 0, 'font-weight="bold"')}${t(48, 25, 12, SANS, '#222', 'SANDBY STRAND', 88, 'font-weight="bold"')}${t(48, 38, 11, SANS, '#222', 'P-pladsen', 50)}<path d="M14 47H136" stroke="#222" stroke-dasharray="4 2"/>
  ${t(16, 66, 15, TYPE, '#222', 'FREDAG', 56, 'font-weight="bold"')}${t(84, 66, 17, TYPE, '#222', '27/11', 50, 'font-weight="bold"')}
  ${t(16, 86, 10, SANS, '#444', 'ANKOMST')}${t(72, 91, 21, TYPE, '#111', '20:52', 62, 'font-weight="bold"')}${t(16, 112, 10, SANS, '#444', 'AFGANG')}${t(72, 117, 21, TYPE, '#111', '22:40', 62, 'font-weight="bold"')}
  <path d="M14 126H136" stroke="#222" stroke-dasharray="4 2"/>${t(16, 141, 11, TYPE, '#222', 'Betalt kontant', 80)}${t(104, 141, 11, TYPE, '#222', '24 kr', 30)}${t(16, 155, 10, TYPE, '#555', 'Automat 2 · Tak for besøget', 118)}
  <g fill="#111">${(() => { const r = rng(8); let x = 18, s = ''; while (x < 130) { const w = 1 + Math.floor(r() * 3); s += `<rect x="${x}" y="164" width="${w}" height="24"/>`; x += w + 1 + Math.floor(r() * 3); } return s; })()}</g>${t(32, 199, 9, TYPE, '#222', '0027 1126 2052 2', 84)}
  <path d="M6 96h138v8H6z" fill="#b9a6e0" opacity=".12"/>`, -3);

// ---------- 6a · empty cassette case ----------
const caseArt = wrap(256, 190, `
  <defs><linearGradient id="csG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eaf4f8" stop-opacity=".8"/><stop offset=".5" stop-color="#a9c0ca" stop-opacity=".45"/><stop offset="1" stop-color="#dcebf1" stop-opacity=".7"/></linearGradient><linearGradient id="csD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#343841"/><stop offset="1" stop-color="#1b1e24"/></linearGradient></defs>
  <path d="M14 88L30 8h196l16 80z" fill="url(#csG)" stroke="#eef6f9" stroke-width="2"/><path d="M36 14h184l11 58H25z" fill="#f6f0dc"/><path d="M25 72L36 14h184l11 58z" fill="none" stroke="#cabf9c"/>
  <g stroke="#b9cbd6" stroke-width=".9"><path d="M33 34H223M31 48H226M28 62H229"/></g>${t(44, 32, 15, HAND, INK, 'INTERVIEW – L.', 120, 'font-weight="bold"')}${t(42, 58, 20, HAND, RED, '(ORIGINAL)', 108, 'font-weight="bold"')}<rect x="180" y="20" width="34" height="11" fill="${RED}"/>${t(184, 29, 9, SANS, '#fff', 'SIDE A', 26, 'font-weight="bold"')}${t(176, 60, 10, SANS, '#6d6752', '60 min.', 36)}
  <path d="M30 8l34 0 -30 80h-20z" fill="#fff" opacity=".28"/><path d="M178 8l-10 22 14 12 -8 18 10 28M182 42l26 10M168 30l-22 6" stroke="#fff" stroke-width="1.600" fill="none" opacity=".9"/>
  <path d="M10 88h236v88q0 6 -6 6H16q-6 0 -6 -6z" fill="url(#csD)" stroke="#8fa0aa" stroke-width="2"/><path d="M22 98h212v72H22z" fill="#14161b" stroke="#454b55"/><path d="M22 98h212l-8 8H30v56l-8 8z" fill="#00000066"/><g fill="#8fa0aa"><rect x="14" y="83" width="18" height="10" rx="3"/><rect x="224" y="83" width="18" height="10" rx="3"/></g>
  ${[86, 170].map((x) => `<g transform="translate(${x} 134)"><circle r="17" fill="#22262e" stroke="#4d5460" stroke-width="2"/><circle r="8" fill="#383e49"/>${[0, 60, 120, 180, 240, 300].map((a) => `<rect x="-2" y="-13" width="4" height="7" fill="#6c7480" transform="rotate(${a})"/>`).join('')}</g>`).join('')}
  <path d="M42 112h172v46H42z" fill="none" stroke="#59616d" stroke-dasharray="5 4"/>${t(108, 141, 13, SANS, '#7f8894', '(tomt)', 38, 'font-style="italic"')}<path d="M16 92h60L30 176H16z" fill="#fff" opacity=".07"/><path d="M236 180l-24 -20" stroke="#cfdbe2" opacity=".7"/>`, 2);

// ---------- 6b · page torn out of a spiral notebook ----------
const notebook = wrap(226, 206, `
  <polygon points="${torn(5, 10, 216, 190, 'b', 23)}" fill="#fdfbf3"/><polygon points="${torn(5, 10, 216, 190, 'b', 23)}" fill="none" stroke="#d4cebb"/><g fill="#b08453">${Array.from({ length: 13 }, (_, i) => `<path d="M${13 + i * 16.200} 8v8a3.400 3.400 0 0 0 6.800 0v-8z"/>`).join('')}</g>
  <g stroke="#a9c4da" stroke-width=".9">${[46, 69, 92, 115, 138, 161, 184].map((y) => `<path d="M7 ${y}H219"/>`).join('')}</g><path d="M32 20V196" stroke="#dc8f8f"/>
  ${t(40, 42, 18, HAND, INK, 'Optagelsen', 92)}${t(140, 42, 20, HAND, RED, 'ER', 26, 'font-weight="bold"')}<path d="M138 47h30M139 50h28" stroke="${RED}" stroke-width="2"/>${t(40, 65, 18, HAND, INK, 'beviset.', 64)}
  ${t(40, 99, 18, HAND, INK, 'Lav en', 52)}${t(40, 122, 19, HAND, INK, 'SIKKERHEDSKOPI', 152, 'font-weight="bold"')}<path d="M38 92q80 -0 0 0" fill="none"/><path d="M40 127q76 -5 152 0" stroke="${INK}" stroke-width="1.800" fill="none"/>${t(40, 157, 18, HAND, INK, '– og gem den', 104)}${t(54, 183, 23, HAND, RED, 'IKKE', 58, 'font-weight="bold"')}${t(122, 182, 18, HAND, INK, 'her!', 34)}<path d="M50 170c10 -11 60 -10 68 2c5 12 -18 19 -40 17c-28 -2 -38 -12 -22 -20" fill="none" stroke="${RED}" stroke-width="2.400"/>
  <g transform="translate(184 66) rotate(18)" fill="none" stroke="${INK}" stroke-width="2"><rect x="-8" y="-18" width="16" height="26" rx="8" fill="#22293f22"/><path d="M-8 -9h16M-8 -2h16M-13 -2q0 15 13 15t13 -15M0 13v8M-8 21h16"/></g><g fill="none" stroke="${INK}" stroke-width="1.500"><path d="M202 48q5 8 2 17M208 43q8 12 3 26"/></g>${tape(22, 14, -38, 40)}`, -2);

export const CARD_ART = [[photo, witness], [party, calendar], [map, sticky], [stopped, index], [torben, ticket], [caseArt, notebook]];
