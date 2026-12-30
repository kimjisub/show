# Changelog

Versions follow `.claude-plugin/plugin.json`. Until 3.31.0 show lived in [agent-kit](https://github.com/kimjisub/agent-kit) under `plugins/show/`; its history was carried over into this repository. Commit messages are in Korean.

## 4.2.2 (2026-12-30)

- An image page opened as a link on a phone is now shown whole, scaled down like the PNG, instead of being squeezed into the phone's width. The server does the same for pages published earlier.

## 4.2.1 (2026-12-30)

- More room around the floating table of contents: a wider gap to the text, looser lines, and a lower start.

## 4.2.0 (2026-12-30)

- The before and after slider follows the mouse without pressing. On touch screens you still drag.
- The comparison is one plain block: before, the view switch and after on one line, the image, then the captions. No bands or boxes. The views are now called 나란히, 겹쳐 보기 and 바뀐 곳.
- The table of contents floats right beside the text as plain titles, instead of a full-height panel on the left edge. Document title, counts and reading time are gone from it. Below 1100px it opens as a small card.
- Lighter step playback controls.

## 4.1.0 (2026-12-30)

The viewing tools removed in 4.0.0 are back for pages handed over as a link. An image in the conversation is still the default, and answers still come back in the conversation.

- Restored the slider and difference view (`.pair[data-compare]`), step playback (`.ve-steps`, `data-s`), linked highlighting (`data-ref`) and the screen canvas (`<ve-canvas>`, `scripts/canvas/`).
- New `variants/interactive.md`: when a link is worth adding to the image, and how to hand over both.
- Image pages show a compared pair side by side. Step playback or a canvas in an image page is a render error.
- Still gone: `<ve-ask>`, `<ve-check>`, comments, the send button, the reply endpoints, `show.mjs wait` and its siblings, entrance motion and flow dots.

## 4.0.0 (2026-12-29)

Pictures go into the conversation and answers come back in the conversation. Everything that made a page interactive is gone.

- Removed collecting decisions and comments on the page: `<ve-ask>`, `<ve-check>`, the send button, the server's reply and watch endpoints, and `show.mjs wait`, `watch`, `take`, `done`, `inbox`. Draw decisions as numbered items with a recommendation instead.
- Removed step playback (`.ve-steps`, `data-s`), linked highlighting (`data-ref`), flow dots (`data-flow`), entrance motion, and the slider and difference view (`data-compare`). `.pair` still puts two captures side by side.
- Removed the screen canvas (`<ve-canvas>`, `scripts/canvas/`), so pages have no external requests without exception.
- An image is the default output. Over the size limit, split it into several images. `show.mjs publish` stays for links to HTML, PNG, PDF and folders.
- The renderer now fails on any `<ve-...>` tag the kit does not have, so an old source does not lose a block silently.
- The `UserPromptSubmit` hook command is now `show.mjs note --hook` (was `inbox --hook`). If you wired it by hand, change the command.
- Pages already published keep opening. Replies they received stay on disk under `pages/<id>/replies/` and are not served.

## 3.31.1 (2026-12-09)

- Data tags (`<ve-line>`, `<ve-seq>` and others) in image pages now render labels at 22.4 px instead of 17.5 px, so they pass the kit's own 18 px floor. Screen pages are unchanged.

## 3.31.0 (2026-12-09)

- Moved out of agent-kit into its own repository. The repository root is the plugin and carries a single-plugin marketplace (`/plugin marketplace add kimjisub/show`). `show@jisub` in agent-kit points here.

## 3.30.0 (2026-12-02)

- Images are always captured on a 4:3 canvas (1400x1050), so several images posted in a row are not cropped in chat previews.
- Each captured image is checked for being an error screen.

## 3.29.0 (2026-12-02)

- Pages keep only what the reader needs: no process notes, file paths, commit hashes or source lines unless they change a decision. The renderer flags them in images.

## 3.28.0 to 3.28.1 (2026-12-02)

- Image captions sit above the figure; image height is capped at 1,050 px.
- Before and after pairs stand side by side in images.

## 3.27.0 (2026-12-02)

- The renderer flags mixed sentence endings, characters that cannot be typed on a keyboard, and the number of checks behind a stat card.

## 3.26.0 to 3.26.1 (2026-12-01)

- show reports the terminal width so images are sized for narrow terminals. Pairs with the inline-images mod in agent-kit.
- Compared items carry a photo and a link (`data-item`, `data-link`), checked by `png.mjs`.

## 3.25.0 (2026-11-24)

- When the subject can be seen (a product, a place, a screen), its photo comes first. `data-photo` does not count as a screenshot.

## 3.23.0 to 3.24.0 (2026-11-23)

- Scope check (`<ve-scope>`), project map (`<ve-map>`) and comprehension check (`<ve-check>`) tags.
- One shared space at `~/.show` for work folders, Playwright and published pages; images get a web address as well as a local path.

## 3.17.0 to 3.22.1 (2026-11-11 to 2026-11-23)

- Before and after pairs become cards per figure; narrow and full-page captures stack.
- Completion reports use a picture even when no screen changed.
- Before and after numbers are drawn as arrows from the old value to the new one (`<ve-shift>`).
- In Claude Code, reports are sent as pictures whatever the view.
- The nudge blocks only strong signals; images and pages are split by size.

## 3.13.0 to 3.16.0 (2026-11-10)

- Messenger images and report pages become separate paths.
- Late replies ride along with the next prompt; older versions of a page link to the newer one; the server can run as a service.
- An optional Stop hook sends an answer back for a picture before it ends (`show.mjs nudge install`).
- Real maps, image sets, decision rationale and reading numbers from screens.

## 3.9.0 to 3.12.0 (2026-11-08)

- Screen canvas: live screens per step, joined by arrows from the buttons that lead on, embeddable with `<ve-canvas>`.
- `render.mjs --pdf` exports an A4 PDF and links it from the page.
- Pages are written in the reader's words; work results are reported as results.

## 3.8.0 (2026-10-29)

- Number figures can be written as Vega-Lite specs and are drawn as static SVG at render time.

## 3.7.0 (2026-10-25)

- Results can be handed over as a single PNG.

## 3.1.0 to 3.6.3 (2026-10-21 to 2026-10-24)

- One standard document look: white page, one accent color, no grids, shadows or entrance motion.
- Comment and question UI, and a marker for the session waiting on the page.
- Print as a paper document with 20 mm margins.
- Screens that changed are shown as same-range before and after captures.
- Decisions start unselected and accept drawings and free text.
- Each kind of information gets its figure; the renderer flags numbers and flows left in prose.
