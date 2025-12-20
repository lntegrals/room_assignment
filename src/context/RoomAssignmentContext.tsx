import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
// V5 Types
import type { Assignment, RoomEntry } from '../lib/types';

export type PTName = 'Melissa' | 'Janet' | 'Sharon' | 'Scott' | 'Amy' | 'Nick' | 'Ben' | 'Sarah' | 'Mike' | 'Emily' | 'David' | 'Jessica';
export const PT_NAMES: PTName[] = [
    'Melissa', 'Janet', 'Sharon', 'Scott', 'Amy', 'Nick',
    'Ben', 'Sarah', 'Mike', 'Emily', 'David', 'Jessica'
];

export interface Room {
    number: number;
    isActive: boolean;
    assignedTo: PTName | null;
    position?: { x: number; y: number };
    // V5: OCR Metadata
    doctor?: string;
    procedure?: string;
    category?: RoomEntry['category'];
    confidence?: number;
}

interface RoomAssignmentContextType {
    rooms: Room[];
    toggleRoomActive: (roomNumber: number) => void;
    assignRoom: (roomNumber: number, pt: PTName) => void;
    unassignRoom: (roomNumber: number) => void;
    getStats: () => { selected: number; assigned: number; left: number };
    resetAll: () => void;
    clearSchedule: () => void;
    reorderRooms: (activeIdx: number, overIdx: number) => void;
    activePTs: PTName[];
    toggleActivePT: (pt: PTName) => void;
    updateRoomPosition: (roomNumber: number, position: { x: number; y: number }) => void;
    undo: () => void;
    canUndo: boolean;
    applyAutoAssignments: (assignment: Assignment, parsedMetaData: RoomEntry[]) => void;
}

const RoomAssignmentContext = createContext<RoomAssignmentContextType | undefined>(undefined);

// Generate initial even rooms 10-42
const INITIAL_ROOMS: Room[] = Array.from({ length: 17 }, (_, i) => {
    const num = 10 + i * 2;
    // Default grid layout (4 columns)
    const col = i % 4;
    const row = Math.floor(i / 4);
    return {
        number: num,
        isActive: false,
        assignedTo: null,
        position: { x: col * 120 + 20, y: row * 80 + 20 }
    };
});

const INITIAL_ACTIVE_PTS: PTName[] = ['Melissa', 'Janet', 'Sharon', 'Scott'];

