import { useState } from 'react';
import { RoomSelector } from './components/RoomSelector';
import { StaffSelector } from './components/StaffSelector';
import { DashboardStats } from './components/DashboardStats';
import { UnassignedList } from './components/UnassignedList';
import { PTColumns } from './components/PTColumns';
import { ScheduleWizard } from './components/scheduler/ScheduleWizard';
import { PrintSchedule } from './components/PrintSchedule';
import { ClipboardList, Trash2, Printer, LayoutGrid, FileText, Download, Wand2 } from 'lucide-react';
import { useRoomAssignment } from './context/RoomAssignmentContext';

import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  TouchSensor
} from '@dnd-kit/core';
import { createPortal } from 'react-dom';

function App() {
  console.log("App component rendering...");
  const { clearSchedule, undo, canUndo, assignRoom, unassignRoom, rooms } = useRoomAssignment();
  const [viewMode, setViewMode] = useState<'editor' | 'schedule'>('editor');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over) return;

    const roomNumber = active.data.current?.roomNumber;
    if (!roomNumber) return;

    const overId = over.id as string; // 'unassigned-list' or 'pt-{PTName}'

    if (overId === 'unassigned-list') {
      unassignRoom(roomNumber);
    } else if (overId.startsWith('pt-')) {
      const ptName = overId.replace('pt-', '') as any;
      assignRoom(roomNumber, ptName);
    }
  };

  const handleDragStart = (event: any) => {
    setActiveDragId(event.active.id);
  };

  const handleExportCSV = () => {
    // Header
    let csv = "Room,Assigned To,Active\n";
    // Rows
    rooms.filter(r => r.isActive).forEach(r => {
      csv += `${r.number},${r.assignedTo || 'Unassigned'},Yes\n`;
    });

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `room-schedule-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (viewMode === 'schedule') {
    return (
      <>
        <div className="hidden print:block">
          <PrintSchedule />
        </div>
        <div className="min-h-screen bg-slate-100 print:hidden relative pb-20">
          <button
            onClick={() => setViewMode('editor')}
            className="fixed top-4 left-4 z-50 bg-white p-2 rounded-full shadow-md text-slate-600 hover:text-teal-600 transition-colors"
            title="Back to Editor"
          >
            <LayoutGrid className="w-6 h-6" />
          </button>

          <div className="max-w-4xl mx-auto pt-16 px-4">
            <PrintSchedule />
            <div className="flex justify-center mt-8 pb-12">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-teal-600 text-white px-8 py-3 rounded-xl shadow-lg hover:bg-teal-700 hover:scale-105 transition-all font-semibold text-lg"
              >
                <Printer className="w-5 h-5" /> Print Schedule
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-teal-600 p-2 rounded-lg">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-teal-700 to-teal-500 bg-clip-text text-transparent">
              Room Assignment V3
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {canUndo && (
              <button
                onClick={undo}
                className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded-md hover:bg-slate-700 transition-colors animate-in fade-in"
              >
                Undo
              </button>
            )}
            <button
              onClick={() => setViewMode('schedule')}
              className="hidden md:flex items-center gap-2 bg-teal-50 text-teal-700 px-3 py-1.5 rounded-md hover:bg-teal-100 transition-colors text-sm font-medium border border-teal-200"
            >
              <FileText className="w-4 h-4" /> View Schedule
            </button>
            <button
              onClick={clearSchedule}
              className="text-xs text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors border border-orange-200 bg-orange-50 px-2 py-1 rounded"
            >
              <Trash2 className="w-3 h-3" /> Clear Day
            </button>
            <button
              onClick={handleExportCSV}
              className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1 transition-colors"
            >
              <Download className="w-3 h-3" /> Export
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2" />
            <button
              onClick={() => setIsWizardOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 transition-all shadow-sm text-sm font-medium animate-in fade-in"
            >
              <Wand2 className="w-4 h-4" /> Auto Schedule
            </button>
          </div>
        </div>
      </header>

      {isWizardOpen && <ScheduleWizard onClose={() => setIsWizardOpen(false)} />}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Stats Section */}
        <section>
          <DashboardStats />
        </section>

        {/* Workflow Section: Selection & Assignment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Staff & Map */}
          <div className="lg:col-span-12 xl:col-span-12 space-y-8">
            <StaffSelector />
            <RoomSelector />
          </div>
        </div>

        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-12">
              <UnassignedList />
            </div>
          </div>

          <div className="border-t border-slate-200 my-8" />

          {/* Overview Section */}
          <section>
            <PTColumns />
          </section>

          {createPortal(
            <DragOverlay>
              {activeDragId ? (
                <div className="bg-white p-3 rounded shadow-xl border-2 border-teal-500 font-bold opacity-90 w-32 text-center pointer-events-none">
                  Room...
                </div>
              ) : null}
            </DragOverlay>,
            document.body
          )}
        </DndContext>

        {/* Mobile Floating Action Button */}
        <button
          onClick={() => setViewMode('schedule')}
          className="md:hidden fixed bottom-6 right-6 bg-teal-600 text-white p-4 rounded-full shadow-xl hover:bg-teal-700 z-50 transition-transform active:scale-95"
        >
          <FileText className="w-6 h-6" />
        </button>

      </main>
    </div>
  );
}

export default App;
