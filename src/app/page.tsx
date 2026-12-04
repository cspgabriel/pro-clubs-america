import { PublicHome } from "@/components/public-home";
import { sharePage } from "@/lib/seo";

export const metadata = sharePage({
  title: "Pro Clubs America | Encontre seu clube e entre no jogo",
  absoluteTitle: true,
  description: "Comunidade grátis de Clubs no Brasil e nas Américas: ache clube, jogador e adversário, marque amistoso e crie campeonato sem depender de ADM.",
  path: "/",
  image: "home",
});

export default function Home() {
  return <PublicHome />;
}
