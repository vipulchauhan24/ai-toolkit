# Members list

`components/data/MembersList.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client
component.
Numbers: `app-rules.md` sections 6 (media) and 7 (settings).

## When to use it

The people in a workspace and the invites out, on the members settings screen: who they are, their role, and what an
admin can do to each.

## Anatomy

*   One row each, at least 64px: a 32px avatar, the name in ink with "You" or "Invited" after it, and the email and
    last activity in grey.
*   At the right, the role. With `canManage`, a ghost button that opens a menu of `roles` (a single choice), then a
    "More actions" menu: "Remove from workspace", or "Resend invite" and "Revoke invite" for an invite.
*   Without `canManage`, the role in grey and no actions.

## States

| State | What happens |
| ----- | ------------ |
| You | Marked "You"; your own role and removal are not offered here |
| Invited | Marked "Invited"; the email stands for the name; resend and revoke |
| Loading | Four skeleton rows |

## Keyboard and touch

The role button and the actions button are the tab stops of a row, each named after the person: "Role of Aiko
Tanaka: Member", "More actions for Aiko Tanaka". 44px targets on a touch screen.

## Rules

*   Confirm removal and revoking with ConfirmDialog, naming the person and what they lose.
*   Give `roles` a line each on what the role may do, in the invite dialog and the roles screen.
*   Keep the owner's role out of the menu for everyone but the owner: the product decides who may hand it over.
