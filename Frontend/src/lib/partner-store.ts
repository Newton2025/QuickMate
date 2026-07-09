import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "./api";
import { mapBookingToJob } from "./mappers";
import { useSocket } from "./useSocket";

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
  // Location fields for live tracking
  userLat?: number | null;
  userLng?: number | null;
  partnerLat?: number | null;
  partnerLng?: number | null;
};

let listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

const POLL_INTERVAL = 15000; // 15 seconds (reduced from 5s since we have Socket.IO)

export function useJobs(): { jobs: Job[]; loading: boolean; refresh: () => Promise<void> } {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { on } = useSocket();

  const refresh = useCallback(async () => {
    try {
      const data = await api.getBookings();
      setJobs(data.map(mapBookingToJob));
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

    // Poll as fallback (less frequent since Socket.IO handles real-time)
    intervalRef.current = setInterval(refresh, POLL_INTERVAL);

    return () => {
      listeners.delete(fn);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [refresh]);

  // Listen for Socket.IO events
  useEffect(() => {
    const cleanupNew = on("job:new", () => {
      refresh();
    });

    const cleanupStatus = on("job:status", () => {
      refresh();
    });

    return () => {
      cleanupNew?.();
      cleanupStatus?.();
    };
  }, [on, refresh]);

  return { jobs, loading, refresh };
}

export function useJob(id: string): { job: Job | undefined; loading: boolean; refresh: () => Promise<void> } {
  const [job, setJob] = useState<Job | undefined>();
  const [loading, setLoading] = useState(true);
  const { on } = useSocket();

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

  // Listen for status changes on this specific job
  useEffect(() => {
    const cleanup = on("job:status", (data: unknown) => {
      const booking = data as { id?: string };
      if (booking?.id === id) {
        refresh();
      }
    });
    return () => cleanup?.();
  }, [on, id, refresh]);

  return { job, loading, refresh };
}

export async function acceptJob(id: string, lat?: number, lng?: number) {
  await api.acceptBooking(id, lat, lng);
  notify();
}

export async function rejectJob(id: string) {
  await api.rejectBooking(id);
  notify();
}

export async function navigateJob(id: string) {
  await api.navigateBooking(id);
  notify();
}

export async function startJob(id: string, otp: string) {
  await api.startBooking(id, otp);
  notify();
}

export async function completeJob(id: string, otp: string) {
  await api.completeBooking(id, otp);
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
