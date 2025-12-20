import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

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
}

interface RoomAssignmentContextType {
    rooms: Room[];
    toggleRoomActive: (roomNumber: number) => void;
    assignRoom: (roomNumber: number, pt: PTName) => void;
    unassignRoom: (roomNumber: number) => void;
    getStats: () => { selected: number; assigned: number; left: number };
    resetAll: () => void;
    reorderRooms: (activeIdx: number, overIdx: number) => void;
    activePTs: PTName[];
    toggleActivePT: (pt: PTName) => void;
    updateRoomPosition: (roomNumber: number, position: { x: number; y: number }) => void;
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
        setRooms(prev => prev.map(room =>
            room.number === roomNumber
                ? { ...room, isActive: !room.isActive, assignedTo: (!room.isActive ? room.assignedTo : null) } // optional: clear assignment if deactivated? 
                // Logic: If deactivating, should we keep assignment? 
                // Requirement: "active rooms ... assign them". If inactive, cannot be assigned.
                // Let's clear assignment if deactivated to be safe/logical.
                : room
        ).map(r => r.number === roomNumber && !r.isActive ? { ...r, assignedTo: null } : r));
    };

    const assignRoom = (roomNumber: number, pt: PTName) => {
        setRooms(prev => prev.map(room =>
            room.number === roomNumber ? { ...room, assignedTo: pt } : room
        ));
    };

    const unassignRoom = (roomNumber: number) => {
        setRooms(prev => prev.map(room =>
            room.number === roomNumber ? { ...room, assignedTo: null } : room
        ));
    };

    const resetAll = () => {
        if (confirm('Are you sure you want to reset all data?')) {
            setRooms(INITIAL_ROOMS);
        }
    };

    const reorderRooms = (activeIdx: number, overIdx: number) => {
        setRooms(prev => {
            const newRooms = [...prev];
            const [moved] = newRooms.splice(activeIdx, 1);
            newRooms.splice(overIdx, 0, moved);
            return newRooms;
        });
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
        <RoomAssignmentContext.Provider value={{ rooms, toggleRoomActive, assignRoom, unassignRoom, getStats, resetAll, reorderRooms, activePTs, toggleActivePT, updateRoomPosition }}>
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
