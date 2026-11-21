import { useEffect, useState } from "react";
import { Card, Col, Empty, Row, Skeleton, Statistic, Table, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { userApi } from "@/api";
import { Locale } from "@/const";
import dayjs from "dayjs";

import "./sass/analytics.scss";

function JudgeAnalytics() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const result = await userApi.getMyAnalytics();
        setData(result);
      } catch {
        setData(null);
      }
      setIsLoading(false);
    };

    fetchAnalytics();
  }, []);

  const columns = [
    {
      title: t("ANALYTICS.EVENT_NAME"),
      dataIndex: "name",
      key: "name",
      render: (name, record) => (
        <div>
          <Typography.Text strong>{name}</Typography.Text>
          <br />
          <Typography.Text type="secondary">
            {dayjs(record.holding_start_date).format(Locale.dateFormat)}
            {record.holding_finish_date
              ? ` — ${dayjs(record.holding_finish_date).format(
                  Locale.dateFormat
                )}`
              : ""}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: t("ANALYTICS.NOMINATIONS"),
      dataIndex: "nominations_count",
      key: "nominations_count",
      align: "right",
    },
    {
      title: t("ANALYTICS.TEAMS"),
      dataIndex: "teams_judged",
      key: "teams_judged",
      align: "right",
    },
    {
      title: t("ANALYTICS.PARTICIPANTS"),
      dataIndex: "participants_count",
      key: "participants_count",
      align: "right",
    },
    {
      title: t("ANALYTICS.MATCHES"),
      dataIndex: "matches_count",
      key: "matches_count",
      align: "right",
    },
    {
      title: t("ANALYTICS.SCORES"),
      dataIndex: "scores_count",
      key: "scores_count",
      align: "right",
    },
    {
      title: t("ANALYTICS.AVG_SCORE"),
      dataIndex: "avg_score",
      key: "avg_score",
      align: "right",
      render: (value) => (value == null ? "—" : value),
    },
  ];

  const cards = [
    { key: "events", value: data?.events_count, titleKey: "ANALYTICS.EVENTS" },
    {
      key: "nominations",
      value: data?.nominations_count,
      titleKey: "ANALYTICS.NOMINATIONS",
    },
    { key: "teams", value: data?.teams_judged, titleKey: "ANALYTICS.TEAMS" },
    {
      key: "participants",
      value: data?.participants_count,
      titleKey: "ANALYTICS.PARTICIPANTS",
    },
    { key: "matches", value: data?.matches_count, titleKey: "ANALYTICS.MATCHES" },
    { key: "scores", value: data?.scores_count, titleKey: "ANALYTICS.SCORES" },
    {
      key: "avg",
      value: data?.avg_score ?? "—",
      titleKey: "ANALYTICS.AVG_SCORE",
    },
    {
      key: "appeals",
      value: data?.appeals_answered,
      titleKey: "ANALYTICS.APPEALS",
    },
  ];

  return (
    <div className="analytics-page">
      <Typography.Title level={2} className="analytics-page__title">
        {t("ANALYTICS.TITLE")}
      </Typography.Title>
      <Typography.Paragraph type="secondary" className="analytics-page__hint">
        {t("ANALYTICS.HINT")}
      </Typography.Paragraph>

      {isLoading ? (
        <Card bordered={false}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {cards.map((card) => (
              <Col xs={12} sm={8} md={6} key={card.key}>
                <Card bordered={false} className="analytics-page__card">
                  <Statistic title={t(card.titleKey)} value={card.value ?? 0} />
                </Card>
              </Col>
            ))}
          </Row>

          <Card bordered={false} className="analytics-page__table-card">
            <Typography.Title level={5}>
              {t("ANALYTICS.EVENTS_TABLE")}
            </Typography.Title>
            <Table
              columns={columns}
              dataSource={data?.events ?? []}
              rowKey="id"
              pagination={false}
              scroll={{ x: true }}
              locale={{
                emptyText: (
                  <Empty description={t("ANALYTICS.NO_EVENTS")} />
                ),
              }}
            />
          </Card>
        </>
      )}
    </div>
  );
}

export default JudgeAnalytics;
