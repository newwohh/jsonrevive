import style from './viewer.css';
import { button, element } from './dom';
import { type JsonNode, pathOf, pretty } from './json';
import { bindTheme } from './prefs';

const ROW = 32;
const PREVIEW = 2_000;
const RAW_CHUNK = 128_000;

export function mountViewer(host: HTMLElement, source: string, nodes: JsonNode[], label: string) {
  const shadow = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(style);
  shadow.adoptedStyleSheets = [sheet];

  const app = element('main', 'app');
  app.dataset.theme = 'system';
  app.part.add('viewer');
  const header = element('header', 'header');
  const identity = element('div', 'identity');
  const brand = element('div', 'brand');
  brand.append(element('span', 'mark', '{ }'), element('h1', '', 'JSONRevive'));
  const origin = element('p', 'origin', label);
  origin.title = label;
  identity.append(brand, origin);
  const headerActions = element('div', 'controls');
  const theme = element('select', 'theme');
  theme.setAttribute('aria-label', 'Color theme');
  for (const [value, text] of [['system', 'System theme'], ['light', 'Light theme'], ['dark', 'Dark theme']]) {
    const option = element('option', '', text);
    option.value = value;
    theme.append(option);
  }
  const copyDoc = button('Copy JSON', () => { void copy(rawMode ? source : pretty(source, nodes), 'document'); }, 'primary');
  headerActions.append(theme, copyDoc);
  header.append(identity, headerActions);

  const tools = element('div', 'tools');
  const views = element('div', 'views');
  const treeButton = button('Tree', () => setMode(false));
  const rawButton = button('Raw', () => setMode(true));
  views.append(treeButton, rawButton);
  const expandAll = button('Expand all', () => setExpanded(true));
  const collapseAll = button('Collapse all', () => setExpanded(false));
  const searchBox = element('div', 'searchbox');
  const query = element('input');
  query.type = 'search';
  query.placeholder = 'Find keys or values';
  query.setAttribute('aria-label', 'Find keys or values');
  const searchCount = element('span', 'matches');
  searchCount.setAttribute('aria-live', 'polite');
  const previous = button('↑', () => jump(-1));
  previous.setAttribute('aria-label', 'Previous match');
  const next = button('↓', () => jump(1));
  next.setAttribute('aria-label', 'Next match');
  searchBox.append(query, searchCount, previous, next);
  tools.append(views, expandAll, collapseAll, searchBox);

  const layout = element('div', 'layout');
  const treePanel = element('section', 'panel tree-panel');
  const treeHeading = element('div', 'panel-head');
  const stats = `${nodes.length.toLocaleString()} values · ${(source.length / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} Ki characters`;
  treeHeading.append(element('h2', '', 'Document'), element('span', 'meta', stats));
  const viewport = element('div', 'viewport');
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'tree');
  viewport.setAttribute('aria-label', 'JSON document');
  const spacer = element('div', 'spacer');
  viewport.append(spacer);
  treePanel.append(treeHeading, viewport);
  const raw = element('section', 'panel raw-panel');
  const rawHeading = element('div', 'panel-head');
  const rawPosition = element('span', 'meta');
  const rawControls = element('div', 'controls');
  const rawPrevious = button('Previous chunk', () => showChunk(chunk - 1));
  const rawNext = button('Next chunk', () => showChunk(chunk + 1));
  rawControls.append(rawPrevious, rawNext);
  rawHeading.append(element('h2', '', 'Original response'), rawPosition, rawControls);
  const rawText = element('pre', 'raw-text');
  rawText.tabIndex = 0;
  raw.append(rawHeading, rawText);
  const inspector = element('aside', 'panel inspector');
  const inspectHeading = element('div', 'panel-head');
  inspectHeading.append(element('h2', '', 'Selected value'));
  const detail = element('div', 'detail');
  inspector.append(inspectHeading, detail);
  layout.append(treePanel, raw, inspector);
  const footer = element('footer', 'footer');
  const status = element('span', '', 'Processed locally');
  status.setAttribute('role', 'status');
  footer.append(status, element('span', 'shortcuts', '/  Search    ·    ↑ ↓  Navigate    ·    ← →  Fold / unfold'));
  app.append(header, tools, layout, footer);
  shadow.append(app);
  const unbind = bindTheme(app, theme);

  let selected = nodes.length > 1 ? 1 : 0;
  let rawMode = false;
  let chunk = 0;
  let expandDepth = 2;
  const overrides = new Set<number>();
  let visible: number[] = [];
  let selectedRow = selected;
  let matches: number[] = [];
  let matchSet = new Set<number>();
  let matchAt = -1;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const expandable = (node: JsonNode) => node.count > 0;
  const isOpen = (id: number) => (nodes[id].depth < expandDepth) !== overrides.has(id);
  function open(id: number, state: boolean) {
    if (isOpen(id) !== state) {
      if (overrides.has(id)) overrides.delete(id);
      else overrides.add(id);
    }
  }
  function setExpanded(all: boolean) {
    expandDepth = all ? Infinity : 0;
    overrides.clear();
    if (!all) selected = 0;
    refresh();
  }
  function value(id: number) {
    const node = nodes[id];
    return source.slice(node.start, node.end);
  }
  function preview(id: number) {
    const node = nodes[id];
    if (node.kind === 'object' || node.kind === 'array') {
      const [left, right] = node.kind === 'object' ? ['{', '}'] : ['[', ']'];
      return node.count ? `${left} ${node.count.toLocaleString()} ${node.count === 1 ? 'item' : 'items'} ${right}` : left + right;
    }
    return source.slice(node.start, Math.min(node.end, node.start + 400)) + (node.end - node.start > 400 ? '…' : '');
  }
  function showChunk(position: number) {
    const total = Math.max(1, Math.ceil(source.length / RAW_CHUNK));
    chunk = Math.min(total - 1, Math.max(0, position));
    rawPosition.textContent = total > 1 ? `Chunk ${chunk + 1} of ${total}` : stats;
    rawControls.hidden = total === 1;
    rawPrevious.disabled = chunk === 0;
    rawNext.disabled = chunk === total - 1;
    rawText.textContent = source.slice(chunk * RAW_CHUNK, (chunk + 1) * RAW_CHUNK);
    rawText.scrollTop = 0;
  }
  function setMode(rawView: boolean) {
    rawMode = rawView;
    treeButton.setAttribute('aria-pressed', String(!rawView));
    rawButton.setAttribute('aria-pressed', String(rawView));
    treePanel.hidden = rawView;
    inspector.hidden = rawView;
    raw.hidden = !rawView;
    searchBox.hidden = rawView;
    expandAll.hidden = rawView;
    collapseAll.hidden = rawView;
    copyDoc.textContent = rawView ? 'Copy raw JSON' : 'Copy JSON';
    if (rawView) showChunk(chunk);
    else refresh();
  }
  async function copy(content: string, description: string) {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const focused = shadow.activeElement;
      const field = element('textarea', 'clipboard');
      field.value = content;
      shadow.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* browser denied access */ }
      field.remove();
      if (focused instanceof HTMLElement) focused.focus();
      if (!copied) {
        status.textContent = 'Clipboard unavailable. Check Chrome clipboard permissions.';
        return;
      }
    }
    status.textContent = `Copied ${description}`;
  }
  function renderDetail() {
    const node = nodes[selected];
    const selectedId = selected;
    const path = pathOf(nodes, selected);
    const pathLabel = element('code', 'path', path);
    const controls = element('div', 'detail-controls');
    controls.append(
      button('Copy path', () => { void copy(path, 'JSONPath'); }),
      button('Copy value', () => { void copy(value(selectedId), 'value'); }),
    );
    if (expandable(node)) {
      controls.append(button('Copy formatted', () => { void copy(pretty(source, nodes, selectedId), 'formatted value'); }));
    }
    const previewText = source.slice(node.start, Math.min(node.end, node.start + PREVIEW));
    const block = element('pre', `preview token-${node.kind}`, previewText + (node.end - node.start > PREVIEW ? '\n…' : ''));
    detail.replaceChildren(element('span', 'kind', node.kind), pathLabel, controls, block);
    if (node.kind === 'string' && node.end - node.start <= 8_192) {
      const decoded: string = JSON.parse(value(selected));
      if (/^https?:\/\//i.test(decoded)) {
        try {
          const url = new URL(decoded);
          if (url.protocol === 'https:' || url.protocol === 'http:') {
            const link = element('a', 'url', 'Open URL in new tab');
            link.href = url.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            detail.append(link);
          }
        } catch { /* Leave malformed URLs as text. */ }
      }
    }
  }
  function renderRows() {
    const first = Math.max(0, Math.floor(viewport.scrollTop / ROW) - 6);
    const end = Math.min(visible.length, first + Math.ceil(viewport.clientHeight / ROW) + 13);
    const fragment = document.createDocumentFragment();
    for (let row = first; row < end; row++) {
      const id = visible[row];
      const node = nodes[id];
      const selectedRow = id === selected;
      const item = element('div', `row${selectedRow ? ' selected' : ''}${matchSet.has(id) ? ' match' : ''}`);
      item.dataset.node = String(id);
      item.id = `json-node-${id}`;
      item.setAttribute('role', 'treeitem');
      item.setAttribute('aria-level', String(node.depth + 1));
      item.setAttribute('aria-selected', String(selectedRow));
      item.style.top = `${row * ROW}px`;
      item.style.paddingInlineStart = `${12 + Math.min(80, node.depth) * 15}px`;
      const fold = element('span', 'fold', expandable(node) ? isOpen(id) ? '▾' : '▸' : '');
      fold.setAttribute('aria-hidden', 'true');
      if (expandable(node)) item.setAttribute('aria-expanded', String(isOpen(id)));
      item.append(fold);
      const key = node.key === null ? '$' : String(node.key);
      item.append(element('span', 'key', key.slice(0, 400)), element('span', 'separator', ':'),
        element('span', `value token-${node.kind}`, preview(id)));
      fragment.append(item);
    }
    spacer.replaceChildren(fragment);
    if (shadow.getElementById(`json-node-${selected}`)) {
      viewport.setAttribute('aria-activedescendant', `json-node-${selected}`);
    } else viewport.removeAttribute('aria-activedescendant');
  }
  function pick(id: number, row: number) {
    selected = id;
    selectedRow = row;
    const top = row * ROW;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    if (top + ROW > viewport.scrollTop + viewport.clientHeight) viewport.scrollTop = top + ROW - viewport.clientHeight;
    renderRows();
    renderDetail();
  }
  function refresh() {
    visible = [];
    for (let id = 0; id < nodes.length; id = isOpen(id) ? id + 1 : nodes[id].after) visible.push(id);
    spacer.style.height = `${visible.length * ROW}px`;
    while (selected && visible.indexOf(selected) === -1) selected = nodes[selected].parent;
    pick(selected, visible.indexOf(selected));
  }
  function jump(direction: number) {
    if (!matches.length) return;
    matchAt = (matchAt + direction + matches.length) % matches.length;
    selected = matches[matchAt];
    for (let parent = nodes[selected].parent; parent >= 0; parent = nodes[parent].parent) open(parent, true);
    searchCount.textContent = `${matchAt + 1} / ${matches.length.toLocaleString()}`;
    refresh();
  }
  function search() {
    const look = query.value.trim().toLowerCase();
    matches = [];
    if (look) {
      nodes.forEach((node, id) => {
        const keyMatches = String(node.key ?? '').toLowerCase().includes(look);
        const leaf = node.kind !== 'object' && node.kind !== 'array';
        if (keyMatches || (leaf && (node.kind === 'string' ? String(JSON.parse(value(id))) : value(id)).toLowerCase().includes(look))) {
          matches.push(id);
        }
      });
    }
    matchSet = new Set(matches);
    matchAt = -1;
    searchCount.textContent = look ? '0 matches' : '';
    previous.disabled = next.disabled = !matches.length;
    if (matches.length) jump(1);
    else renderRows();
  }
  viewport.addEventListener('scroll', renderRows, { passive: true });
  const resize = new ResizeObserver(renderRows);
  resize.observe(viewport);
  viewport.onclick = (event) => {
    if (!(event.target instanceof HTMLElement)) return;
    const row = event.target.closest<HTMLElement>('[data-node]');
    if (!row) return;
    const id = Number(row.dataset.node);
    viewport.focus({ preventScroll: true });
    if (event.target.classList.contains('fold') && expandable(nodes[id])) {
      selected = id;
      open(id, !isOpen(id));
      refresh();
    } else pick(id, visible.indexOf(id));
  };
  viewport.onkeydown = (event) => {
    const current = nodes[selected];
    switch (event.key) {
      case 'ArrowDown':
        pick(visible[Math.min(selectedRow + 1, visible.length - 1)], Math.min(selectedRow + 1, visible.length - 1));
        break;
      case 'ArrowUp':
        pick(visible[Math.max(0, selectedRow - 1)], Math.max(0, selectedRow - 1));
        break;
      case 'Home': pick(visible[0], 0); break;
      case 'End': pick(visible.at(-1) ?? 0, visible.length - 1); break;
      case 'ArrowRight':
        if (expandable(current)) {
          if (isOpen(selected)) pick(visible[selectedRow + 1], selectedRow + 1);
          else { open(selected, true); refresh(); }
        }
        break;
      case 'ArrowLeft':
        if (expandable(current) && isOpen(selected)) { open(selected, false); refresh(); }
        else if (current.parent >= 0) pick(current.parent, visible.indexOf(current.parent));
        break;
      case 'Enter':
      case ' ':
        if (expandable(current)) { open(selected, !isOpen(selected)); refresh(); }
        break;
      default: return;
    }
    event.preventDefault();
  };
  query.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = undefined; search(); }, 70);
  };
  query.onkeydown = (event) => {
    if (event.key === 'Enter') {
      if (timer !== undefined) { clearTimeout(timer); timer = undefined; search(); }
      else jump(event.shiftKey ? -1 : 1);
    }
    if (event.key === 'Escape') { query.value = ''; clearTimeout(timer); timer = undefined; search(); viewport.focus(); }
  };
  app.onkeydown = (event) => {
    if (!rawMode && event.key === '/' && !event.ctrlKey && !event.metaKey &&
        !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLSelectElement)) {
      event.preventDefault();
      query.focus();
    }
  };
  previous.disabled = next.disabled = true;
  setMode(false);
  return () => { clearTimeout(timer); resize.disconnect(); unbind(); };
}
