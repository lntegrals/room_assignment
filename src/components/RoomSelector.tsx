
import { useRoomAssignment } from '../context/RoomAssignmentContext';
import { cn } from '../lib/utils';
import { Card } from './ui/Card';
import {
    DndContext,
    useSensor,
    useSensors,
    type DragEndEvent,
    PointerSensor,
    TouchSensor,
    useDraggable
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

function DraggableRoom({ room }: { room: any }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: room.number, // Ensure ID is string or number
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        left: room.position?.x ?? 0,
        top: room.position?.y ?? 0,
        zIndex: isDragging ? 100 : 1,
        // Make it absolute positioning relative to the parent
        position: 'absolute' as const,
    };

    const { toggleRoomActive } = useRoomAssignment();

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className="touch-none"
        >
            <button
                onClick={(e) => {
                    // Prevent drag vs click issues? 
                    // Dnd-kit usually handles this; if not dragging, click fires.
                    toggleRoomActive(room.number);
                }}
                className={cn(
                    "w-16 h-16 flex items-center justify-center rounded-lg font-bold text-lg transition-all duration-200 border-2 shadow-sm select-none",
                    room.isActive
                        ? "border-teal-500 bg-teal-500 text-white shadow-teal-200"
                        : "border-slate-300 bg-white text-slate-500 hover:border-slate-400"
                )}
            >
                {room.number}
            </button>
        </div>
    );
}

export function RoomSelector() {
    const { rooms, updateRoomPosition } = useRoomAssignment();

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Prevent accidental drags when clicking
            },
        }),
        useSensor(TouchSensor)
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, delta } = event;
        const room = rooms.find(r => r.number === Number(active.id));

        if (room) {
            const currentX = room.position?.x ?? 0;
            const currentY = room.position?.y ?? 0;

            // Ensure we stay within positive bounds approx
            const newX = Math.max(0, currentX + delta.x);
            const newY = Math.max(0, currentY + delta.y);

            updateRoomPosition(room.number, { x: newX, y: newY });
        }
    };

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-800 flex justify-between items-center">
                <span>Room Map Layout</span>
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">Drag to Arrange</span>
            </h2>
            <Card className="relative h-[600px] w-full bg-slate-100 overflow-hidden border-slate-200 shadow-inner">
                {/* Grid Background */}
                <div className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                        backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}
                ></div>

                <div className="relative w-full h-full">
                    <DndContext
                        sensors={sensors}
                        onDragEnd={handleDragEnd}
                    >
                        {rooms.map((room) => (
                            <DraggableRoom key={room.number} room={room} />
                        ))}
                    </DndContext>
                </div>
            </Card>
            <div className="text-xs text-slate-400 px-1 flex justify-between">
                <span>Drag rooms to match your floor plan.</span>
                <span>Click to activate.</span>
            </div>
        </div>
    );
}
