// Panels of the shape tool (RYS-05 K1, K3) and of the drawing instruments (RYS-06–RYS-09).
import type { Translate } from '@tablica/plugin-api';
import type { InstrumentTool } from './instrument-tool';
import { INSTRUMENT_KINDS } from './instruments';
import { colorRow, element, pressed, row, textButton } from './panel';
import { type DrawingSettings, WIDTH_PRESETS } from './settings';
import { type ArrowHeads, isClosed, SHAPE_KINDS } from './shapes';
import { MAX_WIDTH, MIN_WIDTH } from './stroke';

function caption(text: string): HTMLSpanElement {
  const span = element('span');
  span.style.cssText = 'flex-basis:100%;font-size:12px;color:var(--color-text-muted);';
  span.textContent = text;
  return span;
}

/** RYS-05: the kind of the shape, heads of an arrow, outline and fill. */
export function mountShapePanel(
  root: HTMLElement,
  settings: DrawingSettings,
  t: Translate,
): () => void {
  const kinds = row(t('shape.kind'));
  const kindButtons = SHAPE_KINDS.map((kind) => {
    const button = textButton(t(`shape.${kind}`), 'drawing-shape-kind');
    button.dataset['kind'] = kind;
    button.addEventListener('click', () => settings.updateShape({ kind }));
    kinds.append(button);
    return button;
  });

  const heads = row(t('shape.heads'));
  const headButtons = (['end', 'both'] as const satisfies readonly ArrowHeads[]).map((value) => {
    const button = textButton(t(`shape.heads-${value}`), 'drawing-shape-heads');
    button.dataset['heads'] = value;
    button.addEventListener('click', () => settings.updateShape({ heads: value }));
    heads.append(button);
    return button;
  });

  const outline = colorRow(t('shape.outline'), 'drawing-shape-color', t, (color) =>
    settings.updateShape({ color }),
  );
  outline.line.prepend(caption(t('shape.outline')));

  const widths = row(t('panel.width'));
  const widthButtons = WIDTH_PRESETS.pen.map((width) => {
    const button = textButton(
      t('panel.widthValue', { value: width }),
      'drawing-shape-width-preset',
    );
    button.dataset['width'] = String(width);
    button.setAttribute('aria-label', t('panel.widthPreset', { value: width }));
    button.addEventListener('click', () => settings.updateShape({ width }));
    widths.append(button);
    return button;
  });
  const slider = element('input', {
    type: 'range',
    'data-testid': 'drawing-shape-width',
    min: String(MIN_WIDTH),
    max: String(MAX_WIDTH),
    step: '1',
    'aria-label': t('panel.width'),
    title: t('panel.width'),
  });
  slider.style.cssText = 'flex:1;min-width:80px;accent-color:var(--color-accent);';
  slider.addEventListener('input', () => settings.updateShape({ width: Number(slider.value) }));
  widths.append(slider);

  const fill = colorRow(t('shape.fill'), 'drawing-shape-fill', t, (color) =>
    settings.updateShape({ fill: color }),
  );
  const none = textButton(t('shape.fillNone'), 'drawing-shape-fill-none');
  none.addEventListener('click', () => settings.updateShape({ fill: null }));
  fill.line.prepend(caption(t('shape.fill')), none);

  const lines = [kinds, heads, outline.line, widths, fill.line];
  root.append(...lines);
  const update = () => {
    const style = settings.shape;
    for (const button of kindButtons) pressed(button, button.dataset['kind'] === style.kind);
    for (const button of headButtons) pressed(button, button.dataset['heads'] === style.heads);
    for (const button of widthButtons) {
      pressed(button, Number(button.dataset['width']) === style.width);
    }
    slider.value = String(style.width);
    outline.update(style.color);
    fill.update(style.fill);
    pressed(none, style.fill === null);
    heads.style.display = style.kind === 'arrow' ? 'flex' : 'none';
    fill.line.style.display = isClosed(style.kind) ? 'flex' : 'none';
  };
  update();
  const unsubscribe = settings.subscribe(update);
  return () => {
    unsubscribe();
    for (const line of lines) line.remove();
  };
}

/** RYS-06–RYS-09: a button for every instrument inserts or hides it. */
export function mountInstrumentPanel(
  root: HTMLElement,
  tool: InstrumentTool,
  t: Translate,
): () => void {
  const line = row(t('instrument.title'));
  const buttons = INSTRUMENT_KINDS.map((kind) => {
    const button = textButton(t(`instrument.${kind}`), 'drawing-instrument-toggle');
    button.dataset['instrument'] = kind;
    button.addEventListener('click', () => tool.toggle(kind));
    line.append(button);
    return { kind, button };
  });
  root.append(line);
  const update = () => {
    for (const { kind, button } of buttons) {
      pressed(
        button,
        tool.instruments.some((item) => item.kind === kind),
      );
    }
  };
  update();
  const unsubscribe = tool.subscribe(update);
  return () => {
    unsubscribe();
    line.remove();
  };
}
