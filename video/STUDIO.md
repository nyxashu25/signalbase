# Making a DataPit film

Every film is one file, `films/<id>.mjs`, with three parts: the approved words (`rows`), how to photograph
the real app (`shoot`), and how the scenes play (`direct`). `films/home.mjs` is the finished example:
read it first, then this page. The approved scripts are in `SCRIPTS.md`.

    node src/make.mjs <id> --shots --stills 1.2,4,8    photograph the app, then save those frames (both sizes)
    node src/make.mjs <id> --stills 1.2,4,8            only the frames, after changing the direction
    node src/sheet.mjs <id> wide 3                     out/films/<id>/stills/sheet-wide.png (or phone)
    node src/make.mjs <id>                             the finished film: about two minutes; two run at a time
    node src/look.mjs <id> wide 1.5                    frames of the finished film, one every 1.5 s (or phone)
    node src/look.mjs <id> wide 3.2,3.4,3.6            exactly these seconds, large

The site must be running on http://localhost:5173. The first run also records the voice and prints how
long each row takes and how much time is left in its slot.

## rows: the words

One row per line of the script's table: `{ id: '1', at: 0, until: 5, text: '...' }`. Copy the Narration column
**exactly**, with its curly quotes. Leave out the silent hold. `lead` is the pause before the row (0.15 s unless
set), `pauses: { 'person.': 0.4 }` adds silence after a word (written as in the text, punctuation included),
`speed` (1 = normal) should stay between 0.95 and 1.08. Use the spare time for pauses where something has to land:
after a click, before a price, after a question. A row that runs past its slot stops the build.

The voice reads names through the table in `voice/say.py` (`SAY`). The sounds are saved when the voice is made
(see `out/films/<id>/voice/sounds.txt`); if a word would be misread, report it.

## shoot(studio): photographs of the real app

`const app = await studio.open('/app/people', { world, user })` opens the real site with the invented workspace.
Public pages: `open('/pricing', { user: null })`. Options: `width`/`height` (default 1456x819), `css` (extra CSS for the photo).

- `world = createWorld({ plan, lists, saved, revealed, noEmail, earlier, verdicts })`: see `src/world.mjs`. One world shared by
  two `open()` calls is one workspace seen from two seats (`USERS.iris`, `USERS.leo`; needs `plan: 'BASIC'`, Free has one seat).
- `app.page` is a Playwright page: click and type like a person. `app.goto('/app/billing')` moves on, `app.settle()` waits.
- `app.snap('name', { target: locator })` saves a picture and where each target is. `app.type(field, 'text', 'name', targets)` saves one picture per letter.
- `world.delay = 1500` slows the next answer, so a "Revealing…" state can be photographed (`{ settle: false }`).

## direct(kit): the scenes

Everything is a function of time, so any frame can be drawn on its own. Never use timers, CSS animations or random numbers.

- `said('3', 'reveal')` / `saidEnd(...)`: when a word starts or ends. A third argument picks the 2nd, 3rd... time it's said (1, 2...).
  Tie every action to a word this way, never to a guessed second.
- `layer(from, to, { fadeIn, fadeOut })`: a scene. Straight cuts by default.
- `appWindow(layer, { states, view, frame, pointer, marks })`: the app, described above the function in `src/film.js`.
  One photograph replaces the next in a single step, as in the real app: a crossfade would show words twice.
  `view` is the camera (centre and visible width in the app's pixels), `at('shot', 'target', dx, dy)` finds a target.
- `pointer`: the pointer stays inside the window when the page scrolls under it. Buttons give way when pressed; text fields and plain
  links only get the ring (`field: true` or `field: false` on a click decides it by hand).
- `label(layer, 'Already revealed', { from, to, after, strong })`: our own words, always outside the app. Give the window `FRAME.label` while one shows.
- `stagePointer(...)`: the pointer over something that isn't the app. `endCard({ from, action })`: the last two seconds, or a little more.
- `films/props.mjs`: the desk, an unsent message, a sticky note, a sheet of paper.
- `PHONE` is true for the 1080x1350 cut. Pick camera widths for both: `by(wide, phone)` as in `home.mjs`.

## What every film must do

1. **The words are approved.** Don't change, add or drop one. The picture follows the script's own directions as closely as the real product allows.
2. **Every click is seen.** The pointer travels to the control, rests, presses, the ring spreads, then the result shows. Hold the result until it can be read (about a second at least).
3. **Nothing invented.** The app and the pages are photographed, never redrawn. If the script needs something the product doesn't have or do, don't fake it: film what is true and report it.
   No "Verified" badges, phone numbers, database size, customer numbers, or e-mail sequences (none of them is live).
4. **Invented people only**, on `.example` domains. No real person, company, logo or photo, except product names the script itself says (names in plain text only, no logos).
5. **Readable small.** The homepage shows the wide cut about 640 pixels across, and phones about 350. What matters has to be large: a visible width of 600-900 app pixels (wide), 400-520 (phone). Use a full view only briefly to say where we are.
6. **Clear of the captions.** The bottom strip belongs to them. Nothing else goes there.
7. **Labels, notes and outlines** are few, short and in sentence case. The look is flat: white, lavender, violet, no gradients, glow or neon.
8. **Pointer manners.** It never hides what's being talked about and never rests on a control that isn't being used.
9. The film ends with `endCard` showing the prompt from the script's last row, and the narrator has finished before it.
10. No camera move or scene change without a reason; never let a still picture sit longer than about 4 seconds without something happening.

## Shared files

`src/*`, `films/props.mjs`, `voice/*`, `SCRIPTS.md` and everything outside `video/` are shared and must not be changed by whoever makes a film.
Put helpers in your own film files. If something in `src/` is missing or wrong, report it to the main conversation and carry on with another film.

## Putting finished films on the website

    node src/stale.mjs              the films whose video is older than its source: render these again first
    node src/publish.mjs            every rendered film (or name the ones that changed)

Don't edit a film while it renders: its two cuts would no longer match, and nothing would notice.

Publishing writes the light web versions to `frontend/public/assets/films/` and lists them in
`frontend/src/data/films.generated.json`. Commit that list together with the page changes. The video files are
not in git (about 100 MB): copy the folder to the server **before** building there; `RUNBOOK.md` has the commands.
`frontend/src/data/films.js` says which film belongs to which page.

No film starts by itself, so its still picture is what most visitors see. `src/posters.mjs` holds the second each
picture is taken from; a new film needs a line there. Changing one only needs `publish.mjs`, no new render.
