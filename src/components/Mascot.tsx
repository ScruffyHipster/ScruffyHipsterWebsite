import "./Mascot.css";

const reelSrc = "/assets/mascot/mascot-reel.png";
const frameSize = 560;
const frameCount = 6;

// A six-frame flipbook. The timing lives in Mascot.css, so it plays before any script loads.
export function Mascot({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`mascot ${className}`.trim()}>
      <img
        className="mascot-reel"
        src={reelSrc}
        alt={label}
        width={frameSize * frameCount}
        height={frameSize}
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
