export const MONTHS_NOMINATIVE = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export const MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

export const MONTHS_SHORT = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export const DAYS_OF_WEEK = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const SERVICE_DURATION_MIN = 45;

export const TIME_GROUPS = [
  { key: "morning", title: "Утро", times: ["10:00", "10:30", "11:00", "11:30"] },
  { key: "day", title: "День", times: ["12:30", "13:00", "14:00", "15:00"] },
  { key: "evening", title: "Вечер", times: ["17:00", "18:30", "19:30", "20:30"] },
];

export function formatDateKey(day, month, year) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

export function compareDates(date1, date2) {
  const t1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate()).getTime();
  const t2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate()).getTime();
  if (t1 < t2) return -1;
  if (t1 > t2) return 1;
  return 0;
}

export function isDateSelectable(day, month, year, todayDate) {
  const candidate = new Date(year, month, day);
  return compareDates(candidate, todayDate) >= 0;
}

export function buildCalendarGrid(year, month) {
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = [];
  let currentWeek = new Array(firstDayOfWeek).fill(null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

export function formatEndTime(startTime, durationMinutes) {
  const [hours, minutes] = startTime.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const endMinutes = String(totalMinutes % 60).padStart(2, "0");
  return `${endHours}:${endMinutes}`;
}

export function formatFullDate(day, month, year) {
  const dateObj = new Date(year, month, day);
  const weekday = DAYS_OF_WEEK[dateObj.getDay()];
  return `${weekday}, ${day} ${MONTHS_GENITIVE[month]} ${year}`;
}
