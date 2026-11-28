import { Typography, Flex, InputNumber, Radio } from "antd";
import FormItem from "antd/es/form/FormItem";
import { useTranslation } from "react-i18next";

import EventRegistrationTag from "./EventRegistrationTag";

import "./sass/events.scss";

// Form.Item инжектит value/onChange в прямого ребёнка; Flex раздаёт их
// в DOM-div, и change от инпутов долетает до обработчика формы со строковым
// значением (InputNumber теряет тип). Контейнер отбрасывает инжект —
// значения держим в состоянии модалки и в form через setFieldsValue.
function FieldContainer({ gap = 4, children }) {
  return <Flex vertical gap={gap}>{children}</Flex>;
}

// Настройки приёма заявок для мероприятия
// (только event_type == "registration"):
//  * режим приёма — автоматически или вручную;
//  * лимит мест — опционально, без значения лимита нет.
function EventRegistrationSettings({
  modeName,
  capacityName,
  modeValue,
  capacityValue,
  tagName = "show_registration_tag",
  tagValue,
  onChange: onChangeBase,
  form,
}) {
  const { t } = useTranslation();

  const onModeChange = (e) => {
    onChangeBase({ [modeName]: e.target.value });
    form.setFieldsValue({ [modeName]: e.target.value });
  };

  const onCapacityChange = (value) => {
    onChangeBase({ [capacityName]: value });
    form.setFieldsValue({ [capacityName]: value });
  };

  return (
    <Flex vertical gap={16}>
      <FormItem
        name={modeName}
        hasFeedback
        validateFirst
        rules={[{ required: true, message: t("RULES.PLEASE_CHOOSE_REGISTRATION_MODE") }]}
      >
        <FieldContainer>
          <Typography.Text>{t("EVENTS.REGISTRATION_MODE")}</Typography.Text>
          <Radio.Group
            value={modeValue || "auto"}
            onChange={onModeChange}
            id="registration_mode_radio"
          >
            <Flex vertical gap={6}>
              <Radio value="auto">{t("EVENTS.REGISTRATION_MODE_AUTO")}</Radio>
              <Radio value="manual">{t("EVENTS.REGISTRATION_MODE_MANUAL")}</Radio>
            </Flex>
          </Radio.Group>
        </FieldContainer>
      </FormItem>

      <FormItem
        name={capacityName}
        hasFeedback
        validateFirst
        rules={[
          {
            validator(_, value) {
              if (value === null || value === undefined || value === "") {
                return Promise.resolve();
              }
              if (!Number.isInteger(value) || value < 1) {
                return Promise.reject(
                  new Error(t("RULES.CAPACITY_MUST_BE_POSITIVE"))
                );
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <FieldContainer>
          <Typography.Text>{t("EVENTS.CAPACITY_LIMIT")}</Typography.Text>
          <InputNumber
            min={1}
            step={1}
            style={{ width: "100%" }}
            value={capacityValue}
            onChange={onCapacityChange}
            placeholder={t("EVENTS.CAPACITY_LIMIT_PLACEHOLDER")}
            id="capacity_limit_input"
          />
          <Typography.Text type="secondary">
            {t("EVENTS.CAPACITY_LIMIT_HINT")}
          </Typography.Text>
        </FieldContainer>
      </FormItem>

      <EventRegistrationTag
        name={tagName}
        value={tagValue}
        onChange={onChangeBase}
        form={form}
      />
    </Flex>
  );
}

export default EventRegistrationSettings;
