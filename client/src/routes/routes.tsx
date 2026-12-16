import { createBrowserRouter } from "react-router";

import Login from "@/page/auth/Login";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
]);

export default router;
