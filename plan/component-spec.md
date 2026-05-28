# Chess Clock — Component Specifications

> **C4 Level**: 3 — UI Component Specifications

## 1. UI Components Overview

### 1.1 Component Hierarchy
```
apps/web/components/
├── ui/
│   ├── Button.tsx
│   ├── Modal.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   ├── Badge.tsx
│   └── Select.tsx
└── clock/
    ├── ClockDisplay.tsx         # Main dual-timer container
    ├── PlayerZone.tsx           # Tap zone (white/black side)
    ├── TimerDisplay.tsx         # Individual timer with digits
    ├── TimeControlPicker.tsx    # Preset + custom time control
    ├── ClockControls.tsx        # Start/pause/reset buttons
    ├── MoveCounter.tsx          # Move number display
    └── GameResultOverlay.tsx    # Win/lose/draw overlay
```

## 2. Component Props Interfaces

### 2.1 Core UI Components

```typescript
// Button
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

// Modal
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

// Card
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  onClick?: () => void;
}

// Input
interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  maxLength?: number;
  className?: string;
}

// Badge
interface BadgeProps {
  variant: 'success' | 'warning' | 'error' | 'info';
  children: React.ReactNode;
  className?: string;
}

// Select
interface SelectProps {
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}
```

### 2.2 Clock-Specific Components

```typescript
// TimeControl (data type)
interface TimeControl {
  initial: number;      // milliseconds
  increment: number;    // milliseconds
  delay: number;        // Bronstein delay ms
  type: 'FISCHER' | 'BRONSTEIN' | 'SIMPLE';
}

// TimeControlPreset (data type)
interface TimeControlPreset {
  id: string;
  name: string;         // "5+3 Blitz"
  initial: number;      // 300000
  increment: number;    // 3000
}

// TimerDisplay
interface TimerDisplayProps {
  timeMs: number;           // Time remaining in ms
  isActive: boolean;         // Is this the running clock?
  isWarning: boolean;        // < 10 seconds remaining
  playerSide: 'white' | 'black';
  showMoves?: boolean;       // Show move count
  moveCount?: number;
}

// PlayerZone
interface PlayerZoneProps {
  side: 'white' | 'black';
  playerName: string;
  isActive: boolean;
  timeMs: number;
  isWarning: boolean;
  moveCount?: number;
  onTap: () => void;         // Called when player taps their zone
  disabled?: boolean;        // Prevent taps (game not started/finished)
}

// ClockDisplay (container)
interface ClockDisplayProps {
  gameId: string;
  roomId: string;
  initialTimeControl: TimeControl;
  players: {
    id: string;
    name: string;
    isWhite: boolean;
  }[];
  onGameOver?: (winner: number, reason: string) => void;
}

// TimeControlPicker
interface TimeControlPickerProps {
  selected: TimeControlPreset | null;
  onSelect: (preset: TimeControlPreset) => void;
  onCustomOpen?: () => void;
}

// ClockControls
interface ClockControlsProps {
  status: 'WAITING' | 'RUNNING' | 'PAUSED' | 'FINISHED';
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

// GameResultOverlay
interface GameResultOverlayProps {
  winner: number | null;     // 0=white, 1=black, null=draw
  reason: string;
  playerNames: [string, string];
  onRematch?: () => void;
  onExit?: () => void;
  visible: boolean;
}

// MoveCounter
interface MoveCounterProps {
  currentMove: number;
  totalMoves?: number;
}
```

## 3. Page Components

### 3.1 Lobby Page (/)
```typescript
// Features:
// - Time control picker grid (preset buttons)
// - "Custom" button to open time control builder modal
// - Quick start button (creates room immediately)
// - List of public rooms below

interface LobbyPageState {
  selectedPreset: TimeControlPreset | null;
  showCustomBuilder: boolean;
  customTimeControl: TimeControl;
  publicRooms: Room[];
  isCreating: boolean;
}
```

### 3.2 Clock Game Page (/clock/[roomId])
```typescript
// Features:
// - Two large PlayerZone components (top=BLACK, bottom=WHITE)
// - Center area with move counter and controls
// - Start/Pause/Reset controls
// - Share room button
// - Sound toggle

interface ClockPageState {
  gameId: string;
  players: Player[];
  clockState: ClockState;
  showResult: boolean;
  soundEnabled: boolean;
}
```

### 3.3 Tournament Page (/tournament/[tournamentId])
```typescript
// Features:
// - Tournament header (name, format, time control)
// - Players list with scores
// - Current round pairings
// - Round history (completed rounds)
// - Organizer controls (if organizer)

interface TournamentPageState {
  tournament: Tournament;
  currentRound: number;
  selectedPairing: Pairing | null;
}
```

## 4. Time Control Presets

| ID | Name | Initial | Increment | Type |
|----|------|---------|-----------|------|
| bullet-1 | 1+0 Bullet | 60s | 0s | SIMPLE |
| bullet-2 | 2+1 Bullet | 120s | 1s | FISCHER |
| blitz-1 | 3+0 Blitz | 180s | 0s | SIMPLE |
| blitz-2 | 3+2 Blitz | 180s | 2s | FISCHER |
| blitz-3 | 5+3 Blitz | 300s | 3s | FISCHER |
| rapid-1 | 10+0 Rapid | 600s | 0s | SIMPLE |
| rapid-2 | 15+10 Rapid | 900s | 10s | FISCHER |
| classical-1 | 30+0 Classical | 1800s | 0s | SIMPLE |
| classical-2 | 30+20 Classical | 1800s | 20s | FISCHER |

## 5. Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile | < 640px | Vertical stack, full-width zones |
| Tablet | 640-1024px | Vertical stack, slightly smaller text |
| Desktop | > 1024px | Horizontal layout, side-by-side info |

## 6. Accessibility

- All interactive elements have `role` and `aria-label`
- Timer digits announced via `aria-live="polite"` every 10 seconds
- Keyboard shortcuts: Space (switch), Enter (pause/resume), R (reset)
- Minimum tap target: 48x48px on mobile
- Color contrast ratio: > 4.5:1 for all text
- Focus visible indicators on all buttons

## 7. Animation Specifications

| Animation | Duration | Easing | Trigger |
|-----------|----------|--------|---------|
| Clock switch | 200ms | ease-out | On tap |
| Timer warning pulse | 500ms | ease-in-out | < 10s remaining |
| Zone highlight | 150ms | ease | Active player change |
| Modal open | 250ms | ease-out | On open |
| Result overlay | 300ms | ease-out | On game over |
| Button press | 100ms | ease | On click |
