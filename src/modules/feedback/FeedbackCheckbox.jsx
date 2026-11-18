import { useState } from "react";
import { Flex, Checkbox, Typography } from "antd";
import FormItem from "antd/es/form/FormItem";
import { Trans, useTranslation } from "react-i18next";
import LegalDocumentModal from "@/components/userSupport/LegalDocumentModal";

function FeedbackCheckbox({ name, onChange }) {
  const { t } = useTranslation();
  const [legalDoc, setLegalDoc] = useState(null);

  const rules = [
    {
      required: true,
      message: t("RULES.REQUIRED_FIELD"),
    },
  ];

  // клик по ссылке не должен переключать чекбокс
  const openDocument = (doc) => (event) => {
    event.stopPropagation();
    event.preventDefault();
    setLegalDoc(doc);
  };

  return (
    <>
      <FormItem name={name} rules={rules}>
        <Flex gap="middle">
          <Checkbox onChange={(e) => onChange(e.target.checked)}>
            <Typography.Text type="secondary">
              <Trans
                i18nKey="COMMON.I_AGREE_WITH_USER_TERMS"
                components={{
                  agreement: (
                    <Typography.Link onClick={openDocument("agreement")} />
                  ),
                  personalData: (
                    <Typography.Link onClick={openDocument("personal-data")} />
                  ),
                }}
              />
            </Typography.Text>
          </Checkbox>
        </Flex>
      </FormItem>
      <LegalDocumentModal
        open={!!legalDoc}
        doc={legalDoc}
        onClose={() => setLegalDoc(null)}
      />
    </>
  );
}

export default FeedbackCheckbox;
