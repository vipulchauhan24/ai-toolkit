# Progress, meter and ring

`components/basic/Progress.tsx`. On Base UI `Progress` and `Meter`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §6.4 (progress bars 4 to 24px tall, median 8, fully rounded, both ends labelled; the fill is the true ratio, a zero has no stub; rings are thin: 3 to 5px on a 90 to 154px ring).

## When to use it

`Progress` for work moving toward a goal (setup, an upload). `Meter` for a reading inside a limit (seats used, storage). `ProgressRing` for one share of a whole with the total in the centre.

## Anatomy

A bar is a label (14px, 500) and a value on one line over an 8px rounded track with a fill. `ends={["0", "20 GB"]}` labels its two ends under the track: a bar with unlabelled ends says nothing. Tones: `accent`, `success`, `warning`, `error`. A ring is 40, 64 or 96px with a stroke of 4 to 5px and the total in the centre.

## States

| State | What happens |
| ----- | ------------ |
| Zero | No stub: an empty track |
| Complete | `success` tone, set by the screen |
| Changing | The fill moves in 250ms |

## Rules

*   The fill is the true ratio: 303 of 2,000 fills 15% of the track.
*   Colour a `Meter` by how near the limit it is: `warning` near, `error` at it. The words say the same.
*   A ring is never labelled on the arc; three to five parts of a whole at most, and not what a list beside it already says.
*   `className` adds layout only.
