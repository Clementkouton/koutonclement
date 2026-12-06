import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center hero-glow dot-grid px-4 py-12">
      <div className="absolute inset-x-0 top-0 flex h-16 items-center px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-flame to-honey font-display text-sm font-bold text-night">
            CK
          </span>
          <span className="font-display text-lg font-bold text-paper">Webgiverse</span>
        </Link>
        <Link
          href="/"
          className="ml-auto text-sm text-mist transition-colors hover:text-flame"
        >
          ← Retour au site
        </Link>
      </div>
      {children}
    </div>
  );
}
