[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / DocumentAccess

# Interface: DocumentAccess

Access to the document from a plugin.

## Methods

### activeLayerId()

> **activeLayerId**(): `string` \| `undefined`

Identifier of the active layer of this plugin's type (the one its tools work on), or
undefined when the document has no layer of this type.

#### Returns

`string` \| `undefined`

#### Since

API 1.2.0

***

### layer()

> **layer**\<`TData`\>(`layerId`): [`LayerHandle`](LayerHandle.md)\<`TData`\>

Returns a handle to a layer owned by this plugin.

#### Type Parameters

##### TData

`TData`

#### Parameters

##### layerId

`string`

#### Returns

[`LayerHandle`](LayerHandle.md)\<`TData`\>

#### Throws

[LayerAccessError](../classes/LayerAccessError.md) when the layer belongs to another plugin or does not exist.

***

### layers()

> **layers**(): readonly [`LayerInfo`](LayerInfo.md)[]

All layers of the document, from the bottom to the top.

#### Returns

readonly [`LayerInfo`](LayerInfo.md)[]
