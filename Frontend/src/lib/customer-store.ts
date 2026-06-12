import { useCallback, useEffect, useState } from "react";
import * as api from "./api";
import { mapBookingToCustomerBooking } from "./mappers";

export type CustomerProfile = {
  name: string;
  mobile: string;
  email?: string;
  city?: string;
  language?: string;
  hearFrom?: string;
};

export type Booking = {
  id: string;
  service: string;
  status: "upcoming" | "in_progress" | "completed" | "cancelled";
  date: string;
  time: string;
  address: string;
  professional: { name: string; rating: number };
  price: number;
};

export type SavedService = {
  id: string;
  name: string;
  desc: string;
  price: number;
};

export const savedServices: SavedService[] = [];

export function useCustomerBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getBookings();
      setBookings(data.map(mapBookingToCustomerBooking));
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { bookings, loading, refresh };
}

/** @deprecated Use useAuth().user instead */
export function getCustomerProfile(): CustomerProfile | null {
  return null;
}

/** @deprecated Use AuthContext login */
export function setCustomerAuth(_profile: CustomerProfile) {}

/** @deprecated Use AuthContext logout */
export function clearCustomer() {
  api.clearSession();
}
