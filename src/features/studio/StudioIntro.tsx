import type { ReactNode } from "react";
import { Mascot } from "../../components/Mascot";
import { Underline } from "./StudioArt";

type Scene = "workshop" | "about" | "mail" | "lost";

function WorkshopSketch() {
  return (
    <>
      <g transform="translate(39 103) rotate(-11)">
        <rect x="3" y="6" width="136" height="103" rx="13" fill="currentColor" />
        <rect width="136" height="103" rx="13" fill="white" />
        <path fill="var(--gold)" d="M0 27V14Q0 0 13 0h110q13 0 13 14v13Z" />
        <path strokeWidth="6" d="M13 14h.1m12 0h.1m12 0h.1" />
        <path strokeWidth="5" d="m19 47 16 14-16 14m29 1h22" />
        <path stroke="#45976d" strokeWidth="6" d="M54 51h60M87 76h18" />
      </g>
      <g transform="translate(455 59) rotate(11)">
        <rect x="4" y="4" width="91" height="162" rx="19" fill="currentColor" />
        <rect width="91" height="162" rx="19" fill="#cbd8ff" />
        <path d="M34 12h23M33 151h25" strokeWidth="5" />
        <rect x="16" y="47" width="59" height="59" rx="16" fill="white" />
        <path d="m30 76 10 11 21-23" strokeWidth="6" />
      </g>
      <path strokeDasharray="5 10" d="M190 68C220 30 320 22 302 60S225 43 325 39Q371 37 409 74" />
      <path d="m384 73 29 4-5-25M533 53l14-21m-1 35 24-8m-55-17 1-16" />
    </>
  );
}

function NoteSketch({ scene }: { scene: Exclude<Scene, "workshop"> }) {
  const mail = scene === "mail";
  const lost = scene === "lost";
  return (
    <>
      <path strokeDasharray="5 10" d="M40 284C-8 158 132 183 90 125S3 213 138 136Q169 116 178 76" />
      <path d="m155 87 23-15 9 22" />
      {mail ? (
        <g transform="translate(410 50) rotate(13)">
          <rect width="143" height="96" rx="12" fill="var(--gold)" />
          <path d="m6 7 65 50 66-50M4 90l51-45m32 0 52 45" />
        </g>
      ) : (
        <g transform="translate(417 61) rotate(12)">
          <path fill="white" d="M0 50Q0 0 68 0t68 50q0 50-68 50H48l-30 21 4-30Q0 80 0 50Z" />
          {lost ? (
            <path strokeWidth="8" d="M51 37c0-25 39-24 36 0-2 12-19 11-19 24m0 15v1" />
          ) : (
            <path fill="var(--gold)" d="M68 79Q19 45 41 29q13-10 27 5 14-15 27-5 22 16-27 50Z" />
          )}
        </g>
      )}
    </>
  );
}

function Sketch({ scene }: { scene: Scene }) {
  const workshop = scene === "workshop";
  return (
    <div className={`studio-art studio-sketch sketch-${scene}`} aria-hidden="true">
      <svg className="studio-doodles" viewBox="0 0 580 500" fill="none" stroke="currentColor"
        strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        {workshop ? <WorkshopSketch /> : <NoteSketch scene={scene} />}
        <path fill="var(--gold)" d="M80 313q4 29 31 33-26 2-30 31-5-27-30-30 25-5 29-34Zm430-55q3 22 24 25-20 2-23 25-4-22-22-24 18-4 21-26Z" />
        <path d="m133 256 3 21m-12-8 20-5m346 105 6 25m-17-10 26-6M418 428l16 14m-32-6 6 18M152 415l-23 9m28 5-12 16" />
        <path d="M170 421q118-6 225 0m-195 8 150-2" strokeWidth="4.5" />
      </svg>
      <Mascot label="" />
    </div>
  );
}

export function StudioTitle({ text }: { text: string }) {
  const split = text.lastIndexOf(" ") + 1;
  return (
    <h1 className="studio-title">
      {text.slice(0, split)}<span>{text.slice(split)}<Underline /></span>
    </h1>
  );
}

type IntroProps = {
  content: { eyebrow: string; heading: string; paragraphs: string[] };
  scene: Scene;
  children?: ReactNode;
};

export function StudioIntro({ content, scene, children }: IntroProps) {
  return (
    <section className="container studio-hero studio-page-hero">
      <div className="studio-page-copy">
        <p className="studio-role">{content.eyebrow}</p>
        <StudioTitle text={content.heading} />
        {content.paragraphs.map((text) => <p key={text} className="studio-lead">{text}</p>)}
        {children && <div className="studio-actions">{children}</div>}
      </div>
      <Sketch scene={scene} />
    </section>
  );
}
