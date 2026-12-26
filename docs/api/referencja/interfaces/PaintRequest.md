[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / PaintRequest

# Interface: PaintRequest\<TData\>

What [LayerPlugin.paint](LayerPlugin.md#paint) gets: the data to paint and where to paint it.

## Since

API 1.5.0

## Type Parameters

### TData

`TData`

## Properties

### camera

> `readonly` **camera**: [`CameraState`](CameraState.md)

Camera to paint with, as [LayerContext.camera](LayerContext.md#camera) for the board.

***

### context

> `readonly` **context**: `CanvasRenderingContext2D`

An empty, transparent picture of the layer. Its coordinates are those of a layer container
`width` × `height` pixels large; the density of the pixels is already applied.

***

### data

> `readonly` **data**: `Readonly`\<`TData`\>

Layer data to paint (of the painted page).

***

### height

> `readonly` **height**: `number`

Height of the picture.

***

### page

> `readonly` **page**: [`PageInfo`](PageInfo.md) \| `undefined`

The painted page; undefined when the lesson is an infinite canvas.

***

### t

> `readonly` **t**: [`Translate`](../type-aliases/Translate.md)

Translates a key of the plugin's catalog.

***

### width

> `readonly` **width**: `number`

Width of the picture.
