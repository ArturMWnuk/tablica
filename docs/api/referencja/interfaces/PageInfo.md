[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / PageInfo

# Interface: PageInfo

A page of a lesson in the page mode. The page occupies the board from (0, 0) to
(`width`, `height`); every page of a lesson has the same size.

## Since

API 1.5.0

## Properties

### height

> `readonly` **height**: `number`

Height in board coordinates.

***

### id

> `readonly` **id**: `string`

Page identifier, unique within the lesson.

***

### width

> `readonly` **width**: `number`

Width in board coordinates.
