# Form, field and fieldset

`components/basic/Form.tsx`. On Base UI `Form`, `Field` and `Fieldset`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (spacing: 24px from a description to the first label, 16px between fields, 16px to the Save button).

## When to use it

Anything a person fills in and submits. `Form` holds the fields; `Fieldset` groups fields that belong together; `Field` gives a label, help and an error to a control the kit has no ready-made field for.

## Anatomy

`Form` stacks its children 16px apart and validates on submit. A `Fieldset` has a legend (16px, 600) and an optional line of description. `Field` takes a label, `description`, `error` and a control: render the control with `FieldControl` so the label, the help and the error are linked to it (`<FieldControl render={<input type="color" />} />`).

## States

| State | What happens |
| ----- | ------------ |
| Submitting | The primary button shows `loading`: it keeps its look and its place, and ignores a second press |
| Error from the server | Pass `errors={{ name: "message" }}`: each lands on its field |
| Invalid | The field's border and message take the error colour |

## Rules

*   One primary button, last, with the verb and the object: "Send invite". A ghost Cancel beside it.
*   One save model per view: every control saves itself, or one Save at the bottom. Never both.
*   Say what happened and what to do in an error; never only "Invalid".
*   `className` adds layout only.
