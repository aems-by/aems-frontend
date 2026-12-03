import { EventEmitter } from "events";
import {
  BugFilled,
  CodeOutlined,
  CrownOutlined,
  HeartOutlined,
  MehOutlined,
  SafetyCertificateOutlined,
  StarFilled,
  TeamOutlined,
  TrophyFilled,
} from "@ant-design/icons";
import BronzeMedal from "@/assets/img/bronze-medal.png";
import GoldMedal from "@/assets/img/gold-medal.png";
import SilverMedal from "@/assets/img/silver-medal.png";
import NoData from "@/components/noData/NoData";

export const SITE_URL = "https://aems.by";

export const Roles = {
  ADMIN: "admin",
  JUDGE: "judge",
  SPECIALIST: "specialist",
};

// служебные бейджи участника (иконка после отчества на карточке).
// Ставит и видит только администратор с адресом полного доступа
export const ParticipantBadges = [
  { value: "bug", icon: <BugFilled />, labelKey: "PARTICIPANTS.BADGE_BUG" },
  { value: "team", icon: <TeamOutlined />, labelKey: "PARTICIPANTS.BADGE_TEAM" },
  { value: "code", icon: <CodeOutlined />, labelKey: "PARTICIPANTS.BADGE_CODE" },
  {
    value: "heart",
    icon: <HeartOutlined />,
    labelKey: "PARTICIPANTS.BADGE_HEART",
  },
  {
    value: "security",
    icon: <SafetyCertificateOutlined />,
    labelKey: "PARTICIPANTS.BADGE_SECURITY",
  },
  {
    value: "lead",
    icon: <CrownOutlined />,
    labelKey: "PARTICIPANTS.BADGE_LEAD",
  },
  {
    value: "trophy",
    icon: <TrophyFilled />,
    labelKey: "PARTICIPANTS.BADGE_TROPHY",
  },
  {
    value: "star",
    icon: <StarFilled />,
    labelKey: "PARTICIPANTS.BADGE_STAR",
  },
  {
    value: "meh",
    icon: <MehOutlined />,
    labelKey: "PARTICIPANTS.BADGE_MEH",
  },
];

export const getParticipantBadge = (value) =>
  ParticipantBadges.find((badge) => badge.value === value) || null;

// бейджи участника/профиля: массив значений → массив описаний с иконками
export const getParticipantBadges = (values) =>
  (Array.isArray(values) ? values : [])
    .map((value) => ParticipantBadges.find((badge) => badge.value === value))
    .filter(Boolean);

export const FILE_UPLOADING = {
  UPLOADING: "uploading",
  DONE: "done",
  ERROR: "error",
  UPLOAD: {
    action: "https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload",
  },
};

export const ROLE_FILTERS = [
  {
    text: "COMMON.ADMIN",
    value: "admin",
  },
  {
    text: "COMMON.JUDGE",
    value: "judge",
  },
  {
    text: "COMMON.MANAGER",
    value: "specialist",
  },
];

export const NOMINATIONS = {
  TIME: "time",
  GROUP: "group",
  CRITERIA: "criteria",
  OLYMPIC: "olympic",
};

export const NOMINATION_TYPES = {
  CRITERIA: "NOMINATION_TYPES.CRITERIA",
  TIME: "NOMINATION_TYPES.TIME",
  OLYMPIC: "NOMINATION_TYPES.PLAYOFF",
  GROUP: "NOMINATION_TYPES.GROUP",
};

export const RESPONSE_STATUS = {
  STATUS_OK: 200,
  STATUS_300: 300,
  STATUS_UNAUTHORIZED: 401,
  STATUS_FORBIDDEN: 403,
  STATUS_NOTFOUND: 404,
  STATUS_CONFLICT: 409,
};

