'use strict';

// 1. Данные. Месяцы в Date нумеруются с нуля: январь — 0.
const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];
const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];
const DAYS_OF_WEEK = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота',
];
const SLOT_TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'];

// 2. Состояние страницы. Сегодня берём с часов компьютера.
const state = {
  today: null,
  currentMonth: 0,
  currentYear: 0,
  selectedDay: null,
  selectedTime: null,
  slots: [],
};

const elements = {};

// 3. Чистые функции: не меняют состояние и не обращаются к DOM.
function compareDates(date1, date2) {
  const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return Math.sign(first.getTime() - second.getTime());
}

function isDateSelectable(day, month, year, today) {
  return compareDates(new Date(year, month, day), today) >= 0;
}

// Сетка начинается с понедельника; соседние месяцы дополняют крайние недели.
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const numberOfWeeks = Math.ceil((offset + daysInMonth) / 7);
  const weeks = [];

  for (let week = 0; week < numberOfWeeks; week += 1) {
    const days = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      days.push(new Date(year, month, week * 7 + weekday - offset + 1));
    }
    weeks.push(days);
  }

  return weeks;
}

function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

// Демонстрационное расписание: на чётные и нечётные даты заняты разные слоты.
// Для одной и той же даты результат всегда одинаковый.
function getSlotsForDate(date) {
  const busyTimes = date.getDate() % 2 === 0
    ? ['13:00', '17:30']
    : ['11:30', '16:00'];

  return SLOT_TIMES.map((time) => ({ time, available: !busyTimes.includes(time) }));
}

function getSelectionText() {
  const date = formatDate(state.selectedDay);
  return `${date} • ${state.selectedTime || 'Выберите время'}`;
}

// 4. Рендер. После innerHTML старые элементы удалены — вешаем события заново.
function renderCalendar() {
  elements.month.textContent = `${MONTHS_NOMINATIVE[state.currentMonth]} ${state.currentYear}`;

  elements.days.innerHTML = buildCalendarGrid(state.currentYear, state.currentMonth)
    .flat()
    .map((date) => {
      const day = date.getDate();
      const month = date.getMonth();
      const year = date.getFullYear();
      const outsideClass = month !== state.currentMonth ? ' calendar__day--outside' : '';
      const selectable = isDateSelectable(day, month, year, state.today);
      const disabledClass = selectable ? '' : ' calendar__cell--disabled';
      const selected = compareDates(date, state.selectedDay) === 0;
      const isToday = compareDates(date, state.today) === 0;
      const id = `day-${year}-${month + 1}-${day}`;

      return `
        <div class="calendar__cell${disabledClass}">
          <input class="calendar__input" type="radio" name="date"
            id="${id}" form="appointment-form" value="${year}-${month + 1}-${day}"
            data-day="${day}" data-month="${month}" data-year="${year}"
            ${selected ? 'checked' : ''} ${selectable ? '' : 'disabled'}
            ${isToday ? 'aria-current="date"' : ''}>
          <label class="calendar__day${outsideClass}" for="${id}"
            aria-label="${formatDate(date)}">${day}</label>
        </div>`;
    })
    .join('');

  elements.days.querySelectorAll('.calendar__input').forEach((input) => {
    input.addEventListener('change', onDayClick);
  });
}

function renderTimeSlots() {
  const date = state.selectedDay;
  elements.date.textContent = `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;

  elements.slots.innerHTML = state.slots.map((slot) => {
    const id = `time-${slot.time.replace(':', '')}`;
    return `
      <div class="time-picker__option">
        <input class="time-picker__input" type="radio" name="time" id="${id}"
          value="${slot.time}" required ${slot.available ? '' : 'disabled'}
          ${slot.time === state.selectedTime ? 'checked' : ''}>
        <label class="time-picker__label" for="${id}"
          ${slot.available ? '' : 'title="Это время уже занято"'}>
          ${slot.time}${slot.available ? '' : '<span class="visually-hidden"> — занято</span>'}
        </label>
      </div>`;
  }).join('');

  elements.slots.querySelectorAll('.time-picker__input').forEach((input) => {
    input.addEventListener('change', onTimeSlotClick);
  });
}

function updateBottomBar() {
  elements.summary.textContent = getSelectionText();
  elements.continueButton.disabled = !state.selectedTime;
}

// 5. Обработчики.
function onDayClick(event) {
  const input = event.currentTarget;
  const day = Number(input.dataset.day);
  const month = Number(input.dataset.month);
  const year = Number(input.dataset.year);
  if (!isDateSelectable(day, month, year, state.today)) return;

  const nextDate = new Date(year, month, day);
  if (compareDates(nextDate, state.selectedDay) === 0) return;

  state.selectedDay = nextDate;
  state.currentMonth = month;
  state.currentYear = year;
  state.selectedTime = null; // Время от предыдущего дня обязательно сбрасывается.
  state.slots = getSlotsForDate(nextDate);

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  document.getElementById(input.id).focus({ preventScroll: true });
}

function onTimeSlotClick(event) {
  const input = event.currentTarget;
  const slot = state.slots.find((item) => item.time === input.value);
  if (!slot || !slot.available || input.disabled) return;

  state.selectedTime = slot.time;
  updateBottomBar();
}

function setupMonthNavigation() {
  function changeMonth(offset) {
    // Date автоматически обрабатывает переходы декабрь ↔ январь.
    const nextMonth = new Date(state.currentYear, state.currentMonth + offset, 1);
    state.currentMonth = nextMonth.getMonth();
    state.currentYear = nextMonth.getFullYear();
    renderCalendar();
  }

  elements.previousMonth.addEventListener('click', () => changeMonth(-1));
  elements.nextMonth.addEventListener('click', () => changeMonth(1));
}

function onContinue(event) {
  event.preventDefault();
  const slot = state.slots.find((item) => item.time === state.selectedTime);
  if (!slot || !slot.available || compareDates(state.selectedDay, state.today) < 0) return;

  elements.dialogDetails.textContent = getSelectionText();
  elements.dialog.showModal();
}

// 6. Инициализация: сразу показываем сегодняшний день, его слоты и выбранное время.
function init() {
  elements.month = document.querySelector('#calendar-month');
  elements.days = document.querySelector('#calendar-days');
  elements.date = document.querySelector('#selected-date');
  elements.slots = document.querySelector('#time-slots');
  elements.summary = document.querySelector('#selection-summary');
  elements.continueButton = document.querySelector('#continue-button');
  elements.previousMonth = document.querySelector('#previous-month');
  elements.nextMonth = document.querySelector('#next-month');
  elements.form = document.querySelector('#appointment-form');
  elements.dialog = document.querySelector('#appointment-dialog');
  elements.dialogDetails = document.querySelector('#dialog-details');

  const now = new Date();
  state.today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  state.selectedDay = new Date(state.today);
  state.currentMonth = state.today.getMonth();
  state.currentYear = state.today.getFullYear();
  state.slots = getSlotsForDate(state.selectedDay);
  const defaultSlot = state.slots.find((slot) => slot.time === '14:30' && slot.available)
    || state.slots.find((slot) => slot.available);
  state.selectedTime = defaultSlot ? defaultSlot.time : null;

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
  setupMonthNavigation();
  elements.form.addEventListener('submit', onContinue);
}

document.addEventListener('DOMContentLoaded', init);
