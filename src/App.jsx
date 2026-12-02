import { Provider } from "react-redux";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ConfigProvider } from "antd";
import ru_RU from "antd/es/locale/ru_RU";
import by_BY from "antd/es/locale/by_BY";
import { useTranslation } from "react-i18next";
import { store } from "@/store";
import { ROUTER_ROUTES, Roles, SITE_URL } from "@/const";
import Auth from "@/components/auth/Auth";
import FirstAuth from "@/components/auth/FirstAuth";
import EventsRegistration from "@/components/eventRegistration/EventRegistration";
import EventInformation from "@/components/events/EventInformation";
import EventRegisterForm from "@/components/events/EventRegisterForm";
import Events from "@/components/events/Events";
import Forbidden from "@/components/forbidden/Forbidden";
import Competencies from "@/components/judgment/competencies/Competencies";
import Judgment from "@/components/judgment/events/JudgmentEvents";
import EventSettings from "@/components/judgment/eventSettings/EventSettings";
import EventRegistrations from "@/components/judgment/eventRegistrations/EventRegistrations";
import JudgmentGroupStage from "@/components/judgment/groupStage/JudgmentGroupStage";
import JudgmentPlayOff from "@/components/judgment/playOff/JudgmentPlayOff";
import TimeMatches from "@/components/judgment/timeMatches/TimeMatches";
import Logout from "@/components/logout/Logout";
import NotFound from "@/components/notFound/Notfound";
import Participants from "@/components/participants/Participants";
import ParticipantInformation from "@/components/participants/ParticipantInformation";
import Unauthorized from "@/components/unauthorized/Unauthorized";
import UsersControl from "@/components/usersControl/UsersControl";
import UserSettings from "@/components/userSettings/UserSettings";
import AboutProgram from "@/components/userSupport/AboutProgram";
import LegalDocument from "@/components/userSupport/LegalDocument";
import LegalDocuments from "@/components/userSupport/LegalDocuments";
import ApiDocs from "@/components/apiDocs/ApiDocs";
import Wiki from "@/components/wiki/Wiki";
import PublicProfile from "@/components/publicProfile/PublicProfile";
import PublicProfilesList from "@/components/publicProfiles/PublicProfilesList";
import PublicProfileEditor from "@/components/publicProfiles/PublicProfileEditor";
import Feedback from "@/components/userSupport/Feedback";
import AppealsManage from "@/components/appeals/AppealsManage";
import FloatMenu from "@/components/floatMenu/FloatMenu";
import PasswordReset from "@/components/passwordReset/PasswordReset";
import YandexMetrika from "@/components/yandexMetrika/YandexMetrika";
import TitleAndMeta from "@/components/titleAndMeta/TitleAndMeta";
import CookiesNotification from "@/components/cookies/CookiesNotification";
import EmailVerification from "@/components/verification/EmailVerification";
import CodeVerification from "@/components/verification/CodeVerification";
import CheckCertificate from "@/components/checkCertificate/CheckCertificate";
import CheckRegistration from "@/components/checkRegistration/CheckRegistration";
import JudgeAnalytics from "@/components/analytics/JudgeAnalytics";
import AdminPanel from "@/components/adminPanel/AdminPanel";
import Layout from "./Layout";
import ProtectedRoute from "./ProtectedRoute";