export const ROUTES = {
  NOT_FOUND: { TITLE: "404", PATH: "*" },
  UNAUTHORIZED: { TITLE: "401", PATH: "/401" },
  FORBIDDEN: { TITLE: "403", PATH: "/403" },
  AUTHORIZATION: { TITLE: "COMMON.AUTH", PATH: "/" },
  FIRST_AUTHORIZATION: { TITLE: "COMMON.AUTH", PATH: "/auth/first_login" },
  RESET_PASSWORD: {
    TITLE: "COMMON.PASSWORD_RECOVERY",
    PATH: "/reset_password",
  },
  VERIFY_EMAIL: { TITLE: "VERIFICATION.TITLE", PATH: "/verify-email" },
  PENDING_APPROVAL: {
    TITLE: "PENDING_APPROVAL.TITLE",
    PATH: "/pending-approval",
  },
  LOGOUT: { TITLE: "COMMON.LOGOUT", PATH: "/logout" },
  PARTICIPANTS: {
    TITLE: "COMMON.PARTICIPANT_MANAGEMENT",
    PATH: "/participants",
  },
  PARTICIPANT_INFORMATION: {
    TITLE: "PARTICIPANTS.CARD_OF_PARTICIPANT",
    PATH: (participantID) => `/participants/${participantID}`,
  },
  USERS_CONTROL: { TITLE: "COMMON.USER_MANAGEMENT", PATH: "/users" },
  // публичные профили — отдельный раздел (только полный доступ по IP)
  PUBLIC_PROFILES: {
    TITLE: "PUBLIC_PROFILES.MENU_TITLE",
    PATH: "/public-profiles",
  },
  USER_SETTINGS: {
    TITLE: "USER_SETTINGS.USER_SETTINGS",
    PATH: "/settings",
  },
  CHECK_CERTIFICATE: {
    TITLE: "Проверка сертификата",
    PATH: "/events/check-certificate",
  },
  // проверка статуса заявки на мероприятие (публичная, без входа)
  CHECK_REGISTRATION: {
    TITLE: "CHECK_REGISTRATION.TITLE",
    PATH: "/events/check-registration",
  },
  ABOUT_PROGRAM: {
    TITLE: "USER_SUPPORT.ABOUT_SITE",
    PATH: "/about",
  },
  AGREEMENT: { TITLE: "LEGAL.USER_AGREEMENT_TITLE", PATH: "/agreement" },
  PERSONAL_DATA: {
    TITLE: "LEGAL.PERSONAL_DATA_TITLE",
    PATH: "/personal-data",
  },
  LEGAL_DOCUMENTS: { TITLE: "LEGAL.PAGE_TITLE", PATH: "/legal" },
  // открытая документация API и вебхуков (публичная, без входа)
  API_DOCS: { TITLE: "API_DOCS.TITLE", PATH: "/api-docs" },
  // пошаговое руководство для участников и организаторов (публичное)
  WIKI: { TITLE: "WIKI.TITLE", PATH: "/wiki" },
  FEEDBACK: { TITLE: "USER_SUPPORT.FEEDBACK", PATH: "/feedback" },
  APPEALS: { TITLE: "APPEALS.TITLE", PATH: "/appeals" },
  APPEALS_MANAGE: { TITLE: "APPEALS.MANAGE_TITLE", PATH: "/appeals/manage" },
  EVENTS: { TITLE: "EVENTS.EVENTS", PATH: "/events" },
  EVENTS_DESCRIPTION: {
    TITLE: "EVENTS.EVENT_DESCRIPTION",
    PATH: (eventID) => `/events/${eventID}`,
  },
  EVENTS_REGISTRATION: {
    TITLE: "EVENTS.PARTICIPANT_REGISTRATION",
    PATH: (eventID) => `/events/${eventID}/registration`,
  },
  // публичная форма регистрации гостя на мероприятие (без компетенций)
  EVENTS_REGISTER: {
    TITLE: "EVENTS.REGISTER_TO_EVENT",
    PATH: (eventID) => `/events/${eventID}/register`,
  },
  JUDGMENT: {
    TITLE: "COMMON.EVENT_MANAGEMENT",
    PATH: "/judgment/events",
  },
  ANALYTICS: {
    TITLE: "ANALYTICS.TITLE",
    PATH: "/analytics",
  },
  JUDGMENT_CREATE: {
    TITLE: "EVENTS.CREATE_EVENT",
    PATH: "/judgment/events/create",
  },
  JUDGMENT_CREATE_TEST: {
    TITLE: "EVENTS.CREATE_EVENT",
    PATH: "/judgment/events/create/test",
  },
  JUDGMENT_EVENT_SETTINGS: {
    TITLE: "COMMON.EDIT",
    PATH: (eventID) => `/judgment/events/${eventID}/settings`,
  },
  // заявки на мероприятие (событие без компетенций) — страница создателя
  JUDGMENT_EVENT_REGISTRATIONS: {
    TITLE: "EVENTS.REGISTRATIONS",
    PATH: (eventID) => `/judgment/events/${eventID}/registrations`,
  },
  JUDGMENT_GROUP_STAGE: {
    TITLE: "NOMINATION_TYPES.GROUP",
    PATH: (event_id, nomination_id) =>
      `/judgment/events/${event_id}/${nomination_id}/group-stage`,
  },
  JUDGMENT_PLAYOFF_STAGE: {
    TITLE: "NOMINATION_TYPES.PLAYOFF",
    PATH: (event_id, nomination_id) =>
      `/judgment/events/${event_id}/${nomination_id}/play-off`,
  },
  JUDGMENT_TIME_MATCHES: {
    TITLE: "NOMINATION_TYPES.TIME",
    PATH: (event_id, nomination_id) =>
      `/judgment/events/${event_id}/${nomination_id}/time-matches`,
  },
  JUDGMENT_CRITERIA: {
    TITLE: "NOMINATION_TYPES.CRITERIA",
    PATH: (event_id, nomination_id) =>
      `/judgment/events/${event_id}/${nomination_id}/criteria`,
  },
};

