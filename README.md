# Strawberry Flow

[Open the app](https://sheyhmans.github.io/strawberry-report/) · [Инструкция на русском](README.ru.md) · [Contributing](CONTRIBUTING.md)

Strawberry Flow is a mobile web app for recording sales and handing over a retail shift. It was built for a flower and fruit shop where a single order can include a numbered bouquet, produce sold by weight, a deposit and a delivery fee. The interface and shift reports are in Russian. Amounts are in whole rubles.

## Try a shift

Open the app in a fresh browser profile with sample data. If a shift is already open on this device, use a separate profile to keep test sales out of the report.

1. Enter **10,000** as the opening cash balance and select **Открыть смену**.
2. Add a bouquet priced at **1,700** and apply a **20%** discount. The amount due is **1,360**.
3. Choose **Предоплата или несколько оплат** in the payment menu. Record **750** in cash and **610** by bank transfer.
4. Record a cash expense of **1,000** under **Расходы**. Check the report before closing the shift.

| Report line | Expected value | What it means |
| --- | ---: | --- |
| Нал | 0 | All 750 rubles of cash sales went toward the expense. |
| Перевод | 610 | The bank transfer stays separate from cash. |
| Касса | 9,750 | The remaining 250 rubles came from the opening balance. |

The report lists each completed order, separates payment methods and puts orders marked **По клубникам** in their own section outside the main totals. Discounts apply to goods only. When **Доставка из наличных** is enabled, delivery fees count as cash expenses.

## How it works

- Keep several orders in progress, edit saved sales, record prepayments and track unpaid amounts. Drafts stay out of the report.
- Set prices per item or kilogram, enter weights in grams and use custom amounts for one-off orders.
- Copy or share the report, then close the shift to save a snapshot in history.
- The browser stores data locally. Export a JSON backup from **Настройки → Сохранить копию** before clearing site data or changing devices. Restoring replaces the current data. Keep backups private.

The app records payments manually. It does not process payments or issue fiscal receipts.

## Run locally

Serve the repository root with a static HTTP server. No build step or package installation is required. With Python 3 installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [127.0.0.1:8000](http://127.0.0.1:8000/). The main app registers its service worker only over HTTPS. For an offline check, load the hosted app online first, let the worker install, then reopen it offline.

## Project map and tests

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Main application, including the catalog, payment rules, shift reports and backup validation |
| [sw.js](sw.js) and [manifest.webmanifest](manifest.webmanifest) | Offline app shell and installation metadata |
| [report.test.cjs](report.test.cjs) | Regression tests for the main app |
| [lab/](lab/) | Experimental interface with separate storage and tests |

Run both suites from the repository root using a current Node.js release:

```sh
node report.test.cjs
node lab/report.test.cjs
```

## License

The project's original source code is available under the [MIT License](LICENSE). Logos, photos, illustrations and other visual assets, including embedded images, are excluded. Third-party materials retain their own licenses. The [Manrope fonts](lab/Manrope-LICENSE.txt) in the lab use the SIL Open Font License.
