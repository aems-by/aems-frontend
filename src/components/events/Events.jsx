import { useNavigate } from "react-router-dom";
import EventsList from "@/components/events/EventsList";
import Loader from "@/components/loader/Loader";
import { getEventsSelector } from "@/store/events/selectors";
import { getUserSelector } from "@/store/users";
import { getEventsRelatedToDate } from "@/store/events/thunk";
import {
  AppstoreOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Card, Flex, Typography, Tabs, Row, Col, Button, Segmented } from "antd";
import { useDevice } from "@/hooks";
import { ROUTES } from "@/const";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { CustomCalendar } from "./CustomCalendar";
import { FilterSearchPanel } from "./FilterSearchPanel";

import "./sass/events.scss";

// режим отображения мероприятий: плиткой (по умолчанию) или списком;
// выбор запоминается в localStorage
const VIEW_STORAGE_KEY = "events_view";

function Events() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isMobile, isTablet } = useDevice();
  const dispatch = useDispatch();
  const [view, setView] = useState(() =>
    localStorage.getItem(VIEW_STORAGE_KEY) === "list" ? "list" : "grid"
  );
  const {
    data: events,
    isLoading,
    search,
    filters,
    date,
  } = useSelector(getEventsSelector);
  const user = useSelector(getUserSelector);

  const changeView = (value) => {
    setView(value);
    localStorage.setItem(VIEW_STORAGE_KEY, value);
  };

  useEffect(() => {
    dispatch(
      getEventsRelatedToDate({
        published: true,
        levels: filters,
        event_name_chars: search,
        date,
      })
    );
  }, [dispatch, filters, search, date]);

  const tabsitems = [
    {
      key: "1",
      label: `${t("EVENTS.FUTURE")} (${
        events?.future ? events.future.length : 0
      })`,
      children: <EventsList events={events?.future} view={view} />,
    },
    {
      key: "2",
      label: `${t("EVENTS.ON_DAY")} (${
        events?.on_date ? events.on_date.length : 0
      })`,
      children: <EventsList events={events?.on_date} view={view} />,
    },
    {
      key: "3",
      label: `${t("EVENTS.PAST")} (${events?.past ? events.past.length : 0})`,
      children: <EventsList events={events?.past} view={view} />,
    },
  ];

  // переключатель вида: на телефоне — отдельной строкой над вкладками,
  // на ПК/планшете — в правом краю панели вкладок
  const viewSwitch = (
    <Segmented
      value={view}
      onChange={changeView}
      options={[
        {
          value: "grid",
          label: (
            <span>
              <AppstoreOutlined /> {t("EVENTS.VIEW_GRID")}
            </span>
          ),
        },
        {
          value: "list",
          label: (
            <span>
              <UnorderedListOutlined /> {t("EVENTS.VIEW_LIST")}
            </span>
          ),
        },
      ]}
    />
  );

  return (
    <>
      <Loader show={isLoading} />
      <Row
        align="middle"
        justify={"space-between"}
        className="page-header-row"
      >
        <Col xs={24} sm={24} md={14}>
          <Typography.Title level={2}>{t("EVENTS.EVENTS")}</Typography.Title>
        </Col>
        {!user.data ? (
          <Col flex="auto">
            <Flex justify="flex-end" gap="15px" wrap="wrap">
              <Button
                type="primary"
                onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}
              >
                {t("COMMON.LOGIN")}
              </Button>
              <Button
                type="primary"
                onClick={() => navigate(ROUTES.CHECK_CERTIFICATE.PATH)}
              >
                {t("CHECK_CERTIFICATE.TITLE")}
              </Button>
            </Flex>
          </Col>
        ) : (
          <Flex justify="flex-end" gap="15px" wrap="wrap">
            <Button
              type="primary"
              onClick={() => navigate(ROUTES.CHECK_CERTIFICATE.PATH)}
            >
              {t("CHECK_CERTIFICATE.TITLE")}
            </Button>
          </Flex>
        )}
      </Row>
      <Flex vertical>
        <Flex vertical={isMobile || isTablet} gap="large">
          {/* телефон: переключателю — своя строка над вкладками, иначе в
              узкой панели вкладок он перекрывает их (Предстоящие/В этот
              день/Прошедшие) */}
          {isMobile && (
            <Flex justify="flex-end" className="events__view-switch">
              {viewSwitch}
            </Flex>
          )}
          <Tabs
            items={tabsitems}
            className="events__tabs"
            // ПК/планшет: в правый край панели вкладок — не занимает
            // отдельную колонку и не двигает шапку
            tabBarExtraContent={
              isMobile ? undefined : { right: viewSwitch }
            }
          />
          <Flex vertical={!isTablet} gap={10}>
            <FilterSearchPanel />
            <Card className="events__card">
              <CustomCalendar />
            </Card>
          </Flex>
        </Flex>
      </Flex>
    </>
  );
}

export default Events;
