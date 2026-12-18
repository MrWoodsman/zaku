# Frontend structure (`frontend/src`)

Files are grouped by feature, not by kind.

| Folder | What goes there |
|---|---|
| `App.tsx`, `main.tsx`, `sw.ts` | entry points and routing |
| `app/` | app shell: layout, bottom navigation and its tabs |
| `features/<name>/` | everything one feature owns |
| `shared/` | building blocks used by two or more features (`ui/` is shadcn) |
| `config/` | app-wide data: routes, changelog |
| `i18n/` | translations |

Inside a feature: screens and feature-only config at the root, then `api/`, `hooks/`,
`components/`, `overlays/` as needed.

## Where does a new file go?

1. Used by one feature: that feature, even if it looks generic.
2. A second feature needs it: import it from its owner when it clearly belongs there
   (`MemberAvatar` belongs to `members`), otherwise move it to `shared/`.
3. `shared/` imports only from `shared/` and `i18n/`, never from `features/` or `app/`.

Imports use the `@/` alias.

## Known exception

`members` and `planner` import each other: the person sheet (`PlannerPersonOverlay`) is in
`planner` because it edits meal slots, while `usePlanner` reads members.
