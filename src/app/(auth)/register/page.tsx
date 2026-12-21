"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { IconLoader2, IconUserPlus, IconRocket } from "@tabler/icons-react";
import { PLAN_LABELS } from "@/lib/utils";
import { AuthShell } from "@/components/auth/auth-shell";

const CURRENCIES = ["FCFA", "USD", "EUR"];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan"); // STARTER | AUTOMATION | SAAS_ON_DEMAND
  const currency = searchParams.get("currency") ?? "FCFA";

  const [form, setForm] = useState({ name: "", email: "", password: "", company: "" });
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          plan: plan ?? undefined,
          currency: selectedCurrency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur d'inscription");

      toast.success(`Compte créé — bienvenue, ${data.user.name} !`, {
        description: data.planPending
          ? "Finalisez le paiement SasPay de votre pack (Mobile Money, carte ou crypto) depuis votre espace client."
          : "Votre espace client est prêt.",
      });

      router.push(data.redirect);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-line bg-night px-4 py-3 text-sm text-paper placeholder:text-mist/60 transition-colors focus:border-flame/60 focus:outline-none";

  return (
    <div className="w-full max-w-md">
      <div className="rounded-3xl border border-line bg-panel p-8 shadow-2xl shadow-black/50">
        <h1 className="font-display text-2xl font-bold text-paper">Créer votre espace client</h1>
        <p className="mt-2 text-sm text-mist">
          Suivez vos automatisations, crédits IA et factures en temps réel.
        </p>

        {plan && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-flame/25 bg-flame/8 p-4">
            <IconRocket size={18} stroke={1.8} className="mt-0.5 shrink-0 text-flame" />
            <p className="text-sm text-paper">
              Souscription au <strong className="text-flame">{PLAN_LABELS[plan] ?? plan}</strong>{" "}
              — après création du compte, vous réglez votre pack via SasPay (Mobile Money,
              carte bancaire ou crypto) directement dans votre espace client.
              <span className="mt-2 flex gap-1.5">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedCurrency(c)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      selectedCurrency === c
                        ? "bg-flame text-night"
                        : "border border-line text-mist hover:text-paper"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </span>
            </p>
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium text-paper">
              Nom complet
            </label>
            <input
              id="name"
              required
              minLength={2}
              value={form.name}
              onChange={set("name")}
              placeholder="Votre nom"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="company" className="mb-2 block text-sm font-medium text-paper">
              Entreprise <span className="text-mist">(optionnel)</span>
            </label>
            <input
              id="company"
              value={form.company}
              onChange={set("company")}
              placeholder="Nom de votre entreprise"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-paper">
              E-mail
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
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-paper">
              Mot de passe <span className="text-mist">(8 caractères minimum)</span>
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={set("password")}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-flame py-3 font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {loading ? <IconLoader2 size={18} className="animate-spin" /> : <IconUserPlus size={18} stroke={2} />}
            {plan ? "Créer mon compte & souscrire" : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-mist">
          Déjà client ?{" "}
          <Link href="/login" className="font-semibold text-flame hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell title="Créez votre espace de pilotage.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
