"""
WebSocket connection manager — room-based broadcasting.

Rooms follow the pattern:
  - partner:{id}
  - customer:{id}
  - job:{booking_id}
"""

import json
from fastapi import WebSocket
from typing import Any


class ConnectionManager:
    """Manages WebSocket connections organized by rooms."""

    def __init__(self):
        # room_name → set of websocket connections
        self._rooms: dict[str, set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str):
        """Accept a WebSocket connection and add it to a room."""
        await websocket.accept()
        if room not in self._rooms:
            self._rooms[room] = set()
        self._rooms[room].add(websocket)

    def disconnect(self, websocket: WebSocket, room: str):
        """Remove a WebSocket connection from a room."""
        if room in self._rooms:
            self._rooms[room].discard(websocket)
            if not self._rooms[room]:
                del self._rooms[room]

    def disconnect_all(self, websocket: WebSocket):
        """Remove a WebSocket from all rooms it belongs to."""
        for room in list(self._rooms.keys()):
            self._rooms[room].discard(websocket)
            if not self._rooms[room]:
                del self._rooms[room]

    async def broadcast(self, room: str, data: dict[str, Any]):
        """Send a JSON message to all connections in a room."""
        if room not in self._rooms:
            return

        dead_connections = set()
        for ws in self._rooms[room]:
            try:
                await ws.send_json(data)
            except Exception:
                dead_connections.add(ws)

        # Clean up dead connections
        for ws in dead_connections:
            self._rooms[room].discard(ws)
        if room in self._rooms and not self._rooms[room]:
            del self._rooms[room]

    async def send_to(self, websocket: WebSocket, data: dict[str, Any]):
        """Send a JSON message to a specific connection."""
        try:
            await ws.send_json(data)
        except Exception:
            pass

    def get_room_count(self, room: str) -> int:
        """Get the number of connections in a room."""
        return len(self._rooms.get(room, set()))

    @property
    def total_connections(self) -> int:
        """Total number of unique connections across all rooms."""
        all_ws = set()
        for conns in self._rooms.values():
            all_ws.update(conns)
        return len(all_ws)


# Singleton instance
manager = ConnectionManager()
