import React, { useEffect, useRef, useState } from "react";
import { FloatButton, Tooltip } from "antd";
import {
  ArrowLeftOutlined,
  BookOutlined,
  CommentOutlined,
  EllipsisOutlined,
  FileProtectOutlined,
  FileTextOutlined,
  MoonOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  SunOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CustomTelegramIcon from "@/components/socialLink/CustomTelegramIcon";
import { LANGUAGES, ROUTES, TELEGRAM_LINK } from "@/const";
import { selectCurrentLanguage } from "@/store/languages";
import { changeLanguageAsync } from "@/store/languages";

const VIEWS = {
  ROOT: "root",
  SUPPORT: "support",
  SETTINGS: "settings",
};

// Все плавающие кнопки спрятаны в одну кнопку-многоточие: клик
// раскрывает группу (вопрос / Telegram / настройки), а «вопрос» и
// «настройки» уводят в своё подменю с кнопкой «назад».
function FloatMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const language = useSelector(selectCurrentLanguage);

  const [isOpen, setOpen] = useState(false);
  const [view, setView] = useState(VIEWS.ROOT);
  const [theme, setTheme] = useState("light");
  const groupRef = useRef(null);

  const close = () => {
    setOpen(false);
    setView(VIEWS.ROOT);
  };

  const openView = (nextView) => (event) => {
    event.stopPropagation();
    setView(nextView);
  };

  // клик по дочерней кнопке не должен закрывать/переключать группу
  const stopPropagation = (event) => event.stopPropagation();

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme) {
      setTheme(storedTheme);
    }

    const handleClickOutside = (event) => {
      if (groupRef.current && !groupRef.current.contains(event.target)) {
        close();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.className = theme === "light" ? "" : "dark-theme";
    localStorage.setItem("theme", theme);
    window.dispatchEvent(new Event("themeChange"));
  }, [theme]);

  const toggleLanguage = () => {
    const newLanguage = language === LANGUAGES.RU ? LANGUAGES.BY : LANGUAGES.RU;
    dispatch(changeLanguageAsync(newLanguage));
  };

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  const navigateTo = (path) => (event) => {
    event.stopPropagation();
    navigate(path);
    close();
  };

  const renderRoot = () => (
    <>
      <Tooltip placement="left" title={t("COMMON.MENU_HELP")}>
        <FloatButton
          icon={<QuestionCircleOutlined />}
          onClick={openView(VIEWS.SUPPORT)}
        />
      </Tooltip>
      <Tooltip placement="left" title="Telegram">
        <FloatButton
          icon={<CustomTelegramIcon />}
          onClick={(event) => {
            stopPropagation(event);
            window.open(TELEGRAM_LINK, "_blank");
          }}
        />
      </Tooltip>
      <Tooltip placement="left" title={t("COMMON.SETTINGS")}>
        <FloatButton
          icon={<SettingOutlined />}
          onClick={openView(VIEWS.SETTINGS)}
        />
      </Tooltip>
    </>
  );

  const renderBackButton = (title) => (
    <Tooltip placement="left" title={title}>
      <FloatButton
        icon={<ArrowLeftOutlined />}
        onClick={(event) => {
          event.stopPropagation();
          setView(VIEWS.ROOT);
        }}
      />
    </Tooltip>
  );

  const renderSupport = () => (
    <>
      {renderBackButton(t("COMMON.BACK"))}
      <Tooltip placement="left" title={t("WIKI.TITLE")}>
        <FloatButton
          icon={<BookOutlined />}
          onClick={navigateTo(ROUTES.WIKI.PATH)}
        />
      </Tooltip>
      <Tooltip placement="left" title={t("USER_SUPPORT.ABOUT_SITE")}>
        <FloatButton
          icon={<FileTextOutlined />}
          onClick={navigateTo(ROUTES.ABOUT_PROGRAM.PATH)}
        />
      </Tooltip>
      <Tooltip placement="left" title={t("USER_SUPPORT.FEEDBACK")}>
        <FloatButton
          icon={<CommentOutlined />}
          onClick={navigateTo(ROUTES.FEEDBACK.PATH)}
        />
      </Tooltip>
      <Tooltip placement="left" title={t("LEGAL.PAGE_TITLE")}>
        <FloatButton
          icon={<FileProtectOutlined />}
          onClick={navigateTo(ROUTES.LEGAL_DOCUMENTS.PATH)}
        />
      </Tooltip>
    </>
  );

  const renderSettings = () => (
    <>
      {renderBackButton(t("COMMON.BACK"))}
      <Tooltip placement="left" title={t("COMMON.THEME")}>
        <FloatButton
          icon={theme === "light" ? <MoonOutlined /> : <SunOutlined />}
          onClick={(event) => {
            event.stopPropagation();
            toggleTheme();
          }}
        />
      </Tooltip>
      <FloatButton
        description={t("COMMON.LANGUAGE")}
        onClick={(event) => {
          event.stopPropagation();
          toggleLanguage();
        }}
      />
    </>
  );

  return (
    <div ref={groupRef}>
      <FloatButton.Group
        style={{ insetInlineEnd: 10 }}
        open={isOpen}
        trigger="click"
        onClick={() => {
          setOpen((value) => !value);
          setView(VIEWS.ROOT);
        }}
        icon={<EllipsisOutlined />}
        tooltip={t("COMMON.MORE")}
      >
        {view === VIEWS.ROOT && renderRoot()}
        {view === VIEWS.SUPPORT && renderSupport()}
        {view === VIEWS.SETTINGS && renderSettings()}
      </FloatButton.Group>
    </div>
  );
}

export default FloatMenu;
