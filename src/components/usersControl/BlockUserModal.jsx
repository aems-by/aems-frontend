import "./sass/block-user-modal.scss";

import { useEffect, useState } from "react";
import { Button, Input, Modal, Segmented, Select, Space, message } from "antd";
import FormItem from "antd/es/form/FormItem";
import { ScanOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import { userApi, webauthnApi } from "@/api";
import { ERRORS } from "@/errors";
import { PUBLIC_KEY } from "@/const";
import { getEncryptedPassword } from "@/utils";
import {
  decodeRequestOptions,
  encodeAssertionCredential,
  isWebauthnCancelError,
  isWebauthnSupported,
} from "@/utils/webauthn";

// основания блокировки — пункт 19.1 Правил использования портала
const VIOLATIONS = [
  "rules_violation",
  "security_threat",
  "false_data",
  "spam_ads",
  "repeat_violations",
];

/**
 * Модалка блокировки/разблокировки пользователя.
 *
 * Блокировка: причина (своя строка ИЛИ основание из правил) +
 * повторная аутентификация админа — пароль либо ключ устройства.
 * Разблокировка: только повторная аутентификация.
 */
function BlockUserModal({ isOpen, mode, user, adminEmail, onCancel, onSuccess }) {
  const { t } = useTranslation();
  const isBlock = mode === "block";

  const [reasonType, setReasonType] = useState("violation");
  const [violation, setViolation] = useState(VIOLATIONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [reauthType, setReauthType] = useState("password");
  const [password, setPassword] = useState("");
  const [isKeyLoading, setIsKeyLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keyConfirmed, setKeyConfirmed] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setReasonType("violation");
      setViolation(VIOLATIONS[0]);
      setCustomReason("");
      setReauthType("password");
      setPassword("");
      setKeyConfirmed(null);
      setIsKeyLoading(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const buildReason = () => {
    if (!isBlock) return "";
    if (reasonType === "custom") return customReason.trim();
    return t(`BLOCK.VIOLATION_${violation.toUpperCase()}`);
  };

  const verifyByKey = async () => {
    setIsKeyLoading(true);
    try {
      const { data } = await webauthnApi.loginOptions(adminEmail);
      const credential = await navigator.credentials.get({
        publicKey: decodeRequestOptions(data.publicKey),
      });
      const encoded = encodeAssertionCredential(credential);
      setKeyConfirmed(encoded);
      message.success(t("BLOCK.KEY_CONFIRMED"));
    } catch (error) {
      if (!isWebauthnCancelError(error)) {
        const errorKey = error?.response?.data?.detail?.error;
        message.error(
          errorKey ? ERRORS.getError(errorKey) : t("ERRORS.WEBAUTHN_VERIFICATION_FAILED")
        );
      }
    }
    setIsKeyLoading(false);
  };

  const handleSubmit = async () => {
    const reason = buildReason();
    if (isBlock && !reason) {
      message.error(t("ERRORS.BLOCK_REASON_REQUIRED"));
      return;
    }

    let reauth;
    if (reauthType === "password") {
      if (!password) {
        message.error(t("ERRORS.REAUTH_PASSWORD_REQUIRED"));
        return;
      }
      reauth = {
        type: "password",
        password: getEncryptedPassword(password, PUBLIC_KEY),
      };
    } else {
      if (!keyConfirmed) {
        message.error(t("ERRORS.REAUTH_CREDENTIAL_REQUIRED"));
        return;
      }
      reauth = { type: "webauthn", response: keyConfirmed };
    }

    setIsSubmitting(true);
    try {
      const body = { user_id: user.id, reauth };
      if (isBlock) body.reason = reason;

      if (isBlock) {
        await userApi.blockUser(body);
        message.success(t("BLOCK.SUCCESS_BLOCK"));
      } else {
        await userApi.unblockUser(body);
        message.success(t("BLOCK.SUCCESS_UNBLOCK"));
      }
      onSuccess();
    } catch {
      // ошибку уже показал глобальный interceptor (message.error)
    }
    setIsSubmitting(false);
  };

  const userName = user
    ? `${user.second_name} ${user.first_name} ${user.third_name}`
    : "";

  return (
    <Modal
      title={isBlock ? t("BLOCK.TITLE_BLOCK") : t("BLOCK.TITLE_UNBLOCK")}
      open={isOpen}
      onCancel={onCancel}
      width={520}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          {t("COMMON.CANCEL")}
        </Button>,
        <Button
          key="submit"
          type="primary"
          danger={isBlock}
          loading={isSubmitting}
          onClick={handleSubmit}
        >
          {isBlock ? t("BLOCK.CONFIRM") : t("BLOCK.CONFIRM_UNBLOCK")}
        </Button>,
      ]}
    >
      <p>
        {userName}
        {user?.email ? ` · ${user.email}` : ""}
      </p>

      {isBlock && (
        <>
          <FormItem label={t("BLOCK.VIOLATION_LABEL")} required>
            <Select
              value={violation}
              onChange={setViolation}
              disabled={reasonType === "custom"}
              options={VIOLATIONS.map((code) => ({
                value: code,
                label: t(`BLOCK.VIOLATION_${code.toUpperCase()}`),
              }))}
            />
          </FormItem>
          <FormItem label={t("BLOCK.REASON_LABEL")} required>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Segmented
                value={reasonType}
                onChange={setReasonType}
                options={[
                  { value: "violation", label: t("BLOCK.FROM_RULES") },
                  { value: "custom", label: t("BLOCK.CUSTOM") },
                ]}
              />
              {reasonType === "custom" ? (
                <Input.TextArea
                  rows={3}
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder={t("BLOCK.REASON_PLACEHOLDER")}
                  maxLength={500}
                  showCount
                />
              ) : null}
            </Space>
          </FormItem>
        </>
      )}

      <FormItem label={t("BLOCK.REAUTH_TITLE")} required>
        <Space direction="vertical" style={{ width: "100%" }}>
          <Segmented
            value={reauthType}
            onChange={(value) => {
              setReauthType(value);
              setKeyConfirmed(null);
            }}
            options={[
              { value: "password", label: t("BLOCK.REAUTH_PASSWORD") },
              ...(isWebauthnSupported()
                ? [{ value: "webauthn", label: t("BLOCK.REAUTH_KEY") }]
                : []),
            ]}
          />
          <span className="block-modal__hint">{t("BLOCK.REAUTH_TEXT")}</span>
          {reauthType === "password" ? (
            <Input.Password
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("BLOCK.REAUTH_PASSWORD")}
              autoComplete="current-password"
            />
          ) : (
            <Space>
              <Button
                icon={<ScanOutlined />}
                loading={isKeyLoading}
                onClick={verifyByKey}
              >
                {t("BLOCK.REAUTH_KEY")}
              </Button>
              {keyConfirmed ? (
                <span className="block-modal__confirmed">
                  ✓ {t("BLOCK.KEY_CONFIRMED")}
                </span>
              ) : null}
            </Space>
          )}
        </Space>
      </FormItem>
    </Modal>
  );
}

export default BlockUserModal;
