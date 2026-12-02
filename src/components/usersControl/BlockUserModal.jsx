import "./sass/block-user-modal.scss";

import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Flex,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CheckCircleFilled,
  FileExclamationOutlined,
  NotificationOutlined,
  RedoOutlined,
  SafetyCertificateOutlined,
  ScanOutlined,
  StopOutlined,
  UnlockOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import { userApi, webauthnApi } from "@/api";
import { ERRORS } from "@/errors";
import { PUBLIC_KEY, Roles } from "@/const";
import { getEncryptedPassword } from "@/utils";
import {
  decodeRequestOptions,
  encodeAssertionCredential,
  isWebauthnCancelError,
  isWebauthnSupported,
} from "@/utils/webauthn";

// основания блокировки — пункт 19.1 Правил использования портала;
// иконка сопровождает пункт в выпадающем списке
const VIOLATIONS = [
  { code: "rules_violation", icon: <WarningOutlined /> },
  { code: "security_threat", icon: <SafetyCertificateOutlined /> },
  { code: "false_data", icon: <FileExclamationOutlined /> },
  { code: "spam_ads", icon: <NotificationOutlined /> },
  { code: "repeat_violations", icon: <RedoOutlined /> },
];

// роль в карточке целевого пользователя (цвет — из палитры antd Tag)
const ROLE_TAGS = {
  [Roles.ADMIN]: { labelKey: "COMMON.ADMIN", color: "warning" },
  [Roles.JUDGE]: { labelKey: "COMMON.JUDGE", color: "blue" },
  [Roles.SPECIALIST]: { labelKey: "COMMON.MANAGER", color: "success" },
};

/**
 * Модалка блокировки/разблокировки пользователя.
 *
 * Блокировка: карточка целевого пользователя → предупреждение о последствиях →
 * шаг 1 «Причина» (основание из правил ИЛИ своя строка) →
 * шаг 2 «Подтверждение» — повторная аутентификация админа (пароль либо ключ).
 * Разблокировка: карточка → спокойное предупреждение → только шаг подтверждения.
 */
