# trip-tax 專案規則

此為獨立的 GitHub Pages Web App（公開顯示名稱：**TripTax / 旅遊分帳退稅**）。先讀共用工作區 `../webapp-kit/AGENTS.md` 與共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案例外優先。協作與交接使用繁體中文（台灣）。

## 常用指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node tools/publish.mjs
```

- 每次有使用者可見的內容修改，先執行 `node tools/prepare-preview.mjs` 編下一版並重建 `offline.html`；同一輪測試與發布沿用同號。
- 取得使用者明確授權存檔與發布後，於乾淨的 `main` 執行 `node tools/publish.mjs`（正式發布後同步 Local 清單與公開目錄 `webApps`）。

## 本專案特有規格與例外

- **Beta 試作標記**：`v001`～`v003` 維持 **`· Beta`**（`version.js` 為 `v003`，頁首版號旁顯示低調 `· Beta`；純文字 `by TaiOne` 不可點擊）；待實機手機驗收完成後再拍板轉正。
- **核心定位**：免註冊旅遊分帳 × 退稅刷卡實價計算機（JPY/KRW/EUR/USD、含稅 0%／免稅 10%／食品 8% 回推、海外刷卡手續費 vs 回饋、各國退稅湊單雷達 JP ¥5,500／KR ₩15,000／EU 自訂、多帳本切換、CSV 匯出、貪婪最小現金流結算演算法＋尾差歸零、LINE 群組結帳文、URL Hash `#share=` 唯讀快照）。
- **R053 分享按鈕位置**：主頁保留「複製 LINE 群組結帳清單」與「複製唯讀分享網址」供分帳成果匯出；「？」說明頁頂端顯眼處另提供「分享 TripTax」按鈕（優先 `navigator.share`，降級複製乾淨正式網址，不洩漏 `#share=` 快照）。
- **R042 離線單檔外連例外**：`offline.html` 與 `history/v*.html` 僅放行單一外部連結 `<a id="moreApps" class="more-apps-link" href="https://peterkuo.github.io/webApps/" ...>`，其餘任何 `href=`、`src=` 或網路請求皆由 `tools/history.mjs` 與 `tools/verify.mjs` 阻擋。
- **儲存隔離**：僅使用 `localStorage.getItem/setItem/removeItem`（鍵名 `trip-tax.language`、`trip-tax.state` `v:2` 多帳本結構，相容 `v:1` 升級），確保 `tools/history.mjs` 可安全加上 `archive:trip-tax:<version>:` 前綴。唯讀 `#share=` 快照絕不覆寫既有 `trip-tax.state`，另存新帳本會保留原有全部帳本。
- **動態匯出與靜態檢查**：`app.js` 下載 CSV 一律使用 `link.setAttribute('href', url)`，避免內嵌至 `offline.html` 後觸發 `history.mjs` 的 `href=` 外連守門正則。
- **預設範例**：預載「東京 5 日自由行」4 人 4 筆範例消費與購物籃，無須註冊即可體驗完整結算；重置或建立空白帳本均經二次確認。
