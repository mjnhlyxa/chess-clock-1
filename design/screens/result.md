# Result Overlay

**Route**: Shown as overlay on `/clock/[roomCode]`
**Purpose**: Display game outcome and offer rematch/exit options

## Layout

```
+---------------------------------------------------------------+
|                                                                |
|                                                                |
|                     ┌─────────────────┐                       |
|                     │                 │                       |
|                     │   GAME OVER     │                       |
|                     │                 │                       |
|                     │  White wins     │                       |
|                     │  on time        │                       |
|                     │                 │                       |
|                     │  05:32 vs 00:00 │                       |
|                     │                 │                       |
|                     │ [ Rematch ]     │                       |
|                     │                 │                       |
|                     │ [  Play Again  ]│                       |
|                     │                 │                       |
|                     │ [Exit to Lobby]│                       |
|                     │                 │                       |
|                     └─────────────────┘                       |
|                                                                |
|                                                                |
+---------------------------------------------------------------+
```

## Elements

| Element | Description | Behavior |
|---------|-------------|----------|
| Overlay Backdrop | Semi-transparent dark | Click outside does NOT dismiss (must choose action) |
| Title | "GAME OVER" | Static text |
| Winner Text | "White wins" / "Black wins" / "Draw" | Dynamic based on result |
| Reason | "on time" / "by resignation" / "draw agreed" | Dynamic reason |
| Final Times | Shows both final times | "05:32 vs 00:00" |
| Rematch Button | Primary CTA | Reset clocks, keep same room, same TC |
| Play Again Button | Secondary (online only) | Request rematch (both must agree) |
| Exit to Lobby Button | Ghost button | Navigate to / |

## Result Reasons

| Reason Code | Display Text |
|-------------|-------------|
| TIME | "{Player} wins on time" |
| RESIGN | "{Player} wins by resignation" |
| ABORT | "Game aborted" |
| DRAW | "Draw" |
| STALEMATE | "Draw by stalemate" |
| THREEFOLD | "Draw by threefold repetition" |

## States

- **Win**: Winner text highlighted in gold
- **Loss**: No special highlight for loser
- **Draw**: Both names shown, "Draw" in neutral color
- **Local mode**: "Play Again" not shown
- **Online mode**: "Play Again" shown (requires both players to confirm)

## Key Interactions

- **Rematch**: Resets clock state, same players, same TC, same room
- **Play Again**: Sends rematch request to opponent; waits for their confirmation
- **Exit**: Navigates to lobby, room closed on server
