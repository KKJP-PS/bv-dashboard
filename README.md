# BV Dashboard 2.0

Public interface: **https://kkjp-ps.github.io/bv-dashboard/**

The interface is public; each user provides their own BlendVision API token. There is no site login, shared token or shared password. API access is subject to BlendVision server-side authorization.

## Features

Unified video/subtitle list, CPM management, Chinese/Japanese UI, cancellable full-library background inspection, five-minute complete-result cache, missing-only generation with candidate revalidation, confirmed subtitle ZIP export, compact row actions and preserved status on language changes.

## Safety and credentials

- API tokens remain in the current page's memory; they are not saved with Profiles. Refreshing/leaving the page clears them, and old saved tokens are removed rather than restored.
- No credentials or tenant configuration are embedded in the site or CI artifacts. Non-secret personal Profiles may remain in the user's browser.
- Production writes require a two-step confirmation for each command (review target, then enter the exact Org ID and acknowledge risk). Approval expires at command end or after ten minutes. QA writes require an explicitly confirmed valid connection. Backend API permissions must still be enforced by BlendVision.
- Do not use a shared administrative token. These browser controls prevent accidental actions; they are not a server-side authorization layer.
- Correct QA default: `https://api.one-qa.blendvision.io`.
- Legacy settings entered on the original site may remain in the same browser origin. Review the environment and Org/Site before use; the new version does not silently reuse saved tokens.

## Release and rollback

The main-branch Pages workflow builds only the 27 allowlisted website/guide/vendor files, `release.json` and `.nojekyll`. Old tools, repository documents, tests, logs and screenshots are excluded from the published artifact. Existing repository files are retained, not deleted.

The pre-2.0 website is preserved by tag **`bv-dashboard-v1-before-2.0-2026-12-23`**. `release-source.json` records its commit and index checksum. This is a source backup, not a separate deployed old-version website.

Use a reviewed revert or restore the tagged index with compatible publishing configuration to roll back; do not force-push main.

## Validation

```sh
node tests/run-release.cjs
node tests/validate-public.mjs
node scripts/build-public.mjs
```

The initial 2.0 runtime passed 896 checks across 12 isolated browser suites. The current production-write update has separate mocked safety/confirmation and disposable browser tests; it is not the same snapshot as that initial run. Public build labels, artifact contents, local script dependencies, vendor hashes and original operation-core integrity are tested separately. The source snapshot record is not proof of real API integration on this origin.

No actual API token or data-changing API call is used by the release validation. Real API success/CORS and backend generation must be checked with the user's own authorized credentials.

## User guide

Open [使用說明 / 利用ガイド](user-guide.html) from the sidebar. The bilingual guide covers One field locations, QA/Production confirmations, videos/subtitles, background completion, CSV and CPM workflows. Three screenshots use synthetic data only, not real customer/account information.

Production operations may partially complete before failure or approval expiry. Inspect logs and re-read before retrying. Canceling approval cannot undo API requests already sent. Comparison and Prod → QA sync retain their original QA-only write direction.

## Home SOP and video-list guide

Home explains the One → VOD → CPM → course/category/quiz relationship while retaining statistics, daily modules, start checks and release reminders. Five SOP buttons navigate to the existing module and open its guide; the AI quiz entry selects the existing AI mode.

The video heading opens a floating guide with individual, selected-batch and full-library completion sections. The selected count stays at the left of the batch toolbar; original controls are moved to subtitles → AI → run → Encoding Profile → CPM → clear → delete, with no checkbox reset or handler replacement. Subtitle generation and Encoding remain standalone actions.

The original CPM collapsible guides are preserved. The appended reference section includes the three user-provided Drive folder links, opened in new tabs with existing Drive permissions; this does not import data or grant access.

`assets/navigation-ui.js` and its stylesheet provide this presentation layer. Existing API/safety/processing modules are hash-checked unchanged by `node tests/validate-ux.cjs`. Browser UX tests use disposable Chrome with mock API transport, never real user tokens.

## Licensed-video guide (December 23, 2026)

The licensed-video SOP is bilingual and illustrated: VOD/CPM name comparison, direct sync (recommended), individual editing, seven-step CSV renaming, before/after CSV example, bulk public/private steps, and post-operation checks. All examples are synthetic. Only `cpm_title` changes in the illustrated CSV; `content_id`, `vod_id` and `vod_name` retain their mapping.

This presentation-only adapter replaces the licensed-video guide body after native tab/language updates. Other CPM guides, original controls and API/CSV handlers remain intact. Production command confirmation, QA approval and operation safety modules remain unchanged.

Offline validation: `node tests/run-release.cjs`, `node tests/validate-workflow.cjs`, `node tests/validate-public.mjs`. Disposable Chrome validation: `tests/browser-ux.cjs`, `tests/browser-production.cjs`, `tests/browser-cpm-vod-guide.cjs` (requires Playwright and Chrome; all BV transports mocked or blocked).

Name-management entrances: the loaded-list synchronization button uses the existing guarded `batchUpdateCpmTitlesFromTable`; the individual editor uses the existing `cpmVodUpdateTitle` with the new title and original visibility. Both go through the existing context lock and Production/QA approval. No CPM payload or business-handler body is changed. Synchronization covers the currently loaded mismatched-name records, not just checked records.
