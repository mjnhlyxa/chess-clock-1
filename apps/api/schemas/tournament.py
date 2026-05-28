from pydantic import BaseModel, Field
from typing import Optional
from .room import TimeControlSchema


class TournamentCreateSchema(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    organizer_id: str
    time_control: TimeControlSchema
    format: str = Field("SWISS", pattern="^(SWISS|ROUND_ROBIN)$")
    max_players: int = Field(20, ge=2, le=100)


class TournamentRegisterSchema(BaseModel):
    player_id: str
    player_name: str = "Anonymous"


class TournamentPlayerSchema(BaseModel):
    id: str
    name: str
    rating: int = 1500
    score: float = 0.0
    status: str = "REGISTERED"


class PairingSchema(BaseModel):
    white: dict
    black: dict
    result: dict | None = None
    game_id: str | None = None


class RoundSchema(BaseModel):
    round_number: int
    pairings: list[PairingSchema]
    status: str = "PENDING"


class TournamentResponse(BaseModel):
    id: str
    name: str
    code: str
    organizer_id: str
    time_control: TimeControlSchema
    format: str
    max_players: int
    players: list[TournamentPlayerSchema]
    rounds: list[RoundSchema]
    status: str


class TournamentListResponse(BaseModel):
    tournaments: list[TournamentResponse]
    total: int
