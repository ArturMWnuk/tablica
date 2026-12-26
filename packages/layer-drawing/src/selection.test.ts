// The selection tool on its own (RYS-14, WAR-06 K2): deleting works only on the active layer of
// the plugin's type, also when the program did not end the selection.
import type { LayerCommand, LayerHandle, ToolPointerEvent } from '@tablica/plugin-api';
import { describe, expect, it, vi } from 'vitest';
import type { DrawingData } from './model';
import { SelectionTool } from './selection';
import { DrawingSettings } from './settings';
import { TextTool } from './text-tool';

function layerHandle(id: string): LayerHandle<DrawingData> & { execute: ReturnType<typeof vi.fn> } {
  const data: DrawingData = {
    objects: [],
    shapes: [],
    strokes: [
      {
        id: 's',
        tool: 'pen',
        color: '#000000',
        width: 4,
        points: [
          [0, 0, 0.5, 0],
          [100, 0, 0.5, 0],
        ],
      },
    ],
    texts: [],
  };
  const execute = vi.fn((command: LayerCommand<DrawingData>) => command.apply(data));
  return { id, data, execute };
}

function event(phase: ToolPointerEvent['phase'], x: number, y: number): ToolPointerEvent {
  return {
    phase,
    world: { x, y },
    screen: { x, y },
    pointerType: 'mouse',
    pressure: 0.5,
    tilt: 0,
    buttons: phase === 'up' ? 0 : 1,
    predicted: [],
    shiftKey: false,
  };
}

describe('WAR-06: deleting a selection only on the active layer (K2)', () => {
  it('WAR-06: a selection on a layer that is not active is dropped, not deleted', () => {
    let active = 'a';
    const selection = new SelectionTool(
      () => undefined,
      new TextTool(new DrawingSettings(), () => undefined),
      () => active,
    );
    const layer = layerHandle('a');
    selection.onPointer('rect', event('down', 50, 1), layer);
    selection.onPointer('rect', event('up', 50, 1), layer);
    expect(selection.selectedIds('a')).toEqual(['s']);
    active = 'b';
    expect(selection.deleteSelected()).toBe(false);
    expect(layer.execute).not.toHaveBeenCalled();
    expect(layer.data.strokes).toHaveLength(1);
    // The selection is gone: back on the layer, nothing is deleted without a new one.
    active = 'a';
    expect(selection.deleteSelected()).toBe(false);
    expect(layer.execute).not.toHaveBeenCalled();
    // A new selection on the active layer is deleted.
    selection.onPointer('rect', event('down', 50, 1), layer);
    selection.onPointer('rect', event('up', 50, 1), layer);
    expect(selection.deleteSelected()).toBe(true);
    expect(layer.execute).toHaveBeenCalledTimes(1);
    expect(layer.data.strokes).toEqual([]);
  });
});
