import { useEffect, useRef } from "react";
import { TURNSTILE_SITEKEY } from "@/const";

const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let turnstilePromise = null;

// Один раз подгружаем официальный скрипт Turnstile
const loadTurnstile = () => {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (!turnstilePromise) {
    turnstilePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return turnstilePromise;
};

// Cloudflare Turnstile: рендерит виджет и отдаёт токен (captcha_token)
// родителю для серверной проверки через siteverify.
// Токен одноразовый — после каждой неудачной попытки родитель меняет
// resetKey, и виджет сбрасывается, чтобы пользователь мог повторить.
function Captcha({ onSuccess, action = "login", resetKey = 0 }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    let alive = true;
    loadTurnstile()
      .then((turnstile) => {
        if (!alive || !containerRef.current) return;
        if (widgetIdRef.current === null) {
          widgetIdRef.current = turnstile.render(containerRef.current, {
            sitekey: TURNSTILE_SITEKEY,
            action,
            callback: (token) => onSuccessRef.current?.(token),
            "expired-callback": () => onSuccessRef.current?.(""),
            "error-callback": () => onSuccessRef.current?.(""),
          });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [action]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      onSuccessRef.current?.("");
    }
  }, [resetKey]);

  return <div ref={containerRef} />;
}

export default Captcha;
