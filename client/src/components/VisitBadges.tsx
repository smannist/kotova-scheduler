import { RefreshCw, Smile, TriangleAlert } from "lucide-react";
import { Badge } from "./ui/badge";

import type { ReactNode } from "react";
import type { VisitStatus } from "../types";

type VisitBadgesProps = { status: VisitStatus; isMoved: boolean };

const Dot = () => (
  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
);

// Decide status icon
const STATUS_BADGES: Record<
  VisitStatus,
  { label: string; className: string; mark: ReactNode }
> = {
  OK: {
    label: "Vakio siivooja",
    className: "bg-primary/10 text-primary",
    mark: <Smile data-icon="inline-start" aria-hidden="true" />,
  },
  SUBSTITUTE: {
    label: "Sijainen",
    className: "bg-substitute-soft text-substitute",
    mark: <TriangleAlert data-icon="inline-start" aria-hidden="true" />,
  },
  UNASSIGNED: {
    label: "Ei siivoojaa",
    className: "bg-unassigned-soft text-unassigned",
    mark: <Dot />,
  },
};

export const VisitBadges = ({ status, isMoved }: VisitBadgesProps) => (
  <span className="inline-flex flex-wrap gap-1">
    <Badge className={STATUS_BADGES[status].className}>
      {STATUS_BADGES[status].mark}
      {STATUS_BADGES[status].label}
    </Badge>
    {isMoved && (
      <Badge className="bg-moved-soft text-moved">
        <RefreshCw data-icon="inline-start" aria-hidden="true" />
        Siirretty
      </Badge>
    )}
  </span>
);
