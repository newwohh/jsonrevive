import { parse, pretty } from './json';

const form = document.querySelector<HTMLFormElement>('#formatter');
const input = document.querySelector<HTMLTextAreaElement>('#input');
const output = document.querySelector<HTMLTextAreaElement>('#result');
const status = document.querySelector<HTMLElement>('#tool-status');
const copy = document.querySelector<HTMLButtonElement>('#copy');
if (form && input && output && status && copy) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      output.value = pretty(input.value, parse(input.value));
      status.textContent = 'Valid JSON. Formatted locally.';
      copy.disabled = false;
    } catch (issue) {
      output.value = '';
      copy.disabled = true;
      status.textContent = issue instanceof Error ? issue.message : 'Unable to format JSON.';
    }
  });
  form.addEventListener('reset', () => {
    status.textContent = '';
    copy.disabled = true;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'Copied formatted JSON.';
    } catch {
      output.select();
      output.focus();
      status.textContent = 'Press Ctrl+C or Command+C to copy the selected JSON.';
    }
  });
}
