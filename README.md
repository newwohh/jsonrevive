# JSONRevive – JSON Formatter & Viewer

JSONRevive is an open-source Chrome JSON formatter that automatically turns standalone JSON responses into a searchable, collapsible tree. Inspect APIs in the same tab, copy exact numbers and JSONPath, and format local files without uploading them.

[Download the release](https://github.com/newwohh/jsonrevive/releases/latest) · [Website and usage guide](https://newwohh.github.io/jsonrevive/) · [Privacy policy](https://newwohh.github.io/jsonrevive/privacy/)

![JSONRevive viewing an API response in Chrome](store/assets/01-tree.jpg)

## Install in Chrome

1. Download the versioned ZIP from Releases and extract it.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Open a standalone JSON URL. For pasted JSON or local files, click JSONRevive in the toolbar to open the workspace.

For automatic formatting on `file://` URLs, enable **Allow access to file URLs** in the extension details. Picking a file from the workspace works without this switch. The [Chrome setup guide](https://newwohh.github.io/jsonrevive/format-json-in-chrome/) covers site access and downloaded responses.

## Use the viewer

- Find keys and values with `/`, then press Enter or Shift+Enter to cycle matches. Use arrow keys to navigate, fold and unfold.
- Select a row to copy its JSONPath, exact JSON value or formatted subtree. Switch to Raw to copy the original document text seen by Chrome.
- Select Light, Dark or System. Your choice is saved in local extension storage.
- The toolbar workspace validates pasted or opened JSON and reports line and column for syntax errors. The [browser formatter](https://newwohh.github.io/jsonrevive/offline-json-formatter/) can pretty-print and validate after the page loads.

JSONRevive recognizes JSON media types and strict objects and arrays served as plain text. Invalid standalone JSON stays in Chrome’s original view. Tree rendering is virtualized and currently accepts up to 10 Mi UTF-16 code units, 350,000 values and 256 levels. JSONP, JSONC, NDJSON and downloads that Chrome does not display in a tab are outside automatic formatting.

[Dark-mode search demo](store/assets/02-search.jpg) · [Raw view demo](store/assets/03-raw.jpg) · [Verification notes](docs/VERIFICATION.md)

## Develop

Requires Node.js 22+, npm, and the `zip` and `unzip` commands.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run package
npx playwright install chromium
npm run test:browser
```

Load `dist/extension` as an unpacked extension. Serve `dist/site` as a static website. Rebuild after changes and reload the extension in Chrome. Run `JSONREVIVE_CAPTURE=1 npm run test:browser` to recapture the fixture screenshots, and `node scripts/capture-assets.mjs` to regenerate the icons and promo art.

The installer contains no runtime npm dependencies. Chrome allows the content script to run on HTTP and HTTPS sites for automatic detection. It inspects top-level text responses and leaves regular HTML alone. See the [source privacy policy](PRIVACY.md) for data handling and permissions.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
