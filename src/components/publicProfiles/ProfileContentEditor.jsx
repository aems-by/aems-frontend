import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Dropdown,
  Flex,
  Image,
  Input,
  Popconfirm,
  Space,
  Typography,
  Upload,
  message,
} from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CloseOutlined,
  DeleteOutlined,
  PictureOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { publicProfileApi } from "@/api";
import { API_URL } from "@/const";

const BLOCK_TYPES = [
  "text",
  "metrics",
  "table",
  "photos",
  "achievements",
  "yandex_music",
];

// пустой блок выбранного типа
const createBlock = (type) => {
  switch (type) {
    case "metrics":
      return { type: "metrics", title: "", items: [] };
    case "table":
      return { type: "table", title: "", columns: ["", ""], rows: [["", ""]] };
    case "photos":
      return { type: "photos", title: "", images: [] };
    case "achievements":
      return { type: "achievements", title: "", items: [] };
    case "yandex_music":
      // токен сюда не попадает: content публичный, токен живёт на сервере
      return { type: "yandex_music", title: "" };
    case "text":
    default:
      return { type: "text", title: "", body: "" };
  }
};

/**
 * Редактор контент-блоков публичного профиля.
 * Блоки: текст, показатели, таблица (строки/столбцы), фото, достижения.
 * Порядок блоков меняется кнопками вверх/вниз.
 *
 * @param content - массив блоков
 * @param onChange - колбэк с новым массивом блоков
 * @param profileId - id сохранённого профиля (для загрузки фото);
 *                    null — профиль ещё не создан
 */
