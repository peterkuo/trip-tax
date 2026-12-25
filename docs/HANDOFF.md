# TripTax (`trip-tax`) 專案交接

## 目標與使用情境

- 專為出國自由行設計的「免註冊旅遊分帳 × 退稅刷卡實價計算機」。
- 全裝置支援（行動優先：單手底部三段切換列；桌面 ≥ 940px 雙欄工作台）。不依賴後端、登入或即時匯率 API，零廣告、離線可用。
- 首發版號：`v001 · Beta`（正式版號檔 `version.js` 維持 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 使用者已確認的偏好、專案例外及原因

- **全權授權一條龍（2026-12-25）**：使用者授權直接完成建立、實作、自動化驗收、本機 Git 提交、GitHub 公開 repo 建立/推送、Pages 部署、Local 與 `webApps` 公開清單同步，並標記為 `v001 · Beta`。
- **移除原型返航連結**：移除原型專用「← 總覽看板」。
- **R053 分享動機歸類**：成果／快照分享型 App → 主頁保留「複製 LINE 群組結帳清單」與「複製唯讀分享網址」。
- **R042 離線單檔放行**：`tools/history.mjs` 與 `tools/verify.mjs` 精確單次允許 `<a id="moreApps" ... href="https://peterkuo.github.io/webApps/">`。
- **Beta 標記範圍**：`v001` 首發完成核心功能與完整 18 語系 `tools/directory-names.json` / `locales.js`（繁中與英文精雕，其餘 16 語系涵蓋完整 UI 文字；後續可依使用者實測回饋微調譯文與視覺細節）。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css` / `app.js`：主應用介面與純前端運算（多幣別 JPY/KRW/EUR/USD、退稅回推、刷卡回饋、¥5,500 雷達、動態旅伴 2–10 人、消費增刪改、貪婪最少轉帳＋尾差歸零、LINE 複製預覽、UTF-8 安全 Base64URL `#share=` 唯讀快照）。
- `locales.js`：18 語系 UI 文案與語言偵測（`?lang=` > `localStorage` > `navigator.languages[0]` > `en`）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：webapp-kit 標準更新、快取隔離（`browser` / `manual`）、R037 `from=webApps`、GoatCounter `/trip-tax/`、離線下載（Ctrl+S/⌘S）、按需歷史版本。
- `localStorage` 鍵：`trip-tax.language`、`trip-tax.state`（皆僅用 `getItem`/`setItem`/`removeItem`；唯讀 `#share=` 絕不覆寫既有資料）。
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

- **Local 測試清單（`webapp-kit/catalog.local`）**：已以 `node tools/catalog.mjs --add trip-tax "旅遊分帳退稅"` 登記，並嘗試執行 `--refresh` 刷新（結果依實際執行紀錄）。
- **GitHub 公開目錄（`webApps`）**：已正式收錄 **`app41` (`data-beta`, `v001`)**，分類 `mathTools`，含 18 語系名稱與摘要、搜尋關鍵字、專屬中英文介紹頁及 `about/cards/trip-tax.svg`；提交 `3bf8245` / 發布提交 **`v107` (`62dd31066fc0a1ad78bdefad32949360794b4312`)** 已推送至 `origin/main`（`verify.mjs` **36/36 PASS**）。
- **主站 Sitemap 同步（R044）**：`sitemap-sync` 回報 `pending`（`preflight-failed`），主因為本機預設 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` 逾時；待本機網路 DNS 恢復後於 `webApps` 重跑 `node tools/publish.mjs` 即可補完成。

## 本機預覽、測試、建置及發布指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node tools/publish.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 儲存庫：`https://github.com/peterkuo/trip-tax`（public，初始版本提交 `61f7d53339b4a4a783efcc07b98f041e7fef6a38`）
- 分支 / Pages：`main` 根目錄 `/`，Pages Deployment `8832964002` 狀態 **`success`**（`https_enforced: true`）
- 正式網址：`https://peterkuo.github.io/trip-tax/`
- **正式站驗證**：透過 GitHub 官方 Edge IP（`185.199.108.153`）比對 `index.html`（25165 bytes）、`version.js`（`const RELEASE = 'v001';`）、`offline.html`（224013 bytes）、`history/index.json`（`[]`），4 檔皆 HTTP 200 且與本機 100% 吻合。
- **本機 DNS 觀察（待使用者留意）**：本機預設 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` / `2001:b000:1a0:3505:202:39:62:15d` 導致直連逾時，非網站或 Pages 部署問題。

## 統計、搜尋驗證及索引狀態

- GoatCounter：共用端點 `https://taione.goatcounter.com/count`，固定路徑 `/trip-tax/`，固定標題 `trip-tax`，排除參數、`#share=` 片段與離線/本機預覽。已由 `tools/verify.mjs` 單元測試驗證。
- Google Search Console：尚未設定驗證標籤（首發試作期未提供驗證碼）。

## 已測項目與結果、實機待測項目

- **已測（自動化）**：
  - `node --check` 6 個 JS 檔全部無語法錯誤。
  - `node --test tools/verify.mjs`：**19/19 PASS**（18 語系、離線單檔、Beta 標記與 R042、安全區、GoatCounter 隱私隔離、SW 快取隔離、R037、history 防護、preview 放行清單）。
  - 無頭 Edge（桌面 1280×800、手機 390×844）CDP 煙霧測試：**34/34 PASS**（0 `console.error` / `pageerror` / 失敗請求、0 水平溢位、主按鈕可見、退稅計算、¥5,500 雷達帶入、增刪改、自訂分攤、`localStorage` 重整還原、EN/AR RTL 切換、空歷史清單、旅伴新增、`#share=` 唯讀模式與解鎖不覆寫本機資料、`file://` 離線單檔）。
  - 人工目視檢查桌面與手機關鍵截圖，版面層次清晰、無截字與破版。
- **實機待測項目**：
  - iPhone / iPad Safari：頂端安全區清晰度、加入主畫面獨立啟動、手動更新按鈕、螢幕鍵盤遮擋與捲動、長按複製。
  - Android Chrome：安裝並建立捷徑、LINE 內建瀏覽器剪貼簿複製降級體驗。
  - 正式站 GoatCounter 後台入帳確認。

## 已知限制與下一步

- 參考匯率目前為手動輸入預設值（無即時牌告 API），後續可視使用者需求決定是否加入常用幣別快捷切換或歷史匯率備註。
- `#share=` 快照為靜態檢視，未含雲端即時多人同步；已加入 `hashchange` 監聽確保同頁切換分享連結即時進入唯讀模式。
- 後續微調方向（待使用者試用回饋）：自訂退稅門檻（例如韓國/歐洲門檻）、多帳本切換清單、匯出 CSV、以及更細緻的 16 語系母語校對。
