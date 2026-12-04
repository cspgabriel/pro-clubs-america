import { FriendliesBoard } from "@/components/friendlies-board";
import { getCommunityMatchClubs } from "@/lib/friendlies-data";
export const metadata = { title: "Histórico de partidas" };
export default function Page() { return <FriendliesBoard view="history" matches={[]} communityClubs={getCommunityMatchClubs()} />; }
