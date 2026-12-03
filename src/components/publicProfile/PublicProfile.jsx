import Loader from "@/components/loader/Loader";
import NotFound from "@/components/notFound/Notfound";
import {
  CustomerServiceOutlined,
  GlobalOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Card,
  Empty,
  Flex,
  Image,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { SITE_URL, API_URL, getParticipantBadges } from "@/const";
import { publicProfileApi } from "@/api";
import { useTranslation } from "react-i18next";

import "./sass/public-profile.scss";

// опрос текущего трека: сервер кэширует ответ на 30 секунд,
// чаще раза в 15 секунд спрашивать незачем
const YM_POLL_MS = 15000;

/**
 * Блок «Яндекс Музыка»: текущий трек, автор, обложка.
 * Данные приходят только с нашего сервера (токен на бэке);
 * обложка тоже грузится через прокси — браузер не ходит в Яндекс.
 */
function YandexMusicBlock({ profileId, title }) {
  const { t } = useTranslation();
  const [track, setTrack] = useState(null);
  // URL обложки, которая не скачалась (сбрасывается само при смене трека:
  // адрес обложки новый) — иначе старый display:none прятал бы и новую
  const [brokenCover, setBrokenCover] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    const load = () => {
      publicProfileApi
        .getYandexTrack(profileId)
        .then((data) => {
          if (!isCancelled) setTrack(data);
        })
        .catch(() => {}); // таймаут/сеть — оставляем предыдущий трек
    };

    load();
    const timer = setInterval(load, YM_POLL_MS);
    return () => {
      isCancelled = true;
      clearInterval(timer);
    };
  }, [profileId]);

  if (!track) return null;

  // токена нет / Яндекс недоступен — блок молчит, а не пугает гостей
  if (!track.available && track.reason !== "nothing_playing") return null;

  if (!track.available) {
    return (
      <Card title={title} className="public-profile__card">
        <Typography.Text type="secondary">
          {t("PUBLIC_PROFILE.YM_NOTHING")}
        </Typography.Text>
      </Card>
    );
  }

  const artists = (track.artists || []).filter(Boolean).join(", ");
  // обложка отдаётся одним и тем же URL — без версии браузер показывает
  // кэш прошлого трека; версия = адрес трека, меняется вместе с ним
  const coverVersion = encodeURIComponent(track.track_url || track.title || "");
  const coverUrl = `${publicProfileApi.yandexCoverUrl(profileId)}?v=${coverVersion}`;

  return (
    <Card title={title} className="public-profile__card">
      <Flex gap={16} align="center" wrap>
        {track.has_cover && coverUrl !== brokenCover ? (
          <img
            key={coverUrl}
            src={coverUrl}
            alt=""
            className="public-profile__ym-cover"
            onError={() => setBrokenCover(coverUrl)}
          />
        ) : (
          <div className="public-profile__ym-cover public-profile__ym-cover--empty">
            <CustomerServiceOutlined />
          </div>
        )}
        <Flex vertical gap={4} style={{ minWidth: 0, flex: 1 }}>
          {track.track_url ? (
            <a
              href={track.track_url}
              target="_blank"
              rel="noopener noreferrer"
              className="public-profile__ym-link"
            >
              <Typography.Text strong>{track.title}</Typography.Text>
            </a>
          ) : (
            <Typography.Text strong>{track.title}</Typography.Text>
          )}
          {artists && (
            <Typography.Text type="secondary">{artists}</Typography.Text>
          )}
          <Space size={8} wrap>
            {track.playing && (
              <Tag color="green">{t("PUBLIC_PROFILE.YM_PLAYING")}</Tag>
            )}
            {track.device && (
              <Typography.Text type="secondary">{track.device}</Typography.Text>
            )}
          </Space>
        </Flex>
      </Flex>
    </Card>
  );
}

/**
 * Публичный профиль: aems.by/{slug}.
 * Отдельная страница, созданная администратором с нуля:
 * шапка (имя, фото, бейджи) + контент-блоки. Доступна
 * без авторизации.
 */
