# SpeedCube.io

## Overview

SpeedCube.io is a real-time multiplayer Rubik's cube solving competition platform. Users can create or join rooms, compete with synchronized scrambles, and track solve times with a professional stopwatch interface. The app features WebSocket-based real-time updates, a cube state visualization system, and celebration effects for completed solves.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with custom Replit plugins for development

**Key Design Decisions**:
- Timer-first interface prioritizing instant accessibility to core features
- Utility-first design with gaming elements inspired by Chess.com and Monkeytype
- Monospace fonts (Space Mono) for timer display, Inter for UI elements
- Dark theme with green primary color for "Ready" states and orange/yellow for "Solving" states

### Backend Architecture
- **Runtime**: Node.js with Express
- **Real-time Communication**: WebSocket (ws library) for multiplayer synchronization
- **API Style**: Minimal REST endpoints; primarily WebSocket-based communication
- **Build**: esbuild for server bundling, Vite for client

**Key Design Decisions**:
- Room state is ephemeral (in-memory) rather than persisted to database
- WebSocket handles all game state synchronization (join, ready, solve, finish)
- Scrambles generated server-side to ensure fairness across all participants

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Database Config**: `drizzle.config.ts` using `DATABASE_URL` environment variable

**Note**: While the database schema exists for users with aura points, the current implementation uses in-memory storage for room state since rooms are transient multiplayer sessions.

### Room/Game State Model
- Rooms identified by 6-character codes
- Player states: idle → ready → solving → finished
- Room states: waiting → inspection → solving → finished
- Each room has a synchronized scramble shared across all players

### WebSocket Message Protocol
Defined in `shared/schema.ts`:
- Client→Server: JOIN, START_INSPECTION, START_SOLVE, FINISH_SOLVE
- Server→Client: ROOM_UPDATE, ERROR

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Full suite of accessible primitives (dialog, dropdown, tabs, etc.)
- **shadcn/ui**: Pre-styled component library built on Radix
- **Lucide React**: Icon library
- **canvas-confetti**: Celebration effects on solve completion

### Database & Session
- **PostgreSQL**: Primary database (via `DATABASE_URL`)
- **Drizzle ORM**: Type-safe database queries and migrations
- **connect-pg-simple**: PostgreSQL session store for Express

### Real-time Communication
- **ws**: WebSocket server implementation
- WebSocket connects to: `${protocol}//${window.location.host}/ws`

### Build & Development
- **Vite**: Frontend development server and bundler
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development

### Validation
- **Zod**: Schema validation for API inputs and WebSocket messages
- **drizzle-zod**: Generate Zod schemas from Drizzle tables