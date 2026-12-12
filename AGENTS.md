<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the recognition comparison in an isolated presentation component with scoped animation styles; it must not alter the interactive lesson spreadsheet.
- Keep landing learning-path, trust, and closing visuals in presentation-only sections with scoped styles and existing lesson destinations so they cannot affect lesson behavior.
- Normalize array-based source tracks through the track adapter and auto-register them; keep the strict content schema intact so malformed lessons remain detectable.
- Track adapter fallbacks must preserve canonical validation fields and all exported expected-state metadata; normalize only missing aliases so existing grading remains unchanged.
- Practice routes use the structured player; legacy lessons retain their original grader through a presentation adapter to preserve answer rules and progress IDs.
- Practice uses its dedicated WorkspaceShell and modal lesson drawer without persistent navigation; AppShell retains existing navigation on other pages.
- Derive visible skill tracks and counts from registered lesson content; prefer defined module levels and fall back to lesson levels for unknown modules so curated badges stay correct while new JSON tracks appear automatically.
- Prefer updated content/lessons track files over matching src/lessons files, normalizing both through the strict track adapter to prevent stale duplicates.
- Scope compact practice sizing and typography to the structured workspace so landing spreadsheets and other pages remain unchanged.
- Structured shortcut lessons capture normalized chords from the practice worksheet; practice-only navigation and selection live in the sheet adapter, preserving standard/landing sheets and existing formula graders.
- Preserve shortcut validation metadata so navigation lessons verify actual worksheet destinations and ranges as well as the accepted chord sequence.
- Keep lesson-player foundations under `.gw-lesson-player` and reusable presentation primitives in `components/lesson-player`; scoped tokens and explicit keycap platforms prevent changes to landing styles or shortcut grading.
- Version persisted pane sizing when its default changes so old saved widths do not hide the updated layout; subsequent user resizing remains persistent.
- Derive presentation checklists from exact accepted-event prefixes and read-only examples from supplied lesson data; never let inferred presentation state replace lesson graders or progress IDs.
- Public Excel guides live in the `src/data/excel-content.ts` registry; only `published` entries resolve, list, or enter sitemaps, and cross-links go through `SafeExcelLink` so drafts never produce internal 404s. Practice routes stay `noindex, follow`.
- Render authored inline guide links through GuideProse and SafeExcelLink, not raw HTML or arbitrary anchors, so unpublished destinations remain readable text.
- Guide CTAs without an existing lesson target open the available lesson catalog; never invent lesson IDs or link to empty modules, to avoid dead practice destinations.
- Scope introductory worksheet-state controls and grading to L001 through the intro-sheet adapter; retain all other menu, shortcut and formula graders to avoid changing unrelated lessons.
- Route only the explicitly repaired menu-action lessons through the worksheet-operations workspace; grade actual workbook cells and operation settings, preserve canonical expectations, and leave all other lesson types and graders unchanged.
- Optional Sheet appearance, initial ranges and fill handles are supplied exclusively by worksheet-operations; keep default spreadsheet display, selection and keyboard behavior unchanged.
