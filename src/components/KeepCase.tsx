import { Fragment } from "react";

// The studio style lowercases all copy. Words that start with two capitals (AI, UK, UIKit)
// or carry a capital inside (iOS, SwiftUI, TestFlight) keep their own casing.
const casedTerms = /\b([A-Z]{2,}[A-Za-z]*|[A-Za-z]*[a-z][A-Z][A-Za-z]*)\b/g;

export function KeepCase({ text }: { text: string }) {
  const parts = text.split(casedTerms);

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <span className="keep-case" key={index}>
            {part}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </>
  );
}
