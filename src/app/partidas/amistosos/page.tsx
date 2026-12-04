import { FriendliesRoute } from "@/components/query-routes";
import clubData from "@/data/club.json";
import { getCommunityMatchClubs } from "@/lib/friendlies-data";
import type { ClubDataset } from "@/types/domain";
import { sharePage } from "@/lib/seo";
export const metadata = sharePage({
  title: "Marcar amistoso",
  description: "Convide um clube ou abra um desafio para quem quiser jogar. Amistosos de Clubs combinados direto entre os times, sem ADM.",
  path: "/partidas/amistosos",
  image: "amistosos",
});
export default function Page() { return <FriendliesRoute matches={(clubData as ClubDataset).matches.map((match) => ({ ...match, mode: match.mode ?? "leagueMatch" }))} communityClubs={getCommunityMatchClubs()} />; }
