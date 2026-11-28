import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Flex,
  Input,
  Typography,
} from "antd";
import {
  FormOutlined,
  SearchOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { eventRegistrationApi } from "@/api";
import { ROUTES } from "@/const";
import CheckRegistrationInfo from "@/components/checkRegistration/CheckRegistrationInfo";

import s from "./sass/check-registration.module.scss";

// Публичная проверка статуса заявки на мероприятие (без входа).
// Мероприятие задаётся ссылкой с его страницы (?event=ID) — выбора
// мероприятия на самой странице нет.
function CheckRegistration() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const eventID = useMemo(() => {
    const value = Number(searchParams.get("event"));
    return Number.isInteger(value) && value > 0 ? value : null;
  }, [searchParams]);

  const [events, setEvents] = useState([]);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState(null);

  useEffect(() => {
    let isAlive = true;
    eventRegistrationApi
      .getPublicRegistrationEvents()
      .then((data) => {
        if (isAlive) setEvents(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        // глобальный интерцептор уже показал сообщение
      })
      .finally(() => {
        if (isAlive) setIsEventsLoading(false);
      });
    return () => {
      isAlive = false;
    };
  }, []);

  const currentEvent = useMemo(
    () => events.find((event) => event.id === eventID) || null,
    [events, eventID]
  );

  const canSearch = Boolean(eventID && email.trim());

  const handleSearch = () => {
    if (!canSearch) return;
    setQuery({ eventID, email: email.trim(), stamp: Date.now() });
  };

  const items = [
    { title: t("EVENTS.EVENTS"), href: ROUTES.EVENTS.PATH },
    ...(currentEvent
      ? [
          {
            title: currentEvent.name,
            href: ROUTES.EVENTS_DESCRIPTION.PATH(eventID),
          },
        ]
      : []),
    { title: t("CHECK_REGISTRATION.TITLE") },
  ];

  // нет мероприятия в ссылке (например, зашли на страницу напрямую) —
  // выбора здесь нет, подсказываем открыть проверку со страницы события
  const isMissingEvent =
    !eventID || (!isEventsLoading && Boolean(eventID) && !currentEvent);

  return (
    <div className={s.page}>
      <Breadcrumb items={items} />
      <Typography.Title level={2} className={s.title}>
        <FormOutlined className={s.icon} />
        {t("CHECK_REGISTRATION.TITLE")}
      </Typography.Title>
      <Typography.Paragraph type="secondary" className={s.hint}>
        {t("CHECK_REGISTRATION.SEARCH")}
      </Typography.Paragraph>

      {isMissingEvent && !isEventsLoading ? (
        <Alert
          type="info"
          showIcon
          className={s.missing}
          message={t("CHECK_REGISTRATION.NO_EVENT")}
          description={t("CHECK_REGISTRATION.NO_EVENT_HINT")}
          action={
            <Button size="small" type="primary" href={ROUTES.EVENTS.PATH}>
              {t("EVENTS.EVENTS")}
            </Button>
          }
        />
      ) : (
        <Card bordered={false} className={s.searchCard}>
          <Flex vertical gap="middle">
            {currentEvent ? (
              <div className={s.eventRow}>
                <Typography.Text type="secondary">
                  {t("CHECK_REGISTRATION.EVENT_LABEL")}:
                </Typography.Text>
                <Typography.Text strong>{currentEvent.name}</Typography.Text>
              </div>
            ) : null}
            <div className={s.form}>
              <div className={s.input}>
                <Input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                  size="large"
                  type="email"
                  placeholder={t("CHECK_REGISTRATION.EMAIL_PLACEHOLDER")}
                />
              </div>
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                disabled={!canSearch}
                onClick={handleSearch}
              >
                {t("CHECK_REGISTRATION.BUTTON")}
              </Button>
            </div>
            {!isEventsLoading && events.length === 0 && (
              <Typography.Text type="secondary">
                <UserAddOutlined /> {t("CHECK_REGISTRATION.NO_EVENTS")}
              </Typography.Text>
            )}
          </Flex>
        </Card>
      )}

      <CheckRegistrationInfo query={query} />
    </div>
  );
}

export default CheckRegistration;
