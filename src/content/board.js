// ✏️ The investigation board: who is on it, what we know about them, and which
// finds are connected to them. Everything appears only once the player has learned it.
//
// show / facts[].when / items[].when are functions of the saved state (s):
//   solved(s, 1)  → day 1 is solved      f(s, 'd2_calendar') → a flag is set
// portrait: a key from PEOPLE in art.js, or null for someone whose identity we don't know yet.
// items: finds from a day's script (e.g. day 2's ITEMS / PICS).
import * as day2 from './day2.js';
import { state } from '../state.js';

const solved = (s, d) => !!s.solved[d];
const f = (s, k) => !!s.flags[k];
// key: what a day script sees when she takes the item out (useEvidence in dayN.js)
const NOT_A_THING = ['desk']; // finds that can't be held (an empty space)
const find = (day, key, title = day2.ITEMS[key].title) => ({ day: 2, key, title, hold: !NOT_A_THING.includes(key), pic: day2.PICS[key], when: (s) => f(s, `d2_${key}`) || solved(s, 2) });

// day 7: the hidden cassette
const TAPE = { day: 7, key: 'tape', title: 'Majas sidste bånd', hold: true, when: (s) => f(s, 'd7_wall') || solved(s, 7),
  pic: '<svg class="find-img" viewBox="0 0 80 50" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="50" fill="#141a26"/><rect x="14" y="8" width="52" height="34" fill="#20242c"/><rect x="18" y="11" width="44" height="10" fill="#f1ead2"/><rect x="21" y="14" width="34" height="1" fill="#22293f"/><rect x="21" y="17" width="26" height="1" fill="#22293f"/><rect x="24" y="24" width="32" height="10" fill="#3a3f4a"/><rect x="27" y="26" width="6" height="6" fill="#c9cdd3"/><rect x="47" y="26" width="6" height="6" fill="#c9cdd3"/><rect x="26" y="38" width="28" height="4" fill="#3a3f4a"/></svg>' };

const D8 = (body) => `<svg class="find-img" viewBox="0 0 80 50" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="50" fill="#141a26"/>${body}</svg>`;
// day 8: what was left in the suitcase
const CARBON = { day: 8, key: 'carbon', title: 'Karbonpapir fra 2006', hold: true, when: (s) => f(s, 'd8_s3') || solved(s, 8),
  pic: D8('<rect x="22" y="4" width="36" height="42" fill="#22306a"/><path d="M27 12h22M27 18h26M27 24h18M27 34h24" stroke="#5f78c8" stroke-width="2"/>') };
const LEDGER = { day: 8, key: 'ledger', title: 'Kosterprotokollen 2006', hold: true, when: (s) => f(s, 'd8_s3') || solved(s, 8),
  pic: D8('<rect x="18" y="5" width="44" height="40" fill="#5a2a24"/><rect x="18" y="5" width="6" height="40" fill="#3f1c18"/><rect x="31" y="13" width="24" height="12" fill="#f1ead2"/><path d="M34 17h18M34 21h12" stroke="#3a2a1e"/>') };

// day 9: buried under the barn
const BAND = { day: 9, key: 'band', title: 'Pengebånd fra politiet', hold: true, when: (s) => f(s, 'd9_helmet') || solved(s, 9),
  pic: D8('<rect x="10" y="18" width="60" height="14" fill="#e3d6b4"/><rect x="10" y="18" width="60" height="3" fill="#3f6b8a"/><rect x="10" y="29" width="60" height="3" fill="#3f6b8a"/><rect x="28" y="23" width="24" height="4" fill="#22262e"/>') };
const HELMET = { day: 9, key: 'helmet', title: 'Lottes røde cykelhjelm', hold: true, when: (s) => f(s, 'd9_helmet') || solved(s, 9),
  pic: D8('<rect x="24" y="12" width="32" height="6" fill="#d8322c"/><rect x="18" y="18" width="44" height="14" fill="#c0282a"/><rect x="28" y="16" width="4" height="12" fill="#5a1214"/><rect x="38" y="14" width="4" height="14" fill="#5a1214"/><rect x="48" y="16" width="4" height="12" fill="#5a1214"/><rect x="24" y="32" width="2" height="10" fill="#222"/><rect x="54" y="32" width="2" height="10" fill="#222"/>') };

// day 13: the receipt from Emil's car (two pieces lost to coffee)
const RECEIPT = { day: 13, key: 'receipt', title: 'Kvitteringen fra Emils bil', hold: true, when: (s) => f(s, 'd13_jig') || solved(s, 13),
  pic: D8('<rect x="27" y="4" width="26" height="42" fill="#f8f4ea"/><rect x="27" y="4" width="13" height="7" fill="#5a3a22"/><path d="M31 15h18M31 20h14M31 26h18M31 31h12" stroke="#8a7a5a"/><rect x="40" y="35" width="13" height="7" fill="#5a3a22"/>') };
// day 14: from Maja's laptop (found in Sofie's oven)
const EPISODES = { day: 14, key: 'episodes', title: 'Alle 48 afsnit af "Kolde Spor"', hold: true, when: (s) => f(s, 'd14_j2') || solved(s, 14),
  pic: D8('<rect x="24" y="4" width="32" height="42" fill="#f8f4ea"/><path d="M28 10h4M34 10h18M28 15h4M34 15h14M28 20h4M34 20h16M28 25h4M34 25h12M28 30h4M34 30h18M28 35h4M34 35h10M28 40h4M34 40h15" stroke="#8a7a5a"/>') };
const HERNING = { day: 14, key: 'herning', title: 'Majas togbillet til Herning', hold: true, when: (s) => f(s, 'd14_j3') || solved(s, 14),
  pic: D8('<rect x="10" y="12" width="60" height="26" fill="#f8f4ea"/><rect x="10" y="12" width="60" height="6" fill="#e8742a"/><path d="M15 24h22M15 29h16M15 34h26" stroke="#8a7a5a"/><rect x="52" y="24" width="12" height="10" fill="#22262e"/>') };
// day 16: from Maja's study box ("KU") · day 17: from the study library
const KUCARD = { day: 16, key: 'kucard', title: 'Majas studiekort (KU)', hold: true, when: (s) => f(s, 'd16_box') || solved(s, 16),
  pic: D8('<rect x="14" y="10" width="52" height="32" fill="#f6f2e6"/><rect x="14" y="10" width="52" height="7" fill="#901a1e"/><rect x="18" y="21" width="12" height="15" fill="#c75a5a"/><rect x="18" y="21" width="12" height="5" fill="#2a1a14"/><path d="M35 24h24M35 29h18M35 34h22" stroke="#8a7a5a" stroke-width="2"/>') };
