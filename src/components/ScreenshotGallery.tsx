import { useRef, useState } from "react";
import type { Screenshot } from "../content/types";

type ScreenshotGalleryProps = {
  screenshots: Screenshot[];
  title: string;
  closeLabel: string;
};

export function ScreenshotGallery({ screenshots, title, closeLabel }: ScreenshotGalleryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Screenshot | null>(null);
  if (!screenshots.length) return null;

  return (
    <section className="section-block">
      <div className="section-head">
        <h2>{title}</h2>
      </div>
      <div className="screenshot-grid">
        {screenshots.map((shot) => (
          <button
            key={shot.src}
            className="phone-shot"
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              setSelected(shot);
              dialog.current?.showModal();
            }}
          >
            <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      <dialog
        className="screenshot-preview"
        ref={dialog}
        aria-label={title}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button type="button" aria-label={closeLabel} onClick={() => dialog.current?.close()}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        {selected && <img src={selected.src} alt={selected.alt} />}
      </dialog>
    </section>
  );
}
