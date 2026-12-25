# TripTax (`trip-tax`) 專案交接

## 目標與使用情境

- 專為出國自由行設計的「免註冊旅遊分帳 × 退稅刷卡實價計算機」。
- 全裝置支援（行動優先：單手底部三段切換列；桌面 ≥ 940px 雙欄工作台）。不依賴後端、登入或即時匯率 API，零廣告、離線可用。
- 首發版號：`v001 · Beta`；現行版號：**`v002 · Beta`**（`version.js` 為 `v002`，頁首低調顯示 `v002 · Beta by TaiOne`）。
- **轉正評估（2026-12-25）**：本輪已完成 16 語系潤飾、各國退稅雷達、多帳本切換、CSV 匯出與手機頂列排版微調，但因 **iPhone / Android 實機測試與正式站 GoatCounter 入帳尚未驗證**，故依 `publishing.md` 專業判斷**維持 `Beta`**；待實機驗收完成後，於 `v003` 移除 `Beta` 轉正。

## 使用者已確認的偏好、專案例外及原因

- **全權授權一條龍（2026-12-25）**：使用者授權直接完成建立、實作、自動化驗收、本機 Git 提交、GitHub 公開 repo 建立/推送、Pages 部署、Local 與 `webApps` 公開清單同步，並標記為 `v001 · Beta`。
- **移除原型返航連結**：移除原型專用「← 總覽看板」。
- **R053 分享動機歸類**：成果／快照分享型 App → 主頁保留「複製 LINE 群組結帳清單」與「複製唯讀分享網址」。
- **R042 離線單檔放行**：`tools/history.mjs` 與 `tools/verify.mjs` 精確單次允許 `<a id="moreApps" ... href="https://peterkuo.github.io/webApps/">`。
- **v002 · Beta 授權微調（2026-12-25）**：使用者授權直接落實高價值微調建議（跳過需實體手機項目），完成實作、驗證、封存 `v001`、提交與 Pages 部署；`webApps` 公開目錄鎖排隊逾時（由其他專案持有），已標註待同步。
- **Beta 標記範圍**：`v002 · Beta` 保留 `· Beta` 標記，已完成全部 18 語系 UI 與說明潤飾（去除硬編碼 `¥5,500`、補齊 `id` 漏譯），待實體手機驗證後再評估轉正。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css` / `app.js`：主應用介面與純前端運算（多幣別 JPY/KRW/EUR/USD、退稅回推、刷卡回饋、**各國退稅湊單雷達 JP ¥5,500／KR ₩15,000／EU 自訂門檻與獨立購物籃**、**多帳本下拉切換與另存新帳本／刪除**、**離線 CSV 匯出含 UTF-8 BOM 與公式注入防護**、動態旅伴 2–10 人、消費增刪改、貪婪最少轉帳＋尾差歸零、LINE 複製預覽、UTF-8 安全 Base64URL `#share=` 唯讀快照）。
- `locales.js`：18 語系 UI 文案（153 keys，含 `v002` 16 語系母語潤飾與去硬編碼 `¥5,500`）與語言偵測（`?lang=` > `localStorage` > `navigator.languages[0]` > `en`）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：webapp-kit 標準更新、快取隔離（`browser` / `manual`）、R037 `from=webApps`、GoatCounter `/trip-tax/`、離線下載（Ctrl+S/⌘S）、按需歷史版本。
- `history/index.json`、`history/v001.html`：已封存 `v001`（來源提交 `bc14fe6dd240c9dc13968172695497b7e56d99d4`，CSP 與 `archive:trip-tax:v001:` 儲存隔離已過驗）。
- `localStorage` 鍵：`trip-tax.language`、`trip-tax.state`（`v:2` 多帳本結構，上限 20 本，自動遷移 `v:1`；皆僅用 `getItem`/`setItem`/`removeItem`；唯讀 `#share=` 絕不覆寫既有資料，點「另存為新帳本」會先載入本機既有帳本再追加）。
- `offline.html`：由 `node tools/prepare-preview.mjs` 產生的單檔離線版（與 `index.html` 同版號）。
- `icons/app-{180,192,512}.png`：由 `tools/icons.mjs` 自繪航空藍×翠綠退稅票券 PNG 圖示。

## 單檔離線版產生與驗收、授權和素材來源

- 產生：`node tools/prepare-preview.mjs`（呼叫 `tools/offline.mjs`）。
- 授權：MIT License（`LICENSE`，© 2026 TaiOne），詳見 [RIGHTS.md](RIGHTS.md)。
- 驗證：無頭 Edge 透過 `file://` 開啟 `offline.html` 可正常計算（`¥6,600` → `NT$1,271`）、無更新按鈕、顯示固定版本提示、0 錯誤。

## 本次更新的通用偏好與範本同步狀態

