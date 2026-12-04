import type { MetadataRoute } from "next";
import { canonical } from "@/lib/seo";

export const dynamic = "force-static";

const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/como-funciona", priority: 0.9, changeFrequency: "monthly" },
  { path: "/criar-conta", priority: 0.8, changeFrequency: "monthly" },
  { path: "/campeonatos", priority: 0.8, changeFrequency: "daily" },
  { path: "/clubes", priority: 0.9, changeFrequency: "daily" },
  { path: "/partidas/amistosos", priority: 0.7, changeFrequency: "hourly" },
  { path: "/mercado", priority: 0.7, changeFrequency: "hourly" },
  { path: "/partidas", priority: 0.6, changeFrequency: "daily" },
  { path: "/buscar", priority: 0.5, changeFrequency: "weekly" },
  { path: "/planos", priority: 0.5, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    ...STATIC_ROUTES.map((route) => ({ url: canonical(route.path), lastModified, changeFrequency: route.changeFrequency, priority: route.priority })),
  ];
}
