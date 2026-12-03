import { formatDate, formatDateRange, formatTime } from "./dates";
import { nameOf } from "./names";

import type { Cleaner, PreviewRow } from "../types";

type Reason = PreviewRow["reasons"][number];
type AbsenceType = Extract<Reason, { code: "ABSENT" }>["params"]["type"];

const ABSENCE_TEXT: Record<AbsenceType, string> = {
  VACATION: "lomalla",
  SICK: "sairauslomalla",
  OTHER: "poissa",
};

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

// One reason as a Finnish sentence, e.g. "Anna Virtanen on lomalla 11.1.–22.1."
export const reasonText = (reason: Reason, cleaners: Cleaner[]): string => {
  switch (reason.code) {
    case "WEEKEND":
      return `${capitalize(formatDate(reason.params.date))} on viikonloppu`;
    case "HOLIDAY":
      return `${capitalize(formatDate(reason.params.date))} on ${reason.params.name}, ei siivouksia`;
    case "END_OF_MONTH_BACKWARD":
      return "Kuukauden lopussa ei ollut enää arkipäivää, joten käynti aikaistettiin";
    case "NOT_WORKING_DAY":
      return `${nameOf(cleaners, reason.params.cleanerId)} ei ole töissä ${formatDate(reason.params.date)}`;
    case "OUTSIDE_HOURS":
      return `${nameOf(cleaners, reason.params.cleanerId)} työskentelee vain klo ${formatTime(reason.params.workStart)}–${formatTime(reason.params.workEnd)}`;
    case "ABSENT":
      return `${nameOf(cleaners, reason.params.cleanerId)} on ${ABSENCE_TEXT[reason.params.type]} ${formatDateRange(reason.params.startDate, reason.params.endDate)}`;
    case "OVERLAP":
      return `${nameOf(cleaners, reason.params.cleanerId)} on toisella käynnillä klo ${formatTime(reason.params.startTime)}–${formatTime(reason.params.endTime)}`;
  }
};
