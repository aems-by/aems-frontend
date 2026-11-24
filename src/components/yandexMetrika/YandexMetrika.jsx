import { useEffect } from "react";
import {
  COOKIE_CONSENT_KEY,
  COOKIE_CONSENT_EVENT,
} from "@/components/cookies/CookiesNotification";

// Яндекс.Метрика (счётчик 114409969).
// Аналитические файлы cookie обрабатываются только при согласии пользователя:
// скрипт подключается после нажатия «Принять» в уведомлении о файлах cookie.
function YandexMetrika() {
  useEffect(() => {
    const loadMetrika = () => {
      (function (m, e, t, r, i, k, a) {
        m[i] =
          m[i] ||
          function () {
            (m[i].a = m[i].a || []).push(arguments);
          };
        m[i].l = 1 * new Date();
        for (var j = 0; j < document.scripts.length; j++) {
          if (document.scripts[j].src === r) {
            return;
          }
        }
        (k = e.createElement(t)), (a = e.getElementsByTagName(t)[0]);
        k.async = 1;
        k.src = r;
        a.parentNode.insertBefore(k, a);
      })(
        window,
        document,
        "script",
        "https://mc.yandex.ru/metrika/tag.js?id=114409969",
        "ym"
      );

      window.ym(114409969, "init", {
        ssr: true,
        webvisor: true,
        clickmap: true,
        ecommerce: "dataLayer",
        referrer: document.referrer,
        url: location.href,
        accurateTrackBounce: true,
        trackLinks: true,
      });
    };

    // согласие уже дано — загружаем сразу
    if (localStorage.getItem(COOKIE_CONSENT_KEY) === "true") {
      loadMetrika();
      return undefined;
    }

    // ждём решения пользователя в уведомлении о файлах cookie
    const onConsentChanged = () => {
      if (localStorage.getItem(COOKIE_CONSENT_KEY) === "true") {
        loadMetrika();
      }
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, onConsentChanged);
    return () =>
      window.removeEventListener(COOKIE_CONSENT_EVENT, onConsentChanged);
  }, []);

  return (
    <noscript>
      <div>
        <img
          src="https://mc.yandex.ru/watch/114409969"
          style={{ position: "absolute", left: "-9999px" }}
          alt=""
        />
      </div>
    </noscript>
  );
}

export default YandexMetrika;
