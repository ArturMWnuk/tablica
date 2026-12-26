[**@tablica/plugin-api**](../README.md)

***

[@tablica/plugin-api](../README.md) / ToolGestureEvent

# Interface: ToolGestureEvent

A two-finger gesture offered to the active tool before it moves and zooms the view.

## Since

API 1.4.0

## Properties

### phase

> `readonly` **phase**: `"move"` \| `"cancel"` \| `"start"` \| `"end"`

Phase of the gesture: `start` when the second finger lands, `move` for every movement of
either finger, `end` when one of them is lifted. `cancel` ends the gesture without a result
(e.g. a third finger landed or the pen took over): the tool must go back to the state from
before the gesture.

***

### points

> `readonly` **points**: readonly \[[`ToolGesturePoint`](ToolGesturePoint.md), [`ToolGesturePoint`](ToolGesturePoint.md)\]

Positions of both fingers, always in the same order.
