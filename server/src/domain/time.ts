// "09:30" is 570 minutes after midnight.
export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours! * 60 + minutes!;
};

// "09:00" + 180 is "12:00".
export const addMinutes = (time: string, minutes: number) => {
  const total = toMinutes(time) + minutes;
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  return `${hours}:${String(total % 60).padStart(2, "0")}`;
};
