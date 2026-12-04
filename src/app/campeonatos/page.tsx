import type { Metadata } from "next";
import { TournamentsPage } from "@/components/tournaments-page";
import { sharePage } from "@/lib/seo";

export const metadata: Metadata = sharePage({
  title: "Campeonatos",
  description:
    "Campeonatos da comunidade Pro Clubs America: fase de grupos, mata-mata e pontos corridos. Crie o seu ou inscreva seu clube e acompanhe a tabela.",
  path: "/campeonatos",
  image: "campeonatos",
});

export default function CampeonatosPage() {
  return <TournamentsPage />;
}
