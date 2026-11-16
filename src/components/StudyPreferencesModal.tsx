import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Zap,
  Sliders,
  Check,
  X,
  Compass,
  ArrowRight,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

export type StudyPacing = 'EARLY_REGULAR' | 'BALANCED' | 'DEADLINE_PROXIMAL';
export type SessionLength = 'SHORT' | 'STANDARD' | 'DEEP_WORK';

export interface StudyPreferences {
  pacing: StudyPacing;
  sessionLength: SessionLength;
  availableDays: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  dailyHours: number;
  planningMode: 'SUGGESTED' | 'MANUAL';
  hasCompletedSetup: boolean;
}

export interface DeficitWarning {
  taskId: string;
  className: string;
  title: string;
  dueDate: string;
  allocatedHours: number;
  availableHoursBeforeDue: number;
  deficitHours: number;
}

interface StudyPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: StudyPreferences;
  onSavePreferences: (prefs: StudyPreferences, applySuggestedPlan: boolean) => void;
  totalTaskHoursNeeded: number;
  totalPendingTasks: number;
  deficitWarnings: DeficitWarning[];
  plannerTitle?: string;
  onRenamePlanner?: (newTitle: string) => void;
}

const DAY_LABELS = [
  { dayIndex: 1, short: 'Mon', full: 'Monday' },
  { dayIndex: 2, short: 'Tue', full: 'Tuesday' },
  { dayIndex: 3, short: 'Wed', full: 'Wednesday' },
  { dayIndex: 4, short: 'Thu', full: 'Thursday' },
  { dayIndex: 5, short: 'Fri', full: 'Friday' },
  { dayIndex: 6, short: 'Sat', full: 'Saturday' },
  { dayIndex: 0, short: 'Sun', full: 'Sunday' },
];

