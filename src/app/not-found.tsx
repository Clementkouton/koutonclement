import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center hero-glow px-4 text-center">
      <p className="font-display text-7xl font-bold text-gradient-flame">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-paper">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
        Cette page n&apos;existe pas ou a été déplacée. Retournez à l&apos;accueil ou explorez les
        projets et services de Clément Labs.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-gradient-to-r from-flame to-honey px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25"
        >
          Retour à l&apos;accueil
        </Link>
        <Link
          href="/projects"
          className="rounded-full border border-line bg-panel px-6 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
        >
          Voir les projets
        </Link>
      </div>
    </div>
  );
}
