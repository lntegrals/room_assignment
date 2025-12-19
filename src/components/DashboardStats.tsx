import React from 'react';
import { useRoomAssignment } from '../context/RoomAssignmentContext';
import { Card } from './ui/Card';

export function DashboardStats() {
    const { getStats } = useRoomAssignment();
    const { selected, assigned, left } = getStats();

    return (
        <div className="grid grid-cols-3 gap-4">
            <StatsCard label="Selected" value={selected} color="text-slate-600" />
            <StatsCard label="Assigned" value={assigned} color="text-teal-600" />
            <StatsCard label="To Assign" value={left} color="text-amber-600" />
        </div>
    );
}

function StatsCard({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <Card className="p-4 flex flex-col items-center justify-center bg-white shadow-sm border-slate-100">
            <span className={`text-3xl font-bold ${color}`}>{value}</span>
            <span className="text-sm font-medium text-slate-400 uppercase tracking-wide">{label}</span>
        </Card>
    );
}
