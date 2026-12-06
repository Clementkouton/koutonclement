import Link from "next/link";
import { IconArrowUpRight, IconGitCommit } from "@tabler/icons-react";
import type { ProjectCase } from "@/lib/content";
import { MockupFrame } from "@/components/marketing/mockup";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  large = false,
  className,
}: {
  project: ProjectCase;
  large?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "glow-card group flex flex-col overflow-hidden rounded-3xl border border-line bg-panel",
        className
      )}
    >
      <div className="p-6 sm:p-7">
        {/* Badges année / techno / commits */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-flame/30 bg-flame/10 px-3 py-1 text-xs font-semibold text-flame">
            {project.year}
          </span>
          <span className="rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
            {project.category}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
            <IconGitCommit size={13} stroke={1.8} className="text-honey" />
            {project.commits}
          </span>
        </div>

        <h3
          className={cn(
            "mt-4 font-display font-bold tracking-tight text-paper transition-colors group-hover:text-flame",
            large ? "text-2xl sm:text-3xl" : "text-xl"
          )}
        >
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-honey/90">{project.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {large ? project.summary : `${project.summary.slice(0, 130)}…`}
        </p>

        {/* Stack */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.slice(0, large ? 5 : 3).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-night border border-line px-2 py-0.5 text-[11px] text-mist"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Mockup visuel */}
      <div className="mt-auto border-t border-line bg-night/60 px-6 py-5 sm:px-7">
        <MockupFrame
          title={project.mockupTitle}
          rows={project.mockupRows.slice(0, 3)}
          accent={project.accent}
        />
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-flame opacity-80 transition-opacity group-hover:opacity-100">
          Lire l&apos;étude de cas
          <IconArrowUpRight
            size={16}
            stroke={2}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
