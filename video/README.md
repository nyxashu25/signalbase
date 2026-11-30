# DataPit product tour (motion graphics)

A 72-second 16:9 tour and a 30-second 9:16 cut of the DataPit app, built from
code: every frame is HTML rendered by headless Chrome, and the music is
synthesised from scratch (nothing to license).

```
cd video
npm install          # playwright-core (uses the installed Chrome) + ffmpeg-static
npm run build        # music, then both videos -> out/datapit-tour-wide.mp4, out/datapit-tour-tall.mp4
```

- `node src/render.mjs wide --stills 4,19.5` renders single PNG frames to
  `out/stills/` for checking a change without a full render (about 75 s for
  the wide video, 30 s for the tall one).
- `src/timing.mjs` is the shared clock: 120 BPM, one bar = 2 s, scenes start
  on bar lines. Change a scene's length there and both picture and music follow.
- `src/stage.html` + `src/stage.js` draw the scenes; `window.seek(t)` is a
  pure function of time. `src/music.mjs` writes the score; `src/render.mjs`
  captures frames in parallel and encodes H.264 (BT.709) with AAC at about
  -15 LUFS.

What it may show: only what is live today (see `frontend/src/data/live.js`).
No database size, no phone numbers, no "verified" badges, no sequences. Every
person and company is invented, and their domains were unregistered when
written. Prices and credit costs come from `frontend/src/data/plans.js` and
`facts.js`; update the copy in `stage.js` if those change.
