import { useRoomAssignment } from '../context/RoomAssignmentContext';
import { Card } from './ui/Card';
import { X, GripVertical } from 'lucide-react';
import { DroppablePTColumn } from './DroppablePTColumn';
import { DraggableAssignmentCard } from './ui/DraggableAssignmentCard';

export function PTColumns() {
    const { rooms, unassignRoom, activePTs } = useRoomAssignment();

    // Calculate Load Balancing
    const counts = activePTs.map(pt => rooms.filter(r => r.assignedTo === pt).length);
    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);
    // If all are equal, neutral. If difference > 0, show colors.
    const showColors = maxCount > minCount;

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 flex justify-between items-center">
                <span>Assignments & Workload</span>
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">Drag between columns or back to list</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
                {activePTs.map((ptName) => {
                    const assignedRooms = rooms.filter(r => r.assignedTo === ptName);
                    const count = assignedRooms.length;

                    let status: 'low' | 'high' | 'neutral' = 'neutral';
                    if (showColors) {
                        if (count === minCount) status = 'low';
                        else if (count === maxCount) status = 'high';
                    }

                    return (
                        <DroppablePTColumn key={ptName} ptName={ptName} count={count} colorStatus={status}>
                            {assignedRooms.map((room) => (
                                <DraggableAssignmentCard key={room.number} id={`room-${room.number}`} roomNumber={room.number}>
                                    <Card
                                        className="p-3 flex items-center justify-between group hover:border-red-200 hover:shadow-sm transition-all bg-white cursor-grab active:cursor-grabbing"
                                    >
                                        <div className="flex items-center gap-2">
                                            <GripVertical className="w-4 h-4 text-slate-300" />
                                            <span className="font-bold text-slate-800">Room {room.number}</span>
                                        </div>
                                        <button
                                            onClick={() => unassignRoom(room.number)}
                                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                                            aria-label="Unassign"
                                            onPointerDown={(e) => e.stopPropagation()}
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </Card>
                                </DraggableAssignmentCard>
                            ))}
                        </DroppablePTColumn>
                    );
                })}
            </div>
        </div>
    );
}
