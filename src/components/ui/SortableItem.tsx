import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '../../lib/utils';
import { type ReactNode, type HTMLAttributes } from 'react';

interface SortableItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
    id: string | number;
    children: ReactNode;
}

export function SortableItem({ id, children, className, ...props }: SortableItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : 'auto',
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className={cn('touch-none', className)} {...props}>
            {children}
        </div>
    );
}
