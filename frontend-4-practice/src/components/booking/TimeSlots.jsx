import { MONTHS_SHORT, TIME_GROUPS } from "../../data/date.js";

const LEGEND_ITEMS = [
  { key: "selected", label: "Выбрано", className: "legend-swatch legend-swatch--selected" },
  { key: "free", label: "Свободно", className: "legend-swatch legend-swatch--free" },
  { key: "busy", label: "Занято", className: "legend-swatch legend-swatch--busy" },
];

function TimeSlots({
  selectedDay,
  selectedMonth,
  slots,
  loading,
  error,
  selectedTime,
  onSlotClick,
  onRetry,
}) {
  const slotMap = new Map(slots.map((slot) => [slot.time, slot]));
  const knownTimes = new Set(TIME_GROUPS.flatMap((group) => group.times));
  const extraSlots = slots.filter((slot) => !knownTimes.has(slot.time));
  const hasAnyFree = slots.some((slot) => slot.available);

  return (
    <>
      <h2 className="card-title" id="slots-title">
        Доступное время — {selectedDay} {MONTHS_SHORT[selectedMonth]}
      </h2>

      {loading ? (
        <p className="slots-state" role="status">
          Загрузка слотов...
        </p>
      ) : error ? (
        <div className="slots-state slots-state--error" role="alert">
          <p className="slots-state-text">{error}</p>
          <button
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={onRetry}
          >
            Повторить
          </button>
        </div>
      ) : !hasAnyFree ? (
        <p className="slots-empty">
          На выбранную дату нет свободного времени. Выберите другой день в календаре.
        </p>
      ) : (
        <>
          {TIME_GROUPS.map((group) => {
            const groupSlots = group.times
              .map((time) => slotMap.get(time))
              .filter(Boolean);

            if (groupSlots.length === 0) {
              return null;
            }

            return (
              <div key={group.key} className="slots-group">
                <h3 className="slots-group-title">{group.title}</h3>
                <div className="slots-grid">
                  {groupSlots.map((slot) => {
                    const isSelected = slot.time === selectedTime;
                    const slotClassName = !slot.available
                      ? "slot-btn slot-btn--busy disabled"
                      : isSelected
                        ? "slot-btn slot-btn--selected"
                        : "slot-btn slot-btn--free";

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        className={slotClassName}
                        disabled={!slot.available}
                        aria-pressed={slot.available ? isSelected : undefined}
                        aria-label={!slot.available ? `${slot.time} — занято` : undefined}
                        onClick={slot.available ? () => onSlotClick(slot.time) : undefined}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {extraSlots.length > 0 && (
            <div className="slots-group">
              <h3 className="slots-group-title">Другое время</h3>
              <div className="slots-grid">
                {extraSlots.map((slot) => {
                  const isSelected = slot.time === selectedTime;
                  const slotClassName = !slot.available
                    ? "slot-btn slot-btn--busy disabled"
                    : isSelected
                      ? "slot-btn slot-btn--selected"
                      : "slot-btn slot-btn--free";

                  return (
                    <button
                      key={slot.time}
                      type="button"
                      className={slotClassName}
                      disabled={!slot.available}
                      aria-pressed={slot.available ? isSelected : undefined}
                      aria-label={!slot.available ? `${slot.time} — занято` : undefined}
                      onClick={slot.available ? () => onSlotClick(slot.time) : undefined}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      <div className="card-footer">
        <ul className="slots-legend" aria-label="Обозначения времени">
          {LEGEND_ITEMS.map((item) => (
            <li key={item.key} className="legend-item">
              <span className={item.className} aria-hidden="true" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default TimeSlots;
