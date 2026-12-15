import { KeepCase } from "./KeepCase";
import { Reveal } from "./Reveal";

// Building blocks shared by the services pages (home and AI workshops).

export function IncludesList({ items }: { items: string[] }) {
  return (
    <ul className="home-includes">
      {items.map((item) => (
        <li key={item}>
          <KeepCase text={item} />
        </li>
      ))}
    </ul>
  );
}

export function SectionHead({
  eyebrow,
  heading,
  body
}: {
  eyebrow: string;
  heading: string;
  body?: string;
}) {
  return (
    <Reveal className="home-section-head">
      <p className="eyebrow">
        <KeepCase text={eyebrow} />
      </p>
      <h2>
        <KeepCase text={heading} />
      </h2>
      {body ? (
        <p>
          <KeepCase text={body} />
        </p>
      ) : null}
    </Reveal>
  );
}
