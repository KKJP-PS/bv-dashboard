# Outline Safety Review — 現有程式與非破壞性改善

## 範圍與結論

- 基準：`6c292a2b7a26336129851a045bf0c33dca1e5dff`，上一輪已發布的 Dashboard 2.0；本輪檢查的是這份核心程式。
- **風險：高。** 原生 `runOutlineImport` 不是增量新增。它從 CSV 產生完整 `categories` 樹，再對指定 Outline 一次 PUT。未列出的既有分類、無法解析的 Content 與空 Space 可能不在送出的樹中。
- **沒有發現先 Delete/Clear 再 Create 的程式路徑，也沒有獨立 reset 呼叫。** 風險來自完整樹送出及資料排除，不是已證實的 Delete API。
- 後端 PUT 的覆蓋範圍、建立新 ID、錯誤回應時是否部分套用及 Transaction／原子性：**未確認**，不得從 HTTP 方法或 Mock 推定。
- 本輪沒有重寫原始 importer、matching 演算法或 API payload；inline 只增加一行 fail-closed 送出前檢查 hook，沒有自動 Rollback，也沒有 Production API 測試。本輪新增的是前端驗證、唯讀快照／差異檢查及不修改 payload 的送出 veto。

## 1. 原生處理流程

程式檔案：`index.html`。以下名稱與路徑可直接搜尋定位。

1. `handleOutlineCsv(event)`：逐行 `parseCSVLine`，支援日英欄名；日文第三階層ID → 內部 `space_id`（分類節點），日文第三階層内Space_ID → 內部 `space_cat_id`（實體 Space）。英文格式再做對應轉換。
2. `renderOutlinePreview(rows)`：顯示首列 Outline ID、名稱數／Space／Content 數；不是差異，也沒有顯示最後 payload。
3. `runOutlineImport()`：必要時讀取 VOD，取**首列** Outline ID，再把所有列用 cat_id 分組。
4. 第一階層 `if(!row.cat_id) continue`：空 ID 的根分類整列略過。第二、第三階層有 ID 或名稱可建立，沒有 ID 時省略 id 交由後端。沒有第二階層的直接 Space 分支要求 `row.space_id`，只填 Space 名也會被略過。
5. `fetchOutline(BASE(),HDR(),site)`：讀取現有 Outline。若查到不同 ID，**自动把 CSV ID 改成目前 Site ID**。失敗時返回 `{id:'',categories:[]}`，而非讓 importer 失敗。
6. `reconcileCategories`：先 ID、再同層名稱＋type，採第一筆；改分類／Space ID。找不到已知 ID 時刪掉 incoming 節點 id，改成後端新增。**只調整 incoming 樹，不把省略的現有節點合回來。**
7. `validateSpaceIds`：驗證所有 Space 的實體 space_id；原生在這裡檢查分類數非 0，但不是完整性檢查。
8. 讀取 CPM Program／VOD／Form 全清單，建立名稱與 ID Map。查詢失敗會記錄警告後繼續，可能只取得部分 Map。
9. `resolveContentNames`：有效 ID 優先，否則完全名稱、`fuzzyFindInMap(...,0.8)`，最後可能用 Program 搜尋 API。若無完全同名結果，API fallback 會採第一筆。
10. 未解析 Content 會排除；`removeEmptySpaces` 移除沒有 Content 的 Space。根分類是 NONE，可能保留下來但內部 Space／Content 全消失；不是必然送出空 `categories:[]`。
11. 一次 `PUT /bv/cpm/marketplace/v1alpha1/sites/{site}/outlines/{id}`，payload 為 `{categories}`。HTTP OK 且 JSON 可讀即顯示更新完成，**沒有重新讀取比對**。

### 寫入順序與失敗

- 原生 Outline 在讀取與本地樹處理後只有一次 PUT，沒有每個階層各別 Create/Update 的呼叫。因此「第 N 筆失敗、前 N−1 筆已写入」不是這個瀏覽器 importer 的實際逐筆流程。
- 後端可能在該 PUT 內逐節點處理，但沒有可用證據確認其順序或 Transaction。回應失敗可能已部分改變資料；這是待測風險，不是已驗證事實。
- Program 匯入另是逐門寫入，失敗 catch 後會繼續下一門，不能與 Outline 的單次 PUT 混為一談。

## 2. 防呆盤點

