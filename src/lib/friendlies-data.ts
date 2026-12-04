import type { CommunityClubCard } from "@/lib/community-service";

export interface CommunityMatchClub {
  id: string;
  rawClubId?: string;
  name: string;
  platform: string;
  crestUrl: string;
  skillRating: number | null;
  winRate: number | null;
  matches: number | null;
  goals: number | null;
  roster: Array<{ name: string; position: string }>;
}

// A lista estatica de clubes (retrato do EA FC 26) saiu do site em 04/12/2026.
// Os amistosos passam a usar so os clubes cadastrados na comunidade, carregados
// no navegador por `communityClubToMatchClub`.
export function getCommunityMatchClubs(): CommunityMatchClub[] {
  return [];
}

export function communityClubToMatchClub(club: CommunityClubCard): CommunityMatchClub {
  const separator = club.id.lastIndexOf("-");
  const platform = separator > 0 ? club.id.slice(0, separator) : "common-gen5";
  const rawClubId = separator > 0 ? club.id.slice(separator + 1) : club.id;
  return { id: club.id, rawClubId, name: club.name, platform, crestUrl: "/icon.svg", skillRating: null, winRate: null, matches: null, goals: null, roster: [] };
}
