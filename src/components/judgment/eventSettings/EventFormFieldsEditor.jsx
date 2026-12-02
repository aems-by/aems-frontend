import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Form,
  Input,
  message,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import { eventRegistrationApi } from "@/api";
import { tableLocale } from "@/const";
import { getTranslation } from "@/utils";

// Типы полей, доступные организатору: файлы в первой версии не поддерживаются
// (ответы хранятся как JSON); phone — белорусский формат номера.
const FIELD_TYPES = [
  "text",
  "textarea",
  "number",
  "date",
  "phone",
  "select",
  "checkbox",
];

const FIELD_TYPE_KEYS = {
  text: "EVENTS.FIELD_TYPE_TEXT",
  textarea: "EVENTS.FIELD_TYPE_TEXTAREA",
  number: "EVENTS.FIELD_TYPE_NUMBER",
  date: "EVENTS.FIELD_TYPE_DATE",
  phone: "EVENTS.FIELD_TYPE_PHONE",
  select: "EVENTS.FIELD_TYPE_SELECT",
  checkbox: "EVENTS.FIELD_TYPE_CHECKBOX",
};

// Конструктор формы регистрации для мероприятия (event_type == "registration"):
// системные поля (ФИО/почта) нельзя удалить или переименовать.
function EventFormFieldsEditor({ eventId }) {
  const { t } = useTranslation();
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form] = Form.useForm();

  const loadFields = useCallback(async () => {
    try {
      const data = await eventRegistrationApi.getFormFields(eventId);
      setFields([...data].sort((a, b) => a.sort_order - b.sort_order));
    } catch (error) {
      // глобальный интерцептор уже показал сообщение
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  const openCreate = () => {
    setEditingField(null);
    setIsModalOpen(true);
  };

  const openEdit = (field) => {
    setEditingField(field);
    setIsModalOpen(true);
  };

  // форма в модалке использует переиспользуемый instance (form={form}),
  // а initialValues antd применяет только при первом монтировании —
  // без явного сброса в поля подставлялись значения предыдущего поля.
  useEffect(() => {
    if (!isModalOpen) return;
    const values = editingField
      ? {
          label: editingField.label,
          hint: editingField.hint || "",
          field_type: editingField.field_type,
          required: editingField.required,
          options: editingField.options || "",
        }
      : { field_type: "text", required: false };
    form.resetFields();
    form.setFieldsValue(values);
  }, [isModalOpen, editingField, form]);

  const onDelete = (field) => {
    Modal.confirm({
      title: t("COMMON.ARE_YOU_SURE"),
      content: t("EVENTS.ARE_YOU_SURE_REMOVE_FIELD"),
      okText: t("COMMON.YES"),
      cancelText: t("COMMON.CANCEL"),
      onOk: async () => {
        try {
          await eventRegistrationApi.deleteFormField(field.id);
          message.success(t("EVENTS.FIELD_DELETE_SUCCESS"));
          loadFields();
        } catch (error) {
          // ошибка уже показана глобальным интерцептором
        }
      },
    });
  };

  // порядок полей: стрелками вверх/вниз; системные (ФИО/почта) всегда
  // первыми и не переставляются
  const onMove = async (field, delta) => {
    const customFields = fields.filter((item) => !item.is_system);
    const index = customFields.findIndex((item) => item.id === field.id);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= customFields.length) return;

    const ids = customFields.map((item) => item.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];

    try {
      await eventRegistrationApi.updateFieldsOrder(eventId, ids);
      loadFields();
    } catch (error) {
      // глобальный интерцептор уже показал сообщение
    }
  };

  const onFinish = async (values) => {
    setIsSaving(true);
    try {
      const body = {
        event_id: Number(eventId),
        label: values.label,
        hint: values.hint || "",
        field_type: values.field_type || "text",
        required: !!values.required,
        // список — свои варианты; «Да/Нет» — две подписи вариантов
        options:
          values.field_type === "select" || values.field_type === "checkbox"
            ? values.options || ""
            : "",
      };
      if (editingField) {
        await eventRegistrationApi.updateFormField(editingField.id, body);
        message.success(t("EVENTS.FIELD_UPDATE_SUCCESS"));
      } else {
        await eventRegistrationApi.createFormField(body);
        message.success(t("EVENTS.FIELD_CREATE_SUCCESS"));
      }
      setIsModalOpen(false);
      loadFields();
    } catch (error) {
      // ошибка уже показана глобальным интерцептором
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    {
      title: t("EVENTS.FIELD_LABEL"),
      dataIndex: "label",
      key: "label",
      render: (label, record) => (
        // без break-all: заголовок системного поля на телефоне
        // переносится по словам, а не побуквенно
        <Space
          direction="vertical"
          size={0}
          style={{ wordBreak: "normal", overflowWrap: "break-word" }}
        >
          <Space size={6}>
            {record.is_system && (
              <Tooltip title={t("EVENTS.SYSTEM_FIELD")}>
                <LockOutlined style={{ color: "#8c8c8c" }} />
              </Tooltip>
            )}
            <Typography.Text strong>{label}</Typography.Text>
            {record.is_system && (
              <Tag>{t("EVENTS.SYSTEM_FIELD")}</Tag>
            )}
          </Space>
          {record.hint ? (
            <Typography.Text type="secondary">{record.hint}</Typography.Text>
          ) : null}
        </Space>
      ),
    },
    {
      title: t("EVENTS.FIELD_TYPE"),
      dataIndex: "field_type",
      key: "field_type",
      width: 160,
      render: (type) => t(FIELD_TYPE_KEYS[type] || "EVENTS.FIELD_TYPE_TEXT"),
    },
    {
      title: t("EVENTS.FIELD_REQUIRED"),
      dataIndex: "required",
      key: "required",
      width: 130,
      render: (required) =>
        required ? t("COMMON.YES") : t("COMMON.NO"),
    },
    {
      title: t("COMMON.ACTIONS"),
      key: "actions",
      width: 190,
      render: (_, record) => {
        const customFields = fields.filter((item) => !item.is_system);
        const customIndex = record.is_system
          ? -1
          : customFields.findIndex((item) => item.id === record.id);

        return (
          <Space>
            {!record.is_system && (
              <>
                <Tooltip title={t("COMMON.MOVE_UP")}>
                  <Button
                    type="text"
                    icon={<ArrowUpOutlined />}
                    disabled={customIndex <= 0}
                    onClick={() => onMove(record, -1)}
                  />
                </Tooltip>
                <Tooltip title={t("COMMON.MOVE_DOWN")}>
                  <Button
                    type="text"
                    icon={<ArrowDownOutlined />}
                    disabled={customIndex >= customFields.length - 1}
                    onClick={() => onMove(record, 1)}
                  />
                </Tooltip>
              </>
            )}
            {/* системные поля (ФИО/почта) не редактируются вовсе */}
            {!record.is_system && (
              <Tooltip title={t("COMMON.EDIT")}>
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => openEdit(record)}
                />
              </Tooltip>
            )}
            {!record.is_system && (
              <Tooltip title={t("COMMON.DELETE")}>
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => onDelete(record)}
                />
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  const selectedType = Form.useWatch("field_type", form);

  // Modal монтирует форму заново при каждом открытии (destroyOnClose),
  // поэтому значения задаём через initialValues, а не setFieldsValue.
  const initialValues = editingField
    ? {
        label: editingField.label,
        hint: editingField.hint || "",
        field_type: editingField.field_type,
        required: editingField.required,
        options: editingField.options || "",
      }
    : { field_type: "text", required: false };

  return (
    <div>
      <Typography.Paragraph type="secondary">
        {t("EVENTS.FORM_FIELDS_HINT")}
      </Typography.Paragraph>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={openCreate}
        style={{ marginBottom: 16 }}
      >
        {t("EVENTS.ADD_FIELD")}
      </Button>
      <Table
        columns={columns}
        dataSource={fields}
        rowKey="id"
        loading={isLoading}
        locale={getTranslation(tableLocale, t)}
        pagination={false}
        scroll={{ x: 900 }}
      />
      <Modal
        open={isModalOpen}
        key={editingField ? `field-${editingField.id}` : "field-new"}
        forceRender
        title={
          editingField ? t("EVENTS.EDIT_FIELD") : t("EVENTS.ADD_FIELD")
        }
        okText={t("COMMON.SAVE")}
        cancelText={t("COMMON.CANCEL")}
        confirmLoading={isSaving}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark="optional"
          initialValues={initialValues}
          onFinish={onFinish}
        >
          <Form.Item
            name="label"
            label={t("EVENTS.FIELD_LABEL")}
            rules={[
              { required: true, message: t("RULES.PLEASE_ENTER_FIELD_LABEL") },
              { max: 255, message: t("RULES.MAX_255_SYMBOLS") },
            ]}
          >
            <Input
              disabled={editingField?.is_system}
              placeholder={t("EVENTS.FIELD_LABEL_PLACEHOLDER")}
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="hint"
            label={t("EVENTS.FIELD_HINT")}
            rules={[{ max: 255, message: t("RULES.MAX_255_SYMBOLS") }]}
          >
            <Input
              placeholder={t("EVENTS.FIELD_HINT_PLACEHOLDER")}
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="field_type"
            label={t("EVENTS.FIELD_TYPE")}
            rules={[{ required: true }]}
          >
            <Select
              disabled={editingField?.is_system}
              options={FIELD_TYPES.map((type) => ({
                value: type,
                label: t(FIELD_TYPE_KEYS[type]),
              }))}
            />
          </Form.Item>

          {selectedType === "select" && (
            <Form.Item
              name="options"
              label={t("EVENTS.FIELD_OPTIONS")}
              extra={t("EVENTS.FIELD_OPTIONS_HINT")}
              rules={[{ required: true, message: t("RULES.PLEASE_ENTER_OPTIONS") }]}
            >
              <Input.TextArea
                rows={4}
                placeholder={t("EVENTS.FIELD_OPTIONS_PLACEHOLDER")}
              />
            </Form.Item>
          )}

          {selectedType === "checkbox" && (
            <Form.Item
              name="options"
              label={t("EVENTS.FIELD_VARIANTS")}
              extra={t("EVENTS.FIELD_VARIANTS_HINT")}
              rules={[
                {
                  validator(_, value) {
                    const lines = String(value || "")
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean);
                    if (lines.length > 2) {
                      return Promise.reject(
                        new Error(t("EVENTS.FIELD_VARIANTS_TOO_MANY"))
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input.TextArea
                rows={2}
                placeholder={t("EVENTS.FIELD_VARIANTS_PLACEHOLDER")}
              />
            </Form.Item>
          )}

          <Form.Item
            name="required"
            label={t("EVENTS.FIELD_REQUIRED")}
            valuePropName="checked"
          >
            <Checkbox />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default EventFormFieldsEditor;
