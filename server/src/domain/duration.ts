// A visit lasts from half an hour up to one working day
export const MIN_DURATION_MIN = 30;
export const MAX_DURATION_MIN = 480;

// Assumed pace of a regular home cleaning
const MINUTES_PER_M2 = 2;
const MIN_ESTIMATE_MIN = 120;
const ESTIMATE_STEP_MIN = 30;

// Suggested visit length for a home: 2 min per m², at least 2 h, rounded up to the next half hour
export const estimateDurationMin = (squareMeters: number) => {
  const roundedUp =
    Math.ceil((squareMeters * MINUTES_PER_M2) / ESTIMATE_STEP_MIN) *
    ESTIMATE_STEP_MIN;
  return Math.min(Math.max(roundedUp, MIN_ESTIMATE_MIN), MAX_DURATION_MIN);
};
