# TripTax (`trip-tax`) 專案交接

## 2026-12-28 · v006 · Beta 本機修繕

- [任務與裝置](../tools/test-profile.json) 以 3 個軟體任務各 9 組與 6 組實機分開驗證。原發布版 v005 已封存。尚待獨立覆核、實機與發布，未變更線上版本或清單。
- 以 Web Locks 排序存檔動作，依帳本與明細 ID 合併，以前值核對並行差異。無 Web Locks 時保留比對與儲存通知機制，未驗所有瀏覽器背景中斷時機。不同頁同筆衝突、容量不足與舊頁清除時提示保留本頁變更，請先複製變更再重載。分享維持唯讀，另存新本不淘汰舊帳。
- 保留原尾差吸收順序，整元餘額與配對包含正負 1 元。無效金額、卡費、匯率與歐元門檻不沿用舊試算。語言移入說明，維持 18 語與 R053 分享位置。
- 在專案根目錄執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs tools/regression.test.mjs`、`node ../webapp-kit/tools/test-profile.mjs . --require-confirmed`、`node tools/preview.mjs`。回歸含雙頁同增及改增各十輪、反序、復原、延遲清除、同筆衝突、四種幣別、CSV、分享線上與斷網重開、中文空白路徑離線。Chrome 八關通過，7 筆底欄捲動警告在捲入可視區後可命中。iOS 與 Android 安裝、鍵盤及安全區仍待實機。LINE 內建瀏覽器、正式統計與發布後快取另驗。

## 先前版本紀錄

## 目標與使用情境

- 專為出國自由行設計的「免註冊旅遊分帳 × 退稅刷卡實價計算機」。
- 全裝置支援（行動優先：單手底部三段切換列；桌面 ≥ 940px 雙欄工作台）。不依賴後端、登入或即時匯率 API，零廣告、離線可用。
- 首發版號為 `v001 · Beta`，此次修繕前發布為 `v005 · Beta`。
- **Wave 3 煙霧測試修復（2026-12-27，`v005 · Beta`）**：
  - `style.css`：`.trip-kpis` 補 `overflow-x: clip;` 截斷打孔偽元素 `::before/::after`（`left/right: -8px`）造成的 `section.trip-card` 內部水平裁切（桌機/手機直/手機橫三視窗歸零）；`.topbar` 由 `position: sticky` 改回 `position: relative` 消除桌機與手機捲到底部時頂列遮擋控件；重建 `offline.html`（`v005`）。
  - 驗收通過：`stability-lint.mjs`（0 error / 2 warn）、`node --test tools/verify.mjs`（20/20 PASS）、`stability-smoke.mjs`（8/8 gates，3 low warn `SCROLL_UNDER_DOCK`）。
- **REVIEW.md 審查修繕（2026-12-26，`v004 · Beta`）**：依 `docs/REVIEW.md` 完成全部 Top 3 與關鍵 Bug 修繕：
  1. **首屏與記帳流止血**：將手機頂列 `--top-gap` 自 `clamp(40px, 6svh, 72px)` 降為 `6px` 釋放首屏空間；`#expAmount` 改為 `placeholder="6600"` 不預填死數字且送出消費後強制清空（支援 Enter 快速送出）；刷卡費率列預設收折並支援點擊「費率」展開微調且持久化記憶；#toast 升級 `popover="manual"`（R098 Top Layer）並為刪除消費與清空購物籃加入 4 秒一鍵「復原（Undo）」（R099）。
  2. **唯讀模式與實戰體驗**：`#share=` 唯讀連結開啟時手機預設落點改為 `settle`（結算明細）分頁並鎖定編輯／重設操作；自訂分帳預設支援以消費原幣別輸入並附「平分餘額」鈕（仍支援切換台幣且完全相容既有資料結構）；`#taxSegmented` 與明細標籤隨幣別動態顯示稅率（EUR 12%、USD 8%/5%）；`#quickChips` 去東京化為通用消費分類。
  3. **視覺與分享收斂**：主介面、分頁、按鈕與彈窗去 Emoji 全面改為細線單色內嵌 SVG；將 `#resetDemoBtn` 收進 `#tripModal` 並移除重複且會清空當前帳本的 `#newBlankTripBtn`（統一由 `#ledgerSelect` 新增空白帳本）；去工程師腔並於 `buildLineText()` 結尾附上乾淨正式網址 `https://peterkuo.github.io/trip-tax/`；同步補齊 18 語系至 166 keys。
