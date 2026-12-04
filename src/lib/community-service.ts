"use client";
import { track } from "@/components/analytics";

import { getFirebaseAuth } from "./firebase";
import type { ChallengeMode, FriendlyRequest } from "./friendlies";
import type { TeamRegistration } from "./community";
import type { MatchRecord } from "@/types/domain";

export type CommunityRole = "owner" | "captain" | "player" | "visitor" | "admin";
export type CommunityPlan = "free" | "pro" | "vip" | "player_pro" | "club_pro" | "club_premium";

export interface CommunityProfile {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  country: string;
  locale: string;
  onboardingCompleted: boolean;
  nickname: string;
  gamingPlatform: string;
  preferredPosition: string;
  lookingForClub: boolean;
  phone: string;
  role: CommunityRole;
  clubId?: string;
  clubName?: string;
  playerId?: string;
  playerName?: string;
  playerGames?: number;
  playerGoals?: number;
  playerAssists?: number;
  playerTackles?: number;
  playerEaUrl?: string;
  playerEaLinkedAt?: string;
  pendingClubId?: string;
  pendingClubName?: string;
  pendingClaimId?: string;
  plan: CommunityPlan;
  premiumAccess: boolean;
  bonusAccessUntil?: string;
}

export interface ProfileShowcase {
  overall: number | null;
  positions: string[];
  archetypes: string[];
  photoUrls: string[];
  youtubeUrls: string[];
}

export interface CommunityMemberCard {
  id: string;
  nickname?: string;
  gamingPlatform?: string;
  preferredPosition?: string;
  lookingForClub?: boolean;
  name: string;
  role: CommunityRole;
  country: string;
  avatarUrl?: string;
  club?: { id: string; name: string };
  player?: { name: string; position: string; overall: number };
}

export interface CommunityClubCard { id: string; name: string; memberCount: number; }
export interface CommunityDirectory { members: CommunityMemberCard[]; clubs: CommunityClubCard[]; }

export interface ClubReferralSummary {
  code: string;
  inviteUrl: string;
  clubId?: string;
  clubName?: string;
  bonusAccessUntil?: string;
  invitedCount: number;
  members: Array<{ id: string; name: string; role: string; avatarUrl?: string }>;
}

export interface TransferPostRecord {
  id: string;
  type: "club_vacancy" | "player_search";
  title: string;
  owner: string;
  position: string;
  minimumOvr?: number;
  platform: string;
  availability: string;
  contact: string;
  authorUid: string;
  plan: CommunityPlan;
  createdAt: string;
  isOwner?: boolean;
  hasApplied?: boolean;
  applicationStatus?: MarketApplicationStatus;
  applicationCount?: number;
}
export type MarketApplicationStatus = "pending" | "accepted" | "rejected";
export interface MarketApplicationRecord { id: string; profileId: string; playerId?: string; name: string; email: string; role: string; clubName?: string; message?: string; contact?: string; status: MarketApplicationStatus; createdAt: string; }

export interface LobbyMessageRecord { id: string; authorUid: string; author: string; text: string; createdAt: string; }
type WatchError = (error: Error) => void;
type Unsubscribe = () => void;

async function api<T>(path: string, init: RequestInit = {}, authRequired = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has("content-type")) headers.set("content-type", "application/json");
  const user = getFirebaseAuth()?.currentUser;
  if (authRequired) {
    if (!user) throw new Error("AUTH_REQUIRED");
    headers.set("authorization", `Bearer ${await user.getIdToken()}`);
  }
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const payload = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw Object.assign(new Error(payload.error || `API_${response.status}`), { step: (payload as { step?: number }).step });
  return payload;
}

