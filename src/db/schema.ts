import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

// Users live in Clerk, so `user_id` columns hold the Clerk user id (text).

export const muscleGroups = pgTable('muscle_groups', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

// Named exercise catalog. user_id NULL = global/seeded, set = user's custom exercise.
export const exercises = pgTable(
  'exercises',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    muscleGroupId: integer('muscle_group_id')
      .notNull()
      .references(() => muscleGroups.id, { onDelete: 'restrict' }),
    userId: text('user_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('exercises_user_name_unique').on(t.userId, t.name).nullsNotDistinct(),
    index('exercises_muscle_group_idx').on(t.muscleGroupId),
  ],
);

export const workouts = pgTable(
  'workouts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    name: text('name'),
    performedAt: timestamp('performed_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index('workouts_user_performed_idx').on(t.userId, t.performedAt.desc())],
);

// An exercise performed within a workout.
export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutId: uuid('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: uuid('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    position: integer('position').notNull(),
  },
  (t) => [
    unique('workout_exercises_workout_position_unique').on(t.workoutId, t.position),
    index('workout_exercises_exercise_idx').on(t.exerciseId),
  ],
);

export const sets = pgTable(
  'sets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workoutExerciseId: uuid('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    setNumber: integer('set_number').notNull(),
    reps: integer('reps').notNull(),
    // Always kilograms; NULL = bodyweight. UI converts to lbs.
    weightKg: numeric('weight_kg', { precision: 6, scale: 2 }),
    rpe: numeric('rpe', { precision: 3, scale: 1 }),
  },
  (t) => [
    unique('sets_workout_exercise_set_number_unique').on(t.workoutExerciseId, t.setNumber),
    check('sets_reps_check', sql`${t.reps} >= 0`),
    check('sets_weight_check', sql`${t.weightKg} IS NULL OR ${t.weightKg} >= 0`),
    check('sets_rpe_check', sql`${t.rpe} IS NULL OR (${t.rpe} >= 0 AND ${t.rpe} <= 10)`),
  ],
);

export type MuscleGroup = typeof muscleGroups.$inferSelect;
export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;
export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;
export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type NewWorkoutExercise = typeof workoutExercises.$inferInsert;
export type WorkoutSet = typeof sets.$inferSelect;
export type NewWorkoutSet = typeof sets.$inferInsert;
