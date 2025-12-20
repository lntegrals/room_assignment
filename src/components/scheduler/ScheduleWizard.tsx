import { useState } from 'react';
import { UploadZone } from './UploadZone';
import type { RoomEntry } from '../../lib/types';
import { StaffSelector } from '../StaffSelector';
import { useRoomAssignment } from '../../context/RoomAssignmentContext';
import { autoAssignRooms } from '../../lib/scheduler';
import { ArrowRight, Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface WizardProps {
    onClose: () => void;
}

export function ScheduleWizard({ onClose }: WizardProps) {
    const { activePTs, applyAutoAssignments } = useRoomAssignment();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [parsedRooms, setParsedRooms] = useState<RoomEntry[]>([]);

    const handleParsed = (rooms: RoomEntry[]) => {
        setParsedRooms(rooms);
        setStep(3);
    };

    const handleFinalSchedule = () => {
        const assignment = autoAssignRooms(parsedRooms, activePTs);
        applyAutoAssignments(assignment, parsedRooms);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b flex items-center justify-between bg-slate-50">
                    <h2 className="text-xl font-bold text-slate-800">Auto-Scheduler</h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <h3 className="text-lg font-semibold mb-2">Who is working today?</h3>
                                <p className="text-slate-500 text-sm">Select the PTs available to take assignments.</p>
                            </div>
                            <StaffSelector />
                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={activePTs.length === 0}
                                    className="flex items-center gap-2 bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    Next: Upload Schedule <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <h3 className="text-lg font-semibold mb-2">Scan Printed Schedule</h3>
                                <p className="text-slate-500 text-sm">Take a clear photo of the daily room sheet.</p>
                            </div>
                            <UploadZone onParsed={handleParsed} />
                            <div className="text-center pt-4">
                                <button onClick={() => setStep(1)} className="text-sm text-slate-400 hover:text-slate-600">Back to Staff</button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="text-center">
                                <h3 className="text-lg font-semibold">Confirm Data</h3>
                                <p className="text-slate-500 text-sm">Found {parsedRooms.length} rooms. Review before assigning.</p>
                            </div>

                            <div className="border rounded-lg overflow-hidden max-h-[300px] overflow-y-auto bg-slate-50">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-100 text-slate-500 uppercase text-xs font-semibold sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2">Room</th>
                                            <th className="px-4 py-2">Doctor</th>
                                            <th className="px-4 py-2">Procedure</th>
                                            <th className="px-4 py-2">Category</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {parsedRooms.map((r, i) => (
                                            <tr key={i} className="hover:bg-white">
                                                <td className="px-4 py-2 font-medium">{r.room}</td>
                                                <td className="px-4 py-2">{r.doctor || '-'}</td>
                                                <td className="px-4 py-2 font-mono text-xs text-slate-600">{r.procedure}</td>
                                                <td className="px-4 py-2">
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                                                        r.category === 'spine' ? "bg-purple-100 text-purple-700" :
                                                            (r.category === 'hip' || r.category === 'knee') ? "bg-blue-100 text-blue-700" :
                                                                r.category === 'unknown' ? "bg-slate-200 text-slate-600" :
                                                                    "bg-teal-100 text-teal-700"
                                                    )}>
                                                        {r.category || 'misc'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <button onClick={() => setStep(2)} className="text-sm text-slate-400 hover:text-slate-600">Re-scan</button>
                                <button
                                    onClick={handleFinalSchedule}
                                    className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all font-bold text-lg"
                                >
                                    <Check className="w-5 h-5" /> Schedule Now
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Stepper Dots (Visual only) */}
                <div className="flex justify-center gap-2 pb-6">
                    <div className={cn("w-2 h-2 rounded-full", step === 1 ? "bg-teal-600" : "bg-slate-200")} />
                    <div className={cn("w-2 h-2 rounded-full", step === 2 ? "bg-teal-600" : "bg-slate-200")} />
                    <div className={cn("w-2 h-2 rounded-full", step === 3 ? "bg-teal-600" : "bg-slate-200")} />
                </div>
            </div>
        </div>
    );
}
