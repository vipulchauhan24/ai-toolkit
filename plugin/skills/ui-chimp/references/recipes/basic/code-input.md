# Code input

`components/basic/CodeInput.tsx`. On Base UI `OTPField`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

A one-time code with a known length: a two-step sign-in code, a recovery code.

## Anatomy

A label above and one box per character, 40px square (44px on a touch screen), in the mono face at 16px. The first box takes its name from the label; the others are named "<label>, character 2 of 6". `type` is `numeric` (digits only, the default) or `alphanumeric`.

## States

| State | What happens |
| ----- | ------------ |
| Typing | The focus moves to the next box |
| Complete | `onComplete` runs once with the whole code |
| Error (`error`) | Every box takes the error colour; the message says what to do |
| Disabled | Grey boxes |

## Keyboard

Typing moves on, Backspace goes back, and pasting a whole code fills every box. The browser can offer a code from a message (`autocomplete="one-time-code"`).

## Rules

*   Say what a wrong code means and what to do: "That code is not right, or it has expired. Check the app and try again."
*   On a phone the boxes wrap rather than shrink below 44px.
*   `className` adds layout only.
