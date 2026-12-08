# Excel guide pages (drop-in folder)

Put one JSON file per page in the right folder. The file name becomes the address:

- `functions/xlookup.json` → `/excel/functions/xlookup`
- `errors/ref.json` → `/excel/errors/ref`
- `how-to/freeze-panes.json` → `/excel/how-to/freeze-panes`
- `compare/vlookup-vs-index-match.json` → `/excel/compare/vlookup-vs-index-match`

Copy `functions/vlookup.json` as your template. Required: `title`, `intro`.
Recommended: `topic` (short name for buttons, e.g. "XLOOKUP"), `h1`, `metaTitle`, `metaDescription`,
`excelVersion` ("All Excel versions" | "Excel 365 / 2021+" | "Excel 2019+"), `cta.lessonId`.
Set `"published": false` to hide a draft. Links to pages that don't exist yet show as plain text.
