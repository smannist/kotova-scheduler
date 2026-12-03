import { CalendarOff } from "lucide-react";
import { useId } from "react";
import { DEMO_MONTHS } from "../demo";
import { customerNameOf } from "../format/names";
import { Field, FieldLabel } from "./ui/field";
import { NativeSelect, NativeSelectOption } from "./ui/native-select";
import { SearchableSelect } from "./SearchableSelect";
import { SelectPrompt } from "./SelectPrompt";
import { VisitBadges } from "./VisitBadges";

import {
  formatDate,
  formatDateRange,
  formatMonth,
  formatTimeRange,
} from "../format/dates";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

import type { Cleaner, CleanerSchedule, Customer } from "../types";

type Absence = CleanerSchedule["absences"][number];

type ScheduleViewProps = {
  cleaners: Cleaner[];
  customers: Customer[];
  cleanerId: number | undefined;
  month: string;
  schedule: CleanerSchedule | undefined;
  hasFailed: boolean;
  onCleanerChange: (cleanerId: number) => void;
  onMonthChange: (month: string) => void;
};

const ABSENCE_LABELS: Record<Absence["type"], string> = {
  VACATION: "Loma",
  SICK: "Sairausloma",
  OTHER: "Poissa",
};

const ScheduleContent = ({
  schedule,
  customers,
}: {
  schedule: CleanerSchedule;
  customers: Customer[];
}) => (
  <>
    {schedule.absences.map((absence) => (
      <p
        key={absence.id}
        className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm shadow-hero/20"
      >
        <CalendarOff
          className="size-4 shrink-0 opacity-80"
          aria-hidden="true"
        />
        {ABSENCE_LABELS[absence.type]}{" "}
        {formatDateRange(absence.startDate, absence.endDate)}
      </p>
    ))}
    {schedule.visits.length === 0 ? (
      <p className="text-sm text-muted-foreground">Ei käyntejä tässä kuussa.</p>
    ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Päivä</TableHead>
            <TableHead>Klo</TableHead>
            <TableHead>Asiakas</TableHead>
            <TableHead>Tila</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedule.visits.map((visit) => (
            <TableRow key={visit.id}>
              <TableCell className="font-medium">
                {formatDate(visit.date)}
              </TableCell>
              <TableCell>
                {formatTimeRange(visit.startTime, visit.durationMin)}
              </TableCell>
              <TableCell>
                {customerNameOf(customers, visit.customerId)}
              </TableCell>
              <TableCell>
                <VisitBadges
                  status={visit.status}
                  isMoved={visit.originalDate !== null}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </>
);

export const ScheduleView = ({
  cleaners,
  customers,
  cleanerId,
  month,
  schedule,
  hasFailed,
  onCleanerChange,
  onMonthChange,
}: ScheduleViewProps) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Siivoojan käynnit ja poissaolot kuukausittain.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <SearchableSelect
          label="Siivooja"
          items={cleaners}
          selectedId={cleanerId}
          nameOf={(cleaner) => cleaner.name}
          detailOf={(cleaner) => cleaner.area}
          placeholder="Valitse siivooja"
          searchPlaceholder="Hae nimellä tai alueella…"
          emptyText="Ei siivoojia tällä haulla."
          onChange={(cleaner) => onCleanerChange(cleaner.id)}
        />
        <Field>
          <FieldLabel htmlFor={`${id}-month`}>Kuukausi</FieldLabel>
          <NativeSelect
            id={`${id}-month`}
            className="w-full"
            value={month}
            onChange={(event) => onMonthChange(event.target.value)}
          >
            {DEMO_MONTHS.map((option) => (
              <NativeSelectOption key={option} value={option}>
                {formatMonth(option)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {cleanerId === undefined ? (
        <SelectPrompt
          title="Valitse siivooja"
          description="Hae siivooja nimellä tai alueella, niin hänen käyntinsä ja poissaolonsa näkyvät tässä."
        />
      ) : (
        <>
          {hasFailed && (
            <p className="text-sm text-destructive">
              Aikataulua ei voitu ladata.
            </p>
          )}
          {!hasFailed && !schedule && (
            <p className="text-sm text-muted-foreground">Ladataan…</p>
          )}
          {!hasFailed && schedule && (
            <ScheduleContent schedule={schedule} customers={customers} />
          )}
        </>
      )}
    </div>
  );
};
