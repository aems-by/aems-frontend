import { useEffect, useState } from "react";
import { Button, Typography } from "antd";
import {
  ArrowRightOutlined,
  BookOutlined,
  CheckOutlined,
  CompassOutlined,
  DownOutlined,
  QuestionCircleOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/const";
import Mockup from "./Mockups";
import {
  HeroIllustration,
  OrganizerIllustration,
  ParticipantIllustration,
} from "./Illustrations";

import "./sass/wiki.scss";

const { Title, Paragraph } = Typography;

// Структура руководства: секции, шаги (с макетом интерфейса), FAQ и ссылки.
// Тексты — в переводах (WIKI.*), здесь только ключи, маршруты и варианты
// декоративных макетов из Mockups.jsx.
const SECTIONS = [
  {
    id: "general",
    icon: <CompassOutlined />,
    tone: "blue",
    titleKey: "WIKI.GEN.TITLE",
    steps: [
      {
        titleKey: "WIKI.GEN.S1_TITLE",
        textKey: "WIKI.GEN.S1_TEXT",
        mockup: "auth",
      },
      {
        titleKey: "WIKI.GEN.S2_TITLE",
        textKey: "WIKI.GEN.S2_TEXT",
        mockup: "theme",
      },
      {
        titleKey: "WIKI.GEN.S3_TITLE",
        textKey: "WIKI.GEN.S3_TEXT",
        mockup: "catalog",
        links: [{ labelKey: "WIKI.LINK_EVENTS", path: ROUTES.EVENTS.PATH }],
      },
    ],
  },
  {
    id: "participants",
    icon: <UserOutlined />,
    tone: "green",
    titleKey: "WIKI.PART.TITLE",
    illustration: <ParticipantIllustration />,
    steps: [
      {
        titleKey: "WIKI.PART.S1_TITLE",
        textKey: "WIKI.PART.S1_TEXT",
        mockup: "catalog",
      },
      {
        titleKey: "WIKI.PART.S2_TITLE",
        textKey: "WIKI.PART.S2_TEXT",
        mockup: "form",
      },
      {
        titleKey: "WIKI.PART.S3_TITLE",
        textKey: "WIKI.PART.S3_TEXT",
        mockup: "status",
      },
      {
        titleKey: "WIKI.PART.S4_TITLE",
        textKey: "WIKI.PART.S4_TEXT",
        mockup: "check",
      },
      {
        titleKey: "WIKI.PART.S5_TITLE",
        textKey: "WIKI.PART.S5_TEXT",
        mockup: "chat",
      },
      {
        titleKey: "WIKI.PART.S6_TITLE",
        textKey: "WIKI.PART.S6_TEXT",
        mockup: "certificate",
      },
      {
        titleKey: "WIKI.PART.S7_TITLE",
        textKey: "WIKI.PART.S7_TEXT",
        mockup: "mail",
        links: [
          { labelKey: "WIKI.LINK_FEEDBACK", path: ROUTES.FEEDBACK.PATH },
        ],
      },
    ],
  },
  {
    id: "organizers",
    icon: <TeamOutlined />,
    tone: "orange",
    titleKey: "WIKI.ORG.TITLE",
    illustration: <OrganizerIllustration />,
    steps: [
      {
        titleKey: "WIKI.ORG.S1_TITLE",
        textKey: "WIKI.ORG.S1_TEXT",
        mockup: "create",
      },
      {
        titleKey: "WIKI.ORG.S2_TITLE",
        textKey: "WIKI.ORG.S2_TEXT",
        mockup: "type",
      },
      {
        titleKey: "WIKI.ORG.S3_TITLE",
        textKey: "WIKI.ORG.S3_TEXT",
        mockup: "dates",
      },
      {
        titleKey: "WIKI.ORG.S4_TITLE",
        textKey: "WIKI.ORG.S4_TEXT",
        mockup: "nominations",
      },
      {
        titleKey: "WIKI.ORG.S5_TITLE",
        textKey: "WIKI.ORG.S5_TEXT",
        mockup: "publish",
      },
      {
        titleKey: "WIKI.ORG.S6_TITLE",
        textKey: "WIKI.ORG.S6_TEXT",
        mockup: "applications",
      },
      {
        titleKey: "WIKI.ORG.S7_TITLE",
        textKey: "WIKI.ORG.S7_TEXT",
        mockup: "participants",
      },
      {
        titleKey: "WIKI.ORG.S8_TITLE",
        textKey: "WIKI.ORG.S8_TEXT",
        mockup: "roles",
      },
      {
        titleKey: "WIKI.ORG.S9_TITLE",
        textKey: "WIKI.ORG.S9_TEXT",
        mockup: "api",
        links: [{ labelKey: "WIKI.LINK_API", path: ROUTES.API_DOCS.PATH }],
      },
    ],
  },
];

const FAQ_ITEMS = [
  { qKey: "WIKI.FAQ.Q1", aKey: "WIKI.FAQ.A1" },
  { qKey: "WIKI.FAQ.Q2", aKey: "WIKI.FAQ.A2" },
  { qKey: "WIKI.FAQ.Q3", aKey: "WIKI.FAQ.A3" },
  { qKey: "WIKI.FAQ.Q4", aKey: "WIKI.FAQ.A4" },
];

// Пошаговое руководство для участников и организаторов (/wiki).
// Дизайн: hero-баннер → карточки-роли → секции шагов с макетами
// интерфейса → аккордеон FAQ → блок помощи.
function Wiki() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [active, setActive] = useState(SECTIONS[0].id);
  const [openFaq, setOpenFaq] = useState(0);

  // подсветка пункта мини-навигации по мере прокрутки
  useEffect(() => {
    const ids = [...SECTIONS.map((s) => s.id), "faq"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-15% 0px -70% 0px" }
    );

    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => (event) => {
    event.preventDefault();
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(id);
  };

  return (
    <div className="wiki">
      {/* ── hero ─────────────────────────────────────────────── */}
      <section className="wiki__hero">
        <div className="wiki__hero-text">
          <span className="wiki__hero-badge">
            <BookOutlined /> {t("WIKI.HERO_BADGE")}
          </span>
          <Title level={1} className="wiki__hero-title">
            {t("WIKI.TITLE")}
          </Title>
          <Paragraph className="wiki__hero-subtitle">
            {t("WIKI.INTRO")}
          </Paragraph>
          <div className="wiki__hero-actions">
            <Button
              type="primary"
              size="large"
              icon={<UserOutlined />}
              onClick={scrollTo("participants")}
            >
              {t("WIKI.PART.TITLE")}
            </Button>
            <Button
              size="large"
              icon={<TeamOutlined />}
              onClick={scrollTo("organizers")}
            >
              {t("WIKI.ORG.TITLE")}
            </Button>
          </div>
        </div>
        <div className="wiki__hero-art">
          <HeroIllustration />
        </div>
      </section>

      {/* ── мини-навигация ───────────────────────────────────── */}
      <nav className="wiki__nav">
        {[...SECTIONS, { id: "faq", icon: <QuestionCircleOutlined />, titleKey: "WIKI.FAQ.TITLE" }].map(
          (section) => (
            <button
              key={section.id}
              type="button"
              className={`wiki__nav-item${
                active === section.id ? " wiki__nav-item--active" : ""
              }`}
              onClick={scrollTo(section.id)}
            >
              {section.icon}
              <span>{t(section.titleKey)}</span>
            </button>
          )
        )}
      </nav>

      {/* ── карточки-роли ────────────────────────────────────── */}
      <div className="wiki__roles">
        {SECTIONS.filter((s) => s.illustration).map((section) => (
          <button
            key={section.id}
            type="button"
            className={`wiki__role wiki__role--${section.tone}`}
            onClick={scrollTo(section.id)}
          >
            <div className="wiki__role-art">{section.illustration}</div>
            <div className="wiki__role-body">
              <Title level={3} className="wiki__role-title">
                {t(section.titleKey)}
              </Title>
              <Paragraph className="wiki__role-text">
                {t(`WIKI.${section.id === "participants" ? "PART" : "ORG"}.ROLE_TEXT`)}
              </Paragraph>
              <span className="wiki__role-more">
                {t("WIKI.ROLE_MORE")} <ArrowRightOutlined />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* ── секции шагов ─────────────────────────────────────── */}
      {SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className={`wiki__section wiki__section--${section.tone}`}
        >
          <header className="wiki__section-head">
            <span className="wiki__section-icon">{section.icon}</span>
            <div>
              <Title level={2} className="wiki__section-title">
                {t(section.titleKey)}
              </Title>
              <Paragraph className="wiki__section-sub">
                {t(`WIKI.${section.id === "general" ? "GEN" : section.id === "participants" ? "PART" : "ORG"}.SUB`)}
              </Paragraph>
            </div>
          </header>

          <ol className="wiki__steps">
            {section.steps.map((step, index) => (
              <li key={step.titleKey} className="wiki__step">
                <div className="wiki__step-main">
                  <span className="wiki__step-num">{index + 1}</span>
                  <div className="wiki__step-body">
                    <span className="wiki__step-title">
                      {t(step.titleKey)}
                    </span>
                    <Paragraph className="wiki__step-text">
                      {t(step.textKey)}
                    </Paragraph>
                    {step.links && (
                      <div className="wiki__step-links">
                        {step.links.map((link) => (
                          <Button
                            key={link.path}
                            size="small"
                            type="primary"
                            ghost
                            onClick={() => navigate(link.path)}
                          >
                            {t(link.labelKey)}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="wiki__step-art">
                  <Mockup variant={step.mockup} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section id="faq" className="wiki__section wiki__section--faq">
        <header className="wiki__section-head">
          <span className="wiki__section-icon">
            <QuestionCircleOutlined />
          </span>
          <div>
            <Title level={2} className="wiki__section-title">
              {t("WIKI.FAQ.TITLE")}
            </Title>
            <Paragraph className="wiki__section-sub">
              {t("WIKI.FAQ.SUB")}
            </Paragraph>
          </div>
        </header>

        <div className="wiki__faq">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={item.qKey}
                className={`wiki__faq-item${isOpen ? " is-open" : ""}`}
              >
                <button
                  type="button"
                  className="wiki__faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : index)}
                >
                  <span className="wiki__faq-bullet">
                    <QuestionCircleOutlined />
                  </span>
                  <span className="wiki__faq-q-text">{t(item.qKey)}</span>
                  <DownOutlined className="wiki__faq-arrow" />
                </button>
                {isOpen && (
                  <div className="wiki__faq-a">
                    <CheckOutlined className="wiki__faq-a-icon" />
                    <Paragraph>{t(item.aKey)}</Paragraph>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── помощь ───────────────────────────────────────────── */}
      <section className="wiki__help">
        <div className="wiki__help-text">
          <Title level={3} className="wiki__help-title">
            {t("WIKI.HELP_TITLE")}
          </Title>
          <Paragraph className="wiki__help-sub">
            {t("WIKI.HELP_SUB")}
          </Paragraph>
        </div>
        <div className="wiki__help-actions">
          <Button
            type="primary"
            size="large"
            onClick={() => navigate(ROUTES.FEEDBACK.PATH)}
          >
            {t("WIKI.LINK_FEEDBACK")}
          </Button>
          <Button size="large" onClick={() => navigate(ROUTES.EVENTS.PATH)}>
            {t("WIKI.LINK_EVENTS")}
          </Button>
        </div>
      </section>
    </div>
  );
}

export default Wiki;
