import { useEffect, useRef, useState } from "react";
import Stepper from "../components/Stepper.jsx";
import CalendarHeader from "../components/booking/CalendarHeader.jsx";
import CalendarGrid from "../components/booking/CalendarGrid.jsx";
import TimeSlots from "../components/booking/TimeSlots.jsx";
import BookingBottomBar from "../components/booking/BookingBottomBar.jsx";
import { fetchToday, fetchSlots } from "../api.js";
import {
  SERVICE_DURATION_MIN,
  formatDateKey,
  formatFullDate,
  formatEndTime,
  isDateSelectable,
} from "../data/date.js";

function BookingScreen() {
  // 1. Состояние для загрузки «сегодня»
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);
  const [todayReloadKey, setTodayReloadKey] = useState(0);

  // 2. Состояние календаря
  const [currentMonth, setCurrentMonth] = useState(null);
  const [currentYear, setCurrentYear] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);

  // 3. Состояние для загрузки слотов
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [slotsReloadKey, setSlotsReloadKey] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);

  const hasInitializedSlotRef = useRef(false);
  const selectedDateKey =
    selectedDay !== null && selectedMonth !== null && selectedYear !== null
      ? formatDateKey(selectedDay, selectedMonth, selectedYear)
      : null;
  const latestDateKeyRef = useRef(selectedDateKey);
  latestDateKeyRef.current = selectedDateKey;

  // Загрузка «сегодня» при открытии страницы
  useEffect(() => {
    let isCancelled = false;

    async function loadToday() {
      setTodayLoading(true);
      setTodayError(null);

      try {
        const data = await fetchToday();
        if (isCancelled) return;

        setToday(data);
        setCurrentMonth(data.month);
        setCurrentYear(data.year);
        setSelectedDay(data.day);
        setSelectedMonth(data.month);
        setSelectedYear(data.year);
      } catch (error) {
        if (isCancelled) return;
        setTodayError(error.message || "Не удалось загрузить текущую дату.");
      } finally {
        if (!isCancelled) {
          setTodayLoading(false);
        }
      }
    }

    loadToday();

    return () => {
      isCancelled = true;
    };
  }, [todayReloadKey]);

  // Загрузка слотов при появлении и смене выбранного дня
  useEffect(() => {
    if (selectedDay === null || selectedMonth === null || selectedYear === null) {
      return;
    }

    let isCancelled = false;
    const requestedDateKey = formatDateKey(selectedDay, selectedMonth, selectedYear);

    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError(null);
      setSelectedTime(null);
      setSlots([]);

      try {
        const data = await fetchSlots({
          day: selectedDay,
          month: selectedMonth,
          year: selectedYear,
        });

        // Защита от гонок: игнорируем ответ, если пользователь уже переключил день
        if (
          isCancelled ||
          data.date !== latestDateKeyRef.current ||
          data.date !== requestedDateKey
        ) {
          return;
        }

        const loadedSlots = Array.isArray(data.slots) ? data.slots : [];
        setSlots(loadedSlots);

        if (!hasInitializedSlotRef.current) {
          hasInitializedSlotRef.current = true;
          const preferred = loadedSlots.find(
            (slot) => slot.time === "14:00" && slot.available
          );
          const firstFree = loadedSlots.find((slot) => slot.available);
          setSelectedTime(
            preferred ? preferred.time : firstFree ? firstFree.time : null
          );
        }
      } catch (error) {
        if (isCancelled || requestedDateKey !== latestDateKeyRef.current) {
          return;
        }
        setSlotsError(error.message || "Не удалось загрузить слоты времени.");
      } finally {
        if (!isCancelled && requestedDateKey === latestDateKeyRef.current) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    return () => {
      isCancelled = true;
    };
  }, [selectedDay, selectedMonth, selectedYear, slotsReloadKey]);

  if (todayLoading) {
    return (
      <>
        <Stepper />
        <main className="booking-main">
          <div className="container">
            <div className="state-box" role="status">
              Загрузка...
            </div>
          </div>
        </main>
      </>
    );
  }

  if (todayError) {
    return (
      <>
        <Stepper />
        <main className="booking-main">
          <div className="container">
            <div className="state-box state-box--error" role="alert">
              <p className="state-box-text">{todayError}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setTodayReloadKey((key) => key + 1)}
              >
                Повторить
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (
    !today ||
    currentMonth === null ||
    currentYear === null ||
    selectedDay === null ||
    selectedMonth === null ||
    selectedYear === null
  ) {
    return (
      <>
        <Stepper />
        <main className="booking-main">
          <div className="container">
            <div className="state-box" role="status">
              Загрузка...
            </div>
          </div>
        </main>
      </>
    );
  }

  const todayDate = new Date(today.year, today.month, today.day);
  const isPrevDisabled =
    currentYear < today.year ||
    (currentYear === today.year && currentMonth <= today.month);

  function handleDayClick(day) {
    if (!isDateSelectable(day, currentMonth, currentYear, todayDate)) {
      return;
    }

    if (
      day === selectedDay &&
      currentMonth === selectedMonth &&
      currentYear === selectedYear
    ) {
      return;
    }

    hasInitializedSlotRef.current = true;
    setSelectedDay(day);
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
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
                todayDate={todayDate}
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
                loading={slotsLoading}
                error={slotsError}
                selectedTime={selectedTime}
                onSlotClick={handleSlotClick}
                onRetry={() => setSlotsReloadKey((key) => key + 1)}
              />
            </section>
          </div>

          <BookingBottomBar
            selectedDay={selectedDay}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            selectedTime={selectedTime}
            slotsLoading={slotsLoading}
            slotsError={slotsError}
            onBack={handleBack}
            onNext={handleNext}
          />
        </div>
      </main>
    </>
  );
}

export default BookingScreen;
