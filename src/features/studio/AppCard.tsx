import { Link } from "react-router-dom";
import type { AppConfig } from "../../content/types";
import { appRoutePath } from "../../content/routes";
import { AppArtwork } from "./AppArtwork";
import { Arrow } from "./StudioHeader";

export function AppCard({ app }: { app: AppConfig }) {
  return (
    <Link to={appRoutePath(app)} className="work-project">
      <AppArtwork app={app} />
      <h3>{app.name}<Arrow /></h3>
      <p>{app.shortDescription}</p>
    </Link>
  );
}
