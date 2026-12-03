import { useEffect, useState } from "react";
import { fetchCleanerSchedule } from "../api/cleaners";

import type { CleanerSchedule } from "../types";

// The picked cleaner's visits and absences in a month, loaded only while
// 'isShown'; loads again when any argument changes
export const useCleanerSchedule = (
  cleanerId: number | undefined,
  month: string,
  version: number,
  isShown: boolean,
) => {
  const [schedule, setSchedule] = useState<CleanerSchedule>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!isShown || cleanerId === undefined) return;

    // Ignores answers to older requests when the planner switches cleaner or month quickly
    let isCurrent = true;

    fetchCleanerSchedule(cleanerId, month)
      .then((loaded) => {
        if (!isCurrent) return;
        setSchedule(loaded);
        setHasFailed(false);
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [cleanerId, month, version, isShown]);

  return { schedule, hasFailed };
};
