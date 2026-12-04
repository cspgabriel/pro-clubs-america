import type { Metadata } from "next";

export const SITE_NAME = "Pro Clubs America";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proclubsamerica.com";

export const canonical = (path: string) => new URL(path.endsWith("/") ? path : `${path}/`, SITE_URL).toString();

/** Imagens 1200x630 em public/brand/og, usadas no preview de link (WhatsApp, Discord, redes). */
export type ShareImage = "home" | "criar-conta" | "mercado" | "amistosos" | "campeonatos" | "como-funciona";

export const shareImage = (name: ShareImage, alt: string) => ({ url: `/brand/og/og-${name}.jpg`, width: 1200, height: 630, alt });

/**
 * Metadados de página pública pronta para divulgação: título, descrição, canonical e
 * preview de link (Open Graph + cartão grande). O layout já põe " | Pro Clubs America"
 * no título da aba; aqui o preview recebe o mesmo sufixo.
 */
export function sharePage({ title, description, path, image, absoluteTitle = false }: {
  title: string;
  description: string;
  path: string;
  image: ShareImage;
  absoluteTitle?: boolean;
}): Metadata {
  const url = canonical(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const picture = shareImage(image, fullTitle);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "pt_BR", siteName: SITE_NAME, url, title: fullTitle, description, images: [picture] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [picture.url] },
  };
}

export function jsonLd(data: Record<string, unknown>) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\u003c") };
}

export function breadcrumb(trail: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, index) => ({ "@type": "ListItem", position: index + 1, name: entry.name, item: canonical(entry.path) })),
  };
}
