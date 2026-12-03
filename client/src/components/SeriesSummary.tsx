import { useId } from "react";
import { formatDate, formatDuration, formatTimeRange } from "../format/dates";
import { addressOf, fullNameOf, nameOf } from "../format/names";
import { CustomerNotes } from "./CustomerNotes";
import { Field, FieldDescription, FieldLabel } from "./ui/field";
import { NativeSelect, NativeSelectOption } from "./ui/native-select";

import type { ReactNode } from "react";
import type { Cleaner, Customer, SeriesRequest } from "../types";

type SeriesSummaryProps = {
  request: SeriesRequest;
  customer: Customer;
  cleaners: Cleaner[];
  pickedTime: { date: string; startTime: string } | null;
  onMonthsChange: (months: number | null) => void;
};

const SERVICE_LENGTHS_MONTHS = Array.from(
  { length: 12 },
  (_, index) => index + 1,
);

// Regular contracts have no end date; the select needs a string for it
const UNTIL_FURTHER_NOTICE = "toistaiseksi";

const PICK_A_TIME = "Valitse aika kalenterista";

const SummaryItem = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-sm font-medium">{label}</span>
    <span className="rounded-lg border bg-muted/50 px-2.5 py-1.5 text-sm font-medium">
      {children}
    </span>
    {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
  </div>
);

// What will be saved: everything comes from the customer and the picked time, except the length of service
export const SeriesSummary = ({
  request,
  customer,
  cleaners,
  pickedTime,
  onMonthsChange,
}: SeriesSummaryProps) => {
  const monthsId = useId();

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-medium">Valittu siivous</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryItem label="Asiakas" hint={addressOf(customer)}>
          {fullNameOf(customer)} ({customer.area})
        </SummaryItem>
        <SummaryItem
          label="Vakiosiivooja"
          hint={
            pickedTime ? "Tallennus tekee hänestä vakiosiivoojan." : undefined
          }
        >
          {pickedTime
            ? nameOf(cleaners, request.preferredCleanerId)
            : PICK_A_TIME}
        </SummaryItem>
        <SummaryItem
          label="Asunnon koko"
          hint={`Arvioitu kesto: ${formatDuration(customer.estimatedDurationMin)}`}
        >
          {customer.squareMeters} m²
        </SummaryItem>
        <SummaryItem
          label="Ensimmäinen käynti"
          hint={
            pickedTime
              ? `Toistuu joka kuukauden ${request.dayOfMonth}. päivä.`
              : undefined
          }
        >
          {pickedTime
            ? `${formatDate(pickedTime.date)} klo ${formatTimeRange(pickedTime.startTime, request.durationMin)}`
            : PICK_A_TIME}
        </SummaryItem>
        <Field className="gap-1.5">
          <FieldLabel htmlFor={monthsId}>Palvelun kesto</FieldLabel>
          <NativeSelect
            id={monthsId}
            className="w-full"
            value={request.months ?? UNTIL_FURTHER_NOTICE}
            onChange={(event) =>
              onMonthsChange(
                event.target.value === UNTIL_FURTHER_NOTICE
                  ? null
                  : Number(event.target.value),
              )
            }
          >
            <NativeSelectOption value={UNTIL_FURTHER_NOTICE}>
              Toistaiseksi
            </NativeSelectOption>
            {SERVICE_LENGTHS_MONTHS.map((count) => (
              <NativeSelectOption key={count} value={count}>
                {count} kk
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldDescription className="text-xs">
            {request.months === null
              ? "Jatkuu irtisanomiseen asti; käynnit suunnitellaan vuosi eteenpäin."
              : "Montako kuukautta siivous toistuu."}
          </FieldDescription>
        </Field>
      </div>
      {customer.notes && <CustomerNotes notes={customer.notes} />}
    </div>
  );
};
