/**
 * AI API client — calls the Backend's /api/ai/* proxy routes.
 *
 * All AI features go through the Node backend proxy so we get
 * auth, CORS, and a single origin for the frontend.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
const TOKEN_KEY = "quickmate_token";

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

async function aiRequest<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options: RequestInit = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}/ai${path}`, options);
  const json = await res.json();

  if (!json.success) {
    throw new Error(json.error?.message || "AI request failed");
  }

  return json.data as T;
}

// ─── Location ─────────────────────────────────────────────────────────────────

export async function updateMyLocation(latitude: number, longitude: number, isAvailable?: boolean) {
  return aiRequest<{ id: string; latitude: number; longitude: number }>(
    "POST",
    "/location/update",
    { latitude, longitude, is_available: isAvailable }
  );
}

export type AvailablePartner = {
  partner_id: string;
  latitude: number;
  longitude: number;
  is_available: boolean;
  last_updated: string;
};

export async function getAvailablePartnersNearby() {
  return aiRequest<AvailablePartner[]>("GET", "/location/partners/available");
}

// ─── Matching ─────────────────────────────────────────────────────────────────

export type NearestPartner = {
  partner_id: string;
  distance_km: number;
  latitude: number;
  longitude: number;
  is_available: boolean;
};

export async function findNearestPartners(latitude: number, longitude: number, maxRadius = 20, limit = 10) {
  return aiRequest<NearestPartner[]>("POST", "/match/nearest", {
    latitude,
    longitude,
    max_radius_km: maxRadius,
    limit,
  });
}

// ─── Dispatch ─────────────────────────────────────────────────────────────────

export async function createDispatch(bookingId: string, latitude: number, longitude: number) {
  return aiRequest("POST", "/dispatch/create", { booking_id: bookingId, latitude, longitude });
}

export async function acceptDispatch(jobId: number) {
  return aiRequest("POST", "/dispatch/accept", { job_id: jobId });
}

export async function rejectDispatch(jobId: number) {
  return aiRequest("POST", "/dispatch/reject", { job_id: jobId });
}

export type DispatchJob = {
  job_id: number;
  booking_id: string;
  partner_id: string;
  status: string;
  rank_score: number;
  offered_at: string;
};

export async function getMyDispatchJobs() {
  return aiRequest<DispatchJob[]>("GET", "/dispatch/jobs");
}

// ─── Route & ETA ──────────────────────────────────────────────────────────────

export type RouteData = {
  distance_km: number;
  duration_min: number;
  geometry: [number, number][]; // [[lat, lng], ...]
};

export async function getRoute(
  fromLat: number, fromLng: number,
  toLat: number, toLng: number
) {
  const params = new URLSearchParams({
    from_lat: String(fromLat),
    from_lng: String(fromLng),
    to_lat: String(toLat),
    to_lng: String(toLng),
  });
  return aiRequest<RouteData>("GET", `/route?${params}`);
}

export async function getEta(
  fromLat: number, fromLng: number,
  toLat: number, toLng: number
) {
  const params = new URLSearchParams({
    from_lat: String(fromLat),
    from_lng: String(fromLng),
    to_lat: String(toLat),
    to_lng: String(toLng),
  });
  return aiRequest<{ eta_min: number }>("GET", `/route/eta?${params}`);
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function getAiHealth() {
  return aiRequest<{ status: string; service: string; database: string }>("GET", "/health");
}

// ─── WebSocket URL ────────────────────────────────────────────────────────────

export const AI_WS_URL =
  import.meta.env.VITE_AI_WS_URL ||
  (typeof window !== "undefined"
    ? `ws://${window.location.hostname}:8000/ws`
    : "ws://localhost:8000/ws");
