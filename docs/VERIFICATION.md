# Release verification

Validated on December 15, 2026 with Node 22.21.0 and Google Chrome 159.0.8154.59 on an Apple M4 Mac.

| Check | Observed result |
| --- | --- |
| Lint and strict TypeScript | Passed |
| Vitest | 28 passed |
| Playwright with the release ZIP unpacked into an isolated Chrome profile | Seven verification scenarios and one asset-capture scenario passed |
| Production build and package | Passed. ZIP integrity verified, Manifest V3 and all referenced files present at their package paths |
| Dependencies | Zero runtime package dependencies. npm audit reported zero known vulnerabilities in the lockfile |
| Git whitespace | Staged diff check passed |

Chrome tests cover automatic viewing of native JSON and vendor JSON, valid plain-text containers and scalar JSON, ordinary HTML and plain prose, invalid data preservation, exact large integers, keyboard and search navigation and clipboard copies. Tests exercise local files with Chrome’s access toggle enabled and disabled, local workspace validation, theme persistence, inert markup and links, raw chunk navigation, and the offline website formatter.

During the hostile-value fixture, the document initiated zero unexpected page requests. Markup was rendered as text, a JavaScript-scheme value stayed unlinked, and the safe URL exposed an opt-in link with opener and referrer isolation. Source review found no HTML injection, background payload fetching, or remote executable code. This check covered the local fixture and the application source.

## Large-document sample

A 3,638,869-byte synthetic array with 200,001 values took **103 ms** from navigation start to the visible tree and **87 ms** from search input to observing a final-position match, including the 70 ms input debounce. The tree had 24 mounted rows after expanding and navigating to the final result. These timings are from one headless local Chrome run, with a local fixture server, and include Playwright overhead. Reproduce with `npm run package` and `npm run test:browser`. Set `JSONREVIVE_CHROME_PATH` to an installed Chrome executable to use Chrome in place of the bundled Chromium.

The viewer imposes caps of 10 Mi UTF-16 code units, 350,000 values and 256 nesting levels. Files chosen in the workspace also have a 10 MiB disk size cap. Responses shown in Raw are the text decoded by Chrome. Hosted installation requires Chrome Web Store review.
