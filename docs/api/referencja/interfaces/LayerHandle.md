[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / LayerHandle

# Interface: LayerHandle\<TData\>

Access to one layer owned by the plugin.

## Extended by

- [`LayerContext`](LayerContext.md)

## Type Parameters

### TData

`TData`

## Properties

### data

> `readonly` **data**: `Readonly`\<`TData`\>

Current layer data. Read it freely; change it only through [LayerHandle.execute](#execute).
In a lesson with pages it is the data of the page shown now, so another page gives another
object: do not keep it (unless the plugin has [LayerPlugin.dataScope](LayerPlugin.md#datascope) `lesson`).

***

### id

> `readonly` **id**: `string`

Layer identifier, unique within the lesson.

## Methods

### execute()

> **execute**(`command`): `void`

Applies a command to this layer, records it in the undo history and redraws the layer.
When the user has locked or hidden the layer, or the layer is no longer in the document
(removed, or another lesson was opened), the command is ignored: nothing changes and nothing
is recorded.

#### Parameters

##### command

[`LayerCommand`](LayerCommand.md)\<`TData`\>

#### Returns

`void`
