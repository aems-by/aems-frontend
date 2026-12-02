import { instance } from ".";
import { fetchWithPagination } from "@/utils";

export const userApi = {
  getProfile: () =>
    instance.get(`/user/profile`).then((response) => response.data),
  changeProfile: (body) => instance.patch(`/user/profile`, body),
  getUsers: () => {
    return fetchWithPagination(instance, `/user/users`);
  },
  getUnverifiedUsers: () => {
    return fetchWithPagination(instance, `/user/users?is_approved=false`);
  },
  getUsersByName: (params) => {
    return fetchWithPagination(instance, `/user/get_users_by_name`, params);
  },
  setUser: (body) => instance.post(`/user/create_user`, body),
  getUserById: (queryString) => instance.get(`/user/user_data?${queryString}`),
  changeUserById: (queryString, body) =>
    instance.patch(`/user/user_data?${queryString}`, body),
  getJudges: () => {
    return fetchWithPagination(instance, `/user/judges`);
  },
  // личная аналитика судьи (видит только свои метрики);
  // period: all | year | month — окна для сравнения по срокам
  getMyAnalytics: (period = "all") =>
    instance
      .get(`/user/my_analytics`, { params: { period } })
      .then((response) => response.data),
  sendUserRegistrationNotice: (params) =>
    instance.post(`/system_notice/send_user_registration_notice`, null, {
      params,
    }),
  sendPasswordChangeNotice: (params) =>
    instance.post(`/system_notice/send_reset_password_link`, null, {
      params,
    }),
  acceptUser: async (params) => {
    await instance.patch("/user/user_approve", null, { params });
  },
  declineUser: async (params) => {
    await instance.delete("/user/delete_user_not_approved", { params });
  },
  registerUser: async (body) => {
    await instance.post("/user/register", body);
  },
  searchForJudges: (params) => {
    return fetchWithPagination(
      instance,
      `/user/get_judges_full_names_by_name_part`,
      params
    );
  },
  // блокировка/разблокировка админом: причина + повторная аутентификация
  // (reauth: {type: "password", password} — пароль админа,
  //  либо {type: "webauthn", response} — ответ ключа устройства)
  blockUser: (body) => instance.post("/user/block_user", body),
  unblockUser: (body) => instance.post("/user/unblock_user", body),
  // смена ранга (роли) пользователя админом;
  // PATCH /user/user_data поле role не принимает (EditUserSchema),
  // поэтому роль меняется отдельным эндпоинтом: body {user_id, role}
  changeUserRole: (body) => instance.post("/user/change_role", body),
  // IP текущего запроса: {ip, is_full_access} —
  // is_full_access = адрес полного доступа администратора
  getMyIp: () => instance.get("/user/my_ip").then((response) => response.data),
};

// кэш IP: нужен в нескольких местах (настройки, карточка участника),
// поэтому запрашиваем один раз на сессию; force=true — обновить
let myIpInfoPromise = null;

export const getMyIpInfo = (force = false) => {
  if (force || !myIpInfoPromise) {
    myIpInfoPromise = userApi.getMyIp().catch(() => ({
      ip: "",
      is_full_access: false,
    }));
  }
  return myIpInfoPromise;
};
