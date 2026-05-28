from fastapi import APIRouter, HTTPException
from schemas.game import (
    GameCreateSchema,
    GameResponse,
    SwitchRequest,
    SwitchResponse,
)
from schemas.room import TimeControlSchema, PlayerSchema, ClockStateSchema
from services import clock_service, room_service

router = APIRouter(prefix="/api/games", tags=["games"])


def serialize_game(game: dict) -> GameResponse:
    return GameResponse(
        id=game["_id"] if isinstance(game["_id"], str) else str(game["_id"]),
        room_id=game["room_id"],
        time_control=game.get("time_control", {}),
        players=game.get("players", []),
        clock_state=game.get("clock_state", {}),
        result=game.get("result"),
    )


@router.post("", response_model=GameResponse)
async def create_game(data: GameCreateSchema):
    # First create or get the room
    room = await room_service.get_room_by_code(data.room_id)
    if not room:
        # Try by ID
        room = await room_service.get_room_by_id(data.room_id)

    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    # Create game
    game = await clock_service.create_game(
        data.room_id,
        data.player_id,
        data.player_name,
        data.time_control,
    )

    if not game:
        raise HTTPException(status_code=500, detail="Failed to create game")

    # Link game to room
    await room_service.set_room_game_id(str(room["_id"]), game["_id"])

    return serialize_game(game)


@router.get("/{game_id}", response_model=GameResponse)
async def get_game(game_id: str):
    game = await clock_service.get_game_by_id(game_id)
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")

    return serialize_game(game)


@router.post("/{game_id}/switch", response_model=SwitchResponse)
async def switch_clock(game_id: str, data: SwitchRequest):
    import time
    result = await clock_service.switch_clock(game_id, data.player_id, int(time.time() * 1000))

    if not result:
        raise HTTPException(status_code=400, detail="Cannot switch clock")

    return SwitchResponse(
        success=True,
        clock_state=result["clock_state"],
    )


@router.post("/{game_id}/pause", response_model=SwitchResponse)
async def pause_clock(game_id: str, data: SwitchRequest):
    import time
    result = await clock_service.pause_clock(game_id, int(time.time() * 1000))

    if not result:
        raise HTTPException(status_code=400, detail="Cannot pause")

    return SwitchResponse(success=True, clock_state=result["clock_state"])


@router.post("/{game_id}/resume", response_model=SwitchResponse)
async def resume_clock(game_id: str, data: SwitchRequest):
    import time
    result = await clock_service.resume_clock(game_id, int(time.time() * 1000))

    if not result:
        raise HTTPException(status_code=400, detail="Cannot resume")

    return SwitchResponse(success=True, clock_state=result["clock_state"])


@router.post("/{game_id}/flag")
async def flag_game(game_id: str, data: SwitchRequest):
    result = await clock_service.flag_game(game_id, data.player_id)

    if not result:
        raise HTTPException(status_code=400, detail="Cannot flag")

    return result


@router.post("/{game_id}/reset")
async def reset_game(game_id: str):
    result = await clock_service.reset_game(game_id)

    if not result:
        raise HTTPException(status_code=400, detail="Cannot reset")

    return result
