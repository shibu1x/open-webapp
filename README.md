# TSV → Markdown Table

A Vue app with three screens (tab switcher in the header):

1. **TSV → Markdown Table** — convert tab-separated text (e.g. a copy from Excel / Google Sheets) into Markdown table syntax.
2. **Kanji Zoom** — enlarge text character by character; adjustable size, "kanji only" filter, and a fullscreen view with arrow-key / click navigation.
3. **Date Calc** — days between two dates, or a date shifted forward/backward by a number of days.

Vite + Vue 3 + TypeScript, `<script setup>` + Composition API.

## Features

### TSV → Markdown Table

- Paste TSV and see the Markdown table update instantly (reactive)
- Options
  - First row is the header (when off, `Column 1, 2, ...` is generated)
  - Trim leading/trailing whitespace from each cell
  - Pad columns to equal width so cells line up in a monospaced font (fullwidth chars counted as width 2)
  - Alignment: None / Left / Center / Right (controls the `:` in the separator row)
- Escapes `|` and `\`, converts in-cell newlines to `<br>`, pads ragged rows with empty cells
- Copy output to clipboard / load a sample

### Kanji Zoom

- Splits the input into characters (whitespace dropped) and shows each one big in a grid
- Size slider (3–24rem) and a "kanji only" filter (CJK ideographs)
- Click a character for a fullscreen view; navigate with ← / → (or ↑ / ↓), close with Esc / click

### Date Calc

- **Days between two dates** — pick a From and a To date; shows the whole-day count (`To − From`, negative when To is earlier)
- **Add days to a date** — pick a date and a whole number of days (negative to go back); shows the resulting date and its weekday
- All math is done in UTC, so it is unaffected by the local time zone or DST

```sh
cd app
npm install
npm run dev        # dev server (http://localhost:5173)
npm run build      # vue-tsc type-check → production build
npm run preview    # preview the production build
npm run type-check # type-check only
```

To run with Docker, from the repo root: `docker compose up front`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yaml`, which builds `app/`
and publishes `app/dist` to GitHub Pages. Enable it once under
**Settings → Pages → Build and deployment → Source: GitHub Actions**. The Vite
`base` is set to `/<repo-name>/` at build time.

## Structure

```
app/src/
├── main.ts                         entry point
├── App.vue                         page layout + screen switcher
├── assets/main.css                 theme variables (light / dark)
├── components/TsvToMarkdown.vue     TSV screen: input / options / output UI
├── components/KanjiZoom.vue         Kanji Zoom screen: grid + fullscreen view
├── components/DateCalc.vue          Date Calc screen: diff + add-days UI
├── composables/tsvToMarkdown.ts     conversion logic (pure, UI-independent)
├── composables/kanjiZoom.ts         char split / kanji test (pure, UI-independent)
└── composables/dateCalc.ts          date parse / diff / add-days (pure, UI-independent)
```

Each screen's core logic lives in a `composables/*.ts` file with no UI dependency, so it is easy to unit-test or reuse elsewhere.