function BlockUserModal({ isOpen, mode, user, adminEmail, onCancel, onSuccess }) {
  const { t } = useTranslation();
  const isBlock = mode === "block";

  const [reasonType, setReasonType] = useState("violation");
  const [violation, setViolation] = useState(VIOLATIONS[0].code);
  const [customReason, setCustomReason] = useState("");
  const [reauthType, setReauthType] = useState("password");
  const [password, setPassword] = useState("");
  const [isKeyLoading, setIsKeyLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keyConfirmed, setKeyConfirmed] = useState(null);
  // ошибки валидации до отправки (показываются под полями)
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setReasonType("violation");
      setViolation(VIOLATIONS[0].code);
      setCustomReason("");
      setReauthType("password");
      setPassword("");
      setKeyConfirmed(null);
      setIsKeyLoading(false);
      setIsSubmitting(false);
      setErrors({});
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
      setErrors((prev) => ({ ...prev, reauth: undefined }));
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
    // валидация до отправки: показываем ошибки под полями и тостом
    const nextErrors = {};
    const reason = buildReason();
    if (isBlock && !reason) {
      nextErrors.reason = t("ERRORS.BLOCK_REASON_REQUIRED");
    }
    if (reauthType === "password" && !password) {
      nextErrors.reauth = t("ERRORS.REAUTH_PASSWORD_REQUIRED");
    }
    if (reauthType === "webauthn" && !keyConfirmed) {
      nextErrors.reauth = t("ERRORS.REAUTH_CREDENTIAL_REQUIRED");
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      message.error(Object.values(nextErrors)[0]);
      return;
    }
    setErrors({});

    let reauth;
    if (reauthType === "password") {
      reauth = {
        type: "password",
        password: getEncryptedPassword(password, PUBLIC_KEY),
      };
    } else {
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
  const initials = [user?.second_name, user?.first_name]
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const roleTag = user?.role ? ROLE_TAGS[user.role] : null;

  // шаги: у блокировки их два (причина → подтверждение),
  // у разблокировки — только подтверждение
  const reauthStepNum = isBlock ? 2 : 1;

  return (
    <Modal
      open={isOpen}
      onCancel={onCancel}
      width={560}
      className={`block-modal ${isBlock ? "block-modal--block" : "block-modal--unblock"}`}
      title={
        <Space
          size={10}
          className={`block-modal__title ${isBlock ? "block-modal__title--danger" : "block-modal__title--success"}`}
        >
          <span
            className={`block-modal__title-icon ${isBlock ? "block-modal__title-icon--danger" : "block-modal__title-icon--success"}`}
          >
            {isBlock ? <StopOutlined /> : <UnlockOutlined />}
          </span>
          {isBlock ? t("BLOCK.TITLE_BLOCK") : t("BLOCK.TITLE_UNBLOCK")}
        </Space>
      }
      footer={[
        <Button key="cancel" onClick={onCancel}>
          {t("COMMON.CANCEL")}
        </Button>,
        <Button
          key="submit"
          type="primary"
          danger={isBlock}
          className={isBlock ? undefined : "block-modal__submit--success"}
          loading={isSubmitting}
          onClick={handleSubmit}
        >
          {isBlock ? t("BLOCK.CONFIRM") : t("BLOCK.CONFIRM_UNBLOCK")}
        </Button>,
      ]}
    >
      {/* карточка целевого пользователя */}
      <div className="block-modal__user">
        <Avatar size={48} className="block-modal__avatar">
          {initials}
        </Avatar>
        <div className="block-modal__user-info">
          <Typography.Text strong>{userName}</Typography.Text>
          <Flex gap={8} align="center" wrap>
            {user?.email && (
              <Typography.Text type="secondary">{user.email}</Typography.Text>
            )}
            {roleTag && (
              <Tag color={roleTag.color}>{t(roleTag.labelKey)}</Tag>
            )}
          </Flex>
        </div>
      </div>

      {/* последствия действия */}
      <Alert
        type={isBlock ? "warning" : "success"}
        showIcon
        className="block-modal__alert"
        message={isBlock ? t("BLOCK.WARN_BLOCK") : t("BLOCK.WARN_UNBLOCK")}
      />

      {isBlock && (
        <div className="block-modal__step">
          <div className="block-modal__step-head">
            <span className="block-modal__step-num">1</span>
            <Typography.Text strong>{t("BLOCK.REASON_LABEL")}</Typography.Text>
          </div>
          <Segmented
            value={reasonType}
            onChange={setReasonType}
            options={[
              { value: "violation", label: t("BLOCK.FROM_RULES") },
              { value: "custom", label: t("BLOCK.CUSTOM") },
            ]}
          />
          {reasonType === "violation" ? (
            <>
              <Select
                value={violation}
                onChange={(value) => {
                  setViolation(value);
                  setErrors((prev) => ({ ...prev, reason: undefined }));
                }}
                options={VIOLATIONS.map(({ code, icon }) => ({
                  value: code,
                  label: (
                    <Space size={8} align="center">
                      <span className="block-modal__violation-icon">{icon}</span>
                      {t(`BLOCK.VIOLATION_${code.toUpperCase()}`)}
                    </Space>
                  ),
                }))}
              />
              <span className="block-modal__hint">
                {t(`BLOCK.VIOLATION_${violation.toUpperCase()}`)}
              </span>
            </>
          ) : (
            <Input.TextArea
              rows={3}
              value={customReason}
              onChange={(e) => {
                setCustomReason(e.target.value);
                setErrors((prev) => ({ ...prev, reason: undefined }));
              }}
              placeholder={t("BLOCK.REASON_PLACEHOLDER")}
              maxLength={500}
              showCount
              status={errors.reason ? "error" : undefined}
            />
          )}
          {errors.reason && (
            <span className="block-modal__error">{errors.reason}</span>
          )}
        </div>
      )}

      <div className="block-modal__step">
        <div className="block-modal__step-head">
          <span className="block-modal__step-num">{reauthStepNum}</span>
          <Typography.Text strong>{t("BLOCK.REAUTH_TITLE")}</Typography.Text>
        </div>
        <Segmented
          value={reauthType}
          onChange={(value) => {
            setReauthType(value);
            setKeyConfirmed(null);
            setErrors((prev) => ({ ...prev, reauth: undefined }));
          }}
          options={[
            { value: "password", label: t("BLOCK.REAUTH_PASSWORD") },
            ...(isWebauthnSupported()
              ? [{ value: "webauthn", label: t("BLOCK.REAUTH_KEY") }]
              : []),
          ]}
        />
        <span className="block-modal__hint">
          {isBlock ? t("BLOCK.REAUTH_TEXT") : t("BLOCK.REAUTH_TEXT_UNBLOCK")}
        </span>
        {reauthType === "password" ? (
          <Input.Password
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, reauth: undefined }));
            }}
            placeholder={t("BLOCK.REAUTH_PASSWORD")}
            autoComplete="current-password"
            status={errors.reauth ? "error" : undefined}
          />
        ) : (
          <Flex align="center" gap={12} wrap>
            <Button
              icon={<ScanOutlined />}
              loading={isKeyLoading}
              onClick={verifyByKey}
            >
              {t("BLOCK.REAUTH_KEY")}
            </Button>
            {keyConfirmed ? (
              <span className="block-modal__confirmed">
                <CheckCircleFilled /> {t("BLOCK.KEY_CONFIRMED")}
              </span>
            ) : null}
          </Flex>
        )}
        {errors.reauth && (
          <span className="block-modal__error">{errors.reauth}</span>
        )}
      </div>
    </Modal>
  );
}

export default BlockUserModal;
