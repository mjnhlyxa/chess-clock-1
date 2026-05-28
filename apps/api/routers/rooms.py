from fastapi import APIRouter, HTTPException
from schemas.room import (
    RoomCreateSchema,
    RoomJoinSchema,
    RoomResponse,
    RoomListResponse,
)
from services import room_service

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


def serialize_room(room: dict) -> RoomResponse:
    return RoomResponse(
        id=str(room["_id"]),
        name=room["name"],
        code=room["code"],
        is_private=room.get("is_private", False),
        players=room.get("players", []),
        game_id=room.get("game_id"),
        status=room.get("status", "WAITING"),
    )


@router.post("", response_model=RoomResponse)
async def create_room(data: RoomCreateSchema):
    room = await room_service.create_room(data.name, data.is_private)
    if not room:
        raise HTTPException(status_code=500, detail="Failed to create room")

    response = serialize_room(room)
    return response


@router.get("", response_model=RoomListResponse)
async def list_rooms(status: str = "WAITING"):
    rooms = await room_service.get_public_rooms(status)
    return RoomListResponse(
        rooms=[serialize_room(r) for r in rooms],
        total=len(rooms),
    )


@router.get("/{room_id_or_code}", response_model=RoomResponse)
async def get_room(room_id_or_code: str):
    # Try code first, then ID
    room = await room_service.get_room_by_code(room_id_or_code)
    if not room:
        room = await room_service.get_room_by_id(room_id_or_code)

    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    return serialize_room(room)


@router.post("/{room_id}/join", response_model=RoomResponse)
async def join_room(room_id: str, data: RoomJoinSchema):
    room = await room_service.join_room(room_id, data.player_id, data.player_name)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found or full")

    return serialize_room(room)
