type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export function SectionHeading({ eyebrow, title, description, align = "center" }: SectionHeadingProps) {
  const alignment = align === "center" ? "items-center text-center" : "items-start text-left";
  return (
    <div className={`flex flex-col ${alignment}`}>
      <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">{eyebrow}</p>
      <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {description ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{description}</p> : null}
    </div>
  );
}
