import React from 'react';
import { useRoomAssignment } from '../context/RoomAssignmentContext';
import { cn } from '../lib/utils';
import { Card } from './ui/Card';

export function RoomSelector() {
    const { rooms, toggleRoomActive } = useRoomAssignment();

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-800">Select Active Rooms</h2>
            <Card className="p-4 bg-white/50 backdrop-blur-sm">
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {rooms.map((room) => (
                        <button
                            key={room.number}
                            onClick={() => toggleRoomActive(room.number)}
                            className={cn(
                                "relative flex items-center justify-center h-12 rounded-md font-medium transition-all duration-200 border-2 select-none",
                                room.isActive
                                    ? "border-teal-500 bg-teal-50 text-teal-700 shadow-sm scale-105"
                                    : "border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600 bg-white"
                            )}
                        >
                            {room.number}
                            {room.isActive && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-teal-500 rounded-full animate-in fade-in zoom-in duration-200" />
                            )}
                        </button>
                    ))}
                </div>
            </Card>
            <div className="text-xs text-slate-400 px-1">
                Click to mark rooms as active/available.
            </div>
        </div>
    );
}
