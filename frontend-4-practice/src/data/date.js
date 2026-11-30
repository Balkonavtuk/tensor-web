export const MONTHS_NOMINATIVE = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

export const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

export const DAYS_OF_WEEK = [
  'воскресенье', 'понедельник', 'вторник', 'среда',
  'четверг', 'пятница', 'суббота',
];

export const WEEKDAYS_SHORT = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

export function toLocalDate({ day, month, year }) {
  return new Date(year, month, day);
}

export function compareDates(first, second) {
  const firstValue = new Date(first.getFullYear(), first.getMonth(), first.getDate()).getTime();
  const secondValue = new Date(second.getFullYear(), second.getMonth(), second.getDate()).getTime();
  return Math.sign(firstValue - secondValue);
}

export function isDateSelectable(date, today) {
  return compareDates(date, today) >= 0;
}

export function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  // Calendar starts on Monday; JavaScript's getDay() starts on Sunday.
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const firstCell = new Date(year, month, 1 - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    return new Date(firstCell.getFullYear(), firstCell.getMonth(), firstCell.getDate() + index);
  });
}

export function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function datePartsToKey({ day, month, year }) {
  return toDateKey(new Date(year, month, day));
}

export function formatDate(date) {
  if (!date) return 'Дата не выбрана';
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()} года`;
}

export function formatDateWithoutWeekday(date) {
  if (!date) return '';
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()} года`;
}
