import { FriendliesRoute } from "@/components/query-routes";
import { getCommunityMatchClubs } from "@/lib/friendlies-data";
import { sharePage } from "@/lib/seo";
export const metadata = sharePage({
  title: "Marcar amistoso",
  description: "Convide um clube ou abra um desafio para quem quiser jogar. Amistosos de Clubs combinados direto entre os times, sem ADM.",
  path: "/partidas/amistosos",
  image: "amistosos",
});
export default function Page() { return <FriendliesRoute matches={[]} communityClubs={getCommunityMatchClubs()} />; }
