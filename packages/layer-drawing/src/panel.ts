// Panel with the colour and width of the pen and the highlighter (RYS-01 K2): a palette, any
// colour (colour picker and hex code), ready widths and a slider 1–50 px.
import type { Translate } from '@tablica/plugin-api';
import {
  ERASER_SIZES,
  type EraserMode,
  FONT_SIZES,
  PALETTE,
  WIDTH_PRESETS,
  type DrawingSettings,
} from './settings';
import { MAX_WIDTH, MIN_WIDTH, parseHexColor, type StrokeTool } from './stroke';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from './text';

const TOOLS: readonly StrokeTool[] = ['pen', 'highlighter'];

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties: Partial<Record<string, string>> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (value !== undefined) node.setAttribute(name, value);
  }
  return node;
}

const BUTTON_STYLE =
  'min-width:24px;height:24px;padding:0 4px;font:inherit;font-size:12px;color:var(--color-text);' +
  'background:none;border:1px solid var(--color-border);border-radius:4px;cursor:pointer;';

/** Look of a text or number field. */
export const FIELD_STYLE =
  'font:inherit;color:var(--color-text);background:var(--color-surface);' +
  'border:1px solid var(--color-border);border-radius:4px;padding:1px 4px;';

function toolSection(tool: StrokeTool, settings: DrawingSettings, t: Translate) {
  const section = element('fieldset', {
    'data-tool': tool,
    'data-testid': `drawing-style-${tool}`,
  });
  section.style.cssText =
    'margin:0 0 8px;padding:4px 8px 8px;border:1px solid var(--color-border);border-radius:4px;';
  const legend = element('legend');
  legend.textContent = t(`tool.${tool}`);

  const swatches = element('div', { role: 'group', 'aria-label': t('panel.color') });
  swatches.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-bottom:6px;';
  const swatchButtons = PALETTE.map((color) => {
    const button = element('button', {
      type: 'button',
      'data-testid': 'drawing-swatch',
      'data-color': color,
      'aria-label': t('panel.swatch', { value: color }),
      title: t('panel.swatch', { value: color }),
    });
    button.style.cssText = `${BUTTON_STYLE}width:22px;min-width:22px;height:22px;background:${color};`;
    button.addEventListener('click', () => settings.update(tool, { color }));
    swatches.append(button);
    return button;
  });

  const custom = element('div');
  custom.style.cssText = 'display:flex;align-items:center;gap:4px;margin-bottom:6px;';
  const picker = element('input', {
    type: 'color',
    'data-testid': 'drawing-color-picker',
    'aria-label': t('panel.customColor'),
    title: t('panel.customColor'),
  });
  picker.style.cssText = 'width:32px;height:24px;padding:0;border:1px solid var(--color-border);';
  picker.addEventListener('input', () => settings.update(tool, { color: picker.value }));
  const hex = element('input', {
    type: 'text',
    'data-testid': 'drawing-color-hex',
    'aria-label': t('panel.hex'),
    title: t('panel.hex'),
    maxlength: '7',
    spellcheck: 'false',
  });
  hex.style.cssText =
    'width:72px;font:inherit;color:var(--color-text);background:var(--color-surface);' +
    'border:1px solid var(--color-border);border-radius:4px;padding:1px 4px;';
  hex.addEventListener('change', () => {
    const color = parseHexColor(hex.value);
    if (color) settings.update(tool, { color });
    else hex.value = settings.style(tool).color;
  });
  custom.append(picker, hex);

  const widths = element('div', { role: 'group', 'aria-label': t('panel.width') });
  widths.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-bottom:6px;';
  const widthButtons = WIDTH_PRESETS[tool].map((width) => {
    const button = element('button', {
      type: 'button',
      'data-testid': 'drawing-width-preset',
      'data-width': String(width),
      'aria-label': t('panel.widthPreset', { value: width }),
    });
    button.style.cssText = BUTTON_STYLE;
    button.textContent = t('panel.widthValue', { value: width });
    button.addEventListener('click', () => settings.update(tool, { width }));
    widths.append(button);
    return button;
  });

  const sliderLine = element('div');
  sliderLine.style.cssText = 'display:flex;align-items:center;gap:6px;';
  const slider = element('input', {
    type: 'range',
    'data-testid': 'drawing-width',
    min: String(MIN_WIDTH),
    max: String(MAX_WIDTH),
    step: '1',
    'aria-label': t('panel.width'),
    title: t('panel.width'),
  });
  slider.style.cssText = 'flex:1;min-width:0;accent-color:var(--color-accent);';
  slider.addEventListener('input', () => settings.update(tool, { width: Number(slider.value) }));
  const output = element('output', { 'data-testid': 'drawing-width-value' });
  output.style.cssText =
    'min-width:40px;font-size:12px;text-align:right;color:var(--color-text-muted);';
  sliderLine.append(slider, output);

  section.append(legend, swatches, custom, widths, sliderLine);

  const update = () => {
    const { color, width } = settings.style(tool);
    for (const button of swatchButtons) {
      const pressed = button.dataset['color'] === color;
      button.setAttribute('aria-pressed', String(pressed));
      button.style.outline = pressed ? '2px solid var(--color-accent)' : '';
      button.style.outlineOffset = pressed ? '1px' : '';
    }
    for (const button of widthButtons) {
      const pressed = Number(button.dataset['width']) === width;
      button.setAttribute('aria-pressed', String(pressed));
      button.style.borderColor = pressed ? 'var(--color-accent)' : 'var(--color-border)';
    }
    picker.value = color;
    if (document.activeElement !== hex) hex.value = color;
    slider.value = String(width);
    output.textContent = t('panel.widthValue', { value: width });
  };
  update();
  return { section, update };
}

