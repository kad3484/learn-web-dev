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

const BUSY_SLOTS_VARIANTS = [
  ["10:00", "10:30", "18:30"],
  ["11:30", "14:00", "19:30"],
  ["10:00", "12:30", "15:00", "20:30"],
  ["11:00", "13:00", "17:00"],
  ["10:30", "14:00", "18:30", "19:30"],
];

export function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function compareDates(date1, date2) {
  const t1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate()).getTime();
  const t2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate()).getTime();
  if (t1 < t2) return -1;
  if (t1 > t2) return 1;
  return 0;
}

export function isDateSelectable(day, month, year, today) {
  const candidate = new Date(year, month, day);
  return compareDates(candidate, today) >= 0;
}

function getDiffDays(day, month, year, today) {
  const utcCandidate = Date.UTC(year, month, day);
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((utcCandidate - utcToday) / (1000 * 60 * 60 * 24));
}

export function isFullyBookedDate(day, month, year, today) {
  const diffDays = getDiffDays(day, month, year, today);
  if (diffDays <= 0) return false;
  return diffDays === 3 || (diffDays > 5 && (day + month) % 9 === 0);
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

export function getSlotsForDate(day, month, year, today) {
  const fullyBooked = isFullyBookedDate(day, month, year, today);
  const diffDays = getDiffDays(day, month, year, today);

  const busySet = new Set(
    fullyBooked
      ? TIME_GROUPS.flatMap((group) => group.times)
      : diffDays === 0
        ? BUSY_SLOTS_VARIANTS[0]
        : BUSY_SLOTS_VARIANTS[
            ((year * 31 + month * 17 + day) % (BUSY_SLOTS_VARIANTS.length - 1)) + 1
          ]
  );

  const slots = [];
  TIME_GROUPS.forEach((group) => {
    group.times.forEach((time) => {
      slots.push({
        period: group.key,
        time,
        available: !busySet.has(time),
      });
    });
  });

  return slots;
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
