# Cube Solving App Design Guidelines

## Design Approach: Utility-First with Gaming Elements

**Framework**: Inspired by competitive platforms like Chess.com's multiplayer rooms and Monkeytype's minimalist timing interface. Clean, distraction-free design that prioritizes functionality while incorporating modern gaming UI elements for the Aura system.

**Core Principle**: Timer-first interface with instant accessibility to core features.

---

## Layout System

**Spacing Scale**: Tailwind units of 2, 4, 6, and 8 for consistent rhythm (p-4, gap-6, m-8)

**Primary Layout Structure**:
- Main timer view: Centered, dominant focal point
- Side panel (collapsible): Leaderboard/Room participants (w-80)
- Top nav bar: Compact utility navigation (h-16)
- Bottom stats bar: Session statistics (h-20)

**Viewport Strategy**: App fills viewport (h-screen) with fixed navigation and scrollable leaderboard panel

---

## Typography Hierarchy

**Font Selection**: 
- Primary: Inter (UI elements, body text)
- Display: JetBrains Mono (timer, statistics)

**Type Scale**:
- Timer Display: 8xl-9xl weight-bold (massive, monospace)
- Aura Points: 2xl-3xl weight-semibold
- Username/Rankings: base-lg weight-medium
- Labels/Meta: sm-xs weight-normal
- Room codes: lg monospace weight-medium

---

## Component Library

### Timer Component (Hero Element)
- Massive centered timer display with hold-to-start interaction
- Visual countdown ring/progress indicator during hold (3-second threshold)
- State indicators: "Ready" | "Holding..." | "GO!" | "Running" | "Stopped"
- Scramble display above timer (text-lg, monospace)
- Session average/best time below timer (text-sm)

### Room Synchronization Panel
- Live participant list with real-time solve status
- Participant cards showing: Avatar/Initial, Username, Current/Best Time, Status dot (idle/solving/finished)
- Room code display with copy button
- Join/Leave room controls
- Real-time solve indicators (pulsing animation when someone is solving)

### Leaderboard Component
- Scrollable ranked list (grid layout)
- Each entry: Rank badge, Username, Aura points (highlighted), Best time
- Top 3 get distinctive visual treatment (podium concept)
- "Your rank" highlighted and always visible (sticky or highlighted)
- Filter options: Daily/Weekly/All-time

### Aura Points System Display
- Prominent Aura counter for current user (top-right of nav)
- Point gain animations (+50 Aura) when completing solves
- Visual tier indicators (Bronze/Silver/Gold badges based on Aura thresholds)
- Aura breakdown tooltip: How points are earned

### Statistics Dashboard (Bottom Bar)
- Session stats: Solves count, Average, Best, Worst
- Compact card layout (grid-cols-4)
- Graph/trend indicator for session performance

### Navigation Bar
- Logo/Title: "CubeSync" or app name (left)
- Mode switcher: Solo/Multiplayer (center pills)
- Aura display + user menu (right)
- Settings icon (right)

---

## Interaction Patterns

**Hold-to-Start Timer**:
- Press and hold space/screen for 3 seconds
- Visual feedback: Fill animation or countdown
- Release to start timer
- Stop on any key/tap when running

**Real-time Sync Indicators**:
- Presence dots (green=active, yellow=idle)
- Live update animations when participants finish
- Confetti/celebration for personal bests in multiplayer

**Leaderboard Updates**:
- Smooth rank transitions (slide animations)
- Highlight new entries briefly
- Auto-refresh every 30 seconds

---

## Images

**No Hero Image Required**: This is a utility-first application where the timer interface itself is the primary visual element. The UI should load directly into the functional view.

**Supporting Visuals**:
- User avatars (circular, 40px) in participant lists and leaderboard
- Rank badges/icons (SVG, medal designs for top positions)
- Aura tier badges (trophy/star iconography)
- Empty state illustrations for leaderboard and rooms (simple, line-art style)

**Icon Library**: Heroicons (for UI controls, navigation, status indicators)

---

## Visual Treatments

**Timer States**:
- Default: Neutral treatment
- Holding: Gradual fill effect, pulsing glow
- Running: High contrast, maximum readability
- Completed: Brief success state before reset

**Leaderboard Polish**:
- Subtle row hover states
- Rank change indicators (↑↓ arrows)
- Podium positions (1-3) get accent treatment
- Divider lines between groups (top 10, top 50, etc.)

**Room Participant Cards**:
- Card elevation on active solvers
- Pulse animation when someone starts
- Success flash when someone finishes
- Compact grid layout (2 columns on desktop, 1 on mobile)

---

## Responsive Breakpoints

**Desktop (lg+)**: Side-by-side timer + leaderboard panel
**Tablet (md)**: Collapsible leaderboard drawer
**Mobile**: Full-screen timer, bottom sheet for leaderboard/rooms