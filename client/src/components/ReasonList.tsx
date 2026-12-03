import { reasonText } from "../format/reasons";

import type { Cleaner, PreviewRow } from "../types";

type ReasonListProps = { reasons: PreviewRow["reasons"]; cleaners: Cleaner[] };

export const ReasonList = ({ reasons, cleaners }: ReasonListProps) =>
  reasons.length === 0 ? (
    <span className="text-muted-foreground">–</span>
  ) : (
    <ul className="list-disc space-y-0.5 pl-4">
      {reasons.map((reason) => (
        <li key={reason.code}>{reasonText(reason, cleaners)}</li>
      ))}
    </ul>
  );
