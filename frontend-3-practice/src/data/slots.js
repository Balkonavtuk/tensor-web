/** Демонстрационные интервалы записи в течение дня. */
export const SLOT_TIMES = [
  '10:00',
  '11:30',
  '13:00',
  '14:30',
  '16:00',
  '17:30',
];

export const DEFAULT_TIME = '14:30';

/**
 * Возвращает доступность каждого временного интервала на выбранную дату.
 * Для демонстрации расписание меняется в зависимости от чётности числа:
 * на чётные даты заняты 13:00 и 17:30, на нечётные — 11:30 и 16:00.
 */
export function getSlotsForDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('getSlotsForDate: ожидается корректный объект Date');
  }

  const busyTimes = date.getDate() % 2 === 0
    ? new Set(['13:00', '17:30'])
    : new Set(['11:30', '16:00']);

  return SLOT_TIMES.map((time) => ({
    time,
    available: !busyTimes.has(time),
  }));
}

/** Выбирает предпочтительное время 14:30, а затем первый свободный слот. */
export function getDefaultTime(slots) {
  if (!Array.isArray(slots)) return null;

  const preferredSlot = slots.find(
    (slot) => slot?.time === DEFAULT_TIME && slot.available,
  );
  if (preferredSlot) return preferredSlot.time;

  return slots.find((slot) => slot?.available)?.time ?? null;
}
