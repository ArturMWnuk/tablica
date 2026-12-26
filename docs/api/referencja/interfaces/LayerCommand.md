[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / LayerCommand

# Interface: LayerCommand\<TData\>

A change of layer data that can be undone. Every change of a layer goes through a command,
so it lands in the common undo history.

`apply` and `revert` must be exact opposites and must change only the given data.

## Type Parameters

### TData

`TData`

## Properties

### page?

> `readonly` `optional` **page?**: `string`

Only for [LayerPlugin.dataScope](LayerPlugin.md#datascope) `lesson`: identifier of the page the change is about,
when it is not the page shown now (e.g. something was loading while the user went to another
page). Undo and redo show this page. Ignored when the lesson has no such page. Optional.

#### Since

API 1.6.0

## Methods

### apply()

> **apply**(`data`): `void`

Performs the change (also used for redo).

#### Parameters

##### data

`TData`

#### Returns

`void`

***

### revert()

> **revert**(`data`): `void`

Undoes the change.

#### Parameters

##### data

`TData`

#### Returns

`void`
