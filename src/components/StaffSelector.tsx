import { useRoomAssignment, PT_NAMES } from '../context/RoomAssignmentContext';
import { cn } from '../lib/utils';
import { Card } from './ui/Card';
import { Users, Check } from 'lucide-react';

export function StaffSelector() {
    const { activePTs, toggleActivePT } = useRoomAssignment();

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                    <Users className="w-5 h-5 text-teal-600" />
                    <span>Working Staff</span>
                </h2>
                <span className="text-sm text-slate-500">{activePTs.length} Active</span>
            </div>

            <Card className="p-4 bg-white/50 backdrop-blur-sm">
                <div className="flex flex-wrap gap-2">
                    {PT_NAMES.map((pt) => {
                        const isActive = activePTs.includes(pt);
                        return (
                            <button
                                key={pt}
                                onClick={() => toggleActivePT(pt)}
                                className={cn(
                                    "px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border flex items-center gap-2",
                                    isActive
                                        ? "bg-teal-100 text-teal-800 border-teal-200 shadow-sm"
                                        : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                                )}
                            >
                                {pt}
                                {isActive && <Check className="w-3 h-3" />}
                            </button>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
}
