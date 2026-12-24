# Contributing

Bug reports and pull requests are welcome.

## Report a bug

Open an issue with the steps, what you expected and what happened. **Remove customer names, phone numbers, addresses and real order numbers** from any file or screenshot you attach.

If a Daraz CSV file does not import, share only its header row (the column names). That is enough to add support for it.

## Change the code

1. Fork the repository and create a branch.
2. Make your change. There is nothing to install or build.
3. Run `npm test` (Node.js 18 or newer). Add a test when you change `js/calc.js` or `js/csv.js`.
4. Open `index.html?demo` in a browser and check your change on a wide and a narrow window.
5. Open a pull request that explains what changed and why.

## Keep to these rules

- No tracking, and no network requests. Seller data stays in the browser.
- Do not hard-code Daraz fee rates. They differ by category and change over time.
- Add new screen text to `js/i18n.js` in every language. The tests fail if one is missing.
- Put text on the page with `textContent` or the `el()` helper, never `innerHTML`.
