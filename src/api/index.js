import axios from "axios";
import { ERRORS } from "@/errors";
import { message } from "antd";
import { GlobalOutlined } from "@ant-design/icons";
import { API_URL } from "@/const";

export * from "./auth";
export * from "./competencies";
export * from "./event";
export * from "./team_participant";
export * from "./judgment";
export * from "./match";
export * from "./participant";
export * from "./team";
export * from "./timeMatches";
export * from "./user";
export * from "./feedback";
export * from "./appeal";
export * from "./organizers";
export * from "./notification";
export * from "./certificates";
export * from "./webauthn";
export * from "./eventRegistration";
export * from "./apiKey";
export * from "./webhook";
export * from "./publicProfile";

// /user/profile — проверка авторизации при загрузке (401 для гостя — норма);
// get_certificate_by_id — 404 показывается локальным блоком на странице
// проверки, глобальный тост только дублировал бы сообщение;
// public_card — карточка участника рисует своё состояние «не найден»;
// webauthn/login — ошибки входа по ключу показывает сама страница входа
// (message.error), глобальный тост дублировал бы их;
// check_status — страница «Проверка регистрации» рисует своё состояние
// (заявка не найдена / лимит запросов), глобальный тост дублировал бы его;
// public_profile — раздел публичных профилей и страница профиля
// рисуют свои состояния (нет прав / профиль не найден), глобальный
// тост дублировал бы их;
// my_ip — статус сервера показывает красной точкой скрытое меню
// настроек, тост дублировал бы индикатор
const excludedUrls = [
  "/user/profile",
  "/user/my_ip",
  "get_certificate_by_id",
  "public_card",
  "webauthn/login",
  "check_status",
  "public_profile",
];

export const instance = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true",
  },
  credentials: "include",
});

instance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const requestUrl = error?.config?.url;

    if (requestUrl && !excludedUrls.some((url) => requestUrl.includes(url))) {
      if (error.response) {
        const ERROR_TEXT = error?.response?.data?.detail?.error;
        // ошибка о запрете входа по IP — показываем с иконкой Ant Design
        if (ERROR_TEXT === "ip_not_allowed") {
          message.error({
            content: (
              <span>
                <GlobalOutlined style={{ color: "#ff4d4f" }} />{" "}
                {ERRORS.getError(ERROR_TEXT)}
              </span>
            ),
            duration: 8,
          });
        } else {
          message.error(ERRORS.getError(ERROR_TEXT));
        }
      }
    }

    return Promise.reject(error);
  }
);
