[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / LayerPlugin

# Interface: LayerPlugin\<TData\>

A layer plugin: the default export of the plugin module.

`TData` is the in-memory data of one layer instance. A lesson may contain any number of
layers of the same plugin.

## Type Parameters

### TData

`TData`

## Properties

### dataScope?

> `readonly` `optional` **dataScope?**: `"page"` \| `"lesson"`

What one set of layer data covers in a lesson with pages. `page` (default): every page has
its own data, kept, copied and removed with the page by the program. `lesson`: the layer has
one set of data for all pages (e.g. a common setting); keep differences between pages under
the identifiers from [PageInfo](PageInfo.md) and handle [LayerPlugin.pageCommand](#pagecommand).
An infinite canvas has one set of data either way.

#### Since

API 1.5.0

***

### schemaVersion

> `readonly` **schemaVersion**: `number`

Version of the serialized data format. Increase it when the format changes and handle
older versions in [LayerPlugin.deserialize](#deserialize).

## Methods

### activate()?

> `optional` **activate**(`context`): `void`

Called once after loading: register tools, shortcuts and panels here.

#### Parameters

##### context

[`PluginContext`](PluginContext.md)

#### Returns

`void`

***

### bounds()?

> `optional` **bounds**(`data`): [`Bounds`](Bounds.md) \| `undefined`

Bounds of everything the layer shows, or undefined when it shows nothing with an edge. Used
by "show all". Optional; without it the layer is left out.

#### Parameters

##### data

`Readonly`\<`TData`\>

#### Returns

[`Bounds`](Bounds.md) \| `undefined`

#### Since

API 1.5.0

***

### createData()

> **createData**(): `TData`

Data of a new, empty layer (or of a new, empty page).

#### Returns

`TData`

***

### deserialize()

> **deserialize**(`json`, `schemaVersion`): `TData`

Reads layer data from JSON written by [LayerPlugin.serialize](#serialize) with format version
`schemaVersion` (possibly older than the current one: migrate it here).

#### Parameters

##### json

[`JsonValue`](../type-aliases/JsonValue.md)

##### schemaVersion

`number`

#### Returns

`TData`

***

### mountLayer()

> **mountLayer**(`layer`): [`LayerView`](LayerView.md)

Mounts one layer instance in its container.

#### Parameters

##### layer

[`LayerContext`](LayerContext.md)\<`TData`\>

#### Returns

[`LayerView`](LayerView.md)

***

### pageCommand()?

> `optional` **pageCommand**(`data`, `change`): [`LayerCommand`](LayerCommand.md)\<`TData`\> \| `undefined`

For [LayerPlugin.dataScope](#datascope) `lesson`: the change of the layer data that goes with a
change of the pages (e.g. copying the settings of a duplicated page), or undefined when
nothing changes. The program runs it as part of the page operation, in the same undo step,
also on a locked or hidden layer. Optional.

#### Parameters

##### data

`Readonly`\<`TData`\>

##### change

[`PageChange`](../type-aliases/PageChange.md)

#### Returns

[`LayerCommand`](LayerCommand.md)\<`TData`\> \| `undefined`

#### Since

API 1.5.0

***

### paint()?

> `optional` **paint**(`request`): `void` \| `Promise`\<`void`\>

Paints the layer data on a picture, as the mounted layer shows it, without temporary things
such as a selection. Used for the thumbnails of the pages. When something has to be loaded
first, return a promise and paint before it is fulfilled. Optional; without it the layer is
missing in the pictures.

#### Parameters

##### request

[`PaintRequest`](PaintRequest.md)\<`TData`\>

#### Returns

`void` \| `Promise`\<`void`\>

#### Since

API 1.5.0

***

### serialize()

> **serialize**(`data`): [`JsonValue`](../type-aliases/JsonValue.md)

Converts layer data to JSON stored in the lesson file.

#### Parameters

##### data

`Readonly`\<`TData`\>

#### Returns

[`JsonValue`](../type-aliases/JsonValue.md)