/** Builds the panel in `root`; returns a function that removes it. */
export function mountStylePanel(
  root: HTMLElement,
  settings: DrawingSettings,
  t: Translate,
): () => void {
  const sections = TOOLS.map((tool) => toolSection(tool, settings, t));
  root.append(...sections.map(({ section }) => section));
  const unsubscribe = settings.subscribe(() => {
    for (const { update } of sections) update();
  });
  return () => {
    unsubscribe();
    for (const { section } of sections) section.remove();
  };
}

export function pressed(button: HTMLButtonElement, on: boolean): void {
  button.setAttribute('aria-pressed', String(on));
  button.style.borderColor = on ? 'var(--color-accent)' : 'var(--color-border)';
  button.style.boxShadow = on ? 'inset 0 0 0 1px var(--color-accent)' : '';
}

export function textButton(label: string, testId: string): HTMLButtonElement {
  const button = element('button', { type: 'button', 'data-testid': testId });
  button.style.cssText = BUTTON_STYLE;
  button.textContent = label;
  return button;
}

export function row(label?: string): HTMLDivElement {
  const line = element('div', label ? { role: 'group', 'aria-label': label } : {});
  line.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:3px;margin-bottom:6px;';
  return line;
}

/** A row with the palette and a field for any colour; `testId` marks its buttons. */
export function colorRow(
  label: string,
  testId: string,
  t: Translate,
  choose: (color: string) => void,
): { line: HTMLDivElement; update: (color: string | null) => void } {
  const line = row(label);
  const buttons = PALETTE.map((color) => {
    const button = element('button', {
      type: 'button',
      'data-testid': testId,
      'data-color': color,
      'aria-label': t('panel.swatch', { value: color }),
      title: t('panel.swatch', { value: color }),
    });
    button.style.cssText = `${BUTTON_STYLE}width:22px;min-width:22px;height:22px;background:${color};`;
    button.addEventListener('click', () => choose(color));
    line.append(button);
    return button;
  });
  const picker = element('input', {
    type: 'color',
    'data-testid': `${testId}-picker`,
    'aria-label': t('panel.customColor'),
    title: t('panel.customColor'),
  });
  picker.style.cssText = 'width:32px;height:24px;padding:0;border:1px solid var(--color-border);';
  picker.addEventListener('input', () => choose(picker.value));
  line.append(picker);
  const update = (color: string | null) => {
    for (const button of buttons) {
      const on = button.dataset['color'] === color;
      button.setAttribute('aria-pressed', String(on));
      button.style.outline = on ? '2px solid var(--color-accent)' : '';
      button.style.outlineOffset = on ? '1px' : '';
    }
    if (color !== null) picker.value = color;
  };
  return { line, update };
}

