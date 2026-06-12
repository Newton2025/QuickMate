"""
WebSocket endpoint handler.

Clients connect to /ws and send JSON messages to join rooms.
The server broadcasts events to rooms.

Protocol:
  Client → Server:
    { "type": "join", "room": "partner:abc123" }
    { "type": "leave", "room": "partner:abc123" }
    { "type": "location_update", "latitude": 28.61, "longitude": 77.21 }

  Server → Client:
    { "type": "partner_location_update", "partner_id": "...", "latitude": ..., "longitude": ... }
    { "type": "job_assigned", "job_id": ..., "booking_id": ... }
    { "type": "job_accepted", "job_id": ..., "partner_id": ... }
    { "type": "job_completed", "job_id": ..., "booking_id": ... }
"""

import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from .manager import manager
from ..services.location_service import upsert_partner_location, upsert_customer_location

router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    Main WebSocket endpoint.
    Clients join rooms and receive real-time events.
    """
    # Accept the connection without a room first
    await websocket.accept()

    joined_rooms: set[str] = set()

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "message": "Invalid JSON"})
                continue

            msg_type = data.get("type")

            if msg_type == "join":
                room = data.get("room", "")
                if room and room not in joined_rooms:
                    # Don't accept again, just add to room
                    if room not in manager._rooms:
                        manager._rooms[room] = set()
                    manager._rooms[room].add(websocket)
                    joined_rooms.add(room)
                    await websocket.send_json({
                        "type": "joined",
                        "room": room,
                    })

            elif msg_type == "leave":
                room = data.get("room", "")
                if room in joined_rooms:
                    manager.disconnect(websocket, room)
                    joined_rooms.discard(room)
                    await websocket.send_json({
                        "type": "left",
                        "room": room,
                    })

            elif msg_type == "partner_location_update":
                partner_id = data.get("partner_id")
                lat = data.get("latitude")
                lng = data.get("longitude")
                if partner_id and lat is not None and lng is not None:
                    await upsert_partner_location(partner_id, lat, lng)
                    # Broadcast to anyone watching this partner
                    await manager.broadcast(
                        f"partner:{partner_id}",
                        {
                            "type": "partner_location_update",
                            "partner_id": partner_id,
                            "latitude": lat,
                            "longitude": lng,
                        },
                    )

            elif msg_type == "customer_location_update":
                customer_id = data.get("customer_id")
                lat = data.get("latitude")
                lng = data.get("longitude")
                if customer_id and lat is not None and lng is not None:
                    await upsert_customer_location(customer_id, lat, lng)
                    await manager.broadcast(
                        f"customer:{customer_id}",
                        {
                            "type": "customer_location_update",
                            "customer_id": customer_id,
                            "latitude": lat,
                            "longitude": lng,
                        },
                    )

            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        pass
    except Exception:
        pass
    finally:
        # Clean up all rooms for this connection
        for room in joined_rooms:
            manager.disconnect(websocket, room)
