import { chooseCleaner } from "./assignment";
import { addMonths, format, parseISO } from "date-fns";

import {
  buildHolidayMap,
  shiftToWorkingDay,
  targetDateForMonth,
} from "./dates";

import type { AbsencePeriod, BookedVisit } from "./availability";
import type { Reason, SelectCleaner, SelectVisit } from "../types";

// "2026-12" and 3 prod, ["2026-12", "2027-01", "2027-02"]
const monthsFrom = (startMonth: string, months: number) =>
  Array.from({ length: months }, (_, i) =>
    format(addMonths(parseISO(`${startMonth}-01`), i), "yyyy-MM"),
  );

// One proposed visit per month: the target day of month, shifted to a working day
export const generateSeries = ({
  dayOfMonth,
  startTime,
  durationMin,
  startMonth,
  months,
  preferredCleaner,
  customerArea,
  cleaners,
  visits,
  absences,
}: {
  dayOfMonth: number;
  startTime: string;
  durationMin: number;
  startMonth: string;
  months: number;
  preferredCleaner: SelectCleaner;
  customerArea: string;
  cleaners: SelectCleaner[];
  visits: BookedVisit[];
  absences: AbsencePeriod[];
}): {
  originalDate: string | null;
  date: string;
  cleanerId: number | null;
  status: SelectVisit["status"];
  reasons: Reason[];
}[] => {
  const monthList = monthsFrom(startMonth, months);

  const years = [
    ...new Set(monthList.map((month) => Number(month.slice(0, 4)))),
  ];

  const holidays = buildHolidayMap(years);

  return monthList.map((month) => {
    const shifted = shiftToWorkingDay(
      targetDateForMonth(dayOfMonth, month),
      holidays,
    );

    const assignment = chooseCleaner({
      preferredCleaner,
      customerArea,
      cleaners,
      date: shifted.date,
      startTime,
      durationMin,
      visits,
      absences,
    });

    return {
      originalDate: shifted.originalDate,
      date: shifted.date,
      cleanerId: assignment.cleanerId,
      status: assignment.status,
      reasons: [...shifted.reasons, ...assignment.reasons],
    };
  });
};
