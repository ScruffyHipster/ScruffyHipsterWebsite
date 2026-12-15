import { IncludesList } from "../../components/ServiceBlocks";

type Service = {
  label?: string;
  heading: string;
  price: string;
  meta: string;
  body: string;
  includes: string[];
};

export function ServiceList({ items, showFirst = false }: { items: Service[]; showFirst?: boolean }) {
  return (
    <div className="studio-list">
      {items.map((service, index) => (
        <details key={service.heading} open={showFirst && index === 0}>
          <summary>
            <span className="studio-index">{String(index + 1).padStart(2, "0")}</span>
            <span>{service.heading}</span>
            <span className="studio-rate">{service.price}</span>
          </summary>
          <div className="studio-scope">
            <strong>{service.label && <span>{service.label}</span>}{service.meta}</strong>
            <p>{service.body}</p>
            <IncludesList items={service.includes} />
          </div>
        </details>
      ))}
    </div>
  );
}
