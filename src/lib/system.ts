// ============================================================
// WEBGIVEVERSE — Configuration plateforme & santé des services
// ------------------------------------------------------------
// Lecture du singleton SystemConfig ("platform") avec valeurs
// par défaut résilientes (DB indisponible → comportement normal,
// jamais de maintenance accidentelle), et diagnostics temps réel
// Neon PostgreSQL / Groq / SasPay.
// ============================================================

import { db } from "@/lib/db";

export interface PlatformConfig {
  id: string;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
  allowRegistrations: boolean;
  groqChatEnabled: boolean;
  saspaySoftpayEnabled: boolean;
  saspayCardEnabled: boolean;
  updatedById: string | null;
  updatedAt: Date | null;
}

const DEFAULT_CONFIG: PlatformConfig = {
  id: "platform",
  maintenanceMode: false,
  maintenanceMessage: null,
  allowRegistrations: true,
  groqChatEnabled: true,
  saspaySoftpayEnabled: true,
  saspayCardEnabled: true,
  updatedById: null,
  updatedAt: null,
};

/** Configuration plateforme — tolère une DB indisponible (défauts sûrs). */
export async function getSystemConfig(): Promise<PlatformConfig> {
  try {
    const config = await db.systemConfig.findUnique({ where: { id: "platform" } });
    return config ?? DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

// ---------- Santé des services ----------

export type ServiceStatus = "up" | "down" | "unconfigured";

export interface ServiceHealth {
  key: "neon" | "groq" | "saspay";
  name: string;
  status: ServiceStatus;
  latencyMs: number | null;
  detail: string;
}

async function timedFetch(url: string, init?: RequestInit): Promise<number | null> {
  const started = performance.now();
  try {
    await fetch(url, { ...init, signal: AbortSignal.timeout(4000), cache: "no-store" });
    return Math.round(performance.now() - started);
  } catch {
    return null;
  }
}

/** Diagnostics temps réel : Neon (SELECT 1), Groq (API models), SasPay (base URL). */
export async function getSystemHealth(): Promise<ServiceHealth[]> {
  const results: ServiceHealth[] = [];

  // Neon PostgreSQL — une vraie requête mesure la latence bout en bout.
  try {
    const started = performance.now();
    await db.$queryRaw`SELECT 1`;
    results.push({
      key: "neon",
      name: "Neon PostgreSQL",
      status: "up",
      latencyMs: Math.round(performance.now() - started),
      detail: "Requête SELECT 1 exécutée avec succès",
    });
  } catch (error) {
    results.push({
      key: "neon",
      name: "Neon PostgreSQL",
      status: "down",
      latencyMs: null,
      detail: error instanceof Error ? error.message : "Connexion impossible",
    });
  }

  // Groq — l'API des modèles répond 200 avec une clé valide, 401 sans clé :
  // dans les deux cas le service est joignable.
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    results.push({
      key: "groq",
      name: "Groq AI",
      status: "unconfigured",
      latencyMs: null,
      detail: "GROQ_API_KEY absente — l'assistant vitrine retombe sur ses réponses locales",
    });
  } else {
    const latency = await timedFetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${groqKey}` },
    });
    results.push({
      key: "groq",
      name: "Groq AI",
      status: latency != null ? "up" : "down",
      latencyMs: latency,
      detail: latency != null ? `API répond en ${latency} ms` : "API injoignable (timeout 4 s)",
    });
  }

  // SasPay — passerelle configurée si SASPAY_SECRET_KEY est présente.
  const saspaySecret = process.env.SASPAY_SECRET_KEY;
  const saspayBase = (process.env.SASPAY_BASE_URL || "").replace(/\/+$/, "");
  if (!saspaySecret || !saspayBase) {
    results.push({
      key: "saspay",
      name: "Passerelle SasPay",
      status: "unconfigured",
      latencyMs: null,
      detail: "SASPAY_SECRET_KEY / SASPAY_BASE_URL incomplètes",
    });
  } else {
    const latency = await timedFetch(saspayBase, { method: "GET" });
    results.push({
      key: "saspay",
      name: "Passerelle SasPay",
      status: latency != null ? "up" : "down",
      latencyMs: latency,
      detail: latency != null ? `Base URL répond en ${latency} ms` : "Passerelle injoignable (timeout 4 s)",
    });
  }

  return results;
}
