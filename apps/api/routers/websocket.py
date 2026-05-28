from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict
import json
import time

router = APIRouter()

# In-memory connection registry
# room_code -> {player_id -> WebSocket}
connections: Dict[str, Dict[str, WebSocket]] = {}


async def broadcast_to_room(room_code: str, message: dict, exclude_player: str | None = None):
    if room_code not in connections:
        return

    for player_id, ws in connections[room_code].items():
        if player_id != exclude_player:
            try:
                await ws.send_json(message)
            except:
                pass


@router.websocket("/ws/clock/{room_code}")
async def websocket_clock(websocket: WebSocket, room_code: str):
    await websocket.accept()

    # Get player info from query params
    player_id = websocket.query_params.get("playerId", "")
    player_name = websocket.query_params.get("playerName", "Anonymous")

    if not player_id:
        await websocket.close(code=4001, reason="Missing playerId")
        return

    # Register connection
    if room_code not in connections:
        connections[room_code] = {}
    connections[room_code][player_id] = websocket

    try:
        # Send initial state
        from services import clock_service, room_service
        from schemas.game import GameResponse, ClockStateSchema, PlayerSchema, TimeControlSchema

        # Try to find existing game
        game = await clock_service.get_game_by_room(room_code)

        if game:
            game_response = {
                "type": "SYNC_RESPONSE",
                "clockState": game.get("clock_state", {}),
                "players": game.get("players", []),
                "result": game.get("result"),
            }
        else:
            game_response = {
                "type": "SYNC_RESPONSE",
                "clockState": {
                    "activePlayer": None,
                    "whiteTimeMs": 300000,
                    "blackTimeMs": 300000,
                    "moveCount": 0,
                    "lastSwitchMs": None,
                    "status": "WAITING",
                },
                "players": [],
                "result": None,
            }

        await websocket.send_json(game_response)

        # Notify others of join
        await broadcast_to_room(
            room_code,
            {"type": "PLAYER_JOINED", "player": {"id": player_id, "name": player_name}},
            exclude_player=player_id,
        )

        # Listen for messages
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                msg_type = msg.get("type", "")

                if msg_type == "SWITCH":
                    result = await clock_service.switch_clock(
                        game["_id"] if game else room_code,
                        player_id,
                        msg.get("timestamp", int(time.time() * 1000)),
                    )
                    if result:
                        await broadcast_to_room(
                            room_code,
                            {"type": "CLOCK_UPDATE", "clockState": result["clock_state"]},
                        )
                        if result.get("result"):
                            await broadcast_to_room(
                                room_code,
                                {
                                    "type": "GAME_OVER",
                                    "winner": result["result"]["winner"],
                                    "reason": result["result"]["reason"],
                                },
                            )

                elif msg_type == "PAUSE":
                    result = await clock_service.pause_clock(
                        game["_id"] if game else room_code,
                        int(time.time() * 1000),
                    )
                    if result:
                        await broadcast_to_room(
                            room_code,
                            {"type": "CLOCK_UPDATE", "clockState": result["clock_state"]},
                        )

                elif msg_type == "RESUME":
                    result = await clock_service.resume_clock(
                        game["_id"] if game else room_code,
                        int(time.time() * 1000),
                    )
                    if result:
                        await broadcast_to_room(
                            room_code,
                            {"type": "CLOCK_UPDATE", "clockState": result["clock_state"]},
                        )

                elif msg_type == "SYNC_REQUEST":
                    if game:
                        await websocket.send_json({
                            "type": "SYNC_RESPONSE",
                            "clockState": game.get("clock_state", {}),
                            "players": game.get("players", []),
                            "result": game.get("result"),
                        })

                elif msg_type == "PONG":
                    pass

            except json.JSONDecodeError:
                await websocket.send_json({"type": "ERROR", "code": "INVALID_MESSAGE", "message": "Invalid JSON"})

    except WebSocketDisconnect:
        pass
    finally:
        # Clean up
        if room_code in connections and player_id in connections[room_code]:
            del connections[room_code][player_id]
            if not connections[room_code]:
                del connections[room_code]

        await broadcast_to_room(
            room_code,
            {"type": "PLAYER_LEFT", "playerId": player_id},
        )