const VANTE = { day: 17, key: 'vante', title: 'Majas grønne vante', hold: true, when: (s) => f(s, 'd17_vante') || solved(s, 17),
  pic: D8('<rect x="26" y="14" width="24" height="26" fill="#4f7a4a"/><rect x="18" y="20" width="10" height="12" fill="#4f7a4a"/><rect x="26" y="36" width="24" height="6" fill="#d9d4c4"/><path d="M30 20h16M30 26h16M30 32h16" stroke="#3d6239" stroke-width="2"/><rect x="40" y="16" width="5" height="5" fill="#e9e3d0"/>') };
const USB = { day: 17, key: 'usb', title: 'USB-stik "L" fra lånelommen', hold: true, when: (s) => f(s, 'd17_usb') || solved(s, 17),
  pic: D8('<rect x="18" y="19" width="34" height="12" fill="#16171c"/><rect x="52" y="21" width="12" height="8" fill="#c9cdd3"/><rect x="55" y="23" width="2" height="2" fill="#5c6066"/><rect x="59" y="23" width="2" height="2" fill="#5c6066"/><rect x="26" y="20" width="10" height="10" fill="#e9e3d0"/><path d="M29 22v6h5" stroke="#1c2f7a" stroke-width="2" fill="none"/>') };
// day 18: the recording from the USB stick, and Rask's discharge letter
const OPTAG = { day: 18, key: 'optag', title: 'Optagelsen "Interview – L."', when: (s) => f(s, 'd18_lotte') || solved(s, 18),
  pic: D8('<rect x="8" y="14" width="64" height="22" fill="#0f2742"/><path d="M10 25h4l3-7 4 14 4-10 3 6 4-9 4 12 3-8 4 5 4-3 3 4 4-6 3 3h6" stroke="#7ac8f0" stroke-width="2" fill="none"/>') };
const UDSKRIV = { day: 18, key: 'udskriv', title: 'Rasks udskrivningsbrev', when: (s) => f(s, 'd18_papir') || solved(s, 18),
  pic: D8('<rect x="18" y="8" width="44" height="34" fill="#f8f4ea"/><rect x="18" y="8" width="44" height="6" fill="#1f4fa0"/><path d="M23 20h30M23 25h24M23 30h28M23 35h16" stroke="#8a7a5a"/>') };
const DIARY = { day: 10, key: 'diary', title: 'Lottes dagbog (i kode)', hold: true, when: (s) => f(s, 'd10_diary') || solved(s, 10),
  pic: D8('<rect x="22" y="8" width="36" height="38" fill="#2c4e8a"/><rect x="22" y="8" width="4" height="38" fill="#1c335c"/><rect x="30" y="16" width="22" height="8" fill="#e9e3d0"/><path d="M32 30h4M38 30h3M44 30h5M32 36h6M41 36h4" stroke="#e9e3d0" stroke-width="2"/>') };
const WOOL = { day: 9, key: 'wool', title: 'Grå uld fra hegnet', hold: true, when: (s) => f(s, 'd9_wool') || solved(s, 9),
  pic: D8('<path d="M22 30q6-14 18-8q10-10 18 2q8 4 2 12q-6 6-16 2q-10 6-18-2q-8-2-4-6z" fill="#9a9da4"/><path d="M30 26q6 4 12 0M40 32q6 3 12-1" stroke="#7d8088" stroke-width="2" fill="none"/><path d="M8 18h64M8 34h64" stroke="#55585f" stroke-width="2"/>') };

// day 20: Lotte's identikit · day 21: from Henrik's house in Glostrup
const FANTOM = { day: 20, key: 'fantom', title: 'Lottes fantomtegning (+20 år)', when: (s) => f(s, 'd20_aeldet') || solved(s, 20),
  pic: D8('<rect x="26" y="4" width="28" height="42" fill="#e9e6dc"/><rect x="31" y="12" width="18" height="26" rx="8" fill="#e6b892"/><rect x="30" y="9" width="20" height="6" fill="#b4b4ba"/><rect x="34" y="21" width="4" height="2" fill="#5a4a3a"/><rect x="42" y="21" width="4" height="2" fill="#5a4a3a"/><rect x="43" y="18" width="1" height="5" fill="#f4e6dc"/><rect x="37" y="31" width="6" height="1" fill="#8a5a4a"/><rect x="28" y="38" width="24" height="8" fill="#5b6470"/>') };
const SIM = { day: 21, key: 'sim', title: 'SIM-rammen fra Henriks skuffe', hold: true, when: (s) => f(s, 'd21_k_sim') || solved(s, 21),
  pic: D8('<rect x="16" y="12" width="48" height="28" rx="3" fill="#f4f1ea"/><rect x="16" y="12" width="48" height="7" fill="#1f4fa0"/><rect x="44" y="24" width="12" height="10" rx="2" fill="#141a26"/><path d="M21 27h18M21 32h14" stroke="#8a7a5a"/>') };
const KVIT = { day: 21, key: 'kvit', title: 'Kvittering · Netto 29/11', hold: true, when: (s) => f(s, 'd21_kvit') || solved(s, 21),
  pic: D8('<rect x="28" y="4" width="24" height="42" fill="#f8f4ea"/><path d="M32 10h16M32 15h12M32 20h16M32 25h14M32 30h16M32 35h10" stroke="#8a7a5a"/><rect x="32" y="39" width="16" height="3" fill="#2a2a30"/>') };
const SOMMERHUS = { day: 21, key: 'sommerhus', title: '"Birthe Holst, sommerhuset 1989"', hold: true, when: (s) => f(s, 'd21_k_foto') || solved(s, 21),
  pic: D8('<rect x="14" y="8" width="52" height="36" fill="#e9dcc0"/><rect x="17" y="11" width="46" height="26" fill="#9ec4dc"/><rect x="17" y="30" width="46" height="7" fill="#5a8aa8"/><rect x="24" y="22" width="14" height="9" fill="#a8382c"/><path d="M22 23l9-6 9 6z" fill="#3a3a40"/><rect x="48" y="15" width="1" height="15" fill="#f4f1ea"/><rect x="49" y="15" width="6" height="4" fill="#c4232b"/>') };

// day 22: the evidence from Glostrup, Henrik's Christmas card, his personnel card, the car and the DNA
const POSER = { day: 22, key: 'poser', title: 'Bevisposerne fra Glostrup', when: (s) => f(s, 'd22_poser') || solved(s, 22),
  pic: D8('<rect x="6" y="10" width="20" height="32" fill="#e9eef455"/><rect x="11" y="16" width="4" height="20" fill="#1d2a4a"/><rect x="30" y="8" width="20" height="34" fill="#e9eef455"/><rect x="33" y="18" width="14" height="14" fill="#8f9199"/><rect x="54" y="12" width="20" height="30" fill="#e9eef455"/><rect x="58" y="18" width="12" height="8" fill="#6a4a2e"/><rect x="58" y="26" width="12" height="8" fill="#b4b4ba"/><rect x="6" y="10" width="20" height="3" fill="#c4232b"/><rect x="30" y="8" width="20" height="3" fill="#c4232b"/><rect x="54" y="12" width="20" height="3" fill="#c4232b"/>') };
