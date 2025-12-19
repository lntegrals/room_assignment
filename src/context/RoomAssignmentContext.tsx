import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type PTName = 'Melissa' | 'Janet' | 'Sharon' | 'Scott' | 'Amy' | 'Nick';
export const PT_NAMES: PTName[] = ['Melissa', 'Janet', 'Sharon', 'Scott', 'Amy', 'Nick'];

export interface Room {
    number: number;
    isActive: boolean;
    assignedTo: PTName | null;
}

interface RoomAssignmentContextType {
    rooms: Room[];
    toggleRoomActive: (roomNumber: number) => void;
    assignRoom: (roomNumber: number, pt: PTName) => void;
    unassignRoom: (roomNumber: number) => void;
    getStats: () => { selected: number; assigned: number; left: number };
    resetAll: () => void;
}

const RoomAssignmentContext = createContext<RoomAssignmentContextType | undefined>(undefined);

// Generate initial even rooms 10-42
const INITIAL_ROOMS: Room[] = Array.from({ length: 17 }, (_, i) => {
    const num = 10 + i * 2;
    return { number: num, isActive: false, assignedTo: null };
});

export function RoomAssignmentProvider({ children }: { children: ReactNode }) {
    const [rooms, setRooms] = useState<Room[]>(() => {
        // Try to load from local storage
        const saved = localStorage.getItem('room-assignments-mvp');
        if (saved) {
            return JSON.parse(saved);
        }
        return INITIAL_ROOMS;
    });

    useEffect(() => {
        localStorage.setItem('room-assignments-mvp', JSON.stringify(rooms));
    }, [rooms]);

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
        <RoomAssignmentContext.Provider value={{ rooms, toggleRoomActive, assignRoom, unassignRoom, getStats, resetAll }}>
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
