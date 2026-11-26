// Утилиты WebAuthn: обмен между base64url (JSON API) и ArrayBuffer (Web API).
// Браузер отдаёт ArrayBuffer, сервер — base64url-строки без паддинга.

export const isWebauthnSupported = () =>
  typeof window !== "undefined" &&
  !!window.PublicKeyCredential &&
  typeof navigator.credentials?.create === "function";

export const base64urlToBuffer = (value) => {
  const normalized = (value || "").replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(normalized + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

export const bufferToBase64url = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

// options с сервера -> формат navigator.credentials.create()
export const decodeCreationOptions = (publicKey) => ({
  ...publicKey,
  challenge: base64urlToBuffer(publicKey.challenge),
  user: {
    ...publicKey.user,
    id: base64urlToBuffer(publicKey.user.id),
  },
  excludeCredentials: (publicKey.excludeCredentials || []).map((credential) => ({
    ...credential,
    id: base64urlToBuffer(credential.id),
  })),
});

// options с сервера -> формат navigator.credentials.get()
export const decodeRequestOptions = (publicKey) => ({
  ...publicKey,
  challenge: base64urlToBuffer(publicKey.challenge),
  allowCredentials: (publicKey.allowCredentials || []).map((credential) => ({
    ...credential,
    id: base64urlToBuffer(credential.id),
  })),
});

// PublicKeyCredential из navigator.credentials.create() -> JSON для сервера
export const encodeCreationCredential = (credential) => {
  const rawId = bufferToBase64url(credential.rawId);
  const response = credential.response;

  return {
    // id обязан совпадать с rawId — так проверяет сервер
    id: rawId,
    rawId,
    type: credential.type,
    response: {
      clientDataJSON: bufferToBase64url(response.clientDataJSON),
      attestationObject: bufferToBase64url(response.attestationObject),
      transports:
        typeof response.getTransports === "function"
          ? response.getTransports()
          : undefined,
    },
  };
};

// PublicKeyCredential из navigator.credentials.get() -> JSON для сервера
export const encodeAssertionCredential = (credential) => {
  const rawId = bufferToBase64url(credential.rawId);
  const response = credential.response;

  return {
    id: rawId,
    rawId,
    type: credential.type,
    response: {
      clientDataJSON: bufferToBase64url(response.clientDataJSON),
      authenticatorData: bufferToBase64url(response.authenticatorData),
      signature: bufferToBase64url(response.signature),
      userHandle: response.userHandle
        ? bufferToBase64url(response.userHandle)
        : null,
    },
  };
};

// Понятное имя устройства для списка ключей
export const guessDeviceName = () => {
  const ua = navigator.userAgent || "";

  let os = "Устройство";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua)) browser = "Safari";

  return browser ? `${os} · ${browser}` : os;
};

// Ошибка отмены пользователем (закрыл системный диалог) — не показываем
export const isWebauthnCancelError = (error) =>
  error?.name === "NotAllowedError" || error?.name === "AbortError";
