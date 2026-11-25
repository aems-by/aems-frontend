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
  Typography,
  message,
} from "antd";
import { CopyOutlined, MoreOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { getUserSelector } from "@/store/users";
import { ROUTES, API_URL, Locale, tableLocale } from "@/const";
import { participantApi } from "@/api";
import { changeDateFormat, getTranslation } from "@/utils";
import noPhoto from "@/assets/img/participant.jpg";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import ParticipantModal from "./ParticipantModal";

import "./sass/participants.scss";

const PARTICIPANT_COLUMNS = [
  {
    key: "event",
    dataIndex: "event_name",
  },
  {
    key: "nomination",
    dataIndex: "nomination_name",
  },
];

function ParticipantInformation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [participantData, setParticipantData] = useState(null);
  const [participation, setParticipation] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const user = useSelector(getUserSelector);
  const profileIsLoading = user.isLoading;
  const { participantID } = useParams();

  // почта участника отдаётся бэкендом только авторизованному пользователю
  const isAuthorized = Boolean(user?.data);
  const email = participantData?.email;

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

  const onEditSuccess = () => {
    setIsEditOpen(false);
    getCard();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success(t("PARTICIPANTS.LINK_COPIED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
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
          <Button
            type="primary"
            onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}
          >
            {t("COMMON.TO_MAIN")}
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

  const uniqueEvents = new Set(
    participation.map((item) => item.event_name).filter(Boolean)
  ).size;
  const uniqueNominations = new Set(
    participation.map((item) => item.nomination_name).filter(Boolean)
  ).size;

  const participationColumns = PARTICIPANT_COLUMNS.map((column) => ({
    ...column,
    title:
      column.key === "event"
        ? t("EVENTS.EVENTS")
        : t("COMMON.NOMINATIONS"),
  }));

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
  ];

  return (
    <>
      <Flex
        justify="space-between"
        align="center"
        className="participant-card__header"
        wrap
        gap="middle"
      >
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {t("PARTICIPANTS.CARD_OF_PARTICIPANT")}
        </Typography.Title>
        <Space>
          {!isAuthorized && (
            <Button onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}>
              {t("COMMON.TO_MAIN")}
            </Button>
          )}
          {isAuthorized && (
            <>
              <Button type="primary" onClick={() => setIsEditOpen(true)}>
                {t("COMMON.EDIT")}
              </Button>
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
            </>
          )}
        </Space>
      </Flex>
      <Divider />
      {isAuthorized && (
        <Breadcrumb items={items} className="participant-card__breadcrumb" />
      )}

      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card className="participant-card__card">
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
            <Typography.Title level={4} className="participant-card__name">
              {fullName}
            </Typography.Title>
            <Flex justify="center" className="participant-card__status">
              <Tag color={participantData.is_verified ? "green" : "default"}>
                {participantData.is_verified
                  ? t("PARTICIPANTS.VERIFIED")
                  : t("PARTICIPANTS.NOT_VERIFIED")}
              </Tag>
            </Flex>

            <Descriptions
              column={1}
              size="small"
              layout="vertical"
              className="participant-card__info"
            >
              {email && (
                <Descriptions.Item label={t("COMMON.EMAIL")}>
                  <Typography.Link href={`mailto:${email}`}>
                    {email}
                  </Typography.Link>
                </Descriptions.Item>
              )}
              {participantData.birth_date && (
                <Descriptions.Item label={t("COMMON.BIRTHDAY")}>
                  {changeDateFormat(participantData.birth_date)}
                </Descriptions.Item>
              )}
              {participantData.region && (
                <Descriptions.Item label={t("COMMON.REGION")}>
                  {participantData.region}
                </Descriptions.Item>
              )}
              {educationalInstitution && (
                <Descriptions.Item label={t("COMMON.EDUCATIONAL_INSTITUTION")}>
                  {educationalInstitution}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card
            title={t("PARTICIPANTS.KEY_INDICATORS")}
            className="participant-card__card"
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title={t("PARTICIPANTS.IND_PARTICIPATIONS")}
                  value={participation.length}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title={t("PARTICIPANTS.IND_EVENTS")}
                  value={uniqueEvents}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title={t("PARTICIPANTS.IND_NOMINATIONS")}
                  value={uniqueNominations}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title={t("PARTICIPANTS.IND_CERTIFICATES")}
                  value={certificates.length}
                />
              </Col>
            </Row>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card title={t("PARTICIPANTS.ACTIVITY")} className="participant-card__card">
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
            title={t("PARTICIPANTS.CERTIFICATES")}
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

      {/* модалька монтируется только для авторизованных: гость получает
          401 на запрос фото внутри модалки и глобальный тост об ошибке */}
      {isAuthorized && (
        <ParticipantModal
          isOpen={isEditOpen}
          data={participantData}
          isEdit
          onOk={onEditSuccess}
          onCancel={() => setIsEditOpen(false)}
        />
      )}
    </>
  );
}

export default ParticipantInformation;
