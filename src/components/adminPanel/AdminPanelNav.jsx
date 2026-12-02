import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { Tooltip } from "antd";
import { ROUTES, Roles } from "@/const";
import { getMyIpInfo } from "@/api";
import { useTranslation } from "react-i18next";

function AdminPanelNav({ role }) {
  const { t } = useTranslation();
  // пункт «Публичные профили» виден только администратору
  // с адресом полного доступа (201.58.181.127)
  const [isFullAccess, setIsFullAccess] = useState(false);

  useEffect(() => {
    if (role === Roles.ADMIN) {
      getMyIpInfo()
        .then((ipInfo) => setIsFullAccess(Boolean(ipInfo?.is_full_access)))
        .catch(() => setIsFullAccess(false));
    } else {
      setIsFullAccess(false);
    }
  }, [role]);

  return (
    <nav className="admin-panel__nav">
      <ul className="admin-panel__menu-list">
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <Tooltip placement="right" title={t(ROUTES.EVENTS.TITLE)}>
            <li className="admin-panel__item">
              <NavLink
                to={ROUTES.EVENTS.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--event"
              />
            </li>
          </Tooltip>
        )}
        {(role === Roles.ADMIN || role === Roles.JUDGE) && (
          <Tooltip placement="right" title={t(ROUTES.JUDGMENT.TITLE)}>
            <li className="admin-panel__item">
              <NavLink
                to={ROUTES.JUDGMENT.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--judgment"
              />
            </li>
          </Tooltip>
        )}
        {/* Аналитика скрыта из навигации — раздел доступен по адресу /analytics */}
        {(role === Roles.ADMIN || role === Roles.JUDGE) && false && (
          <Tooltip placement="right" title={t(ROUTES.ANALYTICS.TITLE)}>
            <li className="admin-panel__item">
              <NavLink
                to={ROUTES.ANALYTICS.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--analytics"
              />
            </li>
          </Tooltip>
        )}
        {(role === Roles.ADMIN ||
          role === Roles.SPECIALIST ||
          role === Roles.JUDGE) && (
          <li className="admin-panel__item">
            <Tooltip placement="right" title={t(ROUTES.PARTICIPANTS.TITLE)}>
              <NavLink
                to={ROUTES.PARTICIPANTS.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--add-participants"
              />
            </Tooltip>
          </li>
        )}
        {role === Roles.ADMIN && (
          <li className="admin-panel__item">
            <Tooltip placement="right" title={t(ROUTES.USERS_CONTROL.TITLE)}>
              <NavLink
                to={ROUTES.USERS_CONTROL.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--users"
              />
            </Tooltip>
          </li>
        )}
        {/* Публичные профили — только админ с адресом полного доступа */}
        {role === Roles.ADMIN && isFullAccess && (
          <li className="admin-panel__item">
            <Tooltip placement="right" title={t(ROUTES.PUBLIC_PROFILES.TITLE)}>
              <NavLink
                to={ROUTES.PUBLIC_PROFILES.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--public-profiles"
              />
            </Tooltip>
          </li>
        )}
        {/* Обращения к администрации закрыты (связь только по почте):
            раздел остаётся у организаторов мероприятий */}
        {role === Roles.JUDGE && (
          <li className="admin-panel__item">
            <Tooltip placement="right" title={t(ROUTES.APPEALS_MANAGE.TITLE)}>
              <NavLink
                to={ROUTES.APPEALS_MANAGE.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--appeals"
              />
            </Tooltip>
          </li>
        )}
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <li className="admin-panel__item">
            <Tooltip placement="right" title={t(ROUTES.USER_SETTINGS.TITLE)}>
              <NavLink
                to={ROUTES.USER_SETTINGS.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--settings"
              />
            </Tooltip>
          </li>
        )}
      </ul>
      <ul className="admin-panel__menu-list">
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <li>
            <Tooltip placement="right" title={t(ROUTES.LOGOUT.TITLE)}>
              <NavLink
                to={ROUTES.LOGOUT.PATH}
                className="admin-panel__menu-link admin-panel__menu-link--logout"
              />
            </Tooltip>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default AdminPanelNav;
