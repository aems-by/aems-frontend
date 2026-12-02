import { useEffect, useState } from "react";
import {
  Button,
  Divider,
  Drawer,
  Empty,
  Flex,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { appealApi } from "@/api";
import { APPEAL_STATUS, Locale, tableLocale, paginationLocale } from "@/const";
import { getTranslation } from "@/utils";
import { getUserSelector } from "@/store/users";
import { useSelector } from "react-redux";

import "./sass/appeals.scss";

const STATUS_TAGS = {
  [APPEAL_STATUS.NEW]: { color: "blue" },
  [APPEAL_STATUS.ANSWERED]: { color: "gold" },
  [APPEAL_STATUS.CLOSED]: { color: "green" },
};

function AppealsManage() {
  const { t } = useTranslation();
  const user = useSelector(getUserSelector);
  const role = user?.data?.role;

  const [isLoading, setIsLoading] = useState(true);
  const [appeals, setAppeals] = useState([]);
  const [statusFilter, setStatusFilter] = useState();

  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isReplyLoading, setIsReplyLoading] = useState(false);
  const [replyText, setReplyText] = useState("");

  const getAppeals = async () => {
    setIsLoading(true);
    try {
      const data = await appealApi.getAppeals();
      setAppeals(data);
    } catch {
      message.error(t("MESSAGES.GET_DATA_ERROR"));
    }
    setIsLoading(false);
  };

  useEffect(() => {
    getAppeals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAppeal = async (appealId) => {
    try {
      const data = await appealApi.getAppeal(appealId);
      setSelectedAppeal(data);
      setReplyText("");
      setIsDrawerOpen(true);
    } catch {
      message.error(t("MESSAGES.GET_DATA_ERROR"));
    }
  };

  const onReply = async () => {
    if (!replyText.trim() || !selectedAppeal) return;
    setIsReplyLoading(true);
    try {
      const data = await appealApi.replyAppeal(
        selectedAppeal.id,
        replyText.trim()
      );
      setSelectedAppeal(data);
      setReplyText("");
      message.success(t("APPEALS.SUCCESS_ANSWER"));
      getAppeals();
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
    setIsReplyLoading(false);
  };

  const onCloseAppeal = async () => {
    if (!selectedAppeal) return;
    try {
      const data = await appealApi.closeAppeal(selectedAppeal.id);
      setSelectedAppeal(data);
      message.success(t("APPEALS.SUCCESS_CLOSED"));
      getAppeals();
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case APPEAL_STATUS.NEW:
        return t("APPEALS.STATUS_NEW");
      case APPEAL_STATUS.ANSWERED:
        return t("APPEALS.STATUS_ANSWERED");
      case APPEAL_STATUS.CLOSED:
        return t("APPEALS.STATUS_CLOSED");
      default:
        return status;
    }
  };

  // обращения к администрации закрыты — видны только обращения
  // организаторам мероприятий
  const recipientLabel = (appeal) =>
    appeal.event_name || t("APPEALS.RECIPIENT_EVENT");

  const columns = [
    {
      title: "№",
      dataIndex: "id",
      key: "id",
      width: 70,
      sorter: (a, b) => a.id - b.id,
      defaultSortOrder: "descend",
    },
    {
      title: t("APPEALS.TOPIC"),
      dataIndex: "topic",
      key: "topic",
      width: 220,
      ellipsis: true,
      sorter: (a, b) => a.topic.localeCompare(b.topic),
    },
    {
      title: t("APPEALS.RECIPIENT"),
      key: "recipient",
      width: 180,
      ellipsis: true,
      render: (_, appeal) => recipientLabel(appeal),
    },
    {
      title: t("APPEALS.AUTHOR"),
      dataIndex: "full_name",
      key: "full_name",
      width: 180,
      ellipsis: true,
    },
    {
      title: t("APPEALS.STATUS"),
      dataIndex: "status",
      key: "status",
      width: 130,
      filters: [
        { text: t("APPEALS.STATUS_NEW"), value: APPEAL_STATUS.NEW },
        { text: t("APPEALS.STATUS_ANSWERED"), value: APPEAL_STATUS.ANSWERED },
        { text: t("APPEALS.STATUS_CLOSED"), value: APPEAL_STATUS.CLOSED },
      ],
      onFilter: (value, appeal) => appeal.status === value,
      render: (status) => (
        <Tag color={STATUS_TAGS[status]?.color || "default"}>
          {statusLabel(status)}
        </Tag>
      ),
    },
    {
      title: t("APPEALS.DATE"),
      dataIndex: "created_at",
      key: "created_at",
      width: 150,
      render: (createdAt) =>
        createdAt
          ? dayjs(createdAt).format(Locale.dateTimeFormat)
          : "—",
      sorter: (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    },
    {
      title: t("COMMON.ACTIONS"),
      key: "actions",
      width: 100,
      render: (_, appeal) => (
        <Button
          size="small"
          onClick={(event) => {
            event.stopPropagation();
            openAppeal(appeal.id);
          }}
        >
          {t("COMMON.GO")}
        </Button>
      ),
    },
  ];

  const filteredAppeals = statusFilter
    ? appeals.filter((appeal) => appeal.status === statusFilter)
    : appeals;

  const isClosed = selectedAppeal?.status === APPEAL_STATUS.CLOSED;

  return (
    <div className="appeals">
      <Flex
        justify="space-between"
        // селект фильтра выравниваем по нижней линии заголовка —
        // при center он визуально прилипал к верху строки
        align="end"
        className="appeals__header"
        wrap="wrap"
      >
        <Typography.Title level={2} style={{ marginBottom: 0, marginTop: 0 }}>
          {t("APPEALS.MANAGE_TITLE")}
        </Typography.Title>
        <Space>
          <Select
            allowClear
            style={{ minWidth: 200 }}
            placeholder={t("APPEALS.STATUS")}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { value: APPEAL_STATUS.NEW, label: t("APPEALS.STATUS_NEW") },
              {
                value: APPEAL_STATUS.ANSWERED,
                label: t("APPEALS.STATUS_ANSWERED"),
              },
              {
                value: APPEAL_STATUS.CLOSED,
                label: t("APPEALS.STATUS_CLOSED"),
              },
            ]}
          />
        </Space>
      </Flex>

      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        {t("APPEALS.JUDGE_DESC")}
      </Typography.Paragraph>

      <Divider />

      <Table
        className="appeals__table"
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={filteredAppeals}
        scroll={{ x: 1030 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          locale: getTranslation(paginationLocale, t),
        }}
        locale={{
          ...getTranslation(tableLocale, t),
          emptyText: <Empty description={t("APPEALS.NO_APPEALS")} />,
        }}
        onRow={(appeal) => ({
          onClick: () => openAppeal(appeal.id),
          style: { cursor: "pointer" },
        })}
      />

      <Drawer
        title={`${t("APPEALS.TITLE")} №${selectedAppeal?.id ?? ""}`}
        width={640}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        destroyOnClose
      >
        {selectedAppeal && (
          <div className="appeals__detail">
            <Space direction="vertical" size="small" style={{ width: "100%" }}>
              <Typography.Text>
                <b>{t("APPEALS.TOPIC")}:</b> {selectedAppeal.topic}
              </Typography.Text>
              <Typography.Text>
                <b>{t("APPEALS.RECIPIENT")}:</b>{" "}
                {recipientLabel(selectedAppeal)}
              </Typography.Text>
              <Typography.Text>
                <b>{t("APPEALS.AUTHOR")}:</b> {selectedAppeal.full_name}
              </Typography.Text>
              <Typography.Text>
                <b>{t("COMMON.EMAIL")}:</b> {selectedAppeal.email}
              </Typography.Text>
              {selectedAppeal.phone && (
                <Typography.Text>
                  <b>{t("COMMON.PHONE")}:</b> {selectedAppeal.phone}
                </Typography.Text>
              )}
              <Typography.Text>
                <b>{t("APPEALS.DATE")}:</b>{" "}
                {dayjs(selectedAppeal.created_at).format(
                  Locale.dateTimeFormat
                )}
              </Typography.Text>
              <Tag color={STATUS_TAGS[selectedAppeal.status]?.color}>
                {statusLabel(selectedAppeal.status)}
              </Tag>
            </Space>

            <Typography.Title level={5}>
              {t("APPEALS.INITIAL_MESSAGE")}
            </Typography.Title>
            <div className="appeals__message appeals__message--author">
              <Typography.Text>{selectedAppeal.text}</Typography.Text>
            </div>

            {selectedAppeal.messages?.length > 0 && (
              <>
                <Typography.Title level={5}>
                  {t("APPEALS.ANSWERS")}
                </Typography.Title>
                {selectedAppeal.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`appeals__message appeals__message--${msg.sender_role}`}
                  >
                    <Typography.Text type="secondary">
                      {msg.sender_role === "admin"
                        ? t("APPEALS.ROLE_ADMIN")
                        : t("APPEALS.ROLE_JUDGE")}
                      {msg.sender_name ? ` (${msg.sender_name})` : ""} ·{" "}
                      {dayjs(msg.created_at).format(Locale.dateTimeFormat)}
                    </Typography.Text>
                    <Typography.Text>{msg.text}</Typography.Text>
                  </div>
                ))}
              </>
            )}

            {!isClosed ? (
              <>
                <Typography.Title level={5}>
                  {t("APPEALS.ANSWER")}
                </Typography.Title>
                <TextArea
                  rows={4}
                  maxLength={3000}
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  placeholder={t("APPEALS.ENTER_ANSWER")}
                />
                <Flex gap="middle" style={{ marginTop: 12 }}>
                  <Button
                    type="primary"
                    loading={isReplyLoading}
                    disabled={!replyText.trim()}
                    onClick={onReply}
                  >
                    {t("APPEALS.SEND_ANSWER")}
                  </Button>
                  <Popconfirm
                    title={t("APPEALS.CLOSE_CONFIRM")}
                    onConfirm={onCloseAppeal}
                    okText={t("COMMON.YES")}
                    cancelText={t("COMMON.NO")}
                  >
                    <Button danger>{t("APPEALS.CLOSE_APPEAL")}</Button>
                  </Popconfirm>
                </Flex>
              </>
            ) : (
              <Typography.Text type="secondary">
                {t("APPEALS.CLOSED_INFO")}
              </Typography.Text>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default AppealsManage;
