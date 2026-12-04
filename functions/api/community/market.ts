import { apiError, assertSameOrigin, verifyFirebaseRequest, type FunctionContext } from "../../_lib/billing";
import { ensureProfile, findClubById, supabaseRest } from "../../_lib/supabase";
import { BLOCKED_TEXT_MESSAGE, DAILY_LIMIT_MESSAGE, FLAGGED_PROFILE_MESSAGE, exceededDailyLimit, flaggedProfileIds, hasBlockedTerm, isProfileFlagged } from "../../_lib/moderation";

interface MarketRow {
  id: string; creator_id: string; listing_type: "club_seeking_player" | "player_seeking_club"; title: string | null; owner_name: string | null; position_needed: string; min_ovr: number | null; platform: string | null; availability: string | null; contact: string | null; created_at: string;
}
interface ApplicationRow { listing_id: string; applicant_profile_id: string; status: "pending" | "accepted" | "rejected"; }

const payload = (row: MarketRow, viewerProfileId?: string, applicationCount = 0, applicationStatus?: ApplicationRow["status"]) => ({ id: row.id, type: row.listing_type === "club_seeking_player" ? "club_vacancy" : "player_search", title: row.title || "Oportunidade", owner: row.owner_name || "Comunidade", position: row.position_needed, minimumOvr: row.min_ovr || undefined, platform: row.platform || "common-gen5", availability: row.availability || "A combinar", contact: row.contact || "", authorUid: row.creator_id, plan: "free", createdAt: row.created_at, isOwner: viewerProfileId === row.creator_id, hasApplied: Boolean(applicationStatus), applicationStatus, applicationCount });

export const onRequestGet = async ({ request, env }: FunctionContext) => {
  try {
    let viewerProfileId: string | undefined;
    if (request.headers.get("authorization")?.startsWith("Bearer ")) {
      const identity = await verifyFirebaseRequest(request, env);
      viewerProfileId = (await ensureProfile(env, identity, identity.name)).id;
    }
    const [allRows, flagged] = await Promise.all([
      supabaseRest<MarketRow[]>(env, "market_listings?is_active=eq.true&order=created_at.desc&limit=100"),
      flaggedProfileIds(env),
    ]);
    const rows = allRows.filter((row) => !flagged.has(row.creator_id) || row.creator_id === viewerProfileId);
    const listingFilter = `listing_id=in.(${rows.map((row) => row.id).join(",")})`;
    const [applications, ownApplications] = rows.length ? await Promise.all([
      supabaseRest<Pick<ApplicationRow, "listing_id">[]>(env, `market_applications?select=listing_id&${listingFilter}`),
      viewerProfileId
        ? supabaseRest<ApplicationRow[]>(env, `market_applications?select=listing_id,status&${listingFilter}&applicant_profile_id=eq.${encodeURIComponent(viewerProfileId)}`)
        : [],
    ]) : [[], []];
    const statuses = new Map(ownApplications.map((application) => [application.listing_id, application.status]));
    return Response.json(rows.map((row) => payload(row, viewerProfileId, applications.filter((application) => application.listing_id === row.id).length, statuses.get(row.id))), { headers: { "cache-control": "no-store" } });
  } catch { return apiError("Não foi possível carregar o mercado.", 500); }
};

export const onRequestPost = async ({ request, env }: FunctionContext) => {
  try {
    assertSameOrigin(request, env.SITE_URL);
    const identity = await verifyFirebaseRequest(request, env);
    const profile = await ensureProfile(env, identity, identity.name);
    const body = await request.json() as { type?: "club_vacancy" | "player_search"; title?: string; owner?: string; position?: string; minimumOvr?: number; platform?: string; availability?: string; contact?: string };
    const isClubVacancy = body.type === "club_vacancy";
    const accountClub = isClubVacancy && profile.club_id ? await findClubById(env, profile.club_id) : null;
    if (isClubVacancy && (!accountClub || !["owner", "captain", "admin"].includes(profile.role))) return apiError("Vincule seu próprio clube e entre como dono ou capitão para anunciar uma vaga.", 403);
    const position = String(body.position || "").trim().slice(0, 40);
    if (!position) return apiError("Informe a posição.");
    if (hasBlockedTerm(body.title, body.owner, body.position, body.availability, body.contact)) return apiError(BLOCKED_TEXT_MESSAGE);
    if (await isProfileFlagged(env, profile.id)) return apiError(FLAGGED_PROFILE_MESSAGE, 403);
    if (await exceededDailyLimit(env, "market_listings", "creator_id", profile.id, 5)) return apiError(DAILY_LIMIT_MESSAGE, 429);
    const rows = await supabaseRest<MarketRow[]>(env, "market_listings", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ creator_id: profile.id, club_id: isClubVacancy ? accountClub!.id : profile.club_id, listing_type: isClubVacancy ? "club_seeking_player" : "player_seeking_club", title: String(body.title || "Oportunidade").slice(0, 160), owner_name: isClubVacancy ? accountClub!.name : String(profile.full_name || body.owner || "Jogador").slice(0, 120), position_needed: position, min_ovr: Number(body.minimumOvr) || 0, platform: isClubVacancy ? accountClub!.platform : String(body.platform || "common-gen5").slice(0, 30), availability: String(body.availability || "A combinar").slice(0, 160), contact: String(body.contact || "").slice(0, 240), country_code: "BR", description: String(body.title || "").slice(0, 500), is_active: true, updated_at: new Date().toISOString() }) });
    return Response.json(payload(rows[0], profile.id), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "MARKET_CREATE_FAILED";
    return apiError(message.startsWith("AUTH_") ? "AUTH_REQUIRED" : "Não foi possível publicar o anúncio.", message.startsWith("AUTH_") ? 401 : 500);
  }
};

export const onRequest = () => apiError("Método não permitido.", 405);
