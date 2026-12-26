[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / ToolDefinition

# Interface: ToolDefinition\<TData\>

A tool of the plugin. The program delivers events only while the tool is active, and only
together with the active layer of the plugin's type; the tool cannot reach other layers.
No events are delivered while that layer is hidden or locked by the user; a tool marked as
[ToolDefinition.readOnly](#readonly) also gets them on a locked layer.

Every sample of a fast movement is delivered as its own `move` event (coalesced events), so
the tool sees the full path. Handle the events synchronously and draw the new piece at once:
the program measures the time from the input event to the end of `onPointer` (drawing latency).

## Type Parameters

### TData

`TData`

## Properties

### id

> `readonly` **id**: `string`

Identifier unique within the plugin.

***

### labelKey

> `readonly` **labelKey**: `string`

Translation key of the tool name (in the plugin's catalog).

***

### readOnly?

> `readonly` `optional` **readOnly?**: `boolean`

The tool never changes the layer data (e.g. a pointer that only shows something for a
moment), so it also works while the layer is locked. The lock still protects the layer:
commands executed on a locked layer are ignored, also from such a tool. Default: false.

#### Since

API 1.3.0

## Methods

### deactivate()?

> `optional` **deactivate**(): `void`

Called when the tool stops working on its layer: the user chose another tool, the eraser end
of the pen took over for a moment, another page is about to be shown, added, duplicated,
moved or removed, another layer of the plugin's type became active, a layer
of the plugin's type is about to be added, or the tool's layer is about to be removed (also by
undoing its addition or redoing its removal), locked or hidden, another lesson is about to be
opened, or a File command (New, Open, Save, Save as, closing the window) is about to run. The
tool's layer is still in the lesson during the call, and editable unless the user locked or
hid it earlier, so a command executed there is stored (and saved). Before undo or redo such a
command becomes the newest step: undo takes it back first, and redo has nothing left to
repeat. Finish or drop what the tool keeps open, e.g. a selection or a text being typed.
Optional.

#### Returns

`void`

#### Since

API 1.2.0

***

### onGesture()?

> `optional` **onGesture**(`event`, `layer`): `boolean`

Handles a gesture of two fingers, e.g. to move and turn something shown on the board. The
result matters only for the phase `start`: true takes the gesture (the tool gets its next
phases and the view stays still), false leaves it to the program, which moves and zooms the
view. A stroke started by the first finger is cancelled before (`onPointer`, `cancel`).
Optional; without it every two-finger gesture belongs to the view.

#### Parameters

##### event

[`ToolGestureEvent`](ToolGestureEvent.md)

##### layer

[`LayerHandle`](LayerHandle.md)\<`TData`\>

#### Returns

`boolean`

#### Since

API 1.4.0

***

### onPointer()

> **onPointer**(`event`, `layer`): `void`

Handles a pointer event on the active layer of the plugin's type.

#### Parameters

##### event

[`ToolPointerEvent`](ToolPointerEvent.md)

##### layer

[`LayerHandle`](LayerHandle.md)\<`TData`\>

#### Returns

`void`
