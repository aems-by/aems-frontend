import { Alert, Button, Card, Flex, Skeleton, Tag, Tooltip, Typography } from "antd";
import { CheckCircleFilled, CopyOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { certificateApi } from "@/api";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { Locale } from "@/const";

import styles from "./sass/check-certificate-info.module.scss";

function CheckCertificateInfo({ certificateId }) {
  const [certificateData, setCertificateData] = useState(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (!certificateId) return;

    const fetchCertificate = async () => {
      setIsLoading(true);
      setCertificateData(null);
      setIsNotFound(false);

      try {
        const params = { certificate_id: certificateId };
        const result = await certificateApi.getCertificateById(params);
        setCertificateData(result);
      } catch {
        // 404 показываем локальным блоком, без дублирующего тоста
        setIsNotFound(true);
      }
      setIsLoading(false);
    };

    fetchCertificate();
  }, [certificateId]);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(String(certificateData.id));
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {}
  };

  // до первого поиска ничего не показываем
  if (!certificateId) return null;

  if (isLoading)
    return (
      <Card bordered={false} className={`${styles.content} ${styles.resultEnter}`}>
        <Skeleton active paragraph={{ rows: 3 }} />
      </Card>
    );

  if (isNotFound || !certificateData)
    return (
      <Alert
        type="warning"
        showIcon
        className={`${styles.content} ${styles.resultEnter}`}
        message={t("CHECK_CERTIFICATE.NOT_FOUND")}
        description={t("CHECK_CERTIFICATE.NOT_FOUND_HINT")}
      />
    );

  const {
    event_name,
    nomination_name,
    event_start_date,
    event_end_date,
    participant_name,
    participant_educational_institution,
    organizers,
    id,
  } = certificateData;

  const formatDate = (value) =>
    value ? dayjs(value).format(Locale.dateFormat) : "";

  const dateRange = [formatDate(event_start_date), formatDate(event_end_date)]
    .filter(Boolean)
    .join(" — ");

  return (
    <Card bordered={false} className={`${styles.content} ${styles.resultEnter}`}>
      {/* плашка под заголовком — на телефоне не вызывает переносов */}
      <Flex vertical gap={6} align="start" className={styles.header}>
        <Typography.Title level={4} className={styles.heading}>
          {t("CHECK_CERTIFICATE.TITLE")}
        </Typography.Title>
        <Tag icon={<CheckCircleFilled />} color="success" className={`${styles.badge} ${styles.statusTag}`}>
          {t("CHECK_CERTIFICATE.VERIFIED")}
        </Tag>
      </Flex>

      <div className={styles.details}>
        <div className={`${styles.nameBlock} ${styles.field}`}>
          <Typography.Text type="secondary" className={styles.fieldLabel}>
            {t("CHECK_CERTIFICATE.FULL_NAME")}
          </Typography.Text>
          <Typography.Title level={3} className={styles.fullName}>
            {participant_name}
          </Typography.Title>
        </div>

        <div className={styles.field}>
          <Typography.Text type="secondary" className={styles.fieldLabel}>
            {t("CHECK_CERTIFICATE.NOMINATION")}
          </Typography.Text>
          <Typography.Text strong>{nomination_name}</Typography.Text>
        </div>

        <div className={styles.field}>
          <Typography.Text type="secondary" className={styles.fieldLabel}>
            {t("CHECK_CERTIFICATE.EVENT")}
          </Typography.Text>
          <Typography.Text strong>{event_name}</Typography.Text>
          {dateRange && (
            <Typography.Text type="secondary">{dateRange}</Typography.Text>
          )}
        </div>

        {participant_educational_institution && (
          <div className={styles.field}>
            <Typography.Text type="secondary" className={styles.fieldLabel}>
              {t("CHECK_CERTIFICATE.EDUCATIONAL_INSTITUTION")}
            </Typography.Text>
            <Typography.Text>
              {participant_educational_institution}
            </Typography.Text>
          </div>
        )}

        <div className={styles.field}>
          <Typography.Text type="secondary" className={styles.fieldLabel}>
            {t("CHECK_CERTIFICATE.NUMBER")}
          </Typography.Text>
          <Flex align="center" gap="small">
            <Typography.Text copyable={false} className={styles.number}>
              {id}
            </Typography.Text>
            <Tooltip
              title={
                isCopied
                  ? t("CHECK_CERTIFICATE.COPIED")
                  : t("CHECK_CERTIFICATE.COPY")
              }
            >
              <Button
                size="small"
                type="text"
                icon={<CopyOutlined />}
                onClick={handleCopyNumber}
                aria-label={t("CHECK_CERTIFICATE.COPY")}
              />
            </Tooltip>
          </Flex>
        </div>

        {Array.isArray(organizers) && organizers.length > 0 && (
          <div className={styles.field}>
            <Typography.Text type="secondary" className={styles.fieldLabel}>
              {t("CHECK_CERTIFICATE.ORGANIZERS")}
            </Typography.Text>
            <Typography.Text>{organizers.join(", ")}</Typography.Text>
          </div>
        )}
      </div>
    </Card>
  );
}

export default CheckCertificateInfo;
