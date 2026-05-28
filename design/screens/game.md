# Clock Game Screen

**Route**: `/clock/local` (local) or `/clock/[roomCode]` (online)
**Purpose**: The main chess clock gameplay interface

## Layout (Desktop, 1024px+)

```
+---------------------------------------------------------------+
|  [← Back to Lobby]          Chess Clock          [Sound] [i]   |
+---------------------------------------------------------------+
|                                                                |
|   +--------------------------------------------------------+  |
|   |                    BLACK ZONE                           |  |
|   |                                                        |  |
|   |                    [Player Name]                       |  |
|   |                                                        |  |
|   |                      05:32                             |  |
|   |                     (digits)                           |  |
|   |                                                        |  |
|   |                   Moves: 12                            |  |
|   +--------------------------------------------------------+  |
|                                                                |
|               [ Move 13 ]    [ ■ Pause ]                      |
|                                                                |
|   +--------------------------------------------------------+  |
|   |                    WHITE ZONE                          |  |
|   |                                                        |  |
|   |                    [Player Name]                       |  |
|   |                                                        |  |
|   |                      04:18                             |  |
|   |                     (digits)                           |  |
|   |                                                        |  |
|   |                   Moves: 12                            |  |
|   +--------------------------------------------------------+  |
|                                                                |
+---------------------------------------------------------------+
```

## Layout (Mobile, 375px — Portrait)

```
+--------------------------------+
| [←]     Chess Clock     [🔊]  |
+--------------------------------+
|                                |
|      ┌──────────────────┐     |
|      │    BLACK ZONE    │     |
|      │                  │     |
|      │    [Black]       │     |
|      │                  │     |
|      │     05:32        │     |
|      │   (large digits) │     |
|      │                  │     |
|      │   Moves: 12      │     |
|      └──────────────────┘     |
|                                |
|         Move 13   [⏸ Pause]   |
|                                |
|      ┌──────────────────┐     |
|      │    WHITE ZONE    │     |
|      │                  │     |
|      │    [White]       │     |
|      │                  │     |
|      │     04:18        │     |
|      │   (large digits) │     |
|      │                  │     |
|      │   Moves: 12      │     |
|      └──────────────────┘     |
|                                |
+--------------------------------+
```

## Elements

| Element | Description | Behavior |
|---------|-------------|----------|
| Back Button | Left arrow + "Back to Lobby" | Navigates to lobby, shows confirm if game in progress |
| Clock Display (Black) | Large digits showing black's time | Shows `MM:SS` or `M:SS.s` for < 1 min. Pulses red when < 10s |
| Clock Display (White) | Large digits showing white's time | Same as black |
| Player Name (Black) | Text label above black clock | "Black" or player's name |
| Player Name (White) | Text label above white clock | "White" or player's name |
| Move Counter | Badge showing current move number | "Move 13" — increments after each switch |
| Active Zone Indicator | Glowing border on the active player's zone | Red glow (`--shadow-glow`) on running clock |
| Tap Zones | Full area of each half | Tap anywhere in zone to switch (or start if not started) |
| Pause Button | Center control button | Pauses both clocks; changes to "Resume" when paused |
| Reset Button | Secondary button | Resets both clocks to initial time |
| Sound Toggle | Speaker icon in header | Toggles audio effects |

## Timer Display States

| State | Visual |
|-------|--------|
| Not started | Full initial time, no glow |
| Running (active) | Counting down, green dot indicator, red glow border |
| Running (opponent) | Counting down (opponent's time), no glow on this zone |
| Paused | Time frozen, gray dot, "PAUSED" overlay |
| Warning (< 30s) | Orange text color |
| Critical (< 10s) | Red text color, pulsing animation |
| Flagged (time out) | `00:00`, game over state |

## States

- **WAITING**: Initial state, clocks show full time, "Tap to start" hint visible
- **RUNNING**: One clock running, active zone highlighted
- **PAUSED**: Both clocks stopped, "PAUSED" badge, Resume button shown
- **FINISHED**: Game over, Result Overlay shown

## Key Interactions

- **Tap Zone (WHITE)**: If game not started → start WHITE clock. If BLACK running → switch to WHITE. If WHITE running → do nothing.
- **Tap Zone (BLACK)**: Same logic, opposite colors
- **Pause Button**: Stops running clock, shows "Resume"
- **Resume Button**: Continues from where it stopped
- **Reset Button**: Shows confirm modal → resets both to initial time, status = WAITING
- **< 10 seconds**: Timer text turns red, pulses. Warning beep plays.
- **Time reaches 0**: Flag detected, GAME_OVER triggered, result overlay shown

## Online-Specific Elements

| Element | Description | Behavior |
|---------|-------------|----------|
| Room Code Badge | Shows 6-char room code | Click to copy share link |
| Connection Status | Green/red dot | Shows WebSocket connection health |
| Reconnecting Banner | "Reconnecting..." | Shows when WS disconnected, uses polling fallback |
| Opponent Name | Above opponent's clock | Shows opponent's name from room |
