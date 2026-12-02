import {
  EditOutlined,
  InfoCircleOutlined,
  UsergroupAddOutlined,
  DeleteOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { paginationLocale, tableLocale, ROUTES } from "@/const";
import { changeDateFormat } from "@/utils";
import { eventApi } from "@/api";
import {
  Button,
  Flex,
  List,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  Modal,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getUserSelector } from "@/store/users";
import { getTranslation } from "@/utils";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

function JudgmentEventsTable({ EventsData, onDelete }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: userProfile } = useSelector(getUserSelector);

  // чужое мероприятие — создано другим пользователем (видно
  // администратору с адреса полного доступа)
  const isForeign = (owner_id) =>
    owner_id != null &&
    userProfile?.id != null &&
    owner_id !== userProfile.id;

  const columns = [
    {
      title: t("EVENTS.NAME_OF_EVENT"),
      key: "nameEvent",
      render: ({ event }) => (
        <Space size={8} wrap>
          <Typography.Text>{event?.name}</Typography.Text>
          {event?.event_type === "registration" && (
            <Tag color="blue">{t("EVENTS.TYPE_REGISTRATION_ONLY")}</Tag>
          )}
          {isForeign(event?.owner_id) && (
            <Tooltip title={t("COMMON.CREATED_BY_OTHER_USER")}>
              <Tag color="orange">{t("COMMON.CREATED_BY_OTHER_USER_SHORT")}</Tag>
            </Tooltip>
          )}
        </Space>
      ),
      sorter: (a, b) => a.event.name.localeCompare(b.event.name),
    },
    {
      title: t("COMMON.NOMINATIONS"),
      key: "nominations",
      render: (_, { nominations }) => (
        <List
          locale={{
            emptyText: t("COMMON.NO_NOMINATIONS"),
          }}
          split={false}
          dataSource={nominations}
          renderItem={(item) => (
            <List.Item>
              <Typography.Text>{`${item.name}`}</Typography.Text>
            </List.Item>
          )}
        />
      ),
    },
    {
      title: t("EVENTS.DATE_OF_EVENT"),
      key: "dateEvent",
      render: (data) =>
        changeDateFormat(data.event?.holding_start_date) !==
        changeDateFormat(data.event?.holding_finish_date)
          ? `${t("COMMON.FROM")} ${changeDateFormat(
              data.event?.holding_start_date
            )} ${t("COMMON.TO")} ${changeDateFormat(
              data.event?.holding_finish_date
            )}`
          : changeDateFormat(data.event?.holding_start_date),
      sorter: (a, b) =>
        new Date(a.event.holding_start_date) -
        new Date(b.event.holding_start_date),
    },
    {
      title: t("COMMON.ACTIONS"),
      key: "action",
      render: ({ event }) => {
        const startDate = dayjs(event.registration_start_date);
        const finishDate = dayjs(event.registration_finish_date);
        const currentDate = dayjs();

        return (
          <Flex>
            <Tooltip title={t("COMMON.EDIT")}>
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() =>
                  navigate(ROUTES.JUDGMENT_EVENT_SETTINGS.PATH(event.id))
                }
              />
            </Tooltip>
            <Tooltip title={t("EVENTS.EVENT_DESCRIPTION")}>
              <Button
                type="text"
                icon={<InfoCircleOutlined />}
                onClick={() =>
                  navigate(ROUTES.EVENTS_DESCRIPTION.PATH(event.id))
                }
              />
            </Tooltip>
            {event.event_type === "registration" ? (
              // у мероприятия компетенций нет — вместо регистрации
              // участников открываем заявки
              <Tooltip title={t("EVENTS.OPEN_REGISTRATIONS")}>
                <Button
                  type="text"
                  icon={<UnorderedListOutlined />}
                  onClick={() =>
                    navigate(ROUTES.JUDGMENT_EVENT_REGISTRATIONS.PATH(event.id))
                  }
                />
              </Tooltip>
            ) : (
              finishDate >= currentDate &&
              startDate <= currentDate && (
                <Tooltip title={t("EVENTS.PARTICIPANT_REGISTRATION")}>
                  <Button
                    type="text"
                    icon={<UsergroupAddOutlined />}
                    onClick={() =>
                      navigate(ROUTES.EVENTS_REGISTRATION.PATH(event.id))
                    }
                  />
                </Tooltip>
              )
            )}
            <Tooltip title={t("COMMON.DELETE")}>
              <Button
                type="text"
                icon={<DeleteOutlined />}
                onClick={() => deleteEvent(event.id)}
              />
            </Tooltip>
          </Flex>
        );
      },
    },
  ];

  const deleteEvent = async (eventID) => {
    Modal.confirm({
      title: t("COMMON.ARE_YOU_SURE"),
      content: t("EVENTS.ARE_YOU_SURE_REMOVE_EVENT"),
      footer: (_, { OkBtn, CancelBtn }) => (
        <>
          <OkBtn />
          <CancelBtn />
        </>
      ),
      okText: t("COMMON.YES"),
      onOk: async () => {
        const params = {
          event_id: eventID,
        };

        try {
          await eventApi.deleteEvent(params);
          message.success(t("EVENTS.EVENT_DELETION_SUCCESS"));
        } catch {}

        await onDelete();
      },
      cancelText: t("COMMON.CANCEL"),
    });
  };

  return (
    <Table
      locale={getTranslation(tableLocale, t)}
      dataSource={EventsData}
      pagination={{
        position: ["bottomCenter"],
        locale: getTranslation(paginationLocale, t),
      }}
      columns={columns}
    />
  );
}

export default JudgmentEventsTable;