export const ROUTER_ROUTES = {
  NOT_FOUND: "*",
  UNAUTHORIZED: "/401",
  FORBIDDEN: "/403",
  FIRST_AUTHORIZATION: "/auth/first_login",
  EMAIL_VERIFICATION: "/email_verification",
  VERIFY_EMAIL: "/verify-email",
  PENDING_APPROVAL: "/pending-approval",
  RESET_PASSWORD: "/reset_password",
  ROOT: "/",
  LOGOUT: "logout",
  ADMIN_PANEL: "",
  PARTICIPANTS: "participants",
  PARTICIPANT_INFORMATION: ":participantID",
  USERS_CONTROL: "users",
  // публичные профили: список, создание и редактор
  PUBLIC_PROFILES: "public-profiles",
  PUBLIC_PROFILE_CREATE: "new",
  PUBLIC_PROFILE_ITEM: ":profileId",
  USER_SETTINGS: "settings",
  ABOUT_PROGRAM: "about",
  AGREEMENT: "agreement",
  PERSONAL_DATA: "personal-data",
  LEGAL_DOCUMENTS: "legal",
  API_DOCS: "api-docs",
  WIKI: "wiki",
  FEEDBACK: "feedback",
  APPEALS: "appeals",
  APPEALS_MANAGE: "appeals/manage",
  EVENTS: "events",
  EVENT: "event",
  EVENTS_DESCRIPTION: ":eventID",
  EVENTS_REGISTRATION: ":eventID/registration",
  EVENTS_REGISTER: ":eventID/register",
  EVENTS_CHECK_CERTIFICATE: "check-certificate",
  EVENTS_CHECK_REGISTRATION: "check-registration",
  JUDGMENT: "judgment/events",
  ANALYTICS: "analytics",
  JUDGMENT_CREATE: "create",
  JUDGMENT_CREATE_TEST: "create/test",
  JUDGMENT_EVENT_SETTINGS: ":eventID/settings",
  JUDGMENT_EVENT_REGISTRATIONS: ":eventID/registrations",
  JUDGMENT_GROUP_STAGE: ":eventId/:nominationId/group-stage",
  JUDGMENT_PLAYOFF_STAGE: ":eventId/:nominationId/play-off",
  JUDGMENT_TIME_MATCHES: ":eventId/:nominationId/time-matches",
  JUDGMENT_CRITERIA: ":eventId/:nominationId/criteria",
  // публичный профиль участника: aems.by/{slug}
  PUBLIC_PROFILE: ":slug",
};

