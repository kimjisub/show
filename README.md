<div align="center">
  <h1>show</h1>
  <p>An agent skill that turns answers you would have to redraw in your head into a picture: diagrams, charts, before and after, real screenshots, diffs.</p>
  <p><b>English</b> | <a href="README.ko.md">한국어</a> | <a href="README.ja.md">日本語</a> | <a href="README.zh-CN.md">简体中文</a></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License: MIT"></a>
    <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkimjisub%2Fshow%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&style=flat-square&color=287A3D" alt="Version"></a>
    <a href="https://github.com/kimjisub/show/stargazers"><img src="https://img.shields.io/github/stars/kimjisub/show?style=flat-square" alt="Stars"></a>
    <img src="https://img.shields.io/badge/Claude%20Code-supported-6B5B95?style=flat-square" alt="Claude Code">
    <img src="https://img.shields.io/badge/Codex%20%7C%20Gemini%20CLI%20%7C%20Hermes-skill%20folder-222222?style=flat-square" alt="Other agents">
  </p>
</div>

<p align="center"><img src="docs/images/hero.jpg" alt="Left: an agent's answer drawn as ASCII boxes in a terminal. Right: the same answer as a show image with three numbers and a flow diagram" width="960"></p>

```
> show me how a read goes through the cache
> compare p95 latency across the last four releases
> report what changed, and what changed outside what I asked
> send it as an image for Slack
```

## Why

Agent output arrives as text. When the answer is a structure, a flow, a set of numbers or a before and after, the reader has to rebuild the picture in their head line by line. Agents then reach for ASCII boxes, which wrap and misalign as soon as the terminal is narrow or the labels are not Latin.

show finds the spot where the reader gets stuck and draws that spot instead. The result is a PNG the reader sees right in the conversation. For documents people keep or pass on, the same source also renders to one self-contained HTML file (it opens anywhere, also on a phone, with no external requests) or an A4 PDF. A renderer opens every page in a headless browser and refuses overlapping labels, text that spills out of a figure, squashed screenshots and labels too small to read. When a difference only shows by sliding between two versions or stepping through a flow, the picture comes with a link to a page that does that. Decisions are drawn as numbered items with a recommendation, and the reader answers in the conversation.

## What it draws

| | |
|---|---|
| <img src="docs/images/demo-flow.jpg" alt="Image: 94% of reads never reach the database, with three numbers and a flow from app to API to Redis and Postgres" width="420"> | <img src="docs/images/demo-line.jpg" alt="Image: p95 latency fell from 820 ms to 310 ms, a line chart over four releases with the cache release marked" width="420"> |
| **Structure and flow.** Boxes and arrows on a grid, with the numbers that matter next to them. | **Trends.** A line over releases, with the event that moved it marked on the axis. |
| <img src="docs/images/demo-scope.jpg" alt="Image: two changes landed outside the request, three columns for what was asked, what changed outside it, and what it reaches" width="420"> | <img src="docs/images/demo-seq.jpg" alt="Image: checkout retries the payment once, a sequence diagram between app, checkout and payments" width="420"> |
| **Scope check.** What you asked for, what changed outside it, and what it reaches, each tagged by how it was confirmed. | **Sequences.** Calls between services in order, with the changed call highlighted. |

These are images the skill rendered from short page sources written in Korean. The page text follows the language you talk in; the kit's own labels (legends, tags) are Korean for now, see [FAQ](#faq).

Building blocks the agent picks from:

| Need | What show uses |
|---|---|
| Structure, data flow, state | `<ve-flow>` boxes and arrows, numbered steps, step playback on a linked page, hand-drawn SVG |
| Numbers | `<ve-bars>`, `<ve-waffle>`, `<ve-stack>`, `<ve-line>`, `<ve-shift>` (before to after), Vega-Lite specs drawn from a data file |
| Order and time | `<ve-seq>` sequence diagrams, `<ve-timeline>` |
| Comparison and choice | `<ve-matrix>`, `<ve-quad>` (2x2), before and after screenshot pairs, with a slider and difference view on a linked page |
| Change review | `<ve-scope>` (asked, outside, reach), rendered `git diff`, `<ve-tree>` |
| Screens | real screenshots with numbered marks, a canvas of live screens joined at the buttons that lead on |
| Reports | counted verdicts, numbered decisions, phone layout, A4 print and PDF |

## Install

### Claude Code

```
/plugin marketplace add kimjisub/show
/plugin install show@show
```

