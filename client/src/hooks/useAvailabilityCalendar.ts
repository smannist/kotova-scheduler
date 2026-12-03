import { useEffect, useState } from "react";
import { fetchAvailability } from "../api/availability";
import { DEMO_MONTHS } from "../demo";

import type { AvailabilityDay } from "../types";

const FIRST_MONTH = DEMO_MONTHS[0]!;

// Free times per day for the whole area and the visit length, one month at a time
export const useAvailabilityCalendar = ({
  area,
  durationMin,
  version,
}: {
  area: string;
  durationMin: number;
  version: number;
}) => {
  const [month, setMonth] = useState(FIRST_MONTH);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<{
    key: string;
    days: AvailabilityDay[];
  }>();
  const [hasFailed, setHasFailed] = useState(false);

  const requestKey = [area, month, durationMin, version].join("|");

  useEffect(() => {
    // The area is unknown until the customers have loaded
    if (!area) return;

    // Ignores answers to older requests when the filters change quickly
    let isCurrent = true;

    fetchAvailability({ area, month, durationMin })
      .then((days) => {
        if (!isCurrent) return;
        setLoaded({ key: requestKey, days });
        setHasFailed(false);
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [area, month, durationMin, requestKey]);

  const monthIndex = DEMO_MONTHS.indexOf(month);
  const previousMonth = DEMO_MONTHS[monthIndex - 1];
  const nextMonth = DEMO_MONTHS[monthIndex + 1];

  const changeMonth = (newMonth: string) => {
    setMonth(newMonth);
    setSelectedDate(null);
  };

  return {
    month,
    days: loaded?.days,
    isLoading: loaded?.key !== requestKey,
    hasFailed,
    selectedDay: loaded?.days.find((day) => day.date === selectedDate),
    showPreviousMonth: previousMonth
      ? () => changeMonth(previousMonth)
      : undefined,
    showNextMonth: nextMonth ? () => changeMonth(nextMonth) : undefined,
    selectDate: setSelectedDate,
  };
};
