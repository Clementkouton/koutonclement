import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Toaster } from "sonner";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { JsonLd } from "@/components/seo/json-ld";

/** Données structurées globales — Person + Organization + WebSite (SEO Google). */
const GLOBAL_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Clément Kouton",
    jobTitle: "Ingénieur Génie Logiciel",
    worksFor: { "@type": "Organization", name: SITE_NAME },
    description:
      "Ingénieur génie logiciel (Master 2 GL à l'IFRI), fondateur de l'agence IA Webgiverse — automatisation IA, plateformes SaaS sur mesure et audit & sécurité web.",
    url: SITE_URL,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Abomey-Calavi",
      addressRegion: "Atlantique",
      addressCountry: "BJ",
    },
    sameAs: [
      "https://github.com/Clementkouton",
      "https://www.linkedin.com/in/clementkouton",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Plateformes SaaS sur mesure, workflows d'automatisation IA (n8n, Make) et assistants virtuels WhatsApp/RAG — Clément Kouton, ingénieur génie logiciel, Bénin.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Abomey-Calavi / Cotonou",
      addressCountry: "BJ",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: "contact@webgiverse.bj",
      availableLanguage: ["French"],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "fr-FR",
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Clément Labs — Clément Kouton | Ingénierie Logicielle & Automatisation IA",
    template: "%s | Clément Labs — Clément Kouton",
  },
  description:
    "Clément Kouton, ingénieur génie logiciel (Master 2 GL à l'IFRI), fondateur de l'agence IA Webgiverse (webgiverse.vercel.app). Automatisation IA, assistants virtuels WhatsApp/RAG, plateformes SaaS sur mesure et audit & sécurité des applications web. Basé au Bénin, disponible en remote international.",
  alternates: { canonical: "/" },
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
    siteName: SITE_NAME,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "Clément Labs — Clément Kouton",
    description:
      "Automatisation IA, assistants virtuels et plateformes SaaS sur mesure — Clément Kouton, ingénieur génie logiciel (IFRI).",
  },
  robots: { index: true, follow: true },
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
        <JsonLd data={GLOBAL_JSON_LD} />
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
