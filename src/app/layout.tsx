import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeInit } from "@/components/theme/theme-init";
import { Providers } from "@/components/providers";
import { siteConfig } from "@/config/site";

/**
 * Sistema tipográfico do FlowPulse:
 * - Archivo: família única de texto/display — grotesca com energia de
 *   sinalização (raiz de barbearia), boa em tamanhos pequenos e grandes;
 * - Geist Mono: apenas dados — horários, valores e métricas (folha do dia).
 * Ambas auto-hospedadas pelo next/font (sem request externo em runtime).
 */
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  variable: "--font-archivo",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">): React.ReactElement {
  return (
    <html
      lang="pt-BR"
      className={`h-full ${archivo.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        {/* Aplica o tema antes da primeira pintura (anti-FOUC). */}
        <ThemeInit />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
