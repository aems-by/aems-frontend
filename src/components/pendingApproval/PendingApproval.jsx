import { Button, Card, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/const";

function PendingApproval() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="container" style={{ padding: "40px 16px" }}>
      <Card style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
        <Typography.Title level={4}>{t("PENDING_APPROVAL.TITLE")}</Typography.Title>
        <Typography.Paragraph type="secondary">
          {t("PENDING_APPROVAL.DESCRIPTION")}
        </Typography.Paragraph>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Button
            type="primary"
            onClick={() => navigate(ROUTES.USER_SETTINGS.PATH)}
          >
            {t("PENDING_APPROVAL.CABINET")}
          </Button>
          <Button onClick={() => navigate(ROUTES.LOGOUT.PATH)}>
            {t("PENDING_APPROVAL.LOGOUT")}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default PendingApproval;