- **轉正評估（2026-12-25）**：本輪已完成 R2 規範升級（`webapp-kit` `d6540e5`）、UI 專業打磨、R053 分享按鈕、GitHub Actions CI 與 `v002` 封存，但因 **iPhone / Android 實機測試與正式站 GoatCounter 入帳尚未驗證**，故依 `publishing.md` **維持 `Beta`**；待實機驗收完成後再評估轉正。

## 使用者已確認的偏好、專案例外及原因

- **全權授權一條龍（2026-12-25）**：使用者授權直接完成建立、實作、自動化驗收、本機 Git 提交、GitHub 公開 repo 建立/推送、Pages 部署、Local 與 `webApps` 公開清單同步，並標記為 `v001 · Beta`。
- **移除原型返航連結**：移除原型專用「← 總覽看板」。
- **R053 分享動機歸類**：主頁保留既有成果／快照匯出（「複製 LINE 群組結帳清單」與「複製唯讀分享網址」）；`v003` 依 R2 規範另於「？」說明頁頂端顯眼處加入「分享 TripTax」推薦按鈕（優先 `navigator.share`，不支援時降級複製乾淨正式網址 `https://peterkuo.github.io/trip-tax/` 並顯示 1.8s Toast，18 語系全譯）。
- **R042 離線單檔放行**：`tools/history.mjs` 與 `tools/verify.mjs` 精確單次允許 `<a id="moreApps" ... href="https://peterkuo.github.io/webApps/">`。
- **v002 · Beta 授權微調（2026-12-25）**：完成各國退稅雷達、多帳本、CSV 匯出與手機頂列排版微調並封存 `v001`。
- **v003 · Beta R2 全面升級（2026-12-25）**：對齊 `webapp-kit` `d6540e5`（四層 `KNOWLEDGE.md`、OG meta、Design Tokens、WCAG AA、44×44px 觸控目標、`prefers-reduced-motion`、1.8s Toast、`?` 快捷鍵、`schemaVersion: 2`、全域錯誤逃生出口、R053 說明頁頂端分享鍵、`.github/workflows/verify.yml`），封存 `v002` 並維持 `Beta`；`webApps` 公開清單留待協調者批次同步。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css` / `app.js`：主應用介面與純前端運算（多幣別 JPY/KRW/EUR/USD、退稅回推、刷卡回饋、**各國退稅湊單雷達 JP ¥5,500／KR ₩15,000／EU 自訂門檻與獨立購物籃**、**多帳本下拉切換與另存新帳本／刪除**、**離線 CSV 匯出含 UTF-8 BOM 與公式注入防護**、動態旅伴 2–10 人、消費增刪改、貪婪最少轉帳＋尾差歸零、LINE 複製預覽、UTF-8 安全 Base64URL `#share=` 唯讀快照）。
- `locales.js`：18 語系 UI 文案（**159 keys**，含 `v002` 潤飾、`v003` R053 分享與錯誤逃生文案，並修復 `en`/`zh-TW`/`zh-CN` `toastReadonly` 與 `roClone` 名稱一致）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：webapp-kit 標準更新、快取隔離（`browser` / `manual`）、R037 `from=webApps`、GoatCounter `/trip-tax/`、離線下載（Ctrl+S/⌘S）、按需歷史版本。
- `.github/workflows/verify.yml`：push/PR/manual 執行全根目錄 JS `node --check` 與 `node --test tools/verify.mjs`。
- `history/index.json`、`history/v001.html`、`history/v002.html`：已封存 `v001`（`bc14fe6...`）與 `v002`（`0e5c97210095633637ee42d9b8e7280fff20d3b5`），CSP 與儲存隔離皆過驗。
- `localStorage` 鍵：`trip-tax.language`、`trip-tax.state`（`v:2` / `schemaVersion: 2` 多帳本結構，上限 20 本，自動遷移 `v:1` 與容錯損毀 JSON；皆僅用 `getItem`/`setItem`/`removeItem`；唯讀 `#share=` 絕不覆寫既有資料）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 產生的單檔離線版（與 `index.html` 同版號）。
- `icons/app-{180,192,512}.png`：由 `tools/icons.mjs` 自繪航空藍×翠綠退稅票券 PNG 圖示。

## 單檔離線版產生與驗收、授權和素材來源

