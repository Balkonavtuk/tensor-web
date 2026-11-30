import { useEffect, useRef, useState } from 'react';
import { fetchSlots, fetchToday } from './api.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BookingProgress from './components/BookingProgress.jsx';
import Calendar from './components/Calendar.jsx';
import TimeSlots from './components/TimeSlots.jsx';
import BookingBottomBar from './components/BookingBottomBar.jsx';
import AppointmentDialog from './components/AppointmentDialog.jsx';
import { compareDates, datePartsToKey, formatDate, toDateKey, toLocalDate } from './data/date.js';
import './styles.css';

const EMPTY_STATUS = { data: null, loading: false, error: null };

function getDefaultTime(slots) {
  const preferred = slots.find((slot) => slot.time === '14:30' && slot.available);
  return preferred?.time ?? slots.find((slot) => slot.available)?.time ?? null;
}

function getErrorMessage(error, fallback) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function App() {
  // Дата берётся с сервера: часы компьютера не влияют на доступность дней.
  const [todayStatus, setTodayStatus] = useState({ data: null, loading: true, error: null });
  const [selectedDay, setSelectedDay] = useState(null);
  const [visibleMonth, setVisibleMonth] = useState(null);
  const [slotsStatus, setSlotsStatus] = useState(EMPTY_STATUS);
  const [selectedTime, setSelectedTime] = useState(null);
  const [todayRetry, setTodayRetry] = useState(0);
  const [slotsRetry, setSlotsRetry] = useState(0);
  const dialogRef = useRef(null);
  const shouldChooseInitialTime = useRef(true);
  const initialDateKey = useRef(null);

  // Первичная загрузка текущей даты. Cleanup нужен в том числе для React StrictMode.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setTodayStatus({ data: null, loading: true, error: null });

    fetchToday({ signal: controller.signal })
      .then((serverDate) => {
        if (!active) return;

        const date = toLocalDate(serverDate);
        initialDateKey.current = toDateKey(date);
        setTodayStatus({ data: date, loading: false, error: null });
        setSelectedDay((current) => current ?? date);
        setVisibleMonth((current) => current ?? ({ month: date.getMonth(), year: date.getFullYear() }));
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return;
        setTodayStatus({
          data: null,
          loading: false,
          error: getErrorMessage(error, 'Не удалось загрузить текущую дату.'),
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [todayRetry]);

  // Слоты загружаются только эффектом при изменении выбранного дня или явном повторе.
  useEffect(() => {
    if (!selectedDay) return undefined;

    const controller = new AbortController();
    let active = true;
    const requestedDay = new Date(
      selectedDay.getFullYear(),
      selectedDay.getMonth(),
      selectedDay.getDate(),
    );
    const requestedKey = toDateKey(requestedDay);

    setSlotsStatus({ data: null, loading: true, error: null, dateKey: requestedKey });

    fetchSlots(requestedDay, { signal: controller.signal })
      .then((response) => {
        if (!active) return;

        // Защита от некорректного ответа даже при валидном JSON.
        if (datePartsToKey(response.date) !== requestedKey) {
          throw new Error('Сервер вернул расписание для другой даты. Попробуйте ещё раз.');
        }

        setSlotsStatus({ data: response.slots, loading: false, error: null, dateKey: requestedKey });

        if (shouldChooseInitialTime.current && requestedKey === initialDateKey.current) {
          setSelectedTime(getDefaultTime(response.slots));
          shouldChooseInitialTime.current = false;
        }
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return;
        setSlotsStatus({
          data: null,
          loading: false,
          error: getErrorMessage(error, 'Не удалось загрузить расписание.'),
          dateKey: requestedKey,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedDay, slotsRetry]);

  function handleDaySelect(date) {
    if (!todayStatus.data || compareDates(date, todayStatus.data) < 0) return;
    if (selectedDay && compareDates(date, selectedDay) === 0) return;

    // Время предыдущего дня не переносится на новую дату.
    setSelectedDay(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
    setSelectedTime(null);
    setVisibleMonth({ month: date.getMonth(), year: date.getFullYear() });
  }

  function handleMonthChange(offset) {
    if (!visibleMonth) return;
    const nextMonth = new Date(visibleMonth.year, visibleMonth.month + offset, 1);
    setVisibleMonth({ month: nextMonth.getMonth(), year: nextMonth.getFullYear() });
  }

  function handleTimeSelect(time) {
    const slot = slotsStatus.data?.find((item) => item.time === time);
    if (slot?.available) setSelectedTime(time);
  }

  function handleContinue(event) {
    event.preventDefault();
    const chosenSlot = slotsStatus.data?.find((slot) => slot.time === selectedTime && slot.available);
    const slotsMatchSelectedDay = selectedDay && slotsStatus.dateKey === toDateKey(selectedDay);

    if (!chosenSlot || !slotsMatchSelectedDay || slotsStatus.loading || slotsStatus.error) return;
    dialogRef.current?.showModal();
  }

  const selectedDayKey = selectedDay ? toDateKey(selectedDay) : null;
  const slotsAreCurrent = Boolean(selectedDayKey && slotsStatus.dateKey === selectedDayKey);
  const slotsLoading = Boolean(selectedDay && (!slotsAreCurrent || slotsStatus.loading));
  const slotsError = slotsAreCurrent ? slotsStatus.error : null;
  const slots = slotsAreCurrent && !slotsLoading && !slotsError ? slotsStatus.data ?? [] : [];
  const canContinue = Boolean(
    selectedTime
    && slots.some((slot) => slot.time === selectedTime && slot.available)
    && !slotsLoading
    && !slotsError,
  );

  return (
    <>
      <div className="site">
        <Header />
        <BookingProgress />
        <main className="booking" id="booking">
          <div className="container">
            <p className="booking__eyebrow">Шаг 3 из 5</p>
            <h1 className="booking__title">Выберите дату и время</h1>
            <p className="booking__description">
              Свободные интервалы загружаются с сервера для выбранного дня.
            </p>

            {todayStatus.loading && (
              <p className="status-message" role="status" aria-live="polite">
                Загружаем текущую дату…
              </p>
            )}

            {todayStatus.error && (
              <div className="status-message status-message--error" role="alert">
                <p>{todayStatus.error}</p>
                <button className="button button--secondary" type="button" onClick={() => setTodayRetry((value) => value + 1)}>
                  Повторить
                </button>
              </div>
            )}

            {todayStatus.data && visibleMonth && selectedDay && (
              <div className="booking__layout">
                <Calendar
                  month={visibleMonth.month}
                  year={visibleMonth.year}
                  today={todayStatus.data}
                  selectedDay={selectedDay}
                  onDaySelect={handleDaySelect}
                  onMonthChange={handleMonthChange}
                />

                <form className="availability" id="appointment-form" onSubmit={handleContinue}>
                  <h2 className="availability__date">{formatDate(selectedDay)}</h2>

                  {slotsLoading && (
                    <p className="status-message" role="status" aria-live="polite">
                      Загрузка слотов…
                    </p>
                  )}

                  {slotsError && (
                    <div className="status-message status-message--error" role="alert">
                      <p>{slotsError}</p>
                      <button className="button button--secondary" type="button" onClick={() => setSlotsRetry((value) => value + 1)}>
                        Повторить
                      </button>
                    </div>
                  )}

                  {!slotsLoading && !slotsError && (
                    <TimeSlots
                      slots={slots}
                      selectedTime={selectedTime}
                      onTimeSelect={handleTimeSelect}
                    />
                  )}

                  <BookingBottomBar
                    selectedDay={selectedDay}
                    selectedTime={selectedTime}
                    disabled={!canContinue}
                  />
                </form>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>

      {selectedDay && (
        <AppointmentDialog
          dialogRef={dialogRef}
          selectedDay={selectedDay}
          selectedTime={selectedTime}
        />
      )}
    </>
  );
}
