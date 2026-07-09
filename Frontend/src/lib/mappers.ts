import type { ApiBooking } from "./api";
import type { Booking } from "./customer-store";
import type { Job, JobStatus } from "./partner-store";

const ICON_BY_CATEGORY: Record<string, Job["iconKey"]> = {
  plumbing: "wrench",
  electrical: "zap",
  cleaning: "fan",
  "ac repair": "fan",
  carpentry: "wrench",
  painting: "lightbulb",
};

function partnerJobStatus(status: string): JobStatus {
  switch (status) {
    case "pending":
      return "new";
    case "accepted":
      return "accepted";
    case "on_the_way":
      return "ongoing";
    case "in_progress":
      return "active";
    case "completed":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return "new";
  }
}

function customerBookingStatus(
  status: string
): Booking["status"] {
  switch (status) {
    case "pending":
    case "accepted":
      return "upcoming";
    case "on_the_way":
    case "in_progress":
      return "in_progress";
    case "completed":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return "upcoming";
  }
}

export function mapBookingToJob(b: ApiBooking): Job {
  const categoryName = b.category?.name || "Service";
  const iconKey =
    ICON_BY_CATEGORY[categoryName.toLowerCase()] || "shield";

  return {
    id: b.id,
    title: categoryName,
    serviceType: categoryName,
    iconKey,
    customer: {
      name: b.customer?.name || "Customer",
      rating: 4.5,
      reviews: 0,
      memberSince: new Date(b.created_at).getFullYear().toString(),
      phone: b.customer?.phone || "",
    },
    description: b.notes || `Service request for ${categoryName}`,
    address: b.address || "Address not provided",
    distanceKm: "—",
    etaMin: "—",
    time: b.scheduled_at
      ? new Date(b.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "ASAP",
    preferredDate: b.scheduled_at
      ? new Date(b.scheduled_at).toLocaleDateString()
      : "Flexible",
    estimatedDuration: "1–2 hours",
    price: b.amount || 0,
    serviceCharge: b.amount || 0,
    platformFee: Math.round((b.amount || 0) * 0.1),
    about: ["Verified customer", "Secure payment via QuickMate"],
    notes: b.notes || "Follow standard safety guidelines for this service.",
    status: partnerJobStatus(b.status),
    // Pass through location fields (P2 style)
    userLat: b.user_lat ?? null,
    userLng: b.user_lng ?? null,
    partnerLat: b.partner_lat ?? null,
    partnerLng: b.partner_lng ?? null,
  };
}

export function mapBookingToCustomerBooking(b: ApiBooking): Booking {
  const scheduled = b.scheduled_at ? new Date(b.scheduled_at) : new Date(b.created_at);

  return {
    id: b.id,
    service: b.category?.name || "Service",
    status: customerBookingStatus(b.status),
    date: scheduled.toLocaleDateString(),
    time: scheduled.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    address: b.address || "—",
    professional: {
      name: b.partner?.name || "Assigning partner…",
      rating: b.partner?.rating || 0,
    },
    price: b.amount || 0,
    start_otp: b.start_otp,
    complete_otp: b.complete_otp,
  };
}
