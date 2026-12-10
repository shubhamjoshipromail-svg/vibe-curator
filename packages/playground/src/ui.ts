/** Tiny DOM builders for the control panel. No framework: the page is one panel and one canvas. */

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {},
  children: Array<Node | string> = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  const { class: className, ...rest } = props;
  if (className) node.className = className;
  Object.assign(node, rest);
  node.append(...children);
  return node;
}

export function section(title: string, children: Node[]): HTMLElement {
  return el('section', {}, [el('h2', { textContent: title }), ...children]);
}

export function slider(
  label: string,
  opts: { min: number; max: number; step: number; value: number; format?: (v: number) => string },
  onInput: (value: number) => void,
): HTMLElement {
  const format = opts.format ?? ((v: number) => String(v));
  const readout = el('span', { class: 'readout', textContent: format(opts.value) });
  const input = el('input', { type: 'range', min: String(opts.min), max: String(opts.max), step: String(opts.step), value: String(opts.value) });
  input.addEventListener('input', () => {
    const v = Number(input.value);
    readout.textContent = format(v);
    onInput(v);
  });
  return el('label', { class: 'field' }, [el('span', { class: 'field-head' }, [label, readout]), input]);
}

export function select(
  label: string,
  options: Array<{ value: string; label: string }>,
  value: string,
  onChange: (value: string) => void,
): HTMLElement {
  const input = el('select', {}, options.map((o) => el('option', { value: o.value, textContent: o.label, selected: o.value === value })));
  input.addEventListener('change', () => onChange(input.value));
  return el('label', { class: 'field' }, [el('span', { class: 'field-head' }, [label]), input]);
}

export function button(label: string, onClick: () => void, className = ''): HTMLButtonElement {
  const b = el('button', { type: 'button', textContent: label, class: className });
  b.addEventListener('click', onClick);
  return b;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
