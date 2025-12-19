import React from 'react';
import { RoomSelector } from './components/RoomSelector';
import { DashboardStats } from './components/DashboardStats';
import { UnassignedList } from './components/UnassignedList';
import { PTColumns } from './components/PTColumns';
import { ClipboardList, Trash2 } from 'lucide-react';
import { useRoomAssignment } from './context/RoomAssignmentContext';

function App() {
  const { resetAll } = useRoomAssignment();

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
              Room Assignment MVP
            </h1>
          </div>
          <button
            onClick={resetAll}
            className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" /> Reset
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Stats Section */}
        <section>
          <DashboardStats />
        </section>

        {/* Workflow Section: Selection & Assignment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Room Selection */}
          <div className="lg:col-span-5 xl:col-span-4">
            <RoomSelector />
          </div>

          {/* Right Column: Active Assignments Workflow */}
          <div className="lg:col-span-7 xl:col-span-8">
            <UnassignedList />
          </div>
        </div>

        <div className="border-t border-slate-200 my-8" />

        {/* Overview Section */}
        <section>
          <PTColumns />
        </section>

      </main>
    </div>
  );
}

export default App;
