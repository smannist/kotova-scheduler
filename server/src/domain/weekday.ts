export const Weekday = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
} as const;

/** `1 | 2 | 3 | 4 | 5 | 6 | 7` */
export type Weekday = (typeof Weekday)[keyof typeof Weekday];

export const MON_TO_FRI: Weekday[] = [
  Weekday.Mon,
  Weekday.Tue,
  Weekday.Wed,
  Weekday.Thu,
  Weekday.Fri,
];
