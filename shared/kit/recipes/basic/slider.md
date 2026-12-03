# Slider

`components/basic/Slider.tsx`. On Base UI `Slider`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

A number or a range chosen by dragging, where the exact value matters less than the position: a threshold, a price band. For an exact number use `NumberField`.

## Anatomy

The label on the left and the current value on the right, above a 6px track with a filled part and a 20px thumb. Pass two values for a range; each thumb is named through `thumbLabels` ("Lowest amount").

## States

| State | What happens |
| ----- | ------------ |
| Dragging, keys | The value updates as it moves |
| Focus | A 2px ring around the thumb on keyboard focus |
| Disabled | A grey track and thumb |

## Keyboard and touch

Tab reaches each thumb. Arrow keys change the value by one step; Home and End jump to the ends. On a touch screen the drag area is 44px high.

## Rules

*   The value is always shown as text, never only by the thumb's position.
*   Choose `step` so every value on the slider is a sensible one.
*   `className` adds layout only.
