import { instance } from ".";

const CERTIFICATE = "/certificate";

export const certificateApi = {
  getCertificateById: (params) =>
    instance
      .get(`${CERTIFICATE}/get_certificate_by_id`, { params })
      .then((res) => res.data),

  // PDF одного диплома по номеру (для кнопки «Скачать PDF»)
  getCertificatePdfById: (certificate_id) =>
    instance
      .get(`${CERTIFICATE}/get_certificate_pdf_by_id`, {
        params: { certificate_id },
        responseType: "blob",
      })
      .then((res) => res.data),

  createCertificate: (data) =>
    instance.post(
      `${CERTIFICATE}/create_certificate_for_each_participant`,
      data
    ),
};
