export default function TimeSlots({ slots, selectedTime, onTimeSelect, disabled = false }) {
  if (!slots?.length) {
    return <p className="availability__empty">На эту дату свободных интервалов нет. Выберите другой день.</p>;
  }

  return (
    <fieldset className="time-picker" disabled={disabled}>
      <legend className="time-picker__legend">Доступное время</legend>
      <div className="time-picker__options">
        {slots.map(({ time, available }) => {
          const inputId = `time-slot-${time.replace(':', '-')}`;
          return (
            <div className="time-picker__option" key={time}>
              <input
                className="time-picker__input"
                id={inputId}
                type="radio"
                name="booking-time"
                value={time}
                checked={selectedTime === time}
                disabled={!available || disabled}
                aria-label={available ? time : `${time}, занято`}
                onChange={() => onTimeSelect(time)}
              />
              <label className="time-picker__label" htmlFor={inputId}>{time}</label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
