import Link from "next/link";
import { BrandMark, BrandWord } from "@/components/brand-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center hero-glow dot-grid px-4 py-12">
      <div className="absolute inset-x-0 top-0 flex h-16 items-center px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <BrandMark />
          <BrandWord className="text-lg" />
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
