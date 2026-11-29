import { Card, Tag, Typography } from "antd";
import { ApiOutlined, LinkOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import "./sass/api-docs.scss";

const { Title, Paragraph, Text } = Typography;

// Пример запроса — подставляется в код-блоки документации
function Code({ children }) {
  return <pre className="api-docs__code">{children}</pre>;
}

// цвет метода в списке эндпоинтов
const METHOD_COLORS = {
  GET: "blue",
  POST: "green",
  PATCH: "orange",
  DELETE: "red",
};

// Публичная документация открытого API и вебхуков (без входа).
// Ключ берётся в настройках пользователя; авторизация — заголовок
// X-API-Key, cookie не нужны.
function ApiDocs() {
  const { t } = useTranslation();

  const key = ' -H "X-API-Key: aems_..."';
  const base = "https://aems.by";

  // полный набор эндпоинтов открытого API (секции: служебное, мероприятия,
  // заявки, участники и сертификаты, вебхуки)
  const endpoints = [
    {
      method: "GET",
      path: "/api/open/me",
      desc: t("API_DOCS.ENDPOINT_ME"),
      example: `curl${key} ${base}/api/open/me`,
    },
    {
      method: "GET",
      path: "/api/open/meta",
      desc: t("API_DOCS.ENDPOINT_META"),
      example: `curl${key} ${base}/api/open/meta`,
    },
    {
      method: "GET",
      path: "/api/open/stats",
      desc: t("API_DOCS.ENDPOINT_STATS"),
      example: `curl${key} ${base}/api/open/stats`,
    },
    {
      method: "GET",
      path: "/api/open/events",
      desc: t("API_DOCS.ENDPOINT_EVENTS"),
      example: `curl${key} ${base}/api/open/events`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}",
      desc: t("API_DOCS.ENDPOINT_EVENT"),
      example: `curl${key} ${base}/api/open/events/1`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}/nominations",
      desc: t("API_DOCS.ENDPOINT_NOMINATIONS"),
      example: `curl${key} ${base}/api/open/events/1/nominations`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}/teams",
      desc: t("API_DOCS.ENDPOINT_TEAMS"),
      example: `curl${key} ${base}/api/open/events/1/teams`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}/participants",
      desc: t("API_DOCS.ENDPOINT_EVENT_PARTICIPANTS"),
      example: `curl${key} ${base}/api/open/events/1/participants`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}/standings",
      desc: t("API_DOCS.ENDPOINT_STANDINGS"),
      example: `curl${key} ${base}/api/open/events/1/standings`,
    },
    {
      method: "GET",
      path: "/api/open/events/{event_id}/registrations?status=confirmed",
      desc: t("API_DOCS.ENDPOINT_REGISTRATIONS"),
      example: `curl${key} "${base}/api/open/events/1/registrations?status=confirmed"`,
    },
    {
      method: "POST",
      path: "/api/open/events/{event_id}/registrations",
      desc: t("API_DOCS.ENDPOINT_CREATE_REGISTRATION"),
      example: `curl${key} -X POST -H "Content-Type: application/json" \\
  -d '{"email": "guest@example.com", "answers": {}}' \\
  ${base}/api/open/events/1/registrations`,
    },
    {
      method: "GET",
      path: "/api/open/registrations",
      desc: t("API_DOCS.ENDPOINT_REGISTRATIONS_ALL"),
      example: `curl${key} "${base}/api/open/registrations?email=ivan&limit=50"`,
    },
    {
      method: "GET",
      path: "/api/open/registrations/{registration_id}",
      desc: t("API_DOCS.ENDPOINT_REGISTRATION"),
      example: `curl${key} ${base}/api/open/registrations/10`,
    },
    {
      method: "PATCH",
      path: "/api/open/registrations/{registration_id}/status",
      desc: t("API_DOCS.ENDPOINT_REGISTRATION_STATUS"),
      example: `curl${key} -X PATCH -H "Content-Type: application/json" \\
  -d '{"status": "confirmed"}' \\
  ${base}/api/open/registrations/10/status`,
    },
    {
      method: "DELETE",
      path: "/api/open/registrations/{registration_id}",
      desc: t("API_DOCS.ENDPOINT_REGISTRATION_DELETE"),
      example: `curl${key} -X DELETE ${base}/api/open/registrations/10`,
    },
    {
      method: "GET",
      path: "/api/open/participants",
      desc: t("API_DOCS.ENDPOINT_PARTICIPANTS"),
      example: `curl${key} "${base}/api/open/participants?email=ivan&limit=50"`,
    },
    {
      method: "GET",
      path: "/api/open/participants/{participant_id}",
      desc: t("API_DOCS.ENDPOINT_PARTICIPANT"),
      example: `curl${key} ${base}/api/open/participants/1`,
    },
    {
      method: "GET",
      path: "/api/open/participants/{participant_id}/certificates",
      desc: t("API_DOCS.ENDPOINT_PARTICIPANT_CERTIFICATES"),
      example: `curl${key} ${base}/api/open/participants/1/certificates`,
    },
    {
      method: "GET",
      path: "/api/open/certificates",
      desc: t("API_DOCS.ENDPOINT_CERTIFICATES"),
      example: `curl${key} "${base}/api/open/certificates?event_name=Олимпиада"`,
    },
    {
      method: "GET",
      path: "/api/open/webhooks",
      desc: t("API_DOCS.ENDPOINT_WEBHOOKS"),
      example: `curl${key} ${base}/api/open/webhooks`,
    },
    {
      method: "POST",
      path: "/api/open/webhooks",
      desc: t("API_DOCS.ENDPOINT_WEBHOOK_CREATE"),
      example: `curl${key} -X POST -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com/hook", "events": ["registration.created"]}' \\
  ${base}/api/open/webhooks`,
    },
    {
      method: "PATCH",
      path: "/api/open/webhooks/{webhook_id}",
      desc: t("API_DOCS.ENDPOINT_WEBHOOK_UPDATE"),
      example: `curl${key} -X PATCH -H "Content-Type: application/json" \\
  -d '{"is_active": false}' ${base}/api/open/webhooks/1`,
    },
    {
      method: "POST",
      path: "/api/open/webhooks/{webhook_id}/rotate",
      desc: t("API_DOCS.ENDPOINT_WEBHOOK_ROTATE"),
      example: `curl${key} -X POST ${base}/api/open/webhooks/1/rotate`,
    },
    {
      method: "DELETE",
      path: "/api/open/webhooks/{webhook_id}",
      desc: t("API_DOCS.ENDPOINT_WEBHOOK_DELETE"),
      example: `curl${key} -X DELETE ${base}/api/open/webhooks/1`,
    },
  ];

  const webhookEvents = [
    "registration.created",
    "registration.status_changed",
    "event.created",
  ];

  return (
    <div className="api-docs">
      <Title level={2}>
        <ApiOutlined className="api-docs__title-icon" />
        {t("API_DOCS.TITLE")}
      </Title>
      <Paragraph className="api-docs__intro">{t("API_DOCS.INTRO")}</Paragraph>

      <Card title={t("API_DOCS.AUTH_TITLE")} className="api-docs__card">
        <Paragraph>{t("API_DOCS.AUTH_TEXT")}</Paragraph>
        <Code>{'curl -H "X-API-Key: aems_..." https://aems.by/api/open/me'}</Code>
        <Paragraph className="api-docs__note">
          <Text type="secondary">{t("API_DOCS.AUTH_NOTE")}</Text>
        </Paragraph>
      </Card>

      <Card title={t("API_DOCS.ENDPOINTS_TITLE")} className="api-docs__card">
        <div className="api-docs__endpoints">
          {endpoints.map((endpoint) => (
            <div key={endpoint.path + endpoint.method} className="api-docs__endpoint">
              <div className="api-docs__endpoint-head">
                <Tag color={METHOD_COLORS[endpoint.method] || "blue"}>
                  {endpoint.method}
                </Tag>
                <Text code>{endpoint.path}</Text>
              </div>
              <Paragraph className="api-docs__endpoint-desc">
                {endpoint.desc}
              </Paragraph>
              <Code>{endpoint.example}</Code>
            </div>
          ))}
        </div>
      </Card>

      <Card title={t("API_DOCS.RATE_TITLE")} className="api-docs__card">
        <Paragraph>{t("API_DOCS.RATE_TEXT")}</Paragraph>
      </Card>

      <Card
        title={
          <>
            <LinkOutlined /> {t("API_DOCS.WEBHOOKS_TITLE")}
          </>
        }
        className="api-docs__card"
      >
        <Paragraph>{t("API_DOCS.WEBHOOKS_TEXT")}</Paragraph>
        <Paragraph>
          <Text strong>{t("API_DOCS.WEBHOOKS_EVENTS_TITLE")}</Text>
        </Paragraph>
        <div className="api-docs__events">
          {webhookEvents.map((event) => (
            <Tag key={event}>{event}</Tag>
          ))}
        </div>
        <Paragraph>
          <Text strong>{t("API_DOCS.WEBHOOKS_SIGNATURE_TITLE")}</Text>
        </Paragraph>
        <Paragraph>{t("API_DOCS.WEBHOOKS_SIGNATURE_TEXT")}</Paragraph>
        <Code>
          {`X-AEMS-Event: registration.created
X-AEMS-Signature: sha256=<hex>

# проверка подписи (Node.js)
const crypto = require("crypto");
const expected = "sha256=" + crypto
  .createHmac("sha256", SECRET)
  .update(rawBody)
  .digest("hex");
const ok = crypto.timingSafeEqual(
  Buffer.from(expected),
  Buffer.from(receivedHeader)
);`}
        </Code>
        <Paragraph className="api-docs__note">
          <Text type="secondary">{t("API_DOCS.WEBHOOKS_RETRY_TEXT")}</Text>
        </Paragraph>
      </Card>

      <Card title={t("API_DOCS.GET_KEY_TITLE")} className="api-docs__card">
        <Paragraph>{t("API_DOCS.GET_KEY_TEXT")}</Paragraph>
      </Card>
    </div>
  );
}

export default ApiDocs;
