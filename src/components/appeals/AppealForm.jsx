import { useEffect, useState } from "react";
import {
  Button,
  Flex,
  Form,
  Input,
  Select,
  Typography,
  message,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  ROUTES,
  APPEAL_RECIPIENTS,
  APPEAL_TOPICS,
  APPEAL_TOPIC_OTHER,
} from "@/const";
import { appealApi } from "@/api";
import { getUserSelector } from "@/store/users";
import FeedbackEmailInput from "@/modules/feedback/FeedbackEmailInput";
import FeedbackDescription from "@/modules/feedback/FeedbackDescription";
import FeedbackCheckbox from "@/modules/feedback/FeedbackCheckbox";

import "../userSupport/sass/user-support.scss";

const PHONE_PATTERN = /^\+\d{3}\(\d{2}\)\d{3}-\d{2}-\d{2}$/;

// presetRecipient/presetEventId — предзаполнение (обращение организатору
// мероприятия со страницы события); embedded — компактный режим для модального окна.
function AppealForm({
  presetRecipient,
  presetEventId,
  embedded = false,
  onSuccess,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useSelector(getUserSelector);
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [isAgreeChecked, setIsAgreeChecked] = useState(false);
  const [events, setEvents] = useState([]);

  // в модальном окне со страницы мероприятия поле получателя не рендерится
  // (presetRecipient), и useWatch возвращает undefined — темы становились
  // пустыми и Select показывал «No data»
  const recipient =
    Form.useWatch("recipient", form) ??
    presetRecipient ??
    APPEAL_RECIPIENTS.ADMIN;
  const topic = Form.useWatch("topic", form);

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.AUTHORIZATION.PATH);
    }
  };

  useEffect(() => {
    appealApi
      .getEvents()
      .then((data) => setEvents(data))
      .catch(() => setEvents([]));
  }, []);

  // подставляем контакты авторизованного пользователя
  useEffect(() => {
    const data = user?.data;
    if (!data) return;
    const fullName = `${data.second_name || ""} ${data.first_name || ""} ${
      data.third_name || ""
    }`.trim();
    form.setFieldsValue({
      full_name: fullName || undefined,
      phone: data.phone || undefined,
      email: data.email || undefined,
    });
  }, [user?.data, form]);

  const onFinish = async (values) => {
    setIsLoading(true);
    try {
      const isOtherTopic = topic === APPEAL_TOPIC_OTHER;
      // в модальном окне поле получателя не рендерится — в values его нет
      const recipientValue =
        values.recipient ?? presetRecipient ?? APPEAL_RECIPIENTS.ADMIN;
      await appealApi.createAppeal({
        recipient: recipientValue,
        event_id:
          recipientValue === APPEAL_RECIPIENTS.EVENT
            ? presetEventId ?? values.event_id ?? null
            : null,
        topic: isOtherTopic ? values.custom_topic : t(topic),
        full_name: values.full_name,
        phone: values.phone || null,
        email: values.email,
        text: values.text,
      });
      message.success(t("APPEALS.SUCCESS_CREATED"));
      form.resetFields();
      setIsAgreeChecked(false);
      onSuccess?.();
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
    setIsLoading(false);
  };

  const onFinishFailed = () => {
    message.error(t("MESSAGES.CHECK_FIELDS"));
  };

  const topicOptions = (APPEAL_TOPICS[recipient] || []).map((key) => ({
    value: key,
    label: t(key),
  }));

  return (
    <div
      className={
        embedded ? "user-support user-support--embedded" : "user-support"
      }
    >
      {!embedded && (
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={goBack}
          className="user-support__back-btn"
        >
          {t("COMMON.RETURN")}
        </Button>
      )}
      {!embedded && (
        <Typography.Title level={2}>{t("APPEALS.TITLE")}</Typography.Title>
      )}
      {!embedded && (
        <Typography.Text className="user-support__feedback__text">
          {t("APPEALS.INTRO")}
        </Typography.Text>
      )}
      {!embedded && (
        <>
          <br />
          <br />
        </>
      )}
      <Form
        name="appeal"
        form={form}
        layout="vertical"
        requiredMark="optional"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        initialValues={{
          recipient: presetRecipient ?? APPEAL_RECIPIENTS.ADMIN,
          ...(presetEventId ? { event_id: presetEventId } : {}),
        }}
        style={{ maxWidth: 560 }}
      >
        {!embedded && (
          <Typography.Title level={3}>{t("APPEALS.TITLE")}</Typography.Title>
        )}

        {!presetRecipient && (
          <Form.Item
            name="recipient"
            label={t("APPEALS.RECIPIENT")}
            rules={[{ required: true, message: t("APPEALS.CHOOSE_RECIPIENT") }]}
          >
            <Select
              options={[
                {
                  value: APPEAL_RECIPIENTS.ADMIN,
                  label: t("APPEALS.RECIPIENT_ADMIN"),
                },
                {
                  value: APPEAL_RECIPIENTS.EVENT,
                  label: t("APPEALS.RECIPIENT_EVENT"),
                },
              ]}
              onChange={() =>
                form.resetFields(["topic", "custom_topic", "event_id"])
              }
            />
          </Form.Item>
        )}

        {!presetEventId && recipient === APPEAL_RECIPIENTS.EVENT && (
          <Form.Item
            name="event_id"
            label={t("APPEALS.EVENT")}
            rules={[{ required: true, message: t("APPEALS.CHOOSE_EVENT") }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder={t("APPEALS.CHOOSE_EVENT")}
              options={events.map((event) => ({
                value: event.id,
                label: event.name,
              }))}
            />
          </Form.Item>
        )}

        <Form.Item
          name="topic"
          label={t("APPEALS.TOPIC")}
          rules={[{ required: true, message: t("APPEALS.CHOOSE_TOPIC") }]}
        >
          <Select
            placeholder={t("APPEALS.CHOOSE_TOPIC")}
            options={topicOptions}
          />
        </Form.Item>

        {topic === APPEAL_TOPIC_OTHER && (
          <Form.Item
            name="custom_topic"
            label={t("APPEALS.TOPIC")}
            rules={[
              {
                required: true,
                whitespace: true,
                message: t("RULES.REQUIRED_FIELD"),
              },
              { max: 255, message: t("RULES.MAX_255_SYMBOLS") },
            ]}
          >
            <Input maxLength={255} placeholder={t("APPEALS.ENTER_TOPIC")} />
          </Form.Item>
        )}

        <Form.Item
          name="full_name"
          label={t("APPEALS.FULL_NAME")}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t("RULES.REQUIRED_FIELD"),
            },
            { min: 2, message: t("RULES.MIN_2_SYMBOLS") },
            { max: 255, message: t("RULES.MAX_255_SYMBOLS") },
          ]}
        >
          <Input maxLength={255} placeholder={t("APPEALS.ENTER_FULL_NAME")} />
        </Form.Item>

        <Form.Item
          name="phone"
          label={t("COMMON.PHONE")}
          rules={[
            {
              validator: (_, value) =>
                !value || PHONE_PATTERN.test(value)
                  ? Promise.resolve()
                  : Promise.reject(new Error(t("RULES.INVALID_PHONE"))),
            },
          ]}
        >
          <Input maxLength={18} placeholder={t("COMMON.PHONE_EXAMPLE")} />
        </Form.Item>

        <FeedbackEmailInput name="email" />
        <FeedbackDescription name="text" />
        <FeedbackCheckbox
          name="checkbox"
          onChange={() => setIsAgreeChecked(!isAgreeChecked)}
        />
        <Flex gap="middle">
          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            disabled={!isAgreeChecked}
          >
            {t("COMMON.SEND")}
          </Button>
          {!embedded && <Button onClick={goBack}>{t("COMMON.RETURN")}</Button>}
        </Flex>
      </Form>
      {!embedded && (
        <>
          <br />
          <Typography.Text type="secondary">
            * - {t("COMMON.REQUIRED_FIELD")}
          </Typography.Text>
        </>
      )}
    </div>
  );
}

export default AppealForm;