export const StudyPreferencesModal: React.FC<StudyPreferencesModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onSavePreferences,
  totalTaskHoursNeeded,
  totalPendingTasks,
  deficitWarnings,
  plannerTitle,
  onRenamePlanner,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Local form state initialized from current preferences
  const [pacing, setPacing] = useState<StudyPacing>(preferences.pacing || 'EARLY_REGULAR');
  const [sessionLength, setSessionLength] = useState<SessionLength>(preferences.sessionLength || 'STANDARD');
  const [availableDays, setAvailableDays] = useState<number[]>(
    preferences.availableDays?.length ? preferences.availableDays : [1, 2, 3, 4, 5, 6]
  );
  const [dailyHours, setDailyHours] = useState<number>(preferences.dailyHours || 4.0);
  const [planningMode, setPlanningMode] = useState<'SUGGESTED' | 'MANUAL'>(preferences.planningMode || 'SUGGESTED');
  const [isRenamingPlanner, setIsRenamingPlanner] = useState(false);
  const [localPlannerTitle, setLocalPlannerTitle] = useState(plannerTitle || 'Study Planner');

  useEffect(() => {
    if (isOpen) {
      setPacing(preferences.pacing || 'EARLY_REGULAR');
      setSessionLength(preferences.sessionLength || 'STANDARD');
      setAvailableDays(
        preferences.availableDays?.length ? preferences.availableDays : [1, 2, 3, 4, 5, 6]
      );
      setDailyHours(preferences.dailyHours || 4.0);
      setPlanningMode(preferences.planningMode || 'SUGGESTED');
      setLocalPlannerTitle(plannerTitle || 'Study Planner');
      setIsRenamingPlanner(false);
      setStep(1);
    }
  }, [isOpen, preferences, plannerTitle]);

  // Calculate projected weekly capacity based on selected days and daily hours
  const weeklyCapacity = useMemo(() => {
    return Math.round(availableDays.length * dailyHours * 10) / 10;
  }, [availableDays, dailyHours]);

  // Workload health evaluation
  const workloadRatio = weeklyCapacity > 0 ? totalTaskHoursNeeded / weeklyCapacity : 1;
  const isHealthy = workloadRatio <= 0.85 && deficitWarnings.length === 0;
  const isTight = workloadRatio > 0.85 && workloadRatio <= 1.05 && deficitWarnings.length === 0;
  const hasDeficit = deficitWarnings.length > 0 || workloadRatio > 1.05;

  const toggleDay = (dayIndex: number) => {
    setAvailableDays((prev) => {
      if (prev.includes(dayIndex)) {
        // Prevent unchecking all days
        if (prev.length <= 1) return prev;
        return prev.filter((d) => d !== dayIndex);
      } else {
        return [...prev, dayIndex].sort();
      }
    });
  };

  const handleApplyPresetDays = (preset: 'all' | 'weekdays' | 'balanced') => {
    if (preset === 'all') setAvailableDays([0, 1, 2, 3, 4, 5, 6]);
    if (preset === 'weekdays') setAvailableDays([1, 2, 3, 4, 5]);
    if (preset === 'balanced') setAvailableDays([1, 2, 3, 4, 5, 6]); // Mon-Sat
  };

  const handleComplete = (applySuggested: boolean) => {
    if (onRenamePlanner && localPlannerTitle.trim() && localPlannerTitle.trim() !== plannerTitle) {
      onRenamePlanner(localPlannerTitle.trim());
    }
    onSavePreferences(
      {
        pacing,
        sessionLength,
        availableDays,
        dailyHours,
        planningMode,
        hasCompletedSetup: true,
      },
      applySuggested
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#111724] text-slate-100 rounded-2xl border border-slate-700 w-full max-w-xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
              <Compass className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Study preferences
              </h3>
              <p className="text-[11px] text-slate-400">
                Set your pacing, session length, and weekly study hours
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
            title="Close preferences"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 py-3 border-b border-slate-800/80 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`py-1.5 px-2 rounded-lg text-center transition-colors cursor-pointer ${
              step === 1
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            1. Pacing
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`py-1.5 px-2 rounded-lg text-center transition-colors cursor-pointer ${
              step === 2
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            2. Sessions
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className={`py-1.5 px-2 rounded-lg text-center transition-colors cursor-pointer ${
              step === 3
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            3. Days &amp; Time
          </button>
          <button
            type="button"
            onClick={() => setStep(4)}
            className={`py-1.5 px-2 rounded-lg text-center transition-colors cursor-pointer ${
              step === 4
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            4. Summary
          </button>
        </div>

        {/* Step Content */}
        <div className="py-4 space-y-4 flex-1">
          {/* STEP 1: Pacing Style */}
          {step === 1 && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-semibold text-white">
                  How do you prefer to prepare for deadlines?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Choose when you want study blocks scheduled before each due date.
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Option 1: Early & Steady */}
                <button
                  type="button"
                  onClick={() => setPacing('EARLY_REGULAR')}
                  aria-pressed={pacing === 'EARLY_REGULAR'}
                  className={`w-full text-left p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    pacing === 'EARLY_REGULAR'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-sky-500/15 text-sky-300 flex items-center justify-center font-semibold text-xs shrink-0">
                        1
                      </span>
                      <span className="font-semibold text-white text-xs">
                        Start early &amp; study steadily
                      </span>
                    </div>
                    {pacing === 'EARLY_REGULAR' && <Check className="w-4 h-4 text-sky-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Schedules study blocks earlier before due dates within your daily hour limit.
                  </p>
                  <div className="mt-2 pl-8 flex items-center gap-2 text-[10px] text-sky-300">
                    <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 font-medium">
                      Recommended for midterms &amp; finals
                    </span>
                  </div>
                </button>

                {/* Option 2: Balanced */}
                <button
                  type="button"
                  onClick={() => setPacing('BALANCED')}
                  aria-pressed={pacing === 'BALANCED'}
                  className={`w-full text-left p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    pacing === 'BALANCED'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-semibold text-xs shrink-0">
                        2
                      </span>
                      <span className="font-semibold text-white text-xs">
                        Balanced lead-time
                      </span>
                    </div>
                    {pacing === 'BALANCED' && <Check className="w-4 h-4 text-sky-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Starts reviewing 3–5 days before deadlines and builds momentum smoothly without starting too far ahead.
                  </p>
                </button>

                {/* Option 3: Closer to Deadlines */}
                <button
                  type="button"
                  onClick={() => setPacing('DEADLINE_PROXIMAL')}
                  aria-pressed={pacing === 'DEADLINE_PROXIMAL'}
                  className={`w-full text-left p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    pacing === 'DEADLINE_PROXIMAL'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-semibold text-xs shrink-0">
                        3
                      </span>
                      <span className="font-semibold text-white text-xs">
                        Closer to deadlines
                      </span>
                    </div>
                    {pacing === 'DEADLINE_PROXIMAL' && <Check className="w-4 h-4 text-sky-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Schedules most study blocks 2–3 days before due dates while still respecting your daily hour limit.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Session Length Preference */}
          {step === 2 && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-semibold text-white">
                  How long do you like to study in one sitting?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Pick the session length that fits how you focus best.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setSessionLength('SHORT')}
                  aria-pressed={sessionLength === 'SHORT'}
                  className={`text-left p-3.5 rounded-xl border cursor-pointer transition-colors flex flex-col justify-between ${
                    sessionLength === 'SHORT'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="w-4 h-4 text-sky-400" />
                      {sessionLength === 'SHORT' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                    <div className="font-semibold text-white text-xs">Short sprints</div>
                    <div className="text-[11px] text-sky-300 font-mono mt-0.5">30–45 min</div>
                    <p className="text-[11px] text-slate-400 mt-2">
                      Quick focused blocks with regular breaks to stay fresh.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSessionLength('STANDARD')}
                  aria-pressed={sessionLength === 'STANDARD'}
                  className={`text-left p-3.5 rounded-xl border cursor-pointer transition-colors flex flex-col justify-between ${
                    sessionLength === 'STANDARD'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <BookOpen className="w-4 h-4 text-sky-400" />
                      {sessionLength === 'STANDARD' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                    <div className="font-semibold text-white text-xs">Standard blocks</div>
                    <div className="text-[11px] text-sky-300 font-mono mt-0.5">60–90 min</div>
                    <p className="text-[11px] text-slate-400 mt-2">
                      Long enough to finish a problem set or reading assignment.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSessionLength('DEEP_WORK')}
                  aria-pressed={sessionLength === 'DEEP_WORK'}
                  className={`text-left p-3.5 rounded-xl border cursor-pointer transition-colors flex flex-col justify-between ${
                    sessionLength === 'DEEP_WORK'
                      ? 'bg-sky-500/10 border-sky-500/60'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Calendar className="w-4 h-4 text-sky-400" />
                      {sessionLength === 'DEEP_WORK' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                    <div className="font-semibold text-white text-xs">Long sessions</div>
                    <div className="text-[11px] text-sky-300 font-mono mt-0.5">2–3+ hours</div>
                    <p className="text-[11px] text-slate-400 mt-2">
                      Extended uninterrupted blocks for labs, essays, or projects.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Available Study Days & Daily Capacity */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-semibold text-white">
                  Which days and hours are you available to study?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Study blocks are only scheduled on your selected study days.
                </p>
              </div>

              {/* Day selection pills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-medium text-slate-300">Available days</label>
                  <div className="flex items-center gap-1.5 text-[11px] flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('weekdays')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    >
                      Weekdays
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('balanced')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    >
                      Mon–Sat
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('all')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    >
                      All 7 days
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                  {DAY_LABELS.map((d) => {
                    const isSelected = availableDays.includes(d.dayIndex);
                    return (
                      <button
                        key={d.dayIndex}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleDay(d.dayIndex)}
                        className={`py-2 px-0.5 rounded-xl text-center text-xs font-semibold transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                          isSelected
                            ? 'bg-sky-500/15 text-sky-200 border border-sky-500/60'
                            : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-[10px] sm:text-[11px]">{d.short}</span>
                        {isSelected ? (
                          <Check className="w-3 h-3 text-sky-400" />
                        ) : (
                          <span className="text-[10px] text-slate-500">Off</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500">
                  {availableDays.length} study days per week ({7 - availableDays.length} rest days).
                </p>
              </div>

              {/* Daily Target Capacity Slider */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-sky-400" />
                    Hours available on study days
                  </span>
                  <span className="font-mono font-semibold text-sky-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                    {dailyHours}h / day
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
                />
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>1h (Light)</span>
                  <span>4h (Full-time)</span>
                  <span>8h (Intensive)</span>
                </div>
              </div>

              {/* Weekly Budget Summary Strip */}
              <div className="p-3 rounded-xl bg-[#0B0F17] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block">Weekly study capacity</span>
                  <span className="text-base font-bold text-white">{weeklyCapacity}h / week</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">
                    Pending ({totalPendingTasks} {totalPendingTasks === 1 ? 'assignment/exam' : 'assignments & exams'})
                  </span>
                  <span className="text-base font-bold text-sky-300">{totalTaskHoursNeeded}h needed</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Suggested Plan Review & Deficit Analysis */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-semibold text-white">
                  Workload Check &amp; Schedule Summary
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Review whether your study hours fit your upcoming deadlines.
                </p>
              </div>

              {/* Feasibility Alert Box */}
              {hasDeficit ? (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-2">
                  <div className="flex items-start gap-2 text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-xs">Not enough hours before {deficitWarnings.length} deadline(s)</div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        At {availableDays.length} days/week and {dailyHours}h/day, upcoming work exceeds your available hours before due dates.
                      </p>
                    </div>
                  </div>

                  {deficitWarnings.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {deficitWarnings.map((warn) => (
                        <div
                          key={warn.taskId}
                          className="p-2 rounded-lg bg-slate-950/80 border border-rose-500/30 text-[11px] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-white">{warn.className}: </span>
                            <span className="text-slate-300">{warn.title}</span>
                            <span className="text-[10px] text-slate-500 block">
                              Due {warn.dueDate} · Needs {warn.allocatedHours}h
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold text-rose-300 bg-rose-950 px-2 py-0.5 rounded border border-rose-800 shrink-0">
                            -{warn.deficitHours.toFixed(1)}h
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] text-rose-200/90 pt-1">
                    <strong>Tip:</strong> Increase your daily limit to {(dailyHours + 1.0).toFixed(1)}h or add another study day.
                  </div>
                </div>
              ) : isTight ? (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-2 text-amber-200 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Tight weekly schedule</div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Your pending tasks use most of your {weeklyCapacity}h weekly capacity, leaving limited buffer time before deadlines.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-2 text-slate-100 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Within weekly capacity</div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Your weekly limit ({weeklyCapacity}h) covers {totalTaskHoursNeeded}h of upcoming estimated study time.
                    </p>
                  </div>
                </div>
              )}

              {/* Preferences Summary Recap Card */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
                <span className="text-[11px] font-medium text-slate-400 block">
                  Your settings
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Pacing</span>
                    <span className="font-semibold text-slate-200">
                      {pacing === 'EARLY_REGULAR'
                        ? 'Early & Steady'
                        : pacing === 'BALANCED'
                        ? 'Balanced Lead-Time'
                        : 'Closer to Deadlines'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Session length</span>
                    <span className="font-semibold text-slate-200">
                      {sessionLength === 'SHORT'
                        ? '30–45 min sprints'
                        : sessionLength === 'STANDARD'
                        ? '60–90 min blocks'
                        : '2–3+ hour sessions'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Study days</span>
                    <span className="font-semibold text-slate-200">
                      {availableDays.length === 7 ? 'Every day' : `${availableDays.length} days/week`}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Daily limit</span>
                    <span className="font-semibold text-slate-200">{dailyHours}h / day</span>
                  </div>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Scheduling mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPlanningMode('SUGGESTED')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      planningMode === 'SUGGESTED'
                        ? 'bg-sky-500/10 border-sky-500/60 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-semibold text-xs flex items-center justify-between">
                      <span>Suggested schedule</span>
                      {planningMode === 'SUGGESTED' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Automatically assigns study days based on your availability.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlanningMode('MANUAL')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      planningMode === 'MANUAL'
                        ? 'bg-sky-500/10 border-sky-500/60 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-semibold text-xs flex items-center justify-between">
                      <span>Manual schedule</span>
                      {planningMode === 'MANUAL' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      Keep your current schedule while still seeing time warnings.
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Planner Name Setting */}
        {onRenamePlanner && (
          <div className="py-2.5 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs">
            {isRenamingPlanner ? (
              <div className="flex items-center gap-2 w-full">
                <label className="text-[11px] font-medium text-slate-400 shrink-0">Planner name</label>
                <input
                  type="text"
                  value={localPlannerTitle}
                  onChange={(e) => setLocalPlannerTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && localPlannerTitle.trim()) {
                      e.preventDefault();
                      onRenamePlanner(localPlannerTitle.trim());
                      setIsRenamingPlanner(false);
                    }
                  }}
                  placeholder="Study Planner"
                  className="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (localPlannerTitle.trim()) {
                      onRenamePlanner(localPlannerTitle.trim());
                      setIsRenamingPlanner(false);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocalPlannerTitle(plannerTitle || 'Study Planner');
                    setIsRenamingPlanner(false);
                  }}
                  className="px-2 py-1 text-slate-400 hover:text-slate-200 text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <div className="text-[11px] text-slate-400 truncate">
                  Planner name: <span className="font-medium text-slate-200">{plannerTitle || 'Study Planner'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRenamingPlanner(true)}
                  className="text-[11px] font-medium text-sky-400 hover:text-sky-300 cursor-pointer shrink-0"
                >
                  Rename
                </button>
              </>
            )}
          </div>
        )}

        {/* Footer Navigation & Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-slate-400 hover:text-slate-200 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => handleComplete(false)}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Save preferences
              </button>
              <button
                type="button"
                onClick={() => handleComplete(true)}
                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply schedule</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
