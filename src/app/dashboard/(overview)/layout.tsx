"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format, isValid, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

const getTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// The selected day lives in the URL (`?date=yyyy-MM-dd&tz=...`) so the page,
// a Server Component, can fetch that day's workouts.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const dateParam = searchParams.get("date");
  const timeZoneParam = searchParams.get("tz");
  const parsed = dateParam ? parseISO(dateParam) : undefined;
  const date = parsed && isValid(parsed) ? parsed : undefined;

  const getUrl = (day: Date) =>
    `${pathname}?${new URLSearchParams({
      date: format(day, "yyyy-MM-dd"),
      tz: getTimeZone(),
    })}`;

  // Only the browser knows the user's local date and time zone.
  useEffect(() => {
    const timeZone = getTimeZone();
    const current = dateParam ? parseISO(dateParam) : undefined;
    const hasDate = current !== undefined && isValid(current);
    if (hasDate && timeZoneParam === timeZone) return;

    const params = new URLSearchParams({
      date: format(hasDate ? current : new Date(), "yyyy-MM-dd"),
      tz: timeZone,
    });
    router.replace(`${pathname}?${params}`);
  }, [dateParam, timeZoneParam, pathname, router]);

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
                  setOpen(false);
                  startTransition(() => router.push(getUrl(selected)));
                }}
              />
            </PopoverContent>
          </Popover>
        ) : (
          <Skeleton className="h-8 w-44" />
        )}
      </div>

      {isPending ? <Skeleton className="h-40 w-full" /> : children}
    </main>
  );
}
