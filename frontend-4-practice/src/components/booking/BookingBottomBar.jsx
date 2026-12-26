import {
  SERVICE_DURATION_MIN,
  formatFullDate,
  formatEndTime,
} from "../../data/date.js";

function BookingBottomBar({
  selectedDay,
  selectedMonth,
  selectedYear,
  selectedTime,
  slotsLoading,
  slotsError,
  onBack,
  onNext,
}) {
  const fullDate = formatFullDate(selectedDay, selectedMonth, selectedYear);

  const summaryText = slotsLoading
    ? `Выбрано: ${fullDate} • загрузка слотов...`
    : slotsError
      ? `Выбрано: ${fullDate} • не удалось загрузить время`
      : selectedTime
        ? `Выбрано: ${fullDate} • ${selectedTime} (до ${formatEndTime(
            selectedTime,
            SERVICE_DURATION_MIN
          )})`
        : `Выбрано: ${fullDate} • выберите время`;

  return (
    <div className="booking-actions">
      <button type="button" className="btn btn-secondary" onClick={onBack}>
        ← Назад
      </button>

      <div className="actions-right">
        <p className="actions-summary">{summaryText}</p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedTime || slotsLoading || Boolean(slotsError)}
          onClick={onNext}
        >
          Далее: контакты →
        </button>
      </div>
    </div>
  );
}

export default BookingBottomBar;
