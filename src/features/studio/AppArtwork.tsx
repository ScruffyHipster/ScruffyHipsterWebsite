import type { CSSProperties } from "react";
import type { AppConfig } from "../../content/types";

export function AppArtwork({ app, priority = false }: { app: AppConfig; priority?: boolean }) {
  const colours = { "--wash": app.accent.from, "--tint": app.accent.via } as CSSProperties;
  return (
    <div className="app-artwork" style={colours} aria-hidden="true">
      <svg viewBox="0 0 360 226" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M69 76q17 1 19 20 2-18 18-20-17-3-18-19-2 17-19 19Zm191 64q19 2 21 23 2-21 20-23-18-2-21-21-1 19-20 21Z" fill="white" />
        <path d="m252 56 5-13m5 22 14-7m-13 19 16 2M98 147l-4 15m-5-24-16 6m17-17-14-2" />
      </svg>
      <img src={app.icon} alt="" loading={priority ? "eager" : "lazy"} width="220" height="220" />
    </div>
  );
}
