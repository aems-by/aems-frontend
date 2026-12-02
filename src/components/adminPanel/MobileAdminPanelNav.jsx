import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { ROUTES, Roles } from "@/const";
import { getMyIpInfo } from "@/api";

function MobileAdminPanelNav({ role }) {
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
    <nav className="mobile-admin-panel__nav">
      <ul className="mobile-admin-panel__menu-list">
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.EVENTS.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--event"
            />
          </li>
        )}
        {(role === Roles.ADMIN || role === Roles.JUDGE) && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.JUDGMENT.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--judgment"
            />
          </li>
        )}
        {/* Аналитика на телефонах скрыта — раздел доступен на десктопе */}
        {(role === Roles.ADMIN ||
          role === Roles.SPECIALIST ||
          role === Roles.JUDGE) && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.PARTICIPANTS.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--add-participants"
            />
          </li>
        )}
        {role === Roles.ADMIN && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.USERS_CONTROL.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--users"
            />
          </li>
        )}
        {/* Публичные профили — только админ с адресом полного доступа */}
        {role === Roles.ADMIN && isFullAccess && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.PUBLIC_PROFILES.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--public-profiles"
            />
          </li>
        )}
        {/* Обращения к администрации закрыты — только у организаторов */}
        {role === Roles.JUDGE && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.APPEALS_MANAGE.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--appeals"
            />
          </li>
        )}
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.USER_SETTINGS.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--settings"
            />
          </li>
        )}
        {(role === Roles.ADMIN ||
          role === Roles.JUDGE ||
          role === Roles.SPECIALIST) && (
          <li className="mobile-admin-panel__item">
            <NavLink
              to={ROUTES.LOGOUT.PATH}
              className="mobile-admin-panel__menu-link mobile-admin-panel__menu-link--logout"
            />
          </li>
        )}
      </ul>
    </nav>
  );
}

export default MobileAdminPanelNav;
