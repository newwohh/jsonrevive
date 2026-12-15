# Chrome Web Store listing

## Name

JSONRevive – JSON Formatter & Viewer

## Summary

Automatically format JSON in Chrome. Search an interactive tree, copy exact values and JSONPath, and inspect files offline.

## Description

JSONRevive is an automatic JSON formatter and viewer for Chrome. Open a standalone JSON response and inspect it as a syntax-highlighted, collapsible tree in the same tab. Search nested keys and values, copy JSONPath, and preserve every digit of large numbers.

- Expand or collapse the document and move through results with the keyboard.
- Copy exact values, formatted objects or the complete document.
- Switch to Raw to inspect and copy the response text.
- Follow HTTP and HTTPS links from string values.
- Open the toolbar workspace to validate pasted JSON or open a local file.
- Use Light, Dark or System theme. Chrome remembers your preference locally.
- Browse large responses with a tree that renders only nearby rows.

JSONRevive reads standalone JSON responses on sites where Chrome grants access. For automatic viewing of local file URLs, enable file access in the Chrome extension settings. The workspace file picker is available without enabling file URL access.

Formatting and search run in your browser. JSONRevive makes no background network requests and includes no analytics, ads or accounts.

## Dashboard fields

| Field | Value |
| --- | --- |
| Category | Developer Tools |
| Language | English |
| Single purpose | Inspect, format and validate standalone JSON documents in Chrome |
| Website | https://newwohh.github.io/jsonrevive/ |
| Support | https://newwohh.github.io/jsonrevive/support/ |
| Privacy policy | https://newwohh.github.io/jsonrevive/privacy/ |
| Source | https://github.com/newwohh/jsonrevive |

| Permission or access | Justification |
| --- | --- |
| Storage | Save one setting, the theme preference, in Chrome local extension storage |
| HTTP and HTTPS content script | Determine whether a top-level response is standalone JSON and show a viewer in that tab without requesting the payload again |
| File URL content script | View local JSON tabs automatically if the user enables file access in Chrome |
| Remote code | None. All executable code is in the ZIP |

Disclose that website content (standalone JSON and explicitly selected file contents) is processed as needed in memory for the single purpose. The extension does not collect or transfer data to the developer or third parties. Mark the corresponding data collection answers according to the live dashboard wording. The theme is stored locally and is never synced or transmitted by the extension. [Developer policy](https://developer.chrome.com/docs/webstore/program-policies/policies).

## Submission checklist

- [ ] Obtain publication authorization and use the owner’s Chrome Web Store Developer Dashboard.
- [ ] Verify all support, website and privacy URLs are public and load while signed out.
- [ ] Upload the ZIP from the verified release, with `manifest.json` at the ZIP root.
- [ ] Upload the 128×128 icon from `extension/icons/128.png`.
- [ ] Upload `assets/01-tree.jpg`, `assets/02-search.jpg` and `assets/03-raw.jpg` (1280×800). Upload `promo-small.jpg` (440×280) and the optional `promo-marquee.jpg` (1400×560).
- [ ] Complete category, description, contact and privacy declarations and confirm the install permission prompt matches the listing.
- [ ] Review the draft and submit for review. Record the assigned Store ID.
- [ ] Once listing is public, add the verified listing URL to the website install section, README and software structured data. Test the signed-out install flow and organic referral links.

[Official listing guidance](https://developer.chrome.com/docs/webstore/best-listing) · [Image requirements](https://developer.chrome.com/docs/webstore/images)
