import { today, evenDaySlots, oddDaySlots } from './database.js';

export const DELAY_MS = 600;

function sendJson(response, status, data) {
  if (response.destroyed) return;
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(data));
}

function readDate(searchParams) {
  const names = ['day', 'month', 'year'];
  if (names.some((name) => !/^\d+$/.test(searchParams.get(name) ?? ''))) return null;
  const [day, month, year] = names.map((name) => Number(searchParams.get(name)));
  if (year < 1000 || year > 9999 || month > 11 || day < 1 || day > 31) return null;
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return { day, month, year };
}

export function createBookingMiddleware({ delayMs = DELAY_MS } = {}) {
  return async function bookingMiddleware(request, response, next) {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return next();
    try {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      if (request.aborted || response.destroyed) return;
      if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        return sendJson(response, 405, { error: 'Этот запрос поддерживает только GET.' });
      }
      if (url.pathname === '/api/booking/today') return sendJson(response, 200, today);
      if (url.pathname === '/api/slots') {
        const date = readDate(url.searchParams);
        if (!date) return sendJson(response, 400, { error: 'Укажите корректную дату.' });
        const requested = new Date(date.year, date.month, date.day);
        const serverToday = new Date(today.year, today.month, today.day);
        const slots = requested < serverToday ? [] : date.day % 2 === 0 ? evenDaySlots : oddDaySlots;
        return sendJson(response, 200, { date, slots });
      }
      return sendJson(response, 404, { error: 'Запрошенные данные не найдены.' });
    } catch {
      return sendJson(response, 500, { error: 'Сервер временно недоступен. Попробуйте ещё раз.' });
    }
  };
}

export default function bookingServer() {
  return {
    name: 'pink-room-booking-api',
    configureServer(server) {
      server.middlewares.use(createBookingMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createBookingMiddleware());
    },
  };
}