| 項目 | 原生狀態 | 檔案／函式與本輪改善 |
|---|---|---|
| CSV 格式／欄位驗證 | 部分實作 | `handleOutlineCsv` 支援欄名、空資料，但缺整批必填／一致性驗證；新增 `cpm-review-model.js::outlineRows` |
| Outline／階層 ID | 部分實作 | 首列 Outline ID、Space ID、分類非0；多 Outline ID／空根 ID／Blob URL 未攔；新增整批前端拒絕 |
| 重複分類 | 部分實作 | Map 合併不等於衝突驗證；新增 ID↔名稱／父層／Space 衝突及同路徑多 ID 檢查 |
| 匯入前預覽 | 部分實作 | 原生是數量預覽；新增唯讀新增／修改／可能移除及 Content 關聯差異 |
| 差異辨識 | 未實作 | 原生不保留省略节点；新增 `outlineDiff`，只做保守提示／阻止，不擅自合併樹 |
| Production 雙重確認 | 已實作 | `pilot-safety.js::withProductionWrite` + `local-ui.js::installAsyncGuards`／`BVLocalOperations.run`；本輪沿用 |
| 最新完整備份 | 未實作 | 原生 Export 是使用者手動動作；新增唯讀 JSON 快照＋5分鐘 receipt、CSV/JSON 已保存 checkbox。**不能驗證使用者磁碟保存** |
| 失敗停止危險送出 | 部分實作 | 原生資料 lookup 失敗後繼續；本輪 final payload veto 阻止省略既有分類／Content 或空樹；不處理后端内部部分写入 |
| API 錯誤回報 | 部分實作 | 最後 PUT 顯示完整错误；讀取 Map 失敗仍繼續，`fetchOutline` 把錯誤轉空資料 |
| 寫入後完整性驗證 | 未實作 | 新增讀取後依分類ID、名稱、type、Space ID、路徑、Content 關聯核對；並要求再次 Export |
| Rollback／還原 | 未實作 | 本輪未實作；原生 CSV 可能無法完整保留任意深度／空分類，不能宣稱可可靠還原 |

## 3. 可重現的資料遺失路徑

### 路徑 A：完整樹省略

既有 A、B 兩個根分類 → CSV 只列 A → `catMap` 只產生 A → final payload 不含 B。若後端採替換語意，B 可能消失。**已用原生程式 Mock 重現 payload 省略，後端替換語意待確認。**

### 路徑 B：Content 查詢失敗／未找到

既有 A → Space S → Content C → CSV 保留其 ID，但 CPM lookup 為空或部分失敗 → Content C 未解析，S 被移除 → final payload 只保留空 A。原生遇 HTTP OK 仍成功通知。**原生 Mock 重現；新增 final veto 已在 Mock 驗證會拒絕這個 PUT。**

### 路徑 C：跨環境／模糊 ID 修正

CSV 帶別的 Outline ID／分类 ID → 原生改成目前 Site 的 Outline ID，依同名配對／刪 ID 重建 → payload 可能套到錯誤目标或錯誤 Content。新增 preflight 對目標不一致與未確認新 ID／名稱解析拒絕；不改原演算法。

### 路徑 D：備份後資料變更

其他人於備份後改 Outline → 原生沒有 ETag/版本前置條件。新增 receipt 與送出前重讀可發現當時已變更的快照，但**重讀到 PUT 之間仍有競爭窗口**；無後端條件寫入不可能完全消除。

## 4. 本輪已做的低風險改善

`assets/cpm-review-ui.js`：

- 格式／ID／衝突錯誤先擋，不寫入。
- 唯讀取得已確認非空 Outline ID 與 categories，不把查詢錯誤當成空樹。
- 保存原始 JSON（不含 Token）；差異列表顯示新增／修改／省略分類／Content 關聯。
- 每次輸入、連線變更、5分鐘到期或送出都使 receipt 失效；要求本次 CSV/JSON 保存确认。
- 對有移除、新 ID／名稱解析警告的 import 入口先拒絕。
- 原生真正要送 Outline PUT 時，額外檢查**原 payload**，不修改它。省略既有 ID／Content、變更 Content type／既有父層、缺失／重複 ID、未保留新請求的 Content 或空樹則拒絕，檢查通過後由原 native fetch 保持權限檢查；不替換已鎖定的 fetch guard。
- HTTP 成功後再讀 Outline，核對分類、Space、Content ID／type 與順序；未確認一致不顯示全部完成。

這是額外前端防誤操作，**不是後端授权、不是原子性保證、不是可靠備份還原**。使用者繞過頁面或其他客戶端操作不受本 UI gate 管理。

## 5. 待確認後才可做的核心方案

