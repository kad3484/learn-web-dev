const BASE_URL = "/api";

async function requestJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    let message = `Ошибка сервера (${response.status}). Попробуйте ещё раз.`;
    try {
      const errorBody = await response.json();
      if (errorBody && errorBody.error) {
        message = errorBody.error;
      }
    } catch {
      // Ответ не в формате JSON — оставляем стандартное сообщение
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchToday() {
  return requestJson(`${BASE_URL}/booking/today`);
}

export function fetchSlots(date) {
  const params = new URLSearchParams({
    day: String(date.day),
    month: String(date.month),
    year: String(date.year),
  });

  return requestJson(`${BASE_URL}/slots?${params.toString()}`);
}
