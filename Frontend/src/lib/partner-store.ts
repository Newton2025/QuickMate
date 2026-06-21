import { useCallback, useEffect, useState } from "react";
import * as api from "./api";
import { mapBookingToJob } from "./mappers";

export type JobStatus =
  | "new"
  | "accepted"
  | "ongoing"
  | "active"
  | "completed"
  | "cancelled"
  | "rejected";

export type Job = {
  id: string;
  title: string;
  serviceType: string;
  iconKey: "zap" | "wrench" | "fan" | "lightbulb" | "shield";
  customer: {
    name: string;
    rating: number;
    reviews: number;
    memberSince: string;
    phone: string;
  };
  description: string;
  address: string;
  distanceKm: string;
  etaMin: string;
  time: string;
  preferredDate: string;
  estimatedDuration: string;
  price: number;
  serviceCharge: number;
  platformFee: number;
  about: string[];
  notes: string;
  status: JobStatus;
  otp?: string;
  // AI: customer coordinates for map
  customerLat?: number;
  customerLng?: number;
};

let listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export function useJobs(): { jobs: Job[]; loading: boolean; refresh: () => Promise<void> } {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      // Fetch all bookings for this partner (their accepted/completed jobs)
      // PLUS all pending unassigned bookings so new requests appear
      const [assigned, pending] = await Promise.all([
        api.getBookings(),
        api.getBookings({ pending: true }),
      ]);
      // Merge, deduplicate by id, assigned takes priority
      const map = new Map<string, api.ApiBooking>();
      for (const b of pending) map.set(b.id, b);
      for (const b of assigned) map.set(b.id, b);
      setJobs(Array.from(map.values()).map(mapBookingToJob));
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
      notify();
    }
  }, []);

  useEffect(() => {
    refresh();
    const fn = () => refresh();
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, [refresh]);

  return { jobs, loading, refresh };
}

export function useJob(id: string): { job: Job | undefined; loading: boolean; refresh: () => Promise<void> } {
  const [job, setJob] = useState<Job | undefined>();
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getBooking(id);
      setJob(mapBookingToJob(data));
    } catch {
      setJob(undefined);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { job, loading, refresh };
}

export async function acceptJob(id: string) {
  await api.acceptBooking(id);
  notify();
}

export async function rejectJob(id: string) {
  await api.rejectBooking(id);
  notify();
}

export async function startJob(id: string) {
  await api.startBooking(id);
  notify();
}

export async function completeJob(id: string) {
  await api.completeBooking(id);
  notify();
}

export function setJobOtp(_id: string, _otp: string) {
  // OTP verification is UI-only for now; backend can extend later
}

export function generateOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** @deprecated Use acceptJob / rejectJob instead */
export function setJobStatus(_id: string, _status: JobStatus) {
  notify();
}
