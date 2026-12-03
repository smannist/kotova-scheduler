import { cn } from "cn";
import { formatDate, formatDateWithYear } from "../format/dates";
import { nameOf } from "../format/names";
import { ReasonList } from "./ReasonList";
import { VisitBadges } from "./VisitBadges";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

import type { Cleaner, PreviewRow, VisitStatus } from "../types";

type PreviewTableProps = {
  rows: PreviewRow[];
  customerArea: string;
  cleaners: Cleaner[];
};

// A coloured edge marks the rows that need a second look
const ROW_EDGES: Record<VisitStatus, string> = {
  OK: "",
  SUBSTITUTE: "shadow-[inset_3px_0] shadow-substitute",
  UNASSIGNED: "shadow-[inset_3px_0] shadow-unassigned",
};

const ROW_TINTS: Record<VisitStatus, string> = {
  OK: "",
  SUBSTITUTE: "bg-substitute-soft/60 hover:bg-substitute-soft",
  UNASSIGNED: "",
};

// "Sama alue" when a substitute works in the customer's area, otherwise their area
const areaNote = (
  cleaners: Cleaner[],
  cleanerId: number | null,
  customerArea: string,
) => {
  const area = cleaners.find(({ id }) => id === cleanerId)?.area;
  return area === customerArea ? "Sama alue" : `Alue: ${area}`;
};

export const PreviewTable = ({
  rows,
  customerArea,
  cleaners,
}: PreviewTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Päivä</TableHead>
        <TableHead>Siivooja</TableHead>
        <TableHead>Tila</TableHead>
        <TableHead>Syy</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows.map((row) => (
        <TableRow
          key={row.date}
          className={cn("align-top", ROW_TINTS[row.status])}
        >
          <TableCell className={cn("align-top", ROW_EDGES[row.status])}>
            <span className="block font-medium">
              {formatDateWithYear(row.date)}
            </span>
            {row.originalDate && (
              <span className="block text-xs text-muted-foreground">
                alun perin {formatDate(row.originalDate)}
              </span>
            )}
          </TableCell>
          <TableCell className="align-top">
            {nameOf(cleaners, row.cleanerId)}
            {row.status === "SUBSTITUTE" && (
              <span className="block text-xs text-muted-foreground">
                {areaNote(cleaners, row.cleanerId, customerArea)}
              </span>
            )}
          </TableCell>
          <TableCell className="align-top">
            <VisitBadges
              status={row.status}
              isMoved={row.originalDate !== null}
            />
          </TableCell>
          <TableCell className="align-top whitespace-normal">
            <ReasonList reasons={row.reasons} cleaners={cleaners} />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
