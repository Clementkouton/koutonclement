"use client";

import { useState } from "react";
import { toast } from "sonner";
import { IconLoader2, IconSend } from "@tabler/icons-react";

const PROJECT_TYPES = [
  "Automatisation & IA",
  "Assistant Virtuel (WhatsApp / Web)",
  "Développement SaaS",
  "Audit & Sécurité Web",
  "Autre / Je ne sais pas encore",
];

const BUDGETS = [
  "< 150 000 FCFA",
  "150 000 – 350 000 FCFA",
  "350 000 – 750 000 FCFA",
  "> 750 000 FCFA",
  "À discuter",
];

interface ContactFormProps {
  defaultType?: string;
  /** Message prérempli (ex. demande de démo privée depuis une fiche projet). */
  defaultMessage?: string;
}

export function ContactForm({ defaultType, defaultMessage }: ContactFormProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    whatsapp: "",
    projectType: defaultType && PROJECT_TYPES.includes(defaultType) ? defaultType : "",
    budget: "",
    message: defaultMessage ?? "",
  });

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur d'envoi");
      toast.success("Message envoyé !", { description: data.message });
      setForm({ name: "", email: "", whatsapp: "", projectType: "", budget: "", message: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-line bg-night px-4 py-3 text-sm text-paper placeholder:text-mist/60 transition-colors focus:border-flame/60 focus:outline-none";

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-paper">
            Nom complet <span className="text-flame">*</span>
          </label>
          <input
            id="name"
            required
            value={form.name}
            onChange={set("name")}
            placeholder="Votre nom"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-paper">
            E-mail <span className="text-flame">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={set("email")}
            placeholder="vous@entreprise.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="whatsapp" className="mb-2 block text-sm font-medium text-paper">
            WhatsApp
          </label>
          <input
            id="whatsapp"
            value={form.whatsapp}
            onChange={set("whatsapp")}
            placeholder="+229 01 …"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="budget" className="mb-2 block text-sm font-medium text-paper">
            Budget estimé
          </label>
          <select id="budget" value={form.budget} onChange={set("budget")} className={inputClass}>
            <option value="">Sélectionner…</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="projectType" className="mb-2 block text-sm font-medium text-paper">
          Type de projet <span className="text-flame">*</span>
        </label>
        <select
          id="projectType"
          required
          value={form.projectType}
          onChange={set("projectType")}
          className={inputClass}
        >
          <option value="">Sélectionner…</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-paper">
          Décrivez votre besoin <span className="text-flame">*</span>
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={form.message}
          onChange={set("message")}
          placeholder="Ex. : Je reçois 80 messages WhatsApp par jour pour mes commandes et je perds des ventes. J'aimerais un bot qui qualifie les demandes…"
          className={`${inputClass} resize-none`}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey py-3.5 font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {loading ? (
          <>
            <IconLoader2 size={18} className="animate-spin" />
            Envoi en cours…
          </>
        ) : (
          <>
            <IconSend size={18} stroke={2} />
            Envoyer le message
          </>
        )}
      </button>
      <p className="text-center text-xs text-mist">
        Réponse garantie sous 24h ouvrées — vos données ne sont jamais partagées.
      </p>
    </form>
  );
}
