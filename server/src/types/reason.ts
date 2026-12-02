/**
 * A machine-readable explanation for a scheduling decision.
 * People are referenced by id, not name; the client turns reasons into Finnish text.
 */
export type Reason =
  | { code: "WEEKEND"; params: { date: string } }
  | { code: "HOLIDAY"; params: { date: string; name: string } }
  | { code: "END_OF_MONTH_BACKWARD" };
