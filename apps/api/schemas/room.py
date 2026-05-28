from pydantic import BaseModel, Field
from typing import Optional


class TimeControlSchema(BaseModel):
    initial: int = Field(..., ge=1000, le=3600000)
    increment: int = Field(0, ge=0, le=60000)
    delay: int = Field(0, ge=0, le=30000)
    type: str = Field("FISCHER", pattern="^(FISCHER|BRONSTEIN|SIMPLE)$")


class PlayerSchema(BaseModel):
    id: str
    name: str = "Anonymous"
    is_white: bool | None = None
    connected: bool = True


class RoomCreateSchema(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    is_private: bool = False


class RoomJoinSchema(BaseModel):
    player_id: str
    player_name: str = "Anonymous"


class RoomResponse(BaseModel):
    id: str
    name: str
    code: str
    is_private: bool
    players: list[PlayerSchema]
    game_id: str | None
    status: str
    time_control: TimeControlSchema | None = None
    share_url: str | None = None


class RoomListResponse(BaseModel):
    rooms: list[RoomResponse]
    total: int
