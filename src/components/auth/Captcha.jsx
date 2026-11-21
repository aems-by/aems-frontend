import { useState } from "react";
import { SmartCaptcha } from "@yandex/smart-captcha";
import { CAPTCHA_TOKEN } from "@/const";

// Рендерит SmartCaptcha и отдаёт родителю токен проверки
// (captcha_token уходит на бэкенд для серверной верификации)
function Captcha({ onSuccess }) {
  const [token, setToken] = useState("");

  const handleSuccess = (value) => {
    setToken(value);
    if (onSuccess) onSuccess(value);
  };

  return (
    <SmartCaptcha
      sitekey={CAPTCHA_TOKEN}
      onSuccess={handleSuccess}
      token={token}
    />
  );
}

export default Captcha;