It runs as `/show:show`, and the agent also picks it up on its own when an answer needs a picture. The plugin adds a `UserPromptSubmit` hook that tells each new session how to hand over a picture. Already using [agent-kit](https://github.com/kimjisub/agent-kit)? `show@jisub` points to this repository.

### Codex, Gemini CLI, Cursor, Hermes and other agents

show is a plain `SKILL.md` folder with Node scripts. Install it with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add kimjisub/show
```

Or copy `skills/show/` into your agent's skills folder. With [skillshare](https://github.com/runkids/skillshare): `skillshare install kimjisub/show/skills/show`.

### First run

```bash
# once per machine: ~/.show, Playwright, local server
node <skill folder>/scripts/show.mjs setup

# or also keep the server running across reboots
node <skill folder>/scripts/show.mjs setup --service
```

| Needs | Used for |
|---|---|
| Node.js 18+ | rendering (`kit/render.mjs`) and the local server (`scripts/show.mjs`). No npm packages to install |
| Playwright | the visual check after each render, screenshots, PNG output. `setup` installs it once into `~/.show`; it falls back to an installed Chrome |
| Python 3, Pillow | drawing diffs, stitching long screenshots |
| Chrome | print check. With `pdftoppm` it also exports each page as PNG |

## How it works

1. **Find the bottleneck.** The agent names what the reader cannot picture from text: a size, an order, a structure, a change. Text that already reads well stays text.
2. **Gather real material.** Screenshots are taken from the running app, diffs come from `git diff`, numbers from real queries. Anything made up to illustrate is labeled as a mock.
3. **Write a page source.** A short `*.src.html` with kit tags such as `<ve-flow>` or `<ve-line>`. The renderer computes coordinates, so the agent writes values, not pixels.
4. **Render and check.** `kit/render.mjs` inlines CSS, fonts, scripts and images into one file, opens it at phone and desktop widths, and fails on overlapping labels, overflow, squashed images and tiny text. `--png` makes a 1400x1050 image, `--pdf` an A4 PDF.
5. **Hand it over.** The agent opens the PNG, then puts it in its answer. `show.mjs publish` also stores the page and the PNG in a local shared space served at `127.0.0.1:4580/p/<id>/`, for readers on another device and for documents worth keeping.

The server binds to 127.0.0.1 only. How you expose it to other devices (a VPN, a reverse proxy) is up to you; tell show the address with `show.mjs config public <url>`.

## What's inside

```
.claude-plugin/        plugin.json and a single-plugin marketplace
hooks/hooks.json       UserPromptSubmit hook: how to hand over a picture
skills/show/
  SKILL.md             entry point: purpose, principles, procedure
  steps/               document, build, draw, output
  catalogs/            figure choice, data tags, page recipes, style, Vega-Lite
  variants/            change reports, data, screens, drawings, slider and steps, screen canvas
  assets/              page, report and image skeletons
  kit/                 CSS, SVG defs, scripts, renderer, visual check, PNG and PDF output, bundled fonts
  scripts/             shared-space server, screenshots, diff to HTML, marks, stitching
docs/images/           README images
```

## FAQ

**Why are the skill docs and page labels in Korean?**
show is built and used daily in Korean. The instructions the agent reads, verdict words and the kit's labels are Korean. The content of a page follows the language of your conversation, so an English request gives an English page with a few Korean labels from the kit. English kit labels are on the roadmap.

**Does it need Claude Code?**
No. Any agent that reads a `SKILL.md` folder and can run Node works. The prompt hook and the optional Stop hook (`show.mjs nudge install`) are Claude Code only.

**Does a page call out to the internet?**
No. CSS, fonts, scripts and images are inlined, so a page opens offline and stays the same. The one exception is the screen canvas, which loads React Flow from esm.sh inside its own frame.

**Why not Mermaid?**
The kit draws its own SVG so the renderer can measure every label and box and refuse a broken figure before anyone sees it.

## Roadmap

- English labels in the kit
- A component catalog so pages are assembled from typed parts instead of hand-written HTML

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to render, check and version a change. Release notes are in [CHANGELOG.md](CHANGELOG.md).

## Credits

The kit, figure principles, style guide and page recipes started from [visual-explainer](https://github.com/nicobailon/visual-explainer) v0.14.0 by Nico Bailon (MIT) and were rewritten for this procedure; the original notice is in `skills/show/kit/LICENSE`. The PNG font ShowKo is a subset of [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 under SIL OFL 1.1 (`skills/show/kit/fonts/OFL.txt`). Charts use [Vega](https://github.com/vega/vega) 6.4 and [Vega-Lite](https://github.com/vega/vega-lite) 6.5, bundled into `skills/show/kit/vendor/vega.mjs` under BSD-3-Clause (`skills/show/kit/vendor/VEGA-LICENSE`).

## License

[MIT](LICENSE)
