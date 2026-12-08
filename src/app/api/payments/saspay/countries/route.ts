// ============================================================
// WEBGIVEVERSE — Proxy pays & réseaux SasPay
// ------------------------------------------------------------
// GET /api/payments/saspay/countries (session requise)
// Fusionne GET /countries/ (public) et GET /networks/ (authentifié),
// met en cache 1 h (données peu volatiles — recommandation SasPay) et
// retombe sur un instantané statique si l'API est injoignable (dev).
// ============================================================

import { NextResponse } from "next/server";
import { getSessionPayload } from "@/lib/auth";
import { saspay, type SasPayCountry, type SasPayNetwork } from "@/lib/saspay";
import { STATIC_COUNTRY_CATALOG } from "@/lib/payments";

export interface CountryOption {
  iso: string;
  name: string;
  currency: string;
  networks: { code: string; name: string }[];
}

const CACHE_TTL_MS = 60 * 60 * 1000;

let cache: { at: number; countries: CountryOption[] } | null = null;

function fromStatic(): CountryOption[] {
  return STATIC_COUNTRY_CATALOG.map((c) => ({
    iso: c.iso,
    name: c.name,
    currency: c.currency,
    networks: c.networks.map((n) => ({ code: n.code, name: n.name })),
  }));
}

/** Fusionne pays + réseaux actifs (les UUID de /networks/ sont mappés vers ISO2). */
function mergeCatalog(countries: SasPayCountry[], networks: SasPayNetwork[]): CountryOption[] {
  const byUuid = new Map(countries.map((c) => [c.id, c]));
  const acc = new Map<string, CountryOption>();
  for (const c of countries) {
    acc.set(c.iso_code, {
      iso: c.iso_code,
      name: c.name,
      currency: c.default_currency,
      networks: [],
    });
  }
  for (const n of networks) {
    if (!n.is_active) continue;
    const country = byUuid.get(n.country);
    if (!country) continue;
    const entry = acc.get(country.iso_code);
    if (entry) entry.networks.push({ code: n.code, name: n.name });
  }
  // Pays connus mais sans réseau actif renvoyé : conservés pour la carte/crypto.
  for (const c of acc.values()) {
    c.networks.sort((a, b) => a.name.localeCompare(b.name));
  }
  return [...acc.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function GET() {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
  }

  if (cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return NextResponse.json({ countries: cache.countries, source: "cache" });
  }

  try {
    const [countries, networks] = await Promise.all([saspay.getCountries(), saspay.getNetworks()]);
    const merged = mergeCatalog(countries, networks);
    // Catalogue live vide (clé sandbox sans référentiel) → instantané statique.
    const result = merged.filter((c) => c.networks.length > 0);
    const final = result.length > 0 ? result : fromStatic();
    cache = { at: Date.now(), countries: final };
    return NextResponse.json({ countries: final, source: "live" });
  } catch {
    // Injoignable (dev hors-ligne) : instantané statique, sans cache long.
    return NextResponse.json({ countries: fromStatic(), source: "fallback" });
  }
}
