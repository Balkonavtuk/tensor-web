async function requestJson(url, { signal } = {}) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Не удалось связаться с сервером. Попробуйте ещё раз.');
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('Сервер вернул некорректный ответ. Попробуйте ещё раз.');
  }
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Не удалось загрузить данные. Попробуйте ещё раз.');
  }
  return data;
}

function isValidDate(date) {
  if (!date || !['day', 'month', 'year'].every((key) => Number.isInteger(date[key]))) return false;
  if (date.year < 1000 || date.year > 9999 || date.month < 0 || date.month > 11) return false;
  const parsed = new Date(date.year, date.month, date.day);
  return parsed.getDate() === date.day && parsed.getMonth() === date.month;
}

export async function fetchToday(options) {
  const date = await requestJson('/api/booking/today', options);
  if (!isValidDate(date)) throw new Error('Не удалось получить текущую дату с сервера.');
  return date;
}

export async function fetchSlots(date, options) {
  const params = new URLSearchParams({ day: date.getDate(), month: date.getMonth(), year: date.getFullYear() });
  const data = await requestJson(`/api/slots?${params}`, options);
  if (!isValidDate(data?.date) || !Array.isArray(data.slots)
    || data.slots.some((slot) => !slot || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.time) || typeof slot.available !== 'boolean')) {
    throw new Error('Не удалось получить корректное расписание с сервера.');
  }
  return data;
}
