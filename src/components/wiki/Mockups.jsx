import {
  CalendarOutlined,
  CheckOutlined,
  CodeOutlined,
  CrownOutlined,
  MailOutlined,
  MoonOutlined,
  PlusOutlined,
  SearchOutlined,
  StarOutlined,
  SunOutlined,
} from "@ant-design/icons";

// Декоративные wireframe-макеты экранов для шагов WIKI.
// Без текста (только адреса страниц) — читаются как уменьшенные копии
// интерфейса и одинаково понятны на русском и белорусском.

function Frame({ url, children }) {
  return (
    <div className="mk">
      <div className="mk__bar">
        <i className="mk__dot" />
        <i className="mk__dot" />
        <i className="mk__dot" />
        <span className="mk__url">{url}</span>
      </div>
      <div className="mk__screen">{children}</div>
    </div>
  );
}

const Line = ({ w = "100%", short = false }) => (
  <span
    className={`mk__line${short ? " mk__line--short" : ""}`}
    style={{ width: w }}
  />
);

// ── участник: вход по коду ───────────────────────────────────
function AuthMockup() {
  return (
    <Frame url="aems.by">
      <div className="mk__col mk__col--center">
        <span className="mk__logo-dot" />
        <Line w="55%" />
        <span className="mk__field" />
        <div className="mk__row mk__row--center">
          <span className="mk__code" />
          <span className="mk__code" />
          <span className="mk__code" />
          <span className="mk__code" />
        </div>
        <span className="mk__btn mk__btn--primary" />
      </div>
    </Frame>
  );
}

// ── переключатель темы ───────────────────────────────────────
function ThemeMockup() {
  return (
    <Frame url="aems.by">
      <div className="mk__row mk__row--center mk__gap">
        <span className="mk__theme mk__theme--light">
          <SunOutlined />
        </span>
        <span className="mk__theme mk__theme--dark">
          <MoonOutlined />
        </span>
      </div>
      <div className="mk__row mk__row--center mk__gap">
        <span className="mk__pill mk__pill--active" />
        <span className="mk__pill" />
      </div>
    </Frame>
  );
}

// ── каталог мероприятий ──────────────────────────────────────
function CatalogMockup() {
  return (
    <Frame url="aems.by/events">
      <div className="mk__search">
        <SearchOutlined />
        <Line w="60%" />
      </div>
      <div className="mk__grid">
        <div className="mk__ev">
          <span className="mk__ev-img" />
          <Line w="85%" />
          <Line w="55%" short />
          <span className="mk__badge mk__badge--green" />
        </div>
        <div className="mk__ev">
          <span className="mk__ev-img mk__ev-img--alt" />
          <Line w="75%" />
          <Line w="60%" short />
          <span className="mk__badge mk__badge--orange" />
        </div>
      </div>
    </Frame>
  );
}

// ── форма регистрации ────────────────────────────────────────
function FormMockup() {
  return (
    <Frame url="aems.by/event/…">
      <Line w="45%" />
      <span className="mk__field" />
      <span className="mk__field" />
      <div className="mk__row">
        <span className="mk__field mk__field--half" />
        <span className="mk__field mk__field--half" />
      </div>
      <span className="mk__btn mk__btn--primary" />
    </Frame>
  );
}

// ── статус заявки: таймлайн ──────────────────────────────────
function StatusMockup() {
  return (
    <Frame url="aems.by/check-registration">
      <span className="mk__badge mk__badge--blue" />
      <div className="mk__tl">
        <div className="mk__tl-step is-done">
          <i className="mk__tl-dot">
            <CheckOutlined />
          </i>
          <Line w="70%" />
        </div>
        <div className="mk__tl-step is-active">
          <i className="mk__tl-dot" />
          <Line w="55%" />
        </div>
        <div className="mk__tl-step">
          <i className="mk__tl-dot" />
          <Line w="65%" />
        </div>
      </div>
    </Frame>
  );
}

