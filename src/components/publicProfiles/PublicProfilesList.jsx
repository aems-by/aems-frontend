import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Button,
  Empty,
  Flex,
  Popconfirm,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  GlobalOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import Loader from "@/components/loader/Loader";
import Forbidden from "@/components/forbidden/Forbidden";
import { publicProfileApi, getMyIpInfo } from "@/api";
import { ROUTES, SITE_URL, getParticipantBadges } from "@/const";

import "./sass/public-profiles.scss";

/**
 * Раздел «Публичные профили» (список).
 * Доступен только администратору с адресом полного доступа —
 * на бэке эндпоинты закрыты проверкой IP.
 */
function PublicProfilesList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ipInfo, setIpInfo] = useState(null);

  useEffect(() => {
    getMyIpInfo()
      .then(setIpInfo)
      .catch(() => setIpInfo(null))
      .finally(() => setIsLoading(false));
  }, []);

  const isFullAccess = Boolean(ipInfo?.is_full_access);

  useEffect(() => {
    if (!isFullAccess) return;
    publicProfileApi
      .list()
      .then(setProfiles)
      .catch(() => setProfiles([]));
  }, [isFullAccess]);

  if (isLoading) {
    return <Loader show />;
  }

  if (!isFullAccess) {
    return <Forbidden />;
  }

  const handleDelete = async (profileId) => {
    try {
      await publicProfileApi.remove(profileId);
      setProfiles((old) => old.filter((item) => item.id !== profileId));
      message.success(t("PUBLIC_PROFILES.DELETED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  const copyLink = async (slug) => {
    try {
      await navigator.clipboard.writeText(`${SITE_URL}/${slug}`);
      message.success(t("PUBLIC_PROFILES.LINK_COPIED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  const columns = [
    {
      title: t("PUBLIC_PROFILES.NAME"),
      dataIndex: "name",
      key: "name",
      render: (name, record) => (
        <Typography.Text strong>{name}</Typography.Text>
      ),
    },
    {
      title: t("PUBLIC_PROFILES.SLUG"),
      dataIndex: "slug",
      key: "slug",
      render: (slug) => (
        <Space size={4}>
          <Typography.Text type="secondary">aems.by/{slug}</Typography.Text>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => copyLink(slug)}
          />
        </Space>
      ),
    },
    {
      title: t("PUBLIC_PROFILES.BADGES"),
      dataIndex: "badges",
      key: "badges",
      width: 140,
      render: (badges) => {
        const items = getParticipantBadges(badges);
        if (!items.length) return <Typography.Text type="secondary">—</Typography.Text>;
        return (
          <Space size={10}>
            {items.map((badge) => (
              <Tooltip key={badge.value} title={t(badge.labelKey)}>
                <span className="public-profiles__badge">{badge.icon}</span>
              </Tooltip>
            ))}
          </Space>
        );
      },
    },
    {
      title: t("PUBLIC_PROFILES.STATUS"),
      dataIndex: "is_published",
      key: "is_published",
      width: 150,
      render: (isPublished) =>
        isPublished ? (
          <Tag color="green">{t("PUBLIC_PROFILES.STATUS_PUBLISHED")}</Tag>
        ) : (
          <Tag>{t("PUBLIC_PROFILES.STATUS_DRAFT")}</Tag>
        ),
    },
    {
      title: t("PUBLIC_PROFILES.ACTIONS"),
      key: "actions",
      width: 170,
      align: "center",
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title={t("COMMON.EDIT")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() =>
                navigate(`${ROUTES.PUBLIC_PROFILES.PATH}/${record.id}`)
              }
            />
          </Tooltip>
          <Tooltip title={t("PUBLIC_PROFILES.OPEN")}>
            <Button
              type="text"
              icon={<GlobalOutlined />}
              disabled={!record.is_published}
              onClick={() =>
                window.open(`${SITE_URL}/${record.slug}`, "_blank")
              }
            />
          </Tooltip>
          <Popconfirm
            title={t("PUBLIC_PROFILES.DELETE_CONFIRM")}
            onConfirm={() => handleDelete(record.id)}
            okText={t("USER_SETTINGS.CONFIRM")}
            cancelText={t("USER_SETTINGS.CANCEL")}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="public-profiles">
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap="middle"
        className="public-profiles__header"
      >
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {t("PUBLIC_PROFILES.MENU_TITLE")}
        </Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate(`${ROUTES.PUBLIC_PROFILES.PATH}/new`)}
        >
          {t("PUBLIC_PROFILES.CREATE")}
        </Button>
      </Flex>

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={profiles}
        columns={columns}
        pagination={false}
        locale={{
          emptyText: (
            <Empty description={t("PUBLIC_PROFILES.EMPTY")}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() =>
                  navigate(`${ROUTES.PUBLIC_PROFILES.PATH}/new`)
                }
              >
                {t("PUBLIC_PROFILES.CREATE")}
              </Button>
            </Empty>
          ),
        }}
      />
    </div>
  );
}

export default PublicProfilesList;
