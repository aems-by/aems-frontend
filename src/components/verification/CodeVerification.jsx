import { useEffect, useState } from "react";
import { Button, Card, Input, Typography, message } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authApi } from "@/api";
import { ROUTES, PENDING_VERIFICATION_EMAIL_KEY } from "@/const";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

function CodeVerification() {
  const { t } = useTranslation();
  const navigate = useNavigate();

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

  const handleVerify = async () => {
    if (code.length !== CODE_LENGTH) {
      message.warning(t("VERIFICATION.ENTER_CODE_LENGTH"));
      return;
    }

    setIsVerifying(true);
    try {
      await authApi.verifyEmailCode({ email, code });
      localStorage.removeItem(PENDING_VERIFICATION_EMAIL_KEY);
      setIsSuccess(true);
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
      <div className="container" style={{ padding: "40px 16px" }}>
        <Card style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
          <Typography.Title level={4}>{t("VERIFICATION.NO_EMAIL")}</Typography.Title>
          <Typography.Paragraph type="secondary">
            {t("VERIFICATION.NO_EMAIL_TEXT")}
          </Typography.Paragraph>
          <Button type="primary" onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}>
            {t("VERIFICATION.GO_REGISTRATION")}
          </Button>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="container" style={{ padding: "40px 16px" }}>
        <Card style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
          <Typography.Title level={4} style={{ color: "#52c41a" }}>
            {t("VERIFICATION.SUCCESS")}
          </Typography.Title>
          <Typography.Paragraph type="secondary">
            {t("VERIFICATION.SUCCESS_TEXT")}
          </Typography.Paragraph>
          <Button type="primary" onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}>
            {t("VERIFICATION.LOGIN")}
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 16px" }}>
      <Card style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
        <Typography.Title level={4}>{t("VERIFICATION.TITLE")}</Typography.Title>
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
          placeholder="000000"
          style={{
            maxWidth: 220,
            margin: "0 auto",
            textAlign: "center",
            fontSize: 24,
            letterSpacing: 8,
          }}
        />

        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <Button
            type="primary"
            loading={isVerifying}
            onClick={handleVerify}
            disabled={code.length !== CODE_LENGTH}
          >
            {t("VERIFICATION.CONFIRM")}
          </Button>
          <Button
            type="text"
            loading={isResending}
            disabled={resendIn > 0}
            onClick={handleResend}
          >
            {resendIn > 0
              ? t("VERIFICATION.RESEND_IN", { seconds: resendIn })
              : t("VERIFICATION.RESEND")}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default CodeVerification;