export const EventFilters = {
  REPUBLIC: "republic",
  REGION: "region",
  DISTRICT: "district",
  TOWN: "town",
  OTHER: "other",
};

export const tableLocale = {
  triggerDesc: "TABLE_LOCALE.TRIGGERDESC",
  triggerAsc: "TABLE_LOCALE.TRIGGERASC",
  cancelSort: "TABLE_LOCALE.CANCELSORT",
  filterReset: "TABLE_LOCALE.FILTERRESET",
  filterConfirm: "TABLE_LOCALE.FILTERCONFIRM",
  emptyText: <NoData />,
};

export const paginationLocale = {
  items_per_page: "PAGINATION.ITEMS_PER_PAGE",
  jump_to: "PAGINATION.JUMP_TO",
  jump_to_confirm: "PAGINATION.JUMP_TO_CONFIRM",
  page: "PAGINATION.PAGE",
  prev_page: "PAGINATION.PREV_PAGE",
  next_page: "PAGINATION.NEXT_PAGE",
  prev_5: "PAGINATION.PREV_5",
  next_5: "PAGINATION.NEXT_5",
  prev_3: "PAGINATION.PREV_3",
  next_3: "PAGINATION.NEXT_3",
};

export const calendarLocale = {
  lang: {
    locale: "ru_RU",
    placeholder: "DATE_TIME.PLACEHOLDER",
    rangePlaceholder: ["DATE_TIME.BEGIN", "DATE_TIME.END"],
    today: "DATE_TIME.TODAY",
    now: "DATE_TIME.NOW",
    backToToday: "DATE_TIME.BACKTOTODAY",
    ok: "DATE_TIME.OK",
    clear: "DATE_TIME.CLEAR",
    month: "DATE_TIME.MONTH",
    year: "DATE_TIME.YEAR",
    timeSelect: "DATE_TIME.TIMESELECT",
    dateSelect: "DATE_TIME.DATESELECT",
    monthSelect: "DATE_TIME.MONTHSELECT",
    yearSelect: "DATE_TIME.YEARSELECT",
    decadeSelect: "DATE_TIME.DECADESELECT",
    previousMonth: "DATE_TIME.PREVIOUSMONTH",
    nextMonth: "DATE_TIME.NEXTMONTH",
    previousYear: "DATE_TIME.PREVIOUSYEAR",
    nextYear: "DATE_TIME.NEXTYEAR",
    previousDecade: "DATE_TIME.PREVIOUSDECADE",
    nextDecade: "DATE_TIME.NEXTDECADE",
    previousCentury: "DATE_TIME.PREVIOUSCENTURY",
    nextCentury: "DATE_TIME.NEXTCENTURY",
    shortWeekDays: [
      "SHORT_WEEK_DAYS.SUN",
      "SHORT_WEEK_DAYS.MON",
      "SHORT_WEEK_DAYS.TUE",
      "SHORT_WEEK_DAYS.WED",
      "SHORT_WEEK_DAYS.THU",
      "SHORT_WEEK_DAYS.FRI",
      "SHORT_WEEK_DAYS.SAT",
    ],
    shortMonths: [
      "MONTHS.JANUARY",
      "MONTHS.FEBRUARY",
      "MONTHS.MARCH",
      "MONTHS.APRIL",
      "MONTHS.MAY",
      "MONTHS.JUNE",
      "MONTHS.JULY",
      "MONTHS.AUGUST",
      "MONTHS.SEPTEMBER",
      "MONTHS.OCTOBER",
      "MONTHS.NOVEMBER",
      "MONTHS.DECEMBER",
    ],
  },
  timePickerLocale: {
    placeholder: "DATE_TIME.CHOOSE_TIME",
  },
};

