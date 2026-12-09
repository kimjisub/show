# Contributing

Thanks for helping. show is used daily, so changes are judged by whether they make the next page easier to read.

## Ground rules

- Skill docs (`SKILL.md`, `steps/`, `catalogs/`, `variants/`) are in Korean. Issues and pull requests in English are fine.
- Pages never call out to the network. CSS, fonts, scripts and images are inlined by the renderer. The screen canvas is the only exception.
- The kit draws its own SVG. If a figure is missing, add a tag or a recipe rather than a runtime library.
- Do not commit personal data, real customer names or internal URLs in examples. Use roles and example values.

## Try a change

```bash
node skills/show/scripts/show.mjs setup                       # once: ~/.show and Playwright
node skills/show/scripts/show.mjs work my-change              # prints a work folder
cp skills/show/assets/image.src.html <work folder>/test.src.html
node skills/show/kit/render.mjs <work folder>/test.src.html --png
```

The renderer prints a visual check. A change to `kit/` should leave existing pages passing: render the three skeletons in `assets/` (page, report, image) and one page that uses the tag you touched. Attach the before and after PNGs to the pull request.

## Versioning

Bump the version in both files in the same commit:

- `.claude-plugin/plugin.json`
- `.claude-plugin/marketplace.json` (`metadata.version` and the plugin entry)

Patch for fixes, minor for new tags, rules or outputs. Add a line to [CHANGELOG.md](CHANGELOG.md).

## Translations

READMEs live at `README.md` (English, the source), `README.ko.md`, `README.ja.md` and `README.zh-CN.md`. When you change the English README, update the others in the same pull request, or open an issue naming the sections that are behind. New languages are welcome as `README.<lang>.md` with a link added to the language line in every README.

## Reporting a broken page

Include the `*.src.html` (with private values replaced), the render output and the PNG or a screenshot of what looks wrong.
