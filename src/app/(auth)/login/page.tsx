"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { IconLoader2, IconLogin, IconUserBolt } from "@tabler/icons-react";
import { AuthShell } from "@/components/auth/auth-shell";

const DEMO_ACCOUNTS = [
  { label: "Compte Client démo", email: "client@webgiverse.bj", password: "demo1234" },
  { label: "Compte Admin démo", email: "admin@webgiverse.bj", password: "demo1234" },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur de connexion");
      toast.success(`Bienvenue, ${data.user.name} !`);
      router.push(next);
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
        <h1 className="font-display text-2xl font-bold text-paper">Espace Client</h1>
        <p className="mt-2 text-sm text-mist">
          Connectez-vous pour suivre vos projets, automatisations et factures.
        </p>

        {/* Préremplissage démo */}
        <div className="mt-6 rounded-2xl border border-flame/25 bg-flame/8 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-flame">
            <IconUserBolt size={14} stroke={1.8} />
            Comptes de démonstration
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                }}
                className="rounded-xl border border-line bg-night px-3.5 py-2.5 text-left text-xs transition-colors hover:border-flame/50"
              >
                <span className="block font-semibold text-paper">{acc.label}</span>
                <span className="mt-0.5 block text-mist">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-paper">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@entreprise.com"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-paper">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-flame py-3 font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {loading ? <IconLoader2 size={18} className="animate-spin" /> : <IconLogin size={18} stroke={2} />}
            Se connecter
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-mist">
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-semibold text-flame hover:underline">
            Créer un espace client
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Votre Centre de Commandement client.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
