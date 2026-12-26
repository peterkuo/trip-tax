# TripTax

[Open TripTax](https://peterkuo.github.io/trip-tax/) · [Public App Directory](https://peterkuo.github.io/webApps/) · [Source Code](https://github.com/peterkuo/trip-tax)

A no-signup travel expense splitter and tax-free cashback calculator for iPhone, iPad, Android phones and tablets, and desktop browsers. Preloaded with a Tokyo 5-Day sample trip so you can test tax-free savings, card cashback, and minimal-transfer settlement in seconds.

> **Status:** `v004 · Beta` — Ready for real use; compact mobile header, collapsible persisted card rates, receipt-currency custom split, Top-Layer Undo toast, monochrome SVG UI, multi-country tax-free radar, multi-ledger switcher, CSV export, and CI. Physical device testing pending before GA.

## Features

- **No Sign-Up & Local-First:** All trips, travelers, FX rates, expenses, and basket items stay in your browser. Zero cloud accounts, zero ads.
- **Tax-Free × Overseas Card Calculator:** Supports **JPY, KRW, EUR, and USD**. Switch between Tax Incl (0%), Tax-Free (10%, or 12% EUR / 8% USD), and Food (8%), backed out from tax-inclusive prices, then apply card FX fee vs cashback to see the true net TWD cost.
- **Multi-Country Tax-Free Radar:** Switch between Japan (`¥5,500`), South Korea (`₩15,000`), and custom EU thresholds (`€`, editable), each with its own shopping basket, quick-add items, and one-tap transfer into the expense form.
- **Multi-Ledger Switcher:** Manage multiple trips inside your browser via the top ledger dropdown (up to 20 ledgers), create blank trips, delete extra trips, and clone shared `#share=` links as new ledgers without overwriting existing trips.
- **CSV Export:** Export the active trip ledger offline as UTF-8 BOM CSV (Excel/Sheets ready) with formula-injection protection.
- **Minimal-Transfer Settlement:** Uses a greedy min-cash-flow algorithm with ±1 TWD rounding drift absorption so debts always sum to zero. Check off completed transfers.
- **Trip & Traveler Manager:** Rename your trip, add/edit/remove 2–10 travelers, edit existing expenses, split equally or with custom TWD amounts, or start a blank ledger.
- **LINE Export & Read-Only Share URL:** Copy a formatted LINE group settlement message (with fallback preview modal) or a `#share=` URL fragment snapshot that opens read-only to prevent multi-user edit conflicts.

## Page Views & Privacy

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/trip-tax/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, `#share=` fragments, trip names, amounts, and user actions. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and Offline Use

- **Browser tabs & directory launches:** Automatically check for a new release when opened or reloaded online.
- **Installed home-screen app:** Keeps a separate cached copy and updates manually via **? → Check for updates and install**. Active edits and open modals prevent forced reloads.
- **Offline HTML file:** Press **Ctrl+S** / **⌘S** or use **? → Download offline HTML** to save a standalone single-file copy. The saved file never updates itself even online; download again after updating.

For iPhone and iPad, open in Safari and tap **Share → Add to Home Screen**. For Android phones and tablets, open Chrome's **⋮** menu and select **Install** or **Add to Home screen**.

## Languages

Automatic mode follows the browser's primary language (falling back to English if unsupported). Supports 18 languages including English, Traditional Chinese (Taiwan), Simplified Chinese, Japanese, Korean, Spanish, Portuguese, French, German, Italian, Russian, Turkish, Arabic (RTL), Hindi, Bengali, Indonesian, Vietnamese, and Thai.

## Version History

Open **? → Version history** while online to inspect archived releases. Each archived release opens in a separate tab with isolated storage and no auto-update.

## Limitations

- FX rates are manual reference rates editable via the top-right currency pill (no live bank API).
- `#share=` URLs carry a static snapshot; friends must clone to edit rather than syncing live in the cloud.
- Clearing browser site data removes locally stored trips.

## Development

Requires Node.js 22.15+ (or 24+) and Git. Run from the repository root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Preview opens at [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Publish on clean `main` via `node tools/publish.mjs` after verifying `tools/directory-names.json`.

## Author and License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff (繁中)](docs/HANDOFF.md)
