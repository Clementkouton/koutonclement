import type { Metadata } from "next";
import { ProjectsExplorer } from "@/components/marketing/projects-explorer";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projets & Études de cas",
  description:
    "Études de cas complètes : StageTrack, NexiRole, Ovyxora, FailleLab, Webgiverse Tools et Webgiverse Drop — 6 plateformes SaaS et systèmes IA en production.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projets & Études de cas — Clément Labs",
    description:
      "6 plateformes SaaS et systèmes IA en production : architectures, métriques et résultats mesurables.",
    type: "website",
    url: `${SITE_URL}/projects`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Projets & Études de cas",
    description: "6 plateformes SaaS et systèmes IA en production — études de cas complètes.",
  },
};

export default function ProjectsPage() {
  return (
    <div className="pt-32 pb-24">
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Réalisations"
            title="Des plateformes SaaS et systèmes IA en production"
            description="Découvrez nos architectures logicielles, solutions d'automatisation et produits numériques conçus pour la performance et la scalabilité."
          />
        </Reveal>

        <Reveal className="mt-24">
          <SectionHeading
            eyebrow="Filtres"
            title="Explorez par catégorie"
            description="SaaS & Web, Automatisation & IA, Outils & Infrastructure — chaque fiche contient l'architecture technique complète."
          />
        </Reveal>
        <div className="mt-12">
          <ProjectsExplorer />
        </div>
      </div>
    </div>
  );
}
