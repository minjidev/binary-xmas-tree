# CLAUDE.md

Binary Christmas Tree — a Christmas card as a static site. The sender hides a message in a 3D tree made of 0/1 glyphs and gets a link; the recipient taps the star and the bits become the letter. Live at https://binarychristmascard.com/ (GitHub Pages custom domain, set in Settings → Pages; the old `minjidev.github.io/binary-xmas-tree/` address redirects there). The domain's DNS is on Cloudflare: four `A` records to GitHub's `185.199.108–111.153` and `www` as a `CNAME` to `minjidev.github.io`, all "DNS only".

The owner writes in Korean. Reply in Korean.

## Commands

```bash
python3 -m http.server 8765 --bind 127.0.0.1   # serve; file:// does not work (CSP 'self')
node tests/card.test.js                         # codec tests, no dependencies
node --check app.js && node --check card.js     # run after every edit: there is no build step to catch syntax errors
```

There is no build, no bundler, no package.json. Files are deployed as they are. Keep it that way.

Deploy: pushing to `main` runs `.github/workflows/pages.yml`, which stamps `app.js`, `card.js` and `fonts/fonts.css` in `index.html` with `?v=<commit>` (Pages caches them for 10 minutes) and publishes the repo root. Open a PR and merge only when the owner says so: `main` is live.

## How the owner wants changes made

- **For every change, say what it was meant to fix and what got better.** One line each is enough.
- **Keep the look.** Digits should read as light, not as data. Do not add features for their own sake; visual quality comes first.
- Motion should be soft and gentle. Sounds must never fight the background carol.
- Korean text is set like a letter: upright serif (Diphylleia, falling back to a myeongjo), regular weight, airy line height, warm ivory. **Never italic for Hangul.**
- Say plainly what you could not verify. Headless results are not proof of how it looks on a real GPU or a phone.

## Files

| File | What it holds |
|---|---|
| `index.html` | Markup, all CSS (inline `<style>`), the CSP `<meta>`. No inline script. |
| `card.js` | Link codec and every check on untrusted input. Pure, no DOM. Exposes `Card` in the page and `module.exports` in node. |
| `app.js` | Everything else, one IIFE: strings (`STR`), GA (`track`), `THEMES`, `flatTree()` (2D tree painter), `liteMode()` (read-only page if three.js fails to load), `start()` (the app). |
| `vendor/three.min.js` | three.js r128, pinned by `integrity` in `index.html`. |
| `fonts/` | Self-hosted woff2 + `fonts.css`. Diphylleia is ~90 unicode-range woff2 slices from `@fontsource/diphylleia` plus `diphylleia-extra` (symbols and combining marks the package leaves out). Text drawn on a canvas must go through `warmFont(text)` first, so its slices are loaded. |
| `tests/` | `card.test.js` (node). There are no browser tests. |
| `tools/make-en.js` | Writes `en/index.html` (English head and words, for English searches) from `index.html` and `STR`. Runs in the deploy, after the stamp; `en/` is git-ignored. It stops the deploy if a tag it rewrites is missing, so run it after editing the head. Card links made on `/en/` use the main address (`HOME_PATH`). |
| `robots.txt`, `sitemap.xml`, `icon*` | For search engines and tabs. |
| `.github/workflows/pages.yml` | Pages deploy: the `?v=` stamp, then the English page. |

`app.js` sections are marked with `/* ---------- name ---------- */` comments: glyph atlas, geometry, binary snow, star, message → garland bits, bits → letters, modes, music box, theme, sizing, interaction, send as a card, language, backdrop, countdown, loop.

## The scene

One `THREE.Points` with a custom `ShaderMaterial`; each point is a `0`, `1` or glow sprite from a 3-cell canvas atlas. Particle kind is `aRand.w`: 0 foliage, 1 garland, 2 ornament/light, 3 ground ring, 4 star.

