import { instance } from ".";

export const appealApi = {
  // публичные
  createAppeal: (body) => instance.post(`/appeal/create_appeal`, body),
  getEvents: () =>
    instance.get(`/appeal/events`).then((response) => response.data),

  // адресаты (admin / judge)
  getAppeals: () =>
    instance.get(`/appeal/appeals`).then((response) => response.data),
  getAppeal: (appealId) =>
    instance
      .get(`/appeal/appeal`, { params: { appeal_id: appealId } })
      .then((response) => response.data),
  replyAppeal: (appealId, text) =>
    instance
      .post(`/appeal/reply`, { text }, { params: { appeal_id: appealId } })
      .then((response) => response.data),
  closeAppeal: (appealId) =>
    instance
      .post(`/appeal/close`, null, { params: { appeal_id: appealId } })
      .then((response) => response.data),
};
