import { api } from "@/lib/api";

export const filesService = {
  /** Usable directly as an image source; the browser sends the session cookie. */
  signatureUrl: (name: string) =>
    api.getUri({ url: `/api/files/signatures/${name}` }),
};
