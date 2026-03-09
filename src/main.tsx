import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Router from "./router.tsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "./components/ui/sonner.tsx";
import "./index.css";
import { queryClient } from "./api/client.ts";
import { Dialog } from "./components/ui/dialog.tsx";
import { AuthProvider } from "./api/auth.context.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" richColors />
      <Dialog>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </Dialog>
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools />}
    </QueryClientProvider>
  </StrictMode>,
);
