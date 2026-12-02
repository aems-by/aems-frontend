import { instance } from ".";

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
};
