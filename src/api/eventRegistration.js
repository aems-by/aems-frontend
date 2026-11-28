import { instance } from ".";

// Регистрация на мероприятии (событие без компетенций):
// манифест формы и заявки.
export const eventRegistrationApi = {
  // --- манифест формы ---------------------------------------------------
  getFormFields: (eventId) =>
    instance
      .get("/event_registration/form_fields", { params: { event_id: eventId } })
      .then((response) => response.data),

  createFormField: (body) =>
    instance.post("/event_registration/form_field", body).then((r) => r.data),

  updateFormField: (fieldId, body) =>
    instance
      .patch("/event_registration/form_field", body, {
        params: { field_id: fieldId },
      })
      .then((r) => r.data),

  deleteFormField: (fieldId) =>
    instance
      .delete("/event_registration/form_field", { params: { field_id: fieldId } })
      .then((r) => r.data),

  // --- заявки -----------------------------------------------------------
  // публичный приём (гость): event_id — query-параметр
  createRegistration: (eventId, body) =>
    instance
      .post("/event_registration/registration", body, {
        params: { event_id: eventId },
      })
      .then((response) => response.data),

  getRegistrations: (eventId, status) =>
    instance
      .get("/event_registration/registrations", {
        params: { event_id: eventId, ...(status ? { status } : {}) },
      })
      .then((response) => response.data),

  setRegistrationStatus: (registrationId, status) =>
    instance
      .patch("/event_registration/registration_status", null, {
        params: { registration_id: registrationId, status },
      })
      .then((response) => response.data),

  deleteRegistration: (registrationId) =>
    instance
      .delete("/event_registration/registration", {
        params: { registration_id: registrationId },
      })
      .then((response) => response.data),
};
