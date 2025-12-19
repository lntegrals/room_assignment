# Room Assignment Scheduler MVP

A React + Tailwind CSS application for managing Physical Therapy room assignments.

## Features
- **Room Selection**: Interactive grid to mark rooms (10-42) as active.
- **Assignment**: Assign active rooms to PTs (Melissa, Janet, Sharon, Scott, Amy, Nick).
- **Visualization**: Column-based view of current assignments per PT.
- **Stats**: Real-time counters for selected, assigned, and remaining rooms.

## Tech Stack
- React 19 (Vite)
- TypeScript
- Tailwind CSS v3
- Lucide React (Icons)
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
   Open [http://localhost:5173](http://localhost:5173) to view assignments.

3. **Build for Production**
   ```bash
   npm run build
   ```

## Project Structure
- `src/components`: UI components (RoomSelector, PTColumns, etc.)
- `src/context`: Global state (RoomAssignmentContext)
- `src/lib`: Utilities (cn, etc.)
