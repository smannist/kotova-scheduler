import { cn } from "cn";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

import type { ReactNode } from "react";

const OVERVIEW_TABS = ["unassigned", "customers", "cleaners"] as const;

export type OverviewTab = (typeof OVERVIEW_TABS)[number];

type OverviewTabsProps = {
  tab: OverviewTab;
  unassignedCount: number;
  unassigned: ReactNode;
  customers: ReactNode;
  cleaners: ReactNode;
  onTabChange: (tab: OverviewTab) => void;
};

// Lists looked at one at a time; the unassigned count stays visible on its tab
// Outlined light tabs on the navy bar, so each looks clickable; the open tab is white.
// No transition, so the open tab switches the moment it is clicked
const TRIGGER_STYLE =
  "border-primary-foreground/30 text-primary-foreground/80 transition-none hover:text-primary-foreground/80 data-active:border-white data-active:text-primary data-active:hover:text-primary";

export const OverviewTabs = ({
  tab,
  unassignedCount,
  unassigned,
  customers,
  cleaners,
  onTabChange,
}: OverviewTabsProps) => (
  <Card>
    <CardContent>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          const nextTab = OVERVIEW_TABS.find(
            (overviewTab) => overviewTab === value,
          );
          if (nextTab) onTabChange(nextTab);
        }}
        className="gap-4"
      >
        <TabsList className="h-10 w-full gap-1 bg-primary">
          <TabsTrigger value="unassigned" className={TRIGGER_STYLE}>
            Vaatii käsittelyä
            {/* Solid red when visits wait, so it shows on the navy bar too */}
            <Badge
              variant="secondary"
              className={cn(
                "h-4.5 min-w-4.5 px-1",
                unassignedCount > 0 && "bg-unassigned text-white",
              )}
            >
              {unassignedCount}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="customers" className={TRIGGER_STYLE}>
            Asiakkaat
          </TabsTrigger>
          <TabsTrigger value="cleaners" className={TRIGGER_STYLE}>
            Siivoojat
          </TabsTrigger>
        </TabsList>
        <TabsContent value="unassigned">{unassigned}</TabsContent>
        <TabsContent value="customers">{customers}</TabsContent>
        <TabsContent value="cleaners">{cleaners}</TabsContent>
      </Tabs>
    </CardContent>
  </Card>
);
