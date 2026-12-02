import { rankCleaners } from "./assignment";
import { buildHolidayMap, daysOfMonth, isWorkingDay } from "./dates";
import { addMinutes, toMinutes } from "./time";

import {
  checkAvailability,
  COMPANY_CLOSES,
  COMPANY_OPENS,
} from "./availability";

import type { AbsencePeriod, BookedVisit } from "./availability";
import type { SelectCleaner } from "../types";

const SLOT_STEP_MIN = 30;
const FEW_SLOTS_MAX = 2;

type DayStatus = "CLOSED" | "FREE" | "FEW" | "NONE";

// Start times every 30 min from opening, as long as the visit ends by closing
const candidateStartTimes = (durationMin: number) => {
  const startTimes: string[] = [];
  for (
    let time = COMPANY_OPENS;
    toMinutes(time) + durationMin <= toMinutes(COMPANY_CLOSES);
    time = addMinutes(time, SLOT_STEP_MIN)
  ) {
    startTimes.push(time);
  }
  return startTimes;
};

const statusForSlotCount = (slotCount: number): DayStatus => {
  if (slotCount === 0) return "NONE";
  return slotCount <= FEW_SLOTS_MAX ? "FEW" : "FREE";
};

/**
 * Free start times for each day of a month, each with the best free cleaner.
 * Only free times are returned, never why someone is busy or absent.
 */
export const findFreeSlots = ({
  month,
  area,
  durationMin,
  cleaners,
  visits,
  absences,
}: {
  month: string;
  area: string;
  durationMin: number;
  cleaners: SelectCleaner[];
  visits: BookedVisit[];
  absences: AbsencePeriod[];
}): {
  date: string;
  status: DayStatus;
  slots: { startTime: string; cleanerId: number }[];
}[] => {
  const holidays = buildHolidayMap([Number(month.slice(0, 4))]);
  const startTimes = candidateStartTimes(durationMin);

  return daysOfMonth(month).map((date) => {
    if (!isWorkingDay(date, holidays)) {
      return { date, status: "CLOSED", slots: [] };
    }

    const slots = startTimes.flatMap((startTime) => {
      const freeCleaners = cleaners.filter(
        (cleaner) =>
          checkAvailability({
            cleaner,
            date,
            startTime,
            durationMin,
            visits,
            absences,
          }).ok,
      );
      const [best] = rankCleaners({
        cleaners: freeCleaners,
        customerArea: area,
        date,
        visits,
      });
      return best ? [{ startTime, cleanerId: best.id }] : [];
    });

    return { date, status: statusForSlotCount(slots.length), slots };
  });
};
