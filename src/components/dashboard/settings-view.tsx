"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconUser,
  IconKey,
  IconLock,
  IconLoader2,
  IconPlus,
  IconTrash,
  IconCheck,
  IconCopy,
  IconShieldLock,
} from "@tabler/icons-react";
import {
  updateProfile,
  changePassword,
  createApiKey,
  revokeApiKey,
} from "@/app/dashboard/actions";
import { formatDate } from "@/lib/utils";

interface ApiKeyData {
  id: string;
  name: string;
  key: string;
  createdAt: string;
  lastUsedAt: string | null;
}

interface SettingsViewProps {
  user: {
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
    role: "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "SUPPORT" | "DEVELOPER" | "CLIENT";
  };
  apiKeys: ApiKeyData[];
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame/12 text-flame">
          {icon}
        </span>
        <div>
          <h3 className="font-display font-semibold text-[var(--db-text)]">{title}</h3>
          <p className="text-xs text-[var(--db-muted)]">{description}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-4 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] transition-colors focus:border-flame/60 focus:outline-none";

export function SettingsView({ user, apiKeys }: SettingsViewProps) {
  const [profile, setProfile] = useState({
    name: user.name,
    company: user.company ?? "",
    phone: user.phone ?? "",
  });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [newKeyName, setNewKeyName] = useState("");
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [savingProfile, startSavingProfile] = useTransition();
  const [savingPassword, startSavingPassword] = useTransition();
  const [creatingKey, setCreatingKey] = useState(false);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    startSavingProfile(async () => {
      const fd = new FormData();
      fd.set("name", profile.name);
      fd.set("company", profile.company);
      fd.set("phone", profile.phone);
      try {
        const res = await updateProfile(fd);
        if (!res.ok) {
          toast.error(res.error);
          return;
        }
        toast.success("Profil mis à jour !");
      } catch {
        toast.error("Connexion interrompue — réessayez");
      }
    });
  };

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      toast.error("Les deux mots de passe ne correspondent pas");
      return;
    }
    startSavingPassword(async () => {
      const fd = new FormData();
      fd.set("current", passwords.current);
      fd.set("next", passwords.next);
      try {
        const res = await changePassword(fd);
        if (!res.ok) {
          toast.error(res.error);
          return;
        }
        toast.success("Mot de passe modifié avec succès !");
        setPasswords({ current: "", next: "", confirm: "" });
      } catch {
        toast.error("Connexion interrompue — réessayez");
      }
    });
  };

  const addKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await createApiKey(newKeyName || "Nouvelle clé");
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setRevealedKey(res.data.key);
      setNewKeyName("");
      toast.success("Clé API créée — copiez-la maintenant, elle ne sera plus affichée en entier.");
    } finally {
      setCreatingKey(false);
    }
  };

  const removeKey = async (id: string) => {
    const res = await revokeApiKey(id);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Clé révoquée");
  };

  const copyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      toast.success("Clé copiée dans le presse-papiers");
    } catch {
      toast.error("Copie impossible — sélectionnez manuellement");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Profil */}
      <Section
        icon={<IconUser size={20} stroke={1.8} />}
        title="Profil"
        description="Informations visibles par Clément pour le suivi de vos projets."
      >
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Nom complet
              </label>
              <input autoComplete="off"
                className={inputClass}
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                E-mail <span className="text-[var(--db-muted)]">(non modifiable)</span>
              </label>
              <input autoComplete="off" className={inputClass} value={user.email} disabled />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Entreprise
              </label>
              <input autoComplete="off"
                className={inputClass}
                value={profile.company}
                onChange={(e) => setProfile((p) => ({ ...p, company: e.target.value }))}
                placeholder="Nom de votre entreprise"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Téléphone / WhatsApp
              </label>
              <input autoComplete="off"
                className={inputClass}
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+229 …"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {savingProfile && <IconLoader2 size={15} className="animate-spin" />}
            Enregistrer
          </button>
        </form>
      </Section>

      {/* Clés API & Webhooks */}
      <Section
        icon={<IconKey size={20} stroke={1.8} />}
        title="Clés API & Webhooks"
        description="Utilisez ces clés pour connecter vos propres outils aux workflows Clément Labs."
      >
        {/* Nouvelle clé révélée */}
        <AnimatePresence>
          {revealedKey && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 flex items-center gap-3 rounded-xl border border-flame/40 bg-flame/8 p-4"
            >
              <code className="flex-1 truncate font-mono text-xs text-flame">{revealedKey}</code>
              <button
                onClick={() => copyKey(revealedKey)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-flame px-3 py-1.5 text-xs font-semibold text-night"
              >
                <IconCopy size={13} stroke={2} />
                Copier
              </button>
              <button
                onClick={() => setRevealedKey(null)}
                className="rounded-lg p-1.5 text-[var(--db-muted)] hover:text-[var(--db-text)]"
                aria-label="Masquer"
              >
                <IconCheck size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={addKey} className="flex gap-3">
          <input autoComplete="off"
            className={inputClass}
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="Nom de la clé (ex. Intégration CRM)"
          />
          <button
            type="submit"
            disabled={creatingKey}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-flame px-4 text-sm font-semibold text-night transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {creatingKey ? <IconLoader2 size={15} className="animate-spin" /> : <IconPlus size={15} stroke={2.2} />}
            Créer
          </button>
        </form>

        <div className="mt-5 space-y-3">
          {apiKeys.length === 0 && (
            <p className="rounded-xl bg-[var(--db-bg)] px-4 py-3 text-sm text-[var(--db-muted)]">
              Aucune clé API pour l&apos;instant.
            </p>
          )}
          {apiKeys.map((apiKey) => (
            <div
              key={apiKey.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] p-4"
            >
              <IconShieldLock size={18} stroke={1.8} className="text-flame" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--db-text)]">{apiKey.name}</p>
                <p className="mt-0.5 truncate font-mono text-xs text-[var(--db-muted)]">
                  {apiKey.key.slice(0, 12)}••••••••••••{apiKey.key.slice(-4)}
                </p>
                <p className="mt-1 text-[10px] text-[var(--db-muted)]">
                  Créée le {formatDate(apiKey.createdAt)}
                  {apiKey.lastUsedAt ? ` · dernière utilisation ${formatDate(apiKey.lastUsedAt)}` : " · jamais utilisée"}
                </p>
              </div>
              <button
                onClick={() => copyKey(apiKey.key)}
                className="rounded-lg p-2 text-[var(--db-muted)] transition-colors hover:text-flame"
                aria-label="Copier la clé"
              >
                <IconCopy size={16} stroke={1.8} />
              </button>
              <button
                onClick={() => removeKey(apiKey.id)}
                className="rounded-lg p-2 text-[var(--db-muted)] transition-colors hover:text-red-400"
                aria-label="Révoquer la clé"
              >
                <IconTrash size={16} stroke={1.8} />
              </button>
            </div>
          ))}
        </div>
      </Section>

      {/* Sécurité */}
      <Section
        icon={<IconLock size={20} stroke={1.8} />}
        title="Sécurité du mot de passe"
        description="Recommandation : 12 caractères minimum, avec chiffres et symboles."
      >
        <form onSubmit={savePassword} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Mot de passe actuel
              </label>
              <input autoComplete="current-password"
                type="password"
                className={inputClass}
                value={passwords.current}
                onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Nouveau mot de passe
              </label>
              <input autoComplete="new-password"
                type="password"
                className={inputClass}
                value={passwords.next}
                onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">
                Confirmation
              </label>
              <input autoComplete="new-password"
                type="password"
                className={inputClass}
                value={passwords.confirm}
                onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                required
                minLength={8}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {savingPassword && <IconLoader2 size={15} className="animate-spin" />}
            Modifier le mot de passe
          </button>
        </form>
      </Section>
    </div>
  );
}
