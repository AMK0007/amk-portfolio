# Ledger Lens

By **Ahmed Mustafa Khokhar (AMK)** · [Live demo](https://ahmed-khokhar-studio.ahmedmustafa5132021.chatgpt.site/projects/ledger-lens/)

Explore expense variance across monthly department totals.

## Run

Open index.html in a browser. All scripts and styles are included. There are no dependencies, credentials or external services. Files are processed in memory and refreshing restores the sample. Maximum combined import size is 2 MB.

## Demo walkthrough

Choose Infrastructure in the sample data. Across the three months, actual spending is $62,100 against a $55,000 budget. Filter down to one month, then export the current summary.

## Implementation

CSV columns are month (YYYY-MM), department, budget and actual. The sample uses USD. Rows are additive and should represent disjoint amounts. The parser handles quoted fields and UTF-8 BOM. Currency is aggregated in integer cents. Variance = actual − budget.

## Design boundaries

The sample is an expense ledger. Revenue, multiple currencies, forecasting and automatic duplicate reconciliation are outside the model.

## Verify

Run `node --test test.cjs` from this folder with Node.js 18 or later.

All bundled datasets are fictional and were created for this independent showcase.
