import "./sass/auth.scss";
import { Form, message, Button, Typography, Flex, Alert } from "antd";
import { GlobalOutlined, ScanOutlined } from "@ant-design/icons";
import FormItem from "antd/es/form/FormItem";
import { useEffect, useState } from "react";
import logo from "@/assets/img/logo-white.png";
import AuthEmailInput from "@/modules/auth/AuthEmailInput";
import AuthPasswordInput from "@/modules/auth/AuthPasswordInput";
import { useNavigate } from "react-router-dom";
import Loader from "@/components/loader/Loader";
import {
  ROUTES,
  PUBLIC_KEY,
  SITE_URL,
  PENDING_VERIFICATION_EMAIL_KEY,
} from "@/const";
import { userApi, authApi, webauthnApi } from "@/api";
import { ERRORS } from "@/errors";
import { getEncryptedPassword } from "@/utils";
import {
  isWebauthnSupported,
  decodeRequestOptions,
  encodeAssertionCredential,
  isWebauthnCancelError,
} from "@/utils/webauthn";
import { useTranslation } from "react-i18next";
import ForgotPasswordModal from "@/components/auth/ForgotPasswordModal";
import RegistrationModal from "@/components/auth/RegistrationModal";
import Captcha from "@/components/auth/Captcha";

function Auth() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotPasswordModalOpen, setIsForgotPasswordModalOpen] =
    useState(false);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  // вход запрещён с не-белорусского IP
  const [isIpBlocked, setIsIpBlocked] = useState(false);
  // токен Cloudflare Turnstile (проверяется на сервере)
  const [captchaToken, setCaptchaToken] = useState("");
  // одноразовый токен: после каждой попытки входа сбрасываем виджет
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  // вход по ключу (Face ID / passkey)
  const [isKeyLoading, setIsKeyLoading] = useState(false);
  const [keyError, setKeyError] = useState("");
  const [isKeySupported] = useState(() => isWebauthnSupported());

  const navigate = useNavigate();

  // при ошибке входа по ключу прокручиваем страницу к сообщению,
  // чтобы его было сразу видно (карточка выше вьюпорта)
  useEffect(() => {
    if (keyError) {
      document
        .querySelector(".auth__key-alert")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [keyError]);

  useEffect(() => {
    getUserProfile();
  }, [isLoading, navigate]);

  const getUserProfile = async () => {
    if (isLoading) {
      try {
        const profile = await userApi.getProfile();
        if (profile) {
          navigate(ROUTES.EVENTS.PATH);
        }
      } catch {
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsFormLoading(true);

    const encrypedPassword = getEncryptedPassword(
      password,
      PUBLIC_KEY
    );

    try {
      await authApi.setLogin({
        email,
        password: encrypedPassword,
        captcha_token: captchaToken || null,
      });

      navigate(ROUTES.EVENTS.PATH);
    } catch (error) {
      // почта ещё не подтверждена одноразовым кодом —
      // отправляем на страницу ввода кода
      const errorKey = error?.response?.data?.detail?.error;
      if (errorKey === "email not verified") {
        localStorage.setItem(PENDING_VERIFICATION_EMAIL_KEY, email);
        navigate(ROUTES.VERIFY_EMAIL.PATH);
      }

      // вход с недопустимого (не белорусского) IP
      if (errorKey === "ip_not_allowed") {
        setIsIpBlocked(true);
      } else {
        setIsIpBlocked(false);
      }
    }

    // токен капчи одноразовый — готовим виджет к повторной попытке
    setCaptchaToken("");
    setCaptchaResetKey((key) => key + 1);
    setIsFormLoading(false);
  };

  const onFinish = () => {
    setIsFormLoading(false);
  };

  // Вход по ключу устройства (Face ID / Touch ID / passkey) — почта не
  // нужна: с пустой почтой уходит usernameless-запрос, браузер сам
  // покажет все ключи домена, сервер найдёт аккаунт по ключу.
  const handleKeyLogin = async () => {
    setKeyError("");
    // если почта введена — браузер покажет только ключи этого аккаунта
    const trimmedEmail = (email || "").trim().toLowerCase();

    setIsKeyLoading(true);
    try {
      const { data } = await webauthnApi.loginOptions(trimmedEmail);
      const credential = await navigator.credentials.get({
        publicKey: decodeRequestOptions(data.publicKey),
      });

      await webauthnApi.loginVerify({
        email: trimmedEmail,
        response: encodeAssertionCredential(credential),
      });

      navigate(ROUTES.EVENTS.PATH);
    } catch (error) {
      // пользователь сам закрыл системный диалог — не показываем ошибку
      if (isWebauthnCancelError(error)) {
        setIsKeyLoading(false);
        return;
      }

      const detail = error?.response?.data?.detail;
      const errorKey = detail?.error;

      if (errorKey === "email not verified") {
        // при usernameless-входе почта приходит в ответе сервера —
        // она нужна для страницы ввода кода подтверждения
        const pendingEmail = detail?.email || trimmedEmail;
        if (pendingEmail) {
          localStorage.setItem(PENDING_VERIFICATION_EMAIL_KEY, pendingEmail);
          navigate(ROUTES.VERIFY_EMAIL.PATH);
          setIsKeyLoading(false);
          return;
        }
        setKeyError(ERRORS.getError("email not verified"));
      } else if (!errorKey) {
        // браузер не смог получить ключ (отмена, несовпадение origin и т.п.)
        setKeyError(t("ERRORS.WEBAUTHN_VERIFICATION_FAILED"));
      } else if (errorKey === "webauthn not available") {
        setKeyError(t("ERRORS.WEBAUTHN_NOT_AVAILABLE"));
      } else {
        setKeyError(ERRORS.getError(errorKey));
      }
    }
    setIsKeyLoading(false);
  };

  const onFinishFailed = () => {
    message.error(t("MESSAGES.CHECK_FIELDS"));

    setIsFormLoading(false);
  };

  const onClickRegistrationModal = () => {
    setIsRegistrationModalOpen(true);
  };

  const onCancelRegistrationModal = () => {
    setIsRegistrationModalOpen(false);
  };

  const onClickForgotPasswordModal = () => {
    setIsForgotPasswordModalOpen(true);
  };

  const onCancelForgotPasswordModal = () => {
    setIsForgotPasswordModalOpen(false);
  };

  return (
    <>
      <Loader show={isLoading} />
      <div className="auth">
        <div className="auth__container">
          <div className="auth__header">
            <div className="auth__logo">
              <a href={SITE_URL} target="_blank" rel="noreferrer">
                <img src={logo} alt="" />
              </a>
            </div>
          </div>
          <div className="auth__body">
            {isIpBlocked && (
              <Alert
                type="error"
                showIcon
                icon={<GlobalOutlined style={{ color: "#ff4d4f" }} />}
                message={t("ERRORS.IP_NOT_ALLOWED")}
                style={{ marginBottom: 16 }}
              />
            )}
            <Form
              layout="vertical"
              requiredMark="Default"
              onFinish={onFinish}
              onFinishFailed={onFinishFailed}
            >
              <AuthEmailInput value={email} onChange={setEmail} />
              <AuthPasswordInput value={password} onChange={setPassword} />

              <FormItem className="auth__body__form-item">
                <Captcha
                  action="login"
                  onSuccess={setCaptchaToken}
                  resetKey={captchaResetKey}
                />
              </FormItem>

              <FormItem className="auth__body__form-item">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isFormLoading}
                  onClick={(e) => handleSubmit(e)}
                  className="auth__button"
                >
                  {t("COMMON.LOGIN")}
                </Button>
                <Button
                  type="default"
                  onClick={() => navigate(ROUTES.EVENTS.PATH)}
                  className="auth__guest-button"
                >
                  {t("COMMON.LOGIN_AS_GUEST")}
                </Button>
              </FormItem>

              {isKeySupported && (
                <>
                  <div className="auth__divider">
                    <span>{t("COMMON.OR")}</span>
                  </div>

                  {keyError && (
                    <Alert
                      type="error"
                      showIcon
                      message={keyError}
                      className="auth__key-alert"
                      style={{ marginBottom: 16, width: "100%" }}
                    />
                  )}

                  <FormItem className="auth__body__form-item">
                    <Button
                      type="default"
                      icon={<ScanOutlined style={{ fontSize: 18 }} />}
                      loading={isKeyLoading}
                      onClick={handleKeyLogin}
                      className="auth__key-button"
                    >
                      {t("COMMON.LOGIN_BY_KEY")}
                    </Button>
                    <Typography.Text className="auth__key-hint">
                      {t("COMMON.LOGIN_BY_KEY_HINT")}
                    </Typography.Text>
                  </FormItem>
                </>
              )}
              <FormItem className="auth__body__form-item">
                <Flex justify="space-around">
                  <Typography.Text
                    className="auth__body__register"
                    onClick={onClickRegistrationModal}
                  >
                    {t("COMMON.REGISTRATION")}
                  </Typography.Text>
                  <Typography.Text
                    className="auth__body__forgot-password"
                    onClick={onClickForgotPasswordModal}
                  >
                    {t("COMMON.FORGOT_PASSWORD")}
                  </Typography.Text>
                </Flex>
              </FormItem>
            </Form>
          </div>
        </div>
      </div>
      <ForgotPasswordModal
        isOpen={isForgotPasswordModalOpen}
        onOk={onCancelForgotPasswordModal}
        onCancel={onCancelForgotPasswordModal}
      />
      <RegistrationModal
        isOpen={isRegistrationModalOpen}
        onCancel={onCancelRegistrationModal}
        onOk={onCancelRegistrationModal}
      />
    </>
  );
}

export default Auth;
