"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * SpotlightCard — pattern « Spotlight Card » 21st.dev : halo radial orange
 * très discret (rgba(249,115,22,0.08)) qui suit la souris via variables CSS,
 * bordure fine #262626 (dark) / #E2E8F0 (light) et micro-élévation.
 * Le contenu reste du HTML standard — aucun rendu client lourd.
 */
export function SpotlightCard({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "figure" | "section";
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} onMouseMove={handleMove} className="contents">
      <Tag
        className={cn(
          "spotlight-card group relative h-full overflow-hidden rounded-3xl border border-line bg-panel transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-flame/40",
          className
        )}
      >
        {/* Halo qui suit la souris — radial orange 8 % max, sans bruit */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(560px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(249, 115, 22, 0.08), transparent 65%)",
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </Tag>
    </div>
  );
}
