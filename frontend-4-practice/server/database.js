// «Сегодня» задаётся сервером, а не часами браузера.
// Месяц начинается с нуля: 9 — октябрь. Дату можно менять для проверки.
export const today = { day: 18, month: 9, year: 2026 };

export const evenDaySlots = [
  { time: '10:00', available: true },
  { time: '11:30', available: true },
  { time: '13:00', available: false },
  { time: '14:30', available: true },
  { time: '16:00', available: true },
  { time: '17:30', available: false },
];

export const oddDaySlots = [
  { time: '10:00', available: true },
  { time: '11:30', available: false },
  { time: '13:00', available: true },
  { time: '14:30', available: true },
  { time: '16:00', available: false },
  { time: '17:30', available: true },
];
