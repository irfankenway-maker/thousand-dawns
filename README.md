# A Thousand Dawns

A samurai roguelike for the phone browser and the Steam Deck. You are Hayato Kuga, Hakata Bay, 1281. Fight down four roads to the Khan's flagship; fall, and wake at the same dawn, a little stronger. Everything is real 3D, drawn in code with three.js.

Play: https://thousand-dawns-self.vercel.app

- `npm run dev` to work on it, `npm run build` to build.
- `node scripts/input.test.mjs [pad|touch]` plays the page with a pretend controller and pretend thumbs (needs `npm run dev -- --port 5210`; or set `URL`).
- `node scripts/shot.mjs <out> <steps>` runs steps in the page and takes pictures; `scripts/auto.js` lets a computer player finish whole runs. `scripts/art.mjs` renders the icons and Steam pictures. `lab.html` shows places and figures, `arena.html` a single fight.
- `python3 tools/fonts.py` cuts the typefaces down to the characters in use (English only: the game shows no Japanese writing, signs are drawn in `src/icons.js`). `tools/song.py` arranged the soundtrack.

## Steam Deck

Download `ThousandDawns-SteamDeck.AppImage` from the [latest release](https://github.com/irfankenway-maker/thousand-dawns/releases/latest), make it executable, and add it to Steam as a non-Steam game. It needs no internet, and updates itself from this page's releases when there is some (`desktop/update.cjs`). On opening it puts its own pictures into the Steam library (`desktop/art.cjs`).

To ship a new version: raise `version` in `desktop/package.json`, push to main, then publish a release tagged `v` plus that version. The workflow builds the file and attaches it.

## Where things are

`src/main.js` the run, the hill, what each fight event sounds and feels like; `src/ui.js` screens and fight display; `src/data.js` acts, blessings, shrine, clothes and prices; `src/fight.js` the fighting; `src/foes.js` enemies, generals, duels; `src/clips.js` every pose and cut, `src/rig.js` how bodies move and come apart; `src/body.js` bodies, armour, cloth patterns; `src/places.js`, `land.js`, `grove.js`, `build.js` the twelve places; `src/sky.js` eight times of day; `src/gfx.js` light and film; `src/input.js` touch, keyboard, controller and its layout; `src/audio.js` sounds; `src/talk.js` everything people say (subtitles).

In the code Resolve, the circles above the health bar, is `will`; `resolve` is the old name of Memories, the currency of the shrine. Blood and dialogue can be turned off in Settings.

The soundtrack was made with Suno. Cuts, falls and voices were made with ElevenLabs (`public/audio/flesh.ogg`, pieces listed in `src/audio.js`); the other sounds are synthesised in code. Typefaces: Zen Antique, Zen Kaku Gothic New (SIL Open Font License). The story and its people are invented.
