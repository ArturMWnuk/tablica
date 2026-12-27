// Panel of the background (TLO-01, TLO-04–TLO-08, D16). Closed it takes one line of the side
// column: a button with the name of the current background.
import type { PluginContext, Translate } from '@tablica/plugin-api';
import { IMAGE_TYPES } from './images';
import {
  type Background,
  BACKGROUND_KINDS,
  type BackgroundData,
  backgroundOf,
  changeBackground,
  hasOwnBackground,
  IMAGE_MODES,
  MM_RANGES,
  type MmSetting,
  normalizeMm,
  parseHexColor,
  setOwnBackground,
} from './model';
import { layerPresent } from './presence';

/** Ready colours of the background: paper, pastels and school boards. */
export const BACKGROUND_PALETTE: readonly string[] = [
  '#ffffff',
  '#fffbe6',
  '#f1f3f5',
  '#e3f2fd',
  '#e8f5e9',
  '#1f4d3a',
  '#1a2b45',
  '#212121',
];

/** Ready colours of the lines. */
export const LINE_PALETTE: readonly string[] = [
  '#5b8fc2',
  '#b0bec5',
  '#e0a080',
  '#7cb342',
  '#757575',
  '#ffffff',
];

/**
 * What happened to a chosen file: it is the background now, it is not an image, the layer is locked
 * or hidden, or its place (the page, the layer, the lesson) was gone before it was loaded.
 */
export type ImportResult = 'done' | 'unreadable' | 'blocked' | 'dropped';

/** What the panel needs from the plugin. */
export interface PanelActions {
  /** Changes made when a kind is chosen (e.g. the place of the axes). */
  kindChange(kind: Background['kind']): Partial<Background>;
  /** Embeds a chosen file and sets it as the background. */
  importImage(file: File): Promise<ImportResult>;
}

const CONTROL =
  'font:inherit;font-size:12px;color:var(--color-text);background:var(--color-surface);' +
  'border:1px solid var(--color-border);border-radius:4px;';
const BUTTON = `${CONTROL}min-width:24px;height:24px;padding:0 6px;cursor:pointer;`;
const SWATCH = `${BUTTON}width:22px;min-width:22px;height:22px;padding:0;`;
const ROW = 'display:flex;flex-wrap:wrap;align-items:center;gap:3px;margin-top:6px;';

function create<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  style: string,
  attributes: Readonly<Record<string, string>> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.style.cssText = style;
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function button(label: string, testId: string, press: () => void): HTMLButtonElement {
  const node = create('button', BUTTON, { type: 'button', 'data-testid': testId });
  node.textContent = label;
  node.addEventListener('click', press);
  return node;
}

function mark(node: HTMLButtonElement, on: boolean): void {
  node.setAttribute('aria-pressed', String(on));
  node.style.outline = on ? '2px solid var(--color-accent)' : '';
}

/** A row that shows itself only when it has something to do with the current background. */
interface Section {
  readonly line: HTMLElement;
  update(background: Background, own: boolean): void;
}

function group(label: string, ...children: HTMLElement[]): HTMLDivElement {
  const line = create('div', ROW, { role: 'group', 'aria-label': label });
  line.append(...children);
  return line;
}

function show(line: HTMLElement, visible: boolean): void {
  line.style.display = visible ? 'flex' : 'none';
}

/** TLO-01 K1: palette, colour picker and hex code. */
function colorSection(
  id: string,
  label: string,
  palette: readonly string[],
  t: Translate,
  choose: (color: string) => void,
) {
  const swatches = palette.map((color) => {
    const name = t('swatch', { value: color });
    const node = create('button', `${SWATCH}background:${color};`, {
      type: 'button',
      'data-testid': `background-${id}-swatch`,
      'data-color': color,
      'aria-label': name,
      title: name,
    });
    node.addEventListener('click', () => choose(color));
    return node;
  });
  const picker = create('input', `${CONTROL}width:28px;height:24px;padding:0;`, {
    type: 'color',
    'data-testid': `background-${id}-picker`,
    'aria-label': t('customColor'),
    title: t('customColor'),
  });
  // On `change`, not on `input`: dragging in the picker is one undo step.
  picker.addEventListener('change', () => choose(picker.value));
  const hex = create('input', `${CONTROL}width:64px;padding:1px 4px;`, {
    type: 'text',
    'data-testid': `background-${id}-hex`,
    'aria-label': t('hex'),
    title: t('hex'),
    maxlength: '7',
    spellcheck: 'false',
  });
  let current = '';
  hex.addEventListener('change', () => {
    const color = parseHexColor(hex.value);
    if (color) choose(color);
    else hex.value = current;
  });
  const caption = create('span', 'flex-basis:100%;font-size:12px;');
  caption.textContent = label;
  return {
    line: group(label, caption, ...swatches, picker, hex),
    before: swatches[0],
    update(color: string | null) {
      for (const node of swatches) mark(node, node.dataset['color'] === color);
      current = color ?? '';
      picker.value = color ?? '#ffffff';
      if (document.activeElement !== hex) hex.value = current;
    },
  };
}

