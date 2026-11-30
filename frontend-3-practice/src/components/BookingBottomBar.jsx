import { formatDate } from '../data/date.js';

export default function BookingBottomBar({ selectedDay, selectedTime }) {
  return (
    <div className="availability__bottom">
      <div className="selection" aria-live="polite">
        <p className="selection__title">{formatDate(selectedDay)}</p>
        <p className="selection__service">
          {selectedTime
            ? `Выбранное время: ${selectedTime}`
            : 'Время не выбрано — выберите свободный слот.'}
        </p>
      </div>

      <button
        className="button availability__continue"
        type="submit"
        disabled={!selectedTime}
      >
        Продолжить
      </button>
    </div>
  );
}
