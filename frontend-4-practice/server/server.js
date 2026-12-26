import { getTodayData, getSlotsByDate } from "./database.js";

// Имитация сетевой задержки (поставьте 0 для мгновенных ответов)
export const DELAY_MS = 600;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export function mockApiPlugin() {
  return {
    name: "mock-api-plugin",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith("/api/")) {
          next();
          return;
        }

        const url = new URL(req.url, "http://localhost");
        const { pathname } = url;

        if (DELAY_MS > 0) {
          await delay(DELAY_MS);
        }

        // Для ручной проверки сценария ошибки: добавьте ?error=1 к URL
        if (url.searchParams.get("error") === "1") {
          sendJson(res, 500, {
            error: "Внутренняя ошибка сервера. Попробуйте ещё раз.",
          });
          return;
        }

        if (req.method === "GET" && pathname === "/api/booking/today") {
          sendJson(res, 200, getTodayData());
          return;
        }

        if (req.method === "GET" && pathname === "/api/slots") {
          const dayParam = url.searchParams.get("day");
          const monthParam = url.searchParams.get("month");
          const yearParam = url.searchParams.get("year");

          const day = Number(dayParam);
          const month = Number(monthParam);
          const year = Number(yearParam);

          const isValidParams =
            dayParam !== null &&
            monthParam !== null &&
            yearParam !== null &&
            dayParam !== "" &&
            monthParam !== "" &&
            yearParam !== "" &&
            Number.isInteger(day) &&
            Number.isInteger(month) &&
            Number.isInteger(year) &&
            day >= 1 &&
            day <= 31 &&
            month >= 0 &&
            month <= 11 &&
            year >= 1970 &&
            year <= 2100;

          if (!isValidParams) {
            sendJson(res, 400, {
              error: "Некорректные параметры даты. Ожидаются day (1–31), month (0–11), year.",
            });
            return;
          }

          const checkDate = new Date(year, month, day);
          if (
            checkDate.getFullYear() !== year ||
            checkDate.getMonth() !== month ||
            checkDate.getDate() !== day
          ) {
            sendJson(res, 400, { error: "Указанная дата не существует в календаре." });
            return;
          }

          sendJson(res, 200, getSlotsByDate(day, month, year));
          return;
        }

        sendJson(res, 404, { error: `Эндпоинт ${pathname} не найден.` });
      });
    },
  };
}
