import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { act, createElement, StrictMode } from 'react';
import { JSDOM } from 'jsdom';
import App from '../node_modules/.practice-tests/App.js';
import { dateKey, formatSelection, getToday } from '../src/data/date.js';
import { getSlotsForDate } from '../src/data/slots.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// JSDOM не реализует открытие нативного диалога браузера.
dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
const { createRoot } = await import('react-dom/client');
let root;

beforeEach(async () => {
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(() => root.render(createElement(StrictMode, null, createElement(App))));
});

afterEach(async () => {
  await act(() => root.unmount());
  document.body.replaceChildren();
});

async function click(selector) {
  const element = document.querySelector(selector);
  assert.ok(element, `Элемент существует: ${selector}`);
  await act(() => element.click());
}

test('Сценарий 1: сразу выбраны сегодня и время, прошлые дни заблокированы', () => {
  const today = getToday();
  assert.ok(document.getElementById(`day-${dateKey(today)}`).checked);
  assert.ok(document.getElementById('time-1430').checked);
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(today, '14:30'));
  assert.equal(document.querySelectorAll('.time-picker__input').length, 6);
  assert.equal(document.querySelector('.availability__continue').disabled, false);
  for (const input of document.querySelectorAll('.calendar__input')) {
    const [year, month, day] = input.value.split('-').map(Number);
    if (new Date(year, month - 1, day) < today) assert.ok(input.disabled);
  }
});

test('Сценарий 2: другой день сбрасывает время, свободный слот обновляет панель', async () => {
  const today = getToday();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  await click(`label[for="day-${dateKey(tomorrow)}"]`);

  assert.ok(document.getElementById(`day-${dateKey(tomorrow)}`).checked);
  assert.equal(document.querySelector('.time-picker__input:checked'), null);
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(tomorrow, null));
  assert.ok(document.querySelector('.availability__continue').disabled);
  const slots = getSlotsForDate(tomorrow);
  for (const slot of slots) {
    assert.equal(document.getElementById(`time-${slot.time.replace(':', '')}`).disabled, !slot.available);
  }

  const busy = slots.find((slot) => !slot.available);
  await click(`label[for="time-${busy.time.replace(':', '')}"]`);
  assert.equal(document.querySelector('.time-picker__input:checked'), null);

  await click('label[for="time-1000"]');
  assert.ok(document.getElementById('time-1000').checked);
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(tomorrow, '10:00'));
  assert.equal(document.querySelector('.availability__continue').disabled, false);
  await click('.availability__continue');
  assert.ok(document.querySelector('dialog').open);
  assert.equal(document.querySelector('.appointment-dialog__details').textContent, formatSelection(tomorrow, '10:00'));
});

test('Сценарий 3: месяцы переходят между годами, выбор работает после рендеров', async () => {
  const today = getToday();
  for (let month = today.getMonth(); month < 12; month += 1) {
    await click('[aria-label="Следующий месяц"]');
  }
  assert.equal(document.querySelector('.calendar__month').textContent, `Январь ${today.getFullYear() + 1}`);
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(today, '14:30'));
  await click('[aria-label="Предыдущий месяц"]');
  assert.equal(document.querySelector('.calendar__month').textContent, `Декабрь ${today.getFullYear()}`);
  await click('[aria-label="Следующий месяц"]');

  const nextYear = new Date(today.getFullYear() + 1, 0, 1);
  await click(`label[for="day-${dateKey(nextYear)}"]`);
  assert.ok(document.getElementById(`day-${dateKey(nextYear)}`).checked);
  assert.equal(document.querySelector('.time-picker__input:checked'), null);
  await click('label[for="time-1430"]');
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(nextYear, '14:30'));

  for (let month = 0; month < 13; month += 1) await click('[aria-label="Предыдущий месяц"]');
  assert.equal(document.querySelector('.calendar__month').textContent, `Декабрь ${today.getFullYear() - 1}`);
  assert.ok([...document.querySelectorAll('.calendar__input')].every((input) => input.disabled));
  await click('.calendar__day');
  assert.equal(document.querySelector('.selection__title').textContent, formatSelection(nextYear, '14:30'));
});
