import { MarketRoute } from "@/components/query-routes";
import { sharePage } from "@/lib/seo";

export const metadata = sharePage({
  title: "Mercado de transferências",
  description: "Clube precisando de reforço publica a vaga; jogador sem time mostra posição e horário. Mercado grátis da comunidade de Clubs.",
  path: "/mercado",
  image: "mercado",
});
export default function MercadoPage() { return <MarketRoute />; }
