# Chess Clock — Database Schema Design

> **C4 Level**: 3 — Component Specification (Database)

## 1. Database Overview

### 1.1 Technology
- **Database**: MongoDB 6.x
- **Driver**: motor 3.6+ (async Python driver)
- **Host**: MongoDB Atlas M0 — 10.60.184.61:27017
- **Database Name**: chess_clock

### 1.2 Collections Summary
| Collection | Purpose | Est. Doc Size | Growth Rate |
|------------|---------|---------------|-------------|
| games | Active and completed clock sessions | ~3KB | ~500/day |
| rooms | Active game rooms | ~800B | ~200/day |
| tournaments | Tournament state and results | ~10KB | ~10/day |
| players | Anonymous player profiles | ~500B | ~1000 total |

## 2. Schema Definitions

### 2.1 Game Schema

```python
# apps/api/models/game.py
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate
    @classmethod
    def validate(cls, v, handler=None):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

class Player(BaseModel):
    id: str                          # Anonymous UUID
    name: str = "Anonymous"
    is_white: bool | None = None     # null until assigned
    connected: bool = True
    joined_at: datetime = Field(default_factory=datetime.utcnow)

class ClockState(BaseModel):
    active_player: int | None = None  # 0=white, 1=black, null=not started
    white_time_ms: int                 # milliseconds remaining
    black_time_ms: int
    move_count: int = 0
    last_switch: datetime | None = None
    status: str = "WAITING"           # WAITING | RUNNING | PAUSED | FINISHED

class TimeControl(BaseModel):
    initial: int = 300000            # milliseconds (default 5 min)
    increment: int = 0               # milliseconds added per move
    delay: int = 0                    # Bronstein delay in ms
    type: str = "FISCHER"             # FISCHER | BRONSTEIN | SIMPLE

class GameResult(BaseModel):
    winner: int                       # Player index (0=white, 1=black)
    reason: str                       # TIME | RESIGN | ABORT | DRAW

class GameDocument(BaseModel):
    id: str | None = Field(default=None, alias="_id")
    room_id: str
    time_control: TimeControl
    players: list[Player] = []
    clock_state: ClockState
    result: GameResult | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}
```

**Indexes:**
```javascript
// games collection
db.games.createIndex({ "room_id": 1 }, { unique: true })
db.games.createIndex({ "players.id": 1 })
db.games.createIndex({ "clock_state.status": 1, "created_at": -1 })
db.games.createIndex({ "updated_at": 1 }, { expireAfterSeconds: 86400 * 90 }) // TTL 90 days for finished games
```

### 2.2 Room Schema

```python
# apps/api/models/room.py
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from bson import ObjectId

class RoomPlayer(BaseModel):
    id: str
    name: str = "Anonymous"
    is_white: bool | None = None
    connected: bool = True
    joined_at: datetime = Field(default_factory=datetime.utcnow)

class RoomDocument(BaseModel):
    id: str | None = Field(default=None, alias="_id")
    name: str
    code: str                         # 6-char uppercase alphanumeric
    is_private: bool = False
    game_id: str | None = None
    players: list[RoomPlayer] = []
    status: str = "WAITING"           # WAITING | PLAYING | CLOSED
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}
```

**Indexes:**
```javascript
// rooms collection
db.rooms.createIndex({ "code": 1 }, { unique: true })
db.rooms.createIndex({ "is_private": 1, "status": 1 })
db.rooms.createIndex({ "created_at": 1 }, { expireAfterSeconds: 86400 * 7 }) // TTL 7 days for empty rooms
```

### 2.3 Tournament Schema

```python
# apps/api/models/tournament.py
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from bson import ObjectId

class TournamentPlayer(BaseModel):
    id: str
    name: str
    rating: int = 1500
    score: float = 0.0
    status: str = "REGISTERED"       # REGISTERED | ACTIVE | ELIMINATED
    games_played: int = 0

class Pairing(BaseModel):
    white: dict                      # { id: str, name: str }
    black: dict                      # { id: str, name: str }
    result: dict | None = None       # { winner: int, reason: str }
    game_id: str | None = None

class Round(BaseModel):
    round_number: int
    pairings: list[Pairing] = []
    status: str = "PENDING"          # PENDING | IN_PROGRESS | COMPLETED

class TournamentDocument(BaseModel):
    id: str | None = Field(default=None, alias="_id")
    name: str
    code: str
    organizer_id: str
    time_control: dict               # Same as TimeControl
    format: str = "SWISS"            # SWISS | ROUND_ROBIN
    max_players: int = 20
    players: list[TournamentPlayer] = []
    rounds: list[Round] = []
    status: str = "REGISTRATION"    # REGISTRATION | IN_PROGRESS | COMPLETED
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}
```

**Indexes:**
```javascript
// tournaments collection
db.tournaments.createIndex({ "code": 1 }, { unique: true })
db.tournaments.createIndex({ "organizer_id": 1 })
db.tournaments.createIndex({ "status": 1, "created_at": -1 })
```

### 2.4 Player Schema (Anonymous Profiles)

```python
# apps/api/models/player.py
from datetime import datetime
from pydantic import BaseModel, Field

class PlayerDocument(BaseModel):
    id: str | None = Field(default=None, alias="_id")
    anonymous_id: str                # UUID from localStorage
    display_name: str = "Anonymous"
    games_played: int = 0
    games_won: int = 0
    preferred_time_controls: list[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_seen: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
```

**Indexes:**
```javascript
// players collection
db.players.createIndex({ "anonymous_id": 1 }, { unique: true })
db.players.createIndex({ "last_seen": -1 })
```

## 3. Query Patterns & Indexes

### 3.1 Common Queries
| Query | Collection | Index Used |
|-------|-----------|------------|
| Get room by code | rooms | `code_1` |
| List public waiting rooms | rooms | `isPrivate_1, status_1` |
| Get game by room ID | games | `roomId_1` |
| Get player's recent games | games | `players.id_1, createdAt_-1` |
| List active tournaments | tournaments | `status_1, createdAt_-1` |
| Get tournament by code | tournaments | `code_1` |
| Get player by anonymous ID | players | `anonymousId_1` |

### 3.2 TTL Indexes (Auto-Cleanup)
```javascript
// Auto-delete finished games after 90 days
db.games.createIndex({ "updated_at": 1 }, { expireAfterSeconds: 86400 * 90 })

// Auto-delete empty/waiting rooms after 7 days
db.rooms.createIndex({ "created_at": 1 }, { expireAfterSeconds: 86400 * 7 })

// Auto-delete completed tournaments after 1 year
db.tournaments.createIndex({ "created_at": 1 }, { expireAfterSeconds: 86400 * 365 })
```

## 4. Data Migration Strategy

- Use Pydantic models with default values for backward compatibility
- Add new optional fields with defaults for non-breaking changes
- Archive tournaments to cold storage after completion + 30 days
- Export/import via MongoDB `mongodump`/`mongorestore` for backup

## 5. Data Retention

| Data Type | Retention | Auto-Delete |
|----------|-----------|-------------|
| Active games | Until game ends + 90 days | Yes (TTL) |
| Finished games | 90 days | Yes (TTL) |
| Rooms (empty) | 7 days | Yes (TTL) |
| Completed tournaments | 1 year | Yes (TTL) |
| Player profiles | Until deleted | No |
| Move history | Embedded in game doc | Same as parent |
