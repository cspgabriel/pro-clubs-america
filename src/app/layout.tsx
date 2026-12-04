import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import { PwaRegister } from "@/components/pwa-register";
import { AppChrome } from "@/components/app-chrome";
import { Analytics } from "@/components/analytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://proclubsamerica.com"),
  title: { default: "Pro Clubs America | Comunidade de Pro Clubs", template: "%s | Pro Clubs America" },
  description: "Comunidade latino-americana de Pro Clubs para encontrar clubes, jogadores, mercado de transferências e amistosos no EA SPORTS FC.",
  manifest: "/manifest.webmanifest",
  verification: { google: "oiUqm-7SwP9_PLm3GuSpfS96JVW8GFpbIhD8etY9mgY" },
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/brand/pro-clubs-america-192.png", type: "image/png", sizes: "192x192" }], apple: "/brand/pro-clubs-america-192.png" },
  appleWebApp: { capable: true, title: "Pro Clubs America", statusBarStyle: "black-translucent" },
  applicationName: "Pro Clubs America",
  category: "sports",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Pro Clubs America", title: "Pro Clubs America | Comunidade de Pro Clubs", description: "Ache clube, jogador e adversário, marque amistoso e crie campeonato de Clubs sem depender de ADM. Cadastro grátis.", images: [{ url: "/brand/og/og-home.jpg", width: 1200, height: 630, alt: "Pro Clubs America: ache clube, jogador e adversário sem depender de ADM" }] },
  twitter: { card: "summary_large_image", title: "Pro Clubs America", description: "Mercado, amistosos e campeonatos de Clubs sem depender de ADM. Cadastro grátis.", images: ["/brand/og/og-home.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-theme="dark">
      <body>
        <Analytics />
        <PwaRegister />
        <AppChrome>{children}</AppChrome>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Pro Clubs America", url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://proclubsamerica.com", inLanguage: "pt-BR", description: "Comunidade latino-americana de Pro Clubs para clubes, jogadores, mercado e amistosos." }) }} />
      </body>
    </html>
  );
}
