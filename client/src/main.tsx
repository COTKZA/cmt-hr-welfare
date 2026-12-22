import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { signOutLocally } from "@/hooks/useAuth";
import { queryClient } from "@/lib/query-client";
import { onUnauthorized } from "@/services/client";
import router from "./routes/routes";
import "@/styles/globals.css";

onUnauthorized(signOutLocally);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
