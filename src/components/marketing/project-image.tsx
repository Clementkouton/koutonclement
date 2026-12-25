"use client";

import { useState } from "react";
import { ProjectMockup } from "@/components/marketing/project-mockup";

/**
 * ProjectImage — affiche la capture réelle d'un projet (public/projects/*.jpg)
 * et bascule automatiquement sur le mockup statique (repli) si le fichier
 * image est indisponible (404, CDN…). Composant client requis pour capter
 * l'événement onError sur <img> ; évite tout blocage d'optimisation d'image
 * sur Vercel (img natif, pas de next/image).
 */
export function ProjectImage({
  src,
  alt,
  title,
  className,
}: {
  src: string;
  alt: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <ProjectMockup title={title} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