export const Locale = {
  lang: {
    locale: "ru_RU",
    yearFormat: "YYYY",
    dateFormat: "M/D/YYYY",
    dayFormat: "D",
    dateTimeFormat: "M/D/YYYY HH:mm:ss",
    timeFormat: "HH:mm",
    monthFormat: "MMMM",
    monthBeforeYear: true,
  },
  roles: {
    admin: "COMMON.ADMIN",
    judge: "COMMON.JUDGE",
    specialist: "COMMON.MANAGER",
  },
  eventFilters: {
    [EventFilters.REPUBLIC]: "EVENT_LEVELS.REPUBLIC",
    [EventFilters.REGION]: "EVENT_LEVELS.REGION",
    [EventFilters.DISTRICT]: "EVENT_LEVELS.DISTRICT",
    [EventFilters.TOWN]: "EVENT_LEVELS.TOWN",
    [EventFilters.OTHER]: "EVENT_LEVELS.OTHER",
  },
  dateFormat: "DD.MM.YYYY",
  dateTimeFormat: "DD.MM.YYYY HH:mm",
  weekFormat: "YYYY-wo",
  monthFormat: "YYYY-MM",
};

export const yaShareLink = "https://yastatic.net/share2/share.js";
export const defaultTime = "00:00.000";

export const defaultFormat = "mm:ss.SSS";
export const extendedDateFormat = "DD MMMM YYYY";

export const TimeMatchEvents = {
  UPDATE_TABLE_DATA: "updateTableData",
};

export const TabsButtonEvents = {
  ON_CLICK: "onClick",
};

export const ModalType = { ADD: "add", EDIT: "edit" };

export const timeMatchEventEmitter = new EventEmitter();
export const tabsButtonEventEmitter = new EventEmitter();

export const supportMail = "info@aems.by";

// email, ожидающий ввода одноразового кода подтверждения (регистрация)
export const PENDING_VERIFICATION_EMAIL_KEY = "pending_verification_email";

// Локальные файлы (кладутся в championships-backend-dev/static/files/).
// Пока файлов нет — ссылки будут отдавать 404.
export const userGuide = "/user_guide.pdf";
export const cookiesPolicy = "/legal?tab=cookies";
export const participantsTemplate = "/backend/static/files/participants_template.xlsx";

// система обращений: получатель только организатор мероприятия;
// связь с администрацией портала — по почте info@aems.by
export const APPEAL_RECIPIENTS = {
  ADMIN: "admin",
  EVENT: "event",
};

export const APPEAL_STATUS = {
  NEW: "new",
  ANSWERED: "answered",
  CLOSED: "closed",
};

// темы обращений организатору мероприятия (последняя — «Другая тема»)
export const APPEAL_TOPIC_OTHER = "APPEALS.TOPIC_OTHER";
export const APPEAL_TOPICS = {
  [APPEAL_RECIPIENTS.EVENT]: [
    "APPEALS.TOPIC_PARTICIPANTS",
    "APPEALS.TOPIC_RESULTS",
    "APPEALS.TOPIC_ORGANISATION",
    APPEAL_TOPIC_OTHER,
  ],
};

export const eventFilterOptions = Object.entries(EventFilters).map(
  ([key, value]) => ({
    label: Locale.eventFilters[value],
    value: EventFilters[key],
  })
);

export const defaultEventFilterOptions = Object.values(EventFilters);

export const LANGUAGES = {
  RU: "ru",
  BY: "by",
};

export const ANTD_INPUT_FIELD_STATUSES = {
  DEFAULT: null,
  ERROR: "error",
  WARNING: "warning",
};

export const STATUS_OF_EVENT = {
  SUCCESS: "success",
  FAILED: "failed",
  REMOVED: "removed",
};

export const MAX_TEXTAREA_LENGTH = 3000;

export const TELEGRAM_LINK = "https://t.me/championshipsby";

export const medals = [GoldMedal, SilverMedal, BronzeMedal];

export const RESULTS_EDITABILITY_MINUTES = 15;

export const PHOTO_FILE_PATH = `/backend/static/images/events/`;

// env
export const API_URL = process.env.REACT_APP_API_URL;
export const PUBLIC_KEY = process.env.REACT_APP_PUBLIC_KEY;
// Cloudflare Turnstile (sitekey публичный, секретный — на бэкенде в .env)
export const TURNSTILE_SITEKEY = "0x4AAAAAAGMM29GzFoNazC0z";
