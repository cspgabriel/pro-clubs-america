import type { FunctionContext } from "./billing";
import { supabaseRest } from "./supabase";

type Env = FunctionContext["env"];

// Moderacao automatica, sem ADM e sem migration:
// - filtro de termos ofensivos em todo texto publico enviado por membros;
// - conta com REPORT_THRESHOLD denunciantes distintos em REPORT_WINDOW_DAYS
//   some do mercado e dos amistosos abertos e nao publica ate a janela expirar;
// - limite diario de publicacoes por perfil;
// - imagens externas so de hosts confiaveis.

export const REPORT_THRESHOLD = 3;
export const REPORT_WINDOW_DAYS = 30;

// Termos de ofensa grave, discriminacao e golpe (PT/ES/EN). Comparados por
// palavra inteira depois de normalizar acento, caixa, leetspeak e letras repetidas.
const BLOCKED_TERMS = [
  // PT
  "porra", "caralho", "buceta", "boceta", "piroca", "viado", "viadinho", "bicha", "baitola", "traveco",
  "macaco", "macaca", "crioulo", "criolo", "tiziu", "neguinho", "fdp", "filhodaputa", "puta", "puto", "putinha",
  "vagabunda", "vadia", "arrombado", "arrombada", "cuzao", "corno", "otario", "retardado", "mongol", "aleijado",
  "estupro", "estuprador", "pedofilo", "nazista", "hitler", "kys", "semata", "vaisematar",
  // ES
  "pendejo", "maricon", "marica", "joto", "culero", "verga", "chingada", "hijueputa",
  "hijodeputa", "negrata", "sudaca", "malparido", "gonorrea",
  // EN
  "fuck", "fucker", "motherfucker", "shit", "bitch", "cunt", "nigger", "nigga", "faggot", "fag", "retard", "whore",
  // golpe / spam
  "pix gratis", "coins gratis", "moedas gratis", "fifa points gratis", "gerador de coins", "hack de coins",
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[013457@$]/g, (character) => LEET[character] ?? character)
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NORMALIZED_TERMS = [...new Set(BLOCKED_TERMS.map(normalize))];

export function hasBlockedTerm(...values: unknown[]) {
  const text = ` ${normalize(values.filter((value) => typeof value === "string").join(" "))} `;
  const joined = ` ${text.replace(/\s+/g, "")} `;
  return NORMALIZED_TERMS.some((term) => text.includes(` ${term} `) || (term.length >= 8 && !term.includes(" ") && joined.includes(term)));
}

export const BLOCKED_TEXT_MESSAGE = "O texto tem termos que a comunidade não aceita. Revise e tente de novo.";

const TRUSTED_IMAGE_HOSTS = [
  "proclubsamerica.com",
  "www.proclubsamerica.com",
  "firebasestorage.googleapis.com",
  "storage.googleapis.com",
  "i.imgur.com",
  "i.ibb.co",
];

// undefined = campo vazio (ok); null = link recusado.
export function trustedImageUrl(value: unknown): string | undefined | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return undefined;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw.slice(0, 500);
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    if (!TRUSTED_IMAGE_HOSTS.includes(host) && !host.endsWith(".supabase.co")) return null;
    return url.toString().slice(0, 500);
  } catch {
    return null;
  }
}

export const UNTRUSTED_IMAGE_MESSAGE = "Use imagem enviada ao site ou link https do Imgur ou ImgBB.";

interface ReportRow { reporter_profile_id: string; target_profile_id: string; }

export async function flaggedProfileIds(env: Env, onlyTarget?: string) {
  const since = new Date(Date.now() - REPORT_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const targetFilter = onlyTarget ? `&target_profile_id=eq.${encodeURIComponent(onlyTarget)}` : "";
  try {
    const rows = await supabaseRest<ReportRow[]>(
      env,
      `community_safety_reports?select=reporter_profile_id,target_profile_id&status=in.(open,reviewing,resolved)&created_at=gte.${encodeURIComponent(since)}${targetFilter}&limit=5000`,
    );
    const reporters = new Map<string, Set<string>>();
    for (const row of rows) {
      const set = reporters.get(row.target_profile_id) ?? new Set<string>();
      set.add(row.reporter_profile_id);
      reporters.set(row.target_profile_id, set);
    }
    return new Set([...reporters].filter(([, set]) => set.size >= REPORT_THRESHOLD).map(([target]) => target));
  } catch {
    // Falha de leitura nunca derruba a pagina publica.
    return new Set<string>();
  }
}

export async function isProfileFlagged(env: Env, profileId: string) {
  return (await flaggedProfileIds(env, profileId)).has(profileId);
}

export const FLAGGED_PROFILE_MESSAGE = `Sua conta recebeu denúncias de ${REPORT_THRESHOLD} membros e está pausada para publicar por até ${REPORT_WINDOW_DAYS} dias.`;

// Conta publicacoes do perfil nas ultimas 24 h. Em erro, libera.
export async function exceededDailyLimit(env: Env, table: string, creatorColumn: string, profileId: string, limit: number) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  try {
    const rows = await supabaseRest<Array<{ id: string }>>(
      env,
      `${table}?select=id&${creatorColumn}=eq.${encodeURIComponent(profileId)}&created_at=gte.${encodeURIComponent(since)}&limit=${limit + 1}`,
    );
    return rows.length >= limit;
  } catch {
    return false;
  }
}

export const DAILY_LIMIT_MESSAGE = "Você atingiu o limite de publicações de hoje. Tente de novo amanhã.";

// Link de prova (sumula): so http(s); o resto vira null.
export function httpUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim().slice(0, 500));
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
