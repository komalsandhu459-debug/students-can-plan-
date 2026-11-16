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
  deficitTaskIds?: string[];
  onToggleComplete: (id: string) => void;
  onOpenAddTask: (defaultDate?: string, defaultClass?: string) => void;
  onOpenEditTask: (item: SemesterTask) => void;
}

export const SemesterPlanner: React.FC<SemesterPlannerProps> = ({
  items,
  deficitTaskIds = [],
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

  // Local YYYY-MM-DD helper (avoids UTC date drift)
  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  // Extract distinct class names across all items for filtering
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

  // Visible 4-month keys
  const visibleMonthKeys = useMemo(() => {
    return new Set(monthsData.map((m) => m.yearMonthKey));
  }, [monthsData]);

  // Count of all items (unfiltered) falling inside the current 4-month view
  const totalUnfilteredInView = useMemo(() => {
    return items.filter((item) => visibleMonthKeys.has(item.dueDate.slice(0, 7))).length;
  }, [items, visibleMonthKeys]);

  // Group filtered items by year-month key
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

  // Semester summary stats consistently scoped to the visible 4-month view
  const visibleItemsList = useMemo(() => {
    return Object.values(itemsByMonth).flat();
  }, [itemsByMonth]);

  const totalTasksInView = visibleItemsList.length;

  const totalHoursInView = useMemo(() => {
    const sum = visibleItemsList.reduce((acc, item) => acc + item.allocatedHours, 0);
    return Math.round(sum * 10) / 10;
  }, [visibleItemsList]);

  const criticalCountInView = useMemo(() => {
    return visibleItemsList.filter((item) => item.priority === 'CRITICAL').length;
  }, [visibleItemsList]);

  const distinctClassesInView = useMemo(() => {
    return new Set(visibleItemsList.map((item) => item.className)).size;
  }, [visibleItemsList]);

  return (
    <div className="space-y-4">
      {/* 4-Month Overview Header */}
      <section className="rounded-xl bg-[#0F141E] border border-slate-800 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Semester overview
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mt-0.5">
              Assignments and exams due across {monthsData[0].short} {monthsData[0].year} – {monthsData[3].short} {monthsData[3].year}
              {items.length > 0 && totalUnfilteredInView < items.length
                ? ` · Showing ${totalUnfilteredInView} of ${items.length} total (use Prev/Next for other months).`
                : '.'}
            </p>
          </div>

          {/* Month Range Stepper Controls */}
          <div className="flex items-center gap-2 self-start md:self-center">
            <button
              type="button"
              onClick={() => setStartMonthOffset((prev) => prev - 1)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
              title="View previous month range"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={() => setStartMonthOffset(0)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              title="Jump to current month"
            >
              Current
            </button>

            <button
              type="button"
              onClick={() => setStartMonthOffset((prev) => prev + 1)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
              title="View next month range"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quiet 4-Month KPI Strip */}
        <div className="mt-3.5 pt-3.5 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800">
            <span className="text-[11px] font-medium text-slate-400">Due in 4-month view</span>
            <div className="text-base font-bold text-slate-100 mt-0.5">{totalTasksInView}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800">
            <span className="text-[11px] font-medium text-slate-400">High priority in view</span>
            <div className="text-base font-bold text-slate-100 mt-0.5">{criticalCountInView}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800">
            <span className="text-[11px] font-medium text-slate-400">Study hours in view</span>
            <div className="text-base font-bold text-slate-100 mt-0.5">{totalHoursInView}h</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800">
            <span className="text-[11px] font-medium text-slate-400">Courses in view</span>
            <div className="text-base font-bold text-slate-100 mt-0.5">{distinctClassesInView}</div>
          </div>
        </div>
      </section>

      {/* Class Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Course filter:
          </span>
          <button
            type="button"
            onClick={() => setSelectedClassFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedClassFilter === 'ALL'
                ? 'bg-sky-500/15 text-sky-200 border border-sky-500/40'
                : 'bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            All ({distinctClasses.length} {distinctClasses.length === 1 ? 'course' : 'courses'} · {items.length} total)
          </button>
          {distinctClasses.map((cls) => {
            const countForCourse = items.filter((i) => i.className === cls).length;
            return (
              <button
                type="button"
                key={cls}
                onClick={() => setSelectedClassFilter(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedClassFilter === cls
                    ? 'bg-sky-500/15 text-sky-200 border border-sky-500/40'
                    : 'bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {cls} ({countForCourse})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onOpenAddTask()}
          className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add assignment or exam</span>
        </button>
      </div>

      {/* 4-Month Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {monthsData.map((m, monthIndex) => {
          const monthItems = itemsByMonth[m.yearMonthKey] || [];
          const criticalItems = monthItems.filter((i) => i.priority === 'CRITICAL');
          const monthTotalHours = monthItems.reduce((acc, i) => acc + i.allocatedHours, 0);
          const monthIssuesCount = monthItems.filter(
            (i) => !i.completed && (i.dueDate < todayStr || deficitTaskIds.includes(i.id))
          ).length;

          return (
            <div
              key={m.yearMonthKey}
              className="bg-[#0F141E] rounded-xl border border-slate-800 p-4 flex flex-col justify-between min-w-0"
            >
              <div className="min-w-0">
                {/* Month Name & Subtitle */}
                <div className="flex items-start justify-between gap-1 mb-2.5">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span className="truncate">{m.name}</span>
                      <span className="text-xs text-slate-400 font-normal">{m.year}</span>
                    </h2>
                    <span className="text-[11px] text-slate-400">
                      Month {monthIndex + 1} of 4
                    </span>
                  </div>

                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                    {monthItems.length} due
                  </span>
                </div>

                {/* Month Load Summary */}
                {monthIssuesCount > 0 ? (
                  <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-200 text-[11px] font-medium flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>
                      {monthIssuesCount} {monthIssuesCount === 1 ? 'deadline needs attention' : 'deadlines need attention'}
                    </span>
                  </div>
                ) : (
                  <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-[11px] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {monthTotalHours}h study
                      {criticalItems.length > 0 ? ` · ${criticalItems.length} high priority` : ''}
                    </span>
                  </div>
                )}

                {/* Task Cards in this Month */}
                {monthItems.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 text-xs border border-dashed border-slate-800 rounded-xl my-2 flex flex-col items-center justify-center">
                    <BookOpen className="w-5 h-5 text-slate-600 mb-1.5" />
                    <span className="text-slate-400 text-[11px]">No assignments or exams</span>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {monthItems.map((task) => {
                      const dayNumber = task.dueDate.slice(8, 10);
                      const isOverdue = task.dueDate < todayStr && !task.completed;
                      const hasDeficit = !task.completed && deficitTaskIds.includes(task.id);

                      return (
                        <div
                          key={task.id}
                          style={{ borderLeftColor: task.completed ? '#475569' : task.classColor, borderLeftWidth: '3px' }}
                          className={`p-3 rounded-lg border text-xs transition-colors ${
                            task.completed
                              ? 'bg-[#0B0F17] border-slate-800 opacity-70'
                              : isOverdue || hasDeficit
                              ? 'bg-[#171B2B] border-rose-500/40 hover:border-rose-400/60'
                              : 'bg-[#151D2E] border-slate-700/80 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5 mb-1.5">
                            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                              <span className="w-6 h-6 rounded bg-slate-900 text-slate-200 font-mono font-semibold text-[11px] flex items-center justify-center border border-slate-700 shrink-0">
                                {dayNumber}
                              </span>
                              <span
                                className="text-[11px] font-semibold px-1.5 py-0.5 rounded text-slate-950 truncate max-w-[120px]"
                                style={{ backgroundColor: task.classColor }}
                              >
                                {task.className}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onToggleComplete(task.id)}
                              aria-label={
                                task.completed
                                  ? `Mark entire assignment or exam "${task.title}" as incomplete`
                                  : `Mark entire assignment or exam "${task.title}" as complete`
                              }
                              className="text-slate-400 hover:text-sky-400 cursor-pointer p-0.5 rounded shrink-0"
                              title={
                                task.completed
                                  ? 'Mark entire assignment or exam incomplete'
                                  : 'Mark entire assignment or exam complete'
                              }
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-500 hover:text-sky-400" />
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenEditTask(task)}
                            className={`text-left font-semibold text-xs leading-snug cursor-pointer hover:text-sky-300 line-clamp-2 break-words w-full rounded ${
                              task.completed ? 'line-through text-slate-400' : 'text-white'
                            }`}
                          >
                            {task.title}
                          </button>

                          <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {task.allocatedHours}h prep
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {task.completed && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                  Completed
                                </span>
                              )}
                              {!task.completed && task.priority === 'CRITICAL' && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                                  High priority
                                </span>
                              )}
                              {isOverdue && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-950/70 text-amber-200 border border-amber-500/40 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                                  <span>Overdue</span>
                                </span>
                              )}
                              {hasDeficit && !isOverdue && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-950/70 text-rose-200 border border-rose-500/40 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-rose-400" />
                                  <span>Time deficit</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Column Bottom Action */}
              <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{m.daysInMonth} days</span>
                <button
                  type="button"
                  onClick={() => onOpenAddTask(`${m.yearMonthKey}-15`)}
                  className="text-[11px] font-medium text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer rounded px-1 py-0.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add assignment or exam</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
