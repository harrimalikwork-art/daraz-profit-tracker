# Daraz Profit Tracker

A free tool for Daraz sellers in Pakistan to track orders and see the real profit or loss after fees, packaging, shipping and returns.

It runs in your browser. There is no account and no server, and your orders are never uploaded.

**[Open the app](https://harrimalikwork-art.github.io/daraz-profit-tracker/)** | [اردو میں کھولیں](https://harrimalikwork-art.github.io/daraz-profit-tracker/?lang=ur) | [Try the demo](https://harrimalikwork-art.github.io/daraz-profit-tracker/?demo)

> Unofficial project. Not affiliated with, endorsed by or connected to Daraz.

## Screenshots

**Dashboard** (made-up demo data)

![Dashboard with net profit, costs and profit by product](docs/dashboard.png)

**In Urdu**

![The same dashboard in Urdu, laid out from right to left](docs/dashboard-urdu.png)

**On a phone**

<img src="docs/mobile.png" alt="The dashboard on a phone screen" width="300">

## Features

- **Profit or loss for every order**, with commission, payment fee, tax on fees, tax withheld, packaging, shipping and discounts taken off
- **Returns counted properly**: packaging, shipping and return costs are a loss, and so is the product if it cannot be sold again
- **Realised and expected profit kept apart**, so pending and shipped orders do not inflate your result
- **Profit by month and by product**, so you can see which products lose money
- **CSV import** that skips duplicates and updates the status of orders you already have
- **CSV export** for Excel or Google Sheets, with costs and profit included
- **Backup and restore** in one file
- **English and Urdu**, with a right-to-left layout for Urdu
- **Warnings** when fees or product costs are missing
- Works on phones and offline, in light and dark mode

## Installation

### Use it online

Open **[harrimalikwork-art.github.io/daraz-profit-tracker](https://harrimalikwork-art.github.io/daraz-profit-tracker/)**. There is nothing to install.

### Use it on your computer

1. Click **Code**, then **Download ZIP** on this page.
2. Extract the ZIP file.
3. Double-click `index.html`.

This copy also works without internet.

### Host your own copy with GitHub Pages

1. Fork this repository.
2. Open **Settings**, then **Pages**.
3. Under **Branch**, choose `main` and `/ (root)`, then click **Save**.

Your copy will be at `https://YOUR-USERNAME.github.io/daraz-profit-tracker/`. Each visitor sees only the orders saved in their own browser. Add `?demo` to the address to show the demo.

## How to use it

1. Click **Fees and settings** and enter your rates. Copy them from your Daraz Seller Center or account statement. They start at 0% because they differ by category and change over time.
2. Click **Add order**, or **Import CSV**.
3. Change the status when an order is delivered, returned or cancelled.
4. When you receive your Daraz statement, enter the **Actual Daraz fees** on the order to replace the estimate.
5. Download a backup often. Clearing your browser data also deletes your orders.

## Language

Click **اردو** or **English** at the top to switch. Your choice is remembered. You can also open the Urdu version directly by adding `?lang=ur` to the address. CSV files keep English column names in both languages, so they can always be imported again.

All text is in `js/i18n.js`. Corrections to the Urdu wording are welcome.

## CSV format

The first row must hold the column names. See [`sample-orders.csv`](sample-orders.csv) for a file you can import.

| Column | Needed | Other names accepted |
| --- | --- | --- |
| Order Number | Yes | `orderNumber`, `Order ID` |
| Date | Yes | `createTime`, `Order Date` |
| Product | Yes | `itemName`, `Product Name` |
| Unit Price | Yes | `unitPrice`, `Price` |
| Order Item ID | No | `orderItemId` |
| SKU | No | `sellerSku` |
| Quantity | No, 1 if empty | `Qty` |
| Status | No, pending if empty | `Order Status` |
| Discount, Unit Cost, Packaging, Shipping, Other Cost, Actual Fees, Damaged, Notes | No | |

Dates can be `2026-12-24`, `24/12/2026` (day first) or `24 Dec 2026`.

The import has not yet been checked against every Daraz export format. If your file does not import, please open an issue with **only its header row**, never customer details. New column names are added in the `ALIASES` list in `js/csv.js`.

## How profit is calculated

```text
Sale        = unit price x quantity - discount
Daraz fees  = sale x (commission % + payment fee %) x (1 + tax on fees %)
Profit      = sale - product cost - Daraz fees - tax withheld
              - packaging - shipping - other costs
```

| Status | How it counts |
| --- | --- |
| Delivered | Full calculation, in your net profit |
| Pending, Shipped | Same calculation, shown as expected profit only |
| Returned | No sale. You lose packaging, shipping, the return cost, other costs and any actual fees, plus the product if it cannot be sold again |
| Cancelled | Only "other cost" counts |

The results are estimates for your own planning, not tax or accounting advice.

## Development

Plain HTML, CSS and JavaScript with no dependencies.

```text
index.html           Page
style.css            Design
js/calc.js           Profit and loss rules
js/csv.js            CSV import and export
js/app.js            Screen, forms and saving
js/i18n.js           English and Urdu text
js/demo.js           Made-up demo data
tests/               Tests for the rules, CSV code and translations
```

Run the tests with Node.js 18 or newer:

```bash
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to help.

## License

[MIT](LICENSE)
