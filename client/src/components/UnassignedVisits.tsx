import { CircleCheck } from "lucide-react";
import { formatDate, formatTimeRange } from "../format/dates";
import { customerNameOf } from "../format/names";
import { ReasonList } from "./ReasonList";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui/empty";

import type { Cleaner, Customer, Visit } from "../types";

type UnassignedVisitsProps = {
  visits: Visit[];
  customers: Customer[];
  cleaners: Cleaner[];
};

export const UnassignedVisits = ({
  visits,
  customers,
  cleaners,
}: UnassignedVisitsProps) => (
  <div className="flex flex-col gap-4">
    <p className="text-sm text-muted-foreground">
      Käynnit, joille ei löytynyt siivoojaa. Sovi asiakkaan kanssa uusi aika tai
      peru käynti.
    </p>
    {visits.length === 0 ? (
      <Empty className="border border-dashed p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleCheck />
          </EmptyMedia>
          <EmptyTitle>Kaikilla käynneillä on siivooja</EmptyTitle>
          <EmptyDescription>
            Kokeile: lisää asiakas Lauttasaareen (55 m²) ja valitse to 17.12.
            klo 16.00. Helmikuun käynti jää ilman siivoojaa.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    ) : (
      <ul className="flex flex-col gap-2">
        {visits.map((visit) => (
          <li
            key={visit.id}
            className="rounded-lg border border-l-4 border-l-unassigned p-3 text-sm"
          >
            <p className="font-medium">
              {formatDate(visit.date)} klo{" "}
              {formatTimeRange(visit.startTime, visit.durationMin)} ·{" "}
              {customerNameOf(customers, visit.customerId)}
            </p>
            <div className="mt-1 text-muted-foreground">
              <ReasonList reasons={visit.reasons} cleaners={cleaners} />
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);