export function RoomAssignmentProvider({ children }: { children: ReactNode }) {
    const [rooms, setRooms] = useState<Room[]>(() => {
        // Try to load from local storage
        try {
            const saved = localStorage.getItem('room-assignments-mvp');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error("Failed to parse rooms", e);
        }
        return INITIAL_ROOMS;
    });

    const [history, setHistory] = useState<Room[][]>([]);

    useEffect(() => {
        localStorage.setItem('room-assignments-mvp', JSON.stringify(rooms));
    }, [rooms]);

    // Active PTs state management
    const [activePTs, setActivePTs] = useState<PTName[]>(() => {
        try {
            const saved = localStorage.getItem('active-pts-v3');
            return saved ? JSON.parse(saved) : INITIAL_ACTIVE_PTS;
        } catch (e) {
            console.error("Failed to parse active PTs", e);
            return INITIAL_ACTIVE_PTS;
        }
    });

    useEffect(() => {
        localStorage.setItem('active-pts-v3', JSON.stringify(activePTs));
    }, [activePTs]);

    const addToHistory = () => {
        setHistory(prev => {
            const newHistory = [...prev, rooms];
            if (newHistory.length > 50) newHistory.shift(); // Limit history
            return newHistory;
        });
    };

    const undo = () => {
        setHistory(prev => {
            if (prev.length === 0) return prev;
            const newHistory = [...prev];
            const previousState = newHistory.pop();
            if (previousState) {
                setRooms(previousState);
            }
            return newHistory;
        });
    };

    const toggleActivePT = (pt: PTName) => {
        setActivePTs(prev =>
            prev.includes(pt)
                ? prev.filter(p => p !== pt)
                : [...prev, pt]
        );
    };

    const updateRoomPosition = (roomNumber: number, position: { x: number; y: number }) => {
        setRooms(prev => prev.map(r => r.number === roomNumber ? { ...r, position } : r));
    };

    const toggleRoomActive = (roomNumber: number) => {
        addToHistory();
        setRooms(prev => prev.map(room =>
            room.number === roomNumber
                ? { ...room, isActive: !room.isActive, assignedTo: (!room.isActive ? room.assignedTo : null) }
                : room
        ).map(r => r.number === roomNumber && !r.isActive ? { ...r, assignedTo: null } : r));
    };

    const assignRoom = (roomNumber: number, pt: PTName) => {
        addToHistory();
        setRooms(prev => prev.map(room =>
            room.number === roomNumber ? { ...room, assignedTo: pt } : room
        ));
    };

    const unassignRoom = (roomNumber: number) => {
        addToHistory();
        setRooms(prev => prev.map(room =>
            room.number === roomNumber ? { ...room, assignedTo: null } : room
        ));
    };

    const resetAll = () => {
        if (confirm('Are you sure you want to fully reset everything to default (including map)?')) {
            addToHistory();
            setRooms(INITIAL_ROOMS);
        }
    };

    const clearSchedule = () => {
        if (confirm('Are you sure you want to clear the daily schedule? This keeps your map layout.')) {
            addToHistory();
            setRooms(prev => prev.map(r => ({
                ...r,
                isActive: false,
                assignedTo: null,
                doctor: undefined,
                procedure: undefined,
                category: undefined,
                confidence: undefined
            })));
        }
    };

    const reorderRooms = (activeIdx: number, overIdx: number) => {
        addToHistory();
        setRooms(prev => {
            const newRooms = [...prev];
            const [moved] = newRooms.splice(activeIdx, 1);
            newRooms.splice(overIdx, 0, moved);
            return newRooms;
        });
    };

    // V5: Auto-Assign
    const applyAutoAssignments = (assignment: Assignment, parsedMetaData: RoomEntry[]) => {
        addToHistory();
        setRooms(prev => prev.map(room => {
            const meta = parsedMetaData.find(p => p.room === room.number);

            // Check if this room is assigned to anyone in the new assignment
            let newOwner: PTName | null = null;
            for (const [pt, roomsArr] of Object.entries(assignment)) {
                if (roomsArr.includes(room.number)) {
                    newOwner = pt as PTName;
                    break;
                }
            }

            if (meta) {
                // It was found in OCR
                return {
                    ...room,
                    isActive: true, // It exists on the sheet, so it's active
                    assignedTo: newOwner, // might be null if not assigned
                    doctor: meta.doctor,
                    procedure: meta.procedure,
                    category: meta.category,
                    confidence: meta.confidence
                };
            } else {
                // Not in OCR, deactivate to match the sheet
                return {
                    ...room,
                    isActive: false,
                    assignedTo: null
                };
            }
        }));
    };

    const getStats = () => {
        const active = rooms.filter(r => r.isActive);
        const assigned = active.filter(r => r.assignedTo !== null);
        return {
            selected: active.length,
            assigned: assigned.length,
            left: active.length - assigned.length
        };
    };

    return (
        <RoomAssignmentContext.Provider value={{
            rooms,
            toggleRoomActive,
            assignRoom,
            unassignRoom,
            getStats,
            resetAll,
            clearSchedule,
            reorderRooms,
            activePTs,
            toggleActivePT,
            updateRoomPosition,
            undo,
            canUndo: history.length > 0,
            applyAutoAssignments
        }}>
            {children}
        </RoomAssignmentContext.Provider>
    );
}

export function useRoomAssignment() {
    const context = useContext(RoomAssignmentContext);
    if (context === undefined) {
        throw new Error('useRoomAssignment must be used within a RoomAssignmentProvider');
    }
    return context;
}
