import {
  FormOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { competenciesApi, eventApi, organizerApi } from "@/api";
import noLogo from "@/assets/img/auth-background.png";
import Loader from "@/components/loader/Loader";
import { getUserSelector } from "@/store/users";
import {
  extendedDateFormat,
  NOMINATIONS,
  ROUTES,
  Roles,
  APPEAL_RECIPIENTS,
  yaShareLink,
  API_URL,
} from "@/const";
import { changeDateFormat, getEventLevel, openPdf } from "@/utils";
import DOMPurify from "dompurify";
import {
  Breadcrumb,
  Button,
  Col,
  Divider,
  message,
  Modal,
  Row,
  Space,
  Table,
  Typography,
  Flex,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import EventPhotoGallery from "@/modules/judgment/events/EventPhotoGallery";
import AppealForm from "@/components/appeals/AppealForm";
import { useSelector } from "react-redux";

import "./sass/event-information.scss";

function EventInformation() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [dataEvent, setEvent] = useState({});
  const [dataNominations, setNomination] = useState([]);
  const [organizers, setOrganizers] = useState([]);
  const { eventID } = useParams();
  const navigate = useNavigate();
  const user = useSelector(getUserSelector);
  const [isAppealOpen, setIsAppealOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  // положение о проведении: PDF открывается в модальном окне (iframe)
  const rulesUrl =
    dataEvent.event_rules && dataEvent.event_rules !== "/"
      ? `${API_URL}/${dataEvent.event_rules}`
      : null;

  // Доступ к судейским разделам (иконка «Итоги» ведёт именно туда)
  const canJudge =
    user?.data?.role === Roles.ADMIN || user?.data?.role === Roles.JUDGE;
  // Регистрация участников доступна только авторизованным ролям
  const canRegister =
    user?.data?.role === Roles.ADMIN ||
    user?.data?.role === Roles.JUDGE ||
    user?.data?.role === Roles.SPECIALIST;

  const columns = [
    {
      title: t("EVENTS.NOMINATION_NAME"),
      dataIndex: "name",
      key: "name",
    },
    {
      title: t("EVENTS.COUNT_OF_REGISTERED_PARTICIPANTS"),
      dataIndex: "participant_count",
      key: "participant_count",
    },
    {
      title: t("COMMON.REGLAMENT"),
      key: "reglament",
      render: (record) => (
        <Space>
          <a href={record.reglament} target="_blank" rel="noopener noreferrer">
            <Button type="text" icon={<LinkOutlined />} />
          </a>
        </Space>
      ),
    },
    {
      title: t("COMMON.RESULTS"),
      key: "results",
      render: (record) =>
        canJudge ? (
          <Space>
            <Button
              onClick={() => onResultsClick(record)}
              type="text"
              icon={<InfoCircleOutlined />}
            />
          </Space>
        ) : null,
    },
  ];

  const items = [
    {
      title: t("EVENTS.EVENTS"),
      href: ROUTES.EVENTS.PATH,
    },
    {
      title: dataEvent.name,
    },
  ];

  useEffect(() => {
    if (eventID) {
      try {
        eventApi.getEvent(eventID).then((data) => {
          setEvent(data.event);
          setNomination(data.nominations);

          const script = document.createElement("script");
          script.src = yaShareLink;
          script.async = true;
          document.body.appendChild(script);
          setTimeout(() => setIsLoading(false), 300);
        });

        organizerApi
          .getOrganizersRelatedToEvent(eventID)
          .then((organizerData) => {
            setOrganizers(organizerData);
          });
      } catch (error) {
        message.error(t("MESSAGES.GET_DATA_ERROR"));
      }
    } else {
      setTimeout(() => setIsLoading(false), 300);
    }
  }, [eventID, t]);

  const onResultsClick = (nomination) => {
    const params = new URLSearchParams();
    params.append("event_id", eventID);
    params.append("nomination_id", nomination.id);

    competenciesApi.getNominationEventInfo(params).then((data) => {
      if (!data.tournament_started) {
        message.error(t("MESSAGES.TOURNAMENT_NOT_START"));
      } else if (!data.tournament_finished) {
        message.error(t("MESSAGES.TOURNAMENT_NOT_FINISHED"));
      } else {
        switch (nomination.kind) {
          case NOMINATIONS.TIME:
            navigate(ROUTES.JUDGMENT_TIME_MATCHES.PATH(eventID, nomination.id));
            break;
          case NOMINATIONS.CRITERIA:
            navigate(ROUTES.JUDGMENT_CRITERIA.PATH(eventID, nomination.id));
            break;
          case NOMINATIONS.GROUP:
            navigate(ROUTES.JUDGMENT_GROUP_STAGE.PATH(eventID, nomination.id));
            break;
          case NOMINATIONS.OLYMPIC:
            navigate(
              ROUTES.JUDGMENT_PLAYOFF_STAGE.PATH(eventID, nomination.id)
            );
            break;
          default:
            message.error(t("MESSAGES.ERROR_REPEAT_NAME"));
            break;
        }
      }
    });
  };

  const finishDate = dayjs(dataEvent.registration_finish_date);
  const startDate = dayjs(dataEvent.registration_start_date);
  const now = dayjs();

  // мероприятие (событие без компетенций): только регистрация участников
  const isRegistrationEvent =
    (dataEvent.event_type || "competition") === "registration";

  return (
    <div className="events__event-information__container">
      <Loader show={isLoading} />
      <Breadcrumb items={items} className="events__event-information__breadcrumbs" />
      <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
        <Typography.Title level={2} style={{ marginBottom: 0, marginTop: 0 }}>
          {t("EVENTS.INFO_ABOUT_EVENT")}
        </Typography.Title>
        <Space>
          {!user.data && (
            <Button
              type="primary"
              onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}
            >
              {t("COMMON.LOGIN")}
            </Button>
          )}
        </Space>
      </Flex>
      <Divider />
      <Modal
        open={isAppealOpen}
        title={t("APPEALS.CONTACT_ORGANIZERS")}
        footer={null}
        width={720}
        destroyOnClose
        onCancel={() => setIsAppealOpen(false)}
      >
        <AppealForm
          embedded
          presetRecipient={APPEAL_RECIPIENTS.EVENT}
          presetEventId={Number(eventID)}
          onSuccess={() => setIsAppealOpen(false)}
        />
      </Modal>
      {/* положение о проведении — PDF в модальном окне */}
      <Modal
        open={isRulesOpen}
        title={t("EVENTS.EVENT_REGULATION")}
        width="min(960px, 96vw)"
        className="regulation-frame-modal"
        destroyOnClose
        onCancel={() => setIsRulesOpen(false)}
        footer={[
          <Button
            key="new-tab"
            icon={<LinkOutlined />}
            disabled={!rulesUrl}
            onClick={() => openPdf(dataEvent.event_rules)}
          >
            {t("EVENTS.OPEN_IN_NEW_TAB")}
          </Button>,
          <Button key="close" onClick={() => setIsRulesOpen(false)}>
            {t("COMMON.CLOSE")}
          </Button>,
        ]}
      >
        {rulesUrl ? (
          <iframe
            className="regulation-frame"
            src={rulesUrl}
            title={t("EVENTS.EVENT_REGULATION")}
          />
        ) : (
          <Typography.Text type="secondary">
            {t("EVENTS.REGULATION_MISSING")}
          </Typography.Text>
        )}
      </Modal>
      <Row className="events__event-information__flex-container">
        <Col xs={24} sm={24} md={24} lg={10}>
          <img
            alt="Logo"
            src={
              dataEvent.logo_path !== "/" && dataEvent.logo_path
                ? `${API_URL}/${dataEvent.logo_path}`
                : noLogo
            }
            className={
              dataEvent.logo_path !== "/" && dataEvent.logo_path
                ? "events__event-information__img"
                : "events__event-information__noImg"
            }
          />
        </Col>
        <Col xs={24} sm={24} md={24} lg={14}>
          <Row gutter={14}>
            <Col xs={20} sm={20} md={20}>
              <Typography.Title
                level={2}
                className="events__event-information__title"
              >
                {dataEvent.name}
              </Typography.Title>
            </Col>
            <Col xs={4} sm={4} md={4}>
              <div
                className="ya-share2 events__event-information__ya-share"
                data-curtain
                data-shape="round"
                data-limit="0"
                data-more-button-type="short"
                data-services="vkontakte,odnoklassniki,telegram,twitter,viber,whatsapp"
              />
            </Col>
            <Col
              xs={24}
              sm={24}
              md={24}
              flex="1"
              className="events__event-information__align-right"
            >
              <Typography.Text strong>
                {t("EVENTS.DATE_OF_HOLDING")}
              </Typography.Text>
              <br />
              <Typography.Text>
                {changeDateFormat(dataEvent.holding_start_date) !==
                changeDateFormat(dataEvent.holding_finish_date)
                  ? `c ${changeDateFormat(
                      dataEvent.holding_start_date
                    )} по ${changeDateFormat(dataEvent.holding_finish_date)}`
                  : changeDateFormat(dataEvent.holding_start_date)}
              </Typography.Text>
            </Col>
          </Row>
          <Row className="events__event-information__rows-margin">
            <Col xs={24} sm={24} md={24}>
              <Typography.Text strong>
                {t("EVENTS.PLACE_OF_HOLDING")}
              </Typography.Text>
              <br />
              <Typography.Text>{dataEvent.event_place}</Typography.Text>
            </Col>
          </Row>
          <Row className="events__event-information__rows-margin">
            <Col xs={24} sm={24} md={12}>
              <Typography.Text strong>{t("COMMON.ORGANIZER")}</Typography.Text>
              <br />
              <Typography.Text>
                {organizers.map((org) => org.name).join(", ")}
              </Typography.Text>
            </Col>
            {!isRegistrationEvent && (
              <Col
                xs={24}
                sm={24}
                md={12}
                flex="1"
                className="events__event-information__align-right"
              >
                <Typography.Text strong>
                  {t("COMMON.LEVEL_OF_EVENT")}
                </Typography.Text>
                <br />
                <Typography.Text>
                  {t(getEventLevel(dataEvent.event_level))}
                </Typography.Text>
              </Col>
            )}
          </Row>
          <Row className="events__event-information__rows-margin">
            <Col>
              <Typography.Text strong>
                {t("COMMON.WHAT_NEED_TO_PARTICIPATE")}?
              </Typography.Text>
              <br />
              <Typography.Text>
                <span
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(dataEvent.participation_needs),
                  }}
                />
              </Typography.Text>
            </Col>
          </Row>
          <Row
            align="bottom"
            className="events__event-information__rows-margin"
          >
            <Col xs={24} sm={24} md={12}>
              {isRegistrationEvent ? (
                // публичная регистрация: гость без входа, без карточки Participant
                finishDate > now && startDate < now ? (
                  <Flex gap="small" align="center">
                    <Button
                      onClick={() =>
                        navigate(ROUTES.EVENTS_REGISTER.PATH(eventID))
                      }
                      type="primary"
                    >
                      {t("EVENTS.REGISTER_TO_EVENT")}
                    </Button>
                    <Typography.Text>
                      {t("EVENTS.TIME_UNTIL_PREPOSITION")}{" "}
                      {finishDate.format(extendedDateFormat)}
                    </Typography.Text>
                  </Flex>
                ) : finishDate > now ? (
                  <Typography.Text>
                    {t("EVENTS.REGISTRATION_NOT_STARTED")}
                  </Typography.Text>
                ) : (
                  <Typography.Text>
                    {t("EVENTS.REGISTRATION_CLOSED")}
                  </Typography.Text>
                )
              ) : finishDate > now && startDate < now ? (
                canRegister ? (
                  <Flex gap="small" align="center">
                    <Button
                      onClick={() =>
                        navigate(
                          ROUTES.EVENTS_REGISTRATION.PATH(dataEvent.id)
                        )
                      }
                      type="primary"
                    >
                      {t("EVENTS.PARTICIPANT_REGISTRATION")}
                    </Button>
                    {t("EVENTS.TIME_UNTIL_PREPOSITION")}{" "}
                    {finishDate.format(extendedDateFormat)}
                  </Flex>
                ) : null
              ) : finishDate > now ? (
                <Typography.Text>
                  {t("EVENTS.REGISTRATION_NOT_STARTED")}
                </Typography.Text>
              ) : (
                <Typography.Text>
                  {t("EVENTS.REGISTRATION_CLOSED")}
                </Typography.Text>
              )}
            </Col>
            <Col
              xs={24}
              sm={24}
              flex="1"
              className="events__event-information__align-right"
            >
              <Typography.Text strong>
                {t("COMMON.EMAIL_FOR_QUESTIONS")}
              </Typography.Text>
              <br />
              <Typography.Text>
                <a href={`mailto:${dataEvent.participant_question_email}`}>
                  {dataEvent.participant_question_email}
                </a>
              </Typography.Text>
            </Col>
          </Row>
        </Col>
      </Row>
      <Typography.Title level={3}>
        {t("EVENTS.EVENT_DESCRIPTION")}
      </Typography.Title>
      <Typography.Text className="events__event-information__text">
        <span
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(dataEvent.description),
          }}
        />
      </Typography.Text>
      <Flex
        className="events__event-information__actions"
        gap="middle"
        align="center"
        wrap="wrap"
      >
        {!isRegistrationEvent && (
          <Button
            type="primary"
            onClick={() => setIsRulesOpen(true)}
          >
            {t("COMMON.REGULATION")}
          </Button>
        )}
        {isRegistrationEvent && (
          // проверка статуса заявки: мероприятие берётся из этой страницы
          <Button
            icon={<FormOutlined />}
            onClick={() =>
              navigate(
                `${ROUTES.CHECK_REGISTRATION.PATH}?event=${eventID}`
              )
            }
          >
            {t("CHECK_REGISTRATION.TITLE")}
          </Button>
        )}
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={() => setIsAppealOpen(true)}
        >
          {t("APPEALS.CONTACT_ORGANIZERS")}
        </Button>
      </Flex>
      <br />
      {!isRegistrationEvent && (
        <>
          <Typography.Title
            level={3}
            className="event-settings__compitation-title"
          >
            {t("COMMON.NOMINATIONS")}
          </Typography.Title>
          <Table
            columns={columns}
            dataSource={dataNominations}
            locale={{
              emptyText: t("COMMON.NO_NOMINATIONS"),
            }}
            rowKey="id"
            pagination={false}
          />
        </>
      )}
      <EventPhotoGallery eventId={eventID} />
    </div>
  );
}

export default EventInformation;
