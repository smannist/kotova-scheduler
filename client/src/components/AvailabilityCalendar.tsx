import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { nameOf } from "../format/names";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

import {
  formatDate,
  formatDuration,
  formatMonth,
  formatTime,
  weekdayIndex,
} from "../format/dates";

import type { AvailabilityDay, Cleaner, DayStatus } from "../types";
import type { useAvailabilityCalendar } from "../hooks/useAvailabilityCalendar";

type AvailabilityCalendarProps = {
  calendar: ReturnType<typeof useAvailabilityCalendar>;
  area: string;
  durationMin: number;
  cleaners: Cleaner[];
  pickedTime: { date: string; startTime: string } | null;
  onPick: (date: string, startTime: string, cleanerId: number) => void;
};

const WEEKDAYS = ["ma", "ti", "ke", "to", "pe", "la", "su"];

const DAY_STYLES: Record<DayStatus, string> = {
  FREE: "bg-ok-soft text-ok hover:ring-2 hover:ring-ok/40",
  FEW: "bg-substitute-soft text-substitute hover:ring-2 hover:ring-substitute/40",
  NONE: "bg-muted text-muted-foreground",
  CLOSED: "border border-dashed border-primary/35 text-closed",
};

const LEGEND = [
  { label: "Vapaita aikoja", className: "bg-ok-soft ring-1 ring-ok/30" },
  {
    label: "1–2 aikaa",
    className: "bg-substitute-soft ring-1 ring-substitute/30",
  },
  { label: "Täynnä", className: "bg-muted ring-1 ring-border" },
  { label: "Suljettu", className: "border border-dashed border-primary/50" },
];

const isWeekend = (date: string) => weekdayIndex(date) >= 5;

// Short text under the day number: "6 aikaa", "Täynnä", "Suljettu" (weekends stay empty)
const dayLabel = ({ date, status, slots }: AvailabilityDay) => {
  if (status === "CLOSED") return isWeekend(date) ? "" : "Suljettu";
  if (status === "NONE") return "Täynnä";
  return slots.length === 1 ? "1 aika" : `${slots.length} aikaa`;
};

const DayCell = ({
  day,
  isSelected,
  onSelect,
}: {
  day: AvailabilityDay;
  isSelected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    className={cn(
      "flex min-h-11 flex-col items-start justify-between rounded-lg p-1.5 text-left transition-shadow disabled:cursor-default sm:min-h-14",
      DAY_STYLES[day.status],
      isSelected && "ring-2 ring-primary hover:ring-primary",
    )}
    aria-pressed={isSelected}
    aria-label={`${formatDate(day.date)}: ${dayLabel(day) || "suljettu"}`}
    disabled={day.slots.length === 0}
    onClick={onSelect}
  >
    <span className="text-sm font-semibold">{Number(day.date.slice(8))}</span>
    <span className="hidden text-[0.68rem] leading-tight font-medium sm:block">
      {dayLabel(day)}
    </span>
  </button>
);

// Right of the calendar on wide cards, below it on narrow ones
const FreeTimes = ({
  day,
  cleaners,
  pickedStartTime,
  onPick,
}: {
  day: AvailabilityDay | undefined;
  cleaners: Cleaner[];
  pickedStartTime: string | undefined;
  onPick: (date: string, startTime: string, cleanerId: number) => void;
}) => (
  <div className="flex flex-col gap-3 border-t pt-4 @2xl:border-t-0 @2xl:border-l @2xl:pt-0 @2xl:pl-6">
    {day ? (
      <>
        <div>
          <h4 className="font-medium capitalize">{formatDate(day.date)}</h4>
          <p className="text-xs text-muted-foreground">
            {dayLabel(day)}, valitse aloitusaika
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2 @2xl:max-h-96 @2xl:overflow-y-auto @2xl:pr-1">
          {day.slots.map((freeTime) => {
            const isPicked = freeTime.startTime === pickedStartTime;
            return (
              <button
                key={freeTime.startTime}
                type="button"
                className={cn(
                  "flex flex-col rounded-lg border border-primary/15 bg-surface px-3 py-2 text-left shadow-xs shadow-hero/5 transition-colors hover:border-primary hover:bg-primary/5",
                  isPicked &&
                    "border-primary bg-primary text-primary-foreground hover:bg-primary",
                )}
                aria-pressed={isPicked}
                onClick={() =>
                  onPick(day.date, freeTime.startTime, freeTime.cleanerId)
                }
              >
                <span className="font-semibold">
                  {formatTime(freeTime.startTime)}
                </span>
                <span
                  className={cn(
                    "truncate text-xs",
                    isPicked
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground",
                  )}
                >
                  {nameOf(cleaners, freeTime.cleanerId)}
                </span>
              </button>
            );
          })}
        </div>
      </>
    ) : (
      <p className="text-sm text-muted-foreground @2xl:pt-10">
        Valitse päivä kalenterista, niin sen vapaat ajat näkyvät tässä.
      </p>
    )}
  </div>
);

const Legend = () => (
  <ul
    className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
    aria-label="Selite"
  >
    {LEGEND.map(({ label, className }) => (
      <li key={label} className="flex items-center gap-1.5">
        <span className={cn("size-3 rounded-sm", className)} />
        {label}
      </li>
    ))}
  </ul>
);

export const AvailabilityCalendar = ({
  calendar,
  area,
  durationMin,
  cleaners,
  pickedTime,
  onPick,
}: AvailabilityCalendarProps) => {
  const firstDate = calendar.days?.[0]?.date;

  return (
    <div className="@container flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">Vapaat ajat</h3>
          <p className="text-sm text-muted-foreground">
            Jokaisella ajalla on alueen ensisijainen vapaa siivooja. Valitun
            ajan siivoojasta tulee asiakkaan vakiosiivooja.
          </p>
        </div>
        <Badge variant="secondary">
          {area} · {formatDuration(durationMin)}
        </Badge>
      </div>

      {calendar.hasFailed && (
        <p className="text-sm text-destructive">
          Vapaita aikoja ei voitu ladata.
        </p>
      )}

      <div className="grid gap-6 @2xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Edellinen kuukausi"
              disabled={!calendar.showPreviousMonth}
              onClick={calendar.showPreviousMonth}
            >
              <ChevronLeft />
            </Button>
            <span className="font-semibold capitalize">
              {formatMonth(calendar.month)}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Seuraava kuukausi"
              disabled={!calendar.showNextMonth}
              onClick={calendar.showNextMonth}
            >
              <ChevronRight />
            </Button>
          </div>

          <div
            className={cn(
              "grid grid-cols-7 gap-1.5 transition-opacity",
              calendar.isLoading && "opacity-50",
            )}
            aria-busy={calendar.isLoading}
          >
            {WEEKDAYS.map((weekday) => (
              <span
                key={weekday}
                className="pb-1 text-center text-xs font-medium text-muted-foreground uppercase"
              >
                {weekday}
              </span>
            ))}
            {firstDate &&
              Array.from({ length: weekdayIndex(firstDate) }, (_, index) => (
                <span key={`empty-${index}`} />
              ))}
            {calendar.days?.map((day) => (
              <DayCell
                key={day.date}
                day={day}
                isSelected={calendar.selectedDay?.date === day.date}
                onSelect={() => calendar.selectDate(day.date)}
              />
            ))}
          </div>

          <Legend />
        </div>

        <FreeTimes
          day={calendar.selectedDay}
          cleaners={cleaners}
          pickedStartTime={
            pickedTime && pickedTime.date === calendar.selectedDay?.date
              ? pickedTime.startTime
              : undefined
          }
          onPick={onPick}
        />
      </div>
    </div>
  );
};
