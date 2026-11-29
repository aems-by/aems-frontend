import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Button,
  Checkbox,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DeleteOutlined,
  LinkOutlined,
  PlusOutlined,
  RedoOutlined,
} from "@ant-design/icons";
import { WEBHOOK_EVENTS, webhookApi } from "@/api";

import "./sass/user-settings.scss";

// Подписки пользователя на события портала: портал отправляет POST
// на указанный адрес с подписью HMAC-SHA256 в заголовке X-AEMS-Signature.
function WebhooksBlock() {
  const { t } = useTranslation();
  const [hooks, setHooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [form] = Form.useForm();

  const loadHooks = useCallback(async () => {
    try {
      const { data } = await webhookApi.list();
      setHooks(data);
    } catch {
      // глобальный тост уже показан интерсептором
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHooks();
  }, [loadHooks]);

  const handleCreate = async () => {
    setError("");
    setIsSaving(true);
    try {
      const values = await form.validateFields();
      await webhookApi.create({
        url: values.url,
        events: values.events,
      });
      message.success(t("USER_SETTINGS.WEBHOOK_CREATED"));
      setIsModalOpen(false);
      form.resetFields();
      await loadHooks();
    } catch (err) {
      if (err?.errorFields) {
        return; // ошибки формы рисует сама antd
      }
      const errorKey = err?.response?.data?.detail?.error;
      const detail = err?.response?.data?.detail;
      if (typeof detail === "string") {
        setError(detail);
      } else if (errorKey) {
        setError(errorKey);
      } else {
        setError(t("USER_SETTINGS.WEBHOOK_SAVE_ERROR"));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (hook, checked) => {
    try {
      await webhookApi.update(hook.id, { is_active: checked });
      await loadHooks();
    } catch {
      // глобальный тост уже показан интерсептором
    }
  };

  const handleRotate = async (hook) => {
    try {
      await webhookApi.rotateSecret(hook.id);
      message.success(t("USER_SETTINGS.WEBHOOK_SECRET_ROTATED"));
      await loadHooks();
    } catch {
      // глобальный тост уже показан интерсептором
    }
  };

  const handleDelete = async (hook) => {
    try {
      await webhookApi.remove(hook.id);
      message.success(t("USER_SETTINGS.WEBHOOK_DELETED"));
      await loadHooks();
    } catch {
      // глобальный тост уже показан интерсептором
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success(t("USER_SETTINGS.COPIED"));
    } catch {
      message.error(t("USER_SETTINGS.COPY_FAILED"));
    }
  };

  return (
    <div className="webhooks">
      <Typography.Title level={4} className="webhooks__title">
        <LinkOutlined className="webhooks__title-icon" />
        {t("USER_SETTINGS.WEBHOOKS_TITLE")}
      </Typography.Title>
      <Typography.Paragraph className="webhooks__description">
        {t("USER_SETTINGS.WEBHOOKS_DESCRIPTION")}{" "}
        <a href="/api-docs" target="_blank" rel="noreferrer">
          {t("USER_SETTINGS.API_KEY_DOCS_LINK")}
        </a>
      </Typography.Paragraph>

      <Button
        type="primary"
        icon={<PlusOutlined />}
        className="webhooks__add-button"
        onClick={() => setIsModalOpen(true)}
      >
        {t("USER_SETTINGS.WEBHOOK_ADD")}
      </Button>

      {isLoading ? null : hooks.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={t("USER_SETTINGS.WEBHOOKS_EMPTY")}
          className="webhooks__empty"
        />
      ) : (
        <div className="webhooks__list">
          {hooks.map((hook) => (
            <div key={hook.id} className="webhooks__item">
              <div className="webhooks__item-main">
                <div className="webhooks__item-head">
                  <Typography.Text
                    className="webhooks__item-url"
                    copyable={{ text: hook.url }}
                  >
                    {hook.url}
                  </Typography.Text>
                  <Space size={8} wrap>
                    {hook.is_active ? (
                      <Tag color="green">
                        {t("USER_SETTINGS.WEBHOOK_ACTIVE")}
                      </Tag>
                    ) : (
                      <Tag>{t("USER_SETTINGS.WEBHOOK_DISABLED")}</Tag>
                    )}
                    {hook.last_status != null ? (
                      hook.last_status >= 200 && hook.last_status < 300 ? (
                        <Tag color="blue">
                          {t("USER_SETTINGS.WEBHOOK_LAST_STATUS")}:{" "}
                          {hook.last_status}
                        </Tag>
                      ) : (
                        <Tag color="red">
                          {t("USER_SETTINGS.WEBHOOK_LAST_STATUS")}:{" "}
                          {hook.last_status}
                        </Tag>
                      )
                    ) : hook.last_error ? (
                      <Tag color="red">{t("USER_SETTINGS.WEBHOOK_DELIVERY_ERROR")}</Tag>
                    ) : null}
                  </Space>
                </div>

                <Space size={4} wrap className="webhooks__item-events">
                  {hook.events.map((event) => (
                    <Tag key={event}>{event}</Tag>
                  ))}
                </Space>

                <Typography.Text className="webhooks__item-secret">
                  {t("USER_SETTINGS.WEBHOOK_SECRET")}:{" "}
                  <code>{hook.secret}</code>
                </Typography.Text>

                {hook.last_error && (
                  <Alert
                    type="error"
                    showIcon
                    className="webhooks__item-error"
                    message={hook.last_error}
                  />
                )}
              </div>

              <div className="webhooks__item-actions">
                <Switch
                  size="small"
                  checked={hook.is_active}
                  onChange={(checked) => handleToggle(hook, checked)}
                />
                <Button
                  size="small"
                  icon={<RedoOutlined />}
                  onClick={() => handleRotate(hook)}
                >
                  {t("USER_SETTINGS.WEBHOOK_ROTATE_SECRET")}
                </Button>
                <Popconfirm
                  title={t("USER_SETTINGS.WEBHOOK_DELETE_CONFIRM")}
                  okText={t("USER_SETTINGS.CONFIRM")}
                  cancelText={t("USER_SETTINGS.CANCEL")}
                  onConfirm={() => handleDelete(hook)}
                >
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                  >
                    {t("USER_SETTINGS.DELETE")}
                  </Button>
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={t("USER_SETTINGS.WEBHOOK_ADD")}
        open={isModalOpen}
        okText={t("USER_SETTINGS.CREATE")}
        cancelText={t("USER_SETTINGS.CANCEL")}
        confirmLoading={isSaving}
        onOk={handleCreate}
        onCancel={() => {
          setIsModalOpen(false);
          setError("");
          form.resetFields();
        }}
      >
        {error && (
          <Alert
            type="error"
            showIcon
            className="webhooks__modal-error"
            message={error}
          />
        )}
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            events: ["registration.created"],
          }}
        >
          <Form.Item
            name="url"
            label={t("USER_SETTINGS.WEBHOOK_URL")}
            rules={[
              { required: true, message: t("USER_SETTINGS.WEBHOOK_URL_REQUIRED") },
              {
                pattern: /^https?:\/\/\S+$/,
                message: t("USER_SETTINGS.WEBHOOK_URL_INVALID"),
              },
            ]}
          >
            <Input placeholder="https://example.com/hooks/aems" />
          </Form.Item>
          <Form.Item
            name="events"
            label={t("USER_SETTINGS.WEBHOOK_EVENTS")}
            rules={[
              {
                validator: (_, value) =>
                  value && value.length
                    ? Promise.resolve()
                    : Promise.reject(
                        new Error(t("USER_SETTINGS.WEBHOOK_EVENTS_REQUIRED"))
                      ),
              },
            ]}
          >
            <Checkbox.Group>
              <Space direction="vertical">
                {WEBHOOK_EVENTS.map((event) => (
                  <Checkbox key={event} value={event}>
                    {event}
                  </Checkbox>
                ))}
              </Space>
            </Checkbox.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default WebhooksBlock;
