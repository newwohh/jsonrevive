# Working in JSONRevive

- Keep the extension offline, Manifest V3, and dependency-free at runtime.
- Use the shared strict parser for all formatting. Preserve JSON number text, member order, and duplicate keys.
- Keep ordinary webpages untouched. Use text nodes for document content and restrict clickable links to HTTP(S).
- Run lint, type checking, unit tests, the package command and Chromium browser tests before releases. Update `PLANS.md`, privacy disclosures and screenshots when a change affects them.
- Verify the remote owner before every commit or push. Never commit or push to a repository owned by an organization Nevin belongs to. If organization membership is unclear, leave changes uncommitted and ask.
- The Chrome Web Store submission requires Nevin’s explicit authorization.
