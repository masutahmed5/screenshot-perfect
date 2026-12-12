# Tasks

## Lesson 01 worksheet fix
- [x] Enable direct entry and range selection for all five L001 tasks, remove its ribbon simulator, and simplify only Step 1’s prompt.
- [x] Verify all five tasks, wrong answers, reset and saved progress, plus unchanged formula and menu controls — 39 tests pass; desktop completes all five tasks, phone B4 entry shows Correct, and no runtime errors or phone overflow occur.

## Publish FILTER, COUNTIF/COUNTIFS and XLOOKUP guides
- [x] Clean the five checklist issues in the three guide files, retaining one Easy practice problem and valid existing destinations; FILTER uses available lessons because its full module has no content yet.
- [x] Verify reference answers, guide links, search metadata and desktop/mobile rendering without changing lesson behavior — 18 tests passed; all three Easy exercises show Correct, valid CTAs open, clean slugs appear in the hub/sitemap, and mobile overflow/runtime checks pass.
- [x] Request publishing of the checked guides — deployment scheduled for https://gridwise-formula-playground.lovable.app; deployment completion is handled by the publishing service.

## Landing FAQ and module terminology
- [x] Rebuild only the landing FAQ as a separate responsive band with the supplied questions, answers and existing module links; keep collapsed answers in the DOM.
- [x] Replace remaining learner-facing “track” wording with “module” while retaining internal route and data identifiers.
- [x] Verify desktop/mobile layout, accordion keyboard behavior and DOM content, module links, lesson loading and relevant tests — build and 19 tests pass; nine FAQs, hidden-answer DOM, Enter controls, three hrefs, mobile overflow and runtime errors checked in the preview.

## Module label corrections
- [x] Align Module 07 and 08 names, summaries and legacy cleaning links with their content; prioritize defined module levels without changing lesson data.
- [x] Verify module cards, module-page links and level rules — six tests passed; both corrected cards and lesson pages verified in the preview without runtime errors.

## Lesson loader extension
- [x] Add missing shortcut and menu-state aliases without changing canonical formats, lesson files, or graders; preserve cells, rules/highlights, traces, selection/view and future expected-state metadata.
- [x] Verify all 91 previously valid lessons are unchanged; 98 lessons now load, including nine numbered Module 07 lessons (checkpoint remains separate). 31 focused tests pass; browser verified lesson links, incorrect/correct menu outcomes, shortcut capture and conditional-formatting/tracing state checks with no runtime errors. Three existing checks remain stale (two assume only Modules 01–02; one expects removed L040 content), unchanged by this request.

## Requested home-page adjustments
- [x] Check conditional Organization/WebSite JSON-LD; skip because no logo image URL exists in the project.
- [x] Move the home-page spreadsheet slightly right and keep “interactive exercises” together on wider screens.
- [x] Apply the Browse all Excel lessons button's existing hover colors at rest.
- [x] Verify desktop/mobile layout, spreadsheet interaction, and unchanged button destination — four viewport sizes checked; SUM returns 347; Browse opens /learn; seven spreadsheet tests pass.

## Practice appearance update
- [x] Use pure-white light-mode practice surfaces and neutral spreadsheet headers, replacing blue practice accents with green without changing landing styles.
- [x] Add direct landing-page access and narrow the default Learn pane to 28%, retaining resizing and mobile views.
- [x] Verify lesson interaction, Home navigation, sizing persistence, desktop/mobile appearance, and existing tests — 42 tests pass; live formula Correct, Home restored landing, 28% reset and resize persistence verified, no runtime errors or mobile overflow.

## Lesson-player redesign (phase-by-phase)
- [x] Phase 0: audit current screens, data, interaction boundaries, tests and requested contrast.
- [x] Phase 1: scoped light/dark foundations and reusable accessible controls — 36 tests passed, live typing/formula/theme checks passed; paused for review.
- [x] Phase 2: practice-only top bar, responsive two-pane shell and accessible persisted divider — keyboard and persistence verified.
- [x] Phase 3: grouped lesson drawer, statuses, search and outside-sheet keyboard shortcut — focus trap, restore and keyboard navigation verified.
- [x] Phase 4: Learn goal, existing cheat-sheet data and read-only worksheet examples — uses supplied content with conservative example fallbacks.
- [x] Phase 5: data-derived checklists, platform toggle, hints, capture escape, feedback and action bar — existing graders/scoring retained; exact-prefix checklist fallback used.
- [x] Phase 6: desktop/mobile, contrast, dark/reduced-motion and keyboard-only verification — 85 tests passed; live 60/70/500, undo/redo, formula 41, range B3:B6 verified. Remaining spec limitations documented in the final review.

