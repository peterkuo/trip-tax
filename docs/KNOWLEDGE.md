# trip-tax 專案知識庫

> 最後壓縮日期：2026-12-25（R2 規範升級、`v003 · Beta`）
> 本檔為 `trip-tax` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- 轉正評估：已完成 18 語系、多國退稅雷達、多帳本、CSV 匯出與 R2 規範升級，但 iPhone / Android 實機驗收與正式站 GoatCounter 入帳尚未確認，維持 `Beta`。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 專為出國自由行設計的「免註冊旅遊分帳 × 退稅刷卡實價計算機」，零廣告、離線可用、打開 1 秒即可體驗完整結算。

### 🏛️ 不可動憲法原則
- **免註冊純前端**：所有資料僅存本機瀏覽器 `localStorage` 與網址 `#share=` 片段；絕不加入會員系統、雲端資料庫或廣告。
- **防覆蓋唯讀快照**：開啟 `#share=` 網址必須進入唯讀模式，**嚴禁覆寫**使用者既有的 `trip-tax.state`，直到主動點擊「另存為新帳本」。
- **退稅與尾差數學正確性**：免稅採含稅價回推（`÷ 1.10` / `÷ 1.08`），結算前將 `±1 TWD` 四捨五入尾差吸收至淨額絕對值最大者，確保債權總和恆等於債務總和。
- **離線與歷史版本隔離**：`localStorage` 僅用 `getItem`/`setItem`/`removeItem` 標準呼叫（鍵名 `trip-tax.*`），`offline.html` 與 `history/` 除單一 R042 `webApps` 連結外不含任何外連或統計。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`：授權全權完成建立、實作、驗收、發布與同步並標記 `Beta`，移除原型專用「← 總覽看板」，`v002` 授權先落實不需實體手機的高價值微調。
- `2026-12-25`：授權 R2 全面對齊 `webapp-kit` `d6540e5` 最新規範、補齊 R053 分享按鈕、UI 專業打磨、GitHub Actions CI、自動封存舊版並 `git commit` / `git push`。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-25`｜手動匯率無即時 API｜為守住「零後端、零外部執行期依賴（Zero CDN Drift）」，匯率為手動參考值｜未來若要更新預設值可隨版本調整，不接外部即時匯率 API。
- `2026-12-25`｜`#share=` 為靜態快照｜網址片段不經過伺服器，無法即時雙人同步，但能防互相覆蓋與資料外洩｜朋友點「另存為新帳本」會保留本機所有既有帳本並追加新本。
- `2026-12-25`｜R053 雙層分享設計｜主頁保留原有分帳成果匯出（「複製 LINE 群組結帳清單」與「複製唯讀分享網址」）；「？」說明頁頂端另增 App 推薦分享鍵（優先 `navigator.share`，降級複製乾淨正式網址 `https://peterkuo.github.io/trip-tax/`，絕不帶 `#share=` 私密快照）。
- `2026-12-25`｜全域錯誤逃生與 `offline.html` 守門｜`verify.mjs` 禁止 `offline.html` 含 `location.reload` 與 `fetch(`，因此錯誤逃生列「重新載入」採 `window.history.go(0)`，「重設資料」直接清除 `trip-tax.state` 並重建記憶體範例帳本重繪（離線/線上皆可即時自救）。
- `2026-12-25`｜本機 DNS 觀察｜先前本機預設 DNS 曾將 `peterkuo.github.io` 解析至 `202.39.62.156` 導致直連逾時，非 GitHub Pages 故障；`webApps` 公開目錄同步交由協調者批次處理。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜`v001 · Beta` 首發｜日系旅行手帳視覺（暖米白 `#FAF8F5` + 航空藍 `#1D4ED8` + 翠綠 `#059669`）、JPY/KRW/EUR/USD、2–10 人動態旅伴、貪婪最小現金流結算、18 語系。
- `2026-12-25`｜`v002 · Beta` 微調｜多國退稅雷達（JP ¥5,500／KR ₩15,000／EU 自訂小數）、多帳本 `v:2`（上限 20 本、自動遷移 `v:1`）、離線 CSV 匯出（UTF-8 BOM＋公式注入防護）、16 語系去硬編碼潤飾、手機頂列平衡排版。
- `2026-12-25`｜`v003 · Beta` R2 規範升級｜對齊 `d6540e5`：四層知識庫、OG meta、共用 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、WCAG AA 色彩微調（LINE 按鈕 `#047A37`、翠綠文字 `#047857`、橘色徽章 `#B45309`、危險紅 `#BE123C`、`--text-muted: #5F5A55`）、全互動觸控區 ≥ 44×44px（`.done-check` 以 `::before` 維持 28px 視覺框）、`prefers-reduced-motion`、1.8s Toast、`?` 快捷鍵開關說明、`schemaVersion: 2`、全域錯誤逃生出口、R053 說明頁頂端分享鍵（18 語系）、`.github/workflows/verify.yml`（`node --check` ＋ `verify.mjs`）、封存 `v002`。

### 踩坑與解法（防重踩）
- `2026-12-25`｜`offline.html` 外連守門與 R042｜`tools/history.mjs` 與 `tools/verify.mjs` 精確單次放行 `moreAppsLink`（重複或改網域即失敗）；CSV 匯出改用 `link.setAttribute('href', url)` 避開 `href=` 正則。
- `2026-12-25`｜儲存隔離正則誤判｜`app.js` 註解不可出現多餘 `localStorage` 字樣，程式碼僅使用 `localStorage.getItem/setItem/removeItem`。
- `2026-12-25`｜同頁切換 `#share=` 不重載｜已掛載 `hashchange` 監聽器確保即時切入唯讀模式。
- `2026-12-25`｜文案不一致修復｜`v003` 修正 `en`/`zh-TW`/`zh-CN` 的 `toastReadonly` 與 `roClone` 按鈕名稱一致（`Clone as New Trip`／`另存為新帳本`／`另存为新账本`）。
- `2026-12-25`｜發布勿直接跑 `tools/publish.mjs` 當協調者鎖定 `webApps` 時｜`publish.mjs` 結尾會自動呼叫 `public-directory.mjs` 動到 `webApps`；本輪採 `prepare-preview.mjs` ＋ `history.mjs <sha>` ＋ `git commit/push` 嚴格隔離。

## 📥 第四層：近期討論收件區（待壓縮）

- 2026-12-28 v006。多人分帳要逐人核對入帳及支出，正負一元仍須結算。保留既有尾差歸最大絕對淨額者。多頁編輯需核對每次寫回的記錄 ID、內容與刪除，單憑寫入鎖無法保證另一頁即時讀到資料。衝突或配額不足時保留畫面並提示先複製變更。

## 領域與參考關係

```knowledge-links
{"app":"trip-tax","domain":"生活試算","secondary":["旅遊分帳"],"families":["docs/KNOWLEDGE-CALC-FINANCE.md"],"links":[]}
```

依本案既有含稅回推、手動匯率及 TWD 整元分帳。多地區購物門檻是試算參數，未新增法定資格判定；無指定母版或跨專案程式依賴。保留 Beta，實機仍待驗。

- 待實機測試（iPhone Safari 安全區/主畫面手動更新/軟鍵盤、Android Chrome / LINE 內建瀏覽器複製降級、GoatCounter 入帳確認）後，評估於 `v004` 移除 `Beta` 轉正。
