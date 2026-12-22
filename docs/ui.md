# UI Standards

These standards apply to all UI in this project.

## Components

**Use ONLY [shadcn/ui](https://ui.shadcn.com/docs/components) components for the UI.**

**ABSOLUTELY NO custom components may be created.**

- Do not write your own buttons, inputs, cards, dialogs, tables, date pickers or any other UI element.
- Do not create wrapper or composite components around shadcn/ui components.
- Do not add other component libraries.
- Do not use a raw HTML element where a shadcn/ui component does the job (for example `<button>`, `<input>`, `<select>` or `<table>`).
- If a component is missing, add it with the shadcn CLI:

  ```bash
  npx shadcn@latest add <component>
  ```

- Do not hand-write or hand-edit files in `src/components/ui/`. The shadcn CLI manages them.
- If shadcn/ui has no component for what you need, build the screen from the ones it does have. Do not create a new one.

### What is still allowed

- Next.js route files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`). They compose shadcn/ui components directly and must not be used as reusable components.
- Plain layout elements (such as `div`, `main` and `section`) with Tailwind classes, for spacing and positioning only.
- Clerk's components (such as `SignIn`, `SignUp` and `UserButton`) for authentication.

## Date formatting

**Format all dates with [date-fns](https://date-fns.org).** Do not use `toLocaleDateString`, `Intl.DateTimeFormat` or manual string building.

Dates are shown as an ordinal day, a short month and a four-digit year:

```text
1st Sep 2026
2nd Aug 2026
3rd Jan 2027
4th Feb 2025
```

The format string is `do MMM yyyy`:

```ts
import { format } from "date-fns";

format(date, "do MMM yyyy"); // "1st Sep 2026"
```

For a date-only string such as `"2026-09-01"`, parse it with `parseISO` first. `new Date("2026-09-01")` reads it as UTC, which can show the previous day in some time zones.

```ts
import { format, parseISO } from "date-fns";

format(parseISO("2026-09-01"), "do MMM yyyy"); // "1st Sep 2026"
```
