import React, { useEffect } from "react";
import { notification, Space, Button, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { splitByCookies } from "@/utils";
import { cookiesPolicy } from "@/const";

// Ключ решения пользователя о файлах cookie: "true" / "false"
export const COOKIE_CONSENT_KEY = "cookiesAccepted";
export const COOKIE_CONSENT_EVENT = "cookiesConsentChanged";

function CookiesNotification() {
  const [api, contextHolder] = notification.useNotification();
  const { t } = useTranslation();
  const cookiesMessageParts = splitByCookies(t("COMMON.COOKIES_MESSAGE"));

  useEffect(() => {
    // решение уже принималось — уведомление не показываем
    if (localStorage.getItem(COOKIE_CONSENT_KEY) !== null) return;

    const saveDecision = (value) => {
      localStorage.setItem(COOKIE_CONSENT_KEY, value);
      window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
      api.destroy();
    };

    // Кнопки «Принять» и «Отклонить» оформлены одинаково и отображаются
    // одновременно — без «тёмных паттернов» (требование Национального
    // центра защиты персональных данных Республики Беларусь)
    const btn = (
      <Space>
        <Button size="small" onClick={() => saveDecision("true")}>
          {t("COMMON.COOKIE_ACCEPT")}
        </Button>
        <Button size="small" onClick={() => saveDecision("false")}>
          {t("COMMON.DECLINE")}
        </Button>
      </Space>
    );

    api.info({
      message: (
        <Typography.Text strong>{t("COMMON.ATTENTION")}</Typography.Text>
      ),
      description: (
        <>
          <Typography.Text>{cookiesMessageParts[0]}</Typography.Text>
          <Typography.Link target="_blank" href={cookiesPolicy}>
            {cookiesMessageParts[1]}
          </Typography.Link>
          <Typography.Text>{cookiesMessageParts[2]}</Typography.Text>
        </>
      ),
      btn,
      placement: "bottomRight",
      duration: 0,
      closeIcon: null,
    });
  }, [api, t]);

  return contextHolder;
}

export default CookiesNotification;
