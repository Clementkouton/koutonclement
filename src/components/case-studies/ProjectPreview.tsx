/* Aperçus interactifs miniatures des études de cas — HTML/CSS pur, aplats unis,
   interactions au survol et micro-animations CSS (aucune image, aucun dégradé). */

type PreviewProps = {
  variant: "kanban" | "cvscore" | "dashboard" | "scan" | "chat" | "rag";
};

const shellClass = "overflow-hidden rounded-2xl border border-line bg-surface shadow-sm";
const chromeClass = "flex items-center gap-2 border-b border-line bg-background px-4 py-2.5";
const dotClass = "h-2.5 w-2.5 rounded-full bg-line";

function Chrome({ title }: { title: string }) {
  return (
    <div className={chromeClass}>
      <span className={dotClass} />
      <span className={dotClass} />
      <span className={dotClass} />
      <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-muted">{title}</span>
    </div>
  );
}

export function ProjectPreview({ variant }: PreviewProps) {
  return (
    <figure className={shellClass}>
      <Chrome
        title={
          variant === "kanban"
            ? "StageTrack — suivi des stages"
            : variant === "cvscore"
              ? "NexiRole — tri des candidatures"
              : variant === "dashboard"
                ? "Ovyxora — console multi-sites"
                : variant === "scan"
                  ? "FailleLab — challenge IDOR"
                  : variant === "chat"
                    ? "WhatsApp — bot qualification"
                    : "Assistant RAG — base documentaire"
        }
      />
      <figcaption className="sr-only">Aperçu interactif du produit livré</figcaption>
      {variant === "kanban" ? <KanbanPreview /> : null}
      {variant === "cvscore" ? <CvScorePreview /> : null}
      {variant === "dashboard" ? <DashboardPreview /> : null}
      {variant === "scan" ? <ScanPreview /> : null}
      {variant === "chat" ? <ChatPreview /> : null}
      {variant === "rag" ? <RagPreview /> : null}
    </figure>
  );
}

