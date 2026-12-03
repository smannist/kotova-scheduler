import { useId } from "react";
import { addressOf, nameOf } from "../format/names";
import { CustomerNotes } from "./CustomerNotes";
import { CustomerSelect } from "./CustomerSelect";
import { Field, FieldLabel } from "./ui/field";
import { NativeSelect, NativeSelectOption } from "./ui/native-select";
import { SelectPrompt } from "./SelectPrompt";
import { VisitBadges } from "./VisitBadges";

import {
  formatDate,
  formatDuration,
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

import type { Cleaner, Customer, CustomerVisit } from "../types";

type CustomerPlanProps = {
  customers: Customer[];
  cleaners: Cleaner[];
  customer: Customer | undefined;
  visits: CustomerVisit[] | undefined;
  month: string;
  hasFailed: boolean;
  onCustomerChange: (customer: Customer) => void;
  onMonthChange: (month: string) => void;
};

// "2027-01-18" -> "2027-01"
const monthOf = (isoDate: string) => isoDate.slice(0, 7);

// The months the customer has visits in, in date order
const visitMonthsOf = (visits: CustomerVisit[]) => [
  ...new Set(visits.map(({ date }) => monthOf(date))),
];

const Fact = ({
  label,
  value,
  isWide = false,
}: {
  label: string;
  value: string;
  isWide?: boolean;
}) => (
  <div className={isWide ? "col-span-full" : undefined}>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

const VisitTable = ({
  visits,
  cleaners,
}: {
  visits: CustomerVisit[];
  cleaners: Cleaner[];
}) => (
  <div className="rounded-lg border">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Päivä</TableHead>
          <TableHead>Klo</TableHead>
          <TableHead>Siivooja</TableHead>
          <TableHead>Tila</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {visits.map((visit) => (
          <TableRow key={visit.id}>
            <TableCell className="font-medium">
              {formatDate(visit.date)}
            </TableCell>
            <TableCell>
              {formatTimeRange(visit.startTime, visit.durationMin)}
            </TableCell>
            <TableCell>
              {visit.cleanerId ? nameOf(cleaners, visit.cleanerId) : "–"}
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
  </div>
);

const PlanDetails = ({
  customer,
  cleaners,
  visits,
  hasFailed,
}: {
  customer: Customer;
  cleaners: Cleaner[];
  visits: CustomerVisit[] | undefined;
  hasFailed: boolean;
}) => (
  <>
    <dl className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 text-sm sm:grid-cols-3">
      <Fact label="Osoite" value={addressOf(customer)} isWide />
      <Fact
        label="Vakiosiivooja"
        value={
          customer.regularCleanerId
            ? nameOf(cleaners, customer.regularCleanerId)
            : "–"
        }
      />
      <Fact label="Asunnon koko" value={`${customer.squareMeters} m²`} />
      <Fact
        label="Käynnin kesto"
        value={formatDuration(customer.estimatedDurationMin)}
      />
    </dl>
    {customer.notes && <CustomerNotes notes={customer.notes} />}

    {hasFailed && (
      <p className="text-sm text-destructive">Käyntejä ei voitu ladata.</p>
    )}
    {!hasFailed && !visits && (
      <p className="text-sm text-muted-foreground">Ladataan…</p>
    )}
    {visits?.length === 0 && (
      <p className="text-sm text-muted-foreground">Ei käyntejä.</p>
    )}
    {visits && visits.length > 0 && (
      <VisitTable visits={visits} cleaners={cleaners} />
    )}
  </>
);

const MonthSelect = ({
  months,
  month,
  onChange,
}: {
  months: string[];
  month: string | undefined;
  onChange: (month: string) => void;
}) => {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>Kuukausi</FieldLabel>
      <NativeSelect
        id={id}
        className="w-full"
        disabled={months.length === 0}
        value={month ?? ""}
        onChange={(event) => onChange(event.target.value)}
      >
        {months.length === 0 && (
          <NativeSelectOption value="">–</NativeSelectOption>
        )}
        {months.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {formatMonth(option)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
};

// Customers who already have a plan: read-only for now
export const CustomerPlan = ({
  customers,
  cleaners,
  customer,
  visits,
  month,
  hasFailed,
  onCustomerChange,
  onMonthChange,
}: CustomerPlanProps) => {
  // Only months with visits are offered; a month without any falls back to the first
  const visitMonths = visits ? visitMonthsOf(visits) : [];
  const shownMonth = visitMonths.includes(month) ? month : visitMonths[0];
  const monthVisits = visits?.filter(
    ({ date }) => monthOf(date) === shownMonth,
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Asiakkaat, joilla on jo suunnitelma. Muokkaus ei vielä kuulu demoon.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <CustomerSelect
          customers={customers}
          customerId={customer?.id}
          onChange={onCustomerChange}
        />
        <MonthSelect
          months={visitMonths}
          month={shownMonth}
          onChange={onMonthChange}
        />
      </div>
      {customer ? (
        <PlanDetails
          customer={customer}
          cleaners={cleaners}
          visits={monthVisits}
          hasFailed={hasFailed}
        />
      ) : (
        <SelectPrompt
          title="Valitse asiakas"
          description="Hae asiakas nimellä tai alueella, niin hänen tietonsa ja käyntinsä näkyvät tässä."
        />
      )}
    </div>
  );
};
