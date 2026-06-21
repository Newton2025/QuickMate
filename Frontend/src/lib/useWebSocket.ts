/**
 * useWebSocket — React hook for real-time communication with the AI WebSocket server.
 *
 * Features:
 * - Auto-connect on mount
 * - Reconnect with exponential backoff on disconnect
 * - Join/leave rooms
 * - Typed event handlers
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AI_WS_URL } from "./aiApi";

export type WsEvent =
  | { type: "partner_location_update"; partner_id: string; latitude: number; longitude: number }
  | { type: "customer_location_update"; customer_id: string; latitude: number; longitude: number }
  | { type: "job_assigned"; job_id: number; booking_id: string }
  | { type: "job_accepted"; job_id: number; partner_id: string }
  | { type: "job_completed"; job_id: number; booking_id: string }
  | { type: "joined"; room: string }
  | { type: "left"; room: string }
  | { type: "pong" }
  | { type: "error"; message: string };

type UseWebSocketOptions = {
  /** Rooms to join on connect, e.g. ["partner:abc123", "job:5"] */
  rooms?: string[];
  /** Called for every incoming message */
  onMessage?: (event: WsEvent) => void;
  /** Auto-connect on mount (default: true) */
  autoConnect?: boolean;
};

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { rooms = [], onMessage, autoConnect = true } = options;
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const retriesRef = useRef(0);
  const roomsRef = useRef(rooms);
  const onMessageRef = useRef(onMessage);

  // Keep refs current
  roomsRef.current = rooms;
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(AI_WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        retriesRef.current = 0;

        // Join all rooms
        for (const room of roomsRef.current) {
          ws.send(JSON.stringify({ type: "join", room }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as WsEvent;
          onMessageRef.current?.(data);
        } catch {
          // ignore non-JSON
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Exponential backoff reconnect
        const delay = Math.min(1000 * 2 ** retriesRef.current, 30000);
        retriesRef.current++;
        setTimeout(connect, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      // Connection failed, will retry via onclose
    }
  }, []);

  const disconnect = useCallback(() => {
    retriesRef.current = Infinity; // prevent reconnect
    wsRef.current?.close();
    wsRef.current = null;
    setIsConnected(false);
  }, []);

  const send = useCallback((data: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  const joinRoom = useCallback((room: string) => {
    send({ type: "join", room });
  }, [send]);

  const leaveRoom = useCallback((room: string) => {
    send({ type: "leave", room });
  }, [send]);

  const sendLocationUpdate = useCallback(
    (type: "partner" | "customer", id: string, lat: number, lng: number) => {
      send({
        type: `${type}_location_update`,
        [`${type}_id`]: id,
        latitude: lat,
        longitude: lng,
      });
    },
    [send]
  );

  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    return () => {
      retriesRef.current = Infinity;
      wsRef.current?.close();
    };
  }, [autoConnect, connect]);

  return {
    isConnected,
    connect,
    disconnect,
    send,
    joinRoom,
    leaveRoom,
    sendLocationUpdate,
  };
}
