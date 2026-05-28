# Chess Clock — User Flow

## Top-Level Flows

```
[Landing / Lobby]
       │
       ├── Select Time Control ──→ [Local Clock Game]
       │                                  │
       │                           Game ends ──→ [Result Overlay]
       │                                  │           │
       │                           Rematch ──→ [Local Clock Game] (same TC)
       │                                   │
       │                              Exit ──→ [Lobby]
       │
       ├── Quick Start ──→ [Local Clock Game] (last used TC)
       │
       ├── Create Room ──→ [Waiting Room] ──→ [Online Clock Game]
       │                        (share code)      (opponent joins)
       │                            │
       │                      Opponent joins ──→ [Online Clock Game]
       │
       ├── Join by Code ──→ [Room] ──→ [Online Clock Game] or [Spectating]
       │
       ├── Browse Public Rooms ──→ [Room List] ──→ [Join Room] ──→ [Waiting/Playing]
       │
       └── Tournament ──→ [Tournament List] ──→ [Tournament View]
                                              (register, see standings)
```

## Screen-by-Screen Flows

### 1. Lobby (/)
```
[Lobby]
  │
  ├── Time Control Picker (grid of presets)
  │     │
  │     └── Select preset ──→ highlight, enable "Start Local" button
  │
  ├── "Start Local" button ──→ [Local Clock Game] with selected TC
  │
  ├── "Custom" button ──→ [Custom Time Control Modal]
  │     └── Submit ──→ [Local Clock Game] with custom TC
  │
  ├── "Create Room" button ──→ [Waiting Room] (online)
  │
  ├── "Join by Code" input + button ──→ [Room] or error toast
  │
  └── "Tournaments" link ──→ [Tournament List]
```

### 2. Local Clock Game (/clock/local)
```
[Local Clock Game]
  │
  ├── Tap bottom zone (WHITE) ──→ WHITE clock starts
  │
  ├── Tap top zone (BLACK) ──→ BLACK clock starts (if WHITE was running)
  │                           or WHITE clock starts (if neither running)
  │
  ├── Click "Pause" (or press Enter) ──→ Both clocks pause
  │
  ├── Click "Resume" (or press Enter) ──→ Active clock resumes
  │
  ├── Click "Reset" (or press R) ──→ Confirm modal ──→ reset clocks
  │
  ├── Sound toggle ──→ Toggle audio
  │
  └── Time hits 0 ──→ [Result Overlay] with winner, rematch/exit buttons
```

### 3. Waiting Room (/clock/[roomCode])
```
[Waiting Room]
  │
  ├── Share button ──→ Copy link to clipboard, toast "Link copied!"
  │
  ├── Opponent joins via code ──→ [Online Clock Game] auto-starts
  │
  ├── Opponent joins via link ──→ [Online Clock Game] auto-starts
  │
  ├── Player leaves / closes tab ──→ other player sees "Opponent left" toast
  │
  └── Cancel / Exit ──→ [Lobby]
```

### 4. Online Clock Game (/clock/[roomCode])
```
[Online Clock Game]
  │
  ├── Tap zone ──→ Send SWITCH via WebSocket ──→ Wait for server CLOCK_UPDATE
  │
  ├── WebSocket disconnects ──→ Show "Reconnecting..." banner, fall back to polling
  │
  ├── WebSocket reconnects ──→ Send SYNC_REQUEST ──→ receive full state
  │
  ├── Opponent taps ──→ Receive CLOCK_UPDATE from server
  │
  ├── Time hits 0 (flagged by server) ──→ [Result Overlay]
  │
  ├── "Pause" (organizer only?) ──→ sends PAUSE to server
  │
  ├── Rematch ──→ Both agree ──→ new game in same room
  │
  └── Exit ──→ [Lobby] (opponent notified)
```

### 5. Tournament List (/tournament)
```
[Tournament List]
  │
  ├── "Create Tournament" button (for organizers)
  │     └── Name, TC, format, max players ──→ [Tournament View]
  │
  └── Tournament card ──→ Click ──→ [Tournament View]
```

### 6. Tournament View (/tournament/[id])
```
[Tournament View]
  │
  ├── "Register" button ──→ Enter name ──→ [Registered]
  │
  ├── [If registered + tournament started] ──→ View current round
  │     └── Click pairing ──→ [Online Clock Game] for that game
  │
  ├── [If organizer] ──→ "Start Tournament" ──→ Generate Round 1
  │
  ├── [If organizer] ──→ "Next Round" ──→ Generate next pairings
  │
  └── Standings table (always visible)
```

## Result Overlay (shown after flag / game end)
```
[Result Overlay]
  │
  ├── Shows: "White wins on time" / "Black wins" / "Draw"
  │
  ├── "Rematch" button ──→ Reset clocks, same room, same TC
  │
  ├── "Play Again (same opponent)" ──→ if online
  │
  └── "Exit to Lobby" ──→ Navigate to /
```

## Navigation Summary

| From | To | Trigger |
|------|----|---------|
| Lobby | Local Clock | Start Local button |
| Lobby | Waiting Room | Create Room |
| Lobby | Tournament List | Tournaments link |
| Lobby | Room (join) | Enter code + Join |
| Waiting Room | Online Clock | Opponent joins |
| Online Clock | Result Overlay | Flag / resign |
| Result Overlay | Local Clock | Rematch |
| Result Overlay | Lobby | Exit |
| Tournament List | Tournament View | Click tournament |
| Tournament View | Online Clock | Click pairing |
