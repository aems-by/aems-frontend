import { instance } from ".";
import { API_URL } from "@/const";

// Публичные профили (aems.by/{slug}) — отдельная сущность:
// страница создаётся с нуля (шапка + контент-блоки).
// Управление доступно только администратору с адресом
// полного доступа — на бэке проверяется IP.
export const publicProfileApi = {
  // список всех профилей (для раздела «Публичные профили»)
  list: () => instance.get(`/public_profile/`).then((res) => res.data),
  // один профиль для редактора
  get: (profileId) =>
    instance.get(`/public_profile/${profileId}`).then((res) => res.data),
  // публичный профиль по слагу (без авторизации)
  getBySlug: (slug) =>
    instance.get(`/public_profile/slug/${slug}`).then((res) => res.data),
  create: (body) =>
    instance.post(`/public_profile/`, body).then((res) => res.data),
  update: (profileId, body) =>
    instance.patch(`/public_profile/${profileId}`, body).then((res) => res.data),
  remove: (profileId) =>
    instance.delete(`/public_profile/${profileId}`).then((res) => res.data),
  // загрузка фото (шапка/галерея) — возвращает пути сохранённых файлов
  uploadPhotos: (profileId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return instance
      .post(`/public_profile/${profileId}/photos`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data);
  },

  // ── блок «Яндекс Музыка» ────────────────────────────────────
  // Токен хранится только на сервере: здесь доступен лишь статус
  // (сохранён/нет), сам токен бэкенд наружу никогда не отдаёт.
  getYandexToken: (profileId) =>
    instance
      .get(`/public_profile/${profileId}/yandex_music/token`)
      .then((res) => res.data),
  setYandexToken: (profileId, token) =>
    instance
      .put(`/public_profile/${profileId}/yandex_music/token`, { token })
      .then((res) => res.data),
  deleteYandexToken: (profileId) =>
    instance
      .delete(`/public_profile/${profileId}/yandex_music/token`)
      .then((res) => res.data),
  // текущий трек для публичной страницы (без авторизации)
  getYandexTrack: (profileId) =>
    instance
      .get(`/public_profile/${profileId}/yandex_music/track`)
      .then((res) => res.data),
  // обложка идёт через наш сервер: браузер не ходит в Яндекс напрямую
  yandexCoverUrl: (profileId) =>
    `${API_URL}/api/public_profile/${profileId}/yandex_music/cover`,
};
