import { getStoredToken } from "./api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class AdminApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "AdminApiError";
  }
}

async function fetchAdmin<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}/admin${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new AdminApiError(data?.error?.message || "Admin API request failed", res.status);
  }

  return data?.data as T;
}

export type PlatformStats = {
  totalCustomers: number;
  totalPartners: number;
  verifiedPartners: number;
  bookings: Record<string, number>;
  totalRevenue: number;
};

export async function getAdminStats(): Promise<PlatformStats> {
  return fetchAdmin<PlatformStats>("/stats");
}

export type AdminPartner = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  is_verified: number;
  is_active: number;
  is_available: number;
  rating: number;
  total_jobs: number;
  created_at: string;
};

export async function listAdminPartners(query: string = ""): Promise<AdminPartner[]> {
  const qs = query ? `?q=${encodeURIComponent(query)}` : "";
  return fetchAdmin<AdminPartner[]>(`/partners${qs}`);
}

export async function toggleAdminPartnerStatus(
  id: string,
  updates: { is_active?: boolean; is_verified?: boolean }
) {
  return fetchAdmin<any>(`/partners/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function getAdminPartnerDetails(id: string) {
  return fetchAdmin<{ partner: AdminPartner; documents: any[]; bookings: any[] }>(`/partners/${id}`);
}

export async function updateAdminDocumentStatus(partnerId: string, docId: string, status: string, rejectionReason?: string) {
  return fetchAdmin<any>(`/partners/${partnerId}/documents/${docId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, rejectionReason }),
  });
}

export type AdminCustomer = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  city: string | null;
  is_active: number;
  created_at: string;
};

export async function listAdminCustomers(query: string = ""): Promise<AdminCustomer[]> {
  const qs = query ? `?q=${encodeURIComponent(query)}` : "";
  return fetchAdmin<AdminCustomer[]>(`/customers${qs}`);
}

export async function getAdminCustomerDetails(id: string) {
  return fetchAdmin<{ customer: AdminCustomer; bookings: any[] }>(`/customers/${id}`);
}

export async function toggleAdminCustomerStatus(id: string, is_active: boolean) {
  return fetchAdmin<any>(`/customers/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active }),
  });
}

export type AdminBooking = {
  id: string;
  status: string;
  amount: number;
  created_at: string;
  customer_name: string | null;
  customer_email: string | null;
  partner_name: string | null;
  partner_email: string | null;
  category_name: string | null;
};

export async function listAdminBookings(status: string = "all"): Promise<AdminBooking[]> {
  const qs = status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return fetchAdmin<AdminBooking[]>(`/bookings${qs}`);
}
