import {
  Typography,
  Row,
  Col,
  Button,
  Card,
  Breadcrumb,
  Space,
  Flex,
} from "antd";
import {
  BookOutlined,
  ClockCircleOutlined,
  ControlOutlined,
  GlobalOutlined,
  SettingOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getUserSelector } from "@/store/users";
import laptop from "@/assets/img/laptop.png";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/const";

import "./sass/user-support.scss";

const ADVANTAGES = [
  {
    icon: <ClockCircleOutlined />,
    titleKey: "USER_SUPPORT.CONVENIENCE",
    textKey: "USER_SUPPORT.ONLINE_REGISTRATION",
  },
  {
    icon: <ControlOutlined />,
    titleKey: "USER_SUPPORT.CONTROL",
    textKey: "USER_SUPPORT.EASY_CONTROL",
  },
  {
    icon: <GlobalOutlined />,
    titleKey: "USER_SUPPORT.COVERAGE",
    textKey: "USER_SUPPORT.EASY_ACCESS",
  },
  {
    icon: <SettingOutlined />,
    titleKey: "USER_SUPPORT.FLEXIBILITY",
    textKey: "USER_SUPPORT.CUSTOMIZATION_FOR_TOURNAMENT_NEEDS",
  },
  {
    icon: <FileTextOutlined />,
    titleKey: "USER_SUPPORT.REPORTING",
    textKey: "USER_SUPPORT.AUTO_GENERATION",
  },
];

function AboutProgram() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useSelector(getUserSelector);

  const breadcrumbItems = [
    { title: t("EVENTS.EVENTS"), href: ROUTES.EVENTS.PATH },
    { title: t("USER_SUPPORT.ABOUT_SITE") },
  ];

  return (
    <div className="user-support">
      <Breadcrumb
        items={breadcrumbItems}
        className="user-support__breadcrumb"
      />
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={12}
        className="user-support__header"
      >
        {/* marginTop: 0 — иначе antd добавляет 0.83em и заголовок
            оказывается ниже кнопки «Авторизоваться» */}
        <Typography.Title
          level={2}
          style={{ marginTop: 0, marginBottom: 0 }}
        >
          {t("USER_SUPPORT.ABOUT_SITE")}
        </Typography.Title>
        {!user.data && (
          <Button
            type="primary"
            onClick={() => navigate(ROUTES.AUTHORIZATION.PATH)}
          >
            {t("COMMON.LOGIN")}
          </Button>
        )}
      </Flex>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card className="user-support__about__intro-card">
            <Typography.Paragraph className="user-support__about__text">
              <Typography.Text
                strong
                className="user-support__about__text__blue"
              >
                {t("USER_SUPPORT.RESURS")}
              </Typography.Text>
              {" — "}
              {t("USER_SUPPORT.RESURS_IS")}
            </Typography.Paragraph>
            {/* Руководство пользователя → пошаговый WIKI (/wiki) */}
            <Button
              type="primary"
              icon={<BookOutlined />}
              onClick={() => navigate(ROUTES.WIKI.PATH)}
            >
              {t("WIKI.OPEN_BUTTON")}
            </Button>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <div className="user-support__about__hero">
            <img
              src={laptop}
              alt={t("USER_SUPPORT.ABOUT_SITE")}
              className="user-support__about__hero-img"
            />
          </div>
        </Col>
      </Row>

      <Typography.Title
        level={3}
        className="user-support__about__advantages-title"
      >
        {t("USER_SUPPORT.ADVANTAGES")}
      </Typography.Title>
      <Row gutter={[16, 16]}>
        {ADVANTAGES.map((advantage) => (
          <Col xs={24} sm={12} lg={8} key={advantage.titleKey}>
            <Card size="small" className="user-support__about__adv-card">
              <Space align="start" size={12}>
                <span className="user-support__about__adv-icon">
                  {advantage.icon}
                </span>
                <div className="user-support__about__adv-body">
                  <Typography.Text strong>
                    {t(advantage.titleKey)}
                  </Typography.Text>
                  <Typography.Paragraph
                    type="secondary"
                    className="user-support__about__adv-text"
                  >
                    {t(advantage.textKey)}
                  </Typography.Paragraph>
                </div>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default AboutProgram;
