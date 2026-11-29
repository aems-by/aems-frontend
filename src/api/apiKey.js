import { instance } from ".";

// Персональный API-ключ пользователя (открытые API и вебхуки)
export const apiKeyApi = {
  // текущий ключ или null, если ещё не выпущен
  get: () => instance.get(`/api_key/key`),
  // выпустить ключ или заменить его на новый (старый перестаёт работать)
  regenerate: () => instance.post(`/api_key/key/regenerate`, {}),
};
