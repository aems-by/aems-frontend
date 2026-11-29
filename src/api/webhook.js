import { instance } from ".";

// Подписки пользователя на события портала (вебхуки)
export const webhookApi = {
  list: () => instance.get(`/webhook/webhooks`),
  create: (body) => instance.post(`/webhook/webhooks`, body),
  update: (webhookId, body) =>
    instance.patch(`/webhook/webhooks/${webhookId}`, body),
  rotateSecret: (webhookId) =>
    instance.post(`/webhook/webhooks/${webhookId}/rotate`, {}),
  remove: (webhookId) => instance.delete(`/webhook/webhooks/${webhookId}`),
};

// типы событий, на которые можно подписаться (должны совпадать с бэком)
export const WEBHOOK_EVENTS = [
  "registration.created",
  "registration.status_changed",
  "event.created",
];
