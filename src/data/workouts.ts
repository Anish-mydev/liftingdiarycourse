import "server-only";

import { TZDate } from "@date-fns/tz";
import { auth } from "@clerk/nextjs/server";
import { addDays, isValid, parseISO } from "date-fns";
import { io } from "next/cache";

import { db } from "@/db";

/**
 * The logged-in user's workouts performed on a calendar day (`yyyy-MM-dd`)
 * in the given IANA time zone. Returns [] if the date or time zone is invalid.
 */
export async function getWorkoutsByDate(date: string, timeZone: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const day = parseISO(date);
  if (!isValid(day)) return [];

  // TZDate reads the current time internally, which Next.js only allows at
  // request time.
  await io();
  const start = new TZDate(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    timeZone,
  );
  if (!isValid(start)) return [];
  const end = addDays(start, 1);

  return db.query.workouts.findMany({
    where: {
      userId,
      performedAt: {
        gte: new Date(start.getTime()),
        lt: new Date(end.getTime()),
      },
    },
    orderBy: { performedAt: "asc" },
    with: {
      workoutExercises: {
        orderBy: { position: "asc" },
        with: {
          // Global exercises and the user's own only.
          exercise: {
            where: { OR: [{ userId: { isNull: true } }, { userId }] },
          },
          sets: { orderBy: { setNumber: "asc" } },
        },
      },
    },
  });
}