- The tree skeleton is fixed and seeded (12 tiers of boughs). Typing only changes garland bits, bulbs, star points and width, so the tree eases instead of jumping.
- Garland = the message's UTF-8 bits repeated along a spiral. One bulb per character. Star points = `4 + words % 5`.
- Particle counts are capped by constants (`N_FOL`, `N_GAR`, `N_ORN`, `N_LIT`) with lower tiers for mobile and low-end devices. Message length never raises them.
- Modes: `0` tree, `1` letter. `goMode()` switches; the reveal choreography (`revOn`, `revT`, `REV_TOTAL`) runs at `revScale` 1 for recipients and 1.7 otherwise. All bits gather together in reading order; there is no first-letter-alone stage any more.
- The readable letter is a plane (`glowMesh`) sampling `sharpTex`, drawn from the same canvas layout the bit targets come from, so text and bits cannot drift apart. Colour emoji keep their own colours; plain text is tinted ivory.
- `textRaster()` caches the costly half of `buildText()` (line layout, rasterising, `getImageData` on a `willReadFrequently` canvas) and `prewarmText()` runs it in idle time after the intro, so the star tap does not freeze phones.
- Camera framing is computed from the free screen area in `layoutCam()`. On phones with the compose sheet open the frame loop fits the whole tree above `#cardForm`, measured from `visualViewport.offsetTop` because iOS pushes the page up when the keyboard opens. `body.kbd` is the compact form while the keyboard is up; `body.composing` hides the page's bottom block, which would otherwise show through iOS's keyboard bar.
- Drawing resolution: up to 3x on phones, 2x elsewhere. When frames are slow `tuneDpr()` tries 1.5x for under a second and keeps the sharpest of full, 2x and 1.5x that is as smooth as that, because Low Power Mode caps every page at 30fps.
- First look: once per browser (`bt-seen`), on the start screen only. A greeting is written under a dim tree, its letters glide in one by one, and the tree lights up from where each lands (`uLit`, `uLookOn`); two short captions say what is happening (`startLook`, `tickLook`, `endLook`). The button or Escape skips it; a tap on the screen only starts the music, and the sound hint stays up until then. Never before a card, with reduced motion, or without WebGL. To see it again, delete `bt-seen`.
- A title letter's flight (`startFly`, drawn on a canvas in `#fly`): its bits leave along one thread of light and melt into the garland, which glows there; nothing flies back.
- No WebGL: `start()` swaps `THREE.WebGLRenderer` for `flatRenderer()` (2D tree, `body.flat`) and every feature keeps working.

## Rules that are easy to break

- **Blending stays `THREE.AdditiveBlending`.** A `CustomBlending` variant once looked right in the software renderer and made the whole tree invisible on a real GPU.
- **`THEME_KEYS` order in `card.js` is part of the link format.** Never reorder or remove entries; append only.
- **Old links must keep opening.** Both `#c-<hex>` and `#b-<base64url>`; `tests/card.test.js` has a compatibility group. Do not loosen or tighten `readCard` without adding a test.
- **User text reaches the DOM only through `textContent`, `value` or canvas `fillText`.** No `innerHTML`, no `eval`, no user data in CSS or GLSL. No `console.*` output.
- **Nothing typed is stored or sent.** `localStorage` holds only `bt-lang` and `bt-seen` (`1` once the first look has played or been skipped). GA events go through `track()`, which drops any parameter that is not in `PARAM_VALUES`. `page_location` is sent without the fragment.
- **CSP**: scripts are `'self'` plus the gtag loader and the Cloudflare Web Analytics beacon (`CF_TOKEN`). Adding an inline script, a new external host or a `style` from another origin will break silently in production. If `vendor/three.min.js` changes, recompute the hash: `openssl dgst -sha384 -binary vendor/three.min.js | openssl base64 -A`.
- **Do not put statements between an `if {}` and its `else`**, and keep string literals on one line: past patch scripts broke the file both ways. Always run `node --check`.
- **Mobile input**: `scrub()` must not rewrite a field during IME composition (`el.__ime`), or Hangul input breaks. Enter/Escape handlers check `e.isComposing`.
- **Every path in the page stays relative** (`app.js`, `fonts/…`, `og.png`), never `/…`: the site has lived under `/binary-xmas-tree/` and now at the domain root, and relative paths work in both. Only the `og:*`, `twitter:image`, `canonical` and `hreflang` tags, `robots.txt`, `sitemap.xml` and `tools/make-en.js` hold the absolute domain; change them together if the domain ever changes.
- **Keep `src="app.js"`, `src="card.js"` and `href="fonts/fonts.css"` exactly like that in `index.html`**: the deploy step's `sed` matches those strings to add `?v=`.

## Test hooks

`app.js` exposes a few globals for manual testing in the console:

- `window.__manual = true` (set before load) stops the rAF loop; call `window.__frame(performance.now())` to step.
- `window.__t = seconds` pins the scene clock; each step then advances internal timers by 1/30 s.
- `?stat` in the address shows fps and the drawing size in a corner (works on a phone).
- `window.__keepsake()` builds the 1080×1920 keepsake canvas.

CSS transitions and `setTimeout` still run on real time, so stills taken right after a class change can lag.

## Known leftovers

- A faint dark halo around bulbs (side effect of additive blending on a transparent canvas).
- Trees for short sentences look alike.
- The keyboard layout has been checked on one real iPhone; Android and in-app browsers (KakaoTalk) only in emulation.
- GitHub Pages cannot send response headers, so `frame-ancestors` and friends are not set. See `SECURITY.md`.
- Deferred ideas, not started: several art directions for the tree, a "grow it differently" button with the variation stored in the link.
