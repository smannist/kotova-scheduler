import { CircleAlert, CircleCheck } from "lucide-react";
import { visitCount } from "../format/summary";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

import type { SavedSeries } from "../hooks/useSeriesPlanner";

type SeriesStatusProps = {
  hasPreview: boolean;
  savedSeries: SavedSeries | null;
  errorMessage: string | null;
  isBusy: boolean;
};

// Mentions the list only when the plan added visits to it
const savedDetails = ({ unassignedCount }: SavedSeries) =>
  unassignedCount > 0
    ? `Asiakas löytyy nyt Asiakkaat-välilehdeltä. ${visitCount(unassignedCount)} ilman siivoojaa lisättiin Vaatii käsittelyä -listalle.`
    : "Asiakas löytyy nyt Asiakkaat-välilehdeltä. Kaikille käynneille löytyi siivooja.";

// Messages shown in the card itself; the preview has its own sheet
export const SeriesStatus = ({
  hasPreview,
  savedSeries,
  errorMessage,
  isBusy,
}: SeriesStatusProps) => {
  if (hasPreview) return null;

  return (
    <>
      {isBusy && (
        <p className="text-sm text-muted-foreground">Lasketaan käyntejä…</p>
      )}
      {errorMessage && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      {savedSeries && (
        <Alert
          className="animate-in border-primary/25 bg-primary/8 text-primary duration-300 fade-in-0 slide-in-from-top-1"
          role="status"
        >
          <CircleCheck />
          <AlertTitle>
            Tallennettu {visitCount(savedSeries.visitCount)}
          </AlertTitle>
          <AlertDescription className="text-primary/85">
            {savedDetails(savedSeries)}
          </AlertDescription>
        </Alert>
      )}
    </>
  );
};
