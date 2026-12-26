// Panels of the coordinate system (RYS-10 K1) and the number line (RYS-11). They show the options
// of the selected object, or those of the next one when none is selected.
import type { Translate } from '@tablica/plugin-api';
import {
  type AxesOptions,
  formatNumber,
  MAX_LABEL_LENGTH,
  type NumberLineElement,
  type NumberLineOptions,
} from './math';
import type { MathTool } from './math-tool';
import { element, FIELD_STYLE, pressed, row, textButton } from './panel';
import type { SelectionTool } from './selection';
import type { DrawingSettings } from './settings';

/** Reads a number typed with a decimal comma or point; undefined when it is not a number. */
export function parseNumber(text: string): number | undefined {
  const value = text.trim().replace('−', '-').replace(',', '.');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(value) ? Number(value) : undefined;
}

interface NumberField {
  readonly label: HTMLLabelElement;
  readonly input: HTMLInputElement;
}

function field(labelText: string, testId: string, width: number): NumberField {
  const label = element('label');
  label.style.cssText = 'display:inline-flex;align-items:center;gap:4px;font-size:12px;';
  const input = element('input', { type: 'text', 'data-testid': testId, autocomplete: 'off' });
  input.style.cssText = `width:${width}px;${FIELD_STYLE}`;
  label.append(labelText, input);
  return { label, input };
}

