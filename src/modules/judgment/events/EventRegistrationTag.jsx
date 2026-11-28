import { Flex, Switch, Typography } from "antd";
import { useTranslation } from "react-i18next";

import "./sass/events.scss";

// Выбор создателя: показывать ли на карточке мероприятия бейдж
// «Публичная регистрация». Только для event_type == "registration".
// Значение живёт в состоянии формы (values), не в Form.Item —
// переключатель не требует валидации.
function EventRegistrationTag({ name, value, onChange: onChangeBase, form }) {
  const { t } = useTranslation();

  const onChange = (checked) => {
    onChangeBase({ [name]: checked });
    form?.setFieldsValue({ [name]: checked });
  };

  return (
    <Flex vertical gap={4} className="events__event-registration-tag">
      <Typography.Text>{t("EVENTS.SHOW_REGISTRATION_TAG")}</Typography.Text>
      <Flex align="center" gap={8}>
        <Switch checked={value !== false} onChange={onChange} />
        <Typography.Text type="secondary">
          {t("EVENTS.SHOW_REGISTRATION_TAG_HINT")}
        </Typography.Text>
      </Flex>
    </Flex>
  );
}

export default EventRegistrationTag;
