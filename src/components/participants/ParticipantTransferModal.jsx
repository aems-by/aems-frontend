import React, { useEffect, useState } from "react";
import { Button, Flex, Form, Input, Modal, message } from "antd";
import { useTranslation } from "react-i18next";
import { participantApi } from "@/api";

import "./sass/participants.scss";

/**
 * Передача участника другому пользователю (3 шага):
 *  1. почта получателя → бэк проверяет, есть ли такой пользователь,
 *     и отправляет одноразовый код на почту отправителя;
 *  2. ввод кода → бэк подтверждает код (одноразовый);
 *  3. вопрос «вы уверены?» → бэк выполняет передачу, получателю
 *     уходит письмо-уведомление.
 */
function ParticipantTransferModal({ isOpen, onCancel, participant, onTransferred }) {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [form] = Form.useForm();

  // при каждом открытии начинаем с шага 1
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setRecipientEmail("");
      setRecipientName("");
      form.resetFields();
    }
  }, [isOpen, form]);

  const participantName = participant
    ? `${participant.second_name} ${participant.first_name}`
    : "";

  // шаг 1 → 2: проверка получателя + отправка кода
  const onSendCode = async () => {
    setIsLoading(true);
    try {
      const values = await form.validateFields(["recipient_email"]);
      const response = await participantApi.transferCheck({
        participant_id: participant.id,
        recipient_email: values.recipient_email,
      });
      setRecipientEmail(values.recipient_email);
      setRecipientName(response?.recipient_name || "");
      setStep(2);
      message.success(t("PARTICIPANTS.TRANSFER_CODE_SENT"));
    } catch {
      /* невалидная форма или ошибка уже показана интерцептором */
    } finally {
      setIsLoading(false);
    }
  };

  // шаг 2 → 3: подтверждение кода
  const onVerifyCode = async () => {
    setIsLoading(true);
    try {
      const values = await form.validateFields(["code"]);
      await participantApi.transferVerify({
        participant_id: participant.id,
        code: values.code,
      });
      setStep(3);
    } catch {
      /* ошибка показана интерцептором */
    } finally {
      setIsLoading(false);
    }
  };

  // шаг 3: финальный вопрос и передача
  const onConfirm = () => {
    Modal.confirm({
      title: t("PARTICIPANTS.TRANSFER_CONFIRM_TITLE"),
      content: t("PARTICIPANTS.TRANSFER_CONFIRM_TEXT", {
        name: participantName,
        email: recipientEmail,
      }),
      okText: t("PARTICIPANTS.TRANSFER_CONFIRM_OK"),
      okButtonProps: { danger: true },
      cancelText: t("COMMON.CANCEL"),
      onOk: async () => {
        setIsLoading(true);
        try {
          await participantApi.transferConfirm({
            participant_id: participant.id,
          });
          message.success(t("PARTICIPANTS.TRANSFER_SUCCESS"));
          onTransferred?.();
        } catch {
          /* ошибка показана интерцептором */
          return Promise.reject();
        } finally {
          setIsLoading(false);
        }
      },
    });
  };

  const footer =
    step === 1 ? (
      <Flex gap="middle">
        <Button
          type="primary"
          loading={isLoading}
          onClick={onSendCode}
        >
          {t("PARTICIPANTS.TRANSFER_SEND_CODE")}
        </Button>
        <Button onClick={onCancel}>{t("COMMON.CANCEL")}</Button>
      </Flex>
    ) : step === 2 ? (
      <Flex gap="middle">
        <Button type="primary" loading={isLoading} onClick={onVerifyCode}>
          {t("PARTICIPANTS.TRANSFER_VERIFY_CODE")}
        </Button>
        <Button onClick={() => setStep(1)}>{t("COMMON.CANCEL")}</Button>
      </Flex>
    ) : (
      <Flex gap="middle">
        <Button
          type="primary"
          danger
          loading={isLoading}
          onClick={onConfirm}
        >
          {t("PARTICIPANTS.TRANSFER_CONFIRM_OK")}
        </Button>
        <Button onClick={onCancel}>{t("COMMON.CANCEL")}</Button>
      </Flex>
    );

  return (
    <Modal
      title={t("PARTICIPANTS.TRANSFER_TITLE")}
      open={isOpen}
      onCancel={onCancel}
      footer={footer}
      confirmLoading={isLoading}
      destroyOnClose
    >
      <p>
        {t("PARTICIPANTS.TRANSFER_TITLE")}: <b>{participantName}</b>
      </p>

      {step === 1 && (
        <Form form={form} layout="vertical" variant="filled">
          <Form.Item
            name="recipient_email"
            label={t("PARTICIPANTS.TRANSFER_RECIPIENT_LABEL")}
            rules={[
              { required: true, message: t("MESSAGES.CHECK_FIELDS") },
              { type: "email", message: t("MESSAGES.CHECK_FIELDS") },
            ]}
          >
            <Input placeholder="user@example.com" autoComplete="off" />
          </Form.Item>
          <div className="participants__transfer-hint">
            {t("PARTICIPANTS.TRANSFER_RECIPIENT_HINT")}
          </div>
        </Form>
      )}

      {step === 2 && (
        <Form form={form} layout="vertical" variant="filled">
          {recipientName && (
            <p>
              {t("PARTICIPANTS.TRANSFER_RECIPIENT_FOUND")}:{" "}
              <b>{recipientName}</b> ({recipientEmail})
            </p>
          )}
          <Form.Item
            name="code"
            label={t("PARTICIPANTS.TRANSFER_CODE_LABEL")}
            rules={[
              { required: true, message: t("MESSAGES.CHECK_FIELDS") },
              { len: 6, message: t("MESSAGES.CHECK_FIELDS") },
            ]}
          >
            <Input maxLength={6} placeholder="000000" autoComplete="off" />
          </Form.Item>
        </Form>
      )}

      {step === 3 && (
        <p>
          {t("PARTICIPANTS.TRANSFER_CONFIRM_TEXT", {
            name: participantName,
            email: recipientEmail,
          })}
        </p>
      )}
    </Modal>
  );
}

export default ParticipantTransferModal;
