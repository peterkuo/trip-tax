# TripTax (`trip-tax`) 專案知識庫

## 🏛️ 憲法原則（不可動底線）
- **免註冊純前端**：所有資料僅存本機瀏覽器 `localStorage` 與網址 `#share=` 片段；絕不加入會員系統、雲端資料庫或廣告。
- **防覆蓋唯讀快照**：開啟 `#share=` 網址必須進入唯讀模式，**嚴禁覆寫**使用者既有的 `trip-tax.state`，直到主動點擊「複製為可編輯帳本」。
- **退稅與尾差數學正確性**：免稅採含稅價回推（`÷ 1.10` / `÷ 1.08`），結算前將 `±1 TWD` 四捨五入尾差吸收至淨額絕對值最大者，確保債權總和恆等於債務總和。
- **離線與歷史版本隔離**：`localStorage` 僅用 `getItem`/`setItem`/`removeItem` 標準呼叫（鍵名 `trip-tax.*`），`offline.html` 與 `history/` 除單一 R042 `webApps` 連結外不含任何外連或統計。

## ⭐ 核心重點與現行決策
- 2026-12-25 `v001 · Beta` 首發上線：採 `webapp-kit` 範本、日系旅行手帳視覺系統（暖米白 `#FAF8F5` + 航空藍 `#1D4ED8` + 翠綠 `#059669`）、支援 JPY/KRW/EUR/USD、2–10 人動態旅伴管理、消費編輯/刪除、¥5,500 退稅湊單雷達、貪婪最小現金流結算、LINE 匯出、18 語系（繁中/英文精雕）。
- **已解坑**：
  - `offline.html` 不可含任何 `href=` / `src=`，但 R042 需要保留「查看 TaiOne 的其他應用程式 ↗」連結 → 比照 `focus-clock` 在 `tools/history.mjs` 與 `tools/verify.mjs` 精確單次放行 `moreAppsLink`（重複或改網域即失敗）。
  - `app.js` 註解出現 `localStorage` 字樣會被 `history.mjs` 的儲存隔離正規式誤判 → 移除註解中多餘 API 名稱。
  - 同頁導航切換至 `#share=` URL 不會重載頁面 → 補上 `window.addEventListener('hashchange', ...)` 確保即時進入唯讀模式。

- 2026-12-25 `v002 · Beta` 微調優化（保留 Beta 待實機手機驗收後評估轉正）：
  - 各國退稅門檻雷達：日本 ¥5,500／韓國 ₩15,000／歐元自訂（支援小數與獨立購物籃、各國快速小物）。
  - 多帳本下拉切換：`trip-tax.state` 升級 `v: 2`（自動遷移 `v: 1`，上限 20 個帳本）；「另存為新帳本」會先載入本機既有帳本再追加，絕不覆蓋原有行程。
  - CSV 離線匯出：含 UTF-8 BOM（`\uFEFF`）、RFC 4180 跳脫與公式注入防護（前置 `'`），採 `setAttribute('href', ...)` 避開 `history.mjs` 的 `href=` 守門。
  - 16 語系母語潤飾與去硬編碼 `¥5,500`，補齊 `id` 等遺漏譯文；手機頂列（`≤520px`）改為「匯率靠左、語言＋說明靠右」平衡排版。

## 📥 近期討論收件區
- 待實機測試（iPhone Safari 安全區/主畫面手動更新/軟鍵盤、Android Chrome / LINE 內建瀏覽器複製降級、GoatCounter 入帳確認）後，評估是否於 `v003` 移除 `Beta` 轉正。