function PublicProfile() {
  const { t } = useTranslation();
  const { slug } = useParams();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setIsNotFound(false);
    setProfile(null);

    publicProfileApi
      .getBySlug(slug)
      .then((data) => {
        if (!isCancelled) setProfile(data);
      })
      .catch(() => {
        if (!isCancelled) setIsNotFound(true);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [slug]);

  if (isLoading) {
    return <Loader show />;
  }

  if (isNotFound || !profile) {
    // несуществующий slug — стандартная страница 404 (как раньше)
    return <NotFound />;
  }

  const badges = getParticipantBadges(profile.badges);
  const blocks = Array.isArray(profile.content) ? profile.content : [];

  // блок «Таблица» → колонки/данные antd Table
  const buildTableData = (block) => {
    const columns = block.columns || [];
    return {
      columns: columns.map((column, index) => ({
        title: column || `#${index + 1}`,
        dataIndex: `c${index}`,
        key: `c${index}`,
        render: (value) => value || "—",
      })),
      dataSource: (block.rows || []).map((row, rowIndex) => ({
        key: rowIndex,
        ...columns.reduce(
          (acc, _, columnIndex) => ({
            ...acc,
            [`c${columnIndex}`]: row[columnIndex] ?? "",
          }),
          {}
        ),
      })),
    };
  };

  const renderBlock = (block, index) => {
    // «Яндекс Музыка» рендерит себя сама: без токена или когда
    // ничего не играет — блок может ничего не показать
    if (block.type === "yandex_music") {
      return (
        <YandexMusicBlock
          key={index}
          profileId={profile.id}
          title={block.title || t("PUBLIC_PROFILES.BLOCK_YANDEX_MUSIC")}
        />
      );
    }

    const cardTitle = block.title || undefined;

    let body = null;
    switch (block.type) {
      case "text": {
        const paragraphs = (block.body || "")
          .split("\n")
          .map((paragraph) => paragraph.trim())
          .filter(Boolean);
        body = paragraphs.length > 0 ? (
          <Flex vertical gap={12}>
            {paragraphs.map((paragraph, paragraphIndex) => (
              <Typography.Paragraph
                key={paragraphIndex}
                className="public-profile__bio"
              >
                {paragraph}
              </Typography.Paragraph>
            ))}
          </Flex>
        ) : null;
        break;
      }

      case "metrics": {
        const items = (block.items || []).filter(
          (item) => item.label || item.value
        );
        body = items.length > 0 ? (
          <div className="public-profile__metrics">
            {items.map((item, itemIndex) => (
              <div
                key={itemIndex}
                className="public-profile__metric public-profile__metric--custom"
              >
                <Typography.Text
                  type="secondary"
                  className="public-profile__metric-label"
                >
                  {item.label}
                </Typography.Text>
                <Typography.Text
                  strong
                  className="public-profile__metric-value"
                >
                  {item.value}
                </Typography.Text>
              </div>
            ))}
          </div>
        ) : null;
        break;
      }

      case "table": {
        const { columns, dataSource } = buildTableData(block);
        body = columns.length > 0 && dataSource.length > 0 ? (
          <Table
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size="middle"
            scroll={{ x: "max-content" }}
            className="public-profile__table"
          />
        ) : null;
        break;
      }

      case "photos": {
        const images = (block.images || []).filter(Boolean);
        body = images.length > 0 ? (
          <Flex wrap="wrap" gap={12} className="public-profile__gallery">
            {images.map((path) => (
              <Image
                key={path}
                src={`${API_URL}/${path}`}
                width={200}
                height={140}
                style={{ objectFit: "cover", borderRadius: 10 }}
              />
            ))}
          </Flex>
        ) : null;
        break;
      }

      case "achievements": {
        const items = (block.items || []).filter((item) => item.title);
        body = items.length > 0 ? (
          <Flex vertical gap={14}>
            {items.map((item, itemIndex) => (
              <div key={itemIndex} className="public-profile__achievement">
                <Space align="start" size={10} wrap>
                  {item.year && <Tag color="blue">{item.year}</Tag>}
                  <div className="public-profile__achievement-body">
                    <Typography.Text strong>{item.title}</Typography.Text>
                    {item.description && (
                      <Typography.Text
                        type="secondary"
                        className="public-profile__achievement-desc"
                      >
                        {item.description}
                      </Typography.Text>
                    )}
                  </div>
                </Space>
              </div>
            ))}
          </Flex>
        ) : null;
        break;
      }

      default:
        body = null;
    }

    if (!body && !cardTitle) {
      return null;
    }

    return (
      <Card
        key={index}
        title={cardTitle}
        className="public-profile__card"
      >
        {body}
      </Card>
    );
  };

  return (
    <div className="public-profile">
      <Helmet>
        <title>{profile.name ? `${profile.name} — AEMS` : "AEMS.by"}</title>
        <meta property="og:title" content={profile.name || "AEMS.by"} />
      </Helmet>

      {/* шапка профиля: фото, имя, бейджи, адрес */}
      <Card className="public-profile__hero">
        {/* antd Flex: wrap только строкой "wrap" — булев true игнорируется */}
        <Flex gap={24} wrap="wrap" align="start">
          {profile.photo_path ? (
            <img
              src={`${API_URL}/${profile.photo_path}`}
              alt={profile.name}
              className="public-profile__photo"
            />
          ) : (
            <div className="public-profile__photo public-profile__photo--empty">
              <UserOutlined />
            </div>
          )}
          <Flex vertical gap={10} className="public-profile__hero-body">
            <Typography.Title level={2} className="public-profile__name">
              {profile.name}
              {badges.length > 0 && (
                <span className="public-profile__badges">
                  {badges.map((badge) => (
                    <Tooltip key={badge.value} title={t(badge.labelKey)}>
                      <span className="public-profile__badge">
                        {badge.icon}
                      </span>
                    </Tooltip>
                  ))}
                </span>
              )}
            </Typography.Title>

            <Typography.Text type="secondary" className="public-profile__url">
              <GlobalOutlined /> {SITE_URL}/{profile.slug}
            </Typography.Text>
          </Flex>
        </Flex>
      </Card>

      {/* контент-блоки, созданные администратором */}
      {blocks.length > 0 ? (
        <Flex vertical gap={24}>
          {blocks.map((block, index) => renderBlock(block, index))}
        </Flex>
      ) : (
        <Card className="public-profile__card">
          <Empty
            description={t("PUBLIC_PROFILE.NO_CONTENT")}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      )}

      <div className="public-profile__footer">
        <Typography.Text type="secondary">
          AEMS.by — {t("PUBLIC_PROFILE.TITLE")}
        </Typography.Text>
      </div>
    </div>
  );
}

export default PublicProfile;
