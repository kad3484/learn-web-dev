const STEPS = [
  { id: 1, label: "Мастер", status: "done" },
  { id: 2, label: "Услуга", status: "done" },
  { id: 3, label: "Дата и время", status: "active" },
  { id: 4, label: "Контакты", status: "pending" },
  { id: 5, label: "Подтверждение", status: "pending" },
];

function Stepper() {
  return (
    <nav className="stepper" aria-label="Этапы онлайн-записи">
      <div className="container">
        <ol className="stepper-list">
          {STEPS.map((step) => {
            const itemClass =
              step.status === "done"
                ? "stepper-item stepper-item--done"
                : step.status === "active"
                  ? "stepper-item stepper-item--active"
                  : "stepper-item";

            return (
              <li
                key={step.id}
                className={itemClass}
                aria-current={step.status === "active" ? "step" : undefined}
              >
                <span
                  className="stepper-circle"
                  aria-hidden={step.status === "done" ? "true" : undefined}
                >
                  {step.status === "done" ? "" : step.id}
                </span>
                <span className="stepper-label">{step.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

export default Stepper;
