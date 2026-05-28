# Lobby / Home Screen

**Route**: `/`
**Purpose**: Entry point — let users quickly start a local game or set up/join an online room

## Layout (Desktop, 1024px+)

```
+---------------------------------------------------------------+
|  [Chess Clock Logo]              [Sound On/Off]  [Tournaments] |
+---------------------------------------------------------------+
|                                                                |
|                    TIME CONTROL                                |
|                                                                |
|   +--------+  +--------+  +--------+  +--------+              |
|   | 1 + 0  |  | 3 + 0  |  | 5 + 0  |  | 5 + 3  |              |
|   |Bullet  |  | Blitz  |  | Blitz  |  | Blitz  |              |
|   +--------+  +--------+  +--------+  +--------+              |
|                                                                |
|   +--------+  +--------+  +--------+  +--------+              |
|   |10 + 0  |  |15 + 10 |  |30 + 0  |  |Custom |              |
|   | Rapid  |  | Rapid  |  |Classical| |  +    |              |
|   +--------+  +--------+  +--------+  +--------+              |
|                                                                |
|              [ Start Local Game (selected TC) ]                |
|                                                                |
+---------------------------------------------------------------+
|  ─────────────────── OR ───────────────────                   |
+---------------------------------------------------------------+
|                                                                |
|   [Create Room]     [Room Code input]  [Join]                |
|                                                                |
|   Public Rooms:                                               |
|   +------------------------------------------------------+   |
|   | Room Name        TC         Players        Status   |   |
|   +------------------------------------------------------+   |
|   | Minh's Game     5+3         1/2          Waiting   |   |
|   | Blitz Arena      3+0         0/2          Open     |   |
|   +------------------------------------------------------+   |
|                                                                |
+---------------------------------------------------------------+
```

## Layout (Mobile, 375px)

```
+--------------------------------+
| [Chess Clock]     [Sound] [...]|
+--------------------------------+
|                                |
|       TIME CONTROL             |
|  +-------+  +-------+         |
|  | 1+0   |  | 3+0   |         |
|  +-------+  +-------+         |
|  +-------+  +-------+         |
|  | 5+0   |  | 5+3   |         |
|  +-------+  +-------+         |
|  +-------+  +-------+         |
|  |10+0   |  |Custom |         |
|  +-------+  +-------+         |
|                                |
|  [    Start Local Game    ]   |
|                                |
+--------------------------------+
|  ─────── OR ───────           |
+--------------------------------+
|  [Create Room]                |
|  [______Room Code______] [Go] |
|                                |
|  Public Rooms                  |
|  +------------------------+   |
|  | Minh's  5+3  1/2 Waiting|   |
|  +------------------------+   |
+--------------------------------+
```

## Elements

| Element | Description | Behavior |
|---------|-------------|----------|
| Logo | "Chess Clock" text + clock icon | Static |
| Sound Toggle | Icon button (speaker on/off) | Toggles audio, persists to localStorage |
| Tournaments Link | Text link to /tournament | Navigates to tournament list |
| TC Preset Button | Grid of time control cards | Selects TC, highlights selected, enables Start button |
| Custom Button | Opens custom TC builder modal | Modal with minutes/increment inputs |
| Start Local Button | Full-width primary CTA | Disabled until TC selected; navigates to /clock/local with TC |
| Create Room Button | Secondary button | Creates room via API, navigates to /clock/{code} |
| Room Code Input | 6-char uppercase text input | User types room code |
| Join Button | Primary button | Validates code, navigates to room |
| Room List | Scrollable list of room cards | Shows public rooms; clicking joins |
| Room Card | Shows name, TC, players, status | Click to join |

## States

- **Default**: Lobby with no TC selected — "Start Local" disabled
- **TC Selected**: One preset highlighted — "Start Local" enabled with selected TC name
- **Creating Room**: "Create Room" shows spinner
- **Joining**: "Join" shows spinner
- **Room Full/Invalid**: Toast error message
- **Empty Room List**: "No public rooms. Create one!" message

## Key Interactions

- **Select TC**: Click preset → highlight → enable Start
- **Start Local**: Click button → navigate to /clock/local with TC params
- **Create Room**: Click → API call → navigate to /clock/{code}
- **Join by Code**: Type 6 chars → press Enter or click Join → navigate or error
- **Join from List**: Click room card → join → navigate
