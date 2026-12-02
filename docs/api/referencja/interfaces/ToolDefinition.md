[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / ToolDefinition

# Interface: ToolDefinition\<TData\>

A tool of the plugin. The program delivers events only while the tool is active, and only
together with the active layer of the plugin's type; the tool cannot reach other layers.
No events are delivered while that layer is hidden or locked by the user.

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

## Methods

### deactivate()?

> `optional` **deactivate**(): `void`

Called when the tool stops working on its layer: the user chose another tool, the eraser end
of the pen took over for a moment, another layer of the plugin's type became active, or the
layer is about to be locked or hidden (it is still editable during the call). Finish or drop
what the tool keeps open, e.g. a selection or a text being typed. Optional.

#### Returns

`void`

#### Since

API 1.2.0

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
