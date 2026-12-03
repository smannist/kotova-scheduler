import { useEffect, useState } from "react";
import { fetchCleaners } from "../api/cleaners";
import { fetchCustomers } from "../api/customers";
import { fetchUnassignedVisits } from "../api/visits";

import type { Cleaner, Customer, Visit } from "../types";

type PlannerData = {
  cleaners: Cleaner[];
  customers: Customer[];
  unassignedVisits: Visit[];
};

const fetchPlannerData = async (): Promise<PlannerData> => {
  const [cleaners, customers, unassignedVisits] = await Promise.all([
    fetchCleaners(),
    fetchCustomers(),
    fetchUnassignedVisits(),
  ]);
  return { cleaners, customers, unassignedVisits };
};

// Cleaners, customers and the unassigned queue; loads again when 'version' changes
export const usePlannerData = (version: number) => {
  const [data, setData] = useState<PlannerData>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    fetchPlannerData()
      .then((loaded) => {
        if (!isCurrent) return;
        setData(loaded);
        setHasFailed(false);
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [version]);

  return { data, hasFailed };
};
