# Market research

Research date December 15, 2026. Search results and listing details can change.

## Removal and user workflows

- The [original listing](https://chromewebstore.google.com/detail/json-formatter/bcjindcccaagfpapjjmafapmmgkkhgoa) redirected to an empty Store shell. [Extension Tracker](https://extensiontracker.com/removed/2026-12-03) recorded removal December 3, last seen November 28, and a historical 2,000,000 Store user count. [StoreTally](https://storetally.com/chrome/bcjindcccaagfpapjjmafapmmgkkhgoa/json-formatter) also reports December 3. These may use the same underlying public Store data. The count is historical and rounded, and neither tracker confirms the reason or the number of users still looking for an alternative.
- The [old project and issue tracker](https://github.com/callumlocke/json-formatter/issues) and [release notes](https://github.com/callumlocke/json-formatter/releases) show that automatic in-tab formatting, raw toggle, collapsible trees and local files were central to the workflow. The releases also record a conflict with Chrome's native pretty-print bar, so test the actual generated page. [Chrome 147 release notes](https://developer.chrome.com/release-notes/147?hl=en) do not identify the viewer rollout milestone.
- [Medium's 2021 developer extension roundup](https://eleftheriabatsou.medium.com/27-chrome-browser-extensions-for-front-end-react-vue-programming-general-7e17bf13be2c) highlighted indentation, folding, links and raw view. [An API developer's account](https://ansarianish.medium.com/top-10-google-chrome-extensions-i-use-as-backend-web-developer-c5b59105c205) describes staying in Chrome while inspecting responses. [A 2026 Medium article](https://evangelist67.medium.com/how-to-pick-a-json-formatter-chrome-extension-that-doesnt-upload-your-data-3371a4b98bdc) frames offline processing and permission clarity as buying criteria. These are qualitative sources.
- A [March 2026 Reddit discussion](https://www.reddit.com/r/javascript/comments/1riqacf/jsonformatter_chrome_extension_has_gone_closed/) reports concern about monetization and discusses a classic edition and forks. These are self-reports and cannot establish removal causation, abandonment rates, or that every complaint applies to this listing ID. [A separate Reddit review discussion](https://www.reddit.com/r/SideProject/comments/1vfbftt/a_2muser_extension_still_shows_427_stars_its/) references a different ID. Keep the listings distinct.
- Targeted searches of Google Chrome support forums for the exact name, ID, and pretty-print behavior did not surface a relevant reliable thread. Google has not supplied a confirmed explanation in the sources reviewed.

## Competing options

| Option | Strength | Opening |
| --- | --- | --- |
| Chrome native viewer / DevTools | Built in and quick to access | A dedicated tree with paths, search and copy shortcuts fits repeated API inspection |
| [JSONVue listing and reviews](https://chromewebstore.google.com/detail/jsonvue/chklaanhfefbnpoihckbnefhakgolnmc/reviews) | Familiar formatting and JSONP | [Mirrored user reviews](https://chrome-stats.com/d/chklaanhfefbnpoihckbnefhakgolnmc/reviews) describe setup confusion, folding and dark-mode issues |
| [Jsonwise](https://chromewebstore.google.com/detail/jsonwise-%E2%80%93-json-viewer-fo/ddgjkjocbfomkmhhbjganllckoopehak) | Very close feature match including precision, search and raw view | Compete through visible path and value actions, documented behavior and real performance evidence |
| [JSON Toolbox](https://chromewebstore.google.com/detail/json-toolbox-formatter-vi/ofefckhgkcfcpgndclhoehnopkomekng) | Virtual tree and rich format conversion | Its listing emphasizes a dedicated tool tab and broader workflows. Prioritize direct navigation to JSON responses |
| [JSON & XML Viewer](https://chromewebstore.google.com/detail/json-xml-viewer-and-forma/imdmebimekmeonolgkcghkbhahiaoibm) | Preserves precision and chunks large documents | Focus the UI and docs on strict JSON and keyboard inspection |
| [Large JSON feedback thread](https://www.reddit.com/r/chrome_extensions/comments/1ubsffa/omnijson_dedicated_viewer_for_large_raw_json/) | Specialized viewers target much larger inputs | Publish an actual benchmark and an explicit bound |

## Search result observations

Generic JSON Formatter and JSON Viewer results surfaced tool sites, longstanding Store listings, and new extensions. Adding Chrome or extension surfaced Store pages and comparison content. Replacement and not-working variants surfaced community troubleshooting and adjacent listings. Focus on a useful replacement guide and a Chrome troubleshooting tutorial. Search suggestions, observed results and discussions establish intent, not volume. Start in English. Revisit localization only when Search Console and Store country/query data justify the translation and support work.

Acceptance follows the mission checklist, with browser evidence for automatic rendering, unchanged HTML, invalid payloads, file access, preferences, exact copying, safe rendering and networking. Format on navigation without configuration. Keep the core narrow and defer JSONP, XML and editing beyond paste-and-validate.

[TreeJSON](https://chromewebstore.google.com/detail/treejson-%E2%80%94-json-viewer-tr/bjjdggabgllhblcjafopjpmcadoeldpk) also explicitly markets itself to users moving away from the popular formatter. This supports replacement intent as a positioning opportunity and shows the keyword already has competition.
