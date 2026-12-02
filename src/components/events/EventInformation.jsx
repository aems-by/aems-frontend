import {
  CloseCircleOutlined,
  CloseOutlined,
  ColumnWidthOutlined,
  DownloadOutlined,
  FilePdfOutlined,
  FormOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  SendOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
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
  Empty,
  message,
  Modal,
  Row,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  Flex,
} from "antd";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import EventPhotoGallery from "@/modules/judgment/events/EventPhotoGallery";
import AppealForm from "@/components/appeals/AppealForm";
import { useSelector } from "react-redux";

import "./sass/event-information.scss";

// параметры зума просмотрщика PDF
const RULES_ZOOM_MIN = 50;
const RULES_ZOOM_MAX = 300;
const RULES_ZOOM_STEP = 25;
const RULES_ZOOM_DEFAULT = 100;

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

  // просмотрщик PDF: зум, полный экран, перетаскивание за шапку
  const [rulesZoom, setRulesZoom] = useState(RULES_ZOOM_DEFAULT);
  const [isRulesFullscreen, setIsRulesFullscreen] = useState(false);
  const [isRulesDownloading, setIsRulesDownloading] = useState(false);
  const [rulesOffset, setRulesOffset] = useState({ x: 0, y: 0 });
  const [isRulesDragging, setIsRulesDragging] = useState(false);
  const rulesDragRef = useRef(null);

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

  // сброс параметров просмотрщика при закрытии модального окна
  useEffect(() => {
    if (!isRulesOpen) {
      setRulesZoom(RULES_ZOOM_DEFAULT);
      setRulesOffset({ x: 0, y: 0 });
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
  }, [isRulesOpen]);

  // кнопка «во весь экран» синхронизируется с состоянием браузера
  useEffect(() => {
    const onFullscreenChange = () => {
      const fullscreenElement = document.fullscreenElement;
      setIsRulesFullscreen(
        !!fullscreenElement &&
          fullscreenElement.classList.contains("regulation-frame-modal")
      );
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const changeRulesZoom = (delta) => {
    setRulesZoom((zoom) =>
      Math.min(RULES_ZOOM_MAX, Math.max(RULES_ZOOM_MIN, zoom + delta))
    );
  };

  const toggleRulesFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return;
    }

    const modalElement = document.querySelector(".regulation-frame-modal");
    if (modalElement) {
      setRulesOffset({ x: 0, y: 0 });
      modalElement.requestFullscreen?.().catch(() => {});
    }
  };

  // скачивание положения: fetch → blob → ссылка с download
  const downloadRules = async () => {
    if (!rulesUrl) return;

    setIsRulesDownloading(true);
    try {
      const response = await fetch(rulesUrl, { credentials: "include" });
      if (!response.ok) {
        throw new Error(`Regulation download failed: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const rulesFileName = decodeURIComponent(
        (dataEvent.event_rules || "").split("/").pop() || ""
      );
      link.download = rulesFileName || "regulation.pdf";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      message.error(t("MESSAGES.DOWNLOAD_ERROR"));
    } finally {
      setIsRulesDownloading(false);
    }
  };

  // перетаскивание модального окна за шапку (указателем, работает и на тач-экранах)
  const onRulesDragStart = (event) => {
    if (event.button !== 0 || event.target.closest?.("button")) return;

    rulesDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: rulesOffset.x,
      originY: rulesOffset.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsRulesDragging(true);
  };

  const onRulesDragMove = (event) => {
    const drag = rulesDragRef.current;
    if (!drag) return;

    setRulesOffset({
      x: drag.originX + event.clientX - drag.startX,
      y: drag.originY + event.clientY - drag.startY,
    });
  };

  const onRulesDragEnd = (event) => {
    if (!rulesDragRef.current) return;

    rulesDragRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsRulesDragging(false);
  };

  const finishDate = dayjs(dataEvent.registration_finish_date);
  const startDate = dayjs(dataEvent.registration_start_date);
  const now = dayjs();

  // мероприятие (событие без компетенций): только регистрация участников
  const isRegistrationEvent =
    (dataEvent.event_type || "competition") === "registration";

  // название документа в шапке просмотрщика
  const regulationTitle = dataEvent.name
    ? `${dataEvent.name} — ${t("COMMON.REGULATION")}`
    : t("EVENTS.EVENT_REGULATION");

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
      {/* положение о проведении — просмотрщик PDF в модальном окне */}
      <Modal
        open={isRulesOpen}
        width="min(1100px, 96vw)"
        className="regulation-frame-modal"
        destroyOnClose
        footer={null}
        closable={false}
        onCancel={() => setIsRulesOpen(false)}
        title={
          <div
            className="regulation-frame-modal__header"
            onPointerDown={onRulesDragStart}
            onPointerMove={onRulesDragMove}
            onPointerUp={onRulesDragEnd}
            onPointerCancel={onRulesDragEnd}
            onLostPointerCapture={onRulesDragEnd}
          >
            <FilePdfOutlined className="regulation-frame-modal__header-icon" />
            <Typography.Text
              className="regulation-frame-modal__header-name"
              ellipsis
              title={regulationTitle}
            >
              {regulationTitle}
            </Typography.Text>
            <Tooltip title={t("COMMON.CLOSE")}>
              <Button
                type="text"
                size="small"
                className="regulation-frame-modal__header-close"
                icon={<CloseOutlined />}
                aria-label={t("COMMON.CLOSE")}
                onClick={() => setIsRulesOpen(false)}
              />
            </Tooltip>
          </div>
        }
        modalRender={(node) => (
          <div
            className={`regulation-frame-modal__drag${
              isRulesDragging ? " regulation-frame-modal__drag--active" : ""
            }`}
            style={
              rulesOffset.x === 0 && rulesOffset.y === 0
                ? undefined
                : {
                    transform: `translate(${rulesOffset.x}px, ${rulesOffset.y}px)`,
                  }
            }
          >
            {node}
          </div>
        )}
      >
        {rulesUrl && (
          <Flex
            className="regulation-frame-toolbar"
            justify="space-between"
            align="center"
            gap={8}
            wrap="wrap"
          >
            <Space size={4} wrap>
              <Tooltip title={t("EVENTS.ZOOM_OUT")}>
                <Button
                  type="text"
                  icon={<ZoomOutOutlined />}
                  aria-label={t("EVENTS.ZOOM_OUT")}
                  disabled={rulesZoom <= RULES_ZOOM_MIN}
                  onClick={() => changeRulesZoom(-RULES_ZOOM_STEP)}
                />
              </Tooltip>
              <Typography.Text className="regulation-frame-toolbar__zoom">
                {rulesZoom}%
              </Typography.Text>
              <Tooltip title={t("EVENTS.ZOOM_IN")}>
                <Button
                  type="text"
                  icon={<ZoomInOutlined />}
                  aria-label={t("EVENTS.ZOOM_IN")}
                  disabled={rulesZoom >= RULES_ZOOM_MAX}
                  onClick={() => changeRulesZoom(RULES_ZOOM_STEP)}
                />
              </Tooltip>
              <Tooltip title={t("EVENTS.FIT_TO_WIDTH")}>
                <Button
                  type="text"
                  icon={<ColumnWidthOutlined />}
                  aria-label={t("EVENTS.FIT_TO_WIDTH")}
                  onClick={() => setRulesZoom(RULES_ZOOM_DEFAULT)}
                >
                  <span className="regulation-frame-toolbar__label">
                    {t("EVENTS.FIT_TO_WIDTH")}
                  </span>
                </Button>
              </Tooltip>
              <Tooltip
                title={
                  isRulesFullscreen
                    ? t("EVENTS.EXIT_FULLSCREEN")
                    : t("EVENTS.FULLSCREEN")
                }
              >
                <Button
                  type="text"
                  icon={
                    isRulesFullscreen ? (
                      <FullscreenExitOutlined />
                    ) : (
                      <FullscreenOutlined />
                    )
                  }
                  aria-label={
                    isRulesFullscreen
                      ? t("EVENTS.EXIT_FULLSCREEN")
                      : t("EVENTS.FULLSCREEN")
                  }
                  onClick={toggleRulesFullscreen}
                >
                  <span className="regulation-frame-toolbar__label">
                    {isRulesFullscreen
                      ? t("EVENTS.EXIT_FULLSCREEN")
                      : t("EVENTS.FULLSCREEN")}
                  </span>
                </Button>
              </Tooltip>
            </Space>
            <Space size={4} wrap>
              <Tooltip title={t("EVENTS.DOWNLOAD")}>
                <Button
                  type="text"
                  icon={<DownloadOutlined />}
                  aria-label={t("EVENTS.DOWNLOAD")}
                  loading={isRulesDownloading}
                  onClick={downloadRules}
                >
                  <span className="regulation-frame-toolbar__label">
                    {t("EVENTS.DOWNLOAD")}
                  </span>
                </Button>
              </Tooltip>
              <Tooltip title={t("EVENTS.OPEN_IN_NEW_TAB")}>
                <Button
                  type="text"
                  icon={<LinkOutlined />}
                  aria-label={t("EVENTS.OPEN_IN_NEW_TAB")}
                  onClick={() => openPdf(dataEvent.event_rules)}
                >
                  <span className="regulation-frame-toolbar__label">
                    {t("EVENTS.OPEN_IN_NEW_TAB")}
                  </span>
                </Button>
              </Tooltip>
            </Space>
          </Flex>
        )}
        {rulesUrl ? (
          <div className="regulation-frame-viewport">
            <div
              className="regulation-frame-scaler"
              style={{ width: `${rulesZoom}%`, height: `${rulesZoom}%` }}
            >
              <iframe
                className="regulation-frame"
                src={rulesUrl}
                title={t("EVENTS.EVENT_REGULATION")}
              />
            </div>
          </div>
        ) : (
          <Flex
            className="regulation-frame-empty"
            align="center"
            justify="center"
          >
            <Empty description={t("EVENTS.REGULATION_MISSING")} />
          </Flex>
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
                  <Tag
                    color="red"
                    className="events__registration-closed-badge"
                    icon={<CloseCircleOutlined />}
                  >
                    {t("EVENTS.REGISTRATION_CLOSED")}
                  </Tag>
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
                <Tag
                  color="red"
                  className="events__registration-closed-badge"
                  icon={<CloseCircleOutlined />}
                >
                  {t("EVENTS.REGISTRATION_CLOSED")}
                </Tag>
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
