import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "Clément Labs — Clément Kouton | Ingénierie Logicielle & Automatisation IA",
    template: "%s | Clément Labs — Clément Kouton",
  },
  description:
    "Clément Kouton, ingénieur génie logiciel (Master 2 GL à l'IFRI), fondateur de l'agence IA Webgiverse (webgiverse.vercel.app). Automatisation IA, assistants virtuels WhatsApp/RAG, plateformes SaaS sur mesure et audit & sécurité des applications web. Basé au Bénin, disponible en remote international.",
  keywords: [
    "Clément Labs",
    "Clément Kouton",
    "Webgiverse",
    "agence IA Bénin",
    "automatisation IA",
    "n8n",
    "assistant WhatsApp",
    "SaaS",
    "Next.js",
    "Bénin",
    "IFRI",
  ],
  authors: [{ name: "Clément Kouton" }],
  openGraph: {
    title: "Clément Labs — Clément Kouton",
    description:
      "Automatisation IA, assistants virtuels et plateformes SaaS sur mesure. Ingénieur génie logiciel, Master 2 GL à l'IFRI.",
    type: "website",
    locale: "fr_FR",
    siteName: "Clément Labs",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

/**
 * Script anti-FOUC : applique la classe `dark` (défaut) ou `light` sur <html>
 * avant le premier rendu, depuis localStorage (`theme`, avec migration de
 * l'ancienne clé `wg-theme`). Exécuté inline dans <head> → zéro flash.
 */
const THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){var l=localStorage.getItem("wg-theme");t=l==="light"?"light":"dark";}var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(t);r.style.colorScheme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="scroll-smooth dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="bg-night text-paper font-sans antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#141414",
              border: "1px solid #262626",
              color: "#fafafa",
            },
          }}
        />
      </body>
    </html>
  );
}
