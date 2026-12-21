import { and, asc, desc, eq, lt, max } from 'drizzle-orm';
import { db } from '@/db';
import { exercises, sets, workoutExercises, workouts } from '@/db/schema';

/**
 * Sets from the user's most recent workout containing `exerciseId`.
 * Pass `before` to ignore the current workout (e.g. its performed_at) when planning a session.
 */
export async function getLastPerformance(userId: string, exerciseId: string, before?: Date) {
  const [last] = await db
    .select({
      workoutExerciseId: workoutExercises.id,
      workoutId: workouts.id,
      performedAt: workouts.performedAt,
    })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        eq(workouts.userId, userId),
        eq(workoutExercises.exerciseId, exerciseId),
        before ? lt(workouts.performedAt, before) : undefined,
      ),
    )
    .orderBy(desc(workouts.performedAt))
    .limit(1);

  if (!last) return null;

  const lastSets = await db
    .select({ setNumber: sets.setNumber, reps: sets.reps, weightKg: sets.weightKg, rpe: sets.rpe })
    .from(sets)
    .where(eq(sets.workoutExerciseId, last.workoutExerciseId))
    .orderBy(asc(sets.setNumber));

  return { workoutId: last.workoutId, performedAt: last.performedAt, sets: lastSets };
}

/** For each exercise in a muscle group, the user's most recent performance of it. */
export async function getLastPerformanceByMuscleGroup(userId: string, muscleGroupId: number) {
  const groupExercises = await db
    .select({ id: exercises.id, name: exercises.name })
    .from(exercises)
    .where(eq(exercises.muscleGroupId, muscleGroupId));

  const results = await Promise.all(
    groupExercises.map(async (ex) => ({
      exercise: ex,
      last: await getLastPerformance(userId, ex.id),
    })),
  );

  return results.filter((r) => r.last !== null);
}

/** Heaviest weight the user has lifted for an exercise, and the most reps at that weight. */
export async function getPersonalBest(userId: string, exerciseId: string) {
  const [best] = await db
    .select({ weightKg: max(sets.weightKg) })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(and(eq(workouts.userId, userId), eq(workoutExercises.exerciseId, exerciseId)));

  if (!best?.weightKg) return null;

  const [top] = await db
    .select({ reps: max(sets.reps) })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        eq(workouts.userId, userId),
        eq(workoutExercises.exerciseId, exerciseId),
        eq(sets.weightKg, best.weightKg),
      ),
    );

  return { weightKg: best.weightKg, reps: top?.reps ?? null };
}
