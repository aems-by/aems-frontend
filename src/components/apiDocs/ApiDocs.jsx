import { useState } from "react";
import { Card, Segmented, Tag, Typography } from "antd";
import { ApiOutlined, LinkOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import "./sass/api-docs.scss";

const { Title, Paragraph, Text } = Typography;

// Пример запроса — подставляется в код-блоки документации
function Code({ children }) {
  return <pre className="api-docs__code">{children}</pre>;
}

// Языки примеров кода (правая колонка, показывается только на ПК)
const LANGS = [
  { label: "cURL", value: "curl" },
  { label: "Python", value: "python" },
  { label: "JavaScript", value: "javascript" },
];

// JSON-тело запроса → литерал Python (true/false/null → True/False/None)
function toPythonLiteral(body) {
  return body
    .replace(/\btrue\b/g, "True")
    .replace(/\bfalse\b/g, "False")
    .replace(/\bnull\b/g, "None");
}

function curlExample({ method, url, body }) {
  const head = `curl${method === "GET" ? "" : ` -X ${method}`} -H "X-API-Key: aems_..."`;
  if (!body) {
    return `${head} "${url}"`;
  }
  return `${head} -H "Content-Type: application/json" \\
  -d '${body}' \\
  "${url}"`;
}

function pythonExample({ method, url, body }) {
  const lines = ["import requests", "", `url = "${url}"`];
  lines.push(
    body
      ? 'headers = {"X-API-Key": "aems_...", "Content-Type": "application/json"}'
      : 'headers = {"X-API-Key": "aems_..."}'
  );
  if (body) {
    lines.push(
      `payload = ${toPythonLiteral(body)}`,
      "",
      `resp = requests.request("${method}", url, headers=headers, json=payload)`
    );
  } else {
    lines.push("", `resp = requests.${method.toLowerCase()}(url, headers=headers)`);
  }
  lines.push("print(resp.status_code, resp.text)");
  return lines.join("\n");
}

function jsExample({ method, url, body }) {
  const lines = [
    `const res = await fetch("${url}", {`,
    `  method: "${method}",`,
    "  headers: {",
  ];
  if (body) {
    lines.push('    "Content-Type": "application/json",');
  }
  lines.push('    "X-API-Key": "aems_...",', "  },");
  if (body) {
    lines.push(`  body: JSON.stringify(${body}),`);
  }
  lines.push(
    "});",
    "const data = await res.json();",
    "console.log(res.status, data);"
  );
  return lines.join("\n");
}

function buildExample(lang, endpoint) {
  if (lang === "python") {
    return pythonExample(endpoint);
  }
  if (lang === "javascript") {
    return jsExample(endpoint);
  }
  return curlExample(endpoint);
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
  const [lang, setLang] = useState("curl");

  const base = "https://aems.by";

  // эндпоинт: method, path — как показывается в документации,
  // url — рабочий пример (с конкретными id и query), body — JSON-тело
  const ep = (method, path, desc, url, body) => ({
    method,
    path,
    desc,
    url: url || base + path,
    ...(body ? { body } : {}),
  });

  // полный набор эндпоинтов открытого API (секции: служебное, мероприятия,
  // заявки, участники и сертификаты, вебхуки)
  const endpoints = [
    ep("GET", "/api/open/me", t("API_DOCS.ENDPOINT_ME")),
    ep("GET", "/api/open/meta", t("API_DOCS.ENDPOINT_META")),
    ep("GET", "/api/open/stats", t("API_DOCS.ENDPOINT_STATS")),
    ep("GET", "/api/open/events", t("API_DOCS.ENDPOINT_EVENTS")),
    ep(
      "GET",
      "/api/open/events/{event_id}",
      t("API_DOCS.ENDPOINT_EVENT"),
      `${base}/api/open/events/1`
    ),
    ep(
      "GET",
      "/api/open/events/{event_id}/nominations",
      t("API_DOCS.ENDPOINT_NOMINATIONS"),
      `${base}/api/open/events/1/nominations`
    ),
    ep(
      "GET",
      "/api/open/events/{event_id}/teams",
      t("API_DOCS.ENDPOINT_TEAMS"),
      `${base}/api/open/events/1/teams`
    ),
    ep(
      "GET",
      "/api/open/events/{event_id}/participants",
      t("API_DOCS.ENDPOINT_EVENT_PARTICIPANTS"),
      `${base}/api/open/events/1/participants`
    ),
    ep(
      "GET",
      "/api/open/events/{event_id}/standings",
      t("API_DOCS.ENDPOINT_STANDINGS"),
      `${base}/api/open/events/1/standings`
    ),
    ep(
      "GET",
      "/api/open/events/{event_id}/registrations?status=confirmed",
      t("API_DOCS.ENDPOINT_REGISTRATIONS"),
      `${base}/api/open/events/1/registrations?status=confirmed`
    ),
    ep(
      "POST",
      "/api/open/events/{event_id}/registrations",
      t("API_DOCS.ENDPOINT_CREATE_REGISTRATION"),
      `${base}/api/open/events/1/registrations`,
      `{"email": "guest@example.com", "answers": {}}`
    ),
    ep(
      "GET",
      "/api/open/registrations",
      t("API_DOCS.ENDPOINT_REGISTRATIONS_ALL"),
      `${base}/api/open/registrations?email=ivan&limit=50`
    ),
    ep(
      "GET",
      "/api/open/registrations/{registration_id}",
      t("API_DOCS.ENDPOINT_REGISTRATION"),
      `${base}/api/open/registrations/10`
    ),
    ep(
      "PATCH",
      "/api/open/registrations/{registration_id}/status",
      t("API_DOCS.ENDPOINT_REGISTRATION_STATUS"),
      `${base}/api/open/registrations/10/status`,
      `{"status": "confirmed"}`
    ),
    ep(
      "DELETE",
      "/api/open/registrations/{registration_id}",
      t("API_DOCS.ENDPOINT_REGISTRATION_DELETE"),
      `${base}/api/open/registrations/10`
    ),
    ep(
      "GET",
      "/api/open/participants",
      t("API_DOCS.ENDPOINT_PARTICIPANTS"),
      `${base}/api/open/participants?email=ivan&limit=50`
    ),
    ep(
      "GET",
      "/api/open/participants/{participant_id}",
      t("API_DOCS.ENDPOINT_PARTICIPANT"),
      `${base}/api/open/participants/1`
    ),
    ep(
      "GET",
      "/api/open/participants/{participant_id}/certificates",
      t("API_DOCS.ENDPOINT_PARTICIPANT_CERTIFICATES"),
      `${base}/api/open/participants/1/certificates`
    ),
    ep(
      "GET",
      "/api/open/certificates",
      t("API_DOCS.ENDPOINT_CERTIFICATES"),
      `${base}/api/open/certificates?event_name=Олимпиада`
    ),
    ep("GET", "/api/open/webhooks", t("API_DOCS.ENDPOINT_WEBHOOKS")),
    ep(
      "POST",
      "/api/open/webhooks",
      t("API_DOCS.ENDPOINT_WEBHOOK_CREATE"),
      `${base}/api/open/webhooks`,
      `{"url": "https://example.com/hook", "events": ["registration.created"]}`
    ),
    ep(
      "PATCH",
      "/api/open/webhooks/{webhook_id}",
      t("API_DOCS.ENDPOINT_WEBHOOK_UPDATE"),
      `${base}/api/open/webhooks/1`,
      `{"is_active": false}`
    ),
    ep(
      "POST",
      "/api/open/webhooks/{webhook_id}/rotate",
      t("API_DOCS.ENDPOINT_WEBHOOK_ROTATE"),
      `${base}/api/open/webhooks/1/rotate`
    ),
    ep(
      "DELETE",
      "/api/open/webhooks/{webhook_id}",
      t("API_DOCS.ENDPOINT_WEBHOOK_DELETE"),
      `${base}/api/open/webhooks/1`
    ),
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
        <Code>
          {buildExample(lang, { method: "GET", url: `${base}/api/open/me` })}
        </Code>
        <Paragraph className="api-docs__note">
          <Text type="secondary">{t("API_DOCS.AUTH_NOTE")}</Text>
        </Paragraph>
      </Card>

      <Card
        title={t("API_DOCS.ENDPOINTS_TITLE")}
        className="api-docs__card"
        extra={
          <Segmented
            size="small"
            options={LANGS}
            value={lang}
            onChange={setLang}
          />
        }
      >
        <div className="api-docs__endpoints">
          {endpoints.map((endpoint) => (
            <div key={endpoint.path + endpoint.method} className="api-docs__endpoint">
              <div className="api-docs__endpoint-info">
                <div className="api-docs__endpoint-head">
                  <Tag color={METHOD_COLORS[endpoint.method] || "blue"}>
                    {endpoint.method}
                  </Tag>
                  <Text code>{endpoint.path}</Text>
                </div>
                <Paragraph className="api-docs__endpoint-desc">
                  {endpoint.desc}
                </Paragraph>
              </div>
              <div className="api-docs__endpoint-code">
                <Code>{buildExample(lang, endpoint)}</Code>
              </div>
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
