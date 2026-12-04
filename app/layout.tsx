import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "Webgiverse — Clément Kouton | Automatisation IA & SaaS sur mesure",
    template: "%s | Webgiverse — Clément Kouton",
  },
  description:
    "Clément Kouton, ingénieur génie logiciel (Master 2 GL à l'IFRI). Automatisation IA, assistants virtuels WhatsApp/RAG, plateformes SaaS sur mesure et design UI/UX. Basé au Bénin, disponible en remote international.",
  keywords: [
    "Webgiverse",
    "Clément Kouton",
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
    title: "Webgiverse — Clément Kouton",
    description:
      "Automatisation IA, assistants virtuels et plateformes SaaS sur mesure. Ingénieur génie logiciel, Master 2 GL à l'IFRI.",
    type: "website",
    locale: "fr_FR",
    siteName: "Webgiverse",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="scroll-smooth">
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
