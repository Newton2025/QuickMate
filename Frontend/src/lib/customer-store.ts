import { useCallback, useEffect, useState } from "react";
import * as api from "./api";
import { mapBookingToCustomerBooking } from "./mappers";

export type Booking = {
  id: string;
  service: string;
  status: "upcoming" | "in_progress" | "completed" | "cancelled";
  date: string;
  time: string;
  address: string;
  professional: { name: string; rating: number };
  price: number;
  start_otp?: string;
  complete_otp?: string;
};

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
