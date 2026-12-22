import { api } from "./client";

export const filesService = {
  /** ใช้เป็น src ของรูปได้เลย browser ส่ง cookie ไปให้เอง */
  signatureUrl: (name: string) =>
    api.getUri({ url: `/api/files/signatures/${name}` }),
};