function KanbanPreview() {
  const columns = [
    { title: "À faire", color: "bg-warning", cards: ["Rapport final — A. Kponou", "Relance encadrant #12"] },
    { title: "En relecture", color: "bg-[#1D4ED8]", cards: ["Mémoire — S. Adjo", "Soutenance planifiée"] },
    { title: "Validé", color: "bg-success", cards: ["Rapport mi-parcours — K. Dossou", "Attestation générée"] },
  ];
  return (
    <div className="grid grid-cols-3 gap-3 p-4">
      {columns.map((column) => (
        <div key={column.title} className="rounded-xl border border-line bg-background p-2.5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
            <span className={`h-1.5 w-1.5 rounded-full ${column.color}`} />
            {column.title}
          </p>
          <div className="mt-2 space-y-1.5">
            {column.cards.map((card) => (
              <div
                key={card}
                className="cursor-default rounded-lg border border-line bg-surface px-2.5 py-2 text-[10px] font-medium text-foreground transition-colors hover:border-electric hover:text-electric"
                title="Survolez : interaction réelle de l'interface"
              >
                {card}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CvScorePreview() {
  const candidates = [
    { name: "C. Amoussou", score: 92, note: "5 ans React + supervision d'équipe" },
    { name: "F. Tossou", score: 78, note: "3 ans front, cherchant montée en compétences" },
    { name: "J. Lawson", score: 64, note: "Profil junior — entretien exploratoire conseillé" },
  ];
  return (
    <div className="space-y-2.5 p-4">
      {candidates.map((candidate) => (
        <div
          key={candidate.name}
          className="flex items-center gap-3 rounded-xl border border-line bg-background px-3 py-2.5 transition-colors hover:border-electric"
          title="Le score ordonne la file de revue — il n'exclut jamais un candidat"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-electric-soft font-display text-xs font-bold text-electric">
            {candidate.score}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-foreground">{candidate.name}</p>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-alt">
              <div className={`h-full rounded-full ${candidate.score >= 80 ? "bg-success" : candidate.score >= 70 ? "bg-[#1D4ED8]" : "bg-warning"}`} style={{ width: `${candidate.score}%` }} />
            </div>
            <p className="mt-1 truncate text-[10px] text-muted">{candidate.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardPreview() {
  const bars = [42, 68, 55, 80, 64, 91];
  return (
    <div className="p-4">
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "Sites actifs", value: "6" },
          { label: "Opérations du jour", value: "128" },
          { label: "Alertes", value: "2" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-line bg-background px-3 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{kpi.label}</p>
            <p className="mt-1 font-display text-lg font-bold text-foreground">{kpi.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-line bg-background p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Consolidation hebdo (6 sites)</p>
        <div className="mt-2 flex h-16 items-end gap-1.5">
          {bars.map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-t-sm bg-[#1D4ED8] transition-colors hover:bg-violet"
              style={{ height: `${height}%` }}
              title={`Semaine ${index + 1} : ${height} opérations`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ScanPreview() {
  const lines = [
    { text: "GET /api/users/12 (compte A) → 200 OK", tone: "text-muted" },
    { text: "GET /api/users/13 (compte A) → 200 ⚠ IDOR confirmé", tone: "text-warning" },
    { text: "Re-test après correctif (filtre ownerId) → 404 ✓", tone: "text-success" },
  ];
  return (
    <div className="p-4">
      <div className="rounded-xl border border-line bg-navy-deep px-4 py-3 font-mono text-[11px] leading-relaxed">
        <p className="text-navy-muted">$ faillelab run --challenge idor-01</p>
        {lines.map((line) => (
          <p key={line.text} className={`mt-1 ${line.tone}`}>
            {line.text}
          </p>
        ))}
        <p className="mt-2 flex items-center gap-1.5 text-navy-foreground">
          Correctif accepté
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" style={{ animationDelay: "0.15s" }} />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" style={{ animationDelay: "0.3s" }} />
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {[
          { label: "Challenge", value: "IDOR #01" },
          { label: "Score obtenu", value: "95 / 100" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-background px-3 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{item.label}</p>
            <p className="mt-0.5 text-sm font-bold text-foreground">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatPreview() {
  return (
    <div className="space-y-2.5 p-4">
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-line bg-background px-3.5 py-2.5 text-xs text-foreground">
        Bonjour, vous faites quoi exactement pour l&apos;onboarding ?
      </div>
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#1D4ED8] px-3.5 py-2.5 text-xs text-white">
        Bonjour 👋 Nous formons vos nouveaux collaborateurs : parcours personnalisé, documents requis et suivi. Quel est
        le volume de recrutements par mois ?
      </div>
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-line bg-background px-3.5 py-2.5 text-xs text-foreground">
        Environ 10 par trimestre, souvent des développeurs.
      </div>
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#1D4ED8] px-3.5 py-2.5 text-xs text-white">
        Parfait — profil « tech » : parcours spécialisé disponible. Score de qualification : <b>94 %</b>. Je transmets
        au commercial avec votre historique ✓
      </div>
      <div className="ml-auto flex items-center gap-1 px-2">
        <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
        <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" style={{ animationDelay: "0.15s" }} />
        <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" style={{ animationDelay: "0.3s" }} />
      </div>
    </div>
  );
}

function RagPreview() {
  return (
    <div className="space-y-2.5 p-4">
      <div className="rounded-xl border border-line bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground">
        Quelle est notre politique de remboursement pour les frais de mission ?
      </div>
      <div className="rounded-xl border border-electric bg-background px-3.5 py-3 text-xs leading-relaxed text-foreground">
        <p>
          « Les frais de déplacement sont remboursés sur justificatifs dans un délai de 15 jours, plafonnés à la
          grille interne. »
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["Politique interne v3 · p.12", "Note RH 2025-08"].map((source) => (
            <span
              key={source}
              className="cursor-default rounded-full bg-electric-soft px-2.5 py-1 text-[10px] font-semibold text-electric transition-colors hover:bg-[#1D4ED8] hover:text-white"
              title="Cliquez dans la vraie interface : le passage source s'ouvre"
            >
              {source}
            </span>
          ))}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
          87 % des questions résolues sans escalade
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-success" />
        </p>
      </div>
    </div>
  );
}