const JULEKORT = { day: 22, key: 'julekort', title: 'Henriks julekort til afdelingen', hold: true, when: (s) => f(s, 'd22_kort') || solved(s, 22),
  pic: D8('<rect x="14" y="8" width="52" height="36" fill="#f6f2e6"/><rect x="14" y="8" width="18" height="36" fill="#2f5a3a"/><path d="M23 14l5 8h-10z M23 20l6 9h-12z" fill="#e9e3d0"/><path d="M36 18h24M36 24h20M36 30h22M44 38h14" stroke="#1d2a4a" stroke-width="1.5"/>') };
const PCARD = { day: 22, key: 'kort4471', title: 'Personalekort · tjenestenr. 4471', when: (s) => f(s, 'd22_kort4471') || solved(s, 22),
  pic: D8('<rect x="12" y="10" width="56" height="32" fill="#efe6cc"/><rect x="12" y="10" width="56" height="6" fill="#8a6a3a"/><rect x="16" y="20" width="14" height="18" fill="#c9b79d"/><rect x="19" y="23" width="8" height="10" rx="3" fill="#e6b892"/><path d="M34 24h28M34 29h20M34 34h24" stroke="#5a4a3a" stroke-width="1.5"/><text x="58" y="15" font-size="5" fill="#f6f2e6">4471</text>') };
const DMRP = { day: 22, key: 'dmr', title: 'Motorregistret: CX 47 318', when: (s) => f(s, 'd22_dmr') || solved(s, 22),
  pic: D8('<rect x="14" y="14" width="52" height="20" rx="2" fill="#f4f6f8" stroke="#22262e"/><rect x="14" y="14" width="7" height="20" fill="#1f4fa0"/><text x="44" y="29" font-size="11" text-anchor="middle" font-family="monospace" fill="#16171c">CX47318</text>') };
const DNAP = { day: 22, key: 'dnaprofil', title: 'DNA-svar: håret i trusselsbrevet', when: (s) => f(s, 'd22_dna') || solved(s, 22),
  pic: D8('<rect x="8" y="10" width="64" height="30" fill="#0f1726"/><path d="M10 36h60" stroke="#3a4a66"/><path d="M14 36q3-20 6 0M24 36q3-14 6 0M36 36q3-22 6 0M46 36q3-16 6 0M56 36q3-19 6 0M63 36q3-12 6 0" stroke="#7ac8f0" fill="none" stroke-width="1.5"/>') };
// day 23: the access log, the land register, the drone
const LOG = { day: 23, key: 'log', title: 'Adgangslog · login HBA4471', when: (s) => f(s, 'd23_log') || solved(s, 23),
  pic: D8('<rect x="12" y="8" width="56" height="34" fill="#0b1a12"/><path d="M16 15h30M16 21h40M16 27h26M16 33h36" stroke="#4ade80" stroke-width="2"/><rect x="50" y="12" width="14" height="5" fill="#c4232b"/>') };
const TING = { day: 23, key: 'tingbog', title: 'Tingbogen: matr. 14ø, Lyndby By', when: (s) => f(s, 'd23_ting') || solved(s, 23),
  pic: D8('<rect x="10" y="8" width="60" height="34" fill="#efe9d8"/><path d="M58 8c4 12-2 24 3 34h9V8z" fill="#9ec4dc"/><path d="M14 20h40M14 31h40M34 10v30" stroke="#d6c8a4" stroke-width="3"/><rect x="36" y="22" width="14" height="8" fill="none" stroke="#c4232b" stroke-width="2"/>') };
const VARME = { day: 23, key: 'varme', title: 'Varmebilledet fra dronen', when: (s) => f(s, 'd23_varme') || solved(s, 23),
  pic: D8('<rect x="6" y="6" width="68" height="38" fill="#0a0f3a"/><rect x="18" y="16" width="22" height="14" fill="#2a1f6a"/><circle cx="32" cy="14" r="5" fill="#ffd23a"/><circle cx="24" cy="24" r="4" fill="#e8402a"/><rect x="48" y="28" width="12" height="8" fill="#1f1a5a"/><ellipse cx="54" cy="32" rx="4" ry="2" fill="#ff9a3a"/>') };

// day 24: Maja's own evidence, recorded over Birthe's Christmas carols
const JULEBAAND = { day: 24, key: 'julebaand', title: 'Birthes julebånd, side B', when: (s) => f(s, 'd24_baand') || solved(s, 24),
  pic: D8('<rect x="14" y="10" width="52" height="32" rx="2" fill="#22252b"/><rect x="18" y="14" width="44" height="14" fill="#e9e3d0"/><path d="M21 18h38M21 22h26" stroke="#c4232b" stroke-width="2"/><circle cx="30" cy="34" r="4" fill="#e9e3d0"/><circle cx="50" cy="34" r="4" fill="#e9e3d0"/>') };
const BREVET24 = { day: 24, key: 'brev24', title: 'Brevet på tallerkenen', when: (s) => f(s, 'd24_brev') || solved(s, 24),
  pic: D8('<circle cx="40" cy="25" r="20" fill="#d8dee8"/><circle cx="40" cy="25" r="15" fill="#fff"/><rect x="28" y="15" width="24" height="20" fill="#efe6cc"/><path d="M31 20h18M31 24h15M31 28h17" stroke="#22252b"/>') };

