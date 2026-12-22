"use client";

import { useState, useSyncExternalStore } from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon, DumbbellIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Placeholder data until data fetching is added. Shown for today only.
// A null weight means bodyweight.
type PlaceholderWorkout = {
  id: string;
  name: string;
  exercises: {
    name: string;
    sets: { weight: number | null; reps: number }[];
  }[];
};

const PLACEHOLDER_WORKOUTS: PlaceholderWorkout[] = [
  {
    id: "1",
    name: "Push Day",
    exercises: [
      {
        name: "Bench Press",
        sets: [
          { weight: 135, reps: 10 },
          { weight: 155, reps: 8 },
          { weight: 175, reps: 5 },
        ],
      },
      {
        name: "Overhead Press",
        sets: [
          { weight: 95, reps: 8 },
          { weight: 95, reps: 8 },
          { weight: 95, reps: 7 },
        ],
      },
    ],
  },
  {
    id: "2",
    name: "Core Finisher",
    exercises: [
      {
        name: "Hanging Leg Raise",
        sets: [
          { weight: null, reps: 15 },
          { weight: null, reps: 12 },
        ],
      },
    ],
  },
];

const subscribe = () => () => {};
const getToday = () => format(new Date(), "yyyy-MM-dd");
// The server doesn't know the user's local date, so it renders a skeleton.
const getServerToday = () => null;

export default function DashboardPage() {
  const today = useSyncExternalStore(subscribe, getToday, getServerToday);
  const [pickedDate, setPickedDate] = useState<Date>();
  const [open, setOpen] = useState(false);

  const date = pickedDate ?? (today ? parseISO(today) : undefined);
  const workouts =
    date && format(date, "yyyy-MM-dd") === today ? PLACEHOLDER_WORKOUTS : [];

  const exercises = workouts.flatMap((workout) => workout.exercises);
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const volume = sets.reduce(
    (total, set) => total + (set.weight ?? 0) * set.reps,
    0,
  );
  const summary = [
    { label: "Exercises", value: exercises.length },
    { label: "Sets", value: sets.length },
    { label: "Volume", value: `${volume.toLocaleString("en-US")} lbs` },
  ];

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
        {date ? (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={<Button variant="outline" className="w-44 justify-start" />}
            >
              <CalendarIcon data-icon="inline-start" />
              {format(date, "do MMM yyyy")}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                required
                selected={date}
                defaultMonth={date}
                onSelect={(selected) => {
                  setPickedDate(selected);
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        ) : (
          <Skeleton className="h-8 w-44" />
        )}
      </div>

      <section className="flex flex-col gap-4">
        {!date ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <>
            <h2 className="text-muted-foreground text-sm">
              Workouts on {format(date, "do MMM yyyy")}
            </h2>
            {workouts.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <DumbbellIcon />
                  </EmptyMedia>
                  <EmptyTitle>No workouts logged</EmptyTitle>
                  <EmptyDescription>
                    Nothing was logged on this date.
                  </EmptyDescription>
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
                      <CardTitle>{workout.name}</CardTitle>
                      <CardAction>
                        <Badge variant="secondary">
                          {workout.exercises.length}{" "}
                          {workout.exercises.length === 1
                            ? "exercise"
                            : "exercises"}
                        </Badge>
                      </CardAction>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      {workout.exercises.map((exercise) => (
                        <div key={exercise.name} className="flex flex-col gap-1">
                          <h3 className="font-medium">{exercise.name}</h3>
                          <Table className="table-fixed tabular-nums">
                            <TableHeader>
                              <TableRow>
                                <TableHead>Set</TableHead>
                                <TableHead>Weight</TableHead>
                                <TableHead className="text-right">
                                  Reps
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {exercise.sets.map((set, index) => (
                                <TableRow key={index}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>
                                    {set.weight === null
                                      ? "Bodyweight"
                                      : `${set.weight} lbs`}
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
          </>
        )}
      </section>
    </main>
  );
}
