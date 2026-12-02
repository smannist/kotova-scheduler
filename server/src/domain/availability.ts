import { addMinutes, toMinutes } from "./time";
import { weekdayOf } from "./weekday";

import type {
  Reason,
  SelectAbsence,
  SelectCleaner,
  SelectVisit,
} from "../types";

export const COMPANY_OPENS = "08:00";
export const COMPANY_CLOSES = "18:00";
export const TRAVEL_BUFFER_MIN = 30;

export type BookedVisit = Pick<
  SelectVisit,
  "cleanerId" | "date" | "startTime" | "durationMin"
>;

export type AbsencePeriod = Pick<
  SelectAbsence,
  "cleanerId" | "startDate" | "endDate" | "type"
>;

const findAbsence = (
  absences: AbsencePeriod[],
  cleanerId: number,
  date: string,
) =>
  absences.find(
    (absence) =>
      absence.cleanerId === cleanerId &&
      absence.startDate <= date &&
      date <= absence.endDate,
  );

/** A visit of the same cleaner that day closer than the travel buffer. */
const findConflictingVisit = (
  visits: BookedVisit[],
  cleanerId: number,
  date: string,
  start: number,
  end: number,
) =>
  visits.find((visit) => {
    if (visit.cleanerId !== cleanerId || visit.date !== date) return false;
    const visitStart = toMinutes(visit.startTime);
    const visitEnd = visitStart + visit.durationMin;
    return (
      start < visitEnd + TRAVEL_BUFFER_MIN &&
      visitStart < end + TRAVEL_BUFFER_MIN
    );
  });

/**
 * Whether a cleaner can take a visit. Checks in order: working day, working
 * hours (within company hours), absences, overlap with other visits.
 * The first failing check is returned as the reason.
 */
export const checkAvailability = ({
  cleaner,
  date,
  startTime,
  durationMin,
  visits,
  absences,
}: {
  cleaner: SelectCleaner;
  date: string;
  startTime: string;
  durationMin: number;
  visits: BookedVisit[];
  absences: AbsencePeriod[];
}): { ok: true } | { ok: false; reason: Reason } => {
  const cleanerId = cleaner.id;

  if (!cleaner.workDays.includes(weekdayOf(date))) {
    return {
      ok: false,
      reason: { code: "NOT_WORKING_DAY", params: { cleanerId, date } },
    };
  }

  const workStart =
    cleaner.workStart > COMPANY_OPENS ? cleaner.workStart : COMPANY_OPENS;
  const workEnd =
    cleaner.workEnd < COMPANY_CLOSES ? cleaner.workEnd : COMPANY_CLOSES;
  const start = toMinutes(startTime);
  const end = start + durationMin;

  if (start < toMinutes(workStart) || end > toMinutes(workEnd)) {
    return {
      ok: false,
      reason: {
        code: "OUTSIDE_HOURS",
        params: { cleanerId, workStart, workEnd },
      },
    };
  }

  const absence = findAbsence(absences, cleanerId, date);
  if (absence) {
    const { type, startDate, endDate } = absence;
    return {
      ok: false,
      reason: {
        code: "ABSENT",
        params: { cleanerId, type, startDate, endDate },
      },
    };
  }

  const conflict = findConflictingVisit(visits, cleanerId, date, start, end);
  if (conflict) {
    return {
      ok: false,
      reason: {
        code: "OVERLAP",
        params: {
          cleanerId,
          date,
          startTime: conflict.startTime,
          endTime: addMinutes(conflict.startTime, conflict.durationMin),
        },
      },
    };
  }

  return { ok: true };
};
