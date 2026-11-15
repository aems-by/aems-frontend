import { useEffect, useState } from "react";
import { message, Alert } from "antd";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { RESPONSE_STATUS } from "@/const";
import { userApi } from "@/api/index.js";
import AdminPanelNav from "./AdminPanelNav.jsx";
import MobileAdminPanelNav from "./MobileAdminPanelNav.jsx";
import AdminPanelLogo from "./AdminPanelLogo.jsx";
import { useDispatch, useSelector } from "react-redux";
import { getUserProfile, getUserSelector } from "@/store/users";
import { useTranslation } from "react-i18next";

import "./sass/admin-panel.scss";
import "./sass/mobile-admin-panel.scss";

// разделы, доступные пользователю, чьи данные ещё не одобрены администратором
const PENDING_APPROVAL_ALLOWED_PATHS = [
  "/settings",
  "/about",
  "/feedback",
  "/appeals",
];

function AdminPanel() {
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState("unauthorized");
  const dispatch = useDispatch();
  const user = useSelector(getUserSelector);
  const location = useLocation();
  const { t } = useTranslation();

  document.addEventListener("DOMContentLoaded", function () {
    const menuList = document.querySelector(".admin-panel__menu-list");
    const menuListHeight = menuList.offsetHeight;
    document.documentElement.style.setProperty(
      "--menu-list-height",
      `${menuListHeight}px`
    );
  });

  const updateMenuListHeight = () => {
    const menuList = document.querySelector(".admin-panel__menu-list");
    if (menuList) {
      const menuListHeight = menuList.offsetHeight;
      document.documentElement.style.setProperty(
        "--menu-list-height",
        `${menuListHeight}px`
      );
    }
  };

  useEffect(() => {
    dispatch(getUserProfile());

    updateMenuListHeight();

    if (isLoading) {
      userApi
        .getProfile()
        .then((data) => {
          setRole(data.role);
          setIsLoading(false);
        })
        .catch(() => {});
    }
  }, [isLoading, role]);

  // Пока администратор не одобрил данные пользователя, доступен
  // только личный кабинет и разделы поддержки.
  const isPendingApproval = user?.data && user.data.is_approved === false;
  const isPathAllowed = PENDING_APPROVAL_ALLOWED_PATHS.some(
    (path) =>
      location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  if (isPendingApproval && !isPathAllowed) {
    return <Navigate to="/pending-approval" replace />;
  }

  return (
    <div id="admin-panel" className="admin-panel">
      {role != "unauthorized" && (
        <>
          <div id="sidebar" className="admin-panel__menu">
            <AdminPanelLogo />
            <AdminPanelNav role={role} />
          </div>
          <div id="mobile-menu" className="mobile-admin-panel__menu">
            <MobileAdminPanelNav role={role} />
          </div>
        </>
      )}
      <div
        id="content"
        className={`admin-panel__content${
          role == "unauthorized" ? `__guest` : ``
        }`}
      >
        {isPendingApproval && (
          <Alert
            type="info"
            showIcon
            banner
            message={t("PENDING_APPROVAL.BANNER")}
            style={{ marginBottom: 12 }}
          />
        )}
        <Outlet />
      </div>
    </div>
  );
}

export default AdminPanel;
