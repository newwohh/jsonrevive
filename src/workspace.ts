import style from './viewer.css';
import { button, element } from './dom';
import { MAX_INPUT, parse } from './json';
import { mountViewer } from './viewer';
import { bindTheme } from './prefs';

const sheet = new CSSStyleSheet();
sheet.replaceSync(style);
document.adoptedStyleSheets = [sheet];
document.body.style.margin = '0';
const root = element('main', 'workspace app');
const heading = element('div', 'workspace-head');
heading.append(element('span', 'mark', '{ }'), element('h1', '', 'JSONRevive workspace'));
const theme = element('select');
theme.setAttribute('aria-label', 'Color theme');
for (const name of ['system', 'light', 'dark']) {
  const option = element('option', '', `${name[0].toUpperCase()}${name.slice(1)} theme`);
  option.value = name;
  theme.append(option);
}
heading.append(theme);
const label = element('label', '', 'JSON input');
const input = element('textarea', 'input-json');
input.id = 'json-input';
input.spellcheck = false;
input.placeholder = '{"status": "ready"}';
label.htmlFor = input.id;
const error = element('p', 'error');
error.setAttribute('role', 'alert');
const controls = element('div', 'controls');
const file = element('input');
file.type = 'file';
file.accept = '.json,application/json,text/json';
file.setAttribute('aria-label', 'Choose a JSON file');
let cleanUp: (() => void) | undefined;
const output = element('div', 'workspace-output');
function inspect(name: string, source = input.value) {
  cleanUp?.();
  output.replaceChildren();
  error.textContent = '';
  try {
    const nodes = parse(source);
    const host = element('div');
    output.append(host);
    cleanUp = mountViewer(host, source, nodes, name);
  } catch (issue) {
    error.textContent = issue instanceof Error ? issue.message : 'Unable to read this document.';
  }
}
const format = button('Inspect JSON', () => inspect('Workspace document'), 'primary');
const clear = button('Clear', () => {
  cleanUp?.();
  cleanUp = undefined;
  output.replaceChildren();
  input.value = '';
  file.value = '';
  error.textContent = '';
  input.focus();
});
file.onchange = async () => {
  const chosen = file.files?.[0];
  if (!chosen) return;
  try {
    if (chosen.size > MAX_INPUT) throw new Error('Choose a file no larger than 10 MiB.');
    const source = await chosen.text();
    if (file.files?.[0] !== chosen) return;
    input.value = source;
    inspect(chosen.name, source);
  } catch (issue) {
    if (file.files?.[0] === chosen) error.textContent = issue instanceof Error ? issue.message : 'Unable to open file.';
  }
};
input.onkeydown = (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') inspect('Workspace document');
};
controls.append(format, clear, file);
root.append(heading, element('p', '', 'Paste JSON or choose a local file to inspect it in this tab.'), label, input, controls, error, output);
document.body.append(root);
bindTheme(root, theme);