// ── проверка регистрации/сертификата ─────────────────────────
function CheckMockup() {
  return (
    <Frame url="aems.by/check-certificate">
      <div className="mk__search">
        <SearchOutlined />
        <Line w="50%" />
        <span className="mk__btn mk__btn--primary mk__btn--sm" />
      </div>
      <div className="mk__result">
        <span className="mk__avatar" />
        <div className="mk__col">
          <Line w="70%" />
          <Line w="45%" short />
        </div>
        <span className="mk__badge mk__badge--green" />
      </div>
    </Frame>
  );
}

// ── переписка с организатором ────────────────────────────────
function ChatMockup() {
  return (
    <Frame url="aems.by/event/…">
      <span className="mk__bubble mk__bubble--in" />
      <span className="mk__bubble mk__bubble--in mk__bubble--short" />
      <span className="mk__bubble mk__bubble--out" />
      <div className="mk__search mk__search--bottom">
        <Line w="70%" />
        <span className="mk__btn mk__btn--primary mk__btn--sm" />
      </div>
    </Frame>
  );
}

// ── письмо на почту ──────────────────────────────────────────
function MailMockup() {
  return (
    <Frame url="mail.aems.by">
      <div className="mk__col mk__col--center">
        <span className="mk__icon-circle mk__icon-circle--blue">
          <MailOutlined />
        </span>
        <Line w="65%" />
        <Line w="40%" short />
        <span className="mk__badge mk__badge--green" />
      </div>
    </Frame>
  );
}

// ── сертификат ───────────────────────────────────────────────
function CertificateMockup() {
  return (
    <Frame url="aems.by/check-certificate">
      <div className="mk__cert">
        <div className="mk__col">
          <Line w="80%" />
          <Line w="55%" short />
          <Line w="65%" />
        </div>
        <span className="mk__seal">
          <StarOutlined />
        </span>
      </div>
    </Frame>
  );
}

// ── модальное окно создания мероприятия ──────────────────────
function CreateMockup() {
  return (
    <Frame url="aems.by/manage-events">
      <div className="mk__modal">
        <span className="mk__field" />
        <span className="mk__field" />
        <div className="mk__row">
          <span className="mk__field mk__field--half" />
          <span className="mk__field mk__field--half" />
        </div>
        <span className="mk__btn mk__btn--primary" />
      </div>
    </Frame>
  );
}

// ── выбор типа мероприятия ───────────────────────────────────
function TypeMockup() {
  return (
    <Frame url="aems.by/manage-events">
      <div className="mk__grid mk__grid--two">
        <div className="mk__type is-selected">
          <span className="mk__icon-circle mk__icon-circle--blue">
            <CrownOutlined />
          </span>
          <Line w="80%" />
          <Line w="55%" short />
        </div>
        <div className="mk__type">
          <span className="mk__icon-circle">
            <CalendarOutlined />
          </span>
          <Line w="75%" />
          <Line w="60%" short />
        </div>
      </div>
    </Frame>
  );
}

// ── даты ─────────────────────────────────────────────────────
function DatesMockup() {
  return (
    <Frame url="aems.by/manage-events">
      <div className="mk__date-row">
        <Line w="35%" />
        <span className="mk__date-pill">
          <CalendarOutlined />
        </span>
      </div>
      <div className="mk__date-row">
        <Line w="45%" />
        <span className="mk__date-pill">
          <CalendarOutlined />
        </span>
      </div>
      <span className="mk__badge mk__badge--green" />
    </Frame>
  );
}

// ── номинации ────────────────────────────────────────────────
function NominationsMockup() {
  return (
    <Frame url="aems.by/manage-events">
      <div className="mk__row mk__wrap">
        <span className="mk__chip" />
        <span className="mk__chip" />
        <span className="mk__chip mk__chip--muted" />
      </div>
      <div className="mk__add-box">
        <PlusOutlined />
      </div>
    </Frame>
  );
}

