import {
  CalendarOutlined,
  HomeOutlined,
  StarOutlined,
} from "@ant-design/icons";
import noLogo from "@/assets/img/auth-background.png";
import { ROUTES, paginationLocale, API_URL } from "@/const";
import { changeDateFormat, getEventLevel, getTranslation } from "@/utils";
import { Card, List, Tooltip, Typography } from "antd";
import React from "react";
import { useNavigate } from "react-router-dom";
import { useDevice } from "@/hooks";
import { useTranslation } from "react-i18next";

// статус регистрации на мероприятии: открыт / не началась / закрыта
function useRegistrationStatus(event) {
  const { t } = useTranslation();
  const startDate = new Date(event.registration_start_date);
  const finishDate = new Date(event.registration_finish_date);
  const now = new Date();
  if (startDate <= now && now <= finishDate) {
    return { cls: "open", text: t("EVENTS.REGISTRATION_OPEN") };
  }
  if (startDate > now) {
    return { cls: "not_started", text: t("EVENTS.REGISTRATION_NOT_STARTED") };
  }
  return { cls: "closed", text: t("EVENTS.REGISTRATION_CLOSED") };
}

// карточка мероприятия в режиме «список»: маленькое лого, название,
// под ним даты/место/уровень и статус регистрации
function EventRow({ event, onClick }) {
  const { t } = useTranslation();
  const status = useRegistrationStatus(event);
  const logoSrc =
    event.logo_path !== "/" && event.logo_path
      ? `${API_URL}/${event.logo_path}`
      : noLogo;

  return (
    <Card hoverable className="events__row" onClick={onClick}>
      <div className="events__row__inner">
        <img className="events__row__logo" src={logoSrc} alt="" />
        <div className="events__row__body">
          <Typography.Title
            level={5}
            ellipsis={{ rows: 2 }}
            className="events__row__title"
          >
            {event.name}
          </Typography.Title>
          <div className="events__row__meta">
            <Typography.Text type="secondary">
              <CalendarOutlined />{" "}
              {changeDateFormat(event.holding_start_date) !==
              changeDateFormat(event.holding_finish_date) ? (
                <>
                  {t("COMMON.FROM")}{" "}
                  <Typography.Text strong>
                    {changeDateFormat(event.holding_start_date)}
                  </Typography.Text>{" "}
                  {t("COMMON.TO")}{" "}
                  <Typography.Text strong>
                    {changeDateFormat(event.holding_finish_date)}
                  </Typography.Text>
                </>
              ) : (
                <Typography.Text strong>
                  {changeDateFormat(event.holding_start_date)}
                </Typography.Text>
              )}
            </Typography.Text>
            {event.event_place ? (
              <Tooltip title={event.event_place} placement="bottomLeft">
                <Typography.Text
                  type="secondary"
                  ellipsis
                  className="events__row__place"
                >
                  <HomeOutlined /> {event.event_place}
                </Typography.Text>
              </Tooltip>
            ) : null}
            {event.event_type !== "registration" ? (
              <Typography.Text type="secondary">
                <StarOutlined /> {t(getEventLevel(event.event_level))}
              </Typography.Text>
            ) : null}
          </div>
        </div>
        <div
          className={`events__row__status events__row__status--${status.cls}`}
        >
          {status.text}
        </div>
      </div>
    </Card>
  );
}

function EventsList({ events, view = "grid" }) {
  const { t } = useTranslation();
  const { isMobile, isTablet } = useDevice();
  const navigate = useNavigate();
  const openEvent = (id) => navigate(ROUTES.EVENTS_DESCRIPTION.PATH(id));

  const items = Array.isArray(events) ? events : [];

  // ── режим «список» ────────────────────────────────────────────────────
  if (view === "list") {
    return (
      <List
        pagination={{
          hideOnSinglePage: true,
          pageSize: 10,
          position: "bottom",
          align: "center",
          locale: getTranslation(paginationLocale, t),
        }}
        dataSource={items}
        renderItem={({ event }) => (
          <List.Item>
            <EventRow event={event} onClick={() => openEvent(event.id)} />
          </List.Item>
        )}
        locale={{ emptyText: t("EVENTS.NO_EVENTS") }}
        className="events__list events__list--rows"
      />
    );
  }

  // ── режим «плитка» (по умолчанию) ─────────────────────────────────────
  const data = items.map(({ event }, index) => {
    const finishDate = new Date(event.registration_finish_date);
    const startDate = new Date(event.registration_start_date);
    const now = new Date();

    return (
      <Card
        key={index}
        size="default"
        hoverable
        className="events__cards"
        onClick={() => openEvent(event.id)}
        cover={
          <img
            alt="test"
            className={
              event.logo_path !== "/" && event.logo_path
                ? "events__card__img"
                : "events__card__noImg"
            }
            src={
              event.logo_path !== "/" && event.logo_path
                ? `${API_URL}/${event.logo_path}`
                : noLogo
            }
          />
        }
      >
        <Typography.Title
          ellipsis={{ rows: 3 }}
          level={4}
          className="events__card__title"
        >
          {event.name}
        </Typography.Title>
        <Typography.Text type="secondary">
          <CalendarOutlined />
          {changeDateFormat(event.holding_start_date) !==
          changeDateFormat(event.holding_finish_date) ? (
            <>
              {" "}
              {t("COMMON.FROM")}{" "}
              <Typography.Text strong>
                {changeDateFormat(event.holding_start_date)}
              </Typography.Text>{" "}
              {t("COMMON.TO")}{" "}
              <Typography.Text strong>
                {changeDateFormat(event.holding_finish_date)}
              </Typography.Text>
            </>
          ) : (
            <Typography.Text strong>
              {" "}
              {changeDateFormat(event.holding_start_date)}
            </Typography.Text>
          )}
        </Typography.Text>
        <br />
        {event.event_type !== "registration" && (
          <>
            <Typography.Text type="secondary">
              <StarOutlined /> {t(getEventLevel(event.event_level))}
            </Typography.Text>
            <br />
          </>
        )}
        <Tooltip title={event.event_place} placement="bottomLeft">
          <Typography.Text ellipsis type="secondary">
            <HomeOutlined /> {event.event_place}
          </Typography.Text>
        </Tooltip>
        <Typography.Title level={5}>
          {startDate <= now && now <= finishDate ? (
            <div className="events__card__registration__open">
              {t("EVENTS.REGISTRATION_OPEN")}
            </div>
          ) : startDate > now ? (
            <div className="events__card__registration__not_started">
              {t("EVENTS.REGISTRATION_NOT_STARTED")}
            </div>
          ) : (
            <div className="events__card__registration__closed">
              {t("EVENTS.REGISTRATION_CLOSED")}
            </div>
          )}
        </Typography.Title>
      </Card>
    );
  });

  return (
    <List
      grid={{ gutter: 5, column: isMobile ? 1 : isTablet ? 2 : 3 }}
      pagination={{
        hideOnSinglePage: true,
        pageSize: isMobile ? 1 : isTablet ? 2 : 3,
        position: "bottom",
        align: "center",
        locale: getTranslation(paginationLocale, t),
      }}
      dataSource={data}
      renderItem={(item) => <List.Item>{item}</List.Item>}
      locale={{
        emptyText: t("EVENTS.NO_EVENTS"),
      }}
      className="events__list"
    />
  );
}

export default EventsList;
