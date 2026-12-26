// Text tool (RYS-13): a click creates a text field on the board; the text is typed in a native
// text area (Polish letters, input methods and the Android on-screen keyboard work as in any field)
// and becomes one element of the layer when the editing ends. A click on a text, or a double
// click with the selection tool, opens it for editing again (RYS-13 K3).
import type { LayerHandle, Point, ToolPointerEvent } from '@tablica/plugin-api';
import { HIT_TOLERANCE_PX, hitElement } from './geometry';
import {
  contentOf,
  type DrawingData,
  EMPTY_CONTENT,
  newElementId,
  replaceContent,
  sameContent,
} from './model';
import type { DrawingSettings, TextStyle } from './settings';
import { fontOf, LINE_HEIGHT, lineWidth, linesOf, type TextElement } from './text';
import type { DrawingView } from './view';

interface Editor {
  readonly layer: LayerHandle<DrawingData>;
  readonly view: DrawingView;
  readonly original: TextElement | undefined;
  readonly at: Point;
  readonly area: HTMLTextAreaElement;
  readonly layout: () => void;
}

export class TextTool {
  private editor: Editor | undefined;
  /** The press that ended an editing does not start a new one when lifted. */
  private swallowUp = false;

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    /** Tells whether a layer is still in the document and working. */
    private readonly layerAlive: (layerId: string) => boolean = () => true,
  ) {
    settings.subscribe(() => this.applyStyle());
  }

  /** The text area of the open editor (for tests and the interface). */
  get field(): HTMLTextAreaElement | undefined {
    return this.editor?.area;
  }

  onPointer(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    if (event.phase === 'down') {
      this.swallowUp = this.editor !== undefined;
      this.commit();
      return;
    }
    if (event.phase !== 'up') return;
    if (this.swallowUp) {
      this.swallowUp = false;
      return;
    }
    const view = this.viewOf(layer.id);
    if (!view) return;
    const tolerance = HIT_TOLERANCE_PX / view.layer.camera.state.zoom;
    const hit = hitElement({ ...EMPTY_CONTENT, texts: layer.data.texts }, event.world, tolerance);
    if (hit?.kind === 'text') this.edit(layer, hit.item);
    else this.open(layer, view, event.world, undefined);
  }

  /** Opens an existing text for editing (RYS-13 K3). */
  edit(layer: LayerHandle<DrawingData>, text: TextElement): void {
    const view = this.viewOf(layer.id);
    if (!view) return;
    this.commit();
    // The panel shows the style of the edited text; changes apply to it.
    this.settings.updateText({
      size: text.size,
      color: text.color,
      bold: text.bold,
      italic: text.italic,
    });
    this.open(layer, view, { x: text.x, y: text.y }, text);
  }

  /** Ends the editing and stores the text as one undo step (nothing when it did not change). */
  commit(): void {
    const editor = this.editor;
    if (!editor) return;
    this.close(editor);
    // The layer was removed (or a new lesson opened): there is nothing to store the text in.
    if (!this.layerAlive(editor.layer.id)) return;
    const value = editor.area.value.replace(/\r\n?/g, '\n');
    const style = this.settings.text;
    const before = contentOf(editor.layer.data);
    const original = editor.original;
    let texts = before.texts;
    if (value.trim().length === 0) {
      if (original) texts = texts.filter((item) => item.id !== original.id);
    } else {
      // Undo or redo may have taken the edited text off the layer: a correction is then stored as
      // a new text, so it is not lost (RYS-13).
      const replaced = texts.find((item) => item.id === original?.id);
      const text: TextElement = {
        id: replaced?.id ?? newElementId('text'),
        x: editor.at.x,
        y: editor.at.y,
        text: value,
        ...style,
      };
      if (!original || !sameText(original, text)) {
        texts = replaced
          ? texts.map((item) => (item === replaced ? text : item))
          : [...texts, text];
      }
    }
    const after = { ...before, texts };
    if (!sameContent(before, after)) editor.layer.execute(replaceContent(before, after));
  }

  /** Drops the editor without storing (the layer was removed from the board). */
  cancel(layerId?: string): void {
    const editor = this.editor;
    if (!editor || (layerId !== undefined && editor.layer.id !== layerId)) return;
    this.close(editor);
  }

  private open(
    layer: LayerHandle<DrawingData>,
    view: DrawingView,
    at: Point,
    original: TextElement | undefined,
  ): void {
    const area = document.createElement('textarea');
    area.className = 'drawing-text-editor';
    area.dataset['testid'] = 'drawing-text-editor';
    area.setAttribute('aria-label', view.layer.t('text.field'));
    area.spellcheck = false;
    area.wrap = 'off';
    area.value = original?.text ?? '';
    area.style.cssText =
      'position:absolute;margin:0;padding:0;border:none;outline:1px dashed #1e88e5;' +
      'background:transparent;resize:none;overflow:hidden;white-space:pre;line-height:' +
      `${LINE_HEIGHT};pointer-events:auto;touch-action:auto;z-index:1;`;
    // The board must not take presses and keys meant for the field.
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) {
      area.addEventListener(type, (event) => event.stopPropagation());
    }
    area.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' || (event.key === 'Enter' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault();
        this.commit();
      }
    });
    const layout = () => this.layout(editor);
    area.addEventListener('input', layout);
    const editor: Editor = { layer, view, original, at, area, layout };
    this.editor = editor;
    view.layer.container.append(area);
    view.renderHooks.add(layout);
    if (original) view.setHidden(new Set([original.id]));
    this.applyStyle();
    area.focus({ preventScroll: true });
  }

  private close(editor: Editor): void {
    this.editor = undefined;
    editor.view.renderHooks.delete(editor.layout);
    editor.area.remove();
    if (editor.original) editor.view.setHidden(new Set());
  }

  private applyStyle(): void {
    const editor = this.editor;
    if (!editor) return;
    editor.area.style.color = this.settings.text.color;
    editor.layout();
    // A click on the panel took the focus: typing goes on in the field.
    if (document.activeElement !== editor.area) editor.area.focus({ preventScroll: true });
  }

  private layout(editor: Editor): void {
    const style: TextStyle = this.settings.text;
    const camera = editor.view.layer.camera;
    const zoom = camera.state.zoom;
    const position = camera.worldToScreen(editor.at);
    const lines = linesOf({ text: editor.area.value });
    const width = Math.max(...lines.map((line) => lineWidth(style, line)), style.size);
    editor.area.style.left = `${position.x}px`;
    editor.area.style.top = `${position.y}px`;
    editor.area.style.font = fontOf(style, zoom);
    editor.area.style.lineHeight = String(LINE_HEIGHT);
    editor.area.style.width = `${Math.ceil((width + style.size) * zoom)}px`;
    editor.area.style.height = `${Math.ceil(lines.length * style.size * LINE_HEIGHT * zoom) + 2}px`;
  }
}

function sameText(a: TextElement, b: TextElement): boolean {
  return (
    a.text === b.text &&
    a.x === b.x &&
    a.y === b.y &&
    a.size === b.size &&
    a.color === b.color &&
    a.bold === b.bold &&
    a.italic === b.italic
  );
}
