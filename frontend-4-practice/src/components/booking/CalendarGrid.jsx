import {
  WEEKDAYS_SHORT,
  MONTHS_NOMINATIVE,
  MONTHS_GENITIVE,
  buildCalendarGrid,
  isDateSelectable,
} from "../../data/date.js";

function CalendarGrid({
  currentMonth,
  currentYear,
  selectedDay,
  selectedMonth,
  selectedYear,
  todayDate,
  onDayClick,
}) {
  const days = buildCalendarGrid(currentYear, currentMonth).flat();

  return (
    <>
      <div className="weekdays-grid" aria-hidden="true">
        {WEEKDAYS_SHORT.map((label) => (
          <span key={label} className="weekday">
            {label}
          </span>
        ))}
      </div>

      <div
        className="days-grid"
        role="group"
        aria-label={`Календарь на ${MONTHS_NOMINATIVE[currentMonth]} ${currentYear}`}
      >
        {days.map((day, index) => {
          if (day === null) {
            return (
              <span
                key={`empty-${index}`}
                className="day-cell day-cell--empty"
                aria-hidden="true"
              />
            );
          }

          const selectable = isDateSelectable(day, currentMonth, currentYear, todayDate);
          const isSelected =
            day === selectedDay &&
            currentMonth === selectedMonth &&
            currentYear === selectedYear;

          const dayClassName = !selectable
            ? "day-cell day-cell--past disabled"
            : isSelected
              ? "day-cell day-cell--selected"
              : "day-cell day-cell--available";

          const ariaLabel = !selectable
            ? `${day} ${MONTHS_GENITIVE[currentMonth]} — недоступно`
            : `${day} ${MONTHS_GENITIVE[currentMonth]} ${currentYear}`;

          return (
            <button
              key={`day-${day}`}
              type="button"
              className={dayClassName}
              disabled={!selectable}
              aria-pressed={selectable ? isSelected : undefined}
              aria-label={ariaLabel}
              onClick={selectable ? () => onDayClick(day) : undefined}
            >
              {day}
            </button>
          );
        })}
      </div>
    </>
  );
}

export default CalendarGrid;
