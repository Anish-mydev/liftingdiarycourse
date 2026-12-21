import { db } from './index';
import { exercises, muscleGroups } from './schema';

const catalog: Record<string, string[]> = {
  Chest: ['Bench Press', 'Incline Bench Press', 'Incline Dumbbell Press', 'Dumbbell Fly', 'Push-up', 'Chest Dip'],
  Back: ['Deadlift', 'Barbell Row', 'Pull-up', 'Lat Pulldown', 'Seated Cable Row', 'Dumbbell Row'],
  Legs: ['Squat', 'Front Squat', 'Leg Press', 'Romanian Deadlift', 'Lunge', 'Leg Curl', 'Leg Extension', 'Calf Raise'],
  Shoulders: ['Overhead Press', 'Lateral Raise', 'Face Pull', 'Rear Delt Fly'],
  Biceps: ['Barbell Curl', 'Dumbbell Curl', 'Hammer Curl'],
  Triceps: ['Tricep Pushdown', 'Skull Crusher', 'Overhead Tricep Extension'],
  Core: ['Plank', 'Hanging Leg Raise', 'Cable Crunch'],
};

async function main() {
  await db
    .insert(muscleGroups)
    .values(Object.keys(catalog).map((name) => ({ name })))
    .onConflictDoNothing();

  const groups = await db.select().from(muscleGroups);
  const idByName = new Map(groups.map((g) => [g.name, g.id]));

  const rows = Object.entries(catalog).flatMap(([group, names]) =>
    names.map((name) => ({ name, muscleGroupId: idByName.get(group)!, userId: null })),
  );

  // Global exercises have user_id NULL; the NULLS NOT DISTINCT unique makes this idempotent.
  await db.insert(exercises).values(rows).onConflictDoNothing();

  console.log(`Seeded ${groups.length} muscle groups and ${rows.length} exercises.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
