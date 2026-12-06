import { IconGitCommit, IconBrandGithub, IconGitBranch } from "@tabler/icons-react";
import { GITHUB_ACTIVITY, OWNER } from "@/lib/content";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";

export function GithubActivity() {
  const maxCommits = Math.max(
    ...GITHUB_ACTIVITY.months.flatMap((m) => m.repos.map((r) => r.commits))
  );

  return (
    <Reveal>
      <div className="overflow-hidden rounded-3xl border border-line bg-panel">
        {/* En-tête */}
        <div className="flex flex-col gap-4 border-b border-line bg-night/60 px-7 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2.5 font-display text-lg font-bold text-paper">
              <IconBrandGithub size={22} stroke={1.7} className="text-flame" />
              {GITHUB_ACTIVITY.title}
            </h3>
            <p className="mt-1.5 max-w-xl text-sm text-mist">{GITHUB_ACTIVITY.description}</p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-flame/30 bg-flame/10 px-4 py-2 text-sm font-semibold text-flame sm:self-auto">
            <IconGitCommit size={16} stroke={2} />
            {GITHUB_ACTIVITY.highlight}
          </span>
        </div>

        {/* Timeline par mois */}
        <div className="grid gap-0 lg:grid-cols-3">
          {GITHUB_ACTIVITY.months.map((month, mi) => (
            <div
              key={month.label}
              className={mi > 0 ? "border-t border-line lg:border-t-0 lg:border-l" : ""}
            >
              <p className="flex items-center gap-2 px-7 pt-6 font-display text-sm font-semibold uppercase tracking-wider text-honey">
                <IconGitBranch size={15} stroke={1.8} />
                {month.label}
              </p>
              <div className="space-y-4 px-7 py-5">
                {month.repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={`https://github.com/${repo.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate font-mono text-xs text-paper transition-colors group-hover:text-flame">
                        {repo.name}
                      </span>
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-mist">
                        <IconGitCommit size={12} stroke={1.8} className="text-honey" />
                        {repo.commits}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-night">
                      <div
                        className="h-full rounded-full transition-all group-hover:opacity-80"
                        style={{
                          width: `${(repo.commits / maxCommits) * 100}%`,
                          backgroundColor: repo.langColor,
                        }}
                      />
                    </div>
                    <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-mist">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: repo.langColor }}
                      />
                      {repo.lang}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Pied */}
        <div className="border-t border-line px-7 py-4">
          <a
            href={OWNER.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-flame hover:underline"
          >
            <IconBrandGithub size={16} stroke={1.8} />
            github.com/Clementkouton — voir tous les dépôts publics
          </a>
        </div>
      </div>
    </Reveal>
  );
}
