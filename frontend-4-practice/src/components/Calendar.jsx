import {
  buildCalendarGrid,
  compareDates,
  formatDate,
  isDateSelectable,
  MONTHS_NOMINATIVE,
  toDateKey,
  WEEKDAYS_SHORT,
} from '../data/date.js';

export default function Calendar({ month, year, today, selectedDay, onDaySelect, onMonthChange }) {
  const days = buildCalendarGrid(year, month);

  return (
    <section className="calendar" aria-label="Календарь выбора даты">
      <div className="calendar__header">
        <h2 className="calendar__month">{MONTHS_NOMINATIVE[month]} {year}</h2>
        <div className="calendar__controls">
          <button
            className="calendar__arrow"
            type="button"
            aria-label="Предыдущий месяц"
            onClick={() => onMonthChange(-1)}
          >
            <svg className="calendar__chevron" viewBox="0 0 16 16" aria-hidden="true">
              <polyline className="calendar__chevron-line" points="10 3 5 8 10 13" />
            </svg>
          </button>
          <button
            className="calendar__arrow"
            type="button"
            aria-label="Следующий месяц"
            onClick={() => onMonthChange(1)}
          >
            <svg className="calendar__chevron" viewBox="0 0 16 16" aria-hidden="true">
              <polyline className="calendar__chevron-line" points="6 3 11 8 6 13" />
            </svg>
          </button>
        </div>
      </div>

      <div className="calendar__weekdays" aria-hidden="true">
        {WEEKDAYS_SHORT.map((weekday) => (
          <span className="calendar__weekday" key={weekday}>{weekday}</span>
        ))}
      </div>

      <div className="calendar__days">
        {days.map((date) => {
          const dateKey = toDateKey(date);
          const currentMonth = date.getMonth() === month;
          const selected = compareDates(date, selectedDay) === 0;
          const isToday = compareDates(date, today) === 0;
          const selectable = isDateSelectable(date, today);
          const inputId = `calendar-day-${dateKey}`;
          const labelClass = [
            'calendar__day',
            !currentMonth && 'calendar__day--outside',
          ].filter(Boolean).join(' ');

          return (
            <div className="calendar__cell" key={dateKey}>
              <input
                className="calendar__input"
                id={inputId}
                type="radio"
                name="booking-day"
                value={dateKey}
                checked={selected}
                disabled={!selectable}
                aria-label={formatDate(date)}
                aria-current={isToday ? 'date' : undefined}
                onChange={() => onDaySelect(date)}
              />
              <label className={labelClass} htmlFor={inputId}>{date.getDate()}</label>
            </div>
          );
        })}
      </div>
      <p className="calendar__hint">Прошедшие даты недоступны для записи.</p>
    </section>
  );
}
