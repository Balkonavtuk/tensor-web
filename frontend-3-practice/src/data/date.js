/** Названия месяцев в форме, используемой в заголовке календаря. */
export const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

/** Названия месяцев в родительном падеже для подписей дат. */
export const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/** getDay() возвращает 0 для воскресенья, поэтому воскресенье стоит первым. */
export const DAYS_OF_WEEK = [
  'Воскресенье',
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
];

/** Короткие подписи календаря в порядке от понедельника до воскресенья. */
export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// Дополнительные имена оставлены как явные алиасы для повторного использования.
export const DAYS_OF_WEEK_SHORT = WEEKDAYS_SHORT;
export const WEEK_STARTS_ON = 1; // Понедельник.
export const DAYS_IN_WEEK = 7;

/** Возвращает дату «сегодня» без времени, используя локальный часовой пояс. */
export function getToday(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Сравнивает календарные даты, не учитывая часы, минуты и секунды. */
export function compareDates(firstDate, secondDate) {
  if (!(firstDate instanceof Date) || Number.isNaN(firstDate.getTime())) {
    throw new TypeError('compareDates: firstDate должен быть корректным объектом Date');
  }
  if (!(secondDate instanceof Date) || Number.isNaN(secondDate.getTime())) {
    throw new TypeError('compareDates: secondDate должен быть корректным объектом Date');
  }

  const first = new Date(
    firstDate.getFullYear(),
    firstDate.getMonth(),
    firstDate.getDate(),
  ).getTime();
  const second = new Date(
    secondDate.getFullYear(),
    secondDate.getMonth(),
    secondDate.getDate(),
  ).getTime();

  return Math.sign(first - second);
}

/**
 * Проверяет, можно ли выбрать календарную дату.
 * Вчера и более ранние даты недоступны; сегодняшний день доступен целиком.
 */
export function isDateSelectable(day, month, year, today = getToday()) {
  if (![day, month, year].every(Number.isInteger)) return false;

  const candidate = new Date(year, month, day);
  // Не принимаем значения, которые Date автоматически нормализовал (например, 32 января).
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month ||
    candidate.getDate() !== day
  ) {
    return false;
  }

  return compareDates(candidate, today) >= 0;
}

/** Строит календарь полными неделями, начиная с понедельника. */
export function buildCalendarGrid(year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    throw new TypeError('buildCalendarGrid: год и месяц должны быть целыми числами');
  }

  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % DAYS_IN_WEEK;
  const gridStart = new Date(year, month, 1 - mondayOffset);
  const lastDay = new Date(year, month + 1, 0);
  const sundayOffset = (7 - lastDay.getDay()) % DAYS_IN_WEEK;
  const totalDays = mondayOffset + lastDay.getDate() + sundayOffset;
  const weeks = [];

  for (let offset = 0; offset < totalDays; offset += DAYS_IN_WEEK) {
    const week = [];
    for (let day = 0; day < DAYS_IN_WEEK; day += 1) {
      week.push(
        new Date(
          gridStart.getFullYear(),
          gridStart.getMonth(),
          gridStart.getDate() + offset + day,
        ),
      );
    }
    weeks.push(week);
  }

  return weeks;
}

/** Форматирует дату так же, как заголовок выбранного дня в интерфейсе. */
export function formatDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('formatDate: ожидается корректный объект Date');
  }

  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}