/** Marks fields whose values cannot be used together (e.g. the end before the beginning). */
function setInvalid(inputs: readonly HTMLInputElement[], invalid: boolean): void {
  for (const input of inputs) {
    if (invalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    input.style.outline = invalid ? '1px solid var(--color-danger, #c62828)' : '';
  }
}

/** Number fields that are applied together: only a valid whole set changes anything. */
function numberFields<K extends string>(
  names: Readonly<Record<K, string>>,
  prefix: string,
  t: Translate,
  apply: (values: Record<K, number>) => boolean,
) {
  const keys = Object.keys(names) as K[];
  const fields = keys.map((key) => {
    const item = field(names[key], `${prefix}-${key.toLowerCase()}`, 48);
    item.input.inputMode = 'decimal';
    return { key, ...item };
  });
  const inputs = fields.map(({ input }) => input);
  const submit = () => {
    const values = fields.map(({ key, input }) => [key, parseNumber(input.value)] as const);
    const complete = values.every(([, value]) => value !== undefined);
    const ok = complete && apply(Object.fromEntries(values) as Record<K, number>);
    setInvalid(inputs, !ok);
    return ok;
  };
  const show = (values: Readonly<Record<K, number>>) => {
    for (const { key, input } of fields) {
      input.value = formatNumber(values[key], t('math.decimal'));
    }
    setInvalid(inputs, false);
  };
  return { labels: fields.map(({ label }) => label), inputs, submit, show };
}

/** Keeps a panel in step with the settings and the selection. */
function follow(settings: DrawingSettings, selection: SelectionTool, update: () => void) {
  update();
  const unsubscribe = settings.subscribe(update);
  selection.changed.add(update);
  return () => {
    unsubscribe();
    selection.changed.delete(update);
  };
}

/** RYS-10 K1: ranges, grid and axis labels. */
export function mountAxesPanel(
  root: HTMLElement,
  tool: MathTool,
  settings: DrawingSettings,
  selection: SelectionTool,
  t: Translate,
): () => void {
  const current = (): AxesOptions => tool.selected('axes') ?? settings.axes;
  const options = (): AxesOptions => {
    const { xMin, xMax, yMin, yMax, grid, labelX, labelY } = current();
    return { xMin, xMax, yMin, yMax, grid, labelX, labelY };
  };
  const ranges = numberFields(
    {
      xMin: t('axes.xMin'),
      xMax: t('axes.xMax'),
      yMin: t('axes.yMin'),
      yMax: t('axes.yMax'),
    },
    'drawing-axes',
    t,
    (values) => tool.updateAxes({ ...options(), ...values }),
  );
  for (const input of ranges.inputs) input.addEventListener('change', ranges.submit);
  const rangeRow = row(t('axes.range'));
  rangeRow.append(...ranges.labels);

  const labelX = field(t('axes.labelX'), 'drawing-axes-label-x', 90);
  const labelY = field(t('axes.labelY'), 'drawing-axes-label-y', 90);
  for (const [name, { input }] of [
    ['labelX', labelX],
    ['labelY', labelY],
  ] as const) {
    input.maxLength = MAX_LABEL_LENGTH;
    input.addEventListener('change', () => tool.updateAxes({ ...options(), [name]: input.value }));
  }
  const labelRow = row(t('axes.labels'));
  labelRow.append(labelX.label, labelY.label);

  const gridRow = row();
  const gridLabel = element('label');
  gridLabel.style.cssText = 'display:inline-flex;align-items:center;gap:4px;font-size:12px;';
  const grid = element('input', { type: 'checkbox', 'data-testid': 'drawing-axes-grid' });
  grid.addEventListener('change', () => tool.updateAxes({ ...options(), grid: grid.checked }));
  gridLabel.append(grid, t('axes.grid'));
  gridRow.append(gridLabel);

  root.append(rangeRow, labelRow, gridRow);
  let shown: AxesOptions | undefined;
  const stop = follow(settings, selection, () => {
    const next = current();
    if (next === shown) return;
    shown = next;
    ranges.show(next);
    labelX.input.value = next.labelX;
    labelY.input.value = next.labelY;
    grid.checked = next.grid;
  });
  return () => {
    stop();
    for (const line of [rangeRow, labelRow, gridRow]) line.remove();
  };
}

/** RYS-11: range and step (K1), points and intervals with open and closed ends (K2, D15). */
export function mountNumberLinePanel(
  root: HTMLElement,
  tool: MathTool,
  settings: DrawingSettings,
  selection: SelectionTool,
  t: Translate,
): () => void {
  const current = (): NumberLineOptions => tool.selected('number-line') ?? settings.numberLine;
  const scale = numberFields(
    { min: t('line.min'), max: t('line.max'), step: t('line.step') },
    'drawing-line',
    t,
    (values) => tool.updateNumberLine(values),
  );
  for (const input of scale.inputs) input.addEventListener('change', scale.submit);
  const scaleRow = row(t('line.range'));
  scaleRow.append(...scale.labels);

  const ends = row(t('line.ends'));
  const endButtons = (['left', 'right'] as const).map((side) => {
    const button = textButton('', `drawing-line-${side}`);
    button.addEventListener('click', () => settings.updateMark({ [side]: !settings.mark[side] }));
    ends.append(button);
    return { side, button };
  });

  const marks = numberFields(
    { from: t('line.from'), to: t('line.to') },
    'drawing-line',
    t,
    ({ from, to }) => tool.addMark(from, to),
  );
  const markRow = row(t('line.mark'));
  const add = textButton(t('line.add'), 'drawing-line-add');
  const [from, to] = marks.inputs;
  add.addEventListener('click', () => {
    // One value marks a point.
    if (from && to && to.value.trim() === '') to.value = from.value;
    if (!marks.submit()) return;
    for (const input of marks.inputs) input.value = '';
  });
  markRow.append(...marks.labels, add);

  const list = element('ul', {
    'data-testid': 'drawing-line-marks',
    'aria-label': t('line.marks'),
  });
  list.style.cssText = 'margin:0 0 6px;padding:0;list-style:none;font-size:12px;';
  const showMarks = (line: NumberLineElement | undefined) => {
    const decimal = t('math.decimal');
    list.replaceChildren(
      ...(line?.marks ?? []).map((mark, index) => {
        const item = element('li');
        item.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:2px;';
        const a = formatNumber(mark.from, decimal);
        const b = formatNumber(mark.to, decimal);
        const text =
          mark.from === mark.to
            ? `${mark.fromClosed ? '●' : '○'} ${a}`
            : `${mark.fromClosed ? '⟨' : '('}${a}; ${b}${mark.toClosed ? '⟩' : ')'}`;
        const remove = textButton('×', 'drawing-line-remove');
        remove.setAttribute('aria-label', t('line.remove', { value: text }));
        remove.title = t('line.remove', { value: text });
        remove.addEventListener('click', () => tool.removeMark(index));
        item.append(text, remove);
        return item;
      }),
    );
  };

  root.append(scaleRow, ends, markRow, list);
  let shown: NumberLineOptions | undefined;
  const stop = follow(settings, selection, () => {
    for (const { side, button } of endButtons) {
      const closed = settings.mark[side];
      button.textContent = `${closed ? '●' : '○'} ${t(`line.${side}`)}`;
      button.title = t(closed ? 'line.closed' : 'line.open');
      button.setAttribute('aria-label', `${t(`line.${side}`)}: ${button.title}`);
      pressed(button, closed);
    }
    const line = tool.selected('number-line');
    add.disabled = line === undefined;
    add.title = line ? '' : t('line.selectFirst');
    const next = current();
    if (next === shown) return;
    shown = next;
    scale.show(next);
    showMarks(line);
  });
  return () => {
    stop();
    for (const line of [scaleRow, ends, markRow, list]) line.remove();
  };
}
