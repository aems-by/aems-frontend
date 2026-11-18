import { useEffect, useState } from "react";
import { Button, Input, Typography, message } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import resursLogo from "@/assets/img/resursLogo.svg";
import { authApi } from "@/api";
import { ROUTES, PENDING_VERIFICATION_EMAIL_KEY } from "@/const";
import { getUserProfile } from "@/store/users";

import "./sass/code-verification.scss";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

// Страница ввода кода из письма — оформлена как страница
// восстановления пароля (Ant Design, синяя шапка с логотипом).
function CodeVerification() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState(
    localStorage.getItem(PENDING_VERIFICATION_EMAIL_KEY) || ""
  );
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setResendIn((seconds) => seconds - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  const goToSettings = () => {
    navigate(ROUTES.USER_SETTINGS.PATH);
  };

  const handleVerify = async () => {
    if (code.length !== CODE_LENGTH) {
      message.warning(t("VERIFICATION.ENTER_CODE_LENGTH"));
      return;
    }

    setIsVerifying(true);
    try {
      // бэкенд подтверждает почту и сразу выдаёт куку авторизации
      await authApi.verifyEmailCode({ email, code });
      localStorage.removeItem(PENDING_VERIFICATION_EMAIL_KEY);
      setIsSuccess(true);

      // автоматический вход: подтягиваем профиль и уходим в настройки
      await dispatch(getUserProfile());
      setTimeout(goToSettings, 2000);
    } catch {
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await authApi.resendVerificationCode({ email });
      message.success(t("VERIFICATION.CODE_SENT"));
      setResendIn(RESEND_COOLDOWN_SECONDS);
    } catch {
    } finally {
      setIsResending(false);
    }
  };

  if (!email) {
    return (
      <div className="code-verification__body">
        <div className="code-verification__window">
          <div className="code-verification__window__header">
            <img
              src={resursLogo}
              alt=""
              className="code-verification__window__header__logo"
            />
          </div>
          <Typography.Title level={3}>
            {t("VERIFICATION.NO_EMAIL")}
          </Typography.Title>
          <Typography.Paragraph type="secondary">
            {t("VERIFICATION.NO_EMAIL_TEXT")}
          </Typography.Paragraph>
          <Button
            type="primary"
            block
            className="code-verification__window__button"
            onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}
          >
            {t("VERIFICATION.GO_REGISTRATION")}
          </Button>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="code-verification__body">
        <div className="code-verification__window">
          <div className="code-verification__window__header">
            <img
              src={resursLogo}
              alt=""
              className="code-verification__window__header__logo"
            />
          </div>
          <div className="code-verification__success">
            <CheckCircleFilled className="code-verification__success__icon" />
            <Typography.Title level={3}>
              {t("VERIFICATION.SUCCESS")}
            </Typography.Title>
            <Typography.Paragraph type="secondary">
              {t("VERIFICATION.SUCCESS_TEXT")}
            </Typography.Paragraph>
            <Button
              type="primary"
              block
              className="code-verification__window__button"
              onClick={goToSettings}
            >
              {t("VERIFICATION.TO_SETTINGS")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="code-verification__body">
      <div className="code-verification__window">
        <div className="code-verification__window__header">
          <img
            src={resursLogo}
            alt=""
            className="code-verification__window__header__logo"
          />
        </div>
        <Typography.Title level={3}>{t("VERIFICATION.TITLE")}</Typography.Title>
        <Typography.Paragraph type="secondary">
          {t("VERIFICATION.DESCRIPTION")} <b>{email}</b>
        </Typography.Paragraph>

        <Input
          value={code}
          onChange={(event) =>
            setCode(
              event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH)
            )
          }
          maxLength={CODE_LENGTH}
          size="large"
          variant="filled"
          placeholder="000000"
          className="code-verification__code-input"
          onPressEnter={handleVerify}
        />

        <Button
          type="primary"
          block
          loading={isVerifying}
          disabled={code.length !== CODE_LENGTH}
          onClick={handleVerify}
          className="code-verification__window__button code-verification__confirm"
        >
          {t("VERIFICATION.CONFIRM")}
        </Button>
        <Button
          type="text"
          block
          loading={isResending}
          disabled={resendIn > 0}
          onClick={handleResend}
          className="code-verification__resend"
        >
          {resendIn > 0
            ? t("VERIFICATION.RESEND_IN", { seconds: resendIn })
            : t("VERIFICATION.RESEND")}
        </Button>
      </div>
    </div>
  );
}

export default CodeVerification;
