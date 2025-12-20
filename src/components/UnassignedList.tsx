import { useState } from 'react';
import { useRoomAssignment, type PTName } from '../context/RoomAssignmentContext';
import { Card } from './ui/Card';
import { UserCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { useDroppable } from '@dnd-kit/core';
import { DraggableAssignmentCard } from './ui/DraggableAssignmentCard';

export function UnassignedList() {
    const { rooms, assignRoom, activePTs } = useRoomAssignment();
    const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

    const { setNodeRef, isOver } = useDroppable({
        id: 'unassigned-list',
    });

    const unassignedRooms = rooms.filter(r => r.isActive && r.assignedTo === null);

    const handleAssign = (pt: PTName) => {
        if (selectedRoomId) {
            assignRoom(selectedRoomId, pt);
            setSelectedRoomId(null);
        }
    };

    if (unassignedRooms.length === 0) {
        return (
            <div ref={setNodeRef} className={cn("text-center p-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg transition-colors", isOver ? "bg-slate-100 border-slate-400" : "")}>
                All active rooms assigned! (Drag here to unassign)
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                Assign Rooms <span className="text-sm font-normal text-slate-400">({unassignedRooms.length})</span>
            </h2>
            <div ref={setNodeRef} className={cn(
                "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 rounded-xl border-2 border-transparent transition-colors",
                isOver ? "bg-slate-100 border-slate-300" : "bg-transparent"
            )}>
                {unassignedRooms.map((room) => (
                    <DraggableAssignmentCard
                        key={room.number}
                        id={`room-${room.number}`}
                        roomNumber={room.number}
                        className="relative group"
                    >
                        <Card
                            className={cn(
                                "p-4 cursor-pointer transition-all duration-200 hover:shadow-md border-amber-200 bg-amber-50/50 hover:border-amber-400",
                                selectedRoomId === room.number ? "ring-2 ring-amber-500 ring-offset-2" : ""
                            )}
                            onClick={() => setSelectedRoomId(selectedRoomId === room.number ? null : room.number)}
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-2xl font-bold text-amber-900">Room {room.number}</span>
                                <UserCheck className="w-5 h-5 text-amber-400 mb-1" />
                            </div>
                            <div className="text-xs text-amber-700 mt-1">Click/Drag to assign</div>
                        </Card>

                        {/* Popover / Dropdown for CLICK fallback */}
                        {selectedRoomId === room.number && (
                            <div className="absolute top-full left-0 right-0 mt-2 z-10 bg-white rounded-xl shadow-xl border border-slate-100 p-2 animate-in fade-in zoom-in-95 duration-150 w-[200px] md:w-full min-w-[200px]">
                                <div className="text-xs font-semibold text-slate-400 mb-2 px-2 uppercase tracking-wider">Assign to:</div>
                                <div className="grid grid-cols-2 gap-2">
                                    {activePTs.map((pt) => (
                                        <button
                                            key={pt}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAssign(pt);
                                            }}
                                            className="px-3 py-2 text-sm text-center rounded-md bg-slate-50 hover:bg-teal-50 hover:text-teal-700 hover:font-medium transition-colors text-slate-600"
                                        >
                                            {pt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </DraggableAssignmentCard>
                ))}
            </div>
        </div>
    );
}
