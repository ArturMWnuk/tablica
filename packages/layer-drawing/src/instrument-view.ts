// Drawing of the instruments (RYS-06–RYS-09) as SVG above the content of the active drawing layer.
// The bodies with their scales are built once and only moved by the camera, so the scales stay true
// at every zoom (D14); the grips keep their size on the screen.
import type { LayerContext, Point, Translate } from '@tablica/plugin-api';
import {
  armEnd,
  bodyOutline,
  displayAngle,
  GRIP_PX,
  gripsOf,
  hinge,
  type Instrument,
  type InstrumentKind,
  measuredAngle,
  PROTRACTOR_RADIUS,
  RULER_CM,
  RULER_HEIGHT,
  SQUARE_LEGS,
} from './instruments';
import { CM, formatNumber } from './math';

const SVG = 'http://www.w3.org/2000/svg';
const INK = '#263238';
const BODY = 'rgba(255, 246, 196, 0.5)';
const ACCENT = '#1e88e5';
/** Below this zoom the millimetre lines would merge. */
const FINE_ZOOM = 0.4;

function node(
  name: string,
  attributes: Readonly<Record<string, string | number>> = {},
  ...children: SVGElement[]
): SVGElement {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  element.append(...children);
  return element;
}

const line = (a: Point, b: Point) => `M${a.x} ${a.y}L${b.x} ${b.y}`;

const thin = {
  fill: 'none',
  stroke: INK,
  'stroke-width': 1,
  'vector-effect': 'non-scaling-stroke',
};

function label(text: string, at: Point, size = 12): SVGElement {
  const element = node('text', {
    x: at.x,
    y: at.y,
    'font-size': size,
    fill: INK,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
  });
  element.textContent = text;
  return element;
}

/**
 * A scale in centimetres and millimetres (RYS-06 K1, RYS-07 K1): `at` gives the point `cm` along
 * the edge and `depth` centimetres inside the body.
 */
function scale(
  length: number,
  at: (cm: number, depth: number) => Point,
  firstLabel = 0,
): SVGElement[] {
  let fine = '';
  let main = '';
  const labels: SVGElement[] = [];
  for (let mm = 0; mm <= Math.floor(length * 10 + 1e-6); mm += 1) {
    const cm = mm / 10;
    if (mm % 10 === 0) {
      main += line(at(cm, 0), at(cm, 0.6));
      if (cm >= firstLabel) labels.push(label(String(cm), at(cm, 0.88)));
    } else {
      fine += line(at(cm, 0), at(cm, mm % 5 === 0 ? 0.45 : 0.3));
    }
  }
  return [
    node('path', { ...thin, d: fine, 'data-scale': 'mm' }),
    node('path', { ...thin, d: main, 'data-scale': 'cm' }),
    ...labels,
  ];
}

function outline(kind: InstrumentKind): SVGElement {
  const d = bodyOutline(kind).map(({ x, y }) => `${x} ${y}`);
  return node('path', { ...thin, fill: BODY, d: `M${d.join('L')}Z` });
}

function ruler(): SVGElement[] {
  const left = (-RULER_CM * CM) / 2;
  const top = -RULER_HEIGHT / 2;
  return scale(RULER_CM, (cm, depth) => ({ x: left + cm * CM, y: top + depth * CM }));
}

function square(kind: 'square45' | 'square30'): SVGElement[] {
  const [a, b] = SQUARE_LEGS[kind];
  // Lines and labels near the sharp corners would stick out of the body, so the scales end earlier.
  const fits = (leg: number, other: number) => Math.floor((leg / CM) * (1 - (1.1 * CM) / other));
  return [
    // In the right angle the labels of both scales would lie on each other.
    ...scale(fits(a, b), (cm, depth) => ({ x: cm * CM, y: -depth * CM }), 1),
    ...scale(fits(b, a), (cm, depth) => ({ x: depth * CM, y: -cm * CM }), 2),
  ];
}

