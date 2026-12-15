import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { AppRouter } from "./app/router";
import { createAppServices } from "./app/services";
import { initTelemetryDeck } from "./analytics/telemetrydeck";
import "./styles.css";

void initTelemetryDeck();

const services = createAppServices();
const root = document.getElementById("root")!;
const app = (
  <React.StrictMode>
    <HelmetProvider>
      <AppRouter services={services} />
    </HelmetProvider>
  </React.StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
