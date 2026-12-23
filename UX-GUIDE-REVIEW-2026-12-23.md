# Dashboard 2.0 — continued UI/UX and illustrated licensed-video guide

Target: KKJP-PS/bv-dashboard, https://kkjp-ps.github.io/bv-dashboard/
Baseline: d23646d2bc73320802db8cf3ad106c0ffb5c3281 (confirmed remote main before edits).

## Completed

- Home introduction explains BlendVision One VOD → CPM → courses/categories/tests for AiM. Preserved existing status cards, daily work, checks and safety notice.
- Five Home SOP links route to the correct module and open its existing guide; no duplicate full manuals on Home.
- Video guide uses a focus-managed floating dialog with individual, selected-batch and whole-library completion explanations and actual action glyphs.
- Original batch controls moved in-place: selected count → standalone subtitles → AI choices → Run → Encoding → CPM → cancel selection → separated deletion. All checkboxes, handlers, payloads and preset/custom Encoding validation retained.
- Three existing user-requested Drive reference links retained for CPM guides with new-tab/opener protection.
- Licensed-video guide replaced with complete Chinese/Japanese content: name comparison, recommended direct sync, individual rename, seven-step CSV method, annotated before/after table and inline SVG, CSV cautions, publish/unpublish workflow and final checks. Synthetic examples only.
- Name entrance gaps closed with a loaded-list sync button and individual editor. They invoke only the existing guarded commands via BVLocalOperations. Synchronization covers loaded mismatches, not selection; it is blocked for the existing narrowed media-source context. Original row synchronization remains available.

## Validation

- All offline runtime suites, workflow restrictions and public artifact validation pass.
- 118 original UX browser checks + 54 Production browser checks + 50 new guide checks + 40 new name-entrance checks = 262.
- Guide/editor tested in Chinese and Japanese on desktop, narrow and short screens.
- Production review/cancel, renewed exact-Org approval, command expiry/revocation behavior and QA permission gates remain protected.
- Original inline API core and all uiUxProtectedHashes unchanged; original CPM update payload retained.
- All BV requests mocked or blocked. No real token, customer data, API requests or writes.
- Site package: 27 allowlisted static files plus release.json and .nojekyll (29 total). Tests, output/screenshots, repo documents and local services are not published.

## Boundaries

- This is browser/UI and mocked transport validation, not real-account integration certification. Async/backend behavior and failure outcomes still require the user to reload and review results.
- Individual rename and synchronization retain the existing CPM setting/fallback update semantics, rather than introducing a new endpoint or payload.
- Only KKJP-PS is targeted. KKCJP, GitLab and bv-dashboard-local-preview are not modified.
