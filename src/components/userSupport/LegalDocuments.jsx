import { Typography, Breadcrumb, Tabs } from "antd";
import { useSearchParams } from "react-router-dom";
import { ROUTES } from "@/const";
import { useTranslation } from "react-i18next";
import LegalText from "./LegalText";

import "./sass/user-support.scss";

const DOCUMENTS = [
  {
    key: "portal-rules",
    titleKey: "LEGAL.TAB_RULES",
    introKey: "LEGAL.RULES_INTRO",
    bodyKey: "LEGAL.RULES",
  },
  {
    key: "personal-data",
    titleKey: "LEGAL.TAB_POLICY",
    introKey: "LEGAL.POLICY_INTRO",
    bodyKey: "LEGAL.POLICY",
  },
  {
    key: "cookies",
    titleKey: "LEGAL.TAB_COOKIES",
    introKey: "LEGAL.COOKIES_INTRO",
    bodyKey: "LEGAL.COOKIES",
  },
  {
    key: "agreement",
    titleKey: "LEGAL.USER_AGREEMENT_TITLE",
    introKey: "LEGAL.USER_AGREEMENT_INTRO",
    bodyKey: "LEGAL.USER_AGREEMENT",
  },
  {
    key: "consent",
    titleKey: "LEGAL.PERSONAL_DATA_TITLE",
    introKey: "LEGAL.PERSONAL_DATA_INTRO",
    bodyKey: "LEGAL.PERSONAL_DATA",
  },
];

// Старые адреса вкладок (?tab=privacy и т.п.) не должны ломаться
const LEGACY_TABS = { privacy: "personal-data" };

// Страница «Правовые документы»: заголовок, вкладки с документами
// и текст выбранного документа (красивая типографика — LegalText).
function LegalDocuments() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = LEGACY_TABS[searchParams.get("tab")] ?? searchParams.get("tab");
  const activeKey = DOCUMENTS.some((doc) => doc.key === tabParam)
    ? tabParam
    : DOCUMENTS[0].key;

  const breadcrumbItems = [
    { title: t("EVENTS.EVENTS"), href: ROUTES.EVENTS.PATH },
    { title: t("LEGAL.PAGE_TITLE") },
  ];

  const tabs = DOCUMENTS.map((doc) => ({
    key: doc.key,
    label: t(doc.titleKey),
    children: (
      <div className="user-support__legal-doc">
        <Typography.Paragraph
          type="secondary"
          className="user-support__legal-doc__intro"
        >
          {t(doc.introKey)}
        </Typography.Paragraph>
        <LegalText text={t(doc.bodyKey)} />
      </div>
    ),
  }));

  return (
    <div className="user-support">
      <Breadcrumb
        items={breadcrumbItems}
        className="user-support__breadcrumb"
      />

      <Typography.Title level={2}>{t("LEGAL.PAGE_TITLE")}</Typography.Title>

      <Tabs
        activeKey={activeKey}
        onChange={(key) => setSearchParams({ tab: key }, { replace: true })}
        items={tabs}
        className="user-support__legal-tabs"
      />
    </div>
  );
}

export default LegalDocuments;
