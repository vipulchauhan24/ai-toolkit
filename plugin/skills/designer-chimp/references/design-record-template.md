# Design record: <product name>

> Fill every `<...>`, then delete this line and the angle-bracket placeholders. Copy the values in the Look table from
> `.agent/kit/deal.json` (the option at `pick`), exactly as they are written there: `check_design.py` compares them.

## Look

| Part | Value |
| ---- | ----- |
| Kind | <kind> |
| Style | <style id> |
| Palette | <palette id> |
| Fonts | <font id> |
| Radius | <radius id> |
| Density | <comfortable or compact> |
| Shell | <shell id> |
| Starts in | <light or dark> |

Looks shown: <0 to 4. 0 means none: the look was chosen from the brief>. Chosen by: <the person, option N | the brief>.

## Face

<One sentence: which way of taking a face from the brief this look uses, and why it suits this product. It must show on the first
screen.>

## Colour budget

<The deal's colour budget line, word for word.>

## Typography

Sans: <name>. Mono: <name>.

### Fonts to install

<The packages from the deal, one per line, such as `@fontsource-variable/figtree`. ui-chimp installs them when the project exists.>

## Elevation & Depth

Surfaces are flat: a border or a tone step, never both, and a shadow only on what floats.

Motion level: calm

## Patterns

| Screen | Pattern |
| ------ | ------- |
| <screen> | <pattern id from the deal> |

## Tokens

File: `styles/kit/tokens.css`. Written by `deal.mjs --pick`; do not edit it. To change the look, deal again.

## Deal

Seed: <seed>. Sets dealt: <1 + the number of "another set" answers>. Option picked: <N> of <M>.