// ── публикация ───────────────────────────────────────────────
function PublishMockup() {
  return (
    <Frame url="aems.by/manage-events">
      <div className="mk__publish-row">
        <Line w="40%" />
        <span className="mk__switch is-on">
          <i />
        </span>
      </div>
      <div className="mk__ev mk__ev--wide">
        <span className="mk__ev-img" />
        <div className="mk__col">
          <Line w="80%" />
          <Line w="50%" short />
        </div>
        <span className="mk__badge mk__badge--green" />
      </div>
    </Frame>
  );
}

// ── приём заявок ─────────────────────────────────────────────
function ApplicationsMockup() {
  const row = (badge) => (
    <div className="mk__app-row">
      <span className="mk__avatar" />
      <div className="mk__col">
        <Line w="65%" />
        <Line w="40%" short />
      </div>
      <span className={`mk__badge mk__badge--${badge}`} />
      <span className="mk__act mk__act--yes">
        <CheckOutlined />
      </span>
      <span className="mk__act mk__act--no">×</span>
    </div>
  );
  return (
    <Frame url="aems.by/event-applications">
      {row("blue")}
      {row("orange")}
      {row("green")}
    </Frame>
  );
}

// ── управление участниками ───────────────────────────────────
function ParticipantsMockup() {
  return (
    <Frame url="aems.by/manage-participants">
      <div className="mk__app-row">
        <span className="mk__avatar" />
        <div className="mk__col">
          <Line w="70%" />
          <Line w="45%" short />
        </div>
        <span className="mk__badge mk__badge--green" />
      </div>
      <div className="mk__app-row">
        <span className="mk__avatar mk__avatar--alt" />
        <div className="mk__col">
          <Line w="60%" />
          <Line w="50%" short />
        </div>
        <span className="mk__badge mk__badge--orange" />
      </div>
      <div className="mk__app-row">
        <span className="mk__avatar" />
        <div className="mk__col">
          <Line w="75%" />
          <Line w="40%" short />
        </div>
        <span className="mk__badge mk__badge--green" />
      </div>
    </Frame>
  );
}

// ── роли команды ─────────────────────────────────────────────
function RolesMockup() {
  return (
    <Frame url="aems.by/manage-users">
      <div className="mk__grid mk__grid--two">
        <div className="mk__type">
          <span className="mk__icon-circle mk__icon-circle--orange">
            <CrownOutlined />
          </span>
          <Line w="70%" />
        </div>
        <div className="mk__type">
          <span className="mk__icon-circle mk__icon-circle--blue">
            <CheckOutlined />
          </span>
          <Line w="70%" />
        </div>
      </div>
    </Frame>
  );
}

// ── API ──────────────────────────────────────────────────────
function ApiMockup() {
  return (
    <Frame url="aems.by/api-docs">
      <div className="mk__code-block">
        <div className="mk__row mk__gap">
          <span className="mk__code-line mk__code-line--blue" />
          <span className="mk__code-line mk__code-line--short" />
        </div>
        <span className="mk__code-line mk__code-line--long" />
        <div className="mk__row mk__gap">
          <span className="mk__code-line mk__code-line--green" />
          <span className="mk__code-line mk__code-line--mid" />
        </div>
        <span className="mk__code-line mk__code-line--long" />
      </div>
      <span className="mk__badge mk__badge--blue">
        <CodeOutlined />
      </span>
    </Frame>
  );
}

const MOCKUPS = {
  auth: AuthMockup,
  theme: ThemeMockup,
  catalog: CatalogMockup,
  form: FormMockup,
  status: StatusMockup,
  check: CheckMockup,
  chat: ChatMockup,
  mail: MailMockup,
  certificate: CertificateMockup,
  create: CreateMockup,
  type: TypeMockup,
  dates: DatesMockup,
  nominations: NominationsMockup,
  publish: PublishMockup,
  applications: ApplicationsMockup,
  participants: ParticipantsMockup,
  roles: RolesMockup,
  api: ApiMockup,
};

export default function Mockup({ variant }) {
  const Component = MOCKUPS[variant];
  return Component ? <Component /> : null;
}
