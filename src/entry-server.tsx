import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import { AppRoutes } from "./app/router";
import { createAppServices } from "./app/services";

export function render(url: string, helmetContext = {}) {
  const services = createAppServices();
  return renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
        <AppRoutes services={services} />
      </StaticRouter>
    </HelmetProvider>
  );
}