export const BOARD_PEOPLE = [
  {
    id: 'maja', name: 'Maja Lund', role: 'Savnet · vært på "Kolde Spor"', portrait: 'maja', pos: [50, 40],
    show: () => true,
    facts: [
      { day: 1, when: (s) => solved(s, 1), text: 'Maja Sander Lund, 31 år. Bor på Mågevej 17, 2. tv., København NV, med kæresten Emil.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Sidst set mandag d. 30. nov kl. 23:40 på taget hos Sofie, H.C. Andersens Boulevard.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Gik efter et opkald fra et skjult nummer. Bar Sofies grønne regnfrakke.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Skulle udgive afsnit 48, "Sandheden om Sandby", d. 1. dec. Det udkom aldrig.' },
      { day: 2, when: (s) => f(s, 'd2_desk'), text: 'Hendes laptop er forsvundet fra lejligheden. Ingen tegn på indbrud.' },
      { day: 2, when: (s) => f(s, 'd2_coats'), text: 'Havde en gammel nøgle mærket "K" – til en lås, vi ikke kender.' },
      { day: 2, when: (s) => f(s, 'd2_night'), text: 'Havde modtaget en håndskrevet trussel: "Stop afsnit 48."' },
      { day: 3, when: (s) => solved(s, 3), text: 'Aftalte i telefonen kl. 23:40 at mødes med nogen: "Nørrebro St. Om et kvarter."' },
      { day: 3, when: (s) => solved(s, 3), text: 'Gik alene ned i metroen ved Rådhuspladsen kl. 23:45 – Cityringen kører direkte til Nørrebro St.' },
      { day: 4, when: (s) => solved(s, 4), text: 'Kl. 23:54 satte hun sig selv ind på passagersædet i en grå Volvo stationcar under banen på Nørrebrogade. Hun kendte føreren.' },
      { day: 7, when: (s) => solved(s, 7), text: 'Havde et hemmeligt studie i en kælder på Lærkevej, lejet som "M. Sander". Hendes originaloptagelse "INTERVIEW – L." er stjålet.' },
      { day: 7, when: (s) => solved(s, 7), text: 'Indbruddet i kælderen: ruden slået ind udefra lørdag nat. Grå uldfibre – uldhandsker, som på trusselsbrevet.' },
      { day: 7, when: (s) => solved(s, 7), text: 'Hendes sidste bånd: "Der findes en kopi. Den ligger, hvor jeg lærte at stille spørgsmål … så stol ikke på –" Klik.' },
      { day: 7, when: (s) => f(s, 'd7_code'), text: 'Efterlod en kodet seddel på væggen: "Hvis du kan læse det her, ved du, hvor jeg gemmer det."' },
      { day: 14, when: (s) => f(s, 'd14_oven') || solved(s, 14), text: 'Hendes laptop er fundet: Sofie havde gemt den i sin ovn.' },
      { day: 14, when: (s) => f(s, 'd14_j1') || solved(s, 14), text: 'Kladde til Sofie, søn 29/11, aldrig sendt: "Der har holdt en bil nede på gaden de sidste aftener, med lygterne slukket … Hvis der sker mig noget, ligger backuppen et sikkert sted. Der, hvor jeg lærte at stille spørgsmål."' },
      { day: 14, when: (s) => f(s, 'd14_j3') || solved(s, 14), text: 'Tog toget til Herning lørdag 14/11 (07:34 → 10:41) og hjem samme aften. Sagde til Sofie, at hun skulle "møde en, der ikke findes".' },
      { day: 16, when: (s) => f(s, 'd16_slip') || solved(s, 16), text: 'Hendes egen kode: første tal er afsnittet af "Kolde Spor", andet tal er bogstavet i titlen (mellemrum tæller ikke).' },
      { day: 16, when: (s) => f(s, 'd16_decode') || solved(s, 16), text: 'Sedlen i kælderen siger: <b>SØNDRE CAMPUS / 22·0·11 / 7</b>.' },
      { day: 16, when: (s) => f(s, 'd16_read') || solved(s, 16), text: 'Hun læste på Københavns Universitet, Søndre Campus ("Kildekritik og interviewteknik"). 22.0.11 = studiebiblioteket i bygning 22, stuen. Hendes faste plads var bag reol 7. Dér ligger kopien.' },
      { day: 17, when: (s) => f(s, 'd17_maja') || solved(s, 17), text: 'Onsdag 25/11, tyve minutter før lukketid, afleverede hun en bog, hun havde lånt i 2017 – og satte den selv på plads: "Jeg ved præcis, hvor den hører til." (bibliotekaren Niels Ploug)' },
      { day: 17, when: (s) => f(s, 'd17_pc') || solved(s, 17), text: 'Bogen: "Ét spørgsmål mere – interviewets håndværk", 07.4 Bro. Lånt 8/2 2017, afleveret 25/11 2026 kl. 19:52.' },
      { day: 17, when: (s) => f(s, 'd17_usb') || solved(s, 17), text: 'Bogen lå bag reolen ved vinduet, hvor reol 7 stod før ombygningen. I lånelommen: et USB-stik mærket "L" – seks krypterede lydfiler, "interview_L_del1–6". Kun Kasper må åbne det.' },
      { day: 18, when: (s) => f(s, 'd18_billet') || solved(s, 18), text: 'Lørdag 14/11 tog hun toget til Herning og optog et interview med Lotte på en café ved stationen. Hun havde lovet ikke at sige hvor – men højttaleren i baggrunden siger "Herning Station".' },
      { day: 18, when: (s) => f(s, 'd18_rask') || solved(s, 18), text: 'Hendes bånd fra kælderen var splejset forkert. Det siger: "Hvad du end gør – så stol ikke på … Rask." Hun troede, manden i uniform var Poul Rask.' },
      { day: 18, when: (s) => f(s, 'd18_end') || solved(s, 18), text: 'Hun tog fejl: Rask lå på Næstved Sygehus, da hun forsvandt. Den sidste fil ender med: "Han hed –" og så støj.' },
      { day: 20, when: (s) => f(s, 'd20_sms') || solved(s, 20), text: 'Hendes sidste sms til Lotte, man 30/11 kl. 23:51: "Min kilde fra politiet henter mig nu. Han har billedet med. Snart er det slut, L."' },
      { day: 21, when: (s) => f(s, 'd21_master') || solved(s, 21), text: 'Hendes telefon fulgte Henriks: Nørrebro St. kl. 23:54 – og blev slukket på Motorring 3 ved Rødovre kl. 00:09.' },
      { day: 23, when: (s) => f(s, 'd23_varme') || solved(s, 23), text: '<b>Hun lever.</b> Dronens varmekamera over matr. 14ø ved Lyndby, 23/12 kl. 21:47: et menneske ligger stille i annekset bag en hængelås – og bevæger sig.' },
      { day: 24, when: (s) => f(s, 'd24_baand') || solved(s, 24), text: 'I 24 dage optog hun ham i smug på Birthes gamle båndoptager. Hendes ridser i annekset: RADIOEN.' },
      { day: 24, when: (s) => f(s, 'd24_hvem') || solved(s, 24), text: '<b>Fundet i live, 24/12.</b> Hun havde selv spærret sig inde bag jerndøren under huset, så han ikke kunne nå hende.' },
      { day: 24, when: (s) => f(s, 'd24_afsnit') || solved(s, 24), text: 'Afsnit 48, "Sandheden om Sandby", udkom kl. 08:31.' },
    ],
    items: [find(2, 'calendar'), find(2, 'desk'), find(2, 'coats', 'Nøgle mærket "K"'), find(2, 'night'), find(2, 'sofa'), JULEBAAND, TAPE, EPISODES, HERNING, KUCARD, VANTE, USB],
  },
  {
    id: 'emil', name: 'Emil Holt', role: 'Kæreste · læge på Rigshospitalet', portrait: 'emil', pos: [16, 20],
    show: (s) => solved(s, 1),
    facts: [
      { day: 1, when: (s) => solved(s, 1), text: 'Emil Holt, 33 år. Meldte Maja savnet d. 1. dec kl. 08:12.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Siger, han havde nattevagt. Fik en sms fra Maja kl. 23:12: "Tager snart hjem 💤".' },
      { day: 2, when: (s) => f(s, 'd2_calendar'), text: 'Maja skrev i kalenderen tirsdag 1. dec: "⚡ E." (⚡ = svær snak).' },
      { day: 2, when: (s) => f(s, 'd2_table'), text: 'Lånte Maja sin bil fredag 27/11 – den aften, hun kørte til Sandby.' },
      { day: 2, when: (s) => f(s, 'd2_dresser'), text: 'Et foto af ham og Maja lå revet i stykker i kommoden. Hendes seddel: "Du lover og lover. Jeg kan ikke blive ved sådan her."' },
      { day: 5, when: (s) => solved(s, 5), text: 'Løj: gik ud ad personaleudgangen kl. 22:15 og kørte væk i sin bil (DK 33 019). Tilbage kl. 00:30.' },
      { day: 5, when: (s) => solved(s, 5), text: 'Skrev et journalnotat bagefter for at skjule det. Vil ikke sige, hvor han var.' },
      { day: 6, when: (s) => f(s, 'd6_ev_holm'), text: 'Sov hos sin bror tirsdag nat. Laptoppen stod i lejligheden tirsdag eftermiddag.' },
      { day: 13, when: (s) => f(s, 'd13_nav') || solved(s, 13), text: 'GPS’en i hans bil: mandag 30/11 kl. 22:19 → Frederiksberg Centret, varelevering.' },
      { day: 13, when: (s) => f(s, 'd13_jig') || solved(s, 13), text: 'Kvittering fra Bodil Guldsmed, 30/11 kl. 22:40: en guldring, str. 54, med gravering (ordre 2611).' },
      { day: 13, when: (s) => solved(s, 13), text: 'RENSET. I Bodils værksted fra 22:38 til 00:05 (kamera), gravering 23:41–23:52, bilen bag bommen 22:31–00:12 (vagtbog).' },
      { day: 13, when: (s) => solved(s, 13), text: 'Ringen er indgraveret "Jeg lover. – E". Han løj for at bevare overraskelsen – og fordi det så slemt ud.' },
    ],
    items: [find(2, 'dresser'), RECEIPT],
  },
  {
    id: 'sofie', name: 'Sofie Dam', role: 'Majas producer', portrait: 'sofie', pos: [84, 20],
    show: (s) => solved(s, 1),
    facts: [
      { day: 1, when: (s) => solved(s, 1), text: 'Sofie Dam, 29 år. Release-festen var på taget af hendes lejlighed.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Lånte Maja sin grønne regnfrakke. Så hende løbe ned ad trappen kl. 23:40.' },
      { day: 2, when: (s) => f(s, 'd2_calendar'), text: 'Majas kalender, lørdag 21/11: "◯ S. 14" – et hemmeligt møde med S.?' },
      { day: 3, when: (s) => f(s, 'd3_started'), text: 'Politiet bad gæsterne holde tæt om festen på taget. Ingen af dem har talt med pressen.' },
      { day: 6, when: (s) => solved(s, 6), text: 'Løj om koncerten tirsdag 1/12: hentede frakken kl. 22:48 og tog metroen til Nørrebro St. (23:23) – 10 minutter fra Mågevej.' },
      { day: 6, when: (s) => solved(s, 6), text: 'Har en reservenøgle til Majas lejlighed. Kl. 23:35 gik nogen op ad trappen. Laptoppen er væk. Vil ikke sige mere uden advokat.' },
      { day: 6, when: (s) => f(s, 'd6_ev_vagt'), text: 'Fik et opkald under "Nordlys" og råbte: "Jeg henter den nu." Masede sig ud før ekstranummeret. Hvem ringede?' },
      { day: 14, when: (s) => f(s, 'd14_m1') || solved(s, 14), text: '"Han" er journalisten Mikkel Friis, Byens Avis: 250.000 kr. for Sandby-historien (18/11) – 500.000 for Majas laptop (tirsdag 1/12 kl. 22:39). Det var ham, der ringede under "Nordlys".' },
      { day: 14, when: (s) => f(s, 'd14_m2') || solved(s, 14), text: '"◯ S. 14" = lørdag 21/11 kl. 14 på Café Dyrehaven. Sofie ville have Maja til at sælge. Maja sagde nej: "Det er hendes historie."' },
      { day: 14, when: (s) => solved(s, 14), text: 'Tog Majas laptop tirsdag nat med reservenøglen og gemte den i sin ovn. Har ikke solgt den. Var på taget, da Maja forsvandt: grådig, men ikke den skyldige.' },
    ],
    items: [],
  },
  {
    id: 'henrik', name: 'Henrik Bach', get role() { return state.flags.d20_genkendt || state.solved[20] ? 'Manden fra laden · pensioneret kriminalkommissær' : 'Pensioneret politimand · din kontakt'; }, portrait: 'henrik', pos: [16, 68],
    show: (s) => f(s, 'd1_henrik'),
    facts: [
      { day: 1, when: (s) => f(s, 'd1_henrik'), text: 'Ledte efterforskningen af Sandby-sagen i 2006. Bor nu i Glostrup.' },
      { day: 1, when: (s) => f(s, 'd1_henrik'), text: 'Maja interviewede ham flere gange til podcasten. Har tilbudt at hjælpe.' },
      { day: 2, when: (s) => f(s, 'd2_sms'), text: 'Råd: "Det er næsten altid én, hun kendte. Start med kæresten."' },
      { day: 3, when: (s) => f(s, 'd3_sms'), text: 'Tip: "Spørg, om de så en ældre mand med gråt hår. Torben Kjær har gråt hår."' },
      { day: 4, when: (s) => f(s, 'd4_henrik'), text: 'Om Volvoen: "Lav en liste over alle mænd i hendes liv, der kører en grå bil."' },
      { day: 5, when: (s) => f(s, 'd5_henrik'), text: 'Om Emil: "Der er noget, han ikke vil have, du ved. Hold øje med ham."' },
      { day: 6, when: (s) => f(s, 'd6_henrik'), text: 'Om Sofie: "Spørg, hvem der tjener penge, hvis afsnit 48 alligevel udkommer."' },
      { day: 7, when: (s) => f(s, 'd7_henrik'), text: 'Tvivler på Næstved-arkivet: "Vi vendte hver en sten i 2006." Mener, Torben Kjær er tråden.' },
      { day: 8, when: (s) => f(s, 'd8_henrik'), text: 'Om stopordren i 2006: "Jeg ledede efterforskningen, men ordren kom oppefra. Jeg var imod."' },
      { day: 12, when: (s) => f(s, 'd12_hen') || solved(s, 12), text: 'Om Torben: "En uniform, intet alibi og et temperament. Det er ham. Det har det altid været."' },
      { day: 12, when: (s) => solved(s, 12), text: 'Har aldrig været hjemme hos Maja, siger han: "Vi mødtes altid på café."' },
      { day: 12, when: (s) => solved(s, 12), text: 'Kører ud i sin afdøde kone Birthes gamle sommerhus ved fjorden et par dage.' },
      { day: 13, when: (s) => f(s, 'd13_hsms'), text: 'Om Emil, igen: "Man skal lukke alle døre, før man kan se, hvilken der står åben."' },
      { day: 13, when: (s) => solved(s, 13), text: 'Da Emil blev renset: "Så tog jeg fejl med ham. Så er der én mindre på listen."' },
      { day: 20, when: (s) => f(s, 'd20_genkendt') || solved(s, 20), text: '<b>Det er ham.</b> Lottes fantomtegning, ældet tyve år: langt ansigt, lyse øjne tæt sammen, et lille ar gennem venstre øjenbryn.' },
      { day: 20, when: (s) => f(s, 'd20_pegede') || solved(s, 20), text: 'I en fair fotokonfrontation pegede Lotte på hans billede fra 2006 (nr. 4): "Ti. Elleve. Jeg har set det ansigt hver nat i tyve år."' },
      { day: 21, when: (s) => f(s, 'd21_timer') || solved(s, 21), text: 'Alibiet "hjemme i Glostrup hele natten" er et tænd/sluk-ur: lampen og radioen tænder 16:30 og slukker 02:30 hver dag. Naboen Gunhild så lyset – ikke ham. Han bad hende selv fortælle det til politiet.' },
      { day: 21, when: (s) => f(s, 'd21_k_sim') || solved(s, 21), text: 'Det skjulte nummer, der ringede til Maja kl. 23:40 (+45 26 81 39 47), er et taletidskort. Rammen lå i hans skuffe.' },
      { day: 21, when: (s) => f(s, 'd21_k_gnid') || solved(s, 21), text: 'Aftryk i hans bordkalender, 30/11: "23:40 ring M. · Nbro St. 23:55 · foto R. med".' },
      { day: 21, when: (s) => f(s, 'd21_master') || solved(s, 21), text: 'Masterne: H.C. Andersens Blvd 23:40 → Nørrebro St. 23:54 → Rødovre 00:09 → Roskilde 00:31 → ved fjorden nord for Kirke Hyllinge fra 00:58 og hele natten. Glostrup-masten så ham aldrig.' },
      { day: 21, when: (s) => f(s, 'd21_kvit') || solved(s, 21), text: 'Søndag 29/11 kl. 16:12, Netto Glostrup: to fleecetæpper, suppe til ti dage, stearinlys, batterier og en hængelås. Kontant.' },
      { day: 21, when: (s) => f(s, 'd21_k_noegler') || solved(s, 21), text: 'På hans nøglebræt mangler BIL og SOMMERHUS. Aviserne har ligget på trappen siden 1/12.' },
      { day: 22, when: (s) => f(s, 'd22_bil') || solved(s, 22), text: 'Den grå Volvo, CX 47 318, er registreret på hans kone, Birthe Holst (f. 12/3-1951, død 2020). Ejerskiftet blev aldrig meldt. Han betaler forsikringen.' },
      { day: 22, when: (s) => f(s, 'd22_ordre') || solved(s, 22), text: 'Tjenestenummer 4471 var hans i 2006. Han var konstitueret chef i Næstved 10/7–1/8-2006, mens Rask var på Bornholm, og underskrev stopordren "e.f." – efter fuldmagt.' },
      { day: 22, when: (s) => f(s, 'd22_skrift') || solved(s, 22), text: 'Trusselsbrevet er skrevet med hans hånd: S-løkken, det lukkede k, hældningen og den skrå "prik" over i – som i hans julekort til afdelingen.' },
      { day: 22, when: (s) => f(s, 'd22_brev') || solved(s, 22), text: 'Hans fyldepen har en flækket spids, der sætter dobbeltstreger – de samme som i trusselsbrevet. Hans grå uldhandsker passer med fibrene i brevet, ved laden og ved Majas kældervindue.' },
      { day: 22, when: (s) => f(s, 'd22_dna') || solved(s, 22), text: 'Det grå hår i folden på trusselsbrevet er hans (6 af 6 felter, hårbørsten fra Glostrup). Han siger, han aldrig har været i Majas lejlighed.' },
      { day: 22, when: (s) => solved(s, 22), text: '<b>Sigtet</b> for frihedsberøvelse af Maja Lund. Opholdssted: "ved fjorden".' },
      { day: 23, when: (s) => f(s, 'd23_kilder') || solved(s, 23), text: 'Hassan har aldrig talt med ham. Krogh fortalte ham ting 13.–16/12. Fra 17/12 læste han med i sagssystemet med sit gamle login HBA4471, som aldrig blev lukket. De første gange var han der selv.' },
      { day: 23, when: (s) => f(s, 'd23_ting') || solved(s, 23), text: 'Birthe Holst ejer stadig matr. 14ø, Lyndby By: et sommerhus ved Isefjorden, for enden af Smedegårdsvej i Lyndby. Rødt træhus, flagstang, bådebro – og et anneks.' },
      { day: 23, when: (s) => f(s, 'd23_varme') || solved(s, 23), text: 'Varmekameraet, 23/12: brændeovnen er tændt, og en mand sidder ved vinduet ud mod isen. Han har "dækket op til to" juleaften.' },
      { day: 24, when: (s) => f(s, 'd24_baand') || solved(s, 24), text: 'Han vidste, at I kom: "Krogh har sendt os alle på juleferie." Hun har aldrig givet nogen juleferie.' },
      { day: 24, when: (s) => f(s, 'd24_spor') || solved(s, 24), text: 'Fodsporene mod isen var falske. Han gik baglæns. Han har selv skrevet politiskolens lærebog om det.' },
      { day: 24, when: (s) => f(s, 'd24_anholdt') || solved(s, 24), text: '<b>Anholdt 24/12 kl. 07:58</b> efter at være trukket op af Isefjorden. "Nu vil jeg gerne have lov at sige det hele."' },
    ],
    items: [FANTOM, SIM, KVIT, SOMMERHUS, POSER, JULEKORT, PCARD, DNAP, LOG, TING, VARME, BREVET24],
  },
  {
    id: 'lotte', name: 'Lotte Kjær', role: 'Forsvandt i Sandby, 2006', portrait: 'lotte', pos: [84, 68],
    show: (s) => solved(s, 1),
    facts: [
      { day: 1, when: (s) => solved(s, 1), text: '17 år gammel. Forsvandt sporløst efter en sommerfest i Sandby i 2006. Aldrig fundet.' },
      { day: 1, when: (s) => solved(s, 1), text: 'Det er hendes sag, Majas afsnit 48 skulle handle om.' },
      { day: 2, when: (s) => f(s, 'd2_shelf'), text: 'Eftersøgningen blev indstillet efter kun tre døgn.' },
      { day: 2, when: (s) => f(s, 'd2_shelf'), text: 'Kendte Maja: et foto fra 2005 viser dem sammen i Næstved.' },
      { day: 7, when: (s) => solved(s, 7), text: 'Cyklede hjem fra sommerfesten på Sandby Strand d. 15/7-2006 ved ét-tiden (rød cykelhjelm). Forsvandt.' },
      { day: 7, when: (s) => solved(s, 7), text: 'Eftersøgningen søgte kun langs vandet – aldrig ved den gamle lade nord for vejen. Stoppet efter tre døgn.' },
      { day: 8, when: (s) => f(s, 'd8_s3') || solved(s, 8), text: 'Hendes sag 0718/2006 er slettet i computeren og blev flyttet tre gange på én dag, 20/7-2006. Selve mappen er væk.' },
      { day: 9, when: (s) => f(s, 'd9_helmet') || solved(s, 9), text: 'Hendes røde cykelhjelm lå gravet ned under den gamle lade i Sandby, nord for landevejen. Hendes vej hjem endte dér.' },
      { day: 8, when: (s) => f(s, 'd8_carbon') || solved(s, 8), text: 'Ordren 19/7-2006: "Eftersøgningen indstilles straks. Området nord for landevejen skal IKKE gennemsøges."' },      { day: 11, when: (s) => f(s, 'd11_p2') || solved(s, 11), text: 'Dagbogen, lørdag 8/7-2006: "En mand i uniform gravede et hul ved laden og lagde en taske ned i det." Hun gemte sig bag hegnet.' },
      { day: 11, when: (s) => f(s, 'd11_p3') || solved(s, 11), text: 'Dagbogen, 14/7-2006: Hun var bange for manden i uniform og ville cykle forbi laden efter festen for at se, hvad der var i tasken.' },
      { day: 11, when: (s) => f(s, 'd11_hi') || solved(s, 11), text: 'Hendes mor, Susanne Kjær (Majas moster), bor i Næstved. Lottes værelse er urørt siden 2006.' },
      { day: 18, when: (s) => f(s, 'd18_lotte') || solved(s, 18), text: '<b>Hun lever.</b> "Jeg hedder Lotte. Jeg lever." Maja optog hende lørdag 14/11. Hun har levet under et andet navn i tyve år.' },
      { day: 18, when: (s) => f(s, 'd18_lotte') || solved(s, 18), text: 'Natten til 16/7-2006 gravede manden i uniform tasken op igen. Han så hende og truede: "Hvis du siger ét ord, så ved jeg, hvor din mor bor." Hun tog det første tog væk.' },
      { day: 18, when: (s) => f(s, 'd18_lotte') || solved(s, 18), text: 'Hun har aldrig set hans navn – kun hans ansigt: "Hvis jeg så ham igen, ville jeg vide det. Med det samme."' },
      { day: 18, when: (s) => f(s, 'd18_billet') || solved(s, 18), text: 'Optagelsen er lavet i Herning: "Velkommen til Herning Station. Toget mod Skjern kører fra spor 2."' },
      { day: 19, when: (s) => f(s, 'd19_jytte') || solved(s, 19), text: 'Majas rejsekort, lør 14/11: lokaltoget Herning 11:52 → Snejbjerg 12:03, retur 15:12. Jytte i Brugsen så Maja købe to kaffe og vente ved rideskolens fold.' },
      { day: 19, when: (s) => f(s, 'd19_elim') || solved(s, 19), text: 'Blandt Kirstens otte staldpiger på Snejbjerg Rideskole: <b>Lene</b>, 37, kom i sommeren 2006, meldte afbud til julemarkedet 14/11 og stillede sig ikke op til billedet, da politiet kom på besøg i 2019.' },
      { day: 19, when: (s) => f(s, 'd19_bella') || solved(s, 19), text: 'På Lenes sadelholder står der BELLA – i Lottes egen kode.' },
      { day: 19, when: (s) => f(s, 'd19_door') || solved(s, 19), text: '<b>Fundet.</b> Hun hedder Lene Hestbech og bor på Engvej 3 i Snejbjerg. I aften lukkede hun døren op.' },
      { day: 20, when: (s) => f(s, 'd20_baand') || solved(s, 20), text: 'Natten til 16/7-2006 så hun manden tælle pengebundter med politiets blå-stribede papirbånd i lyset fra bilen. Hun tog toget fra Næstved kl. 05:12.' },
      { day: 20, when: (s) => f(s, 'd20_rask') || solved(s, 20), text: 'Hun har aldrig set Poul Rask.' },
      { day: 24, when: (s) => f(s, 'd24_anklag') || solved(s, 24), text: 'Svarede ham selv over radioen: "Jeg hedder Lotte. Jeg lever." Med sin mor ved siden af sig.' },
    ],
    items: [find(2, 'shelf'), CARBON, LEDGER, BAND, HELMET, WOOL, DIARY, OPTAG],
  },
  {
    id: 'torben', name: 'Torben Kjær', role: 'Kjær Ejendomme, Næstved', portrait: 'torben', pos: [68, 86],
    show: (s) => f(s, 'd2_table'),
    facts: [
      { day: 2, when: (s) => f(s, 'd2_table'), text: 'Samme efternavn som Lotte. Ejendomsfirma i Næstved.' },
      { day: 2, when: (s) => f(s, 'd2_table'), text: 'Maja havde en aftale med ham: "Sandby Strand, fre. kl. 21 – kom alene".' },
      { day: 2, when: (s) => f(s, 'd2_calendar'), text: 'I Majas kalender, fredag 27. nov (visket ud): "◯ T. 21 – Sandby" (◯ = hemmeligt møde).' },
      { day: 7, when: (s) => solved(s, 7), text: 'Mødtes med Maja på P-pladsen ved Sandby Strand fredag 27/11 kl. 21. "Han vil kun mødes i mørke."' },
      { day: 10, when: (s) => f(s, 'd10_torben') || solved(s, 10), text: 'Lottes stedfar. Græd og gav Maja Lottes dagbog fra 2006. Vil ikke sige, hvor han var mandag 30/11.' },
      { day: 11, when: (s) => f(s, 'd11_end') || solved(s, 11), text: 'Var i Hjemmeværnet i 2006 og gik i uniform hver lørdag den sommer. Kom sent hjem natten til søndag 9/7-2006.' },
      { day: 12, when: (s) => f(s, 'd12_r1') || solved(s, 12), text: 'Gemte Lottes dagbog i 20 år: hun glemte den i hans bil dagen før festen. Han var bange for, hvad der stod.' },
      { day: 12, when: (s) => f(s, 'd12_r2') || solved(s, 12), text: 'Natten til 9/7-2006: natøvelse med Hjemmeværnet i skoven nord for Sandby. Gik forbi laden ved midnat. "Jeg så ingenting."' },
      { day: 12, when: (s) => f(s, 'd12_r3') || solved(s, 12), text: 'Kører en rusten Toyota, ikke en Volvo. Hans skrift (store blokbogstaver) ligner ikke truslen.' },
      { day: 12, when: (s) => f(s, 'd12_r3') || solved(s, 12), text: '<b>Nægter at sige, hvor han var mandag 30/11 kl. 23:40. Intet alibi.</b>' },
      { day: 15, when: (s) => f(s, 'd15_hi') || solved(s, 15), text: 'Var til mandagsquiz på Bodega Kronen i Næstved 30/11, fra 19:30 til lukketid. Holdt det hemmeligt, fordi han havde lovet Susanne at holde sig væk.' },
      { day: 15, when: (s) => f(s, 'd15_sheet') || solved(s, 15), text: 'Hans svarark fra finalerunden er stemplet "MODTAGET 30 NOV · 23.22".' },
      { day: 15, when: (s) => f(s, 'd15_darts') || solved(s, 15), text: 'Dennis\' dartbog: "Man 30/11 · 23.31 · Dennis – Torben K. · TABT (!!)".' },
      { day: 15, when: (s) => f(s, 'd15_proof') || solved(s, 15), text: 'Bjarnes billede kl. 23:48 er ægte: kridttavlen (30/11), adventskransen med ét lys, uret og spejlet bag baren.' },
      { day: 15, when: (s) => f(s, 'd15_cleared') || solved(s, 15), text: '<b>Renset.</b> Næstved → Nørrebro tager 1 t 5 min. Han kan ikke have været ved Volvoen kl. 23:54.' },
    ],
    items: [find(2, 'table')],
  },
  {
    id: 'rask', name: 'Poul Rask', role: 'Politichef i Næstved, 2006', get portrait() { return state.flags.d18_ankomst || state.solved[18] ? 'rask' : null; }, pos: [32, 86], // a face only once she has met him (day 18)
    show: (s) => f(s, 'd8_carbon') || solved(s, 8),
    facts: [
      { day: 8, when: () => true, text: 'Hans navn står på ordren, der stoppede eftersøgningen af Lotte: "Politikommissær P. Rask, e.f., tjenestenr. 4471".' },
      { day: 8, when: (s) => solved(s, 8), text: '400.000 kr. forsvandt fra politiets pengeskab omkring 1/7-2006. Ud for tallet står igen 4471.' },
      { day: 9, when: (s) => solved(s, 9), text: 'De forsvundne penge har været gravet ned under laden i Sandby – dér, hvor ordren sagde, at man ikke måtte lede.' },
      { day: 15, when: (s) => f(s, 'd15_cleared') || solved(s, 15), text: 'Bor stadig i Næstved: Skovbrynet nr. 7, øst for torvet. Ikke hjemme. Ifølge naboen Else er han "næsten aldrig hjemme for tiden".' },
      { day: 15, when: (s) => f(s, 'd15_tarp') || solved(s, 15), text: 'I hans carport står en gammel stationcar under en presenning, kørt for nylig. I lygtelyset ser lakken grå ud. Eller blå.' },
      { day: 15, when: (s) => f(s, 'd15_crutch'), text: 'Et par albuestokke står lænet op ad muren ved hans hoveddør.' },
      { day: 16, when: (s) => f(s, 'd16_end') || solved(s, 16), text: 'Krogh har bedt om en kendelse til hans carport. Dommeren har ikke svaret endnu.' },
      { day: 17, when: (s) => f(s, 'd17_end') || solved(s, 17), text: 'Dommeren svarer på kendelsen til carporten i morgen.' },
      { day: 18, when: (s) => f(s, 'd18_bil') || solved(s, 18), text: 'Bilen i carporten er en <b>blå Saab</b>, BK 21 906, med flade dæk og en mår under motorhjelmen. Den har ikke kørt i flere år. Sneen smeltede på grund af en motorvarmer. <b>Ikke Volvoen.</b>' },
      { day: 18, when: (s) => f(s, 'd18_papir') || solved(s, 18), text: 'Ny hofte: indlagt på Næstved Sygehus 28/11–3/12. Natten til 1/12 ringede han på klokken kl. 23:30 og 01:15. Går med to albuestokke i 6 uger.' },
      { day: 18, when: (s) => f(s, 'd18_ferie') || solved(s, 18), text: 'I juli 2006 var han på Bornholm i tre uger med sin syge kone. "Den ordre har jeg aldrig set. Hvis mit navn står på den, så har nogen brugt det."' },
      { day: 22, when: (s) => f(s, 'd22_ordre') || solved(s, 22), text: '<b>4471 er ikke ham.</b> Hans tjenestenummer var 2207. Ordren blev skrevet i hans navn af den konstituerede chef – Henrik Bach.' },
    ],
    items: [UDSKRIV],
  },
  {
    id: 'greycar', get name() { return state.flags.d22_bil || state.solved[22] ? 'Den grå Volvo · CX 47 318' : 'Manden i den grå bil'; }, get role() { return state.flags.d22_bil || state.solved[22] ? 'Birthe Holsts bil – Henrik kører den' : 'Ukendt'; }, portrait: null, pos: [50, 88],
    show: (s) => f(s, 'd2_greycar') || f(s, 'd3_greycar'),
    facts: [
      { day: 2, when: (s) => f(s, 'd2_greycar'), text: 'Naboen, fru Holm, så en ældre mand sidde i en grå bil og kigge op mod Majas vinduer flere aftener i ugen før.' },
      { day: 3, when: (s) => f(s, 'd3_greycar'), text: 'Pølsemanden Bent: en grå stationcar holdt i busbanen under festen. En ældre mand med telefonen for øret. Kørte kl. 23:41 – lige efter opkaldet.' },
      { day: 4, when: (s) => solved(s, 4), text: 'Grå Volvo stationcar, nummerplade C? 4? ?18. Hentede Maja under banen ved Nørrebro St. kl. 23:54. Ældre mand med gråt hår bag rattet.' },
      { day: 8, when: (s) => solved(s, 8), text: 'Kasper: Pladen passer ikke på nogen af mændene i Majas liv. Måske står bilen i en andens navn.' },
      { day: 21, when: (s) => f(s, 'd21_garage') || solved(s, 21), text: 'Henriks garage i Glostrup er tom: en tør olieplet, hvor bilen har stået. Bilnøglen mangler på hans nøglebræt.' },
      { day: 22, when: (s) => f(s, 'd22_dmr') || solved(s, 22), text: 'Hele pladen: <b>CX 47 318</b>. Volvo V70, grå, 2004. Ejer: Birthe Holst, Fasanvænget 9, Glostrup – død 2020.' },
      { day: 23, when: (s) => f(s, 'd23_varme') || solved(s, 23), text: 'Står under carporten ved sommerhuset på matr. 14ø. Kold, med sne på taget: den har ikke kørt længe.' },
    ],
    items: [DMRP],
  },
];

// Extra strings between people (besides everyone → Maja), once both are on the board
export const BOARD_LINKS = [['lotte', 'torben'], ['lotte', 'rask']];
