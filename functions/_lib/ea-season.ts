/**
 * Corte entre o EA FC 26 e o EA FC 27.
 *
 * Tudo o que a coleta da EA gravou antes desta data e do jogo anterior
 * (EA FC 26): estatisticas de clube, elenco e partidas. Essas linhas ficam no
 * banco, mas o site nao mostra mais. O corte segue a queda de partidas
 * coletadas na semana de 14/09/2026, quando o FC 26 saiu de cena.
 */
export const EA_CURRENT_GAME_SINCE = "2026-09-21T00:00:00Z";

export function isCurrentGameSync(value: string | null | undefined): value is string {
  if (!value) return false;
  const time = new Date(value).getTime();
  return Number.isFinite(time) && time >= Date.parse(EA_CURRENT_GAME_SINCE);
}
