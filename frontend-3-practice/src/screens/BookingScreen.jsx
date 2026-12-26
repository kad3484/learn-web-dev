import { useState } from "react";
import Stepper from "../components/Stepper.jsx";
import CalendarHeader from "../components/booking/CalendarHeader.jsx";
import CalendarGrid from "../components/booking/CalendarGrid.jsx";
import TimeSlots from "../components/booking/TimeSlots.jsx";
import BookingBottomBar from "../components/booking/BookingBottomBar.jsx";
import {
  SERVICE_DURATION_MIN,
  getToday,
  getSlotsForDate,
  isDateSelectable,
  isFullyBookedDate,
  formatFullDate,
  formatEndTime,
} from "../data/date.js";

function getInitialSelectedTime(initialSlots) {
  const preferredSlot = initialSlots.find((slot) => slot.time === "14:00" && slot.available);
  const firstFreeSlot = initialSlots.find((slot) => slot.available);
  return preferredSlot ? preferredSlot.time : firstFreeSlot ? firstFreeSlot.time : null;
}

function BookingScreen() {
  const [today] = useState(() => getToday());
  const [currentMonth, setCurrentMonth] = useState(() => today.getMonth());
  const [currentYear, setCurrentYear] = useState(() => today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(() => today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(() => today.getMonth());
  const [selectedYear, setSelectedYear] = useState(() => today.getFullYear());
  const [slots, setSlots] = useState(() =>
    getSlotsForDate(today.getDate(), today.getMonth(), today.getFullYear(), today)
  );
  const [selectedTime, setSelectedTime] = useState(() =>
    getInitialSelectedTime(
      getSlotsForDate(today.getDate(), today.getMonth(), today.getFullYear(), today)
    )
  );

  const isPrevDisabled =
    currentYear < today.getFullYear() ||
    (currentYear === today.getFullYear() && currentMonth <= today.getMonth());

  function handleDayClick(day) {
    if (!isDateSelectable(day, currentMonth, currentYear, today)) {
      return;
    }
    if (isFullyBookedDate(day, currentMonth, currentYear, today)) {
      return;
    }

    setSelectedDay(day);
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
    setSelectedTime(null);
    setSlots(getSlotsForDate(day, currentMonth, currentYear, today));
  }

  function handleSlotClick(time) {
    const targetSlot = slots.find((slot) => slot.time === time);
    if (!targetSlot || !targetSlot.available) {
      return;
    }

    setSelectedTime(time);
  }

  function handlePrevMonth() {
    if (isPrevDisabled) {
      return;
    }

    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((year) => year - 1);
    } else {
      setCurrentMonth((month) => month - 1);
    }
  }

  function handleNextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((year) => year + 1);
    } else {
      setCurrentMonth((month) => month + 1);
    }
  }

  function handleBack() {
    alert("Переход на предыдущий шаг: выбор услуги.");
  }

  function handleNext() {
    if (!selectedTime) {
      alert("Сначала выберите свободное время.");
      return;
    }

    const fullDate = formatFullDate(selectedDay, selectedMonth, selectedYear);
    const endTime = formatEndTime(selectedTime, SERVICE_DURATION_MIN);
    alert(
      `Переход к вводу контактов.\nАлексей Соколов • Мужская стрижка (${SERVICE_DURATION_MIN} мин)\n${fullDate}, ${selectedTime} – ${endTime}`
    );
  }

  const fullSelectedDate = formatFullDate(
    selectedDay,
    selectedMonth,
    selectedYear
  ).toLowerCase();

  return (
    <>
      <Stepper />

      <main className="booking-main">
        <div className="container">
          <div className="page-heading">
            <h1 className="page-title">Выберите дату и время</h1>
            <p className="selection-badge">
              Алексей Соколов &nbsp;•&nbsp; Мужская стрижка ({SERVICE_DURATION_MIN} мин)
            </p>
          </div>

          <div className="booking-grid">
            <section className="card calendar-card" aria-labelledby="calendar-title">
              <CalendarHeader
                currentMonth={currentMonth}
                currentYear={currentYear}
                isPrevDisabled={isPrevDisabled}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
              />

              <CalendarGrid
                currentMonth={currentMonth}
                currentYear={currentYear}
                selectedDay={selectedDay}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                today={today}
                onDayClick={handleDayClick}
              />

              <div className="card-footer">
                <p className="selected-summary">Выбрано: {fullSelectedDate}</p>
              </div>
            </section>

            <section className="card slots-card" aria-labelledby="slots-title">
              <TimeSlots
                selectedDay={selectedDay}
                selectedMonth={selectedMonth}
                slots={slots}
                selectedTime={selectedTime}
                onSlotClick={handleSlotClick}
              />
            </section>
          </div>

          <BookingBottomBar
            selectedDay={selectedDay}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            selectedTime={selectedTime}
            onBack={handleBack}
            onNext={handleNext}
          />
        </div>
      </main>
    </>
  );
}

export default BookingScreen;
