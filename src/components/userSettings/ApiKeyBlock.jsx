import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Popconfirm, Space, Typography, message } from "antd";
import { CopyOutlined, RedoOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { apiKeyApi } from "@/api";

import "./sass/user-settings.scss";

// Персональный API-ключ: доступ к открытым API портала по заголовку
// X-API-Key. Ключ виден только владельцу; перевыпуск заменяет его
// на новый — старый перестаёт работать сразу.
function ApiKeyBlock() {
  const { t } = useTranslation();
  const [apiKey, setApiKey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRotating, setIsRotating] = useState(false);

  const loadKey = useCallback(async () => {
    try {
      const { data } = await apiKeyApi.get();
      setApiKey(data);
    } catch {
      // глобальный тост уже показан интерсептором
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKey();
  }, [loadKey]);

  const handleRegenerate = async () => {
    setIsRotating(true);
    try {
      const { data } = await apiKeyApi.regenerate();
      setApiKey(data);
      message.success(t("USER_SETTINGS.API_KEY_REGENERATED"));
    } catch {
      // глобальный тост уже показан интерсептором
    } finally {
      setIsRotating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey.api_key);
      message.success(t("USER_SETTINGS.COPIED"));
    } catch {
      message.error(t("USER_SETTINGS.COPY_FAILED"));
    }
  };

  return (
    <div className="api-key">
      <Typography.Title level={4} className="api-key__title">
        <SafetyCertificateOutlined className="api-key__title-icon" />
        {t("USER_SETTINGS.API_KEY_TITLE")}
      </Typography.Title>
      <Typography.Paragraph className="api-key__description">
        {t("USER_SETTINGS.API_KEY_DESCRIPTION")}
        {apiKey && (
          <>
            {" "}
            <a href="/api-docs" target="_blank" rel="noreferrer">
              {t("USER_SETTINGS.API_KEY_DOCS_LINK")}
            </a>
          </>
        )}
      </Typography.Paragraph>

      {isLoading ? null : apiKey ? (
        <>
          <div className="api-key__row">
            <code className="api-key__value">
              {/* ключ показывается один раз при выпуске; дальше в БД
                  остаётся только хэш и отдать его повторно нельзя */}
              {apiKey.api_key || "••••••••••••••••••••••••"}
            </code>
            <Space size={8} wrap>
              {apiKey.api_key && (
                <Button
                  icon={<CopyOutlined />}
                  onClick={handleCopy}
                >
                  {t("USER_SETTINGS.COPY")}
                </Button>
              )}
              <Popconfirm
                title={t("USER_SETTINGS.API_KEY_ROTATE_CONFIRM")}
                okText={t("USER_SETTINGS.CONFIRM")}
                cancelText={t("USER_SETTINGS.CANCEL")}
                onConfirm={handleRegenerate}
              >
                <Button
                  danger
                  icon={<RedoOutlined />}
                  loading={isRotating}
                >
                  {t("USER_SETTINGS.API_KEY_ROTATE")}
                </Button>
              </Popconfirm>
            </Space>
          </div>
          <Alert
            type={apiKey.api_key ? "warning" : "info"}
            showIcon
            className="api-key__warning"
            message={t(
              apiKey.api_key
                ? "USER_SETTINGS.API_KEY_ROTATE_WARNING"
                : "USER_SETTINGS.API_KEY_HIDDEN_HINT"
            )}
          />
        </>
      ) : (
        <Button
          type="primary"
          icon={<SafetyCertificateOutlined />}
          loading={isRotating}
          onClick={handleRegenerate}
        >
          {t("USER_SETTINGS.API_KEY_CREATE")}
        </Button>
      )}
    </div>
  );
}

export default ApiKeyBlock;