/** RYS-08 K1: a scale of 180° with a line for every degree. */
function protractor(): SVGElement[] {
  let fine = '';
  let main = '';
  const labels: SVGElement[] = [];
  for (let degree = 0; degree <= 180; degree += 1) {
    const angle = (degree * Math.PI) / 180;
    const at = (radius: number): Point => ({
      x: Math.cos(angle) * radius,
      y: -Math.sin(angle) * radius,
    });
    const depth = degree % 10 === 0 ? 0.6 : degree % 5 === 0 ? 0.45 : 0.3;
    const mark = line(at(PROTRACTOR_RADIUS), at(PROTRACTOR_RADIUS - depth * CM));
    if (degree % 10 === 0) {
      main += mark;
      const { x, y } = at(PROTRACTOR_RADIUS - 0.95 * CM);
      // 0 and 180 stand on the base line instead of being crossed by it.
      labels.push(label(String(degree), { x, y: degree % 180 === 0 ? y - 8 : y }, 11));
    } else {
      fine += mark;
    }
  }
  const base = line({ x: -PROTRACTOR_RADIUS, y: 0 }, { x: PROTRACTOR_RADIUS, y: 0 });
  const centre = line({ x: 0, y: -0.3 * CM }, { x: 0, y: 0.15 * CM });
  return [
    node('path', { ...thin, d: fine, 'data-scale': '1-degree' }),
    node('path', { ...thin, d: main + base + centre, 'data-scale': '10-degrees' }),
    ...labels,
  ];
}

function body(kind: InstrumentKind): SVGElement[] {
  switch (kind) {
    case 'ruler':
      return [outline(kind), ...ruler()];
    case 'square45':
    case 'square30':
      return [outline(kind), ...square(kind)];
    case 'protractor':
      return [outline(kind), ...protractor()];
    case 'compass':
      return [];
  }
}

/** Where the readout is shown (own coordinates). */
function readoutPlace(instrument: Instrument): Point {
  const { kind } = instrument;
  if (kind === 'ruler') return { x: -8 * CM, y: 0.6 * CM };
  if (kind === 'compass') return { x: instrument.radius / 2, y: 0.5 * CM };
  if (kind === 'protractor') return { x: -4 * CM, y: 0.5 * CM };
  const [a, b] = SQUARE_LEGS[kind];
  return { x: a / 3, y: -b / 3 + CM };
}

interface Shown {
  readonly group: SVGElement;
  /** Parts that depend on the state of the instrument. */
  readonly parts: SVGElement;
  readonly body: SVGElement;
}

export class InstrumentView {
  private readonly svg = node('svg', {
    'data-testid': 'drawing-instruments',
    'aria-hidden': 'true',
  });
  private readonly shown = new Map<InstrumentKind, Shown>();

  constructor() {
    this.svg.setAttribute(
      'style',
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;' +
        'font-family:system-ui,"Segoe UI",Roboto,"Noto Sans",sans-serif;',
    );
  }

  /** Shows the instruments in the container of a layer (none removes them). */
  show(layer: LayerContext<unknown> | undefined, instruments: readonly Instrument[]): void {
    for (const [kind, { group }] of this.shown) {
      if (instruments.some((item) => item.kind === kind)) continue;
      group.remove();
      this.shown.delete(kind);
    }
    if (!layer || instruments.length === 0) {
      this.svg.remove();
      return;
    }
    if (this.svg.parentNode !== layer.container) layer.container.append(this.svg);
    instruments.forEach((instrument, index) => {
      const shown = this.shown.get(instrument.kind) ?? this.build(instrument.kind);
      if (this.svg.children[index] !== shown.group) {
        this.svg.insertBefore(shown.group, this.svg.children[index] ?? null);
      }
      this.update(shown, instrument, layer);
    });
  }

  private build(kind: InstrumentKind): Shown {
    const scaled = node('g', {}, ...body(kind));
    const parts = node('g');
    const shown = {
      group: node(
        'g',
        { 'data-testid': 'drawing-instrument', 'data-instrument': kind },
        scaled,
        parts,
      ),
      parts,
      body: scaled,
    };
    this.shown.set(kind, shown);
    return shown;
  }

