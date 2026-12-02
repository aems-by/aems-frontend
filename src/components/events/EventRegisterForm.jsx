import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Flex,
  Form,
  Input,
  message,
  Select,
  Typography,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { ArrowLeftOutlined } from "@ant-design/icons";

import Loader from "@/components/loader/Loader";
import Captcha from "@/components/auth/Captcha";
import LegalDocumentModal from "@/components/userSupport/LegalDocumentModal";
import { eventApi, eventRegistrationApi } from "@/api";
import { ROUTES } from "@/const";

import "./sass/event-register.scss";

// Публичная форма регистрации на мероприятии (событие без компетенций):
// гость без входа отправляет заявку, карточка Participant не создаётся.
function EventRegisterForm() {
  const { t } = useTranslation();
  const { eventID } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isAuto, setIsAuto] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  // текст правового документа в модалке (ссылки из согласий)
  const [legalDoc, setLegalDoc] = useState(null);
  const [form] = Form.useForm();

  // клик по ссылке согласия не должен переключать чекбокс
  const openDocument = (doc) => (event) => {
    event.stopPropagation();
    event.preventDefault();
    setLegalDoc(doc);
  };

  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        const eventData = await eventApi.getEvent(eventID);
        if (alive) setEvent(eventData.event);
      } catch (error) {
        if (alive) setEvent(null);
      }

      // манифест формы: ошибка не должна прятать само мероприятие
      try {
        const fieldsData = await eventRegistrationApi.getFormFields(eventID);
        if (alive) {
          setFields(
            [...fieldsData].sort((a, b) => a.sort_order - b.sort_order)
          );
        }
      } catch (error) {
        if (alive) setFields([]);
      }

      if (alive) setTimeout(() => setIsLoading(false), 300);
    };

    load();
    return () => {
      alive = false;
    };
  }, [eventID]);

  const now = new Date();
  const registrationStart = event?.registration_start_date
    ? new Date(event.registration_start_date)
    : null;
  const registrationFinish = event?.registration_finish_date
    ? new Date(event.registration_finish_date)
    : null;

  const onCaptchaChange = (token) => {
    // токен одноразовый: сбрасываем виджет только после неудачной попытки
    setCaptchaToken(token || "");
  };

  const resetCaptcha = () => {
    setCaptchaToken("");
    setCaptchaResetKey((key) => key + 1);
  };

  const renderField = (field) => {
    const key = field.key;
    const extra = field.hint
      ? { extra: <Typography.Text type="secondary">{field.hint}</Typography.Text> }
      : {};

    if (key === "email") {
      return (
        <Form.Item
          key={key}
          name={key}
          label={field.label}
          rules={[
            { required: true, message: t("RULES.REQUIRED_FIELD") },
            { type: "email", message: t("RULES.INVALID_EMAIL") },
          ]}
          {...extra}
        >
          <Input allowClear placeholder="example@example.com" />
        </Form.Item>
      );
    }

    switch (field.field_type) {
      case "textarea":
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Input.TextArea rows={3} allowClear />
          </Form.Item>
        );
      case "number":
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Input type="number" allowClear />
          </Form.Item>
        );
      case "date":
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Input type="date" allowClear />
          </Form.Item>
        );
      case "phone":
        // белорусский формат: 80123456789 / 375123456789,
        // можно писать с «+», пробелами и скобками
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={[
              ...(field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []),
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const digits = String(value).replace(/\D/g, "");
                  return /^(80|375)\d{9}$/.test(digits)
                    ? Promise.resolve()
                    : Promise.reject(new Error(t("RULES.INVALID_PHONE")));
                },
              },
            ]}
            {...extra}
          >
            <Input
              allowClear
              inputMode="tel"
              placeholder="+375 (29) 123-45-67"
            />
          </Form.Item>
        );
      case "select":
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Select
              allowClear
              options={(field.options || "")
                .split("\n")
                .map((option) => option.trim())
                .filter(Boolean)
                .map((option) => ({ value: option, label: option }))}
            />
          </Form.Item>
        );
      case "checkbox": {
        // подпись варианта из конструктора (первая строка options);
        // без неё — обычный чекбокс
        const checkboxLabel = String(field.options || "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)[0];
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            valuePropName="checked"
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Checkbox>{checkboxLabel}</Checkbox>
          </Form.Item>
        );
      }
      default:
        return (
          <Form.Item
            key={key}
            name={key}
            label={field.label}
            rules={
              field.required
                ? [{ required: true, message: t("RULES.REQUIRED_FIELD") }]
                : []
            }
            {...extra}
          >
            <Input allowClear />
          </Form.Item>
        );
    }
  };

  const onFinish = async (values) => {
    if (!captchaToken) {
      message.error(t("ERRORS.CAPTCHA_REQUIRED"));
      resetCaptcha();
      return;
    }
    setIsSubmitting(true);
    try {
      const answers = {};
      fields.forEach((field) => {
        if (field.key === "email") return;
        const value = values[field.key];
        if (value === undefined || value === null) return;
        answers[field.key] = value;
      });

      await eventRegistrationApi.createRegistration(eventID, {
        email: values.email,
        answers,
        captcha_token: captchaToken,
        // обязательные согласия (проверяются и на сервере)
        personal_data_consent: values.personal_data_consent === true,
        portal_rules_consent: values.portal_rules_consent === true,
      });
      setIsAuto(event?.registration_mode === "auto");
      setIsDone(true);
    } catch (error) {
      resetCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="events__event-register__container">
        <Loader show />
      </div>
    );
  }

  if (!event || event.event_type !== "registration") {
    return (
      <div className="events__event-register__container">
        <Alert
          type="error"
          showIcon
          message={t("ERRORS.EVENT_NO_REGISTRATION")}
          action={
            <Button size="small" onClick={() => navigate(ROUTES.EVENTS.PATH)}>
              {t("EVENTS.EVENTS")}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="events__event-register__container">
      <Flex
        justify="space-between"
        align="center"
        gap={12}
        className="events__event-register__header"
      >
        <Typography.Title level={2} style={{ margin: 0 }}>
          {t("EVENTS.REGISTER_TO_EVENT_TITLE")}
        </Typography.Title>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(ROUTES.EVENTS_DESCRIPTION.PATH(eventID))}
        >
          {t("EVENTS.BACK_TO_EVENT")}
        </Button>
      </Flex>

      <Card className="events__event-register__card">
        <Typography.Title level={4}>{event.name}</Typography.Title>
        <Typography.Paragraph type="secondary">
          {t("EVENTS.REGISTER_TO_EVENT_HINT")}
        </Typography.Paragraph>

        {isDone ? (
          <Alert
            type="success"
            showIcon
            message={
              isAuto
                ? t("EVENTS.REGISTER_SUCCESS_AUTO")
                : t("EVENTS.REGISTER_SUCCESS")
            }
            action={
              <Button
                size="small"
                type="primary"
                onClick={() =>
                  navigate(ROUTES.EVENTS_DESCRIPTION.PATH(eventID))
                }
              >
                {t("EVENTS.BACK_TO_EVENT")}
              </Button>
            }
          />
        ) : !event.published ? (
          <Alert type="info" showIcon message={t("ERRORS.EVENT_NOT_PUBLISHED")} />
        ) : registrationStart && registrationStart > now ? (
          <Alert
            type="info"
            showIcon
            message={t("EVENTS.REGISTRATION_NOT_STARTED")}
          />
        ) : registrationFinish && registrationFinish < now ? (
          <Alert
            type="info"
            showIcon
            message={t("EVENTS.REGISTRATION_CLOSED")}
          />
        ) : (
          <Form
            form={form}
            layout="vertical"
            requiredMark="optional"
            onFinish={onFinish}
            disabled={isSubmitting}
          >
            {fields.map(renderField)}

            {/* обязательные согласия — системные пункты формы, а не поля
                мероприятия: в состав полей не входят, поэтому не
                экспортируются как поля и не показываются в их редакторе */}
            <Form.Item
              name="personal_data_consent"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(t("EVENTS.CONSENT_PD_REQUIRED"))
                        ),
                },
              ]}
            >
              <Checkbox>
                <Typography.Text type="secondary">
                  <Trans
                    i18nKey="COMMON.CONSENT_PD_LABEL"
                    components={{
                      link: (
                        <Typography.Link
                          onClick={openDocument("personal-data")}
                        />
                      ),
                    }}
                  />
                </Typography.Text>
              </Checkbox>
            </Form.Item>
            <Form.Item
              name="portal_rules_consent"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(t("EVENTS.CONSENT_RULES_REQUIRED"))
                        ),
                },
              ]}
            >
              <Checkbox>
                <Typography.Text type="secondary">
                  <Trans
                    i18nKey="EVENTS.CONSENT_RULES_LABEL"
                    components={{
                      link: (
                        <Typography.Link
                          onClick={openDocument("portal-rules")}
                        />
                      ),
                    }}
                  />
                </Typography.Text>
              </Checkbox>
            </Form.Item>

            {/* капча обязательна: required убирает пометку «(необязательно)»,
                кнопка заблокирована до получения токена Turnstile */}
            <Form.Item label={t("ERRORS.CAPTCHA_REQUIRED")} required>
              <Captcha
                action="event_register"
                onSuccess={onCaptchaChange}
                resetKey={captchaResetKey}
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              disabled={!captchaToken}
              block
            >
              {t("EVENTS.REGISTER_SUBMIT")}
            </Button>
          </Form>
        )}
      </Card>

      <LegalDocumentModal
        open={!!legalDoc}
        doc={legalDoc}
        onClose={() => setLegalDoc(null)}
      />
    </div>
  );
}

export default EventRegisterForm;
