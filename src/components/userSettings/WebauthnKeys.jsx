import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Empty, Popconfirm, Typography, message } from "antd";
import {
  DeleteOutlined,
  KeyOutlined,
  LoadingOutlined,
  ScanOutlined,
} from "@ant-design/icons";
import { webauthnApi } from "@/api";
import { ERRORS } from "@/errors";
import {
  decodeCreationOptions,
  encodeCreationCredential,
  guessDeviceName,
  isWebauthnCancelError,
  isWebauthnSupported,
} from "@/utils/webauthn";

import "./sass/user-settings.scss";

// Блок управления ключами устройства (Face ID / Touch ID / passkey)
// в настройках аккаунта: список привязанных ключей и добавление нового.
function WebauthnKeys() {
  const { t } = useTranslation();
  const [keys, setKeys] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");
  const isSupported = isWebauthnSupported();

  const loadKeys = useCallback(async () => {
    try {
      const { data } = await webauthnApi.getCredentials();
      setKeys(data.credentials || []);
    } catch {
      // глобальный тост уже показан интерсептором
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  const handleAdd = async () => {
    setError("");
    setIsAdding(true);
    try {
      const { data } = await webauthnApi.registerOptions();
      const credential = await navigator.credentials.create({
        publicKey: decodeCreationOptions(data.publicKey),
      });

      await webauthnApi.registerVerify({
        response: encodeCreationCredential(credential),
        name: guessDeviceName(),
      });

      message.success(t("USER_SETTINGS.WEBAUTHN_KEY_ADDED"));
      await loadKeys();
    } catch (err) {
      if (isWebauthnCancelError(err)) {
        return;
      }
      const errorKey = err?.response?.data?.detail?.error;
      if (errorKey) {
        setError(ERRORS.getError(errorKey));
      } else {
        setError(t("ERRORS.WEBAUTHN_VERIFICATION_FAILED"));
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (credentialId) => {
    setError("");
    try {
      await webauthnApi.deleteCredential(credentialId);
      message.success(t("USER_SETTINGS.WEBAUTHN_KEY_DELETED"));
      await loadKeys();
    } catch (err) {
      const errorKey = err?.response?.data?.detail?.error;
      setError(errorKey ? ERRORS.getError(errorKey) : t("MESSAGES.ERROR"));
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className="webauthn-keys">
      <Typography.Title level={4} className="webauthn-keys__title">
        <KeyOutlined /> {t("USER_SETTINGS.WEBAUTHN_KEYS")}
      </Typography.Title>

      <Typography.Paragraph className="webauthn-keys__description">
        {t("USER_SETTINGS.WEBAUTHN_KEYS_DESCRIPTION")}
      </Typography.Paragraph>

      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          style={{ marginBottom: 16 }}
        />
      )}

      <div className="webauthn-keys__list">
        {!isLoading && keys.length === 0 && (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t("USER_SETTINGS.WEBAUTHN_NO_KEYS")}
          />
        )}

        {keys.map((key) => (
          <div key={key.credential_id} className="webauthn-keys__item">
            <div className="webauthn-keys__item-info">
              <ScanOutlined className="webauthn-keys__item-icon" />
              <div>
                <div className="webauthn-keys__item-name">{key.name}</div>
                {key.created_at && (
                  <div className="webauthn-keys__item-date">
                    {t("USER_SETTINGS.WEBAUTHN_ADDED_AT")}:{" "}
                    {new Date(key.created_at).toLocaleDateString("ru-RU")}
                  </div>
                )}
              </div>
            </div>
            <Popconfirm
              title={t("USER_SETTINGS.WEBAUTHN_DELETE_CONFIRM")}
              okText={t("COMMON.YES")}
              cancelText={t("COMMON.NO")}
              onConfirm={() => handleDelete(key.credential_id)}
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={t("USER_SETTINGS.WEBAUTHN_DELETE")}
              />
            </Popconfirm>
          </div>
        ))}
      </div>

      <Button
        type="primary"
        icon={
          isAdding ? <LoadingOutlined /> : <ScanOutlined style={{ fontSize: 16 }} />
        }
        loading={isAdding}
        onClick={handleAdd}
        className="webauthn-keys__add-button"
      >
        {t("USER_SETTINGS.WEBAUTHN_ADD_KEY")}
      </Button>
    </div>
  );
}

export default WebauthnKeys;
