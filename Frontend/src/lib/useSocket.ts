import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { getStoredToken } from "./api";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL
  ? new URL(import.meta.env.VITE_API_BASE_URL).origin
  : window.location.origin;

let globalSocket: Socket | null = null;
let refCount = 0;

function getSocket(): Socket | null {
  const token = getStoredToken();
  if (!token) return null;

  if (!globalSocket || globalSocket.disconnected) {
    globalSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });
  }

  return globalSocket;
}

export function disconnectSocket() {
  if (globalSocket) {
    globalSocket.disconnect();
    globalSocket = null;
    refCount = 0;
  }
}

/**
 * React hook that manages a Socket.IO connection.
 * Shares a single global socket instance across the app.
 * Auto-connects when token is available, auto-disconnects when last user unmounts.
 */
export function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    refCount++;

    return () => {
      refCount--;
      if (refCount <= 0) {
        // Keep socket alive for reconnection; only disconnect on logout
      }
    };
  }, []);

  const emit = useCallback((event: string, data?: unknown) => {
    socketRef.current?.emit(event, data);
  }, []);

  const on = useCallback((event: string, handler: (...args: unknown[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => {
      socketRef.current?.off(event, handler);
    };
  }, []);

  const joinBooking = useCallback((bookingId: string) => {
    socketRef.current?.emit("booking:join", bookingId);
  }, []);

  const leaveBooking = useCallback((bookingId: string) => {
    socketRef.current?.emit("booking:leave", bookingId);
  }, []);

  return { socket: socketRef.current, emit, on, joinBooking, leaveBooking };
}
