import React, { useState, useMemo } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { Task, Priority, TaskType } from '../types';
import { getRelativeDate } from '../data/mockData';
import {
  Sparkles,
  Play,
  CheckCircle,
  Circle,
  Clock,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  ArrowRight,
  Sliders,
  Check,
  RotateCcw,
  Flame,
} from 'lucide-react';

interface DailyQueueProps {
  onStartTimer: (task: Task) => void;
  onOpenNewTaskModal: (defaultDate?: string) => void;
}

export const DailyQueue: React.FC<DailyQueueProps> = ({ onStartTimer, onOpenNewTaskModal }) => {
  const {
    tasks,
    courses,
    availableDailyHours,
    setAvailableDailyHours,
    rebalanceSchedule,
    toggleTaskComplete,
    toggleSubtopic,
    updateTask,
  } = usePlanner();

  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [rebalanceFeedback, setRebalanceFeedback] = useState<string | null>(null);
  const [isRebalancing, setIsRebalancing] = useState(false);

  const todayStr = getRelativeDate(0);
  const tomorrowStr = getRelativeDate(1);

  // Filter tasks scheduled for today or overdue
  const todayTasks = useMemo(() => {
    return tasks.filter((t) => t.scheduledDate === todayStr || (t.dueDate <= todayStr && t.status !== 'completed'));
  }, [tasks, todayStr]);

  const tomorrowTasks = useMemo(() => {
    return tasks.filter((t) => t.scheduledDate === tomorrowStr && t.status !== 'completed');
  }, [tasks, tomorrowStr]);

  // Calculate planned minutes
  const totalPlannedMinutes = useMemo(() => {
    return todayTasks.reduce((acc, t) => acc + (t.status === 'completed' ? t.completedMinutes : t.estimatedMinutes), 0);
  }, [todayTasks]);

  const availableMinutes = availableDailyHours * 60;
  const capacityPercent = Math.min(100, Math.round((totalPlannedMinutes / availableMinutes) * 100));

  const toggleExpand = (id: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRebalance = () => {
    setIsRebalancing(true);
    setTimeout(() => {
      const result = rebalanceSchedule();
      setRebalanceFeedback(result.message);
      setIsRebalancing(false);
      setTimeout(() => setRebalanceFeedback(null), 5000);
    }, 400);
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Top Banner: Date & Capacity Control */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl text-white p-6 shadow-xl relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-medium mb-2 border border-blue-400/20">
              <Calendar className="w-3.5 h-3.5 text-blue-300" />
              <span>{formattedDate}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Today's Focus Agenda</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Zero daily guesswork: clear priorities balanced for your time, eliminating late cramming.
            </p>
          </div>

          {/* Quick Action: One-Click Rebalancer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleRebalance}
              disabled={isRebalancing}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                isRebalancing
                  ? 'bg-blue-400 text-white cursor-wait'
                  : 'bg-white hover:bg-blue-50 text-slate-900 active:scale-95'
              }`}
            >
              <Sparkles className={`w-4 h-4 text-amber-500 ${isRebalancing ? 'animate-spin' : ''}`} />
              <span>{isRebalancing ? 'Optimizing Schedule...' : 'One-Click Rebalance'}</span>
            </button>

            <button
              onClick={() => onOpenNewTaskModal(todayStr)}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Study Task</span>
            </button>
          </div>
        </div>

        {/* Available Hours Slider & Workload Bar */}
        <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-300" />
                Available Study Time Today:
              </span>
              <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded text-xs">
                {availableDailyHours} Hours ({Math.round(availableMinutes)} min)
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              step="0.5"
              value={availableDailyHours}
              onChange={(e) => setAvailableDailyHours(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-blue-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-200 mb-1.5">
              <span>Workload Capacity</span>
              <span className={`font-bold ${capacityPercent > 100 ? 'text-amber-300' : 'text-emerald-300'}`}>
                {Math.round(totalPlannedMinutes)}m / {Math.round(availableMinutes)}m ({capacityPercent}%)
              </span>
            </div>
            <div className="w-full bg-slate-700/80 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  capacityPercent > 100
                    ? 'bg-amber-400'
                    : capacityPercent >= 80
                    ? 'bg-emerald-400'
                    : 'bg-blue-400'
                }`}
                style={{ width: `${Math.min(100, capacityPercent)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Rebalance Toast inside banner */}
        {rebalanceFeedback && (
          <div className="mt-4 p-3 rounded-xl bg-blue-500/20 border border-blue-400/30 text-xs text-blue-100 flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{rebalanceFeedback}</span>
          </div>
        )}
      </div>

      {/* Main Study Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span>Prioritized Study Blocks</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {todayTasks.filter((t) => t.status === 'completed').length} / {todayTasks.length} Completed
            </span>
          </h2>
          <span className="text-xs text-slate-500">Sorted by urgency & exam weight</span>
        </div>

        {todayTasks.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">You are all caught up for today!</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              No pending tasks left for today. Take a well-deserved break or add a prep session for tomorrow.
            </p>
            <button
              onClick={() => onOpenNewTaskModal(todayStr)}
              className="mt-4 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Study Block
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {todayTasks.map((task) => {
              const course = courses.find((c) => c.id === task.courseId);
              const isDone = task.status === 'completed';
              const isOverdue = task.dueDate < todayStr && !isDone;
              const isExpanded = !!expandedTaskIds[task.id];

              return (
                <div
                  key={task.id}
                  className={`rounded-xl border transition-all duration-200 ${
                    isDone
                      ? 'bg-slate-50/80 border-slate-200 opacity-75'
                      : 'bg-white border-slate-200/90 hover:border-blue-300 hover:shadow-sm'
                  }`}
                >
                  <div className="p-4 flex items-start gap-3.5">
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className="mt-1 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer shrink-0"
                      title={isDone ? 'Mark as incomplete' : 'Mark complete'}
                    >
                      {isDone ? (
                        <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-100" />
                      ) : (
                        <Circle className="w-5 h-5 hover:stroke-blue-500" />
                      )}
                    </button>

                    {/* Task Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {/* Course Code Tag */}
                        {course && (
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-md text-white shadow-2xs"
                            style={{ backgroundColor: course.color }}
                          >
                            {course.code}
                          </span>
                        )}

                        {/* Priority Badge */}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            task.priority === 'high'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : task.priority === 'medium'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {task.priority} Priority
                        </span>

                        {/* Task Type */}
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded capitalize">
                          {task.type.replace('_', ' ')}
                        </span>

                        {/* Overdue alert */}
                        {isOverdue && (
                          <span className="text-[10px] font-bold text-red-600 flex items-center gap-1 bg-red-50 px-1.5 py-0.5 rounded">
                            <AlertCircle className="w-3 h-3" />
                            Overdue!
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-sm font-semibold text-slate-900 leading-snug ${
                          isDone ? 'line-through text-slate-500' : ''
                        }`}
                      >
                        {task.title}
                      </h3>

                      {task.notes && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.notes}</p>
                      )}

                      {/* Subtopics summary toggle */}
                      {task.subtopics && task.subtopics.length > 0 && (
                        <div className="mt-2.5">
                          <button
                            onClick={() => toggleExpand(task.id)}
                            className="text-[11px] font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                          >
                            <span>
                              Subtopics ({task.subtopics.filter((st) => st.completed).length}/
                              {task.subtopics.length})
                            </span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>

                          {isExpanded && (
                            <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-blue-100">
                              {task.subtopics.map((st) => (
                                <label
                                  key={st.id}
                                  className="flex items-center gap-2 text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={st.completed}
                                    onChange={() => toggleSubtopic(task.id, st.id)}
                                    className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                                  />
                                  <span className={st.completed ? 'line-through text-slate-400' : ''}>
                                    {st.title}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Time & Action Button */}
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-700 flex items-center justify-end gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{task.estimatedMinutes} min</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Due: {task.dueDate === todayStr ? 'Today' : task.dueDate}
                        </div>
                      </div>

                      {!isDone && (
                        <button
                          onClick={() => onStartTimer(task)}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 border border-blue-200 hover:border-blue-600 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs group"
                        >
                          <Play className="w-3.5 h-3.5 fill-current transition-transform group-hover:scale-110" />
                          <span>Start Focus</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Glance at Tomorrow */}
      {tomorrowTasks.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Tomorrow's Scheduled Load ({tomorrowTasks.length} tasks)
            </h3>
            <span className="text-xs text-slate-500">
              {tomorrowTasks.reduce((acc, t) => acc + t.estimatedMinutes, 0)} min total
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tomorrowTasks.map((t) => {
              const course = courses.find((c) => c.id === t.courseId);
              return (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-white border border-slate-200 text-xs flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {course && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: course.color }}
                      ></span>
                    )}
                    <span className="font-semibold text-slate-800 truncate">{t.title}</span>
                  </div>
                  <span className="text-slate-500 shrink-0 ml-2">{t.estimatedMinutes}m</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