/**
 * Polling que pausa com a aba oculta e revalida ao voltar ao foco.
 *
 * Sao 6 watchers a 15s; sem essa pausa cada aba esquecida em segundo plano
 * mantinha ~24 requisicoes/minuto indefinidamente.
 *
 * Nota: Supabase Realtime nao e alternativa direta aqui — a autenticacao e
 * Firebase e o cliente nao tem sessao Supabase, entao toda leitura passa pelas
 * Pages Functions. Trocar por websocket exigiria expor a anon key e reescrever
 * a RLS em cima de auth.uid(), que nao existe neste modelo.
 */
function poll<T>(load: () => Promise<T>, callback: (value: T) => void, onError?: WatchError, interval = 15_000): Unsubscribe {
  let active = true;
  let timer = 0;
  const run = () => load().then((value) => { if (active) callback(value); }).catch((error) => { if (active) onError?.(error instanceof Error ? error : new Error("POLL_FAILED")); });

  const start = () => { if (!timer) timer = window.setInterval(run, interval); };
  const stop = () => { if (timer) { window.clearInterval(timer); timer = 0; } };

  const onVisibility = () => {
    if (document.hidden) { stop(); return; }
    void run();
    start();
  };

  void run();
  if (!document.hidden) start();
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    active = false;
    stop();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

export interface AdminOverview {
  generatedAt: string;
  totals: { profiles: number; clubs: number; players: number; matches: number; snapshots: number; approvedClaims: number; marketListings: number; paidEntitlements: number };
  growth: { newProfiles7d: number; snapshots24h: number };
  crawl: {
    healthy: boolean;
    lastSnapshotAt: string | null;
    lastSnapshotAgeHours: number | null;
    staleThresholdHours: number;
    queue: { queued: number; failed: number; blocked: number; succeeded: number };
    priorityQueue: Array<{ club_id: string; status: string; priority: number; attempts: number; next_run_at: string; last_error: string | null }>;
    runs: Array<{ started_at: string; finished_at: string | null; status: string; source: string; clubs_processed: number; players_observed: number; matches_observed: number; error_count: number }>;
  };
  recentProfiles: Array<{ email: string; full_name: string | null; role: string; plan: string; created_at: string; club_id: string | null; player_id: string | null }>;
  recentClubs: Array<{ id: string; name: string; ea_club_id: string; platform: string; country_code: string | null; created_at: string }>;
}

export function getAdminOverview() {
  return api<AdminOverview>("/api/admin/overview", {}, true);
}

export function ensureCommunityProfile() {
  return api<CommunityProfile>("/api/community/profile", { method: "POST", body: "{}" }, true);
}

export async function getCommunityProfile(): Promise<CommunityProfile | null> {
  if (!getFirebaseAuth()?.currentUser) return null;
  return api<CommunityProfile>("/api/community/profile", {}, true);
}

export function saveCommunityPreferences(input: { country: string; locale: string; completeOnboarding?: boolean; clubId?: string | null; nickname?: string; displayName?: string; gamingPlatform?: string; preferredPosition?: string; lookingForClub?: boolean; phone?: string }) {
  return api<CommunityProfile>("/api/community/profile", { method: "PATCH", body: JSON.stringify(input) }, true);
}

export function requestAccountDeletion() {
  return api<{ requested: true; requestId?: string; requestedAt?: string; alreadyPending?: boolean }>("/api/community/account-deletion", { method: "POST", body: JSON.stringify({ confirm: true }) }, true);
}

type CommunitySafetyReason = "abuse" | "offensive_content" | "spam" | "other";

export function reportCommunityProfile(targetProfileId: string, reason: CommunitySafetyReason) {
  return api<{ reported: true }>("/api/community/safety", { method: "POST", body: JSON.stringify({ action: "report", targetProfileId, reason }) }, true);
}

export function blockCommunityProfile(targetProfileId: string) {
  return api<{ blocked: true }>("/api/community/safety", { method: "POST", body: JSON.stringify({ action: "block", targetProfileId }) }, true);
}

export interface ClubInvitationRecord {
  id: string;
  status: "pending" | "accepted" | "declined" | "cancelled" | "expired";
  createdAt: string;
  expiresAt: string;
  club: { id: string; name: string; platform: string };
  inviter: { id: string; name: string; nickname?: string };
  invitee: { id: string; name: string; nickname?: string; avatarUrl?: string };
}

export interface ClubInvitationsSummary {
  incoming: ClubInvitationRecord[];
  outgoing: ClubInvitationRecord[];
  membership: { clubId: string; clubName: string; role: CommunityRole; canManage: boolean } | null;
}

export interface CatalogClub { id: string; name: string; platform: string; countryCode?: string | null; }

export function searchCatalogClubs(query: string, platform: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query, platform });
  return api<CatalogClub[]>(`/api/catalog/clubs?${params}`, { signal });
}