- [x] Add practice-only grid navigation, range selection, keystroke display, and synchronized live formula references.
- [x] Connect structured shortcut lessons to the live worksheet; verified live selection, typing 500, undo/redo, formula result 41, mobile row selection, and 70 tests.

- [x] Fix shortcut capture for multi-character Type tokens, shifted symbols, and Mac Fn navigation; verified live L009/L012/L006 shortcut grading and all 62 tests without changing spreadsheet controls.

- [x] Remove old lesson content and empty tracks, retain the updated Track 01, and verify automatic track cards, lesson links, and practice navigation; all 47 tests pass.

- [x] Load array-based JSON tracks directly and expose their 13 numbered lessons in the catalog and browser; unnumbered checkpoint retained in source, outside the numbered catalog.
- [x] Use the structured practice layout for all lessons, with left lesson browser and mutually exclusive hamburger navigation.
- [x] Verify imported questions, existing formula checking, and desktop/mobile navigation.

- [x] Redesign only the learning path, Why Gridwise, and closing CTA; verify existing lesson links and four screen sizes. Placement-test link omitted because no placement test exists and routing is out of scope.

- [x] Redesign only the recognition section and verify its once-on-scroll animation, CTA, and mobile layout.

- [x] Verify Excel-style in-cell editing + click-to-insert cell references in the preview (Sheet.tsx rewrite)
- [x] Add landing-page story sections below hero/stats strip per uploaded brief (new gw- component, nothing else changed)
- [x] Browser-check landing sections (hero unchanged, 360px + 1920px, empty testimonials/founderNote render nothing)
- [x] Add the two supplied descriptions side by side in the closing section; verify desktop side-by-side, mobile stacking, no overflow.
- [x] Update "For every level" section title and description with the supplied copy; verified heading, description, mobile stacking, no overflow.
- [x] Practice page: zoomed-out spreadsheet via single scale setting (0.88), right-side lesson list panel (groups, search, progress, collapse), drawer on tablet/mobile, Prev/Next lesson buttons; landing sheet untouched.
- [x] Show ten track cards, track lesson lists, and first-lesson choices using available content only. Tracks 09–10 are marked coming soon until lesson content is supplied; purchasing remains unchanged.
- [x] Compact only the structured practice workspace and increase its text sizes by 0.5px; verified Track 01 navigation, level filtering, mobile layout, and a correct formula in the live spreadsheet.

- [x] Excel guides: registry, SafeExcelLink, mini practice widget, /excel hub, functions/errors/how-to/compare/shortcuts routes, nav+footer, sitemaps, practice noindex

## Block-based guide adapter
- [x] Extend only the guide normalizer to accept nested page metadata, block sections, related links and practice problems while preserving canonical guides.
- [x] Verify SUMIF/SUMIFS rendering data and practice results (980, 270, 4), canonical VLOOKUP behavior, sitemap registration and browser display — nine tests pass; clean URL, hub, sitemap, SSR content, CTA and live Easy practice verified.

## SUMIF/SUMIFS publishing checklist
- [x] Replace Hard practice with the supplied SUMIFS wildcard formula; clean metadata, notes and related links; retain the combined slug.
- [x] Render inline guide references safely and accept the explicit L082 CTA without changing lesson behavior.
- [x] Verify reference answers, safe links, page metadata, hub/sitemap and desktop/mobile practice in the browser — 14 tests pass; Hard returns 980 and Correct; CTA opens SUMIFS Function; no raw paths, runtime errors or mobile overflow; VLOOKUP remains available.

## Sequential worksheet-operation repairs
- [x] L013: worksheet tabs, add and rename.
- [x] L016: Paste Special.
- [x] L017: fill-series steps 3–5; preserve shortcuts.
- [x] L019: named-range steps 1, 3 and 5.
- [x] L025 and L029: AutoSum menu steps.
- [x] L071: Text to Columns and Flash Fill.
- [x] L089 and L090: PivotTable fields.
- [x] L094: duplicate removal.
- [x] L095: conditional formatting.
- [x] L097: formula display and evaluation menu steps.
- [x] L098: tracing arrows.
- [x] L107: data validation.
- [x] Verify repaired operations sequentially in the live player and run regression tests — all 56 requested tasks show Correct and save successful attempts in desktop browser checks; 112 task and regression tests pass; phone checks pass for worksheet tabs, conditional formatting and data validation after correcting an operation-only overlap; current build is clean.

Scope checked: practice entry and the structured player, the L001 intro adapter, legacy Player/checkStep, read-only LearnPane examples, landing Sheet, and guide MiniPracticeWidget. Only the listed menu-action steps receive the new workspace; default Sheet controls, other graders, permissions, settings and authored example data remain unchanged.
