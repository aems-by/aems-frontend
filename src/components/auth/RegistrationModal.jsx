import React, { useEffect, useState } from "react";
import { debounce } from "lodash";
import { useDispatch, useSelector } from "react-redux";
import { getUsersSelector, setUser, getUsers } from "@/store/users";
import UserEmailInput from "@/modules/user/UserEmailInput";
import UserFirstnameInput from "@/modules/user/UserFirstnameInput";
import UserLastnameInput from "@/modules/user/UserLastnameInput";
import UserOrganizationInput from "@/modules/user/UserOrganizationInput";
import UserPasswordInput from "@/modules/user/UserPasswordInput";
import UserPatronymicInput from "@/modules/user/UserPatronymicInput";
import UserPasswordConfirmationInput from "@/modules/user/UserPasswordConfirmationInput";
import UserPhoneInput from "@/modules/user/UserPhoneInput";
import {
  Button,
  Form,
  message,
  Modal,
  Space,
  Typography,
  Flex,
  Checkbox,
} from "antd";
import FormItem from "antd/es/form/FormItem";
import { useNavigate } from "react-router-dom";
import { userApi } from "@/api";
import { ROUTES, PENDING_VERIFICATION_EMAIL_KEY } from "@/const";
import { Trans, useTranslation } from "react-i18next";
import Captcha from "@/components/auth/Captcha";
import LegalDocumentModal from "@/components/userSupport/LegalDocumentModal";

function RegistrationModal({ isOpen, onOk, onCancel }) {
  const { t } = useTranslation();
  const [isLoading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [passwordToConfirm, setPasswordToConfirm] = useState();
  const [areTermsAccepted, setAreTermsAccepted] = useState(false);
  const [isPdConsentAccepted, setIsPdConsentAccepted] = useState(false);
  // токен Cloudflare Turnstile (проверяется на сервере при регистрации)
  const [captchaToken, setCaptchaToken] = useState("");
  // одноразовый токен: после каждой попытки сбрасываем виджет
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [legalDoc, setLegalDoc] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onFinish = async () => {
    setLoading(true);

    const body = {
      email: form.getFieldValue("email"),
      first_name: form.getFieldValue("first_name"),
      second_name: form.getFieldValue("second_name"),
      third_name: form.getFieldValue("third_name"),
      phone: form.getFieldValue("phone"),
      educational_institution: form.getFieldValue("organization"),
      password: form.getFieldValue("password"),
      // юридические согласия (требования законодательства)
      personal_data_consent: isPdConsentAccepted,
      user_agreement_accepted: areTermsAccepted,
      captcha_token: captchaToken || null,
    };

    try {
      await userApi.registerUser(body);
      // почту нужно подтвердить одноразовым кодом из письма
      localStorage.setItem(PENDING_VERIFICATION_EMAIL_KEY, body.email);
      message.success(t("COMMON.REGISTRATION_APPLICATION_SENT"));
      form.resetFields();
      onOk();
      navigate(ROUTES.VERIFY_EMAIL.PATH);
    } catch {}

    // токен капчи одноразовый — готовим виджет к повторной попытке
    setCaptchaToken("");
    setCaptchaResetKey((key) => key + 1);
    setLoading(false);
  };

  const onFinishFailed = () => {
    message.error(t("MESSAGES.CHECK_FIELDS"));
  };

  const onValuesChange = debounce(() => {
    setPasswordToConfirm(form.getFieldValue("password"));
  }, 300);

  const onCheckedChange = (e) => {
    setAreTermsAccepted(e.target.checked);
  };

  const onPdConsentChange = (e) => {
    setIsPdConsentAccepted(e.target.checked);
  };

  return (
    <>
    <Modal
      title={t("COMMON.REGISTRATION")}
      className="user-control__modal"
      open={isOpen}
      onOk={onOk}
      onCancel={onCancel}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        variant="filled"
        requiredMark="Default"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        onValuesChange={onValuesChange}
      >
        <UserLastnameInput name="second_name" />
        <UserFirstnameInput name="first_name" />
        <UserPatronymicInput name="third_name" />
        <UserEmailInput name="email" checkEmailAvailability={true} />
        <UserPasswordInput required name="password" />
        <UserPasswordConfirmationInput
          required
          name="password_confirmation"
          compareTo={passwordToConfirm}
        />
        <UserPhoneInput name="phone" />
        <UserOrganizationInput name="organization" />
        <FormItem>
          <Captcha
            action="register"
            onSuccess={setCaptchaToken}
            resetKey={captchaResetKey}
          />
        </FormItem>
        <Space>
          <FormItem>
            <Flex vertical gap="middle">
              <Checkbox checked={isPdConsentAccepted} onChange={onPdConsentChange}>
                <Typography.Text type="secondary">
                  <Trans
                    i18nKey="COMMON.CONSENT_PD_LABEL"
                    components={{
                      link: (
                        <Typography.Link
                          onClick={(event) => {
                            event.stopPropagation();
                            event.preventDefault();
                            setLegalDoc("personal-data");
                          }}
                        />
                      ),
                    }}
                  />
                </Typography.Text>
              </Checkbox>
              <Checkbox checked={areTermsAccepted} onChange={onCheckedChange}>
                <Typography.Text type="secondary">
                  <Trans
                    i18nKey="COMMON.ACCEPT_AGREEMENT_LABEL"
                    components={{
                      link: (
                        <Typography.Link
                          onClick={(event) => {
                            event.stopPropagation();
                            event.preventDefault();
                            setLegalDoc("agreement");
                          }}
                        />
                      ),
                    }}
                  />
                </Typography.Text>
              </Checkbox>
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                disabled={!areTermsAccepted || !isPdConsentAccepted}
              >
                {t("COMMON.REQUEST_FOR_REGISTRATION")}
              </Button>
              <Typography.Text type="secondary" style={{ textAlign: "center" }}>
                {t("COMMON.REQUEST_FOR_REGISTRATION_INFO")}
              </Typography.Text>
            </Flex>
          </FormItem>
        </Space>
      </Form>
    </Modal>
    <LegalDocumentModal
      open={!!legalDoc}
      doc={legalDoc}
      onClose={() => setLegalDoc(null)}
    />
    </>
  );
}

export default RegistrationModal;
