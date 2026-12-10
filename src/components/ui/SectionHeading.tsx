import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Rótulo curto em caixa-alta espaçada (eyebrow). */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
}

/** Título editorial: eyebrow + Cormorant Garamond + fio dourado discreto. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: SectionHeadingProps) {
  const alignment =
    align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col gap-3 ${alignment}`}>
      {eyebrow !== undefined && (
        <p className="font-text text-sm font-medium uppercase tracking-[0.3em] text-cafe">
          {eyebrow}
        </p>
      )}
      <h2 className="max-w-2xl font-title text-4xl leading-tight font-medium text-espresso sm:text-5xl">
        {title}
      </h2>
      <span aria-hidden="true" className="h-px w-16 bg-girassol" />
      {description !== undefined && (
        <p className="max-w-2xl text-lg text-cafe">{description}</p>
      )}
    </div>
  );
}
