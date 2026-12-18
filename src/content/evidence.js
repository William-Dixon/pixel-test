// ✏️ The big, readable version of every find on the board ("Se nærmere", opened from boardscreen.js).
// One entry per find key (see items in board.js): (s) => { html, text }. s = the saved state.
// Nothing here may give away a puzzle she hasn't solved yet.
import { ITEMS } from './day2.js';
import { PHOTO } from './day2mini.js';
import { LEDGER, ORDER, kr } from './day8.js';
import { receiptKept } from './day13.js';
import { EPISODES } from './episodes.js';

const cal = (h, rows) => `<div class="ev-cal"><h3>${h}</h3>${rows.map(([d, t]) => `<div><b>${d}</b><span>${t}</span></div>`).join('')}</div>`;
const knit = Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<path d="M${488 + c * 12} ${300 + r * 10}l6 7l6 -7"/>`).join('')).join('');

const ART = {
  episodes: () => `<ol class="d14-eps ev">${EPISODES.map((t) => `<li>${t}</li>`).join('')}</ol>`,
  herning: () => `<div class="d14-ticket big"><b>DSB · Orange</b><div><span>Lør 14. november 2026</span></div><div><span>København H</span><b>07:34</b></div><div><span>Herning St.</span><b>10:41</b></div><hr><div><span>Retur: Herning St.</span><b>17:19</b></div><div><span>København H</span><b>20:26</b></div><small>1 voksen · Maja Lund · billetnr. 2261-0918</small></div>`,
  receipt: () => `<div class="d13-mini big">${receiptKept()}</div>`,
  calendar: () => `<div class="ev-pair">${cal('NOVEMBER 2026', [['Lør 21/11', '◯ S. 14'], ['Tir 24/11', '✚ 9:30'], ['Ons 25/11', '★ klip afs. 48'], ['Fre 27/11', '<s>visket ud</s>'], ['Søn 29/11', '☎ mor'], ['Man 30/11', '♪ Sofie 20']])}
    ${cal('DECEMBER 2026', [['Aftryk', '<mark>◯ T. 21 – Sandby</mark>'], ['Tir 1/12', '⚡ E.'], ['Ons 2/12', '★ afs. 48 UDE!!'], ['Lør 12/12', '♪ julefrokost']])}</div>
    <p class="ev-cap">★ optagelse · ◯ hemmeligt møde · ⚡ svær snak · ♪ fest · ✚ læge · ☎ ring til</p>`,

  desk: () => `<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="#2b3444"/><rect y="110" width="600" height="190" fill="#4a3526"/><rect y="110" width="600" height="8" fill="#664a34"/>
    <path d="M0 170h600M0 235h600" stroke="#422e20" stroke-width="3"/>
    <rect x="120" y="140" width="230" height="130" rx="6" fill="#5b4330" stroke="#e7e2d4" stroke-width="3" stroke-dasharray="10 8"/><text x="235" y="198" text-anchor="middle" font-size="26" fill="#e7e2d4">Her stod laptoppen</text><text x="235" y="226" text-anchor="middle" font-size="20" fill="#c9b79d">(rent felt i støvet)</text>
    <rect x="480" y="22" width="60" height="64" rx="8" fill="#d8dce2"/><circle cx="499" cy="54" r="5" fill="#333"/><circle cx="521" cy="54" r="5" fill="#333"/>
    <path d="M510 60V150" stroke="#111" stroke-width="7"/><rect x="474" y="145" width="72" height="42" rx="6" fill="#16181e"/><path d="M474 168C420 168 430 250 372 232" fill="none" stroke="#111" stroke-width="6"/><rect x="354" y="222" width="22" height="14" rx="3" fill="#c9cdd3"/></svg>`,

  coats: () => `<svg viewBox="0 0 600 280"><rect width="600" height="280" fill="#202838"/>
    <circle cx="130" cy="110" r="52" fill="none" stroke="#d9b44a" stroke-width="24"/><circle cx="130" cy="110" r="61" fill="none" stroke="#f2d98a" stroke-width="3"/>
    <rect x="186" y="97" width="340" height="28" fill="#d9b44a"/><rect x="186" y="97" width="340" height="6" fill="#f2d98a"/><rect x="186" y="119" width="340" height="6" fill="#a8842c"/>
    ${[2, 4, 1, 3, 3].map((d, i) => `<rect x="${260 + i * 52}" y="125" width="26" height="${d * 15}" fill="#d9b44a"/>`).join('')}
    <path d="M110 158q-10 20 0 38" fill="none" stroke="#c9cdd3" stroke-width="4"/><path d="M60 196h110v66h-110z" fill="#ece4cf"/><circle cx="110" cy="206" r="5" fill="#202838"/><text x="115" y="254" text-anchor="middle" font-size="52" fill="#1b1d24">K</text></svg>`,

  shelf: () => `<div class="ev-news"><small>SJÆLLANDSKE · JULI 2006</small><h3>LOTTE (17): EFTERSØGNING INDSTILLET</h3>
    <p>Eftersøgningen af 17-årige Lotte Kjær fra Næstved blev i går indstillet. Ingen ved, <u>hvem</u> der så hende sidst, efter at hun cyklede hjem fra sommerfesten ved Sandby Strand natten til lørdag.</p>
    <p>Hundepatruljer og frivillige <u>gav</u> alt, hvad de havde – men kun langs vandet. Efter <mark>tre døgn</mark> kom <u>ordren</u> om at stoppe. »Vi har ingen spor, der peger andre steder hen,« siger politiet. Familien forstår det ikke: »Det er alt for tidligt.«</p></div>
    <div class="ev-polaroid"><svg viewBox="0 0 136 100" shape-rendering="crispEdges"><rect width="136" height="100" fill="#8fb0cc"/><rect y="72" width="136" height="28" fill="#5c8a54"/>
      <rect x="58" y="54" width="20" height="28" fill="#c75a5a"/><rect x="59" y="82" width="7" height="14" fill="#33415e"/><rect x="70" y="82" width="7" height="14" fill="#33415e"/><rect x="60" y="36" width="16" height="18" fill="#e3b48f"/><rect x="58" y="32" width="20" height="8" fill="#6b4a2e"/><rect x="56" y="36" width="4" height="22" fill="#6b4a2e"/><rect x="76" y="36" width="4" height="22" fill="#6b4a2e"/><rect x="64" y="43" width="2" height="2" fill="#222"/><rect x="71" y="43" width="2" height="2" fill="#222"/><rect x="65" y="49" width="6" height="2" fill="#a0453f"/>
      <rect x="60" y="18" width="16" height="14" fill="#f2c76b"/><rect x="52" y="30" width="7" height="14" fill="#33415e"/><rect x="77" y="30" width="7" height="14" fill="#33415e"/><rect x="62" y="6" width="12" height="12" fill="#e9c09b"/><rect x="61" y="3" width="14" height="5" fill="#d9a441"/><rect x="65" y="11" width="2" height="2" fill="#222"/><rect x="70" y="11" width="2" height="2" fill="#222"/><rect x="66" y="15" width="5" height="1" fill="#a0453f"/></svg><span>Lotte &amp; Maja, Næstved 2005</span></div>`,

  night: () => `<svg viewBox="0 0 600 380"><rect width="600" height="380" fill="#f6f2e6"/><path d="M0 127H600M0 253H600" stroke="#d3c9ad" stroke-width="3"/>
    <g font-family="Georgia, serif" font-style="italic" font-size="33" fill="#1d2a4a"><text x="36" y="72">Lad de døde hvile.</text><text x="36" y="168">Stop afsnit 48, ellers kommer du</text><text x="36" y="212">til at fortryde det.</text><text x="36" y="306">Sidste advarsel. Vær klog.</text></g>
    <path d="M330 120C370 106 400 138 440 122S500 116 530 132" fill="none" stroke="#85858b" stroke-width="2.5"/><g fill="none" stroke="#a6977a" stroke-width="2">${knit}</g><circle cx="423" cy="304" r="5" fill="#1d2a4a"/><path d="M423 304l12 -5M423 304l7 10M423 304l-5 11" stroke="#1d2a4a" stroke-width="1.5"/>
    <g font-size="20" fill="#a02a22"><text x="536" y="102" text-anchor="end">gråt hår</text><text x="400" y="346" text-anchor="end">blækklat: fyldepen</text><path d="M404 338L420 314" stroke="#a02a22" stroke-width="2"/><text x="590" y="372" text-anchor="end">mønster: uldhandsker</text></g></svg>`,

  table: () => `<div class="ev-pair"><div class="ev-bizcard"><small>FORSIDE</small><b>TORBEN KJÆR</b><span>Kjær Ejendomme · Næstved</span><span>tlf. 55 72 18 40</span></div><div class="ev-bizcard"><small>BAGSIDE</small><i>Sandby Strand,<br>fre. kl. 21<br>– kom alene</i></div></div>`,

  dresser: () => `<div class="ev-photo">${PHOTO}<svg class="tear" viewBox="0 0 200 150" preserveAspectRatio="none"><path d="M0 38L38 42L80 34L122 43L160 35L200 40M0 76L42 71L78 80L120 72L162 79L200 74M0 112L38 117L82 108L118 116L158 110L200 115M40 0L38 42L42 71L38 117L43 150M81 0L80 34L78 80L82 108L79 150M120 0L122 43L120 72L118 116L122 150M161 0L160 35L162 79L158 110L161 150" fill="none" stroke="#fff" stroke-width="1.6"/></svg></div>
    <div class="ev-hand"><small>Bagsiden</small>E. – vi bliver nødt til at snakke.<br>Du lover og lover.<br>Jeg kan ikke blive ved sådan her.</div>`,

  sofa: () => `<div class="ev-script"><h3>AFSNIT 48 · "Sandheden om Sandby"</h3><small>side 10</small><p>… En kilde, ingen nogensinde har afhørt. Hendes stemme er det vigtigste, du kommer til at høre i aften. For …</p></div>
    <div class="ev-hand card"><small>Side 11 er revet af. Aftryk på papbagsiden:</small>… hvem gav ordren om at stoppe eftersøgningen efter tre døgn? Han ved mere, end han si–</div>`,

  tape: () => `<svg viewBox="0 0 600 380"><rect width="600" height="380" fill="#202838"/><rect x="40" y="20" width="520" height="340" rx="18" fill="#2d323c" stroke="#4a5160" stroke-width="4"/><rect x="75" y="50" width="450" height="200" rx="8" fill="#f1ead2"/><rect x="75" y="50" width="450" height="14" fill="#c0453f"/>
    <g class="pen" font-size="29" fill="#1c2f7a" text-anchor="middle"><text x="300" y="100">TIL DIG, DER FIK VÆGGEN</text><text x="300" y="134">TIL AT HÆNGE SAMMEN</text></g>
    <rect x="165" y="158" width="270" height="76" rx="38" fill="#15181e"/>${[210, 390].map((x) => `<circle cx="${x}" cy="196" r="28" fill="#e7e2d4"/><circle cx="${x}" cy="196" r="13" fill="#15181e"/><path d="M${x} 168v14M${x} 224v-14M${x - 28} 196h14M${x + 28} 196h-14" stroke="#15181e" stroke-width="5"/>`).join('')}
    <path d="M140 360l20 -70h280l20 70z" fill="#23272f" stroke="#4a5160" stroke-width="3"/><circle cx="205" cy="325" r="9" fill="#111"/><circle cx="395" cy="325" r="9" fill="#111"/></svg>`,

  carbon: (s) => {
    const ok = s.flags.d8_carbon || s.solved[8];
    return `<svg viewBox="0 0 440 280"><rect width="440" height="280" fill="${ok ? '#4964b8' : '#141a38'}"/><path d="M0 92H440M150 0V280M300 0V280" stroke="${ok ? '#4059a8' : '#1d2650'}" stroke-width="2"/>
      <g ${ok ? '' : 'transform="translate(0 280) scale(1 -1)" opacity=".05"'} font-family="'Courier New', monospace" font-weight="bold" fill="#eef3ff">${ORDER.map(([y, t, z]) => `<text x="26" y="${y}" font-size="${z - 2}" style="white-space:pre">${t}</text>`).join('')}
      <text x="26" y="256" font-size="17">e.f.</text><path d="M72 254q10 -22 16 -4t12 -8t14 8q10 -20 18 -2t30 -6" fill="none" stroke="#eef3ff" stroke-width="2.4"/><text x="200" y="256" font-size="17">tjenestenr. 4471</text></g></svg>`;
  },

  band: () => `<svg viewBox="0 0 600 260"><rect width="600" height="260" fill="#202838"/><g transform="rotate(-4 300 130)"><rect x="50" y="70" width="500" height="120" fill="#e3d6b4"/><rect x="50" y="70" width="500" height="16" fill="#3f6b8a"/><rect x="50" y="174" width="500" height="16" fill="#3f6b8a"/><path d="M180 86q12 40 -4 88M420 86q-10 50 6 88" stroke="#b8a780" stroke-width="3" fill="none"/><g font-family="'Courier New', monospace" font-weight="bold" text-anchor="middle" fill="#22262e"><text x="300" y="118" font-size="26">NÆSTVED POLITI · KOSTERLAGER</text><text x="300" y="158" font-size="30">50.000 KR.</text></g><g fill="#6b5237" opacity=".6"><circle cx="90" cy="110" r="14"/><circle cx="500" cy="150" r="20"/><circle cx="470" cy="100" r="7"/></g></g></svg>`,
  helmet: () => `<svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#202838"/><path d="M110 210Q120 70 300 64Q480 70 490 210Z" fill="#c8302c"/><path d="M110 210Q300 250 490 210L484 232Q300 270 116 232Z" fill="#8f1d1d"/><g fill="#541012"><path d="M190 110q-30 40 -30 84h26q0 -50 26 -92zM280 80h40v112h-40zM410 110q30 40 30 84h-26q0 -50 -26 -92z"/></g><path d="M150 236L230 320M450 236L370 320" stroke="#15171c" stroke-width="10"/><rect x="225" y="208" width="150" height="34" fill="#f1ead2"/><text x="300" y="233" text-anchor="middle" font-size="26" fill="#1c2f7a" class="pen">LOTTE K.</text><g fill="#5b4a3a" opacity=".75"><circle cx="150" cy="180" r="16"/><circle cx="380" cy="90" r="10"/><circle cx="455" cy="196" r="20"/></g></svg>`,

  wool: () => `<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="#202838"/><path d="M0 90H600M0 210H600" stroke="#55585f" stroke-width="6"/><g stroke="#55585f" stroke-width="5"><path d="M280 76l20 28M300 76l-20 28M420 196l20 28M440 196l-20 28"/></g><path d="M220 150q20-60 80-34q50-40 90 8q40 20 8 60q-30 30-80 10q-50 26-90-8q-40-10-8-36z" fill="#9a9da4"/><path d="M250 140q30 20 60 0M300 170q30 14 60-4M270 196q20 8 40 0" stroke="#7d8088" stroke-width="5" fill="none"/><path d="M300 116l-10-26" stroke="#9a9da4" stroke-width="4"/></svg>`,

  diary: () => `<svg viewBox="0 0 600 320"><rect width="600" height="320" fill="#202838"/><g transform="rotate(-3 300 160)"><rect x="170" y="30" width="260" height="260" fill="#2c4e8a"/><rect x="170" y="30" width="22" height="260" fill="#1c335c"/><rect x="225" y="70" width="170" height="64" fill="#e9e3d0"/><text x="310" y="98" text-anchor="middle" font-size="26" fill="#1c2f7a" class="pen">Lotte K.</text><text x="310" y="124" text-anchor="middle" font-size="20" fill="#1c2f7a" class="pen">sommer 2006</text><text x="310" y="200" text-anchor="middle" font-size="34" fill="#e9e3d0" class="pen">PRIVAT!!!</text><g stroke="#e9e3d0" stroke-width="3" fill="none"><path d="M240 240h18v18h-18zM270 240l9 18 9-18M300 258v-18h18M330 240h18v18"/></g></g></svg>`,

  kucard: () => `<div class="d16-card"><div class="d16-ku">KØBENHAVNS UNIVERSITET</div><div class="d16-card-b"><div class="d16-face"></div><div><b>Maja Sander Lund</b><br>Studerende · Det Humanistiske Fakultet<br>Søndre Campus, Amager<br>Studienr. <b>kxm417</b><br><small>Gyldigt til 31-08-2019</small></div></div></div>`,
  vante: () => `<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="#202838"/><g transform="rotate(-8 300 150)"><path d="M230 70h150v150h-150z" fill="#4f7a4a"/><path d="M170 120q-30 10 -20 50q10 30 80 30v-80z" fill="#4f7a4a"/><rect x="230" y="210" width="150" height="40" fill="#d9d4c4"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M240 ${90 + i * 26}h130" stroke="#3d6239" stroke-width="4"/>`).join('')}<text x="330" y="120" font-size="40" fill="#e9e3d0" class="pen">M</text></g></svg>`,
  optag: () => `<div class="d18-evrec"><div class="d18-term-h">interview_L · 6 filer · 29:49</div><p><b>L.:</b> Jeg hedder Lotte.</p><p class="d18-sfx">[pause · fem sekunder]</p><p><b>L.:</b> Jeg lever.</p><p class="d18-sfx">…</p><p><b>Maja:</b> Jeg tror, jeg ved, hvem manden er. Han var chef dengang. Han hed —</p><p class="d18-sfx">[STØJ · filen er beskadiget]</p></div>`,
  udskriv: () => `<div class="d18-letter"><div class="d18-lh"><b>NÆSTVED SYGEHUS</b><span>Ortopædkirurgisk Afdeling</span></div><p><b>Patient:</b> Poul Rask, 71 år</p><table><tr><td>Indlagt</td><td><b>28.11.2026</b> kl. 14:10</td></tr><tr><td>Operation</td><td>29.11.2026 · ny hofte</td></tr><tr><td>Udskrevet</td><td><b>03.12.2026</b> kl. 11:30</td></tr></table><p>To albuestokke i 6 uger. Må ikke køre bil.</p><p class="d18-hand">Natten 30/11–1/12: ringet på klokken kl. 23:30 og 01:15. – Bente</p></div>`,
  usb: () => `<svg viewBox="0 0 600 260"><rect width="600" height="260" fill="#202838"/><rect x="150" y="100" width="230" height="60" rx="8" fill="#16171c"/><rect x="380" y="110" width="70" height="40" fill="#c9cdd3"/><rect x="395" y="122" width="12" height="10" fill="#5c6066"/><rect x="420" y="122" width="12" height="10" fill="#5c6066"/><rect x="200" y="104" width="60" height="52" fill="#e9e3d0" transform="rotate(-4 230 130)"/><text x="230" y="146" text-anchor="middle" font-size="40" fill="#1c2f7a" class="pen">L</text></svg>`,

  // the three pages; the arrows are wired up in boardscreen.js
  ledger: (s) => `${LEDGER.map((pg, n) => `<div class="d8-book" data-page ${n ? 'hidden' : ''}><div class="d8-pg">Side ${pg.p}</div><table><tr><th>Dato</th><th>Tekst</th><th>Ind</th><th>Ud</th><th>I kassen</th></tr>${pg.rows.map((r, i) => `<tr class="${s.solved[8] && n === 2 && !i ? 'bad' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${kr(r[2])}</td><td>${kr(r[3])}</td><td>${kr(r[4])}</td></tr>`).join('')}</table></div>`).join('')}
    <div class="ev-pages"><button class="btn small ghost" data-turn="-1">◀ Bladr</button><button class="btn small ghost" data-turn="1">Bladr ▶</button></div>`,
};

const TEXT = {
  episodes: () => 'Fra Majas laptop: titlerne på alle 48 afsnit af "Kolde Spor", fra "Pigen fra mosen" (2021) til "Sandheden om Sandby", der aldrig udkom.',
  herning: () => 'En e-billet i Majas mail. <b>Lørdag 14/11 kørte hun til Herning og hjem igen samme aften.</b> Til Sofie sagde hun, at hun skulle "møde en, der ikke findes".',
  receipt: (s) => (s.solved[13] ? 'Fra dørlommen i Emils bil. Ringen er købt hos Bodil Guldsmed kl. 22:40 – og graveret 23:41–23:52, mens Maja satte sig ind i Volvoen. <b>Emils alibi holder.</b>' : 'Fra dørlommen i Emils bil, revet i stykker og samlet igen. To stykker er væk under en kaffeplet. <b>30.11 kl. 22:40 · ordre 2611 · en ring, str. 54, med gravering.</b>'),
  diary: (s) => (s.solved[11] || s.flags.d11_p3 ? 'Lottes dagbog, knækket med hendes egen nøgle. <b>8/7: "En mand i uniform gravede et hul ved laden og lagde en taske ned i det."</b> 14/7: "I morgen er der fest på stranden. På vejen hjem cykler jeg forbi laden og ser efter, hvad der er i tasken." Resten af bogen er tom.' : 'Lottes dagbog fra sommeren 2006. Torben gav den til Maja, og hun gemte den i strandhus 15. <b>Siderne er skrevet med små tegn i stedet for bogstaver. Lotte skrev i kode.</b>'),
  kucard: () => 'Majas studiekort fra Københavns Universitet, fundet i kassen mærket "KU" i hendes kælder. <b>Studienummer kxm417.</b>',
  vante: () => 'Maja glemte den i studiebiblioteket onsdag 25/11. Bibliotekaren Niels Ploug havde gemt den i hittegodskassen. Den dufter af lavendel og te.',
  optag: () => 'Majas optagelse fra lørdag 14/11, låst op og sat sammen i Kaspers kælder. Lotte Kjær lever. Navnet på manden er gået tabt i støj.',
  udskriv: () => 'Poul Rasks udskrivningsbrev fra Næstved Sygehus. Han lå på sygehuset, da Maja forsvandt.',
  usb: (s) => (s.solved[18] ? 'Kopien af "Interview – L." fra lånelommen i "Ét spørgsmål mere".' : 'Fra lånelommen i "Ét spørgsmål mere", gemt bag reolen ved vinduet. Seks lydfiler, alle krypteret. <b>Kun Kasper må åbne det.</b>'),
  wool: () => 'En dusk grå uld, der sad fast i pigtråden, hvor fodsporene gik over hegnet ved laden. <b>Samme slags grå uldfibre som på trusselsbrevet og ved kældervinduet på Lærkevej.</b>',
  band: () => 'Den slags papirbånd, politiet satte om beslaglagte penge. Det lå gravet ned under laden. <b>De 400.000 kr. fra kosterlageret har ligget her.</b>',
  helmet: () => 'Lotte havde den på, da hun cyklede hjem fra Sandby Strand natten til den 15. juli 2006. <b>Den lå under laden, gravet ned i det samme hul som pengene.</b>',
  tape: (s) => (s.solved[7] ? 'På båndet siger Maja: <i>"Det er Maja. Hvis du hører det her, så er jeg ikke nået hjem. Originalen er nok væk nu. Men der findes en kopi. <b>Den ligger, hvor jeg lærte at stille spørgsmål.</b> Jeg ved ikke, hvem du er. Men hvad du end gør – så stol ikke på –"</i> Klik.' : 'Et kassettebånd med Majas skrift på etiketten. Det skal afspilles i en båndoptager.'),
  carbon: (s) => (s.flags.d8_carbon || s.solved[8] ? 'Ordren, der stoppede eftersøgningen af Lotte. Den er dateret <b>19. juli 2006</b>.' : 'Et blåsort ark karbonpapir. Der står noget på det, men skriften vender forkert og er næsten usynlig. <b>Det kræver et meget stærkt lys.</b>'),
  ledger: (s) => (s.solved[8] ? 'Side 15 slutter med 1.276.250 kr., men side 16 begynder med 876.250 kr. <b>400.000 kr. er forsvundet.</b>' : 'Regnskabet over de penge, politiet passede på i 2006. Passer alle tallene?'),
};

export function closeUp(key, s) {
  if (!ART[key]) return null;
  return { html: ART[key](s), text: TEXT[key] ? TEXT[key](s) : ITEMS[key].text };
}
