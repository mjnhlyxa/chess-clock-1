# Chess Clock — Security Considerations

> **C4 Level**: 3 — Security Design Components

## 1. Anonymous Player Identity

- Anonymous IDs: UUID v4 generated client-side (localStorage)
- No PII collected or stored
- Player name is optional, defaults to "Anonymous"
- No email, no password, no OAuth

## 2. Input Validation

### 2.1 REST API (Pydantic)
```python
# apps/api/schemas/game.py
from pydantic import BaseModel, Field, field_validator
from typing import Optional

class SwitchRequest(BaseModel):
    playerId: str = Field(..., min_length=36, max_length=36)
    timestamp: int = Field(..., gt=0)

    @field_validator('playerId')
    @classmethod
    def validate_uuid(cls, v: str) -> str:
        import re
        if not re.match(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$', v):
            raise ValueError('Invalid UUID v4')
        return v

class TimeControlSchema(BaseModel):
    initial: int = Field(..., ge=1000, le=3600000)  # 1s to 60min
    increment: int = Field(..., ge=0, le=60000)    # 0 to 60s
    delay: int = Field(0, ge=0, le=30000)            # 0 to 30s
    type: str = Field(..., pattern='^(FISCHER|BRONSTEIN|SIMPLE)$')
```

### 2.2 WebSocket Messages
```python
# apps/api/routers/websocket.py — validate every incoming message
MESSAGE_SCHEMA = {
    "SWITCH": { "playerId": str, "timestamp": int },
    "PAUSE": { "playerId": str },
    "RESUME": { "playerId": str },
    "SYNC_REQUEST": {},
    "JOIN": { "playerId": str, "playerName": str },
}
```

## 3. Rate Limiting

### 3.1 REST API
```python
# apps/api/main.py
from fastapi import FastAPI, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.middleware("http")
@limiter.limit("60/minute")
async def rate_limit(request: Request, call_next):
    response = await call_next(request)
    return response
```

### 3.2 WebSocket
- Max 10 switch events per second per player
- Max 2 connections per playerId per room
- Server kicks duplicate connections (keeps most recent)

## 4. CORS Configuration

```python
# apps/api/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://chess-clock.vercel.app"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)
```

## 5. Room Code Security

- 6-char uppercase alphanumeric: ~2.1 billion combinations
- Room codes generated server-side using `secrets.choice()`
- No sequential or predictable generation
- Rate limit: max 10 room creates per IP per minute

## 6. Data Isolation

- Each room/game has isolated state
- Player can only interact with rooms they have joined
- Room codes act as shared secret for joining
- No cross-room state leakage

## 7. Tournament Organizer Auth

- Simple organizer ID (UUID) stored in tournament document
- No real auth — organizer link is the secret
- Anyone with organizer link can manage tournament
- Future: password-protected organizers

## 8. Content Security Policy

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  connect-src 'self' wss://chess-clock.vercel.app;
  media-src 'self';
```

## 9. Dependencies Audit

- Regular `pip-audit` in CI pipeline
- Lock file (bun.lockb / requirements.txt) committed
- No dev dependencies in production image
