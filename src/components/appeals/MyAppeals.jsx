import { useEffect, useState } from "react";
import {
  Button,
  Divider,
  Drawer,
  Empty,
  Flex,
  Modal,
  Popconfirm,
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
import AppealForm from "./AppealForm";

import "./sass/appeals.scss";

const STATUS_TAGS = {
  [APPEAL_STATUS.NEW]: { color: "blue" },
  [APPEAL_STATUS.ANSWERED]: { color: "gold" },
  [APPEAL_STATUS.CLOSED]: { color: "green" },
};

// Статус глазами автора: после ответа организатора — «Отвеченный»,
// после собственного уточнения — «Ожидает ответа».
const getAuthorStatus = (appeal) => {
  const messages = appeal.messages || [];
  const lastSender = messages.length
    ? messages[messages.length - 1].sender_role
    : null;

  if (appeal.status === APPEAL_STATUS.CLOSED) return "closed";
  if (lastSender === "author") return "waiting";
  if (appeal.status === APPEAL_STATUS.ANSWERED) return "answered";
  return "new";
};

function MyAppeals() {
  const { t } = useTranslation();

  const [isLoading, setIsLoading] = useState(true);
  const [appeals, setAppeals] = useState([]);

  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isReplyLoading, setIsReplyLoading] = useState(false);
  const [replyText, setReplyText] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const getAppeals = async () => {
    setIsLoading(true);
    try {
      const data = await appealApi.getMyAppeals();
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
      const data = await appealApi.getMyAppeal(appealId);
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
      const data = await appealApi.myReplyAppeal(
        selectedAppeal.id,
        replyText.trim()
      );
      setSelectedAppeal(data);
      setReplyText("");
      message.success(t("APPEALS.MESSAGE_SENT"));
      getAppeals();
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
    setIsReplyLoading(false);
  };

  const onCloseAppeal = async () => {
    if (!selectedAppeal) return;
    try {
      const data = await appealApi.myCloseAppeal(selectedAppeal.id);
      setSelectedAppeal(data);
      message.success(t("APPEALS.SUCCESS_CLOSED"));
      getAppeals();
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case "waiting":
        return t("APPEALS.WAITING_ANSWER");
      case "closed":
        return t("APPEALS.STATUS_CLOSED");
      case "answered":
        return t("APPEALS.STATUS_ANSWERED");
      default:
        return t("APPEALS.STATUS_NEW");
    }
  };

  const statusTagColor = (status) =>
    status === "waiting"
      ? STATUS_TAGS[APPEAL_STATUS.NEW].color
      : STATUS_TAGS[status]?.color || "default";

  const recipientLabel = (appeal) =>
    appeal.recipient === "admin"
      ? t("APPEALS.RECIPIENT_ADMIN")
      : appeal.event_name || t("APPEALS.RECIPIENT_EVENT");

  const senderLabel = (senderRole) => {
    switch (senderRole) {
      case "author":
        return t("APPEALS.YOU");
      case "admin":
        return t("APPEALS.ROLE_ADMIN");
      default:
        return t("APPEALS.ROLE_JUDGE");
    }
  };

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
      width: 240,
      ellipsis: true,
      sorter: (a, b) => a.topic.localeCompare(b.topic),
    },
    {
      title: t("APPEALS.RECIPIENT"),
      key: "recipient",
      width: 200,
      ellipsis: true,
      render: (_, appeal) => recipientLabel(appeal),
    },
    {
      title: t("APPEALS.STATUS"),
      key: "status",
      width: 160,
      filters: [
        { text: t("APPEALS.STATUS_NEW"), value: APPEAL_STATUS.NEW },
        { text: t("APPEALS.STATUS_ANSWERED"), value: APPEAL_STATUS.ANSWERED },
        { text: t("APPEALS.STATUS_CLOSED"), value: APPEAL_STATUS.CLOSED },
      ],
      onFilter: (value, appeal) => appeal.status === value,
      render: (_, appeal) => {
        const status = getAuthorStatus(appeal);
        return (
          <Tag color={statusTagColor(status)}>{statusLabel(status)}</Tag>
        );
      },
    },
    {
      title: t("APPEALS.DATE"),
      dataIndex: "created_at",
      key: "created_at",
      width: 150,
      render: (createdAt) =>
        createdAt ? dayjs(createdAt).format(Locale.dateTimeFormat) : "—",
      sorter: (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    },
    {
      title: "",
      key: "actions",
      width: 110,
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

  const isClosed = selectedAppeal?.status === APPEAL_STATUS.CLOSED;
  const drawerStatus = selectedAppeal
    ? getAuthorStatus(selectedAppeal)
    : "new";

  return (
    <div className="appeals">
      <Flex
        justify="space-between"
        align="center"
        className="appeals__header"
        wrap
      >
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {t("APPEALS.MY_TITLE")}
        </Typography.Title>
        <Button type="primary" onClick={() => setIsCreateOpen(true)}>
          {t("APPEALS.OPEN_FORM")}
        </Button>
      </Flex>
      <Typography.Text type="secondary">{t("APPEALS.MY_DESC")}</Typography.Text>

      <Divider />

      <Table
        className="appeals__table"
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={appeals}
        scroll={{ x: 950 }}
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

      <Modal
        open={isCreateOpen}
        title={t("APPEALS.OPEN_FORM")}
        footer={null}
        width={720}
        destroyOnClose
        onCancel={() => setIsCreateOpen(false)}
      >
        <AppealForm
          embedded
          onSuccess={() => {
            setIsCreateOpen(false);
            getAppeals();
          }}
        />
      </Modal>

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
                <b>{t("APPEALS.DATE")}:</b>{" "}
                {dayjs(selectedAppeal.created_at).format(Locale.dateTimeFormat)}
              </Typography.Text>
              <Tag color={statusTagColor(drawerStatus)}>
                {statusLabel(drawerStatus)}
              </Tag>
            </Space>

            <Typography.Title level={5}>
              {t("APPEALS.INITIAL_MESSAGE")}
            </Typography.Title>
            <div className="appeals__message appeals__message--author">
              <Typography.Text type="secondary">
                {selectedAppeal.full_name} ·{" "}
                {dayjs(selectedAppeal.created_at).format(Locale.dateTimeFormat)}
              </Typography.Text>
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
                      {senderLabel(msg.sender_role)} ·{" "}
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
                  {t("APPEALS.ADD_MESSAGE")}
                </Typography.Title>
                <TextArea
                  rows={4}
                  maxLength={3000}
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  placeholder={t("COMMON.ENTER_MESSAGE")}
                />
                <Flex gap="middle" style={{ marginTop: 12 }}>
                  <Button
                    type="primary"
                    loading={isReplyLoading}
                    disabled={!replyText.trim()}
                    onClick={onReply}
                  >
                    {t("COMMON.SEND")}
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

export default MyAppeals;
