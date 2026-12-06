import type { Metadata } from "next";
import { ProjectsExplorer } from "@/components/marketing/projects-explorer";
import { GithubActivity } from "@/components/marketing/github-activity";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";

export const metadata: Metadata = {
  title: "Projets & Activité GitHub",
  description:
    "Études de cas complètes : StageTrack, NexiRole, Ovyxora, FailleLab, Webgiverse Tools. 460+ commits publics sur le Q4 2026.",
};

export default function ProjectsPage() {
  return (
    <div className="pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Réalisations"
            title="Projets & Activité GitHub"
            description="Des plateformes réelles utilisées par de vrais utilisateurs — et un historique de commits publics qui le prouve."
          />
        </Reveal>

        <Reveal className="mt-14">
          <GithubActivity />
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
