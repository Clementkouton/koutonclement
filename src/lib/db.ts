import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Clément Labs — PostgreSQL exclusif (Neon), aucun autre moteur ni fallback.
 * Valide DATABASE_URL dès le chargement du module : le projet refuse
 * de démarrer sans une chaîne postgres:// ou postgresql:// valide
 * (sslmode=require recommandé pour Neon).
 */
function requirePostgresUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "[db] DATABASE_URL est absente — Clément Labs fonctionne exclusivement sur PostgreSQL (Neon). " +
        "Définissez DATABASE_URL (ex. postgresql://user:password@ep-xxx.aws.neon.tech/clement_labs?sslmode=require) " +
        "dans votre .env ou les variables d'environnement de l'hébergeur.",
    );
  }
  if (!/^postgres(ql)?:\/\//i.test(url)) {
    throw new Error(
      "[db] DATABASE_URL invalide — seul PostgreSQL (postgres:// ou postgresql://) est supporté par Clément Labs. " +
        "Les autres moteurs de base de données ne sont pas pris en charge.",
    );
  }
  return url;
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: requirePostgresUrl(),
    log: ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
