from pydantic import BaseModel, Field
from typing import Optional
from .room import TimeControlSchema, PlayerSchema


class ClockStateSchema(BaseModel):
    active_player: int | None = None
    white_time_ms: int
    black_time_ms: int
    move_count: int = 0
    last_switch_ms: int | None = None
    status: str = "WAITING"


class GameCreateSchema(BaseModel):
    room_id: str
    player_id: str
    player_name: str = "Anonymous"
    time_control: TimeControlSchema


class GameResponse(BaseModel):
    id: str
    room_id: str
    time_control: TimeControlSchema
    players: list[PlayerSchema]
    clock_state: ClockStateSchema
    result: dict | None = None


class SwitchRequest(BaseModel):
    player_id: str


class SwitchResponse(BaseModel):
    success: bool
    clock_state: ClockStateSchema


class GameOverResponse(BaseModel):
    success: bool
    result: dict
    clock_state: ClockStateSchema
