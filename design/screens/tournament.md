# Tournament Screen

**Route**: `/tournament/[tournamentId]`
**Purpose**: View tournament status, standings, and current round pairings

## Layout (Desktop)

```
+---------------------------------------------------------------+
|  [← Back]        Friday Blitz Cup        [Organizer: Huy]    |
+---------------------------------------------------------------+
|                                                                |
|   +---------------------+  +-------------------------------+ |
|   | TOURNAMENT INFO     |  | STANDINGS                    | |
|   |                     |  |                               | |
|   | Format: Swiss       |  | #  Name        Score   +/-   | |
|   | Time Control: 5+3  |  | 1  Huy         3.0     +2    | |
|   | Players: 8/20       |  | 2  Minh        2.5     +1    | |
|   | Round: 2 of ?       |  | 3  Lan         2.0     +1    | |
|   | Status: In Progress |  | 4  Dat         1.5     -1    | |
|   +---------------------+  | ...                          | |
|                            +-------------------------------+ |
|   +----------------------------------------------------------+ |
|   | CURRENT ROUND — Round 2                                 | |
|   |                                                          | |
|   | White          vs        Black         Result   Action   | |
|   | ----------------------------------------------------------| |
|   | Huy     ♔    vs    ♚   Minh        —       [Play]       | |
|   | Lan     ♔    vs    ♚   Dat         —       [Play]       | |
|   |                                                          | |
|   +----------------------------------------------------------+ |
|                                                                |
|   [Start Round 3] (organizer only)                           |
+---------------------------------------------------------------+
```

## Layout (Mobile, 375px)

```
+--------------------------------+
| [←]   Friday Blitz Cup         |
+--------------------------------+
|                                |
| TOURNAMENT INFO                |
| Format: Swiss                  |
| TC: 5+3                        |
| Players: 8/20                  |
| Round: 2                       |
| Status: In Progress             |
|                                |
| [Register] or [Already In]    |
|                                |
+--------------------------------+
| STANDINGS                      |
| 1. Huy          3.0    +2    |
| 2. Minh         2.5    +1    |
| 3. Lan          2.0    +1    |
| 4. Dat          1.5    -1    |
+--------------------------------+
| CURRENT ROUND — Round 2        |
|                                |
| ♔ Huy vs ♚ Minh   —  [Play]  |
| ♔ Lan vs ♚ Dat   —  [Play]  |
|                                |
| [Start Round 3] (organizer)   |
+--------------------------------+
```

## Elements

| Element | Description | Behavior |
|---------|-------------|----------|
| Back Button | Returns to tournament list | If game in progress, shows confirm |
| Tournament Name | Header | Static |
| Organizer Badge | Shows organizer name | Static |
| Format Badge | Swiss or Round Robin | Static |
| Time Control | Shows TC | Static |
| Player Count | "8/20 Players" | Updates on registration |
| Round Counter | "Round 2 of ?" | Updates each round |
| Status Badge | Registration / In Progress / Completed | Dynamic |
| Register Button | Call to action | Registers player to tournament |
| Standings Table | Ranked player list | Shows rank, name, score, recent form (+1/-1) |
| Round Header | "Current Round — Round 2" | Shows current round number |
| Pairing Row | One row per pairing | Shows player names, colors, result |
| Play Button | Per pairing | Joins that specific game (online clock page) |
| Start Next Round | Organizer button | Generates and displays next round pairings |

## States

- **Registration Open**: Register button visible, no pairings shown
- **Registered (waiting)**: "You're registered" badge, pairings visible but Play disabled
- **In Progress**: Your current game highlighted, Play button active for your game
- **Completed**: Final standings shown, "Tournament Complete" banner
- **Not Registered**: Can register, cannot see pairings (spectator view)

## Key Interactions

- **Register**: Enter name → registers player → shows in standings
- **Click Play on pairing**: Navigates to /clock/{pairing.gameId} for that specific game
- **Start Next Round** (organizer): Generates next round pairings, updates standings
- **Tournament Complete**: Shows final rankings, no more rounds