1. 在隔離 QA 用人工建立的測試 Outline，確認 PUT replace/merge、缺節點、空樹、新 ID、強制錯誤及部分套用；禁止使用正式或共享重要資料。
2. 拆出純 builder／resolver：先解析並驗證全部資料，再產生最終 payload 和完整差異；不要在解析失敗時 drop Content 後繼續。
3. 只允許已確認範圍的完整樹更新；任何刪除需獨立差異確認及完整快照，不把名稱 auto-match 當成同一節點的證明。
4. 後端支援時用 ETag／版本前置條件阻止重讀後競爭。若不支援，明示共享編輯限制。
5. 先驗證原始 JSON 能在隔離 QA 完整還原，包括空節點、空 Space、Content type 和 ID；之後才設計人工核准復原。**不自動 Rollback、不 Delete/Recreate。**

影響：只限 Outline 匯入入口、builder／resolver 和結果驗證；不改 Token、Production/QA 机制、Program 或 Quiz。核心改寫與還原方案需另外確認。

## 6. 其他實際規則／剩餘限制

- Program：`handleProgramCSV` 空值略過；直向 program_id 放在 program_title 前會被忽略。`runProgramImport` 空／未知 Program ID 仍可能同名配對更新，不能保證新建；part_numbers、visibility 雖解析，但此更新 payload 未帶入。無效 Library ID、rating/displayable 設定不保證保留。
- Arrangement：ID優先→完全名→相似度 **>0.8**；同名 Map 覆寫、最高分並列先遇到，無獨立前綴 startsWith；新增匹配預覽不更改演算法。必須匯入後 Export 核對。
- 授權影片：原生 CSV title importer 用 split(',') 而非多行 CSV parser，有逗號／引號／內嵌換行錯切風險。本輪採前端拒絕不相容檔案，不擅自改 payload／核心 parser。
- Quiz：ID 只從成功 create 回應取得；同名空ID會新建。題目 API 的實際非同步完成、sequence_offset 跨批次順序須實際測試／人工驗題。
- 手動本機資料／快照只留於使用者瀏覽器和下載檔；本輪測試輸出全部是合成資料，不存真實憑證。

## 驗證證據

- `tests/replay-outline-native.cjs`：明確停用新增 hook，在 Mock 隔離執行原 builder，證明省略根分類及 Content 解析失敗造成 Space 排除。
- `tests/validate-cpm-safety-review.cjs`：純模型的欄位、差異、嚴格80%門檻、多候選、成功回應＋重查雙條件，以及靜態隔離檢查。
- `tests/browser-cpm-sop-safety.cjs`：獨立 Chrome、全 BV transport Mock，驗證五入口、FAQ、前端 gate、快照漂移、最後 payload pruning 拒絕、結果回報與 Quiz ID。
- 既有 `validate-core.mjs` 確認除了單一前置檢查 hook，inline 原演算法與原基準 hash 完全一致；`uiUxProtectedHashes` 保護原 safety、token/profile、CPM、media 與 completion 模組。
- 詳細測試數與本轮結果見 `output/cpm-sop-safety-browser-validation.json`／`outline-native-risk-replay.json`。這些結果**不能取代後端原子性、真實權限、還原或共享編輯競爭測試**。


## 2026-12-24 完成驗收補充（本機，尚未發布）

- **額外發現並補上：** 舊前端 veto 只比 Content ID，可能漏掉 type 變更；也只保留舊快照參照，可能漏掉新 Content 解析失敗但舊 Space 仍保留的情況。`cpm-review-model.js::payloadSafety` 現在核對完整已審查 CSV 與最終 payload，但不修改 payload。
- **送出前拒絕：** 空樹、缺失／重複分類或 Content ID、缺失 Content type、舊節點省略、舊 Content type／關聯或父層變更、已審查 Content 被排除。既有 ID 的安全改名仍可通過原生單次 PUT。
- **成功判定：** `payloadMatches` 檢查重新讀取的結構、ID、type、Space、父層及順序；HTTP OK 或 optimistic 本機資料不是成功證據。原生錯誤原因保留於結果框與日誌。
- **結果防誤判：** CSV title writer 仍是原生直接 fetch，不替換鎖定的 fetch；只使用原生 response 後產生的總數日誌及重新查詢。部分成功無法可靠對應 ID 時維持未確認。
- **驗證：** 68 項 SOP／模型／隔離檢查、8 項原生風險重現、91 項獨立 Chrome SOP／安全驗證通過；另有 260 項既有 UI／Production／授權影片回歸通過，合計 351。全 BV transport 模擬／阻擋。
- **未解決邊界：** 真實後端 PUT replace/merge、原子性／部分套用、新 ID 建立、ETag／版本控制、完整復原仍未驗證。沒有實作自動 Rollback、Delete/Recreate 或 Production API 測試。這些高風險項目需另行確認後在隔離 QA 驗證。
