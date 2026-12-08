"use client";

import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconCircleCheck,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconFileDescription,
  IconKey,
  IconLoader2,
  IconPencil,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import {
  createDelivery,
  deleteDelivery,
  moveDeliveryStage,
  updateDelivery,
} from "@/app/dashboard/admin-actions";
import { cn, formatShortDate } from "@/lib/utils";

type Stage = "AUDIT" | "DEV" | "UAT" | "DELIVERED";

const STAGES: { id: Stage; label: string; hint: string; accent: string }[] = [
  { id: "AUDIT", label: "Audit", hint: "Cadrage & audit initial", accent: "text-sky-400" },
  { id: "DEV", label: "En développement", hint: "Conception & build", accent: "text-amber-400" },
  { id: "UAT", label: "En recette", hint: "Tests & validation", accent: "text-violet-400" },
  { id: "DELIVERED", label: "Livré", hint: "En production", accent: "text-green-400" },
];

export interface DeliveriesData {
  deliveries: {
    id: string;
    clientId: string;
    clientName: string;
    clientEmail: string;
    clientCompany: string | null;
    clientProjectId: string | null;
    projectName: string | null;
    title: string;
    stage: Stage;
    accessUrl: string | null;
    accessKeys: string[];
    documentationUrl: string | null;
    notes: string | null;
    clientValidated: boolean;
    deliveredAt: string | null;
    updatedAt: string;
  }[];
  clients: { id: string; name: string; email: string }[];
  projects: { id: string; name: string; userId: string }[];
}

interface FormState {
  id?: string;
  clientId: string;
  clientProjectId: string;
  title: string;
  stage: Stage;
  accessUrl: string;
  accessKeys: string; // une clé par ligne
  documentationUrl: string;
  notes: string;
}

const emptyForm = (stage: Stage = "AUDIT"): FormState => ({
  clientId: "",
  clientProjectId: "",
  title: "",
  stage,
  accessUrl: "",
  accessKeys: "",
  documentationUrl: "",
  notes: "",
});

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none";

/**
 * Pipeline Kanban des livraisons : 4 colonnes, changement d'étape en un clic,
 * dépôt de liens / clés / documentation et validation client.
 */
