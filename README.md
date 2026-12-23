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

The main-branch Pages workflow builds only the 21 allowlisted website/guide/vendor files, `release.json` and `.nojekyll`. Old tools, repository documents, tests, logs and screenshots are excluded from the published artifact. Existing repository files are retained, not deleted.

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
