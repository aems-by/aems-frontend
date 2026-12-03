<div align="center">

# aems.by — Frontend

### Веб-интерфейс платформы управления мероприятиями

[![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.x-764abc?style=flat-square&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-5.14-0170fe?style=flat-square&logo=antdesign&logoColor=white)](https://ant.design/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%202022-f7df1e?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/)

</div>

---

Фронтенд платформы **aems.by** — одностраничное приложение (SPA) для
организации соревнований: каталог мероприятий, регистрация участников,
судейство, генерация протоколов и личный кабинет по ролям.

## Стек

| Компонент | Технология |
|---|---|
| Язык | JavaScript (ES2022), JSX |
| UI-фреймворк | React 18 |
| Состояние | Redux Toolkit |
| Компоненты | Ant Design 5.14 |
| Маршрутизация | react-router 6 |
| HTTP | Axios |
| Локализация | i18next (русский, белорусский) |
| Темы | Sass (светлая / тёмная) |
| Сборка | Create React App + react-app-rewired |
| Капча | Yandex SmartCaptcha / Google reCAPTCHA |

## Структура

```
championships-frontend-dev/
├── public/
│   ├── index.html              # Точка входа, <title>, мета-теги
│   └── manifest.json           # Манифест PWA
│
├── src/
│   ├── index.jsx               # Подключение Redux, i18n, темы
│   ├── App.jsx                 # Все маршруты приложения
│   ├── ProtectedRoute.jsx      # Ролевая защита маршрутов
│   │
│   ├── api/                    # Axios-модули по сущностям
│   ├── store/                  # Redux Toolkit (слайсы)
│   │
│   ├── components/             # Страницы и экраны
│   │   ├── auth/               # Вход, регистрация, подтверждение почты
│   │   ├── mainPage/           # Главная, каталог мероприятий
│   │   ├── eventPage/          # Страница мероприятия и судейство
│   │   ├── participantPersonalCabinet/   # Личный кабинет участника
│   │   ├── userSupport/        # Обратная связь, обращения, профиль
│   │   ├── adminPanel/         # Панель администратора
│   │   └── titleAndMeta/       # Динамический <title> и og:мета
│   │
│   ├── translations/
│   │   └── locales/            # ru.json, by.json
│   ├── sass/                   # Темы: светлая, тёмная
│   ├── hooks/                  # Пользовательские хуки
│   ├── utils/                  # Хелперы (роуты, таймауты, утилиты)
│   └── const/                  # Константы и статические данные
│
├── config-overrides.js         # Переопределения CRA (react-app-rewired)
├── jsconfig.json               # Алиасы путей (@/...)
├── Dockerfile                  # Сборка и раздача статики
└── package.json
```

## Запуск

```bash
# 1. Установите зависимости
npm install

# 2. Настройте окружение
cp .env.example .env
#    REACT_APP_API_URL=        — базовый URL API
#    REACT_APP_PUBLIC_KEY=     — RSA-публичный ключ шифрования пароля
#    REACT_APP_CAPTCHA_TOKEN=  — токен капчи

# 3. Режим разработки
npm start
```

Приложение будет доступно на `http://localhost:3000`.

### Команды

| Команда | Назначение |
|---|---|
| `npm start` | Дев-сервер (react-app-rewired) |
| `npm run build` | Продакшн-сборка в `build/` |
| `npm run lint:fix` | ESLint с автоисправлением |
| `npm run prettier` | Форматирование кода |

## Сборка и деплой

```bash
npm run build
```

Результат — статика в `build/`, которую можно раздавать любым
HTTP-сервером (в проде — nginx + systemd-юнит `championships-frontend`).

### Docker

```bash
docker build -t aems-frontend .
docker run -p 3000:80 aems-frontend
```

## Особенности

- **Ролевая защита** — `ProtectedRoute.jsx` перенаправляет пользователей
  в зависимости от роли (`admin`, `judge`, `specialist`) и состояния
  одобрения/верификации почты.
- **Подтверждение почты** — страницы `/verify-email` и `/pending-approval`
  реализуют флоу одноразового кода и ожидания одобрения администратором.
- **Две темы** — светлая и тёмная, переключаются в настройках.
- **i18n** — русский и белорусский языки, ключи в `translations/locales`.
- **Мета-теги** — `<title>` и `og:*` обновляются динамически
  (`TitleAndMeta.jsx`) в зависимости от маршрута.

## Документация

Полное описание системы (архитектура, API, домены, инфраструктура,
безопасность, деплой) — `DOCUMENTATION.md` в репозитории
[aems-by/aems-backend](https://github.com/aems-by/aems-backend/blob/AEMS-1/DOCUMENTATION.md).

## Лицензия

Проприетарное программное обеспечение. Все права защищены.

Вопросы: **info@b-cloud.xyz**
