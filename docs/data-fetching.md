# Data Fetching

These standards apply to all data access in this project. They are not optional.

## 1. Fetch data ONLY in Server Components

**ALL data fetching MUST be done in Server Components.** There are no exceptions.

Do NOT fetch data through:

- Route handlers (`route.ts`)
- Client Components (anything under `"use client"`), including `useEffect`, `fetch`, SWR or React Query
- Server Actions used to read data
- `src/proxy.ts`
- Any other way

A Server Component calls a helper from `src/data/` and renders the result. If a Client Component needs data, its Server Component parent fetches it and passes it down as props. Pass only the fields the client needs, because every prop is sent to the browser.

When user input changes what is shown (a selected date, a filter, a page number), the Client Component puts that value in the URL. The Server Component reads it from `searchParams` and fetches again.

## 2. Query the database ONLY through helpers in `src/data/`

**Every database query MUST be a helper function in the `src/data/` directory.**

- Do not import `db` or the table schema to run queries anywhere else: not in pages, layouts, components or actions.
- Use **Drizzle ORM** to build every query.
- **DO NOT USE RAW SQL.** No `db.execute()`, no `sql` template strings in queries, no calling the Neon driver directly. (The `check` constraints in `src/db/schema.ts` are table definitions, not queries.)
- Start each helper file with `import "server-only";` so it can never be bundled into client code.

## 3. Users can access ONLY their own data

**A logged-in user MUST NEVER be able to read or change another user's data.** Treat this as the most important rule in the project.

- Each helper gets the user id itself, from Clerk's `auth()`. **Never accept a `userId` as a parameter**, and never take one from props, `params`, `searchParams`, form data or cookies.
- If there is no user id, throw before running any query.
- **Every query on user data MUST filter by that user id**, including lookups by primary key. An id from the URL is untrusted: filter by the id **and** the user id.
- `workout_exercises` and `sets` have no `user_id` column. Reach them through their `workouts` row and filter on `workouts.user_id`.
- `exercises` holds global rows (`user_id` is NULL) and custom rows. A user may see global rows and their own, never another user's.
- `muscle_groups` is shared reference data and needs no user filter.
- Before writing a row that points to another row (a `workout_id`, an `exercise_id`), check that the user is allowed to use that row.
- If a record belongs to someone else, respond as if it does not exist (`notFound()`), so its existence is not revealed.

## Example

The helper, in `src/data/workouts.ts`:

```ts
import "server-only";

import { auth } from "@clerk/nextjs/server";

import { db } from "@/db";

export async function getWorkout(workoutId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const workout = await db.query.workouts.findFirst({
    where: { id: workoutId, userId }, // both, always
    with: {
      workoutExercises: {
        orderBy: { position: "asc" },
        with: { exercise: true, sets: { orderBy: { setNumber: "asc" } } },
      },
    },
  });

  return workout ?? null;
}
```

The Server Component, in `src/app/dashboard/workout/[workoutId]/page.tsx`:

```tsx
import { notFound } from "next/navigation";

import { getWorkout } from "@/data/workouts";

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ workoutId: string }>;
}) {
  const { workoutId } = await params;
  const workout = await getWorkout(workoutId);
  if (!workout) notFound();

  return <main>{/* shadcn/ui components */}</main>;
}
```

## Checklist

- [ ] Data is read only in a Server Component.
- [ ] The query is a Drizzle helper in `src/data/`, with no raw SQL.
- [ ] The helper gets the user id from `auth()`, not from its caller.
- [ ] Every user-owned row is filtered by that user id.
