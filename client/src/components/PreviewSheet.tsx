import { CircleAlert } from "lucide-react";
import { formatMonth, formatTimeRange } from "../format/dates";
import { summarizePreview } from "../format/summary";
import { PreviewTable } from "./PreviewTable";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";

import type { Cleaner, PreviewRow, SeriesRequest } from "../types";

type PreviewSheetProps = {
  rows: PreviewRow[] | null;
  request: SeriesRequest;
  customerArea: string;
  cleaners: Cleaner[];
  errorMessage: string | null;
  isBusy: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

// Slides in over the page when a time is picked, so the calendar stays where it was
export const PreviewSheet = ({
  rows,
  request,
  customerArea,
  cleaners,
  errorMessage,
  isBusy,
  onConfirm,
  onClose,
}: PreviewSheetProps) => (
  <Sheet open={rows !== null} onOpenChange={(open) => !open && onClose()}>
    <SheetContent className="w-full data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
      <SheetHeader className="border-b pr-12">
        <SheetTitle className="text-lg font-bold text-primary">
          Siivoussuunnitelman esikatselu
        </SheetTitle>
        <SheetDescription>
          Joka kuukauden {request.dayOfMonth}. päivä klo{" "}
          {formatTimeRange(request.startTime, request.durationMin)},{" "}
          {request.months === null
            ? `toistaiseksi alkaen ${formatMonth(request.startMonth)}. Käynnit on suunniteltu ${rows?.length ?? 0} kk eteenpäin.`
            : `${request.months} kk alkaen ${formatMonth(request.startMonth)}.`}
        </SheetDescription>
      </SheetHeader>

      {rows && (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <p className="rounded-lg bg-muted px-3 py-2 text-sm font-medium">
            {summarizePreview(rows)}
          </p>
          <PreviewTable
            rows={rows}
            customerArea={customerArea}
            cleaners={cleaners}
          />
        </div>
      )}

      <SheetFooter className="border-t">
        {errorMessage && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            {rows?.some((row) => row.status === "UNASSIGNED")
              ? "Käynnit ilman siivoojaa tallentuvat listalle Vaatii käsittelyä."
              : "Tarkista käynnit ennen tallennusta."}
          </span>
          <Button size="lg" disabled={isBusy} onClick={onConfirm}>
            {isBusy ? "Tallennetaan…" : "Vahvista ja tallenna"}
          </Button>
        </div>
      </SheetFooter>
    </SheetContent>
  </Sheet>
);
