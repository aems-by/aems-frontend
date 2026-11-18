import { Typography, Breadcrumb } from "antd";
import { ROUTES } from "@/const";
import { useTranslation } from "react-i18next";
import LegalText from "./LegalText";

import "./sass/user-support.scss";

// Страница правового документа (Пользовательское соглашение /
// согласие на обработку персональных данных) в стиле Ant Design.
function LegalDocument({ titleKey, introKey, bodyKey }) {
  const { t } = useTranslation();

  const breadcrumbItems = [
    { title: t("EVENTS.EVENTS"), href: ROUTES.EVENTS.PATH },
    { title: t(titleKey) },
  ];

  return (
    <div className="user-support">
      <Breadcrumb
        items={breadcrumbItems}
        className="user-support__breadcrumb"
      />
      <Typography.Title level={2}>{t(titleKey)}</Typography.Title>
      <Typography.Paragraph
        type="secondary"
        className="user-support__legal-doc__intro"
      >
        {t(introKey)}
      </Typography.Paragraph>
      <LegalText text={t(bodyKey)} />
    </div>
  );
}

export default LegalDocument;
