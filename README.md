# Rep Scorecard

Imports sales activity without creating duplicates, then ranks each rep on weighted points.

**[Open the live demo](https://vishidhawanweb-arch.github.io/rep-scorecard/)**

![Rep Scorecard screenshot](screenshot.png)

## What it does

- Uses `external_id` as the unique key, so loading a file twice changes nothing
- Gives a receipt for each import: created, updated, unchanged and rejected
- Reconciles the counts after every import
- Ranks reps by date range against a points target

## Design choices

- **Imports are idempotent.** CRM migrations fail halfway and get re-run, so a second run must be safe.
- **Bad rows are rejected with a reason.** Nothing is dropped silently.
- **Reconciliation is a separate check.** It compares the store with the receipt rather than trusting the import.

## Run it

Needs Node 20 or later. There is nothing to install.

```bash
npm test     # run the tests
npm start    # serve the page locally
```

`engine.js` holds the logic and has no interface code, `engine.test.js` tests it, and `app.js` draws the page.

## Limits

Data lives in memory and resets on refresh. The CSV reader does not support quoted commas.

## About this project

A personal demo project with fictional data, built with AI-assisted development (Claude). It contains no employer or client code or data.
