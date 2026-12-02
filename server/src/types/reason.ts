/**
 * A machine-readable explanation for a scheduling decision, e.g.
 * { code: "WEEKEND" } or { code: "HOLIDAY", params: { name: "Joulupäivä" } }.
 * Params reference ids, not names; the client turns reasons into Finnish text.
 */
export type Reason = {
  code: string;
  params?: Record<string, string | number>;
};
