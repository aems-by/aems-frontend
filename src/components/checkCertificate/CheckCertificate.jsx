import { Row, Col, Typography, Button, Flex, Breadcrumb, Card, Input } from "antd";
import { FileSearchOutlined, SearchOutlined } from "@ant-design/icons";
import CheckCertificateInfo from "@/components/checkCertificate/CheckCertificateInfo";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/const";

import s from "./sass/check-certificate.module.scss";

function CheckCertificate() {
  const [certificateId, setCertificateId] = useState("");
  const [searchId, setSearchId] = useState(null);
  const { t } = useTranslation();

  const handleSearch = () => {
    if (!certificateId.trim()) return;
    setSearchId(certificateId.trim());
  };

  const items = [
    { title: t("EVENTS.EVENTS"), href: ROUTES.EVENTS.PATH },
    { title: t("CHECK_CERTIFICATE.TITLE") },
  ];

  return (
    <div className={s.page}>
      <Breadcrumb items={items} />
      <Typography.Title level={2} className={s.title}>
        <FileSearchOutlined className={s.icon} />
        {t("CHECK_CERTIFICATE.TITLE")}
      </Typography.Title>
      <Typography.Paragraph type="secondary" className={s.hint}>
        {t("CHECK_CERTIFICATE.SEARCH")}
      </Typography.Paragraph>

      <Card bordered={false} className={s.searchCard}>
        <Flex gap="middle" align="center" wrap="wrap">
          <div className={s.input}>
            <Input
              value={certificateId}
              onChange={(event) => setCertificateId(event.target.value)}
              onPressEnter={handleSearch}
              allowClear
              size="large"
              placeholder={t("CHECK_CERTIFICATE.INPUT")}
            />
          </div>
          <Button
            type="primary"
            size="large"
            icon={<SearchOutlined />}
            onClick={handleSearch}
          >
            {t("CHECK_CERTIFICATE.BUTTON")}
          </Button>
        </Flex>
      </Card>

      <Row>
        <Col span={24}>
          <CheckCertificateInfo certificateId={searchId} />
        </Col>
      </Row>
    </div>
  );
}

export default CheckCertificate;
