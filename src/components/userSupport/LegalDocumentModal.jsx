import { Modal, Typography, Button, Space } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import LegalText from "./LegalText";

// Модальное окно с текстом правового документа.
// Используется вместо перехода на отдельную страницу при клике
// по ссылкам согласия (регистрация, обратная связь).
function LegalDocumentModal({ open, doc, onClose }) {
  const { t } = useTranslation();

  if (!doc) return null;

  const documents = {
    agreement: {
      titleKey: "LEGAL.USER_AGREEMENT_TITLE",
      introKey: "LEGAL.USER_AGREEMENT_INTRO",
      bodyKey: "LEGAL.USER_AGREEMENT",
    },
    "personal-data": {
      titleKey: "LEGAL.PERSONAL_DATA_TITLE",
      introKey: "LEGAL.PERSONAL_DATA_INTRO",
      bodyKey: "LEGAL.PERSONAL_DATA",
    },
    // правила портала — ссылка в согласии при регистрации на мероприятие
    "portal-rules": {
      titleKey: "LEGAL.TAB_RULES",
      introKey: "LEGAL.RULES_INTRO",
      bodyKey: "LEGAL.RULES",
    },
  };

  const document = documents[doc];
  if (!document) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <Typography.Text strong>{t(document.titleKey)}</Typography.Text>
      }
      width={820}
      footer={
        <Space>
          <Button type="primary" onClick={onClose}>
            {t("COMMON.CLOSE")}
          </Button>
        </Space>
      }
    >
      <div
        className="legal-modal__body"
        style={{ maxHeight: "60vh", overflowY: "auto", paddingRight: 4 }}
      >
        <Typography.Paragraph type="secondary">
          {t(document.introKey)}
        </Typography.Paragraph>
        <LegalText text={t(document.bodyKey)} />
      </div>
    </Modal>
  );
}

export default LegalDocumentModal;
