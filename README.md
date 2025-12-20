# Room Assignment Scheduler V2

A React + Tailwind CSS application for managing Physical Therapy room assignments.

## Features
- **Room Selection**: Interactive grid to mark rooms (10-42) as active.
- **Drag & Drop**: Reorder rooms in the selector to your preference.
- **Assignment**: Assign active rooms to 12 different PTs.
- **Visualization**: Column-based view of current assignments per PT.
- **Print Schedule**: Dedicated printable view for daily schedules.
- **Stats**: Real-time counters for selected, assigned, and remaining rooms.

## Tech Stack
- React 19 (Vite)
- TypeScript
- Tailwind CSS v3
- Lucide React (Icons)
- @dnd-kit (Drag and Drop)
- React Context (State Management)

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173/room_assignment/](http://localhost:5173/room_assignment/)

3. **Build for Implementation**
   ```bash
   npm run deploy
   ```

## Project Structure
- `src/components`: UI components (RoomSelector, PTColumns, PrintSchedule etc.)
- `src/context`: Global state (RoomAssignmentContext)
- `src/lib`: Utilities (cn, etc.)
