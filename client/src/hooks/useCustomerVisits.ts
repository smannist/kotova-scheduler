import { useEffect, useState } from "react";
import { fetchCustomerVisits } from "../api/customers";

import type { CustomerVisit } from "../types";

// All visits of the picked customer, loaded only while 'isShown'; loads again
// when the customer or 'version' changes or the view is shown again
export const useCustomerVisits = (
  customerId: number | undefined,
  version: number,
  isShown: boolean,
) => {
  const [loaded, setLoaded] = useState<{
    customerId: number;
    visits: CustomerVisit[];
  }>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!isShown || customerId === undefined) return;

    // Ignores answers to older requests when the planner switches customer quickly
    let isCurrent = true;

    fetchCustomerVisits(customerId)
      .then((visits) => {
        if (!isCurrent) return;
        setLoaded({ customerId, visits });
        setHasFailed(false);
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [customerId, version, isShown]);

  return {
    visits:
      loaded && loaded.customerId === customerId ? loaded.visits : undefined,
    hasFailed,
  };
};
