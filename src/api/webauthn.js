import { instance } from ".";

// Вход по ключу (passkey/Face ID) и управление ключами в настройках
export const webauthnApi = {
  // привязка ключа (нужна авторизация)
  registerOptions: () => instance.post(`/auth/webauthn/register/options`, {}),
  registerVerify: (body) =>
    instance.post(`/auth/webauthn/register/verify`, body),
  getCredentials: () => instance.get(`/auth/webauthn/credentials`),
  deleteCredential: (credentialId) =>
    instance.post(`/auth/webauthn/credential/delete`, {
      credential_id: credentialId,
    }),

  // вход по ключу
  loginOptions: (email) =>
    instance.post(`/auth/webauthn/login/options`, { email }),
  loginVerify: (body) => instance.post(`/auth/webauthn/login/verify`, body),
};
