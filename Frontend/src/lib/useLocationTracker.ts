/**
 * useLocationTracker — React hook for browser geolocation tracking.
 *
 * Periodically reads the user's GPS position and sends it to the AI service
 * via WebSocket (if connected) and/or the REST API.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { updateMyLocation } from "./aiApi";

export type GeoPosition = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

type UseLocationTrackerOptions = {
  /** Enable tracking on mount (default: false) */
  enabled?: boolean;
  /** Interval in ms between location updates (default: 10000 = 10s) */
  intervalMs?: number;
  /** Also send to AI REST API (default: true) */
  sendToApi?: boolean;
  /** Callback when position updates */
  onPosition?: (pos: GeoPosition) => void;
};

export function useLocationTracker(options: UseLocationTrackerOptions = {}) {
  const {
    enabled = false,
    intervalMs = 10000,
    sendToApi = true,
    onPosition,
  } = options;

  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onPositionRef = useRef(onPosition);
  onPositionRef.current = onPosition;

  const handlePosition = useCallback(
    (geo: GeolocationPosition) => {
      const pos: GeoPosition = {
        latitude: geo.coords.latitude,
        longitude: geo.coords.longitude,
        accuracy: geo.coords.accuracy,
        timestamp: geo.timestamp,
      };
      setPosition(pos);
      setError(null);
      onPositionRef.current?.(pos);
    },
    []
  );

  const handleError = useCallback((err: GeolocationPositionError) => {
    setError(err.message);
  }, []);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setIsTracking(true);

    // Get immediate position
    navigator.geolocation.getCurrentPosition(handlePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    // Watch for changes
    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      }
    );

    // Periodic API updates
    if (sendToApi) {
      intervalRef.current = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (geo) => {
            updateMyLocation(geo.coords.latitude, geo.coords.longitude).catch(() => {
              // silently ignore API errors
            });
          },
          () => {},
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }, intervalMs);
    }
  }, [handlePosition, handleError, intervalMs, sendToApi]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsTracking(false);
  }, []);

  useEffect(() => {
    if (enabled) {
      startTracking();
    }
    return () => stopTracking();
  }, [enabled, startTracking, stopTracking]);

  return {
    position,
    error,
    isTracking,
    startTracking,
    stopTracking,
  };
}
