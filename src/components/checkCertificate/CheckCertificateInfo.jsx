import { Alert, Card, Descriptions, Skeleton, Typography } from "antd";
import { useEffect, useState } from "react";
import { certificateApi } from "@/api";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { Locale } from "@/const";

import styles from "./sass/check-certificate-info.module.scss";

function CheckCertificateInfo({ certificateId }) {
  const [certificateData, setCertificateData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (!certificateId) return;

    const fetchCertificate = async () => {
      setIsLoading(true);
      setCertificateData(null);

      try {
        const params = { certificate_id: certificateId };
        const result = await certificateApi.getCertificateById(params);
        setCertificateData(result);
      } catch {
        setCertificateData(null);
      }
      setIsLoading(false);
    };

    fetchCertificate();
  }, [certificateId]);

  // до первого поиска ничего не показываем
  if (!certificateId) return null;

  if (isLoading)
    return (
      <Card bordered={false} className={styles.content}>
        <Skeleton active paragraph={{ rows: 3 }} />
      </Card>
    );

  if (!certificateData)
    return (
      <Alert
        type="warning"
        showIcon
        className={styles.content}
        message={t("CHECK_CERTIFICATE.NOT_FOUND")}
        description={t("CHECK_CERTIFICATE.NOT_FOUND_HINT")}
      />
    );

  const { event_name, event_start_date, event_end_date, participant_name, id } =
    certificateData;

  return (
    <Card bordered={false} className={styles.content}>
      <Typography.Title level={4} className={styles.heading}>
        {t("CHECK_CERTIFICATE.TITLE")}
      </Typography.Title>
      <Descriptions
        column={{ xs: 1, sm: 1, md: 2 }}
        bordered
        size="middle"
        items={[
          {
            key: "event",
            label: t("CHECK_CERTIFICATE.EVENT"),
            children: event_name,
          },
          {
            key: "date",
            label: t("CHECK_CERTIFICATE.DATE"),
            children: (
              <>
                {dayjs(event_start_date).format(Locale.dateFormat)}
                {event_end_date
                  ? ` — ${dayjs(event_end_date).format(Locale.dateFormat)}`
                  : ""}
              </>
            ),
          },
          {
            key: "name",
            label: t("CHECK_CERTIFICATE.FULL_NAME"),
            children: participant_name,
          },
          {
            key: "number",
            label: t("CHECK_CERTIFICATE.NUMBER"),
            children: id,
          },
        ]}
      />
    </Card>
  );
}

export default CheckCertificateInfo;
