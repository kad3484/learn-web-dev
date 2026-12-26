import {
  WEEKDAYS_SHORT,
  MONTHS_NOMINATIVE,
  MONTHS_GENITIVE,
  buildCalendarGrid,
  isDateSelectable,
  isFullyBookedDate,
} from "../../data/date.js";

function CalendarGrid({
  currentMonth,
  currentYear,
  selectedDay,
  selectedMonth,
  selectedYear,
  today,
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

          const selectable = isDateSelectable(day, currentMonth, currentYear, today);
          const fullyBooked =
            selectable && isFullyBookedDate(day, currentMonth, currentYear, today);
          const isSelected =
            day === selectedDay &&
            currentMonth === selectedMonth &&
            currentYear === selectedYear;
          const isDisabled = !selectable || fullyBooked;

          const dayClassName = !selectable
            ? "day-cell day-cell--past disabled"
            : fullyBooked
              ? "day-cell day-cell--busy disabled"
              : isSelected
                ? "day-cell day-cell--selected"
                : "day-cell day-cell--available";

          const ariaLabel = !selectable
            ? `${day} ${MONTHS_GENITIVE[currentMonth]} — недоступно`
            : fullyBooked
              ? `${day} ${MONTHS_GENITIVE[currentMonth]} — нет свободных окон`
              : `${day} ${MONTHS_GENITIVE[currentMonth]} ${currentYear}`;

          return (
            <button
              key={`day-${day}`}
              type="button"
              className={dayClassName}
              disabled={isDisabled}
              aria-pressed={!isDisabled ? isSelected : undefined}
              aria-label={ariaLabel}
              onClick={!isDisabled ? () => onDayClick(day) : undefined}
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
