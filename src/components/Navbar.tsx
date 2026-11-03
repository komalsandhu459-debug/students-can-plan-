import React, { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { BookOpen, Flame, Calendar as CalendarIcon, Users, User, LogOut, Download, Sparkles, CheckCircle2 } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface NavbarProps {
  activeTab: 'agenda' | 'courses' | 'syllabus' | 'circles' | 'calendar';
  setActiveTab: (tab: 'agenda' | 'courses' | 'syllabus' | 'circles' | 'calendar') => void;
  onOpenTimer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenTimer }) => {
  const { currentUser, studyStreak, totalHoursStudiedThisWeek, activeFocusTask, exportCalendarICS } = usePlanner();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showExportToast, setShowExportToast] = useState(false);

  const handleExport = () => {
    exportCalendarICS();
    setShowExportToast(true);
    setTimeout(() => setShowExportToast(false), 3000);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                  Study<span className="text-blue-600">Planner</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                    V1
                  </span>
                </span>
                <p className="text-xs text-slate-500 hidden sm:block">Intelligent academic scheduling & focus</p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="hidden md:flex items-center gap-4">
              {/* Study Streak */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-semibold shadow-xs">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                <span>{studyStreak} Day Streak</span>
              </div>

              {/* Weekly Hours */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>{totalHoursStudiedThisWeek}h logged this week</span>
              </div>

              {/* Active Timer Pill if timer running */}
              {activeFocusTask && (
                <button
                  onClick={onOpenTimer}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 transition-colors shadow-sm animate-pulse"
                >
                  <span className="w-2 h-2 rounded-full bg-white"></span>
                  <span>Active Sprint: {activeFocusTask.title.slice(0, 20)}...</span>
                </button>
              )}
            </div>

            {/* User Controls & Export */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
                title="Export schedule to Apple Calendar, Google Calendar, or Outlook (.ics)"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Export .ICS</span>
              </button>

              {/* Profile Card / Auth Trigger */}
              <button
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-all text-left cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-semibold text-slate-800 leading-tight flex items-center gap-1">
                    {currentUser.name}
                    <span className="text-[10px] px-1 py-0.2 bg-slate-200 rounded text-slate-600 font-normal capitalize">
                      {currentUser.role}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate max-w-[120px]">@{currentUser.username}</div>
                </div>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1 sm:space-x-4 border-t border-slate-100 py-2 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('agenda')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'agenda'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Today's Focus Agenda
            </button>

            <button
              onClick={() => setActiveTab('courses')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'courses'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Courses & Assignments
            </button>

            <button
              onClick={() => setActiveTab('syllabus')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'syllabus'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Syllabus Importer
            </button>

            <button
              onClick={() => setActiveTab('circles')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'circles'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Study Circles & Classmates
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'calendar'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Calendar & Exam Readiness
            </button>
          </nav>
        </div>
      </header>

      {/* Export Toast Notification */}
      {showExportToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <div>
            <p className="text-xs font-semibold">Calendar exported (.ics)</p>
            <p className="text-[11px] text-slate-300">Ready to import into Google Calendar or Apple Calendar.</p>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} />}
    </>
  );
};
