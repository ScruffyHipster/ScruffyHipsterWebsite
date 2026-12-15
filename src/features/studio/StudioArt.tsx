import { useState } from "react";
import { Link } from "react-router-dom";
import { Mascot } from "../../components/Mascot";
import { appsBySlug } from "../../content/apps";
import { homePageContent } from "../../content/pages";
import { appRoutePath } from "../../content/routes";

const icons = [
  "rewire", "breast-feeding-tracker", "smarty-colours",
  "compact", "wren", "chat-with-santa"
];

export function Underline() {
  return (
    <svg className="ink-line" viewBox="0 0 440 32" preserveAspectRatio="none" aria-hidden="true">
      <path fill="var(--gold)" d="M5 20C92 2 293 -8 429 11Q445 17 434 24C285 8 131 17 10 31Q-2 32 5 20Z" />
      <path fill="var(--gold)" d="M8 22Q222 -7 423 15Q302 3 57 28L3 29Z" />
    </svg>
  );
}

function Doodles() {
  return (
    <svg className="studio-doodles" viewBox="0 0 580 500" fill="none" stroke="currentColor"
      strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path strokeWidth="2.4" strokeDasharray="6 9" d="M76 332C25 302 13 338 47 333C82 328 78 298 59 278M165 60Q250 -11 377 52M503 307Q550 302 562 264" />
      <path d="m357 53 26 2-12-20M171 62l-16 2 6-17" />
      <path fill="var(--gold)" d="M475 101q2 26 27 29-24 1-28 31-2-26-26-30 24-5 27-30Z" />
      <path d="m504 87 2 19m-11-9 21-2m-422 89 4 23m-13-9 24-6" />
      <path fill="var(--gold)" d="M119 290q2 18 18 21-15 3-16 22-5-18-19-20 15-4 17-23Z" />
      <path d="m415 428 6 22m-19-8 27-6M144 438l-17 10m24-1-10 17m24-13-1 16" />
      <path strokeWidth="3.7" d="M199 421q77-6 189 0m-162 7 120-1" />
    </svg>
  );
}

export function StudioArt() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="studio-art">
      <Doodles />
      <Mascot label="" />
      {icons.map((slug) => {
        const app = appsBySlug.get(slug);
        if (!app) return null;
        const src = ["wren", "breast-feeding-tracker", "chat-with-santa"].includes(slug)
          ? `/assets/studio/${slug}.png` : app.icon;
        return (
          <Link key={slug} to={appRoutePath(app)} className={`orbit-icon orbit-${slug}`}>
            <img src={src} alt={app.name} width="96" height="96" />
            <span aria-hidden="true">{app.name}</span>
          </Link>
        );
      })}
      <button className="studio-pause" type="button" aria-pressed={paused}
        aria-label={homePageContent.hero.animationLabel} onClick={() => setPaused(!paused)}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M4 1 15 8 4 15Z" : "M3 2h3.5v12H3zm6.5 0H13v12H9.5z"} />
        </svg>
      </button>
    </div>
  );
}