/** RYS-03, RYS-04: the eraser mode and the ready sizes of the fragment eraser (K2). */
export function mountEraserPanel(
  root: HTMLElement,
  settings: DrawingSettings,
  t: Translate,
): () => void {
  const modes = row(t('eraser.mode'));
  const modeButtons = (['stroke', 'fragment'] as const satisfies readonly EraserMode[]).map(
    (mode) => {
      const button = textButton(t(`eraser.${mode}`), 'drawing-eraser-mode');
      button.dataset['mode'] = mode;
      button.addEventListener('click', () => settings.updateEraser({ mode }));
      modes.append(button);
      return button;
    },
  );
  const sizes = row(t('eraser.size'));
  const sizeButtons = ERASER_SIZES.map((size) => {
    const button = textButton(t('panel.widthValue', { value: size }), 'drawing-eraser-size');
    button.dataset['size'] = String(size);
    button.setAttribute('aria-label', t('eraser.sizePreset', { value: size }));
    button.addEventListener('click', () => settings.updateEraser({ size, mode: 'fragment' }));
    sizes.append(button);
    return button;
  });
  root.append(modes, sizes);
  const update = () => {
    const { mode, size } = settings.eraser;
    for (const button of modeButtons) pressed(button, button.dataset['mode'] === mode);
    for (const button of sizeButtons) {
      pressed(button, mode === 'fragment' && Number(button.dataset['size']) === size);
    }
  };
  update();
  const unsubscribe = settings.subscribe(update);
  return () => {
    unsubscribe();
    modes.remove();
    sizes.remove();
  };
}

/** RYS-13 K2: font size, colour, bold and italic of the text. */
export function mountTextPanel(
  root: HTMLElement,
  settings: DrawingSettings,
  t: Translate,
): () => void {
  const sizes = row(t('text.size'));
  const sizeButtons = FONT_SIZES.map((size) => {
    const button = textButton(String(size), 'drawing-text-size-preset');
    button.dataset['size'] = String(size);
    button.setAttribute('aria-label', t('text.sizePreset', { value: size }));
    button.addEventListener('click', () => settings.updateText({ size }));
    sizes.append(button);
    return button;
  });
  const sizeField = element('input', {
    type: 'number',
    'data-testid': 'drawing-text-size',
    min: String(MIN_FONT_SIZE),
    max: String(MAX_FONT_SIZE),
    step: '1',
    'aria-label': t('text.size'),
    title: t('text.size'),
  });
  sizeField.style.cssText =
    'width:56px;font:inherit;color:var(--color-text);background:var(--color-surface);' +
    'border:1px solid var(--color-border);border-radius:4px;padding:1px 4px;';
  sizeField.addEventListener('change', () => {
    const value = Number(sizeField.value);
    if (sizeField.value !== '' && Number.isFinite(value)) settings.updateText({ size: value });
    sizeField.value = String(settings.text.size);
  });
  sizes.append(sizeField);

  const colors = colorRow(t('panel.color'), 'drawing-text-swatch', t, (color) =>
    settings.updateText({ color }),
  );

  const styles = row();
  const bold = textButton(t('text.bold'), 'drawing-text-bold');
  bold.style.fontWeight = 'bold';
  bold.addEventListener('click', () => settings.updateText({ bold: !settings.text.bold }));
  const italic = textButton(t('text.italic'), 'drawing-text-italic');
  italic.style.fontStyle = 'italic';
  italic.addEventListener('click', () => settings.updateText({ italic: !settings.text.italic }));
  styles.append(bold, italic);

  root.append(sizes, colors.line, styles);
  const update = () => {
    const style = settings.text;
    for (const button of sizeButtons)
      pressed(button, Number(button.dataset['size']) === style.size);
    if (document.activeElement !== sizeField) sizeField.value = String(style.size);
    colors.update(style.color);
    pressed(bold, style.bold);
    pressed(italic, style.italic);
  };
  update();
  const unsubscribe = settings.subscribe(update);
  return () => {
    unsubscribe();
    sizes.remove();
    colors.line.remove();
    styles.remove();
  };
}

/** RYS-14 K2: deleting the selection with a button (also Delete and Backspace). */
export function mountSelectionPanel(
  root: HTMLElement,
  remove: () => void,
  t: Translate,
): () => void {
  const line = row();
  const button = textButton(t('selection.delete'), 'drawing-delete-selection');
  button.title = t('selection.deleteHint');
  button.addEventListener('click', remove);
  line.append(button);
  root.append(line);
  return () => line.remove();
}
