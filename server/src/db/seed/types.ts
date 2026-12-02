export type SeedVisit = {
  cleanerId: number;
  customerId: number;
  date: string;
  startTime: string;
  durationMin: number;
};

export type SeedWeeklyVisit = Omit<SeedVisit, "date"> & {
  firstDate: string;
  lastDate: string;
};
