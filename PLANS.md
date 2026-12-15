# JSONRevive delivery plan

1. Validate the removal, user workflows and current competition.
2. Build the shared lossless JSON core and the Manifest V3 viewer.
3. Verify detection, isolation, accessibility, correctness and large-document behavior in Chrome.
4. Build the product site, capture real store images, package and verify the release.
5. Publish to the authenticated personal GitHub repo and prepare the Store submission.

## Decisions

- Use strict TypeScript, native DOM, and esbuild. The content script ships as one small isolated bundle with zero runtime dependencies. The tree uses fixed-height rows to bound DOM size.
- Use source spans and a flat node index to preserve number lexemes, member order and duplicate keys. Use the same parser in the website tool.
- Inspect only top-level document surfaces. Recognize JSON MIME types and Chrome's generated plain-text viewer. Verify against Chromium before releasing.
- Design the viewer like an API workbench: route and controls above the payload, tree on the left, focused-value inspector on the right. Ink (#152337), blue (#1458bd), teal (#08766c), paper (#f7f9fc) and border (#d7e1ed). Use system sans for controls and monospace for paths and values. The website leads with the real viewer and one install action.
- Use GitHub Pages as the initial canonical host. The Store URL becomes available after item creation.

## Progress

- Verified the original item is unavailable. Documented the December 3 reports, market overlap and high-intent search clusters.
- Completed the extension, six guidance and support pages plus homepage, offline tool, store assets and GitHub workflows.
- Verified the production ZIP as an unpacked extension in Google Chrome. See `docs/VERIFICATION.md` for the benchmark and acceptance results.
- The Chrome Web Store submission remains in the owner’s control. A public Store item ID is required to replace the GitHub download link with a Store install link.
