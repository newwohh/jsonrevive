export type Theme = 'system' | 'light' | 'dark';
const key = 'theme';
export function bindTheme(root: HTMLElement, picker: HTMLSelectElement) {
  const storage = globalThis.chrome?.storage;
  const apply = (value: unknown) => {
    const theme = value === 'light' || value === 'dark' ? value : 'system';
    root.dataset.theme = theme;
    picker.value = theme;
  };
  const changed: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (changes, area) => {
    if (area === 'local' && changes[key]) apply(changes[key].newValue);
  };
  storage?.onChanged.addListener(changed);
  let edited = false;
  void storage?.local.get(key).then((values) => { if (!edited) apply(values[key]); }).catch(() => {});
  picker.onchange = () => {
    edited = true;
    apply(picker.value);
    void storage?.local.set({ [key]: picker.value }).catch(() => {});
  };
  return () => storage?.onChanged.removeListener(changed);
}