- 產生：`node tools/prepare-preview.mjs`（呼叫 `tools/offline.mjs`）。
- 授權：MIT License（`LICENSE`，© 2026 TaiOne），詳見 [RIGHTS.md](RIGHTS.md)。
- 驗證：無頭 Edge 透過 `file://` 開啟 `offline.html` 可正常計算（`¥6,600` → `NT$1,271`）、無更新按鈕、顯示固定版本提示、0 錯誤。

## 本次更新的通用偏好與範本同步狀態

- 查核日期：2026-12-25。已對齊 `webapp-kit` `d6540e5`（`2026-12-25 09:52`）：四層 `KNOWLEDGE.md`、防禦性前端（`try/catch` + `schemaVersion: 2` + 錯誤逃生出口）、Zero CDN Drift、Design Tokens、`:focus-visible`、`≥ 44×44px` 觸控目標、WCAG AA、`prefers-reduced-motion`、1.8s Toast、`Esc`/`?`/`Ctrl/⌘+S` 快捷鍵、OG meta、R053 分享鍵及 `.github/workflows/verify.yml`。
- `sw.js` 已納入 R037 `from=webApps` 支援。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態

- **Local 測試清單（`webapp-kit/catalog.local`）**：已登記；本輪不修改共用與公開清單（留待協調者批次同步）。
- **GitHub 公開目錄（`webApps`）**：本輪依協調指示**未修改 `webApps`**；目前 `app41` 待協調者批次同步至 `v003 · Beta`。
- **主站 Sitemap 同步（R044）**：前輪 `sitemap-sync` 回報 `pending`（`preflight-failed`），主因為本機預設 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` 逾時；待網路 DNS 恢復後於 `webApps` 補跑即可。

## 本機預覽、測試、建置及發布指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node tools/publish.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 儲存庫：`https://github.com/peterkuo/trip-tax`（public）
- **前版提交（`v002 · Beta`）**：功能提交 `59e53fe`、發布提交 `b2ccfef37337904c63afaa1bc524b8b5b2da841c`、文件提交 `0e5c97210095633637ee42d9b8e7280fff20d3b5`（已封存為 `history/v002.html`）。
- **本版（`v003 · Beta`）**：本輪收尾將直接提交並推送至 `origin/main`（commit message：`release: v003 (R2 spec upgrade, R053 share, UI polish & CI)`），觸發 GitHub Pages 與 `.github/workflows/verify.yml`。
- **本機 DNS 觀察（待使用者留意）**：本機預設 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` 導致直連逾時，非網站或 Pages 部署問題。

## 統計、搜尋驗證及索引狀態

- GoatCounter：共用端點 `https://taione.goatcounter.com/count`，固定路徑 `/trip-tax/`，固定標題 `trip-tax`，排除參數、`#share=` 片段與離線/本機預覽。已由 `tools/verify.mjs` 單元測試驗證。
- Google Search Console：尚未設定驗證標籤（首發試作期未提供驗證碼）。

## 已測項目與結果、實機待測項目

- **已測（`v004 · Beta` 自動化，2026-12-26）**：
  - `node --check` 全部根目錄 `.js` 檔：PASS（0 語法錯誤）。
  - `node tools/prepare-preview.mjs`：`Preview v004`，重建 `offline.html` 通過。
  - `node --test tools/verify.mjs`：**20/20 PASS**（18 語系 166 keys、離線單檔、CSP 封存、GoatCounter 隱私、R2/R053 合規）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs trip-tax`：**PASS（0 error, 0 warn）**（已落實 R098 Top Layer Toast 與 `decodeSharePayload` `JSON.parse` 防護）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs trip-tax`：**PASS（5/5 gates）**。
- **實機待測項目（轉正 `v004` 前必驗）**：
  - iPhone / iPad Safari：頂端安全區清晰度、加入主畫面獨立啟動、手動更新按鈕、螢幕鍵盤遮擋與捲動、長按複製與 CSV 下載。
  - Android Chrome：安裝並建立捷徑、LINE 內建瀏覽器剪貼簿複製降級與 CSV 匯出體驗。
  - 正式站 GoatCounter 後台入帳確認。

## 已知限制與下一步

- **`webApps` 公開目錄待同步**：由協調者統一批次同步 `app41` 至 `v003 · Beta`。
- 參考匯率目前為手動輸入預設值（無即時牌告 API）；`#share=` 快照為靜態檢視，未含雲端即時多人同步。
- 待使用者完成上述實機測試與 GoatCounter 確認後，即可評估於 `v004` 移除 `Beta` 轉正。
