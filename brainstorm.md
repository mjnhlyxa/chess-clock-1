# Chess Clock — Brainstorm

> Status: Draft | Created: 2026-05-29

## Overview
A professional-grade web chess clock for competitive and casual play, supporting multiple time controls (bullet, blitz, rapid, classical), two-player local mode, and online tournament mode with real-time synchronization. Designed for chess players who need precision timing, fairness enforcement, and tournament-ready features.

## Game Concept
- **Genre**: Board game / Timing utility
- **Platform**: Web browser — desktop primary, mobile responsive (touch-friendly tap zones)
- **Session length**: Variable per time control (1min bullet to 60min classical)
- **Multiplayer**: Local 2-player (tap to switch) + Online tournament mode (WebSocket real-time)
- **Account required**: No — anonymous local play; optional account for tournament persistence

## Target Audience
- Casual chess players needing a reliable clock for OTB (over-the-board) games
- Tournament organizers running online events
- Chess clubs practicing timed matches
- Speed chess enthusiasts (bullet/blitz)

## Core Gameplay Loop
1. Player selects a time control (e.g., 5+3 blitz, 10+0 rapid)
2. Clock starts when first player taps/clicks their side
3. Timer runs down on active side; tapping other side switches timers
4. Increment added after each valid move
5. Game ends when a player's time reaches zero (loss on time) or checkmate/stalemate is recorded
6. Option to save game record, share result, or start rematch

## Features

### Must-Have (MVP)
- Two large tap zones (black/white sides)
- Multiple preset time controls: 1+0, 3+0, 5+0, 5+3, 10+0, 10+5, 15+10, 30+0, 30+20
- Custom time control builder (minutes + increment)
- Start/pause/reset controls
- Visual and audio cues on time switch (beep, flash)
- Move counter display
- Current player indicator
- Time running out warning (visual pulse when < 10s)

### Nice-to-Have (Post-MVP)
- WebSocket-based online match making
- Tournament mode: Swiss pairing, round management
- Game record / move history export (PGN)
- Sound themes (analog tick, digital beep, voice "black to move")
- Dark/light board-themed clock faces
- Delay / Bronstein timing option
- Inccrement editor (Fischer vs Bronstein)
- Player profiles with match history

### Out of Scope
- Chess engine / AI opponent — pure clock utility
- Move validation / legal move enforcement — players self-regulate
- Full Lichess/Chess.com integration — separate project

## User Experience Goals
- **Time to first game**: < 5 seconds from landing to clock start
- **Onboarding**: Zero tutorial — time control picker → tap to start
- **Mobile**: Large tap zones covering 50% of screen each; no pinch-zoom needed
- **Accessibility**: Keyboard shortcuts (Space to switch, Enter to pause, R to reset); high-contrast display

## Social & Virality Features
- Share room code for online matches
- Public tournament lobby to join scheduled events
- Result share link (e.g., "I just played 5+3 blitz — want a rematch?")

## Data to Persist
- Time control presets (user preferences in localStorage)
- Game state (mid-game persistence via MongoDB if page refreshes mid-match)
- Match history (game records with time control, result, duration)
- Tournament state (current round, pairings)
- Anonymous player ID (localStorage) linked to match history

## Technical Feasibility Assessment

### Straightforward
- Local 2-player mode with DOM timer — simple React state
- Multiple preset time controls with configurable increments
- Audio cues using Web Audio API
- Responsive layout with CSS Grid (two halves)

### Complex or Risky
- WebSocket real-time sync for online matches (clock state must be identical on both clients within ~50ms tolerance)
- Tournament mode with Swiss pairing logic
- MongoDB persistence for mid-game recovery and match history
- Bronstein timing mode (delay before decrementing, not after)
- Latency compensation for remote players

### Open Questions
- Should online matches use a dedicated signaling server (WebSocket gateway) or peer-to-peer with relay?
- What is the maximum acceptable clock drift between two clients before unfairness is perceived?
- Do we need to support chess960 / Fischer Random time controls?
- Should we implement the Chess Clock Standard (CCS) protocol for tournament synchronization?

## Competitive Landscape
- Lichess.org Clock — free, open-source, no account needed, excellent time controls
- Chess.com Clock — account required, polished UI, integrates with platform
- YourChessClock.com — simple local clock
- Android/iOS Chess Clock apps — native, offline-capable

**Differentiation**: This clock emphasizes (1) a clean, professional UI tuned for tournament directors, (2) MongoDB-backed match history and tournament management, (3) WebSocket online play with room codes, (4) customizable audio themes.
