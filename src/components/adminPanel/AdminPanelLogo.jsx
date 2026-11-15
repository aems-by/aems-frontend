import logo from "@/assets/img/logo.png";
import { SITE_URL } from "@/const";

function AdminPanelLogo() {
  return (
    <div className="admin-panel__logo">
      <a href={SITE_URL} target="_blank" rel="noreferrer">
        <img src={logo} alt="" />
      </a>
    </div>
  );
}

export default AdminPanelLogo;
