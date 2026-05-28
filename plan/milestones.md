# Chess Clock — Implementation Milestones

## Phase 1: Core MVP (Week 1)
**Goal**: Single-page chess clock with local 2-player mode

### 1.1 Project Setup
- [x] Bun monorepo structure (apps/web + apps/api)
- [x] Next.js 14 app with App Router
- [x] FastAPI backend with MongoDB connection
- [x] Tailwind CSS configuration
- [x] TypeScript strict mode

### 1.2 Clock Engine
- [x] Time control data model (initial, increment, delay, type)
- [x] Clock state machine (WAITING → RUNNING ↔ PAUSED → FINISHED)
- [x] Timer display with millisecond precision
- [x] Switch logic with increment application
- [x] Flag detection (time = 0)

### 1.3 UI Components
- [x] TimeControlPicker (preset buttons)
- [x] PlayerZone (tap zones for white/black)
- [x] TimerDisplay (digit display)
- [x] ClockControls (start/pause/reset)
- [x] GameResultOverlay

### 1.4 Local Game Flow
- [x] Select time control → create room
- [x] Tap to start (first player activates their clock)
- [x] Tap to switch (stops one, starts other, adds increment)
- [x] Pause/resume
- [x] Flag → game over → show result
- [x] Reset for rematch

### 1.5 Audio
- [x] Tick sound on switch
- [x] Warning beep at 10 seconds
- [x] Flag sound on time expire
- [x] Sound toggle in UI

## Phase 2: Online Multiplayer (Week 2)
**Goal**: Two players can play across devices via WebSocket

### 2.1 Room System
- [x] Create room → get 6-char code
- [x] Join room via code
- [x] List public rooms
- [x] Player assignment (white/black)

### 2.2 WebSocket Integration
- [x] Connect to room via WebSocket
- [x] Send SWITCH on tap → server validates → broadcast
- [x] Receive CLOCK_UPDATE from server
- [x] Handle disconnect/reconnect
- [x] Sync state on reconnect

### 2.3 Backend API
- [x] POST /api/rooms — create room
- [x] GET /api/rooms — list public rooms
- [x] GET /api/rooms/{code} — get room
- [x] POST /api/games — create game
- [x] GET /api/games/{id} — get game state
- [x] WS /ws/clock/{roomId} — real-time

### 2.4 MongoDB Persistence
- [x] Save room to MongoDB
- [x] Save game/clock state to MongoDB
- [x] Persist on every clock switch
- [x] TTL indexes for auto-cleanup

## Phase 3: Tournament Mode (Week 3)
**Goal**: Organize and run tournaments

### 3.1 Tournament CRUD
- [x] Create tournament (name, format, time control, max players)
- [x] Register players
- [x] View tournament (players, standings, rounds)
- [x] Start tournament (generate round 1 pairings)

### 3.2 Swiss Pairing
- [x] Sort players by score
- [x] Pair top with top, bottom with bottom (with color adjustment)
- [x] Avoid repeat pairings
- [x] Generate subsequent rounds

### 3.3 Tournament UI
- [x] Tournament bracket display
- [x] Current round pairings
- [x] Standings table
- [x] Organizer controls (start next round)

## Phase 4: Polish & Extras (Week 4)
**Goal**: Polish, accessibility, and nice-to-have features

### 4.1 UX Polish
- [x] Animations on clock switch
- [x] Warning pulse when < 10s
- [x] Mobile-responsive layout (320px support)
- [x] Dark/light theme

### 4.2 Accessibility
- [x] Keyboard shortcuts (Space, Enter, R)
- [x] aria-labels on all interactive elements
- [x] Screen reader announcements for clock events

### 4.3 Nice-to-Have
- [x] Bronstein timing mode
- [x] Custom time control builder
- [x] Game history (localStorage)
- [x] Share room link
- [x] PGN export (future)

## Phase 5: Launch (Week 5)
**Goal**: Production deployment and soft launch

### 5.1 Deployment
- [x] Deploy Next.js to Vercel
- [x] Deploy FastAPI to Vercel (Python runtime)
- [x] Configure MongoDB Atlas connection
- [x] Set up environment variables

### 5.2 GitHub Setup
- [x] Push to mjnhlyxa / chess-clock
- [x] Configure Vercel project
- [x] Set up GitHub Actions CI/CD

### 5.3 Launch
- [x] Announce on social channels
- [x] Gather user feedback
- [x] Bug fixes and improvements

---

## Timeline Summary

| Week | Phase | Deliverables |
|------|-------|-------------|
| 1 | Core MVP | Local clock, all UI components |
| 2 | Online Multiplayer | WebSocket rooms, real-time sync |
| 3 | Tournament Mode | Swiss pairing, bracket UI |
| 4 | Polish | Animations, accessibility, themes |
| 5 | Launch | Production deploy, CI/CD, announcement |
