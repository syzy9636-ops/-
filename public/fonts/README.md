# Local typography assets

The current knowledge workbench uses upright, self-hosted fonts declared in `src/vfx-fonts.css`.

- `VFX Heading`: derivative subset of Source Han Sans CN v1.000 Heavy. It is used at its native 900 weight for the archive title and monogram. The small title subset contains 105 glyphs and is approximately 36 KB.
- `VFX Reading`: derivative subsets of Source Han Sans CN v1.000 Regular, Medium and Bold, used for record names and reading. These original files embed Apache License 2.0, not the OFL used by newer releases. See `SourceHanSans-Apache-2.0.txt` and the retained original license metadata.
- `VFX Index`: derivative subsets of Rajdhani Medium, SemiBold and Bold, used for numeric indices and small technical labels. Source: https://github.com/google/fonts/tree/main/ofl/rajdhani. See `Rajdhani-OFL.txt`.

The old `VFX Display` Smiley Sans file remains only as a historical asset. It is not declared or preloaded by the current workbench. The rejected slanted typography stylesheet is no longer imported.

All modified fonts have new primary names; original copyright and license metadata remain embedded. Only glyph subsetting, WOFF2 conversion and derivative naming were performed. No commercial DIN or other system font has been redistributed.

Reading subsets cover the shipped UI and knowledge text; the heading subset is intentionally restricted to the known title/brand and Latin set. New content may need regeneration; characters outside the subsets use the declared fallback. `font-build.json` records original metadata, coverage and sizes. Asset totals include historical files and do not equal initial network transfer.

Current operation and viewport checks: `.preview-check/workbench-interaction.json` and `.preview-check/workbench-production.json` in the project root. Old typography reports describe the previous, rejected visual treatment.
