import { Eye, Plus } from "lucide-react";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { CustomerSelect } from "./CustomerSelect";
import { NewCustomerForm } from "./NewCustomerForm";
import { SeriesStatus } from "./SeriesStatus";
import { SeriesSummary } from "./SeriesSummary";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

import type { Cleaner, Customer } from "../types";
import type { useAvailabilityCalendar } from "../hooks/useAvailabilityCalendar";
import type { useNewCustomerForm } from "../hooks/useNewCustomerForm";
import type { useSeriesPlanner } from "../hooks/useSeriesPlanner";

type NewCustomerCardProps = {
  newCustomers: Customer[];
  customer: Customer | undefined;
  cleaners: Cleaner[];
  areas: string[];
  planner: ReturnType<typeof useSeriesPlanner>;
  calendar: ReturnType<typeof useAvailabilityCalendar>;
  customerForm: ReturnType<typeof useNewCustomerForm>;
};

// A customer without a plan yet: pick or add them, then a free time from the calendar
export const NewCustomerCard = ({
  newCustomers,
  customer,
  cleaners,
  areas,
  planner,
  calendar,
  customerForm,
}: NewCustomerCardProps) => (
  <Card>
    <CardHeader>
      <CardTitle className="text-lg font-bold text-primary">
        Uusi asiakas
      </CardTitle>
      <CardDescription>
        Lisää asiakas ja valitse hänelle vapaa aika kalenterista.
        Siivoussuunnitelman esikatselu näyttää jokaisen käynnin päivän ja
        siivoojan sekä syyn, jos jompikumpi muuttuu.
      </CardDescription>
    </CardHeader>
    <CardContent className="flex flex-col gap-6">
      <SeriesStatus
        hasPreview={planner.previewRows !== null}
        savedSeries={planner.savedSeries}
        errorMessage={planner.errorMessage}
        isBusy={planner.isBusy}
      />
      <div className="flex items-end gap-3">
        <div className="flex-1">
          {newCustomers.length > 0 ? (
            <CustomerSelect
              customers={newCustomers}
              customerId={customer?.id}
              onChange={planner.selectCustomer}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Ei suunnitelmaa odottavia asiakkaita.
            </p>
          )}
        </div>
        {!customerForm.isOpen && (
          <Button variant="outline" onClick={customerForm.open}>
            <Plus data-icon="inline-start" />
            Lisää asiakas
          </Button>
        )}
      </div>

      {customerForm.isOpen && (
        <NewCustomerForm form={customerForm} areas={areas} />
      )}

      {customer && (
        <>
          <Separator />
          <AvailabilityCalendar
            calendar={calendar}
            area={customer.area}
            durationMin={planner.request.durationMin}
            cleaners={cleaners}
            pickedTime={planner.pickedTime}
            onPick={planner.pickTime}
          />
          <Separator />
          <SeriesSummary
            request={planner.request}
            customer={customer}
            cleaners={cleaners}
            pickedTime={planner.pickedTime}
            onMonthsChange={planner.changeMonths}
          />
          {planner.pickedTime && !planner.previewRows && (
            <Button
              className="self-end"
              disabled={planner.isBusy}
              onClick={planner.showPreview}
            >
              <Eye data-icon="inline-start" />
              Näytä esikatselu
            </Button>
          )}
        </>
      )}
    </CardContent>
  </Card>
);