/** Builds the panel in `root`; returns a function that removes it. */
export function mountBackgroundPanel(
  root: HTMLElement,
  context: PluginContext,
  actions: PanelActions,
): () => void {
  const { t } = context;
  const layer = () => {
    const id = context.document.activeLayerId();
    const info = context.document.layers().find((item) => item.id === id);
    return id !== undefined && info?.status === 'ready'
      ? context.document.layer<BackgroundData>(id)
      : undefined;
  };
  const pageId = () => context.document.page()?.id;
  const change = (values: Partial<Background>) => {
    const target = layer();
    if (!target) return;
    const current = backgroundOf(target.data, pageId());
    const same = Object.entries(values).every(
      ([name, value]) => current[name as keyof Background] === value,
    );
    if (!same) target.execute(changeBackground(target.data, pageId(), values));
  };

  // D16: one background for the lesson, with a possible exception for a single page.
  const setOwn = (own: boolean) => {
    const [target, page] = [layer(), pageId()];
    const command = target && page && setOwnBackground(target.data, page, own);
    if (command) target.execute(command);
  };
  const forLesson = button(t('scope.lesson'), 'background-scope-lesson', () => setOwn(false));
  const forPage = button(t('scope.page'), 'background-scope-page', () => setOwn(true));
  const scope: Section = {
    line: group(t('scope.label'), forLesson, forPage),
    update(_, own) {
      show(scope.line, pageId() !== undefined);
      mark(forLesson, !own);
      mark(forPage, own);
    },
  };

  const kindButtons = BACKGROUND_KINDS.map((kind) => {
    const node = button(t(`kind.${kind}`), 'background-kind', () => {
      const target = layer();
      // The kind already chosen: nothing changes, also not the place of the axes.
      if (!target || backgroundOf(target.data, pageId()).kind === kind) return;
      change({ kind, ...actions.kindChange(kind) });
    });
    node.dataset['kind'] = kind;
    return node;
  });
  const kinds: Section = {
    line: group(t('kind.label'), ...kindButtons),
    update({ kind }) {
      for (const node of kindButtons) mark(node, node.dataset['kind'] === kind);
    },
  };

  const colors = colorSection('color', t('color'), BACKGROUND_PALETTE, t, (color) =>
    change({ color }),
  );
  const themeColor = button(t('themeColor'), 'background-color-theme', () =>
    change({ color: null }),
  );
  themeColor.title = t('themeColorHint');
  colors.line.insertBefore(themeColor, colors.before ?? null);
  const color: Section = {
    line: colors.line,
    update(background) {
      colors.update(background.color);
      mark(themeColor, background.color === null);
    },
  };

  const lineColors = colorSection('line', t('lineColor'), LINE_PALETTE, t, (lineColor) =>
    change({ lineColor }),
  );
  const lineColor: Section = {
    line: lineColors.line,
    update(background) {
      show(lineColors.line, background.kind !== 'color' && background.kind !== 'image');
      lineColors.update(background.lineColor);
    },
  };

  const lengthSection = (setting: MmSetting, kind: Background['kind']): Section => {
    const label = t(`length.${setting}`);
    const field = create('input', `${CONTROL}width:56px;padding:1px 4px;`, {
      type: 'number',
      'data-testid': `background-${setting}`,
      min: String(MM_RANGES[setting].min),
      max: String(MM_RANGES[setting].max),
      step: '0.5',
      'aria-label': label,
    });
    let current = '';
    field.addEventListener('change', () => {
      const value = Number(field.value);
      if (field.value !== '' && Number.isFinite(value)) {
        change({ [setting]: normalizeMm(setting, value) });
      }
      field.value = current;
    });
    const caption = create('span', 'font-size:12px;');
    caption.textContent = label;
    const unit = create('span', 'font-size:12px;');
    unit.textContent = t('mm');
    const section: Section = {
      line: group(label, caption, field, unit),
      update(background) {
        show(section.line, background.kind === kind);
        current = String(background[setting]);
        if (document.activeElement !== field) field.value = current;
      },
    };
    return section;
  };

  const marginButton = button(t('margin'), 'background-margin', () => {
    const target = layer();
    if (target) change({ margin: !backgroundOf(target.data, pageId()).margin });
  });
  const margin: Section = {
    line: group(t('margin'), marginButton),
    update(background) {
      show(margin.line, background.kind === 'lines');
      mark(marginButton, background.margin);
    },
  };

  const message = create('p', 'flex-basis:100%;margin:0;font-size:12px;', {
    role: 'alert',
    'data-testid': 'background-image-error',
  });
  const file = create('input', 'display:none;', {
    type: 'file',
    accept: IMAGE_TYPES.join(','),
    'data-testid': 'background-image-file',
  });
  /** The message is about the lock; it goes away with the next change, e.g. unlocking. */
  let blocked = false;
  /** The layer for which a file was chosen last; the message is about this file. */
  let asked: { readonly id: string; readonly data: Readonly<BackgroundData> } | undefined;
  file.addEventListener('change', () => {
    const chosen = file.files?.[0];
    // The same file can be chosen again.
    const forget = () => {
      file.value = '';
    };
    if (!chosen) return;
    message.textContent = '';
    blocked = false;
    const target = layer();
    asked = target && { id: target.id, data: target.data };
    void actions
      .importImage(chosen)
      .catch((): ImportResult => 'unreadable')
      .then((result) => {
        blocked = result === 'blocked';
        if (blocked) message.textContent = t('image.blocked');
        else if (result === 'unreadable') message.textContent = t('image.error');
      })
      .finally(forget);
  });
  const chooseFile = button(t('image.choose'), 'background-image-choose', () => file.click());
  const modeButtons = IMAGE_MODES.map((imageMode) => {
    const node = button(t(`image.${imageMode}`), 'background-image-mode', () =>
      change({ imageMode }),
    );
    node.dataset['mode'] = imageMode;
    return node;
  });
  const image: Section = {
    line: group(t('kind.image'), chooseFile, file, message, ...modeButtons),
    update(background) {
      if (blocked) message.textContent = '';
      blocked = false;
      show(image.line, background.kind === 'image');
      for (const node of modeButtons) {
        node.style.display = background.image ? '' : 'none';
        mark(node, node.dataset['mode'] === background.imageMode);
      }
    },
  };

  const sections = [
    scope,
    kinds,
    lengthSection('gridMm', 'grid'),
    lengthSection('linesMm', 'lines'),
    margin,
    lengthSection('unitMm', 'axes'),
    image,
    color,
    lineColor,
  ];
  const body = create('div', '', {
    id: 'background-settings',
    'data-testid': 'background-settings',
  });
  body.append(...sections.map(({ line }) => line));
  const toggle = button('', 'background-toggle', () => {
    body.hidden = !body.hidden;
    toggle.setAttribute('aria-expanded', String(!body.hidden));
  });
  toggle.style.width = '100%';
  toggle.style.textAlign = 'left';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', body.id);
  toggle.title = t('toggleHint');
  body.hidden = true;
  root.append(toggle, body);

  const update = () => {
    // Another lesson was opened: the message about a file chosen before does not concern it.
    if (asked && !layerPresent(context, asked.id, asked.data)) {
      message.textContent = '';
      asked = undefined;
    }
    const target = layer();
    toggle.disabled = !target;
    body.style.display = target ? '' : 'none';
    if (!target) return;
    const background = backgroundOf(target.data, pageId());
    toggle.textContent = `${t(`kind.${background.kind}`)}…`;
    const own = hasOwnBackground(target.data, pageId());
    for (const section of sections) section.update(background, own);
  };
  update();
  const unsubscribe = context.document.subscribe(update);
  return () => {
    unsubscribe();
    toggle.remove();
    body.remove();
  };
}
