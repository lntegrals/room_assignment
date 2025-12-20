import { useDraggable } from '@dnd-kit/core';
import { cn } from '../../lib/utils';
import { CSS } from '@dnd-kit/utilities';

interface DraggableAssignmentCardProps {
    id: string; // "room-{id}"
    roomNumber: number;
    className?: string;
    children: React.ReactNode;
}

export function DraggableAssignmentCard({ id, roomNumber, className, children }: DraggableAssignmentCardProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: id,
        data: { roomNumber }
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 100 : undefined,
    };

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes} className={cn("touch-none", isDragging ? "opacity-50" : "", className)}>
            {children}
        </div>
    );
}
