import { useEffect, useState } from "react";
import {
  Card,
  Col,
  Divider,
  Empty,
  Progress,
  Row,
  Segmented,
  Skeleton,
  Statistic,
  Table,
  Typography,
} from "antd";
import { useTranslation } from "react-i18next";
import { userApi } from "@/api";
import { Locale } from "@/const";
import dayjs from "dayjs";

import "./sass/analytics.scss";

const PERIODS = ["all", "year", "month"];

// метрики блока «Сравнение по срокам» (показатели с прогрессом)
const COMPARE_METRICS = [
  { key: "events_count", titleKey: "ANALYTICS.EVENTS" },
  { key: "nominations_count", titleKey: "ANALYTICS.NOMINATIONS" },
  { key: "teams_judged", titleKey: "ANALYTICS.TEAMS" },
  { key: "participants_count", titleKey: "ANALYTICS.PARTICIPANTS" },
  { key: "matches_count", titleKey: "ANALYTICS.MATCHES" },
  { key: "scores_count", titleKey: "ANALYTICS.SCORES" },
  { key: "appeals_answered", titleKey: "ANALYTICS.APPEALS" },
];

function JudgeAnalytics() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState("all");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const result = await userApi.getMyAnalytics(period);
        setData(result);
      } catch {
        setData(null);
      }
      setIsLoading(false);
    };

    fetchAnalytics();
  }, [period]);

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

  // значения карточек: при выбранном периоде — метрики этого периода
  const scope =
    period !== "all" && data?.comparison ? data.comparison.current : data;

  const cards = [
    { key: "events", value: scope?.events_count, titleKey: "ANALYTICS.EVENTS" },
    {
      key: "nominations",
      value: scope?.nominations_count,
      titleKey: "ANALYTICS.NOMINATIONS",
    },
    { key: "teams", value: scope?.teams_judged, titleKey: "ANALYTICS.TEAMS" },
    {
      key: "participants",
      value: scope?.participants_count,
      titleKey: "ANALYTICS.PARTICIPANTS",
    },
    { key: "matches", value: scope?.matches_count, titleKey: "ANALYTICS.MATCHES" },
    { key: "scores", value: scope?.scores_count, titleKey: "ANALYTICS.SCORES" },
    {
      key: "avg",
      value: scope?.avg_score ?? "—",
      titleKey: "ANALYTICS.AVG_SCORE",
    },
    {
      key: "appeals",
      value: scope?.appeals_answered,
      titleKey: "ANALYTICS.APPEALS",
    },
  ];

  const comparison = period !== "all" ? data?.comparison : null;

  // таблица показывает мероприятия выбранного периода
  const tableEvents = (data?.events ?? []).filter((event) => {
    if (period === "year") {
      return dayjs(event.holding_start_date).year() === dayjs().year();
    }
    if (period === "month") {
      return (
        dayjs(event.holding_start_date).year() === dayjs().year() &&
        dayjs(event.holding_start_date).month() === dayjs().month()
      );
    }
    return true;
  });

  return (
    <div className="analytics-page">
      <Typography.Title level={2} className="analytics-page__title">
        {t("ANALYTICS.TITLE")}
      </Typography.Title>
      <Typography.Paragraph type="secondary" className="analytics-page__hint">
        {t("ANALYTICS.HINT")}
      </Typography.Paragraph>

      <Divider />

      <div className="analytics-page__period">
        <Typography.Text type="secondary">
          {t("ANALYTICS.PERIOD")}:
        </Typography.Text>
        <Segmented
          value={period}
          onChange={(value) => setPeriod(value)}
          options={[
            { label: t("ANALYTICS.PERIOD_ALL"), value: "all" },
            { label: t("ANALYTICS.PERIOD_YEAR"), value: "year" },
            { label: t("ANALYTICS.PERIOD_MONTH"), value: "month" },
          ]}
        />
      </div>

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

          {comparison && (
            <Card bordered={false} className="analytics-page__compare-card">
              <Typography.Title level={5}>
                {t("ANALYTICS.COMPARE_TITLE")}
              </Typography.Title>

              <div className="analytics-page__compare-legend">
                <span className="analytics-page__legend-item">
                  <i className="analytics-page__legend-dot analytics-page__legend-dot--current" />
                  {t("ANALYTICS.COMPARE_CURRENT")}
                </span>
                <span className="analytics-page__legend-item">
                  <i className="analytics-page__legend-dot analytics-page__legend-dot--previous" />
                  {t("ANALYTICS.COMPARE_PREVIOUS")}
                </span>
              </div>

              {COMPARE_METRICS.map((metric) => {
                const current = comparison.current?.[metric.key] ?? 0;
                const previous = comparison.previous?.[metric.key] ?? 0;
                const max = Math.max(current, previous, 1);
                const currentPercent = Math.round((current / max) * 100);
                const previousPercent = Math.round((previous / max) * 100);

                return (
                  <div
                    className="analytics-page__compare-row"
                    key={metric.key}
                  >
                    <div className="analytics-page__compare-label">
                      {t(metric.titleKey)}
                    </div>
                    <div className="analytics-page__compare-bars">
                      <div className="analytics-page__compare-bar">
                        <Progress
                          percent={currentPercent}
                          strokeColor="#1677ff"
                          showInfo={false}
                          size="small"
                        />
                        <span className="analytics-page__compare-value">
                          {current}
                        </span>
                      </div>
                      <div className="analytics-page__compare-bar">
                        <Progress
                          percent={previousPercent}
                          strokeColor="#b0b7c3"
                          showInfo={false}
                          size="small"
                        />
                        <span className="analytics-page__compare-value analytics-page__compare-value--previous">
                          {previous}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card>
          )}

          <Card bordered={false} className="analytics-page__table-card">
            <Typography.Title level={5}>
              {t("ANALYTICS.EVENTS_TABLE")}
            </Typography.Title>
            <Table
              columns={columns}
              dataSource={tableEvents}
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
