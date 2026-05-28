# Acceptance Criteria — Chess Clock

> **Status**: Draft | Created: 2026-05-29 | Based on: plan/ + design/
> **Format**: Given-When-Then (BDD)
> **Total ACs**: 45

---

## Table of Contents
1. [Anonymous Identity](#1-anonymous-identity)
2. [Time Control Selection](#2-time-control-selection)
3. [Room Management](#3-room-management)
4. [Local Clock Gameplay](#4-local-clock-gameplay)
5. [Online Clock Gameplay](#5-online-clock-gameplay)
6. [Tournament Mode](#6-tournament-mode)
7. [Mobile Experience](#7-mobile-experience)
8. [Audio](#8-audio)
9. [Error Handling](#9-error-handling)
10. [Data Persistence](#10-data-persistence)

---

## 1. Anonymous Identity

### AC-ID-001: Anonymous player ID is generated on first visit
**Given**: Player opens the chess clock for the first time (no localStorage data)
**When**: The lobby page loads
**Then**: A unique UUID (v4) is generated and stored in localStorage as `playerId`

### AC-ID-002: Player ID persists across page reloads
**Given**: Player has a `playerId` in localStorage
**When**: Player reloads the page or opens a new browser tab
**Then**: The same `playerId` is retrieved from localStorage and used

### AC-ID-003: Player name defaults to "Anonymous"
**Given**: Player has no name set in localStorage
**When**: Player joins a room or creates a game
**Then**: The player name displays as "Anonymous"

### AC-ID-004: Player can set a display name
**Given**: Player is on the lobby page
**When**: Player enters a name in the settings/name field and confirms
**Then**: The name is saved to localStorage and used in future games

---

## 2. Time Control Selection

### AC-TC-001: All preset time controls are displayed
**Given**: Player is on the lobby page
**When**: The page loads
**Then**: All 8 preset time controls are shown: 1+0, 3+0, 5+0, 5+3, 10+0, 15+10, 30+0, 30+20

### AC-TC-002: Selecting a time control highlights it
**Given**: Player is on the lobby page with no time control selected
**When**: Player clicks on a time control preset (e.g., "5+3")
**Then**: That preset is highlighted with `--accent-primary` border, and "Start Local Game" button becomes enabled

### AC-TC-003: Custom time control opens a builder modal
**Given**: Player is on the lobby page
**When**: Player clicks the "Custom" button
**Then**: A modal opens with inputs for minutes and increment (seconds)

### AC-TC-004: Custom time control values are validated
**Given**: Player is in the custom time control builder modal
**When**: Player enters invalid values (e.g., negative minutes, increment > 60s)
**Then**: Validation errors appear and the submit button is disabled

### AC-TC-005: Custom time control starts game with specified values
**Given**: Player entered "7" minutes and "5" seconds increment in the custom builder
**When**: Player clicks "Start" in the custom builder
**Then**: A local clock game starts with initial time 7:00 and increment 5s per move

---

## 3. Room Management

### AC-ROOM-001: Player can create a public room
**Given**: Player is on the lobby page
**When**: Player clicks "Create Room" and enters a room name
**Then**: A new public room is created in MongoDB, and the player is redirected to `/clock/{roomCode}`

### AC-ROOM-002: Room name is required
**Given**: Player clicks "Create Room" but leaves the room name empty
**When**: Player clicks the create button
**Then**: An error message "Room name is required" appears, and no room is created

### AC-ROOM-003: Room code is 6 alphanumeric characters
**Given**: Player creates a new room
**When**: The room is created successfully
**Then**: The room code is exactly 6 uppercase alphanumeric characters (e.g., "ABC123")

### AC-ROOM-004: Public rooms appear in room list
**Given**: Player 1 creates a public room named "Test Room"
**When**: Other players view the lobby page
**Then**: "Test Room" appears in the public rooms list with its time control and status

### AC-ROOM-005: Private rooms do NOT appear in public list
**Given**: Player creates a room with "Private" checked
**When**: Other players view the public room list
**Then**: The private room is not visible in the list

### AC-ROOM-006: Player can join room via 6-char code
**Given**: Player has a room code "XYZ789"
**When**: Player enters "XYZ789" in the code input and clicks Join
**Then**: Player joins the room and navigates to `/clock/XYZ789`

### AC-ROOM-007: Invalid room code shows error
**Given**: Player enters a room code that does not exist
**When**: Player clicks Join
**Then**: An error toast "Room not found" appears, and the player stays on the lobby

### AC-ROOM-008: Room full rejection
**Given**: A room already has 2 players
**When**: A third player tries to join via code
**Then**: An error message "Room is full" appears

### AC-ROOM-009: Room shows shareable link
**Given**: Player is in a waiting room
**When**: The room page loads
**Then**: A "Share" button is visible that copies the room URL to clipboard

---

## 4. Local Clock Gameplay

### AC-CLOCK-001: Local game starts with full time for both players
**Given**: Player selects "5+3" time control and clicks "Start Local Game"
**When**: The clock game page loads
**Then**: Both clocks show "05:00" (5 minutes) and the status is "WAITING"

### AC-CLOCK-002: Tap on bottom zone starts WHITE clock
**Given**: Clock is in WAITING state
**When**: Player taps the bottom zone (WHITE)
**Then**: WHITE clock starts running, bottom zone shows active glow, top zone is inactive

### AC-CLOCK-003: Tap on top zone switches to BLACK clock
**Given**: WHITE clock is running
**When**: Player taps the top zone (BLACK)
**Then**: WHITE clock stops, BLACK clock starts, move count increments, active glow moves to top zone

### AC-CLOCK-004: Tap on same zone while running does nothing
**Given**: WHITE clock is running
**When**: Player taps the WHITE zone again
**Then**: No change — clock continues running, move count unchanged

### AC-CLOCK-005: Increment is added after each switch
**Given**: Time control is 5+3 (Fischer), WHITE clock is at 04:50
**When**: Player taps BLACK zone
**Then**: WHITE clock stops at 04:50, BLACK clock starts at 05:00 (no increment yet). When BLACK is tapped, WHITE starts at 04:53 (03 + increment).

### AC-CLOCK-006: Pause button stops the running clock
**Given**: Clock is in RUNNING state with WHITE running
**When**: Player clicks the Pause button
**Then**: WHITE clock stops, status changes to "PAUSED", Pause button becomes "Resume"

### AC-CLOCK-007: Resume button continues the clock
**Given**: Clock is PAUSED with WHITE having 04:50 remaining
**When**: Player clicks Resume
**Then**: WHITE clock continues from 04:50, status changes to "RUNNING"

### AC-CLOCK-008: Reset returns clocks to initial time
**Given**: Clock is in any state (RUNNING, PAUSED, or FINISHED)
**When**: Player clicks Reset and confirms
**Then**: Both clocks reset to initial time, status returns to WAITING, move count resets to 0

### AC-CLOCK-009: Warning state at 30 seconds
**Given**: WHITE clock is running and reaches 00:30
**When**: The clock passes below 30 seconds
**Then**: Timer text turns orange (`--timer-warning`)

### AC-CLOCK-010: Critical state at 10 seconds
**Given**: WHITE clock is running and reaches 00:10
**When**: The clock passes below 10 seconds
**Then**: Timer text turns red, pulses animation begins, warning beep plays

### AC-CLOCK-011: Clock reaches zero triggers flag
**Given**: BLACK clock is at 00:03 and is the active player
**When**: BLACK time reaches 00:00
**Then**: Game status changes to FINISHED, WHITE is declared winner, result overlay appears

### AC-CLOCK-012: Result overlay shows winner and final times
**Given**: Game has ended (flag or resign)
**When**: The result overlay appears
**Then**: It shows "White wins on time" (or Black), final times (e.g., "02:15 vs 00:00"), and buttons for Rematch / Exit to Lobby

### AC-CLOCK-013: Rematch resets and starts new game
**Given**: Game has ended and result overlay is shown
**When**: Player clicks "Rematch"
**Then**: Both clocks reset to initial time, status = WAITING, overlay closes, move count = 0

### AC-CLOCK-014: Move counter increments on each switch
**Given**: Current move count is 5
**When**: A player taps to switch clocks
**Then**: Move count updates to 6 and "Move 7" badge is displayed

---

## 5. Online Clock Gameplay

### AC-ONLINE-001: WebSocket connects on room page load
**Given**: Player navigates to `/clock/{roomCode}`
**When**: The page loads
**Then**: A WebSocket connection is established to `wss://{api}/ws/clock/{roomCode}`

### AC-ONLINE-002: Room shows both players when joined
**Given**: Two players are in the same room
**When**: The room page loads for either player
**Then**: Both player names appear on their respective zones (White zone / Black zone)

### AC-ONLINE-003: Tap sends SWITCH via WebSocket
**Given**: Player 1 taps their zone in an online game
**When**: The tap occurs
**Then**: A WebSocket message `{ type: "SWITCH", playerId, timestamp }` is sent to the server

### AC-ONLINE-004: CLOCK_UPDATE from server updates both clients
**Given**: Player 1 taps their zone (WHITE)
**When**: The server validates and broadcasts CLOCK_UPDATE
**Then**: Both Player 1 and Player 2 see the same clock state (WHITE stopped, BLACK running)

### AC-ONLINE-005: Disconnection shows reconnecting banner
**Given**: Player is in an online game and WebSocket disconnects
**When**: The connection is lost
**Then**: A banner "Reconnecting..." appears and polling fallback activates (GET /api/games/{id} every 2s)

### AC-ONLINE-006: Reconnect syncs full clock state
**Given**: Player's WebSocket disconnected and reconnected
**When**: The reconnection completes
**Then**: Server sends SYNC_RESPONSE with current clock state, client renders matching state

### AC-ONLINE-007: Player joining shows notification
**Given**: Player is in a waiting room
**When**: Another player joins the room
**Then**: A toast notification "Huy has joined" appears, and the second player's zone becomes active

### AC-ONLINE-008: Player leaving shows notification
**Given**: Two players are in a game
**When**: One player disconnects or closes their tab
**Then**: The other player sees a toast "Opponent has left", and a "Opponent disconnected" banner

### AC-ONLINE-009: GAME_OVER is broadcast to all clients
**Given**: Server flags a player (time reaches 0)
**When**: The flag is processed
**Then**: Server broadcasts GAME_OVER to all clients in the room, result overlay shown on all screens

---

## 6. Tournament Mode

### AC-TOURN-001: Tournament creation requires name and time control
**Given**: Organizer navigates to tournament creation
**When**: Organizer submits without entering a name or selecting a time control
**Then**: Validation errors appear for required fields

### AC-TOURN-002: Players can register for tournament
**Given**: Tournament is in "REGISTRATION" status
**When**: Player clicks "Register" and enters their name
**Then**: Player appears in the players list with status "Registered"

### AC-TOURN-003: Organizer can start tournament
**Given**: Tournament has at least 2 registered players
**When**: Organizer clicks "Start Tournament"
**Then**: Round 1 pairings are generated, tournament status changes to "IN_PROGRESS", all players see the pairings

### AC-TOURN-004: Swiss pairing avoids repeat matchups
**Given**: Tournament is in round 2
**When**: Round 2 pairings are generated
**Then**: No player is paired with the same opponent from a previous round

### AC-TOURN-005: Clicking "Play" on pairing opens that game
**Given**: Tournament is in progress with round 1 pairings
**When**: Player clicks "Play" on their pairing
**Then**: Player navigates to `/clock/{gameId}` for that specific game

### AC-TOURN-006: Standings update after round completion
**Given**: Round 1 just completed with results
**When**: Results are submitted
**Then**: Standings table updates with new scores, form indicators (+1/-1/=)

### AC-TOURN-007: Organizer can advance to next round
**Given**: All games in the current round are completed
**When**: Organizer clicks "Next Round"
**Then**: Next round pairings are generated and displayed

### AC-TOURN-008: Tournament completes after final round
**Given**: The last scheduled round has been completed
**When**: Results are submitted for all games
**Then**: Tournament status changes to "COMPLETED", final standings displayed with winner highlighted

---

## 7. Mobile Experience

### AC-MOBILE-001: Game playable at 375px viewport width
**Given**: Player opens the chess clock on a phone (375px width)
**When**: Player plays through a full local game
**Then**: No horizontal scrolling is required, all elements fit on screen

### AC-MOBILE-002: Touch targets minimum 48x48px
**Given**: Player is on a mobile device
**When**: Player measures any interactive element (buttons, tap zones)
**Then**: All tap targets are at least 48x48 pixels

### AC-MOBILE-003: Tap zones cover full half of screen
**Given**: Player is on a mobile device in portrait mode
**When**: Player looks at the clock game screen
**Then**: The BLACK zone occupies roughly the top 50% and WHITE zone the bottom 50%

### AC-MOBILE-004: Timer digits are legible on mobile
**Given**: Player is on a 375px mobile screen
**When**: The clock game loads
**Then**: Timer digits are at least 48px tall and easily readable

### AC-MOBILE-005: Keyboard shortcuts work but are not required
**Given**: Player is on a desktop browser
**When**: Player presses Space to switch clocks
**Then**: Same behavior as tapping the active zone

---

## 8. Audio

### AC-AUDIO-001: Sound toggle persists across sessions
**Given**: Player turns sound off in one session
**When**: Player returns to the game in a new session
**Then**: Sound remains disabled (preference stored in localStorage)

### AC-AUDIO-002: Clock switch plays beep
**Given**: Sound is enabled
**When**: A player taps to switch clocks
**Then**: A short beep sound plays

### AC-AUDIO-003: Warning beep at 10 seconds
**Given**: Sound is enabled and a clock reaches 10 seconds
**When**: The clock ticks below 10 seconds
**Then**: A warning beep plays every second until 0 or switch

### AC-AUDIO-004: Flag sound on time expire
**Given**: Sound is enabled and a clock reaches 0
**When**: The flag occurs
**Then**: A distinct "time's up" sound plays

### AC-AUDIO-005: Sound does not play when muted
**Given**: Player has turned sound off
**When**: Any clock event occurs (switch, warning, flag)
**Then**: No audio plays

---

## 9. Error Handling

### AC-ERROR-001: Network error shows retry option
**Given**: Player loses internet connection during a game
**When**: An API call fails due to network error
**Then**: A message "Connection lost. Check your internet and try again" appears with a Retry button

### AC-ERROR-002: Invalid room code shows appropriate message
**Given**: Player opens a link to a non-existent room
**When**: The system tries to load the room
**Then**: Message "Room not found or has expired" appears with an option to return to lobby

### AC-ERROR-003: Room full rejection
**Given**: A room already has 2 players
**When**: A third player tries to join via link
**Then**: Message "Room is full" appears, player is redirected to lobby

### AC-ERROR-004: Loading states display during async operations
**Given**: Player creates a room or joins a game
**When**: The request is in flight
**Then**: A loading spinner or "Loading..." indicator is displayed

### AC-ERROR-005: WebSocket reconnect with exponential backoff
**Given**: WebSocket disconnects
**When**: The client attempts to reconnect
**Then**: It retries after 1s, then 2s, then 4s, 8s... up to 30s max

### AC-ERROR-006: Double-tap debouncing
**Given**: Player rapidly taps the same zone multiple times
**When**: Two taps occur within 100ms
**Then**: Only the first tap is processed, subsequent taps are ignored

---

## 10. Data Persistence

### AC-PERSIST-001: Clock state persists to MongoDB every 5 seconds
**Given**: An online game is in RUNNING state
**When**: 5 seconds have passed since the last save
**Then**: The current clock state (times, active player, move count) is saved to MongoDB

### AC-PERSIST-002: Game state survives page refresh
**Given**: A game is in progress (online)
**When**: Player refreshes the page
**Then**: The current game state is restored from MongoDB and displayed correctly

### AC-PERSIST-003: Match history records completed games
**Given**: A game ends
**When**: The game reaches FINISHED state
**Then**: The game record (time control, players, result, duration, final times) is saved to MongoDB

### AC-PERSIST-004: Local game history in localStorage
**Given**: Player completes a local game
**When**: The result overlay is shown
**Then**: The game result is saved to localStorage under `matchHistory`

### AC-PERSIST-005: TTL auto-deletes old games
**Given**: A game finished 91 days ago
**When**: The MongoDB TTL index runs
**Then**: The game document is automatically deleted

---

## AC Summary

| AC ID | Feature | Priority | Tested |
|-------|---------|----------|--------|
| AC-ID-001 | Anonymous ID generation | Must Have | ❌ |
| AC-ID-002 | Player ID persists | Must Have | ❌ |
| AC-ID-003 | Default name "Anonymous" | Must Have | ❌ |
| AC-ID-004 | Player name setting | Should Have | ❌ |
| AC-TC-001 | Preset TCs displayed | Must Have | ❌ |
| AC-TC-002 | TC selection highlights | Must Have | ❌ |
| AC-TC-003 | Custom TC builder modal | Should Have | ❌ |
| AC-TC-004 | Custom TC validation | Should Have | ❌ |
| AC-TC-005 | Custom TC starts game | Should Have | ❌ |
| AC-ROOM-001 | Create public room | Must Have | ❌ |
| AC-ROOM-002 | Room name required | Must Have | ❌ |
| AC-ROOM-003 | Room code 6 chars | Must Have | ❌ |
| AC-ROOM-004 | Public rooms in list | Must Have | ❌ |
| AC-ROOM-005 | Private rooms hidden | Must Have | ❌ |
| AC-ROOM-006 | Join via code | Must Have | ❌ |
| AC-ROOM-007 | Invalid code error | Must Have | ❌ |
| AC-ROOM-008 | Room full error | Must Have | ❌ |
| AC-ROOM-009 | Share button | Should Have | ❌ |
| AC-CLOCK-001 | Initial clock state | Must Have | ❌ |
| AC-CLOCK-002 | Start WHITE clock | Must Have | ❌ |
| AC-CLOCK-003 | Switch to BLACK | Must Have | ❌ |
| AC-CLOCK-004 | Same zone ignored | Must Have | ❌ |
| AC-CLOCK-005 | Increment applied | Must Have | ❌ |
| AC-CLOCK-006 | Pause works | Must Have | ❌ |
| AC-CLOCK-007 | Resume works | Must Have | ❌ |
| AC-CLOCK-008 | Reset works | Must Have | ❌ |
| AC-CLOCK-009 | Warning at 30s | Must Have | ❌ |
| AC-CLOCK-010 | Critical at 10s | Must Have | ❌ |
| AC-CLOCK-011 | Flag triggers game over | Must Have | ❌ |
| AC-CLOCK-012 | Result overlay | Must Have | ❌ |
| AC-CLOCK-013 | Rematch | Should Have | ❌ |
| AC-CLOCK-014 | Move counter | Must Have | ❌ |
| AC-ONLINE-001 | WebSocket connect | Must Have | ❌ |
| AC-ONLINE-002 | Both players shown | Must Have | ❌ |
| AC-ONLINE-003 | SWITCH via WS | Must Have | ❌ |
| AC-ONLINE-004 | CLOCK_UPDATE broadcast | Must Have | ❌ |
| AC-ONLINE-005 | Disconnect banner | Must Have | ❌ |
| AC-ONLINE-006 | Reconnect sync | Must Have | ❌ |
| AC-ONLINE-007 | Player joined toast | Should Have | ❌ |
| AC-ONLINE-008 | Player left toast | Should Have | ❌ |
| AC-ONLINE-009 | GAME_OVER broadcast | Must Have | ❌ |
| AC-TOURN-001 | Tournament creation validation | Must Have | ❌ |
| AC-TOURN-002 | Player registration | Must Have | ❌ |
| AC-TOURN-003 | Start tournament | Must Have | ❌ |
| AC-TOURN-004 | Swiss no repeat | Must Have | ❌ |
| AC-TOURN-005 | Play button links to game | Must Have | ❌ |
| AC-TOURN-006 | Standings update | Must Have | ❌ |
| AC-TOURN-007 | Next round | Must Have | ❌ |
| AC-TOURN-008 | Tournament complete | Must Have | ❌ |
| AC-MOBILE-001 | 375px playable | Must Have | ❌ |
| AC-MOBILE-002 | 48px tap targets | Must Have | ❌ |
| AC-MOBILE-003 | Full-half zones | Must Have | ❌ |
| AC-MOBILE-004 | Legible digits | Must Have | ❌ |
| AC-MOBILE-005 | Keyboard shortcuts | Should Have | ❌ |
| AC-AUDIO-001 | Sound persists | Must Have | ❌ |
| AC-AUDIO-002 | Switch beep | Must Have | ❌ |
| AC-AUDIO-003 | Warning beep | Must Have | ❌ |
| AC-AUDIO-004 | Flag sound | Must Have | ❌ |
| AC-AUDIO-005 | Mute silences all | Must Have | ❌ |
| AC-ERROR-001 | Network error | Must Have | ❌ |
| AC-ERROR-002 | Invalid room | Must Have | ❌ |
| AC-ERROR-003 | Room full | Must Have | ❌ |
| AC-ERROR-004 | Loading states | Must Have | ❌ |
| AC-ERROR-005 | WS backoff | Must Have | ❌ |
| AC-ERROR-006 | Debounce | Must Have | ❌ |
| AC-PERSIST-001 | Save every 5s | Must Have | ❌ |
| AC-PERSIST-002 | Refresh survival | Must Have | ❌ |
| AC-PERSIST-003 | Match history | Should Have | ❌ |
| AC-PERSIST-004 | localStorage history | Should Have | ❌ |
| AC-PERSIST-005 | TTL auto-delete | Must Have | ❌ |

## Notes

- Clock precision: server-authoritative time with client-side interpolation. Client drift must be < 100ms over 10 minutes.
- Tournament Swiss pairing: using Dutch pairing algorithm for color balancing.
- MongoDB connection: direct connection to 10.60.184.61:27017 (no Atlas proxy needed since it's a private IP).
