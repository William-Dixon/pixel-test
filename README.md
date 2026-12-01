# Sagen: Kolde Spor

A 24-day Danish detective mystery game (Phaser 3 + Vite), built as a Christmas gift. A new chapter unlocks every evening from 1 to 24 December at 19:00 Danish time.

## Quick start
1. Install Node.js (https://nodejs.org) if you don't have it.
2. In this folder, run:
   ```
   npm install
   npm run dev        # play locally while developing
   npm run build      # → dist/index.html (the real version, one self-contained file)
   npm run build:test # → dist-test-unsolved/index.html (every built day open, nothing solved)
                      #   dist-test-solved/index.html   (every built day already solved)
   ```
   You can also just double-click `dist/index.html`, `dist-test-unsolved/index.html` or `dist-test-solved/index.html` to play in your browser. The two test versions keep separate progress; in both, clicking a day's number on the map replays that day from the start.

## Online + cloud save
The game is hosted on GitHub Pages and her progress is saved in a private GitHub repo, so she can play on any device.
See **SETUP-ONLINE.md** for the one-time setup, her personal link, and the main/dev workflow for adding levels while she plays.
Code: `src/cloud.js` (download + merge on start, upload after every save). `.github/workflows/deploy.yml` builds `main` → her site, `dev` → `/test/` and `/test-solved/`.

## How the game is laid out
- **First start:** the 3-step creator (name → looks → dog), the title card, then the prologue in her flat (phone call from Krogh) → Polititorvet. The dog follows her everywhere; turn to face it and press E to pet it.
- **Main menu** (`src/menu.js`): your investigator's police ID card, a preview of the investigation board, and the 24-day overview (click a day for its title, route and clue – locked days show only their date, so no spoilers). "Start/Fortsæt" takes you to Rigspolitiet. Esc in the game opens the menu on top.
- **Rigspolitiet is home base.** Day 1 starts on Polititorvet (coming up from the metro). Every later evening starts at your desk inside. The desk and Krogh tell you tonight's assignment and route; the cork board on the wall opens the investigation board; the advent calendar opens the day overview.
- **Travel is by metro and train** (`src/content/transit.js`, `src/content/stations.js`): walk down the metro stairs on Polititorvet, walk to the metro map on the platform wall, pick a stop. Every stop is its own platform with its name on the wall. Walk up the escalator and you're on the street; walk to the place.
  - Metro stops: Polititorvet, København H, Rådhuspladsen (→ H.C. Andersens Blvd), Nørrebro (→ Nørrebro St., and on foot to Mågevej / Lærkevej), Trianglen (→ Rigshospitalet), Frederiksberg, Islands Brygge (→ Søndre Campus), Ørestad (→ Royal Arena).
  - At København H, walk up into the hall: the big departure board has trains to Glostrup (S-tog), Kirke Hyllinge, Næstved, Sandby and Herning. From Herning, a local train goes to Snejbjerg.
  - The maps (`src/travelmap.js`) are the OpenStreetMap pixel maps with the real metro/S-tog/bus/rail routes drawn in red.
- Places that aren't built yet (Frederiksberg Centret, Søndre Campus, the towns) say "Ikke endnu" when you walk up the stairs.

## Test switches (add them to the address)
- `?dag=5`: pretend days 1–5 are open
- `?nulstil`: wipe saved progress (on this device only, never the cloud save)
- Either switch turns cloud saving off for that visit, so testing on the real site can't touch her save.

## Where things are
| File | What |
|---|---|
| `src/content/presents.js` | ✏️ What each evidence bag reveals. Edit this. |
| `src/content/days.js` | The 24 days (location, title) + `BUILT` (which days have content) |
| `src/content/places.js` | ✏️ The destination maps (outside + inside), drawn as text. One entry per place. |
| `src/creator.js` | The start screen: create your investigator in 3 steps – name, looks, dog (breed, coat, name). Also opened by "Skift udseende" in the menu. |
| `src/content/intro.js` | ✏️ The playable prologue: she wakes up in her flat, the phone rings, Krogh asks for her help, then the scene changes to Polititorvet. The flat's map is `hjem` in `places.js`. |
| `src/prolog.js` | The opening title card and the "Kl. 07:20 · Polititorvet" scene change |
| `src/content/board.js` | ✏️ The investigation board: people, what we know about them, and their evidence (each appears once it's been discovered) |
| `src/content/day1.js` | Day 1: who is where, dialogue, the case file level |
| `src/menu.js` | The main menu (ID card, board preview, day overview) |
| `src/content/transit.js` | ✏️ Metro stops, train stations, routes drawn on the maps, which stop serves which place |
| `src/content/stations.js` | Builds every metro platform, train platform and Hovedbanegården from transit.js |
| `src/content/hq.js` | ✏️ Rigspolitiet as home base: desk briefing, Krogh's orders, board, calendar |
| `src/travelmap.js` | The metro map / departure board screens and the short ride animation |
| `src/mapscreen.js` | (old, not used any more – the previous map front page) |
| `src/assets/kbh-map.png` | The København pixel map, made from OpenStreetMap data by `tools/make_kbh_map.py` (run `python3 tools/make_kbh_map.py`, needs Pillow). Map data © OpenStreetMap contributors. |
| `src/assets/denmark-map.png` | The Danmark map, made from OpenStreetMap data by `tools/make_denmark_map.py` (needs the export as `tools/denmark-osm.json`) |
| `src/assets/sjaelland-map.png` | The old Sjælland start map (not used any more; kept with `src/mapscreen.sjaelland.backup.js`) |
| `src/assets/herning-map.png` | The Herning/Snejbjerg pixel map, made from OpenStreetMap data by `tools/make_herning_map.py` |
| `src/mapscreen.backup.js`, `src/style.backup.css` | Backup of the previous hand-drawn København map |
| `src/scenes/Place.js` | Walking around one destination, doors, interaction |
| `src/audio.js` | ✏️ All sound, generated in code (no sound files): 6 music tracks (`TRACKS`), background ambience per area (rain, city hum, metro rumble), effects (phone, trains, dog, day cards, clues, evidence bag) and a talking voice per character (`VOICES`). Volume sliders: "🔊 Lyd" in the menu; 🔊 in the game toggles mute. |
| `src/art.js` | All pixel art (generated in code). ✏️ `DOG_BREEDS` = the dog breeds and coat colours in the creator. |
| `src/ui.js`, `src/style.css` | Dialogue, case file, board, evidence bag |

## Resuming work with Claude
Open the "Christmas Website" project, attach this zip (or connect this folder), and say "let's continue the game".
The story, daily plan and decisions are saved in the project docs.