function App() {
  const { t, i18n } = useTranslation();

  // Локаль antd по языку интерфейса: подпись «(optional)» у
  // необязательных полей формы должна быть на русском/белорусском
  const antdLocale = i18n.language?.startsWith("by") ? by_BY : ru_RU;

  return (
    <Provider store={store}>
      <ConfigProvider locale={antdLocale}>
      <Helmet>
        <meta property="og:title" content="aems.by" />
        <meta
          property="og:description"
          content={t("COMMON.META_DESCRIPTION")}
        />
        <meta property="og:image" content="./assets/icons/meta_icon.png" />
        <meta property="og:url" content={SITE_URL} />
      </Helmet>
      <Layout>
        <BrowserRouter>
          <TitleAndMeta />
          <FloatMenu />
          <Routes>
            <Route path={ROUTER_ROUTES.NOT_FOUND} element={<NotFound />} />
            <Route
              path={ROUTER_ROUTES.UNAUTHORIZED}
              element={<Unauthorized />}
            />
            <Route path={ROUTER_ROUTES.FORBIDDEN} element={<Forbidden />} />
            <Route
              path={ROUTER_ROUTES.RESET_PASSWORD}
              element={<PasswordReset />}
            />
            <Route
              path={ROUTER_ROUTES.FIRST_AUTHORIZATION}
              element={<FirstAuth />}
            />
            <Route
              path={ROUTER_ROUTES.EMAIL_VERIFICATION}
              element={<EmailVerification />}
            />
            <Route
              path={ROUTER_ROUTES.VERIFY_EMAIL}
              element={<CodeVerification />}
            />
            <Route path={ROUTER_ROUTES.ROOT}>
              <Route index element={<Auth />} />
              <Route path={ROUTER_ROUTES.LOGOUT} element={<Logout />} />
              <Route path={ROUTER_ROUTES.ADMIN_PANEL} element={<AdminPanel />}>
                <Route path={ROUTER_ROUTES.PARTICIPANTS}>
                  <Route
                    index
                    element={
                      <ProtectedRoute
                        allowedRoles={[
                          Roles.ADMIN,
                          Roles.JUDGE,
                          Roles.SPECIALIST,
                        ]}
                      >
                        <Participants />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.PARTICIPANT_INFORMATION}
                    element={<ParticipantInformation />}
                  />
                </Route>
                <Route
                  path={ROUTER_ROUTES.USERS_CONTROL}
                  element={
                    <ProtectedRoute allowedRoles={[Roles.ADMIN]}>
                      <UsersControl />
                    </ProtectedRoute>
                  }
                />
                {/* публичные профили — только админ с полным доступом по IP */}
                <Route
                  path={ROUTER_ROUTES.PUBLIC_PROFILES}
                  element={
                    <ProtectedRoute allowedRoles={[Roles.ADMIN]}>
                      <PublicProfilesList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTER_ROUTES.PUBLIC_PROFILES}/${ROUTER_ROUTES.PUBLIC_PROFILE_CREATE}`}
                  element={
                    <ProtectedRoute allowedRoles={[Roles.ADMIN]}>
                      <PublicProfileEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTER_ROUTES.PUBLIC_PROFILES}/${ROUTER_ROUTES.PUBLIC_PROFILE_ITEM}`}
                  element={
                    <ProtectedRoute allowedRoles={[Roles.ADMIN]}>
                      <PublicProfileEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTER_ROUTES.USER_SETTINGS}
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        Roles.ADMIN,
                        Roles.JUDGE,
                        Roles.SPECIALIST,
                      ]}
                    >
                      <UserSettings />
                    </ProtectedRoute>
                  }
                />
                <Route path={ROUTER_ROUTES.FEEDBACK} element={<Feedback />} />
                <Route
                  path={ROUTER_ROUTES.ANALYTICS}
                  element={
                    <ProtectedRoute allowedRoles={[Roles.ADMIN, Roles.JUDGE]}>
                      <JudgeAnalytics />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTER_ROUTES.ABOUT_PROGRAM}
                  element={<AboutProgram />}
                />
                <Route
                  path={ROUTER_ROUTES.LEGAL_DOCUMENTS}
                  element={<LegalDocuments />}
                />
                {/* открытая документация API и вебхуков (без входа) */}
                <Route path={ROUTER_ROUTES.API_DOCS} element={<ApiDocs />} />
                {/* пошаговое руководство для участников и организаторов */}
                <Route path={ROUTER_ROUTES.WIKI} element={<Wiki />} />
                {/* публичный профиль участника: aems.by/{slug} */}
                <Route
                  path={ROUTER_ROUTES.PUBLIC_PROFILE}
                  element={<PublicProfile />}
                />
                <Route
                  path={ROUTER_ROUTES.AGREEMENT}
                  element={
                    <LegalDocument
                      titleKey="LEGAL.USER_AGREEMENT_TITLE"
                      introKey="LEGAL.USER_AGREEMENT_INTRO"
                      bodyKey="LEGAL.USER_AGREEMENT"
                    />
                  }
                />
                <Route
                  path={ROUTER_ROUTES.PERSONAL_DATA}
                  element={
                    <LegalDocument
                      titleKey="LEGAL.PERSONAL_DATA_TITLE"
                      introKey="LEGAL.PERSONAL_DATA_INTRO"
                      bodyKey="LEGAL.PERSONAL_DATA"
                    />
                  }
                />
                <Route
                  path={ROUTER_ROUTES.APPEALS_MANAGE}
                  element={
                    // раздел только для организаторов: обращения к
                    // администрации закрыты, связь — по почте
                    <ProtectedRoute allowedRoles={[Roles.JUDGE]}>
                      <AppealsManage />
                    </ProtectedRoute>
                  }
                />
                <Route path={ROUTER_ROUTES.EVENTS}>
                  <Route index element={<Events />} />
                  <Route
                    path={ROUTER_ROUTES.EVENTS_DESCRIPTION}
                    element={<EventInformation />}
                  />
                  {/* публичная регистрация гостя на мероприятии */}
                  <Route
                    path={ROUTER_ROUTES.EVENTS_REGISTER}
                    element={<EventRegisterForm />}
                  />
                  <Route
                    path={ROUTER_ROUTES.EVENTS_REGISTRATION}
                    element={
                      <ProtectedRoute
                        allowedRoles={[
                          Roles.ADMIN,
                          Roles.JUDGE,
                          Roles.SPECIALIST,
                        ]}
                      >
                        <EventsRegistration />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.EVENTS_CHECK_CERTIFICATE}
                    element={<CheckCertificate />}
                  />
                  {/* публичная проверка статуса заявки на мероприятие */}
                  <Route
                    path={ROUTER_ROUTES.EVENTS_CHECK_REGISTRATION}
                    element={<CheckRegistration />}
                  />
                </Route>
                <Route path={ROUTER_ROUTES.JUDGMENT}>
                  <Route
                    index
                    element={
                      <ProtectedRoute allowedRoles={[Roles.ADMIN, Roles.JUDGE]}>
                        <Judgment />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_CREATE}
                    element={
                      <ProtectedRoute allowedRoles={[Roles.ADMIN, Roles.JUDGE]}>
                        <EventSettings />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_EVENT_SETTINGS}
                    element={
                      <ProtectedRoute allowedRoles={[Roles.ADMIN, Roles.JUDGE]}>
                        <EventSettings />
                      </ProtectedRoute>
                    }
                  />
                  {/* заявки на мероприятие (событие без компетенций) */}
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_EVENT_REGISTRATIONS}
                    element={
                      <ProtectedRoute allowedRoles={[Roles.ADMIN, Roles.JUDGE]}>
                        <EventRegistrations />
                      </ProtectedRoute>
                    }
                  />
                  {/* Судейские подразделы — только админ/судья */}
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_GROUP_STAGE}
                    element={
                      <ProtectedRoute
                        allowedRoles={[Roles.ADMIN, Roles.JUDGE]}
                      >
                        <JudgmentGroupStage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_PLAYOFF_STAGE}
                    element={
                      <ProtectedRoute
                        allowedRoles={[Roles.ADMIN, Roles.JUDGE]}
                      >
                        <JudgmentPlayOff />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_TIME_MATCHES}
                    element={
                      <ProtectedRoute
                        allowedRoles={[Roles.ADMIN, Roles.JUDGE]}
                      >
                        <TimeMatches />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path={ROUTER_ROUTES.JUDGMENT_CRITERIA}
                    element={
                      <ProtectedRoute
                        allowedRoles={[Roles.ADMIN, Roles.JUDGE]}
                      >
                        <Competencies />
                      </ProtectedRoute>
                    }
                  />
                </Route>
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </Layout>
      <YandexMetrika />
      <CookiesNotification />
      </ConfigProvider>
    </Provider>
  );
}
export default App;