- 查核日期：2026-12-25。依 `webapp-kit` 最新 `AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md` 與 `template/` 建立並保留 `.webapp-kit` 基準。
- `sw.js` 已納入 R037 `from=webApps` 支援。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態

- **Local 測試清單（`webapp-kit/catalog.local`）**：已登記並於 `2026-12-25T01:43:46.585Z` 執行 `node tools/catalog.mjs --refresh` 刷新成功（`Updated C:\projects\webApp\webapp-kit\webApps.html`）。
- **GitHub 公開目錄（`webApps`）**：`app41`（`data-beta`）於前輪停在 **`v001`**（`webApps v107` / `62dd31066fc0a1ad78bdefad32949360794b4312`）。**本輪 `v002` 待同步**：因 `trip-tax,webApps` 聯合鎖排隊 60 秒逾時（其他專案持有/排隊中），暫未修改 `webApps`；鎖釋放後請在 `webapp-kit` 執行：
  `node tools/publish-app.mjs trip-tax --sync`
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
- **版本提交（`v002 · Beta`）**：功能提交 `59e53fe`、歷史封存發布提交 **`b2ccfef37337904c63afaa1bc524b8b5b2da841c`**（已推送 `origin/main`，`HEAD === REMOTE`）
- 分支 / Pages：`main` 根目錄 `/`，Pages Actions Run **`51703755944`** 狀態 **`success`**（`built` at `2026-12-25T01:43:34Z`，`https_enforced: true`）
- 正式網址：`https://peterkuo.github.io/trip-tax/`
- **正式站驗證**：透過 GitHub 官方 Edge IP（`185.199.108.153`）比對 `index.html`（`26687` bytes）、`version.js`（`const RELEASE = 'v002';`，`24` bytes）、`offline.html`（`296387` bytes）、`history/index.json`（`118` bytes，含 `v001`）、`history/v001.html`（`255727` bytes），5 檔皆 HTTP 200。
- **本機 DNS 觀察（待使用者留意）**：本機預設 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` 導致直連逾時，非網站或 Pages 部署問題。

## 統計、搜尋驗證及索引狀態

- GoatCounter：共用端點 `https://taione.goatcounter.com/count`，固定路徑 `/trip-tax/`，固定標題 `trip-tax`，排除參數、`#share=` 片段與離線/本機預覽。已由 `tools/verify.mjs` 單元測試驗證。
- Google Search Console：尚未設定驗證標籤（首發試作期未提供驗證碼）。

## 已測項目與結果、實機待測項目

- **已測（`v002 · Beta` 自動化）**：
  - `node --check` 7 個 JS 檔全部無語法錯誤。
  - `node --test tools/verify.mjs`：**19/19 PASS**（含 `v001` 封存隔離、18 語系 153 keys 完整性、離線單檔 R042 單次放行、安全區、GoatCounter 隱私、SW 快取隔離、R037、preview 放行清單）。
  - 無頭 Edge（桌面 `1280×800`、手機 `390×844`）CDP 煙霧測試：**25/25 PASS**（0 `console.error` / `pageerror` / 失敗請求、0 重複 `id`、`zh-TW`/`en`/`de`/`ar` RTL 皆 0 水平溢位、核心計算 `¥6,600` → `NT$1,271`、JP/KR/EU 自訂門檻雷達與小數金額帶入、多帳本新增／重整還原／刪除、CSV 匯出 UTF-8 BOM 與公式注入跳脫、`#share=` 唯讀不覆蓋＋另存為新帳本保留既有帳本、`v:1` → `v:2` 遷移、`file://` 離線單檔）。
  - 人工目視檢查桌面與手機頂列/雷達截圖，手機頂列「匯率靠左、語言＋說明靠右」平衡排版清晰無裁切。
- **實機待測項目（轉正 `v003` 前必驗）**：
  - iPhone / iPad Safari：頂端安全區清晰度、加入主畫面獨立啟動、手動更新按鈕、螢幕鍵盤遮擋與捲動、長按複製與 CSV 下載。
  - Android Chrome：安裝並建立捷徑、LINE 內建瀏覽器剪貼簿複製降級與 CSV 匯出體驗。
  - 正式站 GoatCounter 後台入帳確認。

## 已知限制與下一步

- **`webApps` 公開目錄待同步**：`v002` 已上線，但本輪 `trip-tax,webApps` 鎖排隊逾時；請於鎖空出後執行 `node tools/publish-app.mjs trip-tax --sync` 將 `app41` 從 `v001` 更新為 `v002`。
- 參考匯率目前為手動輸入預設值（無即時牌告 API）；`#share=` 快照為靜態檢視，未含雲端即時多人同步。
- 待使用者完成上述實機測試與 GoatCounter 確認後，即可評估於 `v003` 移除 `Beta` 轉正。