function ProfileContentEditor({ content, onChange, profileId, canUpload }) {
  const { t } = useTranslation();

  const updateBlock = (index, patch) =>
    onChange(
      content.map((block, i) => (i === index ? { ...block, ...patch } : block))
    );
  const removeBlock = (index) =>
    onChange(content.filter((_, i) => i !== index));
  const moveBlock = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= content.length) return;
    const next = [...content];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const addBlock = (type) => onChange([...content, createBlock(type)]);

  // ── «Показатели» ────────────────────────────────────────────
  const updateMetricItems = (block, index, items) =>
    updateBlock(index, { items });

  // ── «Таблица» ───────────────────────────────────────────────
  const setColumnTitle = (block, index, colIndex, value) =>
    updateBlock(index, {
      columns: block.columns.map((column, i) =>
        i === colIndex ? value : column
      ),
    });
  const setCell = (block, index, rowIndex, colIndex, value) =>
    updateBlock(index, {
      rows: block.rows.map((row, ri) =>
        ri === rowIndex
          ? row.map((cell, ci) => (ci === colIndex ? value : cell))
          : row
      ),
    });
  const addRow = (block, index) =>
    updateBlock(index, {
      rows: [...(block.rows || []), (block.columns || []).map(() => "")],
    });
  const removeRow = (block, index, rowIndex) =>
    updateBlock(index, {
      rows: block.rows.filter((_, i) => i !== rowIndex),
    });
  const addColumn = (block, index) =>
    updateBlock(index, {
      columns: [...(block.columns || []), ""],
      rows: (block.rows || []).map((row) => [...row, ""]),
    });
  const removeColumn = (block, index, colIndex) => {
    if ((block.columns || []).length <= 1) return;
    updateBlock(index, {
      columns: block.columns.filter((_, i) => i !== colIndex),
      rows: (block.rows || []).map((row) =>
        row.filter((_, i) => i !== colIndex)
      ),
    });
  };

  // ── «Фото» ──────────────────────────────────────────────────
  const handlePhotosUpload = async (index, files) => {
    if (!profileId) {
      message.warning(t("PUBLIC_PROFILES.SAVE_FIRST"));
      return;
    }
    try {
      const { paths } = await publicProfileApi.uploadPhotos(profileId, files);
      const block = content[index];
      updateBlock(index, {
        images: [...(block.images || []), ...(paths || [])],
      });
      message.success(t("PUBLIC_PROFILES.PHOTOS_UPLOADED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    }
  };

  // ── «Достижения» ────────────────────────────────────────────
  const updateAchievementItems = (block, index, items) =>
    updateBlock(index, { items });

  // ── «Яндекс Музыка» ─────────────────────────────────────────
  // Токен — отдельное поле, а не содержимое блока: content публичный,
  // токен хранится только на сервере (см. yandex_music_tokens).
  const [ymTokenStatus, setYmTokenStatus] = useState("unknown"); // unknown | saved | missing
  const [ymTokenInput, setYmTokenInput] = useState("");
  const [ymTokenBusy, setYmTokenBusy] = useState(false);

  useEffect(() => {
    if (!profileId) {
      setYmTokenStatus("missing");
      return;
    }
    let isCancelled = false;
    publicProfileApi
      .getYandexToken(profileId)
      .then((data) => {
        if (!isCancelled) setYmTokenStatus(data.has_token ? "saved" : "missing");
      })
      .catch(() => {
        if (!isCancelled) setYmTokenStatus("unknown");
      });
    return () => {
      isCancelled = true;
    };
  }, [profileId]);

  const saveYandexToken = async () => {
    if (!profileId) {
      message.warning(t("PUBLIC_PROFILES.SAVE_FIRST"));
      return;
    }
    const value = ymTokenInput.trim();
    if (!value) return;
    setYmTokenBusy(true);
    try {
      await publicProfileApi.setYandexToken(profileId, value);
      setYmTokenStatus("saved");
      setYmTokenInput("");
      message.success(t("PUBLIC_PROFILES.YM_TOKEN_SAVED"));
    } catch (error) {
      const code = error?.response?.data?.detail?.error;
      message.error(
        code === "yandex token invalid"
          ? t("PUBLIC_PROFILES.YM_TOKEN_INVALID")
          : t("MESSAGES.ERROR")
      );
    } finally {
      setYmTokenBusy(false);
    }
  };

  const deleteYandexToken = async () => {
    setYmTokenBusy(true);
    try {
      await publicProfileApi.deleteYandexToken(profileId);
      setYmTokenStatus("missing");
      message.success(t("PUBLIC_PROFILES.YM_TOKEN_REMOVED"));
    } catch {
      message.error(t("MESSAGES.ERROR"));
    } finally {
      setYmTokenBusy(false);
    }
  };

  const renderBlockHeader = (block, index) => (
    <Flex
      justify="space-between"
      align="center"
      className="profile-block__header"
    >
      <Typography.Text strong>
        {t(`PUBLIC_PROFILES.BLOCK_${block.type.toUpperCase()}`)}
      </Typography.Text>
      <Space size={2}>
        <Button
          type="text"
          size="small"
          icon={<ArrowUpOutlined />}
          disabled={index === 0}
          onClick={() => moveBlock(index, -1)}
        />
        <Button
          type="text"
          size="small"
          icon={<ArrowDownOutlined />}
          disabled={index === content.length - 1}
          onClick={() => moveBlock(index, 1)}
        />
        <Button
          type="text"
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeBlock(index)}
        />
      </Space>
    </Flex>
  );

  const renderBlock = (block, index) => {
    const body = (() => {
      switch (block.type) {
        case "text":
          return (
            <Input.TextArea
              rows={5}
              value={block.body ?? ""}
              placeholder={t("PUBLIC_PROFILES.TEXT_BODY")}
              onChange={(e) => updateBlock(index, { body: e.target.value })}
            />
          );

        case "metrics":
          return (
            <Flex vertical gap="small">
              {(block.items || []).map((item, itemIndex) => (
                <Space key={itemIndex} align="baseline" wrap>
                  <Input
                    size="small"
                    style={{ width: 230 }}
                    placeholder={t("PUBLIC_PROFILES.METRIC_LABEL")}
                    value={item.label}
                    onChange={(e) =>
                      updateMetricItems(
                        block,
                        index,
                        block.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, label: e.target.value }
                            : current
                        )
                      )
                    }
                  />
                  <Input
                    size="small"
                    style={{ width: 230 }}
                    placeholder={t("PUBLIC_PROFILES.METRIC_VALUE")}
                    value={item.value}
                    onChange={(e) =>
                      updateMetricItems(
                        block,
                        index,
                        block.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, value: e.target.value }
                            : current
                        )
                      )
                    }
                  />
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() =>
                      updateMetricItems(
                        block,
                        index,
                        block.items.filter((_, i) => i !== itemIndex)
                      )
                    }
                  />
                </Space>
              ))}
              <Button
                type="dashed"
                size="small"
                block
                icon={<PlusOutlined />}
                onClick={() =>
                  updateMetricItems(block, index, [
                    ...(block.items || []),
                    { label: "", value: "" },
                  ])
                }
              >
                {t("PUBLIC_PROFILES.METRIC_ADD")}
              </Button>
            </Flex>
          );

        case "table":
          return (
            <Flex vertical gap="small">
              <div className="profile-table">
                <div className="profile-table__row profile-table__row--head">
                  {(block.columns || []).map((column, colIndex) => (
                    <Input
                      key={colIndex}
                      size="small"
                      className="profile-table__input"
                      placeholder={`${t("PUBLIC_PROFILES.TABLE_COLUMN_PLACEHOLDER")} ${colIndex + 1}`}
                      value={column}
                      suffix={
                        (block.columns || []).length > 1 ? (
                          <CloseOutlined
                            className="profile-table__remove"
                            onClick={() =>
                              removeColumn(block, index, colIndex)
                            }
                          />
                        ) : null
                      }
                      onChange={(e) =>
                        setColumnTitle(block, index, colIndex, e.target.value)
                      }
                    />
                  ))}
                  <Button
                    type="text"
                    size="small"
                    icon={<PlusOutlined />}
                    title={t("PUBLIC_PROFILES.TABLE_ADD_COLUMN")}
                    onClick={() => addColumn(block, index)}
                  />
                </div>
                {(block.rows || []).map((row, rowIndex) => (
                  <div key={rowIndex} className="profile-table__row">
                    {(block.columns || []).map((_, colIndex) => (
                      <Input
                        key={colIndex}
                        size="small"
                        className="profile-table__input"
                        value={row[colIndex] ?? ""}
                        onChange={(e) =>
                          setCell(
                            block,
                            index,
                            rowIndex,
                            colIndex,
                            e.target.value
                          )
                        }
                      />
                    ))}
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeRow(block, index, rowIndex)}
                    />
                  </div>
                ))}
              </div>
              <Button
                type="dashed"
                size="small"
                icon={<PlusOutlined />}
                onClick={() => addRow(block, index)}
              >
                {t("PUBLIC_PROFILES.TABLE_ADD_ROW")}
              </Button>
            </Flex>
          );

        case "photos":
          return (
            <Flex vertical gap="small">
              <Space wrap>
                <Upload
                  multiple
                  accept=".png,.jpg,.jpeg,.webp"
                  showUploadList={false}
                  disabled={!canUpload}
                  beforeUpload={(file) => {
                    handlePhotosUpload(index, [file]);
                    return false;
                  }}
                >
                  <Button
                    size="small"
                    icon={<PictureOutlined />}
                    disabled={!canUpload}
                  >
                    {t("PUBLIC_PROFILES.PHOTOS_ADD")}
                  </Button>
                </Upload>
                {!canUpload && (
                  <Typography.Text type="secondary">
                    {t("PUBLIC_PROFILES.SAVE_FIRST")}
                  </Typography.Text>
                )}
              </Space>
              {(block.images || []).length > 0 && (
                <Flex wrap gap={10} className="profile-block__photos">
                  {block.images.map((path, imageIndex) => (
                    <div key={path} className="profile-block__photo">
                      <Image
                        src={`${API_URL}/${path}`}
                        width={130}
                        height={96}
                        style={{ objectFit: "cover", borderRadius: 8 }}
                      />
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() =>
                          updateBlock(index, {
                            images: block.images.filter(
                              (_, i) => i !== imageIndex
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </Flex>
              )}
            </Flex>
          );

        case "achievements":
          return (
            <Flex vertical gap="small">
              {(block.items || []).map((item, itemIndex) => (
                <Space key={itemIndex} align="baseline" wrap>
                  <Input
                    size="small"
                    style={{ width: 240 }}
                    placeholder={t("PUBLIC_PROFILES.ACHIEVEMENT_TITLE")}
                    value={item.title}
                    onChange={(e) =>
                      updateAchievementItems(
                        block,
                        index,
                        block.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, title: e.target.value }
                            : current
                        )
                      )
                    }
                  />
                  <Input
                    size="small"
                    style={{ width: 300 }}
                    placeholder={t("PUBLIC_PROFILES.ACHIEVEMENT_DESCRIPTION")}
                    value={item.description}
                    onChange={(e) =>
                      updateAchievementItems(
                        block,
                        index,
                        block.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, description: e.target.value }
                            : current
                        )
                      )
                    }
                  />
                  <Input
                    size="small"
                    style={{ width: 90 }}
                    placeholder={t("PUBLIC_PROFILES.ACHIEVEMENT_YEAR")}
                    value={item.year}
                    onChange={(e) =>
                      updateAchievementItems(
                        block,
                        index,
                        block.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, year: e.target.value }
                            : current
                        )
                      )
                    }
                  />
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() =>
                      updateAchievementItems(
                        block,
                        index,
                        block.items.filter((_, i) => i !== itemIndex)
                      )
                    }
                  />
                </Space>
              ))}
              <Button
                type="dashed"
                size="small"
                block
                icon={<PlusOutlined />}
                onClick={() =>
                  updateAchievementItems(block, index, [
                    ...(block.items || []),
                    { title: "", description: "", year: "" },
                  ])
                }
              >
                {t("PUBLIC_PROFILES.ACHIEVEMENT_ADD")}
              </Button>
            </Flex>
          );

        case "yandex_music":
          return (
            <Flex vertical gap="small">
              <Typography.Text type="secondary">
                {t("PUBLIC_PROFILES.YM_HINT")}
              </Typography.Text>
              <Space wrap>
                <Input.Password
                  size="small"
                  style={{ width: 320 }}
                  value={ymTokenInput}
                  placeholder={t("PUBLIC_PROFILES.YM_TOKEN_PLACEHOLDER")}
                  onChange={(e) => setYmTokenInput(e.target.value)}
                  onPressEnter={saveYandexToken}
                />
                <Button
                  size="small"
                  type="primary"
                  loading={ymTokenBusy}
                  onClick={saveYandexToken}
                >
                  {t("PUBLIC_PROFILES.YM_TOKEN_SAVE")}
                </Button>
                {ymTokenStatus === "saved" && (
                  <Popconfirm
                    title={t("PUBLIC_PROFILES.YM_TOKEN_REMOVE_CONFIRM")}
                    onConfirm={deleteYandexToken}
                  >
                    <Button size="small" danger type="text">
                      {t("PUBLIC_PROFILES.YM_TOKEN_REMOVE")}
                    </Button>
                  </Popconfirm>
                )}
              </Space>
              {ymTokenStatus === "saved" && (
                <Typography.Text type="success">
                  {t("PUBLIC_PROFILES.YM_TOKEN_STATUS_SAVED")}
                </Typography.Text>
              )}
            </Flex>
          );

        default:
          return null;
      }
    })();

    return (
      <div key={index} className="profile-block">
        {renderBlockHeader(block, index)}
        <Flex vertical gap={10}>
          <Input
            size="small"
            placeholder={t("PUBLIC_PROFILES.BLOCK_TITLE")}
            value={block.title ?? ""}
            onChange={(e) => updateBlock(index, { title: e.target.value })}
          />
          {body}
        </Flex>
      </div>
    );
  };

  return (
    <Flex vertical gap="middle" className="profile-content">
      {content.map((block, index) => renderBlock(block, index))}

      <Dropdown
        menu={{
          items: BLOCK_TYPES.map((type) => ({
            key: type,
            label: t(`PUBLIC_PROFILES.BLOCK_${type.toUpperCase()}`),
          })),
          onClick: ({ key }) => addBlock(key),
        }}
        trigger={["click"]}
      >
        <Button type="dashed" block icon={<PlusOutlined />}>
          {t("PUBLIC_PROFILES.ADD_BLOCK")}
        </Button>
      </Dropdown>
    </Flex>
  );
}

export default ProfileContentEditor;
