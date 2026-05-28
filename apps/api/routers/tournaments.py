from fastapi import APIRouter, HTTPException
from schemas.tournament import (
    TournamentCreateSchema,
    TournamentRegisterSchema,
    TournamentResponse,
    TournamentListResponse,
)
from services import tournament_service

router = APIRouter(prefix="/api/tournaments", tags=["tournaments"])


def serialize_tournament(t: dict) -> TournamentResponse:
    return TournamentResponse(
        id=str(t["_id"]),
        name=t["name"],
        code=t["code"],
        organizer_id=t.get("organizer_id", ""),
        time_control=t.get("time_control", {}),
        format=t.get("format", "SWISS"),
        max_players=t.get("max_players", 20),
        players=t.get("players", []),
        rounds=t.get("rounds", []),
        status=t.get("status", "REGISTRATION"),
    )


@router.post("", response_model=TournamentResponse)
async def create_tournament(data: TournamentCreateSchema):
    t = await tournament_service.create_tournament(
        data.name,
        data.organizer_id,
        data.time_control,
        data.format,
        data.max_players,
    )

    if not t:
        raise HTTPException(status_code=500, detail="Failed to create tournament")

    return serialize_tournament(t)


@router.get("", response_model=TournamentListResponse)
async def list_tournaments(status: str | None = None):
    tournaments = await tournament_service.get_public_tournaments(status)
    return TournamentListResponse(
        tournaments=[serialize_tournament(t) for t in tournaments],
        total=len(tournaments),
    )


@router.get("/{tournament_id}", response_model=TournamentResponse)
async def get_tournament(tournament_id: str):
    t = await tournament_service.get_tournament_by_id(tournament_id)
    if not t:
        t = await tournament_service.get_tournament_by_code(tournament_id)

    if not t:
        raise HTTPException(status_code=404, detail="Tournament not found")

    return serialize_tournament(t)


@router.post("/{tournament_id}/register")
async def register_player(tournament_id: str, data: TournamentRegisterSchema):
    result = await tournament_service.register_player(
        tournament_id,
        data.player_id,
        data.player_name,
    )

    if not result:
        raise HTTPException(status_code=400, detail="Cannot register")

    return {"success": True}


@router.post("/{tournament_id}/start")
async def start_tournament(tournament_id: str):
    result = await tournament_service.start_tournament(tournament_id)

    if not result:
        raise HTTPException(status_code=400, detail="Cannot start tournament")

    return {"success": True, "rounds": result.get("rounds", [])}


@router.post("/{tournament_id}/next-round")
async def next_round(tournament_id: str):
    result = await tournament_service.advance_round(tournament_id)

    if not result:
        raise HTTPException(status_code=400, detail="Cannot advance round")

    return {"success": True, "rounds": result.get("rounds", [])}
