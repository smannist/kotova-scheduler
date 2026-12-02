import type { SelectAbsence } from "./entities";

/**
 * A machine-readable explanation for a scheduling decision.
 * People are referenced by id, not name; the client turns reasons into Finnish text.
 */
export type Reason =
  | { code: "WEEKEND"; params: { date: string } }
  | { code: "HOLIDAY"; params: { date: string; name: string } }
  | { code: "END_OF_MONTH_BACKWARD" }
  | { code: "NOT_WORKING_DAY"; params: { cleanerId: number; date: string } }
  | {
      code: "OUTSIDE_HOURS";
      params: { cleanerId: number; workStart: string; workEnd: string };
    }
  | {
      code: "ABSENT";
      params: {
        cleanerId: number;
        type: SelectAbsence["type"];
        startDate: string;
        endDate: string;
      };
    }
  | {
      code: "OVERLAP";
      params: {
        cleanerId: number;
        date: string;
        startTime: string;
        endTime: string;
      };
    };
