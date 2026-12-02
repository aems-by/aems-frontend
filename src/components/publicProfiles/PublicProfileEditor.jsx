import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Button,
  Checkbox,
  Divider,
  Empty,
  Flex,
  Image,
  Input,
  Popconfirm,
  Select,
  Space,
  Typography,
  Upload,
  message,
} from "antd";
import {
  DeleteOutlined,
  LinkOutlined,
  PictureOutlined,
} from "@ant-design/icons";
import Loader from "@/components/loader/Loader";
import Forbidden from "@/components/forbidden/Forbidden";
import ProfileContentEditor from "./ProfileContentEditor";
import { publicProfileApi, getMyIpInfo } from "@/api";
import { API_URL, ROUTES, SITE_URL, ParticipantBadges } from "@/const";

import "./sass/public-profiles.scss";

const SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/;

const EMPTY_PROFILE = {
  slug: "",
  name: "",
  photo_path: null,
  badges: [],
  content: [],
  is_published: true,
};

/**
 * Создание/редактирование публичного профиля (aems.by/{slug}).
 * Страница создаётся с нуля: шапка (имя, фото, бейджи) и
 * контент-блоки. Доступно только администратору с адресом
 * полного доступа — на бэке эндпоинты закрыты проверкой IP.
 */
function PublicProfileEditor() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profileId } = useParams();
  const isNew = !profileId;

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [isIpLoading, setIsIpLoading] = useState(true);
  const [ipInfo, setIpInfo] = useState(null);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    getMyIpInfo()
      .then(setIpInfo)
      .catch(() => setIpInfo(null))
      .finally(() => setIsIpLoading(false));
  }, []);

  useEffect(() => {
    if (isNew) {
      setProfile(EMPTY_PROFILE);
      setIsNotFound(false);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setIsNotFound(false);
    publicProfileApi
      .get(profileId)
      .then((data) =>
        setProfile({
          slug: data.slug,
          name: data.name ?? "",
          photo_path: data.photo_path ?? null,
          badges: data.badges ?? [],
          content: data.content ?? [],
          is_published: Boolean(data.is_published),
        })
      )
      .catch(() => setIsNotFound(true))
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);

  const isFullAccess = Boolean(ipInfo?.is_full_access);
  const setField = (patch) => setProfile((old) => ({ ...old, ...patch }));

  const handlePhotoUpload = async (file) => {
    if (isNew) return false;
    try {
      const { paths } = await publicProfileApi.uploadPhotos(profileId, [file]);
      if (paths?.[0]) setField({ photo_path: paths[0] });
      message.success(t("MESSAGES.SUCCESS_MESSAGE"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
    return false;
  };

  // пустые строки показателей/достижений и пустые блоки не сохраняем
  const cleanContent = (content) =>
    content
      .map((block) => {
        if (block.type === "metrics") {
          return {
            ...block,
            title: (block.title ?? "").trim(),
            items: (block.items || [])
              .filter(
                (item) =>
                  (item.label ?? "").trim() || (item.value ?? "").trim()
              )
              .map((item) => ({
                label: (item.label ?? "").trim(),
                value: (item.value ?? "").trim(),
              })),
          };
        }
        if (block.type === "achievements") {
          return {
            ...block,
            title: (block.title ?? "").trim(),
            items: (block.items || [])
              .filter((item) => (item.title ?? "").trim())
              .map((item) => ({
                title: item.title.trim(),
                description: (item.description ?? "").trim(),
                year: (item.year ?? "").trim(),
              })),
          };
        }
        if (block.type === "table") {
          return {
            ...block,
            title: (block.title ?? "").trim(),
            columns: (block.columns || []).map((column) =>
              (column ?? "").trim()
            ),
            rows: (block.rows || []).filter((row) =>
              row.some((cell) => (cell ?? "").trim())
            ),
          };
        }
        if (block.type === "photos") {
          return {
            ...block,
            title: (block.title ?? "").trim(),
            images: (block.images || []).filter(Boolean),
          };
        }
        return {
          ...block,
          title: (block.title ?? "").trim(),
          body: block.body ?? "",
        };
      })
      .filter((block) => {
        if (block.type === "text") return block.title || block.body;
        if (block.type === "metrics") return block.items.length > 0;
        if (block.type === "achievements") return block.items.length > 0;
        if (block.type === "table")
          return block.columns.some(Boolean) || block.rows.length > 0;
        if (block.type === "photos") return block.images.length > 0;
        return true;
      });

  const handleSave = async () => {
    if (!profile.name.trim()) {
      message.error(t("MESSAGES.CHECK_FIELDS"));
      return;
    }
    if (!SLUG_PATTERN.test(profile.slug)) {
      message.error(t("PUBLIC_PROFILES.SLUG_INVALID"));
      return;
    }

    setIsSaving(true);
    const body = {
      slug: profile.slug,
      name: profile.name.trim(),
      // "" — явное «без фото» (null на бэке означает «не трогать поле»)
      photo_path: profile.photo_path || "",
      badges: profile.badges ?? [],
      content: cleanContent(profile.content),
      is_published: Boolean(profile.is_published),
    };

    try {
      if (isNew) {
        const created = await publicProfileApi.create(body);
        message.success(t("MESSAGES.SUCCESS_MESSAGE"));
        navigate(`${ROUTES.PUBLIC_PROFILES.PATH}/${created.id}`, {
          replace: true,
        });
      } else {
        await publicProfileApi.update(profileId, {
          id: Number(profileId),
          ...body,
        });
        message.success(t("MESSAGES.SUCCESS_MESSAGE"));
      }
    } catch (error) {
      if (error?.response?.status === 409) {
        message.error(t("PUBLIC_PROFILES.SLUG_TAKEN"));
      } else if (error?.response?.status === 422) {
        message.error(t("PUBLIC_PROFILES.SLUG_INVALID"));
      } else {
        message.error(t("MESSAGES.ERROR"));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsSaving(true);
    try {
      await publicProfileApi.remove(profileId);
      message.success(t("PUBLIC_PROFILES.DELETED"));
      navigate(ROUTES.PUBLIC_PROFILES.PATH);
    } catch {
      message.error(t("MESSAGES.ERROR"));
    } finally {
      setIsSaving(false);
    }
  };

  if (isIpLoading || (!isNew && isLoading)) {
    return <Loader show />;
  }

  if (!isFullAccess) {
    return <Forbidden />;
  }

  if (isNotFound) {
    return (
      <div className="public-profiles">
        <Empty description={t("PUBLIC_PROFILES.NOT_FOUND")}>
          <Button
            type="primary"
            onClick={() => navigate(ROUTES.PUBLIC_PROFILES.PATH)}
          >
            {t("PUBLIC_PROFILES.MENU_TITLE")}
          </Button>
        </Empty>
      </div>
    );
  }

  return (
    <div className="public-profiles public-profiles__editor">
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap="middle"
        className="public-profiles__header"
      >
        <Typography.Title level={2} style={{ marginBottom: 0 }}>
          {isNew ? t("PUBLIC_PROFILES.CREATE") : t("PUBLIC_PROFILES.EDIT")}
        </Typography.Title>
        <Space>
          {!isNew && profile.is_published && (
            <Button
              icon={<LinkOutlined />}
              onClick={() =>
                window.open(`${SITE_URL}/${profile.slug}`, "_blank")
              }
            >
              {t("PUBLIC_PROFILES.OPEN")}
            </Button>
          )}
          <Button onClick={() => navigate(ROUTES.PUBLIC_PROFILES.PATH)}>
            {t("COMMON.CANCEL")}
          </Button>
        </Space>
      </Flex>
      <Divider style={{ margin: "16px 0 24px" }} />

      <Flex vertical gap="middle" className="public-profiles__form">
        {/* название в шапке профиля */}
        <label className="public-profiles__field">
          <Typography.Text strong>
            {t("PUBLIC_PROFILES.NAME")} *
          </Typography.Text>
          <Input
            value={profile.name}
            maxLength={200}
            placeholder={t("PUBLIC_PROFILES.NAME_PLACEHOLDER")}
            onChange={(e) => setField({ name: e.target.value })}
          />
        </label>

        {/* адрес профиля */}
        <label className="public-profiles__field">
          <Typography.Text strong>
            {t("PUBLIC_PROFILES.SLUG")} *
          </Typography.Text>
          <Input
            value={profile.slug}
            disabled={!isNew}
            prefix={
              <Typography.Text type="secondary">aems.by/</Typography.Text>
            }
            placeholder="developer-portal"
            onChange={(e) => setField({ slug: e.target.value.trim() })}
          />
        </label>

        {/* фото шапки */}
        <div className="public-profiles__field">
          <Typography.Text strong>{t("PUBLIC_PROFILES.PHOTO")}</Typography.Text>
          <Flex gap="middle" align="center" wrap>
            {profile.photo_path && (
              <Image
                src={`${API_URL}/${profile.photo_path}`}
                width={90}
                height={120}
                style={{ objectFit: "cover", borderRadius: 8 }}
              />
            )}
            <Space vertical size="small">
              <Upload
                accept=".png,.jpg,.jpeg,.webp"
                showUploadList={false}
                disabled={isNew}
                beforeUpload={handlePhotoUpload}
              >
                <Button
                  icon={<PictureOutlined />}
                  disabled={isNew}
                  size="small"
                >
                  {profile.photo_path
                    ? t("PUBLIC_PROFILES.PHOTO_REPLACE")
                    : t("PUBLIC_PROFILES.PHOTO_UPLOAD")}
                </Button>
              </Upload>
              {profile.photo_path && (
                <Button
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => setField({ photo_path: null })}
                >
                  {t("PUBLIC_PROFILES.PHOTO_DELETE")}
                </Button>
              )}
              {isNew && (
                <Typography.Text type="secondary">
                  {t("PUBLIC_PROFILES.SAVE_FIRST")}
                </Typography.Text>
              )}
            </Space>
          </Flex>
        </div>

        {/* бейджи шапки — видны всем посетителям профиля */}
        <div className="public-profiles__field">
          <Typography.Text strong>{t("PUBLIC_PROFILES.BADGES")}</Typography.Text>
          <Select
            mode="multiple"
            allowClear
            style={{ width: "100%" }}
            placeholder={t("PUBLIC_PROFILES.BADGES_HINT")}
            value={profile.badges}
            onChange={(badges) => setField({ badges })}
            options={ParticipantBadges.map((badge) => ({
              value: badge.value,
              label: (
                <Space size={6}>
                  {badge.icon}
                  {t(badge.labelKey)}
                </Space>
              ),
            }))}
          />
        </div>

        {/* контент-блоки */}
        <div className="public-profiles__field">
          <Typography.Text strong>{t("PUBLIC_PROFILES.CONTENT")}</Typography.Text>
          <ProfileContentEditor
            content={profile.content}
            onChange={(content) => setField({ content })}
            profileId={isNew ? null : Number(profileId)}
            canUpload={!isNew}
          />
        </div>

        <Checkbox
          checked={profile.is_published}
          onChange={(e) => setField({ is_published: e.target.checked })}
        >
          {t("PUBLIC_PROFILES.PUBLISHED")}
        </Checkbox>

        <Divider style={{ margin: "4px 0" }} />

        <Flex gap="middle" justify="space-between" wrap>
          <Space>
            <Button
              type="primary"
              loading={isSaving}
              onClick={handleSave}
            >
              {t("COMMON.SAVE")}
            </Button>
            <Button onClick={() => navigate(ROUTES.PUBLIC_PROFILES.PATH)}>
              {t("COMMON.CANCEL")}
            </Button>
          </Space>
          {!isNew && (
            <Popconfirm
              title={t("PUBLIC_PROFILES.DELETE_CONFIRM")}
              onConfirm={handleDelete}
              okText={t("USER_SETTINGS.CONFIRM")}
              cancelText={t("USER_SETTINGS.CANCEL")}
            >
              <Button danger loading={isSaving} icon={<DeleteOutlined />}>
                {t("PUBLIC_PROFILES.DELETE")}
              </Button>
            </Popconfirm>
          )}
        </Flex>
      </Flex>
    </div>
  );
}

export default PublicProfileEditor;
