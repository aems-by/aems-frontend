import { Alert, Button, Card, Flex, Popconfirm, Skeleton, Tag, Typography, message } from "antd";
import {
  CheckCircleFilled,
  ClockCircleFilled,
  CloseCircleFilled,
  QuestionCircleFilled,
  StopOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { eventRegistrationApi } from "@/api";
import Captcha from "@/components/auth/Captcha";
import { Locale } from "@/const";
import dayjs from "dayjs";

import s from "./sass/check-registration.module.scss";

const STATUS_VIEW = {
  new: {
    icon: <ClockCircleFilled />,
    iconClass: "statusIcon--new",
    tag: "processing",
    labelKey: "EVENTS.STATUS_NEW",
    hintKey: "CHECK_REGISTRATION.STATUS_NEW_HINT",
  },
  confirmed: {
    icon: <CheckCircleFilled />,
    iconClass: "statusIcon--confirmed",
    tag: "success",
    labelKey: "EVENTS.STATUS_CONFIRMED",
    hintKey: "CHECK_REGISTRATION.STATUS_CONFIRMED_HINT",
  },
  rejected: {
    icon: <CloseCircleFilled />,
    iconClass: "statusIcon--rejected",
    tag: "error",
    labelKey: "EVENTS.STATUS_REJECTED",
    hintKey: "CHECK_REGISTRATION.STATUS_REJECTED_HINT",
  },
  cancelled: {
    icon: <CloseCircleFilled />,
    iconClass: "statusIcon--rejected",
    tag: "warning",
    labelKey: "EVENTS.STATUS_CANCELLED",
    hintKey: "CHECK_REGISTRATION.STATUS_CANCELLED_HINT",
  },
};

// статусы, из которых участник может отозвать заявку сам
const CANCELLABLE_STATUSES = ["new", "confirmed"];

// Результат проверки: карточка со статусом заявки, появляется
// анимацией (fade + pop иконки, каскад полей).
function CheckRegistrationInfo({ query }) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  // капча на отмену: токен одноразовый, после каждой попытки виджет сбрасывается
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  useEffect(() => {
    if (!query) return;
    let isAlive = true;

    setIsLoading(true);
    setResult(null);
    setError(null);

    eventRegistrationApi
      .checkRegistrationStatus(query.eventID, query.email)
      .then((data) => {
        if (isAlive) setResult(data);
      })
      .catch((requestError) => {
        if (!isAlive) return;
        // 429/ошибки сети — показываем локальным блоком
        setError(
          requestError?.response?.status === 429
            ? "CHECK_REGISTRATION.RATE_LIMITED"
            : "CHECK_REGISTRATION.REQUEST_ERROR"
        );
      })
      .finally(() => {
        if (isAlive) setIsLoading(false);
      });

    return () => {
      isAlive = false;
    };
  }, [query]);

  if (!query) return null;

  if (isLoading)
    return (
      <Card bordered={false} className={`${s.searchCard} ${s.resultEnter}`}>
        <Skeleton active paragraph={{ rows: 3 }} avatar />
      </Card>
    );

  if (error)
    return (
      <Alert
        type="warning"
        showIcon
        className={`${s.searchCard} ${s.resultEnter}`}
        message={t(error)}
      />
    );

  if (!result) return null;

  // заявка не найдена — отдельный спокойный экран
  if (result.found === false)
    return (
      <Card bordered={false} className={`${s.searchCard} ${s.resultEnter}`}>
        <Flex gap="middle" align="center">
          <span className={`${s.statusIcon} ${s["statusIcon--pending"]}`}>
            <QuestionCircleFilled />
          </span>
          <div className={s.statusText}>
            <Typography.Title level={4} style={{ margin: 0 }}>
              {t("CHECK_REGISTRATION.NOT_FOUND")}
            </Typography.Title>
            <Typography.Text type="secondary">
              {t("CHECK_REGISTRATION.NOT_FOUND_HINT")}
            </Typography.Text>
          </div>
        </Flex>
      </Card>
    );

  const view = STATUS_VIEW[result.status] || {
    icon: <ClockCircleFilled />,
    iconClass: "statusIcon--new",
    tag: "default",
    labelKey: result.status,
    hintKey: "CHECK_REGISTRATION.STATUS_NEW_HINT",
  };

  const formatDate = (value) =>
    value ? dayjs(value).format(Locale.dateFormat) : null;

  const created = formatDate(result.created_at);
  const updated = formatDate(result.updated_at);

  const canCancel = CANCELLABLE_STATUSES.includes(result.status);

  // отмена заявки: подтверждаем, обновляем карточку результата на месте
  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      const updatedResult = await eventRegistrationApi.cancelRegistration(
        query.eventID,
        query.email,
        captchaToken
      );
      setResult({ ...result, ...updatedResult });
      message.success(t("CHECK_REGISTRATION.CANCEL_SUCCESS"));
    } catch (requestError) {
      // 409 — заявку уже нельзя отменить (статус успел измениться)
      message.error(
        t(
          requestError?.response?.status === 409
            ? "CHECK_REGISTRATION.CANCEL_NOT_ALLOWED"
            : "CHECK_REGISTRATION.CANCEL_ERROR"
        )
      );
      if (requestError?.response?.status === 409) {
        // перечитываем актуальный статус
        try {
          const fresh = await eventRegistrationApi.checkRegistrationStatus(
            query.eventID,
            query.email
          );
          setResult(fresh);
        } catch {
          /* глобальный тост уже показан интерсептором */
        }
      }
    } finally {
      setIsCancelling(false);
      // токен капчи израсходован — сбрасываем виджет для следующей попытки
      setCaptchaToken("");
      setCaptchaResetKey((key) => key + 1);
    }
  };

  return (
    <Card bordered={false} className={`${s.searchCard} ${s.resultEnter} ${s.resultContent}`}>
      <Flex gap="middle" align="center" className={s.header}>
        <span className={`${s.statusIcon} ${s[view.iconClass]}`}>
          {view.icon}
        </span>
        <div className={s.statusText}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            {result.event_name}
          </Typography.Title>
          <Tag color={view.tag} className={s.statusTag}>
            {t(view.labelKey)}
          </Tag>
        </div>
      </Flex>

      <Typography.Paragraph type="secondary" className={s.statusText}>
        {t(view.hintKey)}
      </Typography.Paragraph>

      <div className={s.details}>
        {result.full_name && (
          <div className={s.field}>
            <Typography.Text type="secondary" className={s.fieldLabel}>
              {t("APPEALS.FULL_NAME")}
            </Typography.Text>
            <Typography.Text strong>{result.full_name}</Typography.Text>
          </div>
        )}
        <div className={s.field}>
          <Typography.Text type="secondary" className={s.fieldLabel}>
            {t("COMMON.EMAIL")}
          </Typography.Text>
          <Typography.Text>{query.email}</Typography.Text>
        </div>
        {created && (
          <div className={s.field}>
            <Typography.Text type="secondary" className={s.fieldLabel}>
              {t("EVENTS.CREATED_AT")}
            </Typography.Text>
            <Typography.Text>{created}</Typography.Text>
          </div>
        )}
        {updated && updated !== created && (
          <div className={s.field}>
            <Typography.Text type="secondary" className={s.fieldLabel}>
              {t("CHECK_REGISTRATION.UPDATED_AT")}
            </Typography.Text>
            <Typography.Text>{updated}</Typography.Text>
          </div>
        )}
      </div>

      {canCancel && (
        <Flex justify="end" className={s.cancelRow}>
          <Popconfirm
            title={
              <div style={{ maxWidth: 340 }}>
                <div>{t("CHECK_REGISTRATION.CANCEL_CONFIRM")}</div>
                <div style={{ marginTop: 8 }}>
                  <Captcha
                    action="cancel_registration"
                    onSuccess={setCaptchaToken}
                    resetKey={captchaResetKey}
                  />
                </div>
              </div>
            }
            okText={t("COMMON.YES")}
            cancelText={t("COMMON.NO")}
            okButtonProps={{
              danger: true,
              loading: isCancelling,
              // без пройденной капчи отмена не отправляется
              disabled: !captchaToken,
            }}
            onConfirm={handleCancel}
            onOpenChange={(open) => {
              if (!open) {
                setCaptchaToken("");
                setCaptchaResetKey((key) => key + 1);
              }
            }}
          >
            <Button danger icon={<StopOutlined />} loading={isCancelling}>
              {t("CHECK_REGISTRATION.CANCEL_BUTTON")}
            </Button>
          </Popconfirm>
        </Flex>
      )}
    </Card>
  );
}

export default CheckRegistrationInfo;
