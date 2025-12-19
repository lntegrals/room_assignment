import React from 'react';
import { useRoomAssignment, PT_NAMES } from '../context/RoomAssignmentContext';
import { Card } from './ui/Card';
import { X } from 'lucide-react';

export function PTColumns() {
    const { rooms, unassignRoom } = useRoomAssignment();

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-800">Assignments</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
                {PT_NAMES.map((ptName) => {
                    const assignedRooms = rooms.filter(r => r.assignedTo === ptName);

                    return (
                        <div key={ptName} className="flex flex-col space-y-2">
                            <div className="flex items-center justify-between px-1">
                                <span className="font-semibold text-slate-700">{ptName}</span>
                                <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">
                                    {assignedRooms.length}
                                </span>
                            </div>

                            <div className="space-y-2 min-h-[100px] bg-slate-50/50 rounded-lg p-2 border border-slate-100/50">
                                {assignedRooms.map((room) => (
                                    <Card
                                        key={room.number}
                                        className="p-3 flex items-center justify-between group hover:border-red-200 hover:shadow-sm transition-all bg-white"
                                    >
                                        <span className="font-bold text-slate-800">Room {room.number}</span>
                                        <button
                                            onClick={() => unassignRoom(room.number)}
                                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                                            aria-label="Unassign"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </Card>
                                ))}
                                {assignedRooms.length === 0 && (
                                    <div className="text-center py-8 text-slate-300 text-xs italic">
                                        No rooms
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
