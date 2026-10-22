import { useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Calendar from './components/Calendar.jsx';
import TimeSlots from './components/TimeSlots.jsx';
import BookingBottomBar from './components/BookingBottomBar.jsx';
import AppointmentDialog from './components/AppointmentDialog.jsx';
import { compareDates, DAYS_OF_WEEK, getToday, isDateSelectable, MONTHS_GENITIVE } from './data/date.js';
import { getDefaultTime, getSlotsForDate } from './data/slots.js';
import './styles.css';

export default function App() {
  // Сегодня фиксируется при открытии страницы, как в нативной версии.
  const [today] = useState(getToday);
  const [currentMonth, setCurrentMonth] = useState(() => today.getMonth());
  const [currentYear, setCurrentYear] = useState(() => today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(() => new Date(today));
  const [selectedTime, setSelectedTime] = useState(() => getDefaultTime(getSlotsForDate(today)));
  const [slots, setSlots] = useState(() => getSlotsForDate(today));
  const dialogRef = useRef(null);

  function handleDayClick(date) {
    if (!isDateSelectable(date.getDate(), date.getMonth(), date.getFullYear(), today)) return;
    if (compareDates(date, selectedDay) === 0) return;

    setSelectedDay(date);
    setSelectedTime(null); // Время от предыдущего дня не переносим на новый.
    setSlots(getSlotsForDate(date));
    setCurrentMonth(date.getMonth());
    setCurrentYear(date.getFullYear());
  }

  function handleTimeClick(time) {
    const slot = slots.find((item) => item.time === time);
    if (slot?.available) setSelectedTime(time);
  }

  function handleMonthChange(offset) {
    // Новый Date обрабатывает смену года; объекты из состояния не изменяем.
    const nextMonth = new Date(currentYear, currentMonth + offset, 1);
    setCurrentMonth(nextMonth.getMonth());
    setCurrentYear(nextMonth.getFullYear());
  }

  function handleContinue(event) {
    event.preventDefault();
    const slot = slots.find((item) => item.time === selectedTime);
    if (slot?.available && compareDates(selectedDay, today) >= 0) {
      dialogRef.current.showModal();
    }
  }

  return (
    <>
      <div className="site">
        <Header />
        <main className="booking" id="booking">
          <div className="container">
            <p className="booking__eyebrow">Шаг 3 из 5</p>
            <h1 className="booking__title">Выберите дату и время</h1>
            <p className="booking__description">Свободные слоты обновляются автоматически.</p>
            <div className="booking__layout">
              <Calendar
                month={currentMonth}
                year={currentYear}
                today={today}
                selectedDay={selectedDay}
                onDaySelect={handleDayClick}
                onMonthChange={handleMonthChange}
              />
              <form className="availability" id="appointment-form" onSubmit={handleContinue}>
                <h2 className="availability__date">
                  {DAYS_OF_WEEK[selectedDay.getDay()]}, {selectedDay.getDate()} {MONTHS_GENITIVE[selectedDay.getMonth()]}
                </h2>
                <TimeSlots slots={slots} selectedTime={selectedTime} onTimeSelect={handleTimeClick} />
                <BookingBottomBar selectedDay={selectedDay} selectedTime={selectedTime} />
              </form>
            </div>
          </div>
        </main>
        <Footer />
      </div>
      <AppointmentDialog dialogRef={dialogRef} selectedDay={selectedDay} selectedTime={selectedTime} />
    </>
  );
}