  private update(
    { group, parts, body: scaled }: Shown,
    instrument: Instrument,
    layer: LayerContext<unknown>,
  ): void {
    const { zoom } = layer.camera.state;
    const { x, y } = layer.camera.worldToScreen(instrument);
    const degrees = (instrument.angle * 180) / Math.PI;
    group.setAttribute('transform', `translate(${x} ${y}) rotate(${degrees}) scale(${zoom})`);
    group.setAttribute('data-angle', String(displayAngle(instrument.angle)));
    scaled
      .querySelector('[data-scale="mm"], [data-scale="1-degree"]')
      ?.setAttribute('visibility', zoom < FINE_ZOOM ? 'hidden' : 'inherit');
    parts.replaceChildren(
      ...lines(instrument),
      readout(instrument, layer.t, zoom, degrees),
      ...gripsOf(instrument).map(({ grip, at }) =>
        node(
          'g',
          {
            transform: `translate(${at.x} ${at.y}) scale(${1 / zoom}) rotate(${-degrees})`,
            'data-grip': grip,
          },
          node('circle', {
            r: GRIP_PX - 1,
            fill: '#ffffff',
            'fill-opacity': 0.85,
            stroke: ACCENT,
            'stroke-width': 1.5,
          }),
          node('path', { d: ICONS[grip], fill: 'none', stroke: ACCENT, 'stroke-width': 1.5 }),
        ),
      ),
    );
  }
}

const ARM_ICON = 'M-4 0H4M0 -4V4';
/** Symbols of the grips: four directions, an arc with an arrow, a cross, a double arrow, a pencil. */
const ICONS: Readonly<Record<ReturnType<typeof gripsOf>[number]['grip'], string>> = {
  move: 'M-6 0H6M0 -6V6M-6 0l2 -2M-6 0l2 2M6 0l-2 -2M6 0l-2 2M0 -6l-2 2M0 -6l2 2M0 6l-2 -2M0 6l2 -2',
  rotate: 'M4.5 -3A5.5 5.5 0 1 0 5.5 1M5 -6.5V-2.5H1',
  'arm-0': ARM_ICON,
  'arm-1': ARM_ICON,
  radius: 'M-6 0H6M-6 0l2.5 -2.5M-6 0l2.5 2.5M6 0l-2.5 -2.5M6 0l-2.5 2.5',
  draw: 'M-5 5l1 -3.5L3 -5.5L5.5 -3L-1.5 4ZM-5 5l3.5 -1',
};

/** Arms of the protractor (RYS-08 K2) and legs of the compass (RYS-09). */
function lines(instrument: Instrument): SVGElement[] {
  if (instrument.kind === 'protractor') {
    const d = instrument.arms.map((degrees) => line({ x: 0, y: 0 }, armEnd(degrees))).join('');
    return [node('path', { ...thin, stroke: ACCENT, 'stroke-width': 2, d })];
  }
  if (instrument.kind === 'compass') {
    const top = hinge(instrument.radius);
    const tip = { x: instrument.radius, y: 0 };
    return [
      node('path', {
        ...thin,
        'stroke-width': 4,
        'stroke-linejoin': 'round',
        d: `M0 0L${top.x} ${top.y}L${tip.x} ${tip.y}`,
      }),
      node('path', { ...thin, 'stroke-dasharray': '4 3', d: line({ x: 0, y: 0 }, tip) }),
    ];
  }
  return [];
}

/** The rotation (RYS-06 K2), the measured angle (RYS-08 K2) or the opening (RYS-09 K1). */
function readout(instrument: Instrument, t: Translate, zoom: number, degrees: number): SVGElement {
  const place = readoutPlace(instrument);
  const group = node('g', {
    transform: `translate(${place.x} ${place.y}) scale(${1 / zoom}) rotate(${-degrees})`,
  });
  const rows: Array<readonly [string, string]> = [];
  if (instrument.kind === 'compass') {
    const value = formatNumber(Math.round((instrument.radius / CM) * 10) / 10, t('math.decimal'));
    rows.push(['radius', t('instrument.radius', { value })]);
  } else {
    if (instrument.kind === 'protractor') {
      rows.push(['measure', t('instrument.measure', { value: measuredAngle(instrument) })]);
    }
    rows.push(['angle', t('instrument.angle', { value: displayAngle(instrument.angle) })]);
  }
  rows.forEach(([name, text], index) => {
    const row = label(text, { x: 0, y: (index - (rows.length - 1) / 2) * 15 }, 13);
    row.setAttribute('data-readout', name);
    row.setAttribute('font-weight', '600');
    // A light rim keeps the text readable above the drawing.
    row.setAttribute('paint-order', 'stroke');
    row.setAttribute('stroke', '#ffffff');
    row.setAttribute('stroke-width', '3');
    group.append(row);
  });
  return group;
}
