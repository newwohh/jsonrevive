# Organic discovery and indexing

The goal is 1,000 genuine users. The tracker’s historical audience and search results establish a plausible opportunity. Timing, conversion and ranking depend on demand and competition.

| Query intent | Primary page | Content and action |
| --- | --- | --- |
| JSON Formatter, JSON Viewer, JSON Formatter extension | Home and Chrome Web Store | In-tab JSON tree, exact values, one install action |
| JSON Formatter alternative, JSON Formatter replacement | `/json-formatter-alternative/` | Identify the exact historic listing and help users choose a workaround or replacement |
| Chrome JSON formatter, format JSON automatically in Chrome | `/format-json-in-chrome/` | Actual setup, response types and local files |
| JSON Formatter not working | `/support/` | Site access, MIME checks, malformed data and conflicting extensions |
| JSON tree viewer | `/features/` | Search, keyboard and JSONPath examples |
| Offline JSON formatter, JSON pretty print | `/offline-json-formatter/` | A working local formatter with precision and validation |

Use the same name, icon and strongest real-product screenshot across Chrome Web Store, GitHub and the site. Keep competitor names in relevant editorial content. The release starts in English. Consider localized Store copy and translated support when locale-level impressions or install data show sufficient demand. The site, Store and GitHub are the discovery channels. No paid traffic, outreach or manufactured reviews.

## Indexing

1. Deploy `dist/site` to `https://newwohh.github.io/jsonrevive/`. Check response status, canonical URLs, metadata and all installation links.
2. Add the full HTTPS URL with trailing slash as a URL-prefix property in Google Search Console. Verify with a Search Console-provided HTML file placed in `site/` and deploy it. Keep the file in subsequent deploys.
3. Submit `https://newwohh.github.io/jsonrevive/sitemap.xml` through Sitemaps. Inspect the homepage, alternative guide, automatic-formatting guide and tool URLs. Request indexing for the primary pages where useful.
4. Project Pages hosts share a domain. The `robots.txt` under the project path is a deployable template. Google reads robots rules from the host root. Rely on the sitemap submission and keep root robots permissive if the host root is controlled. For a future custom domain, publish robots at the domain root and migrate canonicals and sitemap together.
5. When the Store listing is public, link the exact item URL from the site and README, add it to software structured data, and confirm Chrome Store website/privacy/support links resolve.

[Search Console setup](https://developers.google.com/search/docs/monitor-debug/search-console-start/) · [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [URL inspection and recrawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Measure after launch

- Record the release and Store publication dates. Review Search Console query impressions, clicks and indexed pages weekly, focusing on replacement and troubleshooting intent.
- Use aggregated Chrome Web Store listing and user metrics as available. Track changes in active users toward 1,000 and compare listing impressions with installs when both are reported. Track uninstalls and recurring support reports.
- Use GitHub release download counts as a ZIP distribution signal. A download, installation and active user are distinct measures. Use native reporting so product payloads stay private.
- Refresh troubleshooting copy when the query or issue data shows a real gap. Improve install placement or the first screenshot if the listing has impressions and weak conversion. Record dates and compare equivalent periods.
