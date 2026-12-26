[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / AssetAccess

# Interface: AssetAccess

Files embedded in the lesson (e.g. images). A file belongs to the lesson as long as the data
of any layer contains its identifier as a string; the program leaves unused files out of the
lesson file. Files are never changed: a changed file is a new one.

## Since

API 1.5.0

## Methods

### add()

> **add**(`bytes`, `type`): `string`

Embeds a file and returns its identifier, to be stored in the layer data. The same content
added twice gives the same identifier.

#### Parameters

##### bytes

`Uint8Array`

Content of the file.

##### type

`string`

MIME type, e.g. `image/png`.

#### Returns

`string`

***

### url()

> **url**(`id`): `string` \| `undefined`

Address of the file for `src` attributes, valid until another lesson is opened; undefined
when the lesson has no such file.

#### Parameters

##### id

`string`

#### Returns

`string` \| `undefined`
