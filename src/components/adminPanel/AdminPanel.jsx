import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { RESPONSE_STATUS } from "@/const";
import { userApi } from "@/api/index.js";
import AdminPanelNav from "./AdminPanelNav.jsx";
import MobileAdminPanelNav from "./MobileAdminPanelNav.jsx";
import AdminPanelLogo from "./AdminPanelLogo.jsx";
import { useDispatch } from "react-redux";
import { getUserProfile } from "@/store/users";

import "./sass/admin-panel.scss";
import "./sass/mobile-admin-panel.scss";

function AdminPanel() {
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState("unauthorized");
  const dispatch = useDispatch();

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

  // высота списка нужна для позиции обводки при наведении; список
  // меняется асинхронно (пункт «Публичные профили» появляется после
  // запроса IP), поэтому пересчитываем её при каждом изменении
  useEffect(() => {
    const menuList = document.querySelector(".admin-panel__menu-list");
    if (!menuList || typeof ResizeObserver === "undefined") {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--menu-list-height",
        `${menuList.offsetHeight}px`
      );
    });
    observer.observe(menuList);
    return () => observer.disconnect();
  }, [role]);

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

  // Система одобрения данных администратором отключена: после
  // регистрации и подтверждения почты доступны все разделы.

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
        <Outlet />
      </div>
    </div>
  );
}

export default AdminPanel;