export function getProfileShowcase() {
  return api<ProfileShowcase>("/api/community/showcase", {}, true);
}

export function saveProfileShowcase(input: ProfileShowcase) {
  return api<ProfileShowcase>("/api/community/showcase", { method: "PATCH", body: JSON.stringify(input) }, true);
}

export function uploadShowcasePhoto(file: File) {
  const form = new FormData();
  form.append("photo", file);
  return api<{ url: string }>("/api/community/showcase/upload", { method: "POST", body: form }, true);
}

export function listCommunityMembers(available = false) {
  return api<CommunityDirectory>(`/api/community/profiles${available ? "?available=1" : ""}`);
}

export function getPushConfig() {
  return api<{ publicKey: string }>("/api/push/config");
}

export function savePushSubscription(subscription: PushSubscriptionJSON) {
  return api<{ subscribed: boolean }>("/api/push/subscribe", { method: "POST", body: JSON.stringify(subscription) }, true);
}

export function removePushSubscription(endpoint: string) {
  return api<{ subscribed: boolean }>("/api/push/subscribe", { method: "DELETE", body: JSON.stringify({ endpoint }) }, true);
}

export function sendPushTest() {
  return api<{ sent: boolean }>("/api/push/test", { method: "POST", body: "{}" }, true);
}

export function linkEaPlayer(input: { eaUrl: string; gamertag: string }) {
  track("ea_link");
  return api<{ playerId: string; playerName: string; clubId: string; clubName: string; matches: number; goals: number; assists: number; tackles: number; sourceUrl: string; historyStatus: "queued" }>("/api/community/player-link", { method: "POST", body: JSON.stringify(input) }, true);
}

export function getClubReferral() {
  return api<ClubReferralSummary>("/api/community/referral", {}, true);
}

export function redeemClubReferral(code: string) {
  return api<{ joined: boolean; clubId?: string; clubName?: string; bonusDays: number }>("/api/community/referral", { method: "POST", body: JSON.stringify({ code }) }, true);
}

export function getClubInvitations() {
  return api<ClubInvitationsSummary>("/api/community/club-invitations", {}, true);
}

export function createClubInvitation(target: string) {
  return api<{ invitationId: string; emailStatus: "sent" | "skipped" | "failed"; emailReason?: string }>("/api/community/club-invitations", { method: "POST", body: JSON.stringify({ target }) }, true);
}

export function respondToClubInvitation(id: string, action: "accept" | "decline" | "cancel") {
  return api<{ id: string; status: string; clubName?: string }>("/api/community/club-invitations", { method: "PATCH", body: JSON.stringify({ id, action }) }, true);
}

export function leaveCommunityClub() {
  return api<{ left: boolean; clubName?: string }>("/api/community/club-invitations", { method: "PATCH", body: JSON.stringify({ action: "leave" }) }, true);
}

export function registerCommunityClub(input: Omit<TeamRegistration, "id" | "submittedAt" | "status">) {
  return api<TeamRegistration>("/api/community/clubs/claim", { method: "POST", body: JSON.stringify(input) }, true);
}

export function watchCommunityClubs(callback: (items: TeamRegistration[]) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<TeamRegistration[]>("/api/community/claims"), callback, onError, 30_000);
}

