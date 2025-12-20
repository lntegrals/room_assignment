import { useDroppable } from '@dnd-kit/core';
import { cn } from '../lib/utils';

interface PTColumnProps {
    ptName: string;
    count: number;
    colorStatus: 'low' | 'high' | 'neutral';
    children: React.ReactNode;
}

export function DroppablePTColumn({ ptName, count, colorStatus, children }: PTColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: `pt-${ptName}`,
    });

    let headerColor = "bg-slate-200 text-slate-600";
    if (count > 0) {
        if (colorStatus === 'low') headerColor = "bg-emerald-100 text-emerald-800 border-emerald-200";
        if (colorStatus === 'high') headerColor = "bg-rose-100 text-rose-800 border-rose-200";
    }

    return (
        <div ref={setNodeRef} className={cn("flex flex-col space-y-2 rounded-xl p-2 transition-colors", isOver ? "bg-teal-50 ring-2 ring-teal-200" : "")}>
            <div className={cn("flex items-center justify-between px-3 py-2 rounded-lg border transition-colors", headerColor)}>
                <span className="font-semibold">{ptName}</span>
                <span className="font-bold text-sm bg-white/50 px-2 py-0.5 rounded-full">
                    {count}
                </span>
            </div>

            <div className="space-y-2 min-h-[100px] bg-slate-50/50 rounded-lg p-2 border border-slate-100/50">
                {children}
                {count === 0 && (
                    <div className="text-center py-8 text-slate-300 text-xs italic">
                        Empty
                    </div>
                )}
            </div>
        </div>
    );
}
