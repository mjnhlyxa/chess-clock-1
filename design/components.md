# Chess Clock — Component Specifications

## UI Primitives

### Button
**Purpose**: Primary interaction element
**Used on**: All screens
**Props**:
- `variant`: `"primary"` | `"secondary"` | `"ghost"` | `"danger"`
- `size`: `"sm"` | `"md"` | `"lg"`
- `disabled`: boolean
- `loading`: boolean
- `fullWidth`: boolean
- `onClick`: () => void
**States**: default, hover (darken 10%), active (scale 0.98), disabled (opacity 50%), loading (spinner)
**Variants**:
- Primary: `--accent-primary` bg, white text
- Secondary: transparent + border, `--text-primary` text
- Ghost: transparent, `--text-secondary` text
- Danger: `--error` bg, white text

### Input
**Purpose**: Text entry for room codes, player names
**Used on**: Home (join room), Tournament registration
**Props**:
- `label`: string
- `placeholder`: string
- `value`: string
- `onChange`: (value: string) => void
- `error`: string
- `maxLength`: number
**States**: default, focused (accent border), error (red border + error text), disabled

### Card
**Purpose**: Container for content sections
**Used on**: Home (room cards), Tournament (info card)
**Props**:
- `children`: ReactNode
- `className`: string
- `hoverable`: boolean
- `onClick`: () => void
**States**: default, hover (if hoverable, slight lift shadow)

### Badge
**Purpose**: Status indicators, time control labels
**Used on**: All screens
**Props**:
- `variant`: `"success"` | `"warning"` | `"error"` | `"info"` | `"neutral"`
- `children`: ReactNode
**Styles**: Colored bg at 20% opacity + matching text color, `--radius-sm`

### Modal
**Purpose**: Dialog overlays (confirm reset, custom TC builder)
**Used on**: Game (confirm reset, custom TC)
**Props**:
- `isOpen`: boolean
- `onClose`: () => void
- `title`: string
- `children`: ReactNode
- `size`: `"sm"` | `"md"` | `"lg"`
**States**: closed, open (backdrop blur + dark overlay)
**Behavior**: ESC to close, click outside to close (unless confirm-required)

### Select
**Purpose**: Dropdown selection
**Used on**: Tournament (format selector)
**Props**:
- `label`: string
- `value`: string
- `options`: `{ value: string; label: string }[]`
- `onChange`: (value: string) => void

## Game Components

### TimerDisplay
**Purpose**: Shows time remaining in `MM:SS` or `M:SS.s` format
**Used on**: Game screen
**Props**:
- `timeMs`: number — milliseconds remaining
- `isActive`: boolean — is this the running clock
- `isWarning`: boolean — < 30 seconds
- `isCritical`: boolean — < 10 seconds
- `isPaused`: boolean
**States**:
- Not started: full time, neutral color
- Running: counting down, green dot
- Warning: orange text
- Critical: red text, pulsing animation
- Paused: gray text, "PAUSED" label
- Flagged: `00:00`, red

### PlayerZone
**Purpose**: Large tappable area for each player (white/black half of screen)
**Used on**: Game screen
**Props**:
- `side`: `"white"` | `"black"`
- `playerName`: string
- `isActive`: boolean
- `timeMs`: number
- `moveCount`: number
- `onTap`: () => void
- `disabled`: boolean
**States**:
- Inactive: normal appearance
- Active: red glow border (`--shadow-glow`), running clock
- Tapped: brief scale animation (0.98)
- Disabled: no pointer events, reduced opacity
- Warning: pulsing border
- Game Over: dimmed

### TimeControlPicker
**Purpose**: Grid of preset time control buttons
**Used on**: Home screen
**Props**:
- `selected`: `TimeControlPreset | null`
- `onSelect`: (preset: TimeControlPreset) => void
**Layout**: 3-4 column grid of preset cards, each showing name + TC

### TimeControlPreset (data)
```typescript
interface TimeControlPreset {
  id: string;
  name: string;       // "5+3 Blitz"
  initial: number;   // milliseconds
  increment: number; // milliseconds
}
```

### ClockControls
**Purpose**: Start/Pause/Reset control buttons
**Used on**: Game screen
**Props**:
- `status`: `"WAITING"` | `"RUNNING"` | `"PAUSED"` | `"FINISHED"`
- `onStart`: () => void
- `onPause`: () => void
- `onResume`: () => void
- `onReset`: () => void
**Layout**: Centered row of buttons

### GameResultOverlay
**Purpose**: Full-screen overlay shown when game ends
**Used on**: Game screen (shown when clock reaches 0)
**Props**:
- `winner`: `0` | `1` | `null` — 0=white, 1=black, null=draw
- `reason`: string — "on time", "resignation", etc.
- `finalTimes`: `[number, number]` — both final times in ms
- `isOnline`: boolean — show "Play Again" button
- `onRematch`: () => void
- `onExit`: () => void
**Layout**: Centered modal-like card over darkened game

### MoveCounter
**Purpose**: Shows current move number
**Used on**: Game screen
**Props**:
- `moveNumber`: number
**Display**: "Move 13" badge between the two zones

### RoomCard
**Purpose**: Card in public rooms list
**Used on**: Home screen
**Props**:
- `room`: `{ name, code, timeControl, playerCount, status }`
- `onJoin`: () => void
**States**: Default, hover (lift), full (disabled join button)

### ConnectionStatus
**Purpose**: WebSocket connection indicator
**Used on**: Online game screen
**Props**: `status`: `"connected"` | `"connecting"` | `"disconnected"`
**States**: Green dot (connected), yellow dot + "Reconnecting" (connecting), red dot + banner (disconnected)

## Tournament Components

### TournamentCard
**Purpose**: Card in tournament list
**Used on**: Tournament list page
**Props**: tournament object
**Display**: Name, format, time control, player count, status

### PairingRow
**Purpose**: Single pairing in tournament round
**Used on**: Tournament view
**Props**:
- `white`: `{ id, name }`
- `black`: `{ id, name }`
- `result`: `{ winner, reason } | null`
- `isMyGame`: boolean
- `onPlay`: () => void
**States**: Upcoming, in progress (highlighted), completed (with result)

### StandingsTable
**Purpose**: Ranked list of players
**Used on**: Tournament view
**Props**: `players`: `{ rank, name, score, form }[]`
**Display**: Numbered rows with name, score, recent form (+/- indicators)

### OrganizerControls
**Purpose**: Buttons only shown to tournament organizer
**Used on**: Tournament view
**Props**:
- `onStartTournament`: () => void
- `onNextRound`: () => void
- `currentRound`: number
**Visibility**: Only shown when current user is organizerId

## Layout Components

### Header
**Purpose**: Top navigation bar
**Used on**: All screens
**Props**:
- `title`: string
- `leftAction`: `{ icon, onClick, label }`
- `rightActions`: `ReactNode[]`
**Layout**: Left icon/button | Title | Right actions

### PageContainer
**Purpose**: Consistent page wrapper with max-width
**Props**: `children`: ReactNode, `className?: string`
**Layout**: `max-width: 1200px`, centered, `padding: var(--space-6)`
