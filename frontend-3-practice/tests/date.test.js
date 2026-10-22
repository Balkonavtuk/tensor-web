import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendarGrid, compareDates, isDateSelectable, formatDate } from '../src/data/date.js';
import { getSlotsForDate } from '../src/data/slots.js';

test('Календарь учитывает високосный год и полные недели', () => {
  const february = buildCalendarGrid(2024, 1);
  assert.equal(february.flat().filter((date) => date.getMonth() === 1).length, 29);
  assert.equal(buildCalendarGrid(2026, 2).length, 6);
  assert.equal(buildCalendarGrid(2026, 9).length, 5);
  for (const week of february) {
    assert.equal(week.length, 7);
    assert.equal(week[0].getDay(), 1);
    assert.equal(week[6].getDay(), 0);
  }
});

test('Сегодня доступно целиком, прошлые даты запрещены', () => {
  const today = new Date(2026, 9, 18, 19);
  assert.equal(compareDates(new Date(2026, 9, 18, 1), today), 0);
  assert.equal(isDateSelectable(17, 9, 2026, today), false);
  assert.equal(isDateSelectable(18, 9, 2026, today), true);
  assert.equal(isDateSelectable(1, 0, 2027, today), true);
  assert.equal(formatDate(today), 'Воскресенье, 18 октября 2026');
});

test('Расписание зависит от дня и содержит доступные и занятые слоты', () => {
  const even = getSlotsForDate(new Date(2026, 9, 18));
  const odd = getSlotsForDate(new Date(2026, 9, 19));
  assert.equal(even.length, 6);
  assert.notDeepEqual(even, odd);
  assert.equal(even.find((slot) => slot.time === '13:00').available, false);
  assert.equal(odd.find((slot) => slot.time === '16:00').available, false);
  assert.ok(even.some((slot) => slot.available));
  assert.ok(odd.some((slot) => slot.available));
});
