const STEPS = [
  'Услуга',
  'Специалист',
  'Дата и время',
  'Контакты',
  'Готово',
];

export default function BookingProgress() {
  return (
    <nav className="booking-progress container" aria-label="Этапы записи">
      <ol className="booking-progress__list">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const stateClass = number < 3
            ? 'booking-progress__step--done'
            : number === 3
              ? 'booking-progress__step--current'
              : '';

          return (
            <li className={`booking-progress__step ${stateClass}`} key={label}>
              <span className="booking-progress__number" aria-hidden="true">{number}</span>
              <span className="booking-progress__label">{label}</span>
              {number === 3 && <span className="visually-hidden">Текущий этап</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
