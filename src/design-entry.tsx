/**
 * Standalone entry for the design-system gallery (`/design.html`).
 *
 * Deliberately does NOT import `App` — the gallery must be renderable without
 * a database, auth, or the Hono server, so it can be used as a static visual
 * regression target.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { DesignClient } from "@/app/design/design-client";
import "./app/globals.css";
import "@/lib/theme-css.gen";

const container = document.getElementById("root");

if (container) {
  createRoot(container).render(
    <React.StrictMode>
      <ThemeProvider defaultTheme="system" storageKey="theme">
        <DesignClient />
        <Toaster position="top-center" richColors closeButton />
      </ThemeProvider>
    </React.StrictMode>
  );
}