export function createFriendly(input: { hostClubId: string; hostClubName: string; mode: ChallengeMode; date: string; time: string; region: string; invitedClubId?: string; invitedClubName?: string }) {
  track("friendly_post", { mode: input.mode, region: input.region });
  return api<FriendlyRequest>("/api/community/matches", { method: "POST", body: JSON.stringify(input) }, true);
}

export function acceptFriendly(match: FriendlyRequest) {
  return api<FriendlyRequest>(`/api/community/matches/${encodeURIComponent(match.id)}`, { method: "PATCH", body: JSON.stringify({ action: "accept" }) }, true);
}

export function markFriendlyPlayed(match: FriendlyRequest) {
  return api<FriendlyRequest>(`/api/community/matches/${encodeURIComponent(match.id)}`, { method: "PATCH", body: JSON.stringify({ action: "played" }) }, true);
}

export function submitEaMatchSource(matchId: string, url: string) {
  return api<{ id: string; status: string; eaUrl: string; message: string }>(`/api/community/matches/${encodeURIComponent(matchId)}/ea-source`, { method: "POST", body: JSON.stringify({ url }) }, true);
}

export function watchFriendlies(callback: (items: FriendlyRequest[]) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<FriendlyRequest[]>("/api/community/matches"), callback, onError);
}

export function watchOfficialMatches(callback: (items: MatchRecord[]) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<MatchRecord[]>("/api/community/official-matches"), callback, onError, 30_000);
}

export function getOfficialMatch(matchId: string) {
  return api<MatchRecord>(`/api/community/official-matches?id=${encodeURIComponent(matchId)}`);
}

export function watchFriendly(matchId: string, callback: (item: FriendlyRequest | null) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<FriendlyRequest>(`/api/community/matches/${encodeURIComponent(matchId)}`).catch((error) => { if (error instanceof Error && /não encontrada/i.test(error.message)) return null; throw error; }), callback, onError);
}

export function publishTransferPost(input: Omit<TransferPostRecord, "id" | "authorUid" | "plan" | "createdAt">) {
  track("market_post");
  return api<TransferPostRecord>("/api/community/market", { method: "POST", body: JSON.stringify(input) }, true);
}

export function watchTransferPosts(callback: (items: TransferPostRecord[]) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<TransferPostRecord[]>("/api/community/market", {}, Boolean(getFirebaseAuth()?.currentUser)), callback, onError, 30_000);
}

export function applyToTransferPost(id: string) {
  return api<{ id: string; status: MarketApplicationStatus }>(`/api/community/market/${encodeURIComponent(id)}/applications`, { method: "POST", body: "{}" }, true);
}

export function getTransferApplications(id: string) {
  return api<MarketApplicationRecord[]>(`/api/community/market/${encodeURIComponent(id)}/applications`, {}, true);
}

export function respondToTransferApplication(id: string, applicationId: string, status: Exclude<MarketApplicationStatus, "pending">) {
  return api<Pick<MarketApplicationRecord, "id" | "status">>(`/api/community/market/${encodeURIComponent(id)}/applications`, { method: "PATCH", body: JSON.stringify({ applicationId, status }) }, true);
}

export function sendLobbyMessage(matchId: string, text: string) {
  return api<LobbyMessageRecord>(`/api/community/matches/${encodeURIComponent(matchId)}/messages`, { method: "POST", body: JSON.stringify({ text }) }, true);
}

export function watchLobbyMessages(matchId: string, callback: (items: LobbyMessageRecord[]) => void, onError?: WatchError): Unsubscribe {
  return poll(() => api<LobbyMessageRecord[]>(`/api/community/matches/${encodeURIComponent(matchId)}/messages`, {}, true), callback, onError, 8_000);
}

export async function listCommunityClubKeys() {
  const claims = await api<TeamRegistration[]>("/api/community/claims");
  return claims.map((item) => item.id);
}
