// Месяц 0-индексный: 0 = январь, 11 = декабрь
export const today = {
  day: 26,
  month: 11,
  year: 2026,
};

const SLOTS_SET_A = [
  { time: "10:00", available: false },
  { time: "10:30", available: false },
  { time: "11:00", available: true },
  { time: "11:30", available: true },
  { time: "12:30", available: true },
  { time: "13:00", available: true },
  { time: "14:00", available: true },
  { time: "15:00", available: true },
  { time: "17:00", available: true },
  { time: "18:30", available: false },
  { time: "19:30", available: true },
  { time: "20:30", available: true },
];

const SLOTS_SET_B = [
  { time: "10:00", available: true },
  { time: "10:30", available: true },
  { time: "11:00", available: true },
  { time: "11:30", available: false },
  { time: "12:30", available: true },
  { time: "13:00", available: false },
  { time: "14:00", available: false },
  { time: "15:00", available: true },
  { time: "17:00", available: true },
  { time: "18:30", available: true },
  { time: "19:30", available: false },
  { time: "20:30", available: false },
];

export function formatDateKey(day, month, year) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

export function getTodayData() {
  return { ...today };
}

export function getSlotsByDate(day, month, year) {
  const selectedSlots = day % 2 === 0 ? SLOTS_SET_A : SLOTS_SET_B;

  return {
    date: formatDateKey(day, month, year),
    slots: selectedSlots.map((slot) => ({ ...slot })),
  };
}
