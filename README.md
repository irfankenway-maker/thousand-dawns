# A Thousand Dawns

A samurai roguelike for the phone browser and the Steam Deck. You are Hayato Kuga, Hakata Bay, 1281. Fight sixteen battles down to the Khan's flagship; fall, and wake at the same dawn, stronger. Then take the next storm, or march on: neither the storms nor the road ever end. Everything is real 3D, drawn in code with three.js.

Play: https://thousand-dawns-self.vercel.app

- `npm run dev` to work on it, `npm run build` to build.
- `node scripts/input.test.mjs [pad|touch]` plays the page with a pretend controller and pretend thumbs (needs `npm run dev -- --port 5210`; or set `URL`).
- `node scripts/pace.test.mjs` plays the frame clock (`src/pace.js`) against pretend 60, 90, 120 and 144 Hz screens with every frame limit, the game's own and the Deck's, and checks that motion is even and the picture stays sharp.
- `node scripts/press.mjs` presses buttons at every moment of a move and fails when one is lost. `desktop/screen.cjs` reads the real refresh rate on a Steam Deck; `node --test desktop/screen.test.mjs` checks it.
- `node scripts/shot.mjs <out> <steps>` runs steps in the page and takes pictures; `scripts/auto.js` lets a computer player finish whole runs and `scripts/career.js` lets it live through many, wearing what it finds and spending what it earns, at any storm. `scripts/art.mjs` renders the icons and Steam pictures. `lab.html` shows places and figures, `arena.html` a single fight.
- `python3 tools/fonts.py` cuts the typefaces down to the characters in use (English only: the game shows no Japanese writing, signs are drawn in `src/icons.js`). `tools/song.py` arranged the soundtrack.

## Steam Deck

Download `ThousandDawns-SteamDeck.AppImage` from the [latest release](https://github.com/irfankenway-maker/thousand-dawns/releases/latest), make it executable, and add it to Steam as a non-Steam game. It needs no internet, and updates itself from this page's releases when there is some (`desktop/update.cjs`). On opening it puts its own pictures into the Steam library (`desktop/art.cjs`).

To ship a new version: raise `version` in `desktop/package.json`, push to main, then publish a release tagged `v` plus that version. The workflow builds the file and attaches it.

## Where things are

`src/main.js` the run, the hill, what each fight event sounds and feels like; `src/ui.js` screens and fight display; `src/gear.js` everything that lasts: items, rarities and their powers, levels, storms and their twists, the home, the daily challenge, the score; `src/loot.js` what lies on the ground; `src/data.js` acts, blessings, shrine, clothes and prices; `src/fight.js` the fighting; `src/foes.js` enemies, generals, duels; `src/clips.js` every pose and cut, `src/rig.js` how bodies move and come apart; `src/body.js` bodies, armour, cloth patterns; `src/places.js`, `land.js`, `grove.js`, `build.js` the twelve places; `src/sky.js` eight times of day; `src/gfx.js` light and film; `src/input.js` touch, keyboard, controller and its layout; `src/audio.js` sounds; `src/talk.js` everything people say (subtitles).

In the code Resolve, the circles above the health bar, is `will`; `resolve` is the old name of Memories, the currency of the shrine. Blood, dialogue and standoffs can be turned off in Settings. Saves from before 1.4 are carried over in `src/save.js`.

The two battle songs (`public/audio/sails.ogg` and `public/audio/dawn.ogg`, they take turns; their part times are in `SONGS` in `src/audio.js`) and the Dread march (`public/audio/march.ogg`, a loop) were made with Suno. Cuts, falls and voices were made with ElevenLabs (`public/audio/flesh.ogg`, pieces listed in `src/audio.js`); the other sounds are synthesised in code. Typefaces: Zen Antique, Zen Kaku Gothic New (SIL Open Font License). The story and its people are invented.
