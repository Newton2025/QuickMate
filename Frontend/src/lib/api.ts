const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const TOKEN_KEY = "quickmate_token";
const ROLE_KEY = "quickmate_role";

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export type UserRole = "customer" | "partner";

export type AuthUser = {
  id: string;
  phone: string;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
  role: UserRole;
  isNewUser?: boolean;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  default_address?: string | null;
  bio?: string | null;
  service_category?: string | null;
  skills?: string[];
  languages?: string[];
  experience_years?: number;
  gender?: string | null;
  date_of_birth?: string | null;
  address?: string | null;
  service_radius?: string | null;
  service_charges?: string | null;
  is_available?: boolean;
  rating?: number;
  total_reviews?: number;
  total_jobs?: number;
};

export type ServiceCategory = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
};

export type ApiBooking = {
  id: string;
  customer_id: string;
  partner_id?: string | null;
  service_category_id: string;
  status: string;
  scheduled_at?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  amount?: number | null;
  payment_status?: string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  category?: { id: string; name: string; icon?: string };
  customer?: { id: string; name: string; phone: string };
  partner?: { id: string; name: string; phone: string; rating?: number };
};

export type ApiReview = {
  id: string;
  booking_id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
  customer_name?: string;
  category_name?: string;
};

export type PaymentTransaction = {
  booking_id: string;
  amount?: number;
  payment_status?: string;
  status?: string;
  service?: string;
  title?: string;
  date?: string;
  updated_at?: string;
  created_at?: string;
};

export type EarningsData = {
  transactions: PaymentTransaction[];
  total_earnings: number;
};

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredRole(): UserRole | null {
  const role = localStorage.getItem(ROLE_KEY);
  return role === "customer" || role === "partner" ? role : null;
}

export function storeSession(token: string, role: UserRole) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem("customerAuth");
  localStorage.removeItem("customerProfile");
  localStorage.removeItem("partnerAuth");
  localStorage.removeItem("partnerJobs.v1");
}

export function decodeJwtPayload(token: string): { id: string; phone: string; role: UserRole } | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let json: { success: boolean; data?: T; error?: { message: string; code: string } };

  try {
    json = await res.json();
  } catch {
    throw new ApiError("Invalid server response", "NETWORK_ERROR", res.status);
  }

  if (!json.success) {
    throw new ApiError(
      json.error?.message || "Request failed",
      json.error?.code || "REQUEST_FAILED",
      res.status
    );
  }

  return json.data as T;
}

// ─── Auth ───────────────────────────────────────────────────────────────────

export async function sendOtp(phone: string, role: UserRole) {
  return request<{ message: string; phone: string; role: UserRole; devMode?: boolean }>(
    "/auth/send-otp",
    { method: "POST", body: JSON.stringify({ phone, role }) }
  );
}

export async function verifyOtp(phone: string, otp: string, role: UserRole) {
  return request<{ user: AuthUser; token: string; isNewUser: boolean }>(
    "/auth/verify-otp",
    { method: "POST", body: JSON.stringify({ phone, otp, role }) }
  );
}

export async function sendEmailOtp(email: string, role: UserRole) {
  return request<{ message: string; email: string; role: UserRole }>(
    "/auth/send-email-otp",
    { method: "POST", body: JSON.stringify({ email, role }) }
  );
}

export async function verifyEmailOtp(email: string, otp: string, role: UserRole) {
  return request<{ user: AuthUser; token: string; isNewUser: boolean }>(
    "/auth/verify-email-otp",
    { method: "POST", body: JSON.stringify({ email, otp, role }) }
  );
}

// ─── Customer ───────────────────────────────────────────────────────────────

export async function getCustomerProfile() {
  return request<AuthUser>("/customers/me");
}

export async function updateCustomerProfile(data: Record<string, unknown>) {
  return request<AuthUser>("/customers/me", { method: "PUT", body: JSON.stringify(data) });
}

// ─── Partner ────────────────────────────────────────────────────────────────

export async function getPartnerProfile() {
  return request<AuthUser>("/partners/me");
}

export async function updatePartnerProfile(data: Record<string, unknown>) {
  return request<AuthUser>("/partners/me", { method: "PUT", body: JSON.stringify(data) });
}

export async function updatePartnerAvailability(is_available: boolean) {
  return request<AuthUser>("/partners/me/availability", {
    method: "PATCH",
    body: JSON.stringify({ is_available }),
  });
}

export async function getAvailablePartners(categoryId?: string, city?: string) {
  const params = new URLSearchParams();
  if (categoryId) params.set("categoryId", categoryId);
  if (city) params.set("city", city);
  const qs = params.toString();
  return request<AuthUser[]>(`/partners/available${qs ? `?${qs}` : ""}`);
}

// ─── Services ───────────────────────────────────────────────────────────────

export async function getServiceCategories() {
  return request<ServiceCategory[]>("/services");
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export async function getBookings(params?: { status?: string; pending?: boolean }) {
  const search = new URLSearchParams();
  if (params?.status) search.set("status", params.status);
  if (params?.pending) search.set("pending", "true");
  const qs = search.toString();
  return request<ApiBooking[]>(`/bookings${qs ? `?${qs}` : ""}`);
}

export async function getBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}`);
}

export async function createBooking(data: {
  service_category_id: string;
  partner_id?: string;
  scheduled_at?: string;
  address?: string;
  lat?: number;
  lng?: number;
  amount?: number;
  notes?: string;
}) {
  return request<ApiBooking>("/bookings", { method: "POST", body: JSON.stringify(data) });
}

export async function acceptBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}/accept`, { method: "PATCH" });
}

export async function rejectBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}/reject`, { method: "PATCH" });
}

export async function startBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}/start`, { method: "PATCH" });
}

export async function completeBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}/complete`, { method: "PATCH" });
}

export async function cancelBooking(id: string) {
  return request<ApiBooking>(`/bookings/${id}/cancel`, { method: "PATCH" });
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export async function processPayment(booking_id: string, method = "upi") {
  return request<{ booking_id: string; amount?: number; payment_status: string }>(
    "/payments",
    { method: "POST", body: JSON.stringify({ booking_id, method }) }
  );
}

export async function getPaymentTransactions() {
  return request<PaymentTransaction[] | EarningsData>("/payments/transactions");
}

// ─── Reviews ──────────────────────────────────────────────────────────────────

export async function createReview(booking_id: string, rating: number, comment?: string) {
  return request<ApiReview>("/reviews", {
    method: "POST",
    body: JSON.stringify({ booking_id, rating, comment }),
  });
}

export async function getPartnerReviews(partnerId?: string) {
  const path = partnerId ? `/reviews/partner/${partnerId}` : "/reviews/me";
  return request<ApiReview[]>(path);
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function healthCheck() {
  return request<{ status: string; database: string }>("/health");
}
