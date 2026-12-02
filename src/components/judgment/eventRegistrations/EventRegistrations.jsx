import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Divider,
  Flex,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Loader from "@/components/loader/Loader";
import { eventApi, eventRegistrationApi } from "@/api";
import { ROUTES } from "@/const";

import "./sass/event-registrations.scss";

const STATUS_TAG = {
  new: { color: "processing", key: "EVENTS.STATUS_NEW" },
  confirmed: { color: "success", key: "EVENTS.STATUS_CONFIRMED" },
  rejected: { color: "error", key: "EVENTS.STATUS_REJECTED" },
  cancelled: { color: "warning", key: "EVENTS.STATUS_CANCELLED" },
};

// Страница создателя мероприятия: заявки участников
// (событие без компетенций, регистрация без карточки Participant).
function EventRegistrations() {
  const { t } = useTranslation();
  const { eventID } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [fields, setFields] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [isAnswersOpen, setIsAnswersOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  // экспорт: выбор статусов и полей (системные — всегда)
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportStatuses, setExportStatuses] = useState(["confirmed"]);
  const [exportFields, setExportFields] = useState([]);
  // «украсить» таблицу: шапка с данными мероприятия + оформление
  const [exportDecorate, setExportDecorate] = useState(true);

  const loadRegistrations = useCallback(async () => {
    try {
      const data = await eventRegistrationApi.getRegistrations(
        eventID,
        statusFilter || null
      );
      setRegistrations(data);
    } catch (error) {
      // глобальный интерцептор показал сообщение
    }
  }, [eventID, statusFilter]);

  useEffect(() => {
    const load = async () => {
      try {
        const [eventData, fieldsData] = await Promise.all([
          eventApi.getEvent(eventID),
          eventRegistrationApi.getFormFields(eventID),
        ]);
        setEvent(eventData.event);
        setFields(fieldsData);
      } catch (error) {
        // ошибка уже показана
      } finally {
        setTimeout(() => setIsLoading(false), 200);
      }
    };
    load();
  }, [eventID]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  // значения ответов: булевы и строки «true»/«false»/«да» (чекбокс) —
  // подписываем своими вариантами из конструктора или «Да»/«Нет»
  const answerValue = useCallback(
    (key, value) => {
      const field = fields.find((item) => item.key === key);
      const labels = String(field?.options || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const raw = typeof value === "string" ? value.trim() : value;
      const isCheckbox = field?.field_type === "checkbox";
      // булево значение или его строковый вид («true»/«false»)
      const isBoolValue =
        typeof value === "boolean" || /^(true|false)$/i.test(String(raw ?? ""));

      if (isCheckbox || isBoolValue) {
        const yes =
          value === true ||
          value === 1 ||
          ["true", "1", "yes", "да", "da"].includes(
            String(raw ?? "").toLowerCase()
          );
        if (raw === "" || raw === null || raw === undefined) {
          return labels[1] || t("COMMON.NO");
        }
        return yes ? labels[0] || t("COMMON.YES") : labels[1] || t("COMMON.NO");
      }
      if (raw === "" || raw === null || raw === undefined) return "—";
      return String(raw);
    },
    [fields, t]
  );

  const fieldLabelByKey = useMemo(() => {
    const map = {};
    fields.forEach((field) => {
      map[field.key] = field.label;
    });
    return map;
  }, [fields]);

  const setStatus = async (registration, nextStatus) => {
    try {
      await eventRegistrationApi.setRegistrationStatus(
        registration.id,
        nextStatus
      );
      message.success(
        t(
          nextStatus === "confirmed"
            ? "EVENTS.REGISTRATION_CONFIRM_SUCCESS"
            : "EVENTS.REGISTRATION_REJECT_SUCCESS"
        )
      );
      loadRegistrations();
    } catch (error) {
      // ошибка уже показана
    }
  };

  const onDelete = (registration) => {
    Modal.confirm({
      title: t("COMMON.ARE_YOU_SURE"),
      content: t("EVENTS.ARE_YOU_SURE_REMOVE_REGISTRATION"),
      okText: t("COMMON.YES"),
      cancelText: t("COMMON.CANCEL"),
      onOk: async () => {
        try {
          await eventRegistrationApi.deleteRegistration(registration.id);
          message.success(t("EVENTS.REGISTRATION_DELETE_SUCCESS"));
          loadRegistrations();
        } catch (error) {
          // ошибка уже показана
        }
      },
    });
  };

  const openAnswers = (registration) => {
    setSelected(registration);
    setIsAnswersOpen(true);
  };

  // доп. поля формы (без системных и без почты — почта всегда отдельной
  // колонкой в выгрузке)
  const customExportFields = useMemo(
    () => fields.filter((f) => !f.is_system && f.key !== "email"),
    [fields]
  );

  // системные колонки выгрузки: всегда включены, снять нельзя
  const systemColumnLabels = useMemo(() => {
    const base = [
      t("APPEALS.FULL_NAME"),
      t("COMMON.EMAIL"),
      t("EVENTS.REGISTRATION_STATUS"),
      t("EVENTS.CREATED_AT"),
    ];
    fields
      .filter((f) => f.is_system && f.key !== "email")
      .forEach((f) => base.push(f.label));
    return base;
  }, [fields, t]);

  const openExport = () => {
    // статусы — по текущему фильтру списка (без фильтра — подтверждённые)
    setExportStatuses(statusFilter ? [statusFilter] : ["confirmed"]);
    // доп. поля — все включены по умолчанию
    setExportFields(customExportFields.map((f) => f.key));
    setIsExportOpen(true);
  };

  // выгрузка заявок в Excel (xlsx отдаёт бэкенд)
  const onExport = async () => {
    try {
      // пустой выбор статусов → все заявки; «все поля» → параметр не шлём,
      // «ни одного доп. поля» → fields= (пустая строка)
      const statuses = exportStatuses.length ? exportStatuses : ["all"];
      const selectedKeys = customExportFields
        .map((f) => f.key)
        .filter((key) => exportFields.includes(key));
      let fieldParam = null;
      if (selectedKeys.length !== customExportFields.length) {
        fieldParam = selectedKeys.length ? selectedKeys : [""];
      }
      const blob = await eventRegistrationApi.exportRegistrations(
        eventID,
        statuses,
        fieldParam,
        exportDecorate
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `registrations_${eventID}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setIsExportOpen(false);
      message.success(t("EVENTS.EXPORT_SUCCESS"));
    } catch (error) {
      // ошибка уже показана глобальным интерцептором
    }
  };

  const columns = [
    {
      title: t("APPEALS.FULL_NAME"),
      dataIndex: "full_name",
      key: "full_name",
      render: (name) => name || "—",
    },
    {
      title: t("COMMON.EMAIL"),
      dataIndex: "email",
      key: "email",
      render: (email) => (
        <Typography.Link href={`mailto:${email}`}>{email}</Typography.Link>
      ),
    },
    {
      title: t("EVENTS.REGISTRATION_STATUS"),
      dataIndex: "status",
      key: "status",
      width: 160,
      render: (status) => {
        const tag = STATUS_TAG[status] || { color: "default", key: status };
        return <Tag color={tag.color}>{t(tag.key)}</Tag>;
      },
    },
    {
      title: t("EVENTS.CREATED_AT"),
      dataIndex: "created_at",
      key: "created_at",
      width: 170,
      render: (value) =>
        value ? new Date(value).toLocaleString("ru-RU") : "—",
    },
    {
      title: t("COMMON.ACTIONS"),
      key: "actions",
      width: 190,
      render: (_, record) => (
        <Space>
          <Tooltip title={t("EVENTS.OPEN_REGISTRATIONS")}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => openAnswers(record)}
            />
          </Tooltip>
          {record.status !== "confirmed" && (
            <Tooltip title={t("EVENTS.CONFIRM_REGISTRATION")}>
              <Button
                type="text"
                icon={<CheckOutlined />}
                style={{ color: "#52c41a" }}
                onClick={() => setStatus(record, "confirmed")}
              />
            </Tooltip>
          )}
          {record.status !== "rejected" && (
            <Tooltip title={t("EVENTS.REJECT_REGISTRATION")}>
              <Button
                type="text"
                icon={<CloseOutlined />}
                style={{ color: "#ff4d4f" }}
                onClick={() => setStatus(record, "rejected")}
              />
            </Tooltip>
          )}
          <Popconfirm
            title={t("COMMON.ARE_YOU_SURE")}
            onConfirm={() => onDelete(record)}
            okText={t("COMMON.YES")}
            cancelText={t("COMMON.CANCEL")}
          >
            <Tooltip title={t("COMMON.DELETE")}>
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const breadcrumbs = [
    { title: t(ROUTES.JUDGMENT.TITLE), href: ROUTES.JUDGMENT.PATH },
    {
      title: event?.name || "",
      href: ROUTES.EVENTS_DESCRIPTION.PATH(eventID),
    },
    { title: t("EVENTS.REGISTRATIONS") },
  ];

  const counts = useMemo(
    () =>
      registrations.reduce(
        (acc, item) => {
          acc[item.status] = (acc[item.status] || 0) + 1;
          return acc;
        },
        { new: 0, confirmed: 0, rejected: 0 }
      ),
    [registrations]
  );

  return (
    <div className="judgment__event-registrations__container">
      <Loader show={isLoading} />
      <Typography.Title level={2}>{t("EVENTS.REGISTRATIONS")}</Typography.Title>
      <Breadcrumb items={breadcrumbs} />

      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={12}
        className="judgment__event-registrations__toolbar"
      >
        <Space size="middle" wrap>
          <Typography.Text strong>{event?.name}</Typography.Text>
          {event?.registration_mode === "manual" ? (
            <Tag color="orange">{t("EVENTS.REGISTRATION_MODE_MANUAL")}</Tag>
          ) : (
            <Tag color="green">{t("EVENTS.REGISTRATION_MODE_AUTO")}</Tag>
          )}
          {event?.capacity_limit ? (
            <Tag>
              {t("EVENTS.CAPACITY_LIMIT")}: {counts.confirmed}/{event.capacity_limit}
            </Tag>
          ) : null}
        </Space>

        <Space size="middle" wrap>
          <Select
            style={{ minWidth: 180, width: "100%", maxWidth: 260 }}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "", label: t("EVENTS.REGISTRATION_STATUS_ALL") },
              { value: "new", label: t("EVENTS.STATUS_NEW") },
              { value: "confirmed", label: t("EVENTS.STATUS_CONFIRMED") },
              { value: "rejected", label: t("EVENTS.STATUS_REJECTED") },
              { value: "cancelled", label: t("EVENTS.STATUS_CANCELLED") },
            ]}
          />
          <Tooltip title={t("EVENTS.EXPORT_EXCEL_HINT")}>
            <Button
              icon={<DownloadOutlined />}
              loading={isLoading}
              onClick={openExport}
            >
              {t("EVENTS.EXPORT_EXCEL")}
            </Button>
          </Tooltip>
        </Space>
      </Flex>

      {/* полоса-разделитель, как на остальных страницах */}
      <Divider />

      <Table
        columns={columns}
        dataSource={registrations}
        rowKey="id"
        loading={isLoading}
        locale={{ emptyText: t("EVENTS.REGISTRATIONS_EMPTY") }}
        pagination={{
          pageSize: 20,
          showSizeChanger: false,
          // номера страниц — по центру, а не прижаты вправо
          position: ["bottomCenter"],
        }}
        // фиксированная минимальная ширина: на телефоне колонки не
        // сжимаются, таблица прокручивается горизонтально
        scroll={{ x: 1000 }}
      />

      <Modal
        open={isAnswersOpen}
        title={t("EVENTS.REGISTRATION_FORM")}
        footer={
          <Button onClick={() => setIsAnswersOpen(false)}>
            {t("COMMON.CLOSE")}
          </Button>
        }
        onCancel={() => setIsAnswersOpen(false)}
        destroyOnClose
      >
        {selected && (
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div>
              <Typography.Text strong>{t("APPEALS.FULL_NAME")}:</Typography.Text>{" "}
              {selected.full_name || "—"}
            </div>
            <div>
              <Typography.Text strong>{t("COMMON.EMAIL")}:</Typography.Text>{" "}
              {selected.email}
            </div>
            <div>
              <Typography.Text strong>
                {t("EVENTS.REGISTRATION_STATUS")}:
              </Typography.Text>{" "}
              <Tag
                color={
                  (STATUS_TAG[selected.status] || {}).color || "default"
                }
              >
                {t((STATUS_TAG[selected.status] || {}).key || selected.status)}
              </Tag>
            </div>
            <Card size="small" title={t("EVENTS.REGISTRATION_FORM")}>
              {Object.keys(selected.answers || {}).length === 0 ? (
                <Typography.Text type="secondary">—</Typography.Text>
              ) : (
                <Space direction="vertical" size="small" style={{ width: "100%" }}>
                  {Object.entries(selected.answers).map(([key, value]) => (
                    <div key={key}>
                      <Typography.Text type="secondary">
                        {fieldLabelByKey[key] || key}:
                      </Typography.Text>{" "}
                      {answerValue(key, value)}
                    </div>
                  ))}
                </Space>
              )}
            </Card>
          </Space>
        )}
      </Modal>
      <Modal
        open={isExportOpen}
        title={t("EVENTS.EXPORT_MODAL_TITLE")}
        okText={t("EVENTS.EXPORT_DOWNLOAD")}
        cancelText={t("COMMON.CANCEL")}
        onOk={onExport}
        onCancel={() => setIsExportOpen(false)}
        width={480}
      >
        <Typography.Paragraph type="secondary">
          {t("EVENTS.EXPORT_FILTER_HINT")}
        </Typography.Paragraph>

        <Typography.Text strong>{t("EVENTS.EXPORT_STATUSES")}</Typography.Text>
        <div style={{ margin: "8px 0 16px" }}>
          <Checkbox.Group
            value={exportStatuses}
            onChange={setExportStatuses}
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
            options={[
              { value: "new", label: t("EVENTS.STATUS_NEW") },
              { value: "confirmed", label: t("EVENTS.STATUS_CONFIRMED") },
              { value: "rejected", label: t("EVENTS.STATUS_REJECTED") },
              { value: "cancelled", label: t("EVENTS.STATUS_CANCELLED") },
            ]}
          />
          <div>
            <Typography.Text type="secondary">
              {t("EVENTS.EXPORT_ALL_IF_NONE")}
            </Typography.Text>
          </div>
        </div>

        <Typography.Text strong>
          {t("EVENTS.EXPORT_SYSTEM_COLUMNS")}
        </Typography.Text>
        <div style={{ margin: "8px 0 16px" }}>
          {systemColumnLabels.map((label) => (
            <div key={label}>
              <Checkbox checked disabled>
                {label}
              </Checkbox>
            </div>
          ))}
        </div>

        <Typography.Text strong>
          {t("EVENTS.EXPORT_EXTRA_COLUMNS")}
        </Typography.Text>
        <div style={{ marginTop: 8 }}>
          {customExportFields.length === 0 ? (
            <Typography.Text type="secondary">
              {t("EVENTS.EXPORT_NO_EXTRA_FIELDS")}
            </Typography.Text>
          ) : (
            <Checkbox.Group
              value={exportFields}
              onChange={setExportFields}
              style={{ display: "flex", flexDirection: "column", gap: 8 }}
              options={customExportFields.map((f) => ({
                value: f.key,
                label: f.label,
              }))}
            />
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <Typography.Text strong>
            {t("EVENTS.EXPORT_DECORATE")}
          </Typography.Text>
          <div style={{ marginTop: 8 }}>
            <Checkbox
              checked={exportDecorate}
              onChange={(e) => setExportDecorate(e.target.checked)}
            >
              {t("EVENTS.EXPORT_DECORATE_CHECKBOX")}
            </Checkbox>
            <div>
              <Typography.Text type="secondary">
                {t("EVENTS.EXPORT_DECORATE_HINT")}
              </Typography.Text>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EventRegistrations;
