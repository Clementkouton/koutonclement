"use client";

import { useEffect, useState } from "react";
import { IconCopy, IconRefresh, IconCircleCheck, IconBell } from "@tabler/icons-react";
import { useActionState } from "react";
import { updateProfile, initialPortalActionResult } from "@/actions/portal";

/* Paramètres du compte : profil entreprise (persisté en base via action serveur),
   clé API webhook (démo) et préférences de notification (localStorage). */

const prefLabels: { key: string; label: string; detail: string }[] = [
  { key: "demos", label: "Démos hebdomadaires", detail: "Rappel avant chaque démo du jeudi" },
  { key: "runFailures", label: "Échecs d'exécution agents", detail: "Alerte immédiate quand un agent échoue" },
  { key: "invoices", label: "Factures et devis", detail: "Émission et échéances à 5 jours" },
  { key: "monthlyReport", label: "Rapport mensuel", detail: "Revue de qualité et des coûts chaque mois" },
];

type Prefs = Record<string, boolean>;

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem("webgiverse-portal-prefs");
    if (raw) return JSON.parse(raw) as Prefs;
  } catch {
    // stockage indisponible : valeurs par défaut
  }
  return { demos: true, runFailures: true, invoices: true, monthlyReport: false };
}

export function SettingsPortal({ defaultName, defaultCompany, defaultEmail }: { defaultName: string; defaultCompany: string; defaultEmail: string }) {
  const [state, formAction, isPending] = useActionState(updateProfile, initialPortalActionResult);
  const [name, setName] = useState(defaultName);
  const [company, setCompany] = useState(defaultCompany);
  const [webhookKey, setWebhookKey] = useState("wgsk_9d21e6c0a84b3f2c");
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({ demos: true, runFailures: true, invoices: true, monthlyReport: false });

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  function togglePref(key: string) {
    setPrefs((previous) => {
      const next = { ...previous, [key]: !previous[key] };
      try {
        localStorage.setItem("webgiverse-portal-prefs", JSON.stringify(next));
      } catch {
        // stockage indisponible : préférences actives pour la session
      }
      return next;
    });
  }

  function regenerateKey() {
    try {
      const random = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      setWebhookKey(`wgsk_${random}`);
    } catch {
      setWebhookKey(`wgsk_${Math.random().toString(36).slice(2, 18)}`);
    }
    setCopied(false);
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(webhookKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // presse-papiers indisponible
    }
  }

  return (
    <div className="space-y-4">
      {/* Profil entreprise */}
      <form action={formAction} className="rounded-2xl border border-line bg-background p-6">
        <h2 className="font-display text-base font-bold text-foreground">Profil entreprise</h2>
        <p className="mt-1 text-xs text-muted">
          Connecté en tant que {defaultEmail}. Les modifications sont tracées pour la piste d&apos;audit.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-name" className="mb-1.5 block text-sm font-semibold text-foreground">
              Nom du titulaire
            </label>
            <input
              id="settings-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm text-foreground focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
            />
          </div>
          <div>
            <label htmlFor="settings-company" className="mb-1.5 block text-sm font-semibold text-foreground">
              Organisation
            </label>
            <input
              id="settings-company"
              name="company"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              maxLength={120}
              className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm text-foreground focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {isPending ? "Enregistrement..." : "Enregistrer le profil"}
          </button>
          {state.message ? (
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                state.status === "success" ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
              }`}
              role="status"
            >
              {state.message}
            </span>
          ) : null}
        </div>
      </form>

      {/* Clé API webhook */}
      <div className="rounded-2xl border border-line bg-background p-6">
        <h2 className="font-display text-base font-bold text-foreground">Clé API webhook</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Permet à vos outils (n8n, CI, scripts) de notifier le Portail Client d&apos;un événement. En production, la
          clé réelle est stockée chiffrée côté serveur et révocable à tout moment — celle-ci est une démonstration.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <code className="rounded-xl border border-line bg-surface px-4 py-2.5 font-mono text-sm font-bold text-foreground">
            {keyRevealed ? webhookKey : `${webhookKey.slice(0, 10)}${"•".repeat(8)}`}
          </code>
          <button
            type="button"
            onClick={() => setKeyRevealed(!keyRevealed)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
          >
            {keyRevealed ? "Masquer" : "Afficher"}
          </button>
          <button
            type="button"
            onClick={copyKey}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-electric transition-colors hover:bg-electric-soft"
          >
            {copied ? <IconCircleCheck className="h-3.5 w-3.5 text-success" /> : <IconCopy className="h-3.5 w-3.5" />}
            {copied ? "Copiée !" : "Copier"}
          </button>
          <button
            type="button"
            onClick={regenerateKey}
            className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1.5 text-xs font-semibold text-warning transition-opacity hover:opacity-85"
          >
            <IconRefresh className="h-3.5 w-3.5" />
            Régénérer
          </button>
        </div>
      </div>

      {/* Préférences de notification */}
      <div className="rounded-2xl border border-line bg-background p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
          <IconBell className="h-5 w-5 text-electric" />
          Préférences de notification
        </h2>
        <p className="mt-1 text-xs text-muted">Mémorisées sur cet appareil — vos choix restent actifs après déconnexion.</p>
        <ul className="mt-4 space-y-2.5">
          {prefLabels.map((pref) => (
            <li key={pref.key} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{pref.label}</p>
                <p className="mt-0.5 text-xs text-muted">{pref.detail}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(prefs[pref.key])}
                aria-label={pref.label}
                onClick={() => togglePref(pref.key)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  prefs[pref.key] ? "bg-[#1D4ED8]" : "bg-surface-alt"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    prefs[pref.key] ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
