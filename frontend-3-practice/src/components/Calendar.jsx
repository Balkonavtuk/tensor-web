import {
  buildCalendarGrid,
  compareDates,
  formatDate,
  isDateSelectable,
  MONTHS_NOMINATIVE,
  WEEKDAYS_SHORT,
} from '../data/date.js';

function formatDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function Calendar({
  month,
  year,
  today,
  selectedDay,
  onDaySelect,
  onMonthChange,
}) {
  const weeks = buildCalendarGrid(year, month);

  return (
    <section className="calendar" aria-label="Календарь выбора даты">
      <div className="calendar__header">
        <h2 className="calendar__month">
          {MONTHS_NOMINATIVE[month]} {year}
        </h2>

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
          <span className="calendar__weekday" key={weekday}>
            {weekday}
          </span>
        ))}
      </div>

      <div className="calendar__days">
        {weeks.flat().map((date) => {
          const dateKey = formatDateKey(date);
          const isCurrentMonth = date.getMonth() === month;
          const isSelected = compareDates(date, selectedDay) === 0;
          const isToday = compareDates(date, today) === 0;
          const isSelectable = isDateSelectable(
            date.getDate(),
            date.getMonth(),
            date.getFullYear(),
            today,
          );
          const inputId = `calendar-day-${dateKey}`;

          const dayClassName = [
            'calendar__day',
            !isCurrentMonth && 'calendar__day--outside',
          ].filter(Boolean).join(' ');

          return (
            <div className="calendar__cell" key={dateKey}>
              <input
                className="calendar__input"
                id={inputId}
                type="radio"
                name="booking-day"
                value={dateKey}
                checked={isSelected}
                disabled={!isSelectable}
                aria-label={formatDate(date)}
                aria-current={isToday ? 'date' : undefined}
                onChange={() => onDaySelect(date)}
              />
              <label className={dayClassName} htmlFor={inputId}>
                {date.getDate()}
              </label>
            </div>
          );
        })}
      </div>
    </section>
  );
}