export function DeliveriesView({ data }: { data: DeliveriesData }) {
  const [, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const byStage = useMemo(() => {
    const map: Record<Stage, DeliveriesData["deliveries"]> = { AUDIT: [], DEV: [], UAT: [], DELIVERED: [] };
    for (const delivery of data.deliveries) map[delivery.stage].push(delivery);
    return map;
  }, [data.deliveries]);

  const openCreate = (stage: Stage = "AUDIT") => {
    setForm(emptyForm(stage));
    setModalOpen(true);
  };

  const openEdit = (delivery: DeliveriesData["deliveries"][number]) => {
    setForm({
      id: delivery.id,
      clientId: delivery.clientId,
      clientProjectId: delivery.clientProjectId ?? "",
      title: delivery.title,
      stage: delivery.stage,
      accessUrl: delivery.accessUrl ?? "",
      accessKeys: delivery.accessKeys.join("\n"),
      documentationUrl: delivery.documentationUrl ?? "",
      notes: delivery.notes ?? "",
    });
    setModalOpen(true);
  };

  const move = (delivery: DeliveriesData["deliveries"][number], direction: -1 | 1) => {
    const currentIndex = STAGES.findIndex((s) => s.id === delivery.stage);
    const next = STAGES[Math.min(3, Math.max(0, currentIndex + direction))];
    if (!next || next.id === delivery.stage) return;
    startTransition(async () => {
      try {
        await moveDeliveryStage({ id: delivery.id, stage: next.id });
        toast.success(`« ${delivery.title} » déplacé vers « ${next.label} »`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const toggleValidated = (delivery: DeliveriesData["deliveries"][number]) => {
    startTransition(async () => {
      try {
        await updateDelivery({
          id: delivery.id,
          clientId: delivery.clientId,
          clientProjectId: delivery.clientProjectId,
          title: delivery.title,
          stage: delivery.stage,
          accessUrl: delivery.accessUrl,
          accessKeys: delivery.accessKeys,
          documentationUrl: delivery.documentationUrl,
          notes: delivery.notes,
          clientValidated: !delivery.clientValidated,
        });
        toast.success(!delivery.clientValidated ? "Livrable validé par le client" : "Validation retirée");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        clientId: form.clientId,
        clientProjectId: form.clientProjectId || null,
        title: form.title,
        stage: form.stage,
        accessUrl: form.accessUrl || null,
        accessKeys: form.accessKeys.split("\n").map((k) => k.trim()).filter(Boolean),
        documentationUrl: form.documentationUrl || null,
        notes: form.notes || null,
      };
      if (form.id) {
        await updateDelivery({ ...payload, id: form.id });
        toast.success("Livrable mis à jour");
      } else {
        await createDelivery(payload);
        toast.success("Livrable créé dans le pipeline");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const remove = (delivery: DeliveriesData["deliveries"][number]) => {
    if (!window.confirm(`Supprimer « ${delivery.title} » du pipeline ?`)) return;
    startTransition(async () => {
      try {
        await deleteDelivery({ id: delivery.id });
        toast.success("Livrable supprimé");
        setModalOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const projectsForClient = form.clientId ? data.projects.filter((p) => p.userId === form.clientId) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">Livraisons & Livrables</h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            Pipeline des commandes et projets — liens d&apos;accès, clés, documentation et validation client.
          </p>
        </div>
        <button
          onClick={() => openCreate()}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03]"
        >
          <IconPlus size={15} stroke={2.2} />
          Nouveau livrable
        </button>
      </div>

      {/* Kanban */}
      <div className="grid gap-4 lg:grid-cols-4">
        {STAGES.map((stage) => (
          <div key={stage.id} className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-4">
            <div className="flex items-center justify-between px-1 pb-3">
              <div>
                <p className={cn("text-sm font-bold", stage.accent)}>{stage.label}</p>
                <p className="text-[10px] text-[var(--db-muted)]">{stage.hint}</p>
              </div>
              <span className="rounded-full bg-[var(--db-surface-2)] px-2.5 py-0.5 text-xs font-bold text-[var(--db-muted)]">
                {byStage[stage.id].length}
              </span>
            </div>
            <div className="space-y-3">
              {byStage[stage.id].map((delivery) => {
                const keysRevealed = revealedKeys[delivery.id] ?? false;
                return (
                  <motion.div
                    layout
                    key={delivery.id}
                    className={cn(
                      "rounded-xl border bg-[var(--db-bg)] p-4",
                      delivery.clientValidated ? "border-green-500/40" : "border-[var(--db-border)]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug text-[var(--db-text)]">{delivery.title}</p>
                      {delivery.clientValidated && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-500/12 px-2 py-0.5 text-[10px] font-bold text-green-400">
                          <IconCircleCheck size={11} stroke={2.4} />
                          Validé
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--db-muted)]">
                      {delivery.clientName}
                      {delivery.clientCompany ? ` · ${delivery.clientCompany}` : ""}
                    </p>
                    {delivery.projectName && (
                      <p className="mt-0.5 truncate text-[10px] text-[var(--db-muted)]">Projet : {delivery.projectName}</p>
                    )}

                    {/* Accès / documentation */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {delivery.accessUrl && (
                        <a
                          href={delivery.accessUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-2.5 py-1 text-[11px] font-medium text-flame transition-colors hover:bg-flame/10"
                        >
                          <IconExternalLink size={11} stroke={2} />
                          Accès
                        </a>
                      )}
                      {delivery.documentationUrl && (
                        <a
                          href={delivery.documentationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--db-text)] transition-colors hover:text-flame"
                        >
                          <IconFileDescription size={11} stroke={2} />
                          Doc
                        </a>
                      )}
                      {delivery.accessKeys.length > 0 && (
                        <button
                          onClick={() => setRevealedKeys((prev) => ({ ...prev, [delivery.id]: !keysRevealed }))}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--db-muted)] transition-colors hover:text-flame"
                        >
                          {keysRevealed ? <IconEyeOff size={11} stroke={2} /> : <IconKey size={11} stroke={2} />}
                          {delivery.accessKeys.length} clé{delivery.accessKeys.length > 1 ? "s" : ""}
                        </button>
                      )}
                    </div>
                    {keysRevealed && delivery.accessKeys.length > 0 && (
                      <div className="mt-2 space-y-1 rounded-lg bg-[var(--db-surface)] p-2.5">
                        {delivery.accessKeys.map((key, i) => (
                          <p key={i} className="break-all font-mono text-[10px] text-[var(--db-text)]">
                            {key}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Actions du pipeline */}
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--db-border)] pt-2.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => move(delivery, -1)}
                          disabled={delivery.stage === "AUDIT"}
                          className="rounded-lg border border-[var(--db-border)] p-1.5 text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-30"
                          aria-label="Étape précédente"
                        >
                          <IconArrowLeft size={13} stroke={2} />
                        </button>
                        <button
                          onClick={() => move(delivery, 1)}
                          disabled={delivery.stage === "DELIVERED"}
                          className="rounded-lg border border-flame/40 bg-flame/10 p-1.5 text-flame transition-colors hover:bg-flame/20 disabled:opacity-30"
                          aria-label="Étape suivante"
                        >
                          <IconArrowRight size={13} stroke={2} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleValidated(delivery)}
                          className="rounded-lg p-1.5 text-[var(--db-muted)] transition-colors hover:text-green-400"
                          title={delivery.clientValidated ? "Retirer la validation client" : "Marquer comme validé par le client"}
                        >
                          <IconCircleCheck size={14} stroke={1.8} />
                        </button>
                        <button
                          onClick={() => openEdit(delivery)}
                          className="rounded-lg p-1.5 text-[var(--db-muted)] transition-colors hover:text-flame"
                          title="Éditer le livrable"
                        >
                          <IconPencil size={14} stroke={1.8} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] text-[var(--db-muted)]">MAJ {formatShortDate(delivery.updatedAt)}</p>
                  </motion.div>
                );
              })}
              {byStage[stage.id].length === 0 && (
                <button
                  onClick={() => openCreate(stage.id)}
                  className="w-full rounded-xl border border-dashed border-[var(--db-border)] py-5 text-xs text-[var(--db-muted)] transition-colors hover:border-flame/40 hover:text-flame"
                >
                  + Ajouter à cette étape
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modale création / édition */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4 py-8"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-4">
                <h3 className="flex items-center gap-2.5 font-display font-semibold text-[var(--db-text)]">
                  <IconPlus size={17} stroke={1.8} className="text-flame" />
                  {form.id ? "Éditer le livrable" : "Nouveau livrable"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]" aria-label="Fermer">
                  <IconX size={18} />
                </button>
              </div>
              <form onSubmit={submit} className="space-y-4 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Client</label>
                    <select
                      value={form.clientId}
                      onChange={(e) => setForm((prev) => ({ ...prev, clientId: e.target.value, clientProjectId: "" }))}
                      className={inputClass}
                      required
                    >
                      <option value="">Sélectionner un client…</option>
                      {data.clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Projet associé (optionnel)</label>
                    <select
                      value={form.clientProjectId}
                      onChange={(e) => setForm((prev) => ({ ...prev, clientProjectId: e.target.value }))}
                      className={inputClass}
                      disabled={!form.clientId}
                    >
                      <option value="">Aucun</option>
                      {projectsForClient.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Titre du livrable</label>
                    <input
                      value={form.title}
                      onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                      className={inputClass}
                      placeholder="Ex. : Plateforme Boutique Awa — v1"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Étape du pipeline</label>
                    <select
                      value={form.stage}
                      onChange={(e) => setForm((prev) => ({ ...prev, stage: e.target.value as Stage }))}
                      className={inputClass}
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Lien d&apos;accès (URL de la plateforme livrée)</label>
                  <input
                    type="url"
                    value={form.accessUrl}
                    onChange={(e) => setForm((prev) => ({ ...prev, accessUrl: e.target.value }))}
                    className={inputClass}
                    placeholder="https://…"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Clés d&apos;accès (une par ligne — API, comptes de démo…)</label>
                  <textarea
                    value={form.accessKeys}
                    onChange={(e) => setForm((prev) => ({ ...prev, accessKeys: e.target.value }))}
                    rows={3}
                    className={cn(inputClass, "resize-none font-mono text-xs")}
                    placeholder={"wg_live_…\nDémo : demo@client.com / motdepasse"}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Lien de documentation</label>
                  <input
                    type="url"
                    value={form.documentationUrl}
                    onChange={(e) => setForm((prev) => ({ ...prev, documentationUrl: e.target.value }))}
                    className={inputClass}
                    placeholder="https://docs…"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Notes internes / instructions client</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className={cn(inputClass, "resize-none")}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving || !form.clientId}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey py-3 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02] disabled:opacity-60"
                  >
                    {saving ? <IconLoader2 size={16} className="animate-spin" /> : <IconCheck size={16} stroke={2.4} />}
                    {form.id ? "Enregistrer" : "Créer le livrable"}
                  </button>
                  {form.id && (
                    <button
                      type="button"
                      onClick={() => {
                        const delivery = data.deliveries.find((d) => d.id === form.id);
                        if (delivery) remove(delivery);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <IconTrash size={15} stroke={1.8} />
                      Supprimer
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
