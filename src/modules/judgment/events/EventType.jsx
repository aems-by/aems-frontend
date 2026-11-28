import { Segmented, Typography, Flex } from "antd";
import FormItem from "antd/es/form/FormItem";
import { TrophyOutlined, FormOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

import "./sass/events.scss";

// Form.Item инжектит value/onChange в прямого ребёнка. Если ребёнок — Flex,
// он раздаёт их в DOM-div, и change от radio-инпутов сегмента (их value по
// умолчанию "on") долетает до обработчика формы: event_type становился "on"
// и ни одна опция не совпадала. Контейнер отбрасывает инжект — значение
// держим в состоянии модалки и в form через setFieldsValue.
function FieldTypeContainer({ children }) {
  return <Flex vertical gap={4}>{children}</Flex>;
}

// Тип события: соревнование (компетенции, положение, судейство)
// или мероприятие (только регистрация участников).
function EventType({ name, value, onChange: onChangeBase, form }) {
  const { t } = useTranslation();

  const options = [
    {
      value: "competition",
      label: (
        <Flex gap={6} align="center">
          <TrophyOutlined />
          {t("EVENTS.TYPE_COMPETITION")}
        </Flex>
      ),
    },
    {
      value: "registration",
      label: (
        <Flex gap={6} align="center">
          <FormOutlined />
          {t("EVENTS.TYPE_REGISTRATION_ONLY")}
        </Flex>
      ),
    },
  ];

  const onChange = (next) => {
    onChangeBase({ [name]: next });
    form.setFieldsValue({ [name]: next });
  };

  return (
    <FormItem name={name} hasFeedback validateFirst>
      <FieldTypeContainer>
        <Typography.Text>{t("EVENTS.EVENT_TYPE")}</Typography.Text>
        <Segmented
          block
          options={options}
          value={value || "competition"}
          onChange={onChange}
          id="event_type_segmented"
        />
        <Typography.Text type="secondary">
          {value === "registration"
            ? t("EVENTS.EVENT_TYPE_REGISTRATION_HINT")
            : t("EVENTS.EVENT_TYPE_COMPETITION_HINT")}
        </Typography.Text>
      </FieldTypeContainer>
    </FormItem>
  );
}

export default EventType;
