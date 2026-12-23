import "server-only";

import { auth } from "@clerk/nextjs/server";
import { and, asc, desc, eq, isNull, lt, max, or } from "drizzle-orm";

import { db } from "@/db";
import { exercises, sets, workoutExercises, workouts } from "@/db/schema";

async function requireUserId() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  return userId;
}

/**
 * Sets from the logged-in user's most recent workout containing `exerciseId`.
 * Pass `before` to ignore the current workout (e.g. its performedAt) when planning a session.
 */
export async function getLastPerformance(exerciseId: string, before?: Date) {
  const userId = await requireUserId();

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
    .select({
      setNumber: sets.setNumber,
      reps: sets.reps,
      weightKg: sets.weightKg,
      rpe: sets.rpe,
    })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        eq(workouts.userId, userId),
        eq(sets.workoutExerciseId, last.workoutExerciseId),
      ),
    )
    .orderBy(asc(sets.setNumber));

  return {
    workoutId: last.workoutId,
    performedAt: last.performedAt,
    sets: lastSets,
  };
}

/** For each exercise in a muscle group, the logged-in user's most recent performance of it. */
export async function getLastPerformanceByMuscleGroup(muscleGroupId: number) {
  const userId = await requireUserId();

  // Global exercises and the user's own only.
  const groupExercises = await db
    .select({ id: exercises.id, name: exercises.name })
    .from(exercises)
    .where(
      and(
        eq(exercises.muscleGroupId, muscleGroupId),
        or(isNull(exercises.userId), eq(exercises.userId, userId)),
      ),
    );

  const results = await Promise.all(
    groupExercises.map(async (exercise) => ({
      exercise,
      last: await getLastPerformance(exercise.id),
    })),
  );

  return results.filter((result) => result.last !== null);
}

/** Heaviest weight the logged-in user has lifted for an exercise, and the most reps at that weight. */
export async function getPersonalBest(exerciseId: string) {
  const userId = await requireUserId();

  const [best] = await db
    .select({ weightKg: max(sets.weightKg) })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(
      and(
        eq(workouts.userId, userId),
        eq(workoutExercises.exerciseId, exerciseId),
      ),
    );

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
