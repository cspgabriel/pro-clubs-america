"use client";

import { usePathname } from "next/navigation";
import { MatchDetail } from "./match-detail";

// As paginas de clube e de jogador com estatisticas do EA FC 26 sairam do ar
// (04/12/2026). Fica so a resolucao de partida da comunidade (/partida/<id>).
const lastSegment = (pathname: string) => decodeURIComponent(pathname.split("/").filter(Boolean).at(-1) ?? "");

export function MatchRouteResolver() {
  const id = lastSegment(usePathname());
  return <MatchDetail id={id} clubs={[]} />;
}
