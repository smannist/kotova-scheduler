import { useEffect, useState } from "react";
import { confirmSeries, previewSeries } from "../api/series";
import { DEMO_MONTHS } from "../demo";

import type { Customer, PreviewRow, SeriesRequest } from "../types";

// What the success message needs after confirming
export type SavedSeries = { visitCount: number; unassignedCount: number };

type PickedTime = { date: string; startTime: string };

const ERROR_MESSAGE = "Palvelin ei vastannut. Yritä uudelleen.";

const SAVED_MESSAGE_MS = 15_000;

// Filled in by selecting a customer and picking a time; no customer has id 0
const EMPTY_REQUEST: SeriesRequest = {
  customerId: 0,
  preferredCleanerId: 0,
  dayOfMonth: 1,
  startTime: "08:00",
  durationMin: 120,
  startMonth: DEMO_MONTHS[0]!,
  months: null, // reoccuring
};

// A new customer's plan: a time picked from the calendar, length of service, preview and confirm
export const useSeriesPlanner = (
  onConfirmed: (request: SeriesRequest) => void,
) => {
  const [request, setRequest] = useState(EMPTY_REQUEST);
  const [pickedTime, setPickedTime] = useState<PickedTime | null>(null);
  const [previewRows, setPreviewRows] = useState<PreviewRow[] | null>(null);
  const [savedSeries, setSavedSeries] = useState<SavedSeries | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // The saved message hides itself; a new save restarts the timer
  useEffect(() => {
    if (!savedSeries) return;
    const timer = setTimeout(() => setSavedSeries(null), SAVED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [savedSeries]);

  const clearResults = () => {
    setPreviewRows(null);
    setSavedSeries(null);
    setErrorMessage(null);
  };

  // Free times depend on the customer, so changing it means picking a time again
  const startOver = (changes: Partial<SeriesRequest> = {}) => {
    setRequest((current) => ({ ...current, ...changes }));
    setPickedTime(null);
    clearResults();
  };

  const runStep = async (step: () => Promise<void>) => {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await step();
    } catch {
      setErrorMessage(ERROR_MESSAGE);
    } finally {
      setIsBusy(false);
    }
  };

  // The visit length always comes from the size of the customer's home
  const selectCustomer = (customer: Customer) =>
    startOver({
      customerId: customer.id,
      durationMin: customer.estimatedDurationMin,
    });

  /**
   * The picked date starts the series, which repeats on the same day every month.
   * The picked time's cleaner becomes the customer's regular cleaner once saved.
   */
  const pickTime = (date: string, startTime: string, cleanerId: number) => {
    setRequest((current) => ({
      ...current,
      preferredCleanerId: cleanerId,
      startMonth: date.slice(0, 7),
      dayOfMonth: Number(date.slice(8)),
      startTime,
    }));
    setPickedTime({ date, startTime });
    clearResults();
  };

  // null = toistaiseksi
  const changeMonths = (months: number | null) => {
    setRequest((current) => ({ ...current, months }));
    clearResults();
  };

  // The preview opens only from its button, so the planner can check the summary first
  const showPreview = () =>
    void runStep(async () => {
      setPreviewRows(await previewSeries(request));
    });

  // Closing the preview keeps the picked time, so it can be opened again
  const closePreview = () => setPreviewRows(null);

  const reset = () => startOver(EMPTY_REQUEST);

  const confirm = () =>
    runStep(async () => {
      const { visits } = await confirmSeries(request);
      setPreviewRows(null);
      setPickedTime(null);
      setSavedSeries({
        visitCount: visits.length,
        unassignedCount: visits.filter((visit) => visit.status === "UNASSIGNED")
          .length,
      });
      onConfirmed(request);
    });

  return {
    request,
    pickedTime,
    previewRows,
    savedSeries,
    errorMessage,
    isBusy,
    selectCustomer,
    pickTime,
    changeMonths,
    closePreview,
    showPreview,
    confirm,
    reset,
  };
};
