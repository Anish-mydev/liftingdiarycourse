import { auth } from "@clerk/nextjs/server";
import { format, parseISO } from "date-fns";
import { DumbbellIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getWorkoutsByDate } from "@/data/workouts";

const LBS_PER_KG = 2.20462262;

// Weights are stored in kg; null means bodyweight.
const toLbs = (weightKg: string | null) =>
  weightKg === null
    ? null
    : Math.round(Number(weightKg) * LBS_PER_KG * 10) / 10;

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const { date, tz } = await searchParams;
  // The layout adds these to the URL once it knows the user's local date.
  if (typeof date !== "string" || typeof tz !== "string") {
    return <Skeleton className="h-40 w-full" />;
  }

  const day = parseISO(date);
  if (Number.isNaN(day.getTime())) {
    return <Skeleton className="h-40 w-full" />;
  }

  const workouts = await getWorkoutsByDate(date, tz);

  const exercises = workouts.flatMap((workout) => workout.workoutExercises);
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const volume = sets.reduce(
    (total, set) => total + (toLbs(set.weightKg) ?? 0) * set.reps,
    0,
  );
  const summary = [
    { label: "Exercises", value: exercises.length },
    { label: "Sets", value: sets.length },
    {
      label: "Volume",
      value: `${Math.round(volume).toLocaleString("en-US")} lbs`,
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-muted-foreground text-sm">
        Workouts on {format(day, "do MMM yyyy")}
      </h2>
      {workouts.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <DumbbellIcon />
            </EmptyMedia>
            <EmptyTitle>No workouts logged</EmptyTitle>
            <EmptyDescription>Nothing was logged on this date.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4">
            {summary.map((item) => (
              <Card key={item.label}>
                <CardHeader>
                  <CardDescription>{item.label}</CardDescription>
                  <CardTitle className="text-xl tabular-nums">
                    {item.value}
                  </CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>
          {workouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <CardTitle>{workout.name ?? "Workout"}</CardTitle>
                <CardAction>
                  <Badge variant="secondary">
                    {workout.workoutExercises.length}{" "}
                    {workout.workoutExercises.length === 1
                      ? "exercise"
                      : "exercises"}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {workout.workoutExercises.map((entry) => (
                  <div key={entry.id} className="flex flex-col gap-1">
                    <h3 className="font-medium">{entry.exercise?.name}</h3>
                    <Table className="table-fixed tabular-nums">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Set</TableHead>
                          <TableHead>Weight</TableHead>
                          <TableHead className="text-right">Reps</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {entry.sets.map((set) => (
                          <TableRow key={set.id}>
                            <TableCell>{set.setNumber}</TableCell>
                            <TableCell>
                              {set.weightKg === null
                                ? "Bodyweight"
                                : `${toLbs(set.weightKg)} lbs`}
                            </TableCell>
                            <TableCell className="text-right">
                              {set.reps}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </>
      )}
    </section>
  );
}
