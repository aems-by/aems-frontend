import Loader from "@/components/loader/Loader";
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Dropdown,
  Empty,
  Flex,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import {
  AppstoreOutlined,
  StarOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CopyOutlined,
  DashboardOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  MailOutlined,
  MoreOutlined,
  ReadOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { getUserSelector } from "@/store/users";
import {
  ROUTES,
  API_URL,
  Locale,
  Roles,
  tableLocale,
  getParticipantBadges,
} from "@/const";
import { participantApi, certificateApi, getMyIpInfo } from "@/api";
import { changeDateFormat, getTranslation } from "@/utils";
import noPhoto from "@/assets/img/participant.jpg";
import logo from "@/assets/img/logo.png";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import "./sass/participants.scss";

function ParticipantInformation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [participantData, setParticipantData] = useState(null);
  const [participation, setParticipation] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  // дата формирования печатной версии карточки — фиксируется при первом рендере,
  // чтобы шапка и футер PDF не менялись между повторными открытиями диалога печати
  const [generatedAt] = useState(() =>
    dayjs().format(Locale.dateTimeFormat || "DD.MM.YYYY HH:mm")
  );
  const user = useSelector(getUserSelector);
  const profileIsLoading = user.isLoading;
  const { participantID } = useParams();

  // почта участника отдаётся бэкендом только авторизованному пользователю
  const isAuthorized = Boolean(user?.data);
  const email = participantData?.email;

  // бейджи-иконки — только для администратора
  // с адресом полного доступа (201.58.181.127)
  const [ipInfo, setIpInfo] = useState(null);

  useEffect(() => {
    if (isAuthorized) {
      getMyIpInfo().then(setIpInfo);
    }
  }, [isAuthorized]);

  const canManageProfile =
    user?.data?.role === Roles.ADMIN && Boolean(ipInfo?.is_full_access);
  const participantBadges = getParticipantBadges(participantData?.badges);

  const participantsBreadcrumb = {
    title: t("COMMON.PARTICIPANT_MANAGEMENT"),
    href: ROUTES.PARTICIPANTS.PATH,
  };

  const items = [
    participantsBreadcrumb,
    {
      title: t("PARTICIPANTS.CARD_OF_PARTICIPANT"),
    },
  ];

  const getCard = () => {
    setIsLoading(true);
    setIsNotFound(false);
    participantApi
      .getPublicCard(participantID)
      .then((data) => {
        setParticipantData(data.participant);
        setParticipation(data.participation || []);
        setCertificates(data.certificates || []);
      })
      .catch(() => {
        setIsNotFound(true);
        setParticipantData(null);
      })
      .finally(() => setTimeout(() => setIsLoading(false), 300));
  };

  useEffect(() => {
    getCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [participantID]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success(t("PARTICIPANTS.LINK_COPIED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  const downloadCertificate = async (certificateId) => {
    try {
      const blob = await certificateApi.getCertificatePdfById(certificateId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `certificate_${certificateId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      message.error(t("TOURNAMENTS.COULDNT_DOWNLOAD_FILE"));
    }
  };

  // экспорт карточки участника в PDF: печать браузера → «Сохранить как PDF»
  const exportToPdf = () => {
    window.print();
  };

  if (isLoading || profileIsLoading) {
    return <Loader show />;
  }

  if (isNotFound || !participantData) {
    return (
      <>
        <Typography.Title level={2}>
          {t("PARTICIPANTS.CARD_OF_PARTICIPANT")}
        </Typography.Title>
        <Divider />
        <Empty description={t("PARTICIPANTS.PARTICIPANT_NOT_FOUND")}>
          <Button type="primary" onClick={() => navigate(ROUTES.EVENTS.PATH)}>
            {t("EVENTS.EVENTS")}
          </Button>
        </Empty>
      </>
    );
  }

  const fullName = [
    participantData.second_name,
    participantData.first_name,
    participantData.third_name,
  ]
    .filter(Boolean)
    .join(" ");

  const educationalInstitution =
    certificates.find(
      (certificate) => certificate.participant_educational_institution
    )?.participant_educational_institution || null;

  const uniqueNominations = new Set(
    participation.map((item) => item.nomination_name).filter(Boolean)
  ).size;

  // последняя активность участника — самая поздняя дата мероприятия
  // из участий и сертификатов (год показываем крупно, дату — подписью)
  const lastActivityDate = [
    ...participation.map((item) => item.event_start_date),
    ...certificates.map((item) => item.event_start_date),
  ]
    .filter(Boolean)
    .reduce(
      (latest, date) =>
        !latest || dayjs(date).isAfter(dayjs(latest)) ? date : latest,
      null
    );
  const lastActivityYear = lastActivityDate
    ? dayjs(lastActivityDate).year()
    : null;

  // даты проведения мероприятия (начало — конец)
  const formatDateRange = (start, end) => {
    if (!start) return "—";
    const fmt = Locale.dateFormat || "DD.MM.YYYY";
    const startFormatted = dayjs(start).format(fmt);
    if (!end) return startFormatted;
    const endFormatted = dayjs(end).format(fmt);
    return startFormatted === endFormatted
      ? startFormatted
      : `${startFormatted} – ${endFormatted}`;
  };

  // название мероприятия — ссылкой, открывается в новом окне
  const eventLink = (name, eventId) => {
    if (!name) return "—";
    if (!eventId) return name;
    return (
      <a
        href={ROUTES.EVENTS_DESCRIPTION.PATH(eventId)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {name}
      </a>
    );
  };

  const participationColumns = [
    {
      title: t("EVENTS.EVENTS"),
      dataIndex: "event_name",
      key: "event_name",
      render: (name, record) => eventLink(name, record.event_id),
    },
    {
      title: t("COMMON.NOMINATIONS"),
      dataIndex: "nomination_name",
      key: "nomination_name",
    },
    {
      title: t("APPEALS.DATE"),
      key: "event_dates",
      width: 170,
      render: (_, record) =>
        formatDateRange(record.event_start_date, record.event_end_date),
    },
  ];

  const certificateColumns = [
    {
      title: "№",
      dataIndex: "id",
      key: "id",
      width: 70,
    },
    {
      title: t("EVENTS.EVENTS"),
      dataIndex: "event_name",
      key: "event_name",
      ellipsis: true,
      render: (name, record) => eventLink(name, record.event_id),
    },
    {
      title: t("COMMON.NOMINATIONS"),
      dataIndex: "nomination_name",
      key: "nomination_name",
      ellipsis: true,
    },
    {
      title: t("APPEALS.DATE"),
      dataIndex: "event_start_date",
      key: "event_start_date",
      width: 120,
      render: (date) =>
        date ? dayjs(date).format(Locale.dateFormat || "DD.MM.YYYY") : "—",
    },
    {
      title: t("PARTICIPANTS.DOWNLOAD"),
      key: "download",
      width: 110,
      align: "center",
      // в печати колонка со ссылкой на скачивание не нужна — прячем целиком
      onCell: () => ({ className: "participant-card__col-download" }),
      onHeaderCell: () => ({ className: "participant-card__col-download" }),
      render: (_, certificate) => (
        <Button
          type="text"
          icon={<DownloadOutlined />}
          title={t("PARTICIPANTS.DOWNLOAD_CERTIFICATE")}
          onClick={() => downloadCertificate(certificate.id)}
        />
      ),
    },
  ];

  // блок «Ключевые показатели»: каждая метрика — мини-карточка
  // с иконкой-префиксом, крупным значением и подписью-уточнением
  const keyMetrics = [
    {
      key: "events",
      icon: <AppstoreOutlined />,
      title: t("PARTICIPANTS.IND_EVENTS"),
      value: participation.length,
      note: t("PARTICIPANTS.IND_EVENTS_DESC"),
    },
    {
      key: "nominations",
      icon: <StarOutlined />,
      title: t("PARTICIPANTS.IND_NOMINATIONS"),
      value: uniqueNominations,
      note: t("PARTICIPANTS.IND_NOMINATIONS_DESC"),
    },
    {
      key: "certificates",
      icon: <TrophyOutlined />,
      title: t("PARTICIPANTS.IND_CERTIFICATES"),
      value: certificates.length,
      note: t("PARTICIPANTS.IND_CERTIFICATES_DESC"),
    },
    {
      key: "activity",
      icon: <CalendarOutlined />,
      title: t("PARTICIPANTS.IND_LAST_ACTIVITY"),
      // год — строкой, иначе Statistic группирует разряды («2,026»)
      value: lastActivityYear ? String(lastActivityYear) : "—",
      note: lastActivityDate
        ? dayjs(lastActivityDate).format(Locale.dateFormat || "DD.MM.YYYY")
        : t("COMMON.NO_DATA"),
    },
  ];

  return (
    <>
      {/* печатная шапка — на экране скрыта, в PDF видна на каждой странице */}
      <div className="participant-card__print-header">
        <img src={logo} alt="AEMS" className="participant-card__print-logo" />
        <div className="participant-card__print-heading">
          <span className="participant-card__print-brand">AEMS.by</span>
          <span className="participant-card__print-title">
            {t("PARTICIPANTS.CARD_OF_PARTICIPANT")}
          </span>
        </div>
        <div className="participant-card__print-meta">
          <span className="participant-card__print-name">{fullName}</span>
          <span className="participant-card__print-date">
            {t("PARTICIPANTS.PRINT_GENERATED")}: {generatedAt}
          </span>
        </div>
      </div>
      <Flex
        justify="space-between"
        align="center"
        className="participant-card__header"
        wrap="wrap"
        gap="middle"
      >
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {t("PARTICIPANTS.CARD_OF_PARTICIPANT")}
        </Typography.Title>
        <Space>
          <Button icon={<ExportOutlined />} onClick={exportToPdf}>
            {t("PARTICIPANTS.EXPORT_PDF")}
          </Button>
          {!isAuthorized && (
            <Button onClick={() => navigate(ROUTES.EVENTS.PATH)}>
              {t("EVENTS.EVENTS")}
            </Button>
          )}
          {isAuthorized && (
            <Dropdown
              menu={{
                items: [
                  {
                    key: "copy",
                    icon: <CopyOutlined />,
                    label: t("PARTICIPANTS.COPY_LINK"),
                    onClick: copyLink,
                  },
                ],
              }}
              trigger={["click"]}
            >
              <Button icon={<MoreOutlined />} />
            </Dropdown>
          )}
        </Space>
      </Flex>
      <Divider />
      {isAuthorized && (
        <Breadcrumb items={items} className="participant-card__breadcrumb" />
      )}

      <Row gutter={[24, 24]}>
        {/* 1. Блок информации — на десктопе занимает 2/3 ширины,
            рядом с ним (справа) блок ключевых показателей */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <Space size={8}>
                <UserOutlined />
                {t("PARTICIPANTS.INFO")}
              </Space>
            }
            className="participant-card__card participant-card__card--stretch"
          >
            <div className="participant-card__info-row">
              <div className="participant-card__photo-wrap">
                <img
                  src={
                    participantData.photo_path
                      ? `${API_URL}/${participantData.photo_path}`
                      : noPhoto
                  }
                  alt={fullName}
                  className="participant-card__photo"
                />
              </div>
              <div className="participant-card__info-body">
                <Typography.Title level={4} className="participant-card__name">
                  {fullName}
                  {participantData.is_verified && (
                    <CheckCircleOutlined
                      style={{ color: "#52c41a", marginLeft: 8 }}
                    />
                  )}
                  {/* служебные бейджи — видны только администратору
                      с адресом полного доступа */}
                  {canManageProfile &&
                    participantBadges.map((badge) => (
                      <Tooltip key={badge.value} title={t(badge.labelKey)}>
                        <span className="participant-card__badge">
                          {badge.icon}
                        </span>
                      </Tooltip>
                    ))}
                  {participantData.creator_id != null &&
                    user?.data?.id != null &&
                    participantData.creator_id !== user.data.id && (
                      <Tag
                        color="orange"
                        style={{ marginInlineStart: 8 }}
                        title={t("COMMON.CREATED_BY_OTHER_USER")}
                      >
                        {t("COMMON.CREATED_BY_OTHER_USER_SHORT")}
                      </Tag>
                    )}
                </Typography.Title>

                <Descriptions
                  column={1}
                  size="small"
                  layout="vertical"
                  className="participant-card__info"
                >
                  {email && (
                    <Descriptions.Item
                      label={
                        <Space size={6}>
                          <MailOutlined />
                          {t("COMMON.EMAIL")}
                        </Space>
                      }
                    >
                      <Typography.Link href={`mailto:${email}`}>
                        {email}
                      </Typography.Link>
                    </Descriptions.Item>
                  )}
                  {participantData.birth_date && (
                    <Descriptions.Item
                      label={
                        <Space size={6}>
                          <CalendarOutlined />
                          {t("COMMON.BIRTHDAY")}
                        </Space>
                      }
                    >
                      {changeDateFormat(participantData.birth_date)}
                    </Descriptions.Item>
                  )}
                  {participantData.region && (
                    <Descriptions.Item
                      label={
                        <Space size={6}>
                          <EnvironmentOutlined />
                          {t("COMMON.REGION")}
                        </Space>
                      }
                    >
                      {participantData.region}
                    </Descriptions.Item>
                  )}
                  {educationalInstitution && (
                    <Descriptions.Item
                      label={
                        <Space size={6}>
                          <ReadOutlined />
                          {t("COMMON.EDUCATIONAL_INSTITUTION")}
                        </Space>
                      }
                    >
                      {educationalInstitution}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </div>
            </div>
          </Card>
        </Col>

        {/* 2. Блок ключевых показателей — на десктопе справа
            от блока информации, на мобильных — под ним */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <Space size={8}>
                <DashboardOutlined />
                {t("PARTICIPANTS.KEY_INDICATORS")}
              </Space>
            }
            className="participant-card__card participant-card__card--stretch"
          >
            <Row gutter={[16, 16]}>
              {keyMetrics.map((metric) => (
                <Col xs={24} sm={12} key={metric.key}>
                  <div className="participant-card__metric">
                    <Statistic
                      title={metric.title}
                      value={metric.value}
                      prefix={metric.icon}
                      groupSeparator=""
                      valueStyle={{
                        fontSize: 26,
                        fontWeight: 700,
                        color: "#3679ff",
                      }}
                    />
                    <span className="participant-card__metric-note">
                      {metric.note}
                    </span>
                  </div>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        {/* 3. Мероприятия и сертификаты */}
        <Col xs={24}>
          <Card
            title={
              <Space size={8}>
                <CalendarOutlined />
                {t("PARTICIPANTS.ACTIVITY")}
              </Space>
            }
            className="participant-card__card"
          >
            <Table
              rowKey={(item, index) =>
                `${item.event_name}-${item.nomination_name}-${index}`
              }
              dataSource={participation}
              columns={participationColumns}
              pagination={false}
              size="small"
              locale={{
                ...getTranslation(tableLocale, t),
                emptyText: (
                  <Empty description={t("PARTICIPANTS.NO_PARTICIPATIONS")} />
                ),
              }}
            />
          </Card>

          <Card
            title={
              <Space size={8}>
                <TrophyOutlined />
                {t("PARTICIPANTS.CERTIFICATES")}
              </Space>
            }
            className="participant-card__card"
          >
            <Table
              rowKey="id"
              dataSource={certificates}
              columns={certificateColumns}
              pagination={false}
              size="small"
              scroll={{ x: 560 }}
              locale={{
                ...getTranslation(tableLocale, t),
                emptyText: (
                  <Empty description={t("PARTICIPANTS.NO_CERTIFICATES")} />
                ),
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* печатный футер — на экране скрыт, в PDF выводится внизу страницы */}
      <div className="participant-card__print-footer">
        AEMS.by — {t("PARTICIPANTS.CARD_OF_PARTICIPANT")} ·{" "}
        {t("PARTICIPANTS.PRINT_GENERATED")} {generatedAt}
      </div>
    </>
  );
}

export default ParticipantInformation;
