"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconCircleCheck,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLockOff,
  IconLockOpen,
  IconShieldLock,
  IconTrash,
  IconUserPlus,
  IconX,
} from "@tabler/icons-react";
import {
  adminCreateTeamMember,
  adminDeleteTeamMember,
  adminToggleSuspend,
  adminUpdateTeamRole,
} from "@/app/dashboard/admin-actions";
import {
  ROLE_BADGE_CLASSES,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  type AdminRole,
  type Role,
} from "@/lib/rbac";
import { cn, formatShortDate } from "@/lib/utils";

export interface TeamData {
  members: {
    id: string;
    name: string;
    email: string;
    role: Role;
    suspended: boolean;
    lastLoginAt: string | null;
    createdAt: string;
  }[];
  audit: {
    id: string;
    type: string;
    message: string;
    actorName: string;
    createdAt: string;
  }[];
}

const TEAM_ROLES: Role[] = ["ADMIN", "MANAGER", "SUPPORT", "DEVELOPER"];

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none";

/**
 * Gestion de l'équipe (SUPER_ADMIN) : ajout de collaborateurs avec rôle
 * strict et mot de passe temporaire, badges colorés, suspension/révocation,
 * journal d'audit. Le compte SUPER_ADMIN est intouchable.
 */
export function TeamView({ data }: { data: TeamData }) {
  const [, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [roleEdits, setRoleEdits] = useState<Record<string, Role>>({});
  const [form, setForm] = useState({ name: "", email: "", role: "MANAGER", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const submitMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminCreateTeamMember(form);
      toast.success(`${form.name} ajouté à l'équipe !`, {
        description: `Rôle ${ROLE_LABELS[form.role as Role]} — mot de passe temporaire à communiquer de façon sécurisée.`,
      });
      setForm({ name: "", email: "", role: "MANAGER", password: "" });
      setAddOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const changeRole = (member: TeamData["members"][number]) => {
    const role = roleEdits[member.id];
    if (!role || role === member.role) return;
    startTransition(async () => {
      try {
        await adminUpdateTeamRole({ userId: member.id, role });
        toast.success(`Rôle de ${member.name} : ${ROLE_LABELS[member.role]} → ${ROLE_LABELS[role]}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const toggleSuspend = (member: TeamData["members"][number]) => {
    startTransition(async () => {
      try {
        await adminToggleSuspend({ userId: member.id, suspended: !member.suspended });
        toast.success(member.suspended ? `Accès de ${member.name} réactivé` : `Accès de ${member.name} suspendu`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const revoke = (member: TeamData["members"][number]) => {
    if (!window.confirm(`Révoquer définitivement l'accès de ${member.name} (${member.email}) ? Le compte sera supprimé.`)) return;
    startTransition(async () => {
      try {
        await adminDeleteTeamMember({ userId: member.id });
        toast.success(`Accès de ${member.name} révoqué — compte supprimé`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[var(--db-text)]">
            <IconShieldLock size={19} stroke={1.8} className="text-flame" />
            Équipe &amp; Rôles Stricts
          </h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            Collaborateurs de Clément Labs — permissions RBAC vérifiées côté serveur (middleware, pages, actions).
          </p>
        </div>
        <button
          onClick={() => setAddOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03]"
        >
          <IconUserPlus size={15} stroke={2} />
          Ajouter un collaborateur
        </button>
      </div>

      {/* Formulaire d'ajout */}
      <AnimatePresence>
        {addOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={submitMember}
            className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]"
          >
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Nom complet</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className={inputClass}
                  placeholder="Ex. : Aïcha Dossou"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">E-mail professionnel</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  className={inputClass}
                  placeholder="prenom@clementlabs.com"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Rôle strict</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                  className={inputClass}
                >
                  {TEAM_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--db-muted)]">
                  {ROLE_DESCRIPTIONS[form.role as AdminRole]}
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                  Mot de passe temporaire (8 caractères min.)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                    className={cn(inputClass, "pr-10")}
                    placeholder="Mot de passe à communiquer à l'invité"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--db-muted)] hover:text-flame"
                    aria-label={showPassword ? "Masquer" : "Afficher"}
                  >
                    {showPassword ? <IconEyeOff size={15} stroke={1.8} /> : <IconEye size={15} stroke={1.8} />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--db-muted)]">
                  Communiquez-le via un canal sécurisé — le collaborateur le modifiera dans ses Paramètres.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-[var(--db-border)] bg-[var(--db-bg)] px-6 py-4">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-full border border-[var(--db-border)] px-4 py-2 text-sm font-medium text-[var(--db-muted)] hover:text-[var(--db-text)]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03] disabled:opacity-60"
              >
                <IconKey size={15} stroke={2} />
                Créer le compte
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Tableau des membres */}
      <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                <th className="px-6 py-3 font-medium">Collaborateur</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Dernière connexion</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.members.map((member) => {
                const isSuperAdmin = member.role === "SUPER_ADMIN";
                const roleValue = roleEdits[member.id] ?? member.role;
                return (
                  <tr key={member.id} className="border-b border-[var(--db-border)]/60 last:border-0 hover:bg-[var(--db-surface-2)]">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[var(--db-text)]">
                        {member.name}
                        {isSuperAdmin && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-flame/15 px-2 py-0.5 text-[10px] font-bold text-flame">
                            <IconLockOpen size={10} stroke={2.4} />
                            Protégé
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[var(--db-muted)]">{member.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {isSuperAdmin ? (
                        <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold", ROLE_BADGE_CLASSES[member.role])}>
                          {ROLE_LABELS[member.role]}
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={roleValue}
                            onChange={(e) => setRoleEdits((prev) => ({ ...prev, [member.id]: e.target.value as Role }))}
                            className={cn(inputClass, "w-36 py-1.5 text-xs")}
                          >
                            {TEAM_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {ROLE_LABELS[role]}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => changeRole(member)}
                            disabled={roleValue === member.role}
                            className="rounded-lg border border-[var(--db-border)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-30"
                          >
                            OK
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          member.suspended ? "bg-red-500/12 text-red-400" : "bg-green-500/12 text-green-400"
                        )}
                      >
                        {member.suspended ? <IconLockOff size={11} stroke={2.2} /> : <IconCircleCheck size={11} stroke={2.2} />}
                        {member.suspended ? "Suspendu" : "Actif"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-muted)]">
                      {member.lastLoginAt ? formatShortDate(member.lastLoginAt) : "Jamais connecté"}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {isSuperAdmin ? (
                          <span className="text-xs text-[var(--db-muted)]">Aucune action</span>
                        ) : (
                          <>
                            <button
                              onClick={() => toggleSuspend(member)}
                              className={cn(
                                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                                member.suspended
                                  ? "border-green-500/40 text-green-400 hover:bg-green-500/10"
                                  : "border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
                              )}
                            >
                              {member.suspended ? "Réactiver" : "Suspendre"}
                            </button>
                            <button
                              onClick={() => revoke(member)}
                              className="inline-flex items-center gap-1 rounded-full border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/10"
                            >
                              <IconTrash size={12} stroke={1.8} />
                              Révoquer
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data.members.length === 0 && (
            <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">
              Aucun collaborateur — ajoutez le premier membre de l&apos;équipe.
            </p>
          )}
        </div>
      </div>

      {/* Journal d'audit équipe */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <h3 className="font-display font-semibold text-[var(--db-text)]">Journal d&apos;audit de l&apos;équipe</h3>
        <p className="mt-0.5 text-xs text-[var(--db-muted)]">
          Ajouts, changements de rôle, suspensions et révocations — enregistrés automatiquement dans ActivityLog.
        </p>
        <div className="mt-4 space-y-2.5">
          {data.audit.map((log) => (
            <div key={log.id} className="flex items-start justify-between gap-3 rounded-xl bg-[var(--db-bg)] px-4 py-3">
              <p className="text-xs leading-relaxed text-[var(--db-text)]">
                <span className="font-mono text-[10px] text-flame">{log.type}</span>
                {" — "}
                {log.message}
              </p>
              <p className="shrink-0 text-[10px] text-[var(--db-muted)]">
                {log.actorName} · {formatShortDate(log.createdAt)}
              </p>
            </div>
          ))}
          {data.audit.length === 0 && (
            <p className="text-xs text-[var(--db-muted)]">Aucune action d&apos;équipe enregistrée pour le moment.</p>
          )}
        </div>
      </div>
    </div>
  );
}
