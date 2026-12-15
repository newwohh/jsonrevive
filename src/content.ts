import { MAX_INPUT, parse } from './json';
import { mountViewer } from './viewer';

const mime = document.contentType.toLowerCase();
const isJson = mime === 'application/json' || mime === 'text/json' || mime.endsWith('+json');
const isLocal = location.protocol === 'file:' && /\.json$/i.test(location.pathname);
const isPlain = mime === 'text/plain';

function detect() {
  if (window.top !== window || (!isJson && !isLocal && !isPlain)) return;
  // Native text responses have a top-level PRE. Chrome's native JSON controls
  // live alongside it. HTML with a hand-authored PRE is excluded by MIME.
  if (!isJson && !isPlain && mime !== 'application/octet-stream') return;
  const payload = document.body?.querySelector(':scope > pre');
  if (!payload) return;
  const source = payload.textContent ?? '';
  if (!source || source.length > MAX_INPUT) return;
  if (!isJson && !isLocal && !/^[\s\uFEFF]*[[{]/.test(source)) return;

  try {
    const nodes = parse(source);
    const host = document.createElement('div');
    mountViewer(host, source, nodes, location.host + location.pathname);
    document.body.replaceChildren(host);
    document.body.style.margin = '0';
    // Native response documents have no site styling. Reset the outer page
    // independently of Chrome's styles for its built-in PRE.
    document.body.style.overflow = 'hidden';
    document.documentElement.lang ||= 'en';
  } catch {
    // Preserve the original browser page for invalid or over-limit inputs.
  }
}

detect();
