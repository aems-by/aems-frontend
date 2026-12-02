import Loader from "@/components/loader/Loader";
import UserEmailInput from "@/modules/user/UserEmailInput";
import UserFirstnameInput from "@/modules/user/UserFirstnameInput";
import UserLastnameInput from "@/modules/user/UserLastnameInput";
import UserOrganizationInput from "@/modules/user/UserOrganizationInput";
import UserPatronymicInput from "@/modules/user/UserPatronymicInput";
import UserPhoneInput from "@/modules/user/UserPhoneInput";
import { Badge, Button, Col, Divider, Flex, Form, Modal, Row, Tag, Typography, message, notification } from "antd";
import { CopyOutlined, EllipsisOutlined, ReloadOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { changeUserProfile, getUserSelector } from "@/store/users";
import { userApi } from "@/api";
import FormItem from "antd/es/form/FormItem";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import UserPasswordModal from "./UserPasswordChange";
import WebauthnKeys from "./WebauthnKeys";
import ApiKeyBlock from "./ApiKeyBlock";
import WebhooksBlock from "./WebhooksBlock";

import "./sass/user-settings.scss";

function UsersSettings() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector(getUserSelector);
  const { isLoading } = user;
  const [isUserPasswordModalOpen, setIsUserPasswordModalOpen] = useState(false);
  const [isFormLoading, setIsFormLoading] = useState(false);
  // скрытое служебное меню: открывается незаметной иконкой в заголовке
  const [isHiddenMenuOpen, setIsHiddenMenuOpen] = useState(false);
  const [ipInfo, setIpInfo] = useState(null);
  // статус сервера: null — проверяем, {ok, ms} — результат;
  // ms — задержка ответа в миллисекундах
  const [serverStatus, setServerStatus] = useState(null);
  const [isStatusChecking, setIsStatusChecking] = useState(false);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useSearchParams();

  // прямая ссылка aems.by/settings?r=open_dev_menu открывает
  // служебное меню; параметр убираем из адресной строки, чтобы
  // не светился в логах/скриншотах при следующих переходах
  useEffect(() => {
    if (searchParams.get("r") === "open_dev_menu") {
      setIsHiddenMenuOpen(true);
      const rest = new URLSearchParams(searchParams);
      rest.delete("r");
      setSearchParams(rest, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // проверка живости сервера: меряем время ответа /my_ip;
  // запускается при открытии меню и по кнопке обновления
  const checkServerStatus = () => {
    setIsStatusChecking(true);
    const started = performance.now();
    userApi
      .getMyIp()
      .then((info) => {
        setIpInfo(info);
        setServerStatus({
          ok: true,
          ms: Math.round(performance.now() - started),
        });
      })
      .catch(() => {
        setServerStatus({
          ok: false,
          ms: Math.round(performance.now() - started),
        });
      })
      .finally(() => setIsStatusChecking(false));
  };

  useEffect(() => {
    if (isHiddenMenuOpen) {
      checkServerStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHiddenMenuOpen]);

  useEffect(() => {
    form.setFieldsValue({
      firstname: user.data.first_name,
      lastname: user.data.second_name,
      patronymic: user.data.third_name,
      email: user.data.email,
      phone: user.data.phone,
      organization: user.data.educational_institution,
    });
  }, [form, user]);

  const handleSubmit = () => {
    setIsFormLoading(true);
    form
      .validateFields()
      .then(() => {
        const data = {
          first_name: form.getFieldValue("firstname"),
          second_name: form.getFieldValue("lastname"),
          third_name: form.getFieldValue("patronymic"),
          email: form.getFieldValue("email"),
          phone: form.getFieldValue("phone"),
          educational_institution: form.getFieldValue("organization"),
        };
        if (form.getFieldValue("password")) {
          data.password = form.getFieldValue("password");
        }

        dispatch(changeUserProfile(data))
          .then(() => {
            setIsFormLoading(false);
            message.success(t("MESSAGES.SUCCESS_MESSAGE"));
          })
          .catch(() => {
            setIsFormLoading(false);
            message.error(t("MESSAGES.USER_UPDATE_ERROR"));
          });
      })
      .catch(() => {
        message.error(t("MESSAGES.CHECK_FIELDS"));
        setIsFormLoading(false);
      });
  };

  // версия сборки — хеш из имени бандла main.<hash>.js
  const buildVersion = (() => {
    const script = document.querySelector('script[src*="/static/js/main."]');
    const match = script?.src.match(/main\.([a-f0-9]+)\.js/);
    return match ? match[1] : "—";
  })();

  const roleLabel =
    user.data?.role === "admin"
      ? t("COMMON.ADMIN")
      : user.data?.role === "judge"
        ? t("COMMON.JUDGE")
        : user.data?.role === "specialist"
          ? t("COMMON.MANAGER")
          : user.data?.role || "—";

  // диагностический отчёт: всё, что нужно поддержке для диагностики;
  // по условию передаётся только администрации портала
  const copyDiagReport = async () => {
    const report = [
      `URL: ${window.location.href}`,
      `${t("USER_SETTINGS.SESSION_ROLE")}: ${roleLabel}`,
      `${t("USER_SETTINGS.SESSION_USER_ID")}: ${user.data?.id ?? "—"}`,
      `${t("USER_SETTINGS.IP_LABEL")}: ${ipInfo?.ip || "—"}`,
      `${t("USER_SETTINGS.SESSION_BUILD")}: ${buildVersion}`,
      `${t("USER_SETTINGS.DIAG_LANG")}: ${i18n.language}`,
      `${t("COMMON.THEME")}: ${localStorage.getItem("theme") || "light"}`,
      `User-Agent: ${navigator.userAgent}`,
      `${t("USER_SETTINGS.DIAG_TIME")}: ${new Date().toLocaleString()}`,
    ].join("\n");
    // clipboard API требует фокуса документа — при отказе
    // откатываемся на классический textarea + execCommand
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(report);
      } else {
        throw new Error("clipboard unavailable");
      }
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = report;
        area.style.cssText = "position:fixed;opacity:0;top:0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("execCommand failed");
      } catch {
        message.error(t("USER_SETTINGS.COPY_FAILED"));
        return;
      }
    }
    message.success(t("USER_SETTINGS.DIAG_REPORT_COPIED"));
  };

  return (
    <>
      <Loader show={isLoading} />
      <Flex justify="space-between" align="center">
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {t("USER_SETTINGS.USER_SETTINGS")}
        </Typography.Title>
        {/* скрытое меню: едва заметная иконка, открывает служебный диалог */}
        <Button
          type="text"
          size="small"
          icon={<EllipsisOutlined />}
          className="settings-hidden-trigger"
          onClick={() => setIsHiddenMenuOpen(true)}
        />
      </Flex>
      <Divider />

      <Form
        form={form}
        layout="vertical"
        variant="filled"
        requiredMark="Default"
      >
        <Row gutter={[32, 0]}>
          <Col xs={24} sm={24} md={8}>
            <UserLastnameInput name="lastname" />
            <UserFirstnameInput name="firstname" />
            <UserPatronymicInput
              name="patronymic"
              initialValue={form.getFieldValue("patronymic")}
            />
          </Col>
          <Col xs={24} sm={24} md={8}>
            <UserEmailInput name="email" disabled="true" />
            <UserPhoneInput name="phone" number={user.phone} />
            <UserOrganizationInput name="organization" />
          </Col>
          <Col xs={24} sm={24} md={8}>
            <Button
              type="dashed"
              danger
              onClick={() => setIsUserPasswordModalOpen(true)}
              className="change-password-button"
            >
              {t("USER_SETTINGS.CHANGE_PASSWORD")}
            </Button>
          </Col>
        </Row>

        <FormItem>
          <Button
            type="primary"
            htmlType="submit"
            className="save-button"
            loading={isFormLoading}
            onClick={handleSubmit}
          >
            {t("USER_SETTINGS.SAVE_SETTINGS")}
          </Button>
        </FormItem>
      </Form>

      <Divider />

      <WebauthnKeys />

      <Divider />

      <ApiKeyBlock />

      <Divider />

      <WebhooksBlock />

      <UserPasswordModal
        isOpen={isUserPasswordModalOpen}
        onOk={() => setIsUserPasswordModalOpen(false)}
        onCancel={() => setIsUserPasswordModalOpen(false)}
      />

      <Modal
        title={t("USER_SETTINGS.HIDDEN_MENU_TITLE")}
        open={isHiddenMenuOpen}
        onCancel={() => setIsHiddenMenuOpen(false)}
        footer={null}
        width={420}
      >
        <Flex vertical gap="middle">
          <Flex justify="space-between" align="center" wrap="wrap" gap="small">
            <Typography.Text type="secondary">
              {t("USER_SETTINGS.IP_LABEL")}
            </Typography.Text>
            {ipInfo?.is_full_access ? (
              <Tag color="green" style={{ marginInlineEnd: 0 }}>
                localhost
              </Tag>
            ) : (
              <Typography.Text code>
                {ipInfo ? ipInfo.ip || t("COMMON.NO_DATA") : "..."}
              </Typography.Text>
            )}
          </Flex>

          {/* статус сервера: зелёная/красная точка + задержка ответа;
              кнопка — повторная проверка без перезагрузки страницы */}
          <Flex justify="space-between" align="center" wrap="wrap" gap="small">
            <Typography.Text type="secondary">
              {t("USER_SETTINGS.SYSTEM_STATUS")}
            </Typography.Text>
            <Flex align="center" gap={8}>
              <Badge
                status={
                  serverStatus === null
                    ? "processing"
                    : serverStatus.ok
                      ? "success"
                      : "error"
                }
                text={
                  serverStatus === null
                    ? "..."
                    : serverStatus.ok
                      ? `${t("USER_SETTINGS.SYSTEM_STATUS_OK")} · ${serverStatus.ms} мс`
                      : t("USER_SETTINGS.SYSTEM_STATUS_DOWN")
                }
              />
              <Button
                type="text"
                size="small"
                icon={<ReloadOutlined />}
                loading={isStatusChecking}
                onClick={checkServerStatus}
              />
            </Flex>
          </Flex>

          <Divider style={{ margin: 0 }} />

          {/* информация о сессии — только для администрации портала */}
          <Flex vertical gap={4}>
            <Typography.Text strong>
              {t("USER_SETTINGS.SESSION_INFO")}
            </Typography.Text>
            <Flex justify="space-between" wrap="wrap" gap="small">
              <Typography.Text type="secondary">
                {t("USER_SETTINGS.SESSION_ROLE")}
              </Typography.Text>
              <Typography.Text>{roleLabel}</Typography.Text>
            </Flex>
            <Flex justify="space-between" wrap="wrap" gap="small">
              <Typography.Text type="secondary">
                {t("USER_SETTINGS.SESSION_USER_ID")}
              </Typography.Text>
              <Typography.Text code>{user.data?.id ?? "—"}</Typography.Text>
            </Flex>
            <Flex justify="space-between" wrap="wrap" gap="small">
              <Typography.Text type="secondary">
                {t("USER_SETTINGS.SESSION_BUILD")}
              </Typography.Text>
              <Typography.Text code>{buildVersion}</Typography.Text>
            </Flex>
            <Typography.Text type="warning" style={{ fontSize: 12 }}>
              {t("USER_SETTINGS.ADMIN_ONLY_NOTICE")}
            </Typography.Text>
          </Flex>

          {/* перезагрузка — обновляет страницу, чтобы подтянулись
              (или скрылись) элементы, зависящие от IP-защиты;
              красная штрихованная обводка — «служебная» кнопка */}
          <Button
            block
            type="dashed"
            danger
            icon={<ReloadOutlined />}
            onClick={() => window.location.reload()}
          >
            {t("COMMON.RELOAD")}
          </Button>

          {/* диагностический отчёт — копирует данные для поддержки;
              передаётся только администрации портала */}
          <Flex vertical gap={4}>
            <Button block icon={<CopyOutlined />} onClick={copyDiagReport}>
              {t("USER_SETTINGS.DIAG_REPORT")}
            </Button>
            <Typography.Text type="warning" style={{ fontSize: 12 }}>
              {t("USER_SETTINGS.ADMIN_ONLY_NOTICE")}
            </Typography.Text>
          </Flex>

          <Button
            block
            onClick={() =>
              notification.info({
                message: t("USER_SETTINGS.DATA_DELETION_REQUEST"),
                description: t("USER_SETTINGS.DATA_DELETION_UNAVAILABLE"),
                duration: 6,
              })
            }
          >
            {t("USER_SETTINGS.DATA_DELETION_BUTTON")}
          </Button>
        </Flex>
      </Modal>
    </>
  );
}

export default UsersSettings;
