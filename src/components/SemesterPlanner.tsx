import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Flame,
  Zap,
  BookOpen,
  Filter,
} from 'lucide-react';

export interface SemesterTask {
  id: string;
  className: string;
  classColor: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  allocatedHours: number;
  scheduledDay: string;
  priority: 'CRITICAL' | 'NORMAL' | 'BONUS';
  completed: boolean;
  notes?: string;
}

interface SemesterPlannerProps {
  items: SemesterTask[];
  onToggleComplete: (id: string) => void;
  onOpenAddTask: (defaultDate?: string, defaultClass?: string) => void;
  onOpenEditTask: (item: SemesterTask) => void;
}

export const SemesterPlanner: React.FC<SemesterPlannerProps> = ({
  items,
  onToggleComplete,
  onOpenAddTask,
  onOpenEditTask,
}) => {
  // Start month offset (0 = current month as first of the 4 months)
  const [startMonthOffset, setStartMonthOffset] = useState(0);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Compute the 4 months to display
  const monthsData = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 0; i < 4; i++) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() + startMonthOffset + i, 1);
      const year = monthDate.getFullYear();
      const monthIndex = monthDate.getMonth();
      const monthName = monthDate.toLocaleString('default', { month: 'long' });
      const monthShort = monthDate.toLocaleString('default', { month: 'short' });
      const yearMonthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

      // Total days in month
      const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

      months.push({
        name: monthName,
        short: monthShort,
        year,
        yearMonthKey,
        daysInMonth,
        date: monthDate,
      });
    }
    return months;
  }, [startMonthOffset]);

  // Extract distinct class names for filtering
  const distinctClasses = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => set.add(i.className));
    return Array.from(set);
  }, [items]);

  // Filter items by class if selected
  const filteredItems = useMemo(() => {
    if (selectedClassFilter === 'ALL') return items;
    return items.filter((i) => i.className === selectedClassFilter);
  }, [items, selectedClassFilter]);

  // Group items by year-month key
  const itemsByMonth = useMemo(() => {
    const map: Record<string, SemesterTask[]> = {};
    monthsData.forEach((m) => {
      map[m.yearMonthKey] = [];
    });

    filteredItems.forEach((item) => {
      const ym = item.dueDate.slice(0, 7); // "YYYY-MM"
      if (map[ym]) {
        map[ym].push(item);
      }
    });

    // Sort items within each month by due date
    Object.keys(map).forEach((ym) => {
      map[ym].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    });

    return map;
  }, [monthsData, filteredItems]);

  // Semester summary stats across the 4 months
  const totalTasksInView = useMemo(() => {
    return Object.values(itemsByMonth).reduce((acc, list) => acc + list.length, 0);
  }, [itemsByMonth]);

  const totalHoursInView = useMemo(() => {
    return Object.values(itemsByMonth).reduce(
      (acc, list) => acc + list.reduce((sub, item) => sub + item.allocatedHours, 0),
      0
    );
  }, [itemsByMonth]);

  const criticalCountInView = useMemo(() => {
    return Object.values(itemsByMonth).reduce(
      (acc, list) => acc + list.filter((item) => item.priority === 'CRITICAL').length,
      0
    );
  }, [itemsByMonth]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 4-Month Panoramic Header Banner */}
      <section className="relative rounded-2xl bg-gradient-to-r from-[#12192D] via-[#0E1527] to-[#0A0E1A] border border-cyan-500/30 p-5 sm:p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)] overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #00F0FF 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        ></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-xs font-semibold shadow-[0_0_10px_rgba(0,240,255,0.2)] mb-2">
              <Calendar className="w-3.5 h-3.5 text-yellow-400" />
              <span>4-Month Semester Roadmap</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Semester Panoramic Overview</span>
            </h1>
            <p className="text-xs text-slate-300 max-w-xl mt-1">
              Visualize midterm waves, major project milestones, and final exam crunches across {monthsData[0].short} {monthsData[0].year} – {monthsData[3].short} {monthsData[3].year}.
            </p>
          </div>

          {/* Month Range Stepper Controls */}
          <div className="flex items-center gap-2 self-start md:self-center">
            <button
              onClick={() => setStartMonthOffset((prev) => prev - 1)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
              title="View previous month range"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev Month</span>
            </button>

            <button
              onClick={() => setStartMonthOffset(0)}
              className="px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-bold hover:bg-cyan-500/25 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.2)]"
              title="Jump to current month"
            >
              Current
            </button>

            <button
              onClick={() => setStartMonthOffset((prev) => prev + 1)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
              title="View next month range"
            >
              <span>Next Month</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4-Month High-Level KPI Strip */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#090D18] border border-cyan-500/20">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Milestones</span>
            <div className="text-lg font-black text-cyan-300 mt-0.5">{totalTasksInView} Tasks</div>
          </div>
          <div className="p-3 rounded-xl bg-[#090D18] border border-pink-500/20">
            <span className="text-[10px] uppercase font-bold text-slate-400">Critical Exams / Rush</span>
            <div className="text-lg font-black text-pink-300 mt-0.5">{criticalCountInView} Critical</div>
          </div>
          <div className="p-3 rounded-xl bg-[#090D18] border border-amber-500/20">
            <span className="text-[10px] uppercase font-bold text-slate-400">Study Allocation</span>
            <div className="text-lg font-black text-amber-300 mt-0.5">{totalHoursInView} Hours</div>
          </div>
          <div className="p-3 rounded-xl bg-[#090D18] border border-emerald-500/20">
            <span className="text-[10px] uppercase font-bold text-slate-400">Active Subjects</span>
            <div className="text-lg font-black text-emerald-300 mt-0.5">{distinctClasses.length} Courses</div>
          </div>
        </div>
      </section>

      {/* Class Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
          <span className="text-xs text-slate-400 font-bold uppercase mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            Filter:
          </span>
          <button
            onClick={() => setSelectedClassFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedClassFilter === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All Courses ({items.length})
          </button>
          {distinctClasses.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClassFilter(cls)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedClassFilter === cls
                  ? 'bg-pink-600 text-white shadow-[0_0_12px_rgba(255,0,127,0.4)]'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        <button
          onClick={() => onOpenAddTask()}
          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] active:scale-95 cursor-pointer flex items-center gap-1 ml-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Semester Milestone</span>
        </button>
      </div>

      {/* 4-Month Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {monthsData.map((m, monthIndex) => {
          const monthItems = itemsByMonth[m.yearMonthKey] || [];
          const criticalItems = monthItems.filter((i) => i.priority === 'CRITICAL');
          const monthTotalHours = monthItems.reduce((acc, i) => acc + i.allocatedHours, 0);

          return (
            <div
              key={m.yearMonthKey}
              className="bg-[#0B0F19] rounded-2xl border border-slate-800 hover:border-cyan-500/40 p-4 flex flex-col justify-between shadow-xs transition-all relative overflow-hidden group"
            >
              {/* Neon Month Header Accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  criticalItems.length > 0
                    ? 'bg-gradient-to-r from-pink-500 to-red-500'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                }`}
              ></div>

              <div>
                {/* Month Name & Subtitle */}
                <div className="flex items-start justify-between gap-1 mb-2">
                  <div>
                    <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <span>{m.name}</span>
                      <span className="text-xs text-slate-400 font-normal">{m.year}</span>
                    </h2>
                    <span className="text-[10px] font-bold text-slate-400">
                      Month {monthIndex + 1} of 4
                    </span>
                  </div>

                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-900 text-cyan-300 border border-slate-700">
                    {monthItems.length} {monthItems.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                {/* Month Health / Crunch Alert */}
                {criticalItems.length > 0 ? (
                  <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-pink-950/60 border border-pink-500/40 text-pink-300 text-[10px] font-bold flex items-center gap-1.5 animate-pulse">
                    <Flame className="w-3.5 h-3.5 text-pink-400 fill-pink-400 shrink-0" />
                    <span>
                      {criticalItems.length} {criticalItems.length === 1 ? 'Exam / Major Deadline' : 'Exams / Deadlines'}
                    </span>
                  </div>
                ) : (
                  <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 text-[10px] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{monthTotalHours}h total study allocated</span>
                  </div>
                )}

                {/* Task Cards in this Month */}
                {monthItems.length === 0 ? (
                  <div className="py-10 text-center text-slate-600 text-xs border border-dashed border-slate-800/80 rounded-xl my-2 flex flex-col items-center justify-center">
                    <BookOpen className="w-6 h-6 text-slate-700 mb-1" />
                    <span className="text-slate-500 text-[11px]">No milestones scheduled</span>
                    <button
                      onClick={() => onOpenAddTask(`${m.yearMonthKey}-15`)}
                      className="mt-2 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add to {m.short}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {monthItems.map((task) => {
                      const dayNumber = task.dueDate.slice(8, 10);

                      return (
                        <div
                          key={task.id}
                          className={`p-2.5 rounded-xl border text-xs transition-all ${
                            task.completed
                              ? 'bg-slate-950/80 border-slate-800/80 opacity-50'
                              : task.priority === 'CRITICAL'
                              ? 'bg-[#121624] border-pink-500/40 hover:border-pink-400 shadow-[0_0_10px_rgba(255,0,127,0.1)]'
                              : 'bg-[#0E1322] border-slate-800 hover:border-cyan-500/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5 mb-1">
                            {/* Day Badge */}
                            <div className="flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-md bg-slate-900 text-cyan-300 font-mono font-black text-[11px] flex items-center justify-center border border-slate-700">
                                {dayNumber}
                              </span>
                              <span
                                className="text-[9px] font-black px-1.5 py-0.5 rounded text-slate-950 uppercase"
                                style={{ backgroundColor: task.classColor }}
                              >
                                {task.className}
                              </span>
                            </div>

                            {/* Checkbox toggle */}
                            <button
                              onClick={() => onToggleComplete(task.id)}
                              className="text-slate-400 hover:text-emerald-400 cursor-pointer p-0.5"
                              title={task.completed ? 'Mark incomplete' : 'Mark complete'}
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-950" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-600 hover:text-cyan-400" />
                              )}
                            </button>
                          </div>

                          <h3
                            onClick={() => onOpenEditTask(task)}
                            className={`font-bold text-[11px] leading-snug cursor-pointer hover:text-cyan-300 line-clamp-2 ${
                              task.completed ? 'line-through text-slate-500' : 'text-white'
                            }`}
                          >
                            {task.title}
                          </h3>

                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-500" />
                              {task.allocatedHours}h prep
                            </span>
                            {task.priority === 'CRITICAL' && (
                              <span className="text-[9px] font-bold text-pink-400 uppercase tracking-widest">
                                High Weight
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Column Bottom Action */}
              <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">{m.daysInMonth} days total</span>
                <button
                  onClick={() => onOpenAddTask(`${m.yearMonthKey}-15`)}
                  className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to {m.short}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
