import { MONTHS_NOMINATIVE } from "../../data/date.js";

function CalendarHeader({
  currentMonth,
  currentYear,
  isPrevDisabled,
  onPrevMonth,
  onNextMonth,
}) {
  return (
    <div className="calendar-header">
      <h2 className="card-title" id="calendar-title">
        {MONTHS_NOMINATIVE[currentMonth]} {currentYear}
      </h2>
      <div className="calendar-controls">
        <button
          type="button"
          className="icon-btn"
          aria-label="Предыдущий месяц"
          disabled={isPrevDisabled}
          onClick={onPrevMonth}
        >
          ‹
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Следующий месяц"
          onClick={onNextMonth}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default CalendarHeader;
