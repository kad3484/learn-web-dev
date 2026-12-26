// ============================================================
// 1. ДАННЫЕ И КОНСТАНТЫ
// ============================================================

const MONTHS_NOMINATIVE = [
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

const MONTHS_GENITIVE = [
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

const MONTHS_SHORT = [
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

const DAYS_OF_WEEK = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

const SERVICE_DURATION_MIN = 45;

const TIME_GROUPS = [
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

const now = new Date();
const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// ============================================================
// 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ============================================================

const state = {
  currentMonth: TODAY.getMonth(),
  currentYear: TODAY.getFullYear(),
  selectedDay: TODAY.getDate(),
  selectedMonth: TODAY.getMonth(),
  selectedYear: TODAY.getFullYear(),
  selectedTime: null,
  slots: [],
};

// ============================================================
// 3. ЧИСТЫЕ ФУНКЦИИ
// ============================================================

function compareDates(date1, date2) {
  const t1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate()).getTime();
  const t2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate()).getTime();
  if (t1 < t2) return -1;
  if (t1 > t2) return 1;
  return 0;
}

function isDateSelectable(day, month, year, today) {
  const candidate = new Date(year, month, day);
  return compareDates(candidate, today) >= 0;
}

function isFullyBookedDate(day, month, year, today) {
  const candidate = new Date(year, month, day);
  const diffDays = Math.round((candidate - today) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return false;
  return diffDays === 3 || (diffDays > 5 && (day + month) % 9 === 0);
}

function buildCalendarGrid(year, month) {
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7; // Пн = 0 ... Вс = 6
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

function getSlotsForDate(day, month, year, today) {
  const fullyBooked = isFullyBookedDate(day, month, year, today);
  const candidate = new Date(year, month, day);
  const diffDays = Math.round((candidate - today) / (1000 * 60 * 60 * 24));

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

function formatEndTime(startTime, durationMinutes) {
  const [hours, minutes] = startTime.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const endMinutes = String(totalMinutes % 60).padStart(2, "0");
  return `${endHours}:${endMinutes}`;
}

function formatFullDate(day, month, year) {
  const dateObj = new Date(year, month, day);
  const weekday = DAYS_OF_WEEK[dateObj.getDay()];
  return `${weekday}, ${day} ${MONTHS_GENITIVE[month]} ${year}`;
}

// ============================================================
// 4. РЕНДЕРИНГ
// ============================================================

function renderCalendar() {
  const titleEl = document.getElementById("calendar-title");
  const daysGridEl = document.getElementById("days-grid");
  const prevBtn = document.getElementById("prev-month-btn");
  const selectedTextEl = document.getElementById("calendar-selected-text");

  titleEl.textContent = `${MONTHS_NOMINATIVE[state.currentMonth]} ${state.currentYear}`;

  const isCurrentOrEarlierMonth =
    state.currentYear < TODAY.getFullYear() ||
    (state.currentYear === TODAY.getFullYear() && state.currentMonth <= TODAY.getMonth());
  prevBtn.disabled = isCurrentOrEarlierMonth;

  const weeks = buildCalendarGrid(state.currentYear, state.currentMonth);
  let html = "";

  weeks.forEach((week) => {
    week.forEach((day) => {
      if (day === null) {
        html += `<span class="day-cell day-cell--empty" aria-hidden="true"></span>`;
        return;
      }

      const selectable = isDateSelectable(day, state.currentMonth, state.currentYear, TODAY);
      const fullyBooked = selectable && isFullyBookedDate(day, state.currentMonth, state.currentYear, TODAY);
      const isSelected =
        day === state.selectedDay &&
        state.currentMonth === state.selectedMonth &&
        state.currentYear === state.selectedYear;

      if (!selectable) {
        html += `<button type="button" class="day-cell day-cell--past disabled" disabled aria-label="${day} ${MONTHS_GENITIVE[state.currentMonth]} — недоступно">${day}</button>`;
      } else if (fullyBooked) {
        html += `<button type="button" class="day-cell day-cell--busy disabled" disabled aria-label="${day} ${MONTHS_GENITIVE[state.currentMonth]} — нет свободных окон">${day}</button>`;
      } else if (isSelected) {
        html += `<button type="button" class="day-cell day-cell--selected" data-day="${day}" aria-pressed="true">${day}</button>`;
      } else {
        html += `<button type="button" class="day-cell day-cell--available" data-day="${day}" aria-pressed="false">${day}</button>`;
      }
    });
  });

  daysGridEl.innerHTML = html;

  const dayButtons = daysGridEl.querySelectorAll("button[data-day]");
  dayButtons.forEach((btn) => {
    btn.addEventListener("click", onDayClick);
  });

  const fullSelectedDate = formatFullDate(
    state.selectedDay,
    state.selectedMonth,
    state.selectedYear
  );
  selectedTextEl.textContent = `Выбрано: ${fullSelectedDate.toLowerCase()}`;
}

function renderTimeSlots() {
  const titleEl = document.getElementById("slots-title");
  const containerEl = document.getElementById("slots-container");

  titleEl.textContent = `Доступное время — ${state.selectedDay} ${MONTHS_SHORT[state.selectedMonth]}`;

  const hasAnyFree = state.slots.some((slot) => slot.available);
  let html = "";

  if (!hasAnyFree) {
    html = `<p class="slots-empty">На выбранную дату нет свободного времени. Выберите другой день в календаре.</p>`;
  } else {
    TIME_GROUPS.forEach((group) => {
      const groupSlots = state.slots.filter((slot) => slot.period === group.key);
      html += `<div class="slots-group">`;
      html += `<h3 class="slots-group-title">${group.title}</h3>`;
      html += `<div class="slots-grid">`;

      groupSlots.forEach((slot) => {
        if (!slot.available) {
          html += `<button type="button" class="slot-btn slot-btn--busy disabled" disabled aria-label="${slot.time} — занято">${slot.time}</button>`;
        } else if (slot.time === state.selectedTime) {
          html += `<button type="button" class="slot-btn slot-btn--selected" data-time="${slot.time}" aria-pressed="true">${slot.time}</button>`;
        } else {
          html += `<button type="button" class="slot-btn slot-btn--free" data-time="${slot.time}" aria-pressed="false">${slot.time}</button>`;
        }
      });

      html += `</div></div>`;
    });
  }

  containerEl.innerHTML = html;

  const slotButtons = containerEl.querySelectorAll("button[data-time]");
  slotButtons.forEach((btn) => {
    btn.addEventListener("click", onTimeSlotClick);
  });
}

function updateBottomBar() {
  const summaryEl = document.getElementById("actions-summary");
  const nextBtn = document.getElementById("btn-next");
  const fullDate = formatFullDate(state.selectedDay, state.selectedMonth, state.selectedYear);

  if (state.selectedTime) {
    const endTime = formatEndTime(state.selectedTime, SERVICE_DURATION_MIN);
    summaryEl.textContent = `Выбрано: ${fullDate} • ${state.selectedTime} (до ${endTime})`;
    nextBtn.disabled = false;
  } else {
    summaryEl.textContent = `Выбрано: ${fullDate} • выберите время`;
    nextBtn.disabled = true;
  }
}

// ============================================================
// 5. ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================================

function onDayClick(event) {
  const clickedDay = Number(event.currentTarget.dataset.day);

  if (!isDateSelectable(clickedDay, state.currentMonth, state.currentYear, TODAY)) {
    return;
  }

  if (isFullyBookedDate(clickedDay, state.currentMonth, state.currentYear, TODAY)) {
    return;
  }

  state.selectedDay = clickedDay;
  state.selectedMonth = state.currentMonth;
  state.selectedYear = state.currentYear;
  state.selectedTime = null; // обязательный сброс времени при смене дня
  state.slots = getSlotsForDate(
    state.selectedDay,
    state.selectedMonth,
    state.selectedYear,
    TODAY
  );

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

function onTimeSlotClick(event) {
  const clickedTime = event.currentTarget.dataset.time;
  const targetSlot = state.slots.find((slot) => slot.time === clickedTime);

  if (!targetSlot || !targetSlot.available) {
    return;
  }

  state.selectedTime = clickedTime;
  renderTimeSlots();
  updateBottomBar();
}

function setupMonthNavigation() {
  const prevBtn = document.getElementById("prev-month-btn");
  const nextBtn = document.getElementById("next-month-btn");

  prevBtn.addEventListener("click", () => {
    const isAtCurrentMonth =
      state.currentYear < TODAY.getFullYear() ||
      (state.currentYear === TODAY.getFullYear() && state.currentMonth <= TODAY.getMonth());
    if (isAtCurrentMonth) {
      return;
    }

    if (state.currentMonth === 0) {
      state.currentMonth = 11;
      state.currentYear -= 1;
    } else {
      state.currentMonth -= 1;
    }

    renderCalendar();
  });

  nextBtn.addEventListener("click", () => {
    if (state.currentMonth === 11) {
      state.currentMonth = 0;
      state.currentYear += 1;
    } else {
      state.currentMonth += 1;
    }

    renderCalendar();
  });
}

function setupActionButtons() {
  const backBtn = document.getElementById("btn-back");
  const nextBtn = document.getElementById("btn-next");

  backBtn.addEventListener("click", () => {
    alert("Переход на предыдущий шаг: выбор услуги.");
  });

  nextBtn.addEventListener("click", () => {
    if (!state.selectedTime) {
      alert("Сначала выберите свободное время.");
      return;
    }

    const fullDate = formatFullDate(state.selectedDay, state.selectedMonth, state.selectedYear);
    const endTime = formatEndTime(state.selectedTime, SERVICE_DURATION_MIN);
    alert(
      `Переход к вводу контактов.\nАлексей Соколов • Мужская стрижка (45 мин)\n${fullDate}, ${state.selectedTime} – ${endTime}`
    );
  });
}

// ============================================================
// 6. ИНИЦИАЛИЗАЦИЯ
// ============================================================

function init() {
  state.slots = getSlotsForDate(
    state.selectedDay,
    state.selectedMonth,
    state.selectedYear,
    TODAY
  );

  const preferredSlot = state.slots.find((slot) => slot.time === "14:00" && slot.available);
  const firstFreeSlot = state.slots.find((slot) => slot.available);
  state.selectedTime = preferredSlot
    ? preferredSlot.time
    : firstFreeSlot
      ? firstFreeSlot.time
      : null;

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  setupMonthNavigation();
  setupActionButtons();
}

document.addEventListener("DOMContentLoaded", init);
