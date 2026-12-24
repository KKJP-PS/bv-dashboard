# BV Dashboard 2.0 — 優化完成驗收（2026-12-24）

**狀態：本機實作、回歸測試與發布檔案已完成，尚未發布到線上網站。**

範圍：`github-publication/bv-dashboard-kkjp-ps`，接續先前中斷的 CPM SOP／Outline 安全審查。保留原有未提交修改，未修改 KKCJP、GitLab、其他 Dashboard 副本或真實 BV 資料。

## 1. 五個 SOP 入口與 UI

| 模組 | 正確入口 | 驗收結果 |
| --- | --- | --- |
| 影片一覽 | 首頁 SOP → `vods`；影片標題旁浮動指南 | 單筆、選取批次、全庫補齊說明；不新增常駐大型說明區 |
| CPM 授權影片 | 首頁 SOP → `cpm/cpmvod`；原可收合指南 | 名稱同步、單筆改名、CSV 八步驟、公開／非公開及重新查詢 |
| CPM 課程管理 | 首頁 SOP → `cpm/program`；原可收合指南 | Description 與 Arrangement 分開；真實欄位規則、匹配風險、必須重新 Export |
| CPM 分類 | 首頁 SOP → `cpm/outline`；原可收合指南 | 完整树 PUT 風險、管理者確認 ID、最新備份、差異與非破壞性 veto |
| CPM AI 測驗 | 首頁 SOP → `cpm/quiz`；原可收合指南 | 新建、指定 ID 追加、分批題數、實際回傳 ID 與人工驗題 |

首頁保持短說明與五入口；操作內容集中在模組，不重複複製。獨立使用說明頁改為可收合 FAQ，包含設定、環境／權限、影片、CPM／CSV、排查與日文摘要。圖文保留 CSV 修改前後示意、Program 章節結構、Outline 三層圖與 Quiz 分批範例。

## 2. 可靠的操作結果

- 名稱同步、單筆名稱／公開狀態、批次公開狀態及 CSV title import 仍委派原生指令，不改 API payload。
- UI 分開顯示 API 成功／失敗、重新查詢已確認、未確認與略過。
- API 成功但讀回不一致、讀回失敗、沒有可核對回應，都不能顯示全部成功。
- CSV writer 使用鎖定 fetch；只觀察其 API 回應後的原生總數日誌，不替換 fetch。部分成功時不能可靠逐 ID 對應，故保守顯示未確認。
- Quiz ID 僅由實際 create 回應或使用者明確填入的既有 ID 取得，不猜測、不自動填回表單。
- 語言切換重畫既有結果，不重複送出指令；連線重設清除結果，延遲回應不會復活舊卡片。

## 3. Outline Safety Review

**風險：高。** 原生 importer 從 CSV 建完整樹，再一次 PUT；省略的既有分類與解析失敗後排除的 Content／Space 可能不在 payload。未发现先 Delete/Clear 再 Create 的路徑；不能據此推定後端 PUT 具原子性。

新增前端防呆：格式／ID／衝突驗證、當前 raw JSON 快照、完整差異、五分鐘且單次使用的備份確認、送出前重讀及不修改 payload 的 veto。最後一層還檢查缺失／重複 ID、Content type、父層、既有參照與已審查 CSV 中的新 Content 是否被排除。HTTP 成功後核對讀回的結構、type 與順序。

核心 importer 僅增加一行 fail-closed 檢查 hook；原始演算法 hash 維持一致。沒有 Delete/Recreate、自動 Rollback、換 payload 或 Production 測試寫入。

完整分析：[OUTLINE-SAFETY-REVIEW.md](OUTLINE-SAFETY-REVIEW.md)。

## 4. 主要檔案

- `assets/cpm-sop.js`、`assets/cpm-vod-guide.js`：中日文 SOP、欄位及圖文示意。
- `assets/navigation-ui.js`、`user-guide.html`：首頁／FAQ 導覽及單一 SOP 來源。
- `assets/cpm-review-model.js`：純唯讀欄位／差異／匹配模型、最終 payload veto 與結構驗證。
- `assets/cpm-review-ui.js`、`assets/cpm-review.css`：備份／差異／匹配 UI、中日文及窄畫面。
- `assets/cpm-operation-results.js`：原生操作委派、API／讀回證據、CSV 總數與 Quiz ID。
- `index.html`：本地資源接線、FAQ 標籤及唯一 Outline 前置 hook。
- `tests/validate-cpm-safety-review.cjs`、`tests/replay-outline-native.cjs`、`tests/browser-cpm-sop-safety.cjs`：模型、原生風險重現與瀏覽器回歸；既有 guide／Production／UX 測試對應新 FAQ。
- `tests/run-release.cjs`、`tests/validate-core.mjs`、`scripts/build-public.mjs`、`release-source.json`：回歸入口、原核心保護、32 檔發布清單及本次來源 hash。
- `README.md`、本報告與 Safety Review：完成狀態及未驗證邊界。

## 5. 已執行驗證

| 套件 | 結果 |
| --- | --- |
| `node tests/run-release.cjs` | 全部 19 套離線 runtime 檢查通過；包含 68 項 SOP／安全模型與 8 項原生風險重現 |
| `node tests/validate-workflow.cjs` | 通過：main-only 發布、最小權限、固定官方 actions、無靜態憑證 |
| `node tests/validate-public.mjs` | 通過：32 檔 allowlist、來源／vendor hash、無憑證、原生 core 不變 |
| `node scripts/build-public.mjs` | 產生 `public/`：32 靜態檔＋`release.json`／`.nojekyll`，共 34 檔 |
| `git diff --check` | 通過 |
| Chrome UX | 118 項通過 |
| Chrome Production／FAQ | 52 項通過 |
| Chrome 授權影片指南 | 50 項通過 |
| Chrome 名稱操作 | 40 項通過 |
| Chrome SOP／安全 | 91 項通過，含中日文 320／390／768／1440px、安全拒絕、CSV 部分失敗、重新查詢與延遲結果 |
| **Chrome 合計** | **351 項通過，0 未捕捉錯誤、0 非預期外部目的地** |

BV transport 全數模擬／阻擋，真實 API 讀取／寫入均為 0。先前版本的 896 項測試是歷史證據，沒有當成本次來源的測試數。機器記錄：`output/completion-validation-2026-12-24.json`。

## 6. 尚未確認／發布邊界

- 真實後端 PUT replace/merge、原子性／部分套用、新 ID 建立、ETag／版本控制及可靠完整復原，必須另外批准後在隔離 QA 驗證。
- 前端備份確認不能證明檔案已存入使用者磁碟；沒有自動復原。
- 本次不修正原生 Program 欄位／名稱 resolver 及 CSV parser 相容性；SOP 標明實際規則，不相容 title CSV 先拒絕。
- 真實非同步 Quiz 完成與跨批次題目順序仍需實際 API／人工檢查。
- `public/` 已建好，但本次未 commit、push、建立 PR 或部署；線上網站不包含本輪新增內容。
