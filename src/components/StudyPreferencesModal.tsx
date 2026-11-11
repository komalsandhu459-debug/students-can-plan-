import React, { useState, useMemo } from 'react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-[#0D121F] text-slate-100 rounded-2xl border border-cyan-500/40 w-full max-w-xl p-5 sm:p-6 shadow-[0_0_40px_rgba(0,240,255,0.25)] flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-[1.5px] shadow-[0_0_15px_rgba(0,240,255,0.3)]">
              <div className="w-full h-full bg-[#07090E] rounded-[10px] flex items-center justify-center">
                <Compass className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-black tracking-wider text-cyan-300 uppercase flex items-center gap-1.5">
                <span>Personalized Study Setup</span>
              </h3>
              <p className="text-[10px] text-slate-400">
                Tailor anti-cramming algorithms to your schedule, pacing, and workload
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
            title="Close setup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator Tabs */}
        <div className="grid grid-cols-4 gap-1.5 py-3 border-b border-slate-800/80 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
              step === 1
                ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            1. Pacing
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
              step === 2
                ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            2. Sessions
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
              step === 3
                ? 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            3. Days & Time
          </button>
          <button
            type="button"
            onClick={() => setStep(4)}
            className={`py-1.5 px-2 rounded-lg text-center transition-all cursor-pointer ${
              step === 4
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black shadow-[0_0_10px_rgba(255,0,127,0.4)]'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            4. Suggested Plan
          </button>
        </div>

        {/* Step Content */}
        <div className="py-4 space-y-4 flex-1">
          {/* STEP 1: Pacing Style */}
          {step === 1 && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  How do you prefer to tackle deadlines?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  The anti-cram engine uses this to decide when study blocks should be scheduled.
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Option 1: Early & Steady */}
                <div
                  onClick={() => setPacing('EARLY_REGULAR')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    pacing === 'EARLY_REGULAR'
                      ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-xs">
                        A
                      </span>
                      <span className="font-bold text-white text-xs">
                        Start Early & Study Regularly (Distributed Practice)
                      </span>
                    </div>
                    {pacing === 'EARLY_REGULAR' && <Check className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Spreads study blocks over multiple days in advance. Keeps daily hours small, cements memory through sleep consolidation, and virtually eliminates stress before exams.
                  </p>
                  <div className="mt-2 pl-8 flex items-center gap-2 text-[10px] text-cyan-300 font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 font-bold">
                      Recommended for Midterms & Finals
                    </span>
                  </div>
                </div>

                {/* Option 2: Balanced */}
                <div
                  onClick={() => setPacing('BALANCED')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    pacing === 'BALANCED'
                      ? 'bg-pink-950/40 border-pink-400 shadow-[0_0_15px_rgba(255,0,127,0.2)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-pink-500/20 text-pink-300 flex items-center justify-center font-bold text-xs">
                        B
                      </span>
                      <span className="font-bold text-white text-xs">
                        Balanced Academic Lead-Time
                      </span>
                    </div>
                    {pacing === 'BALANCED' && <Check className="w-4 h-4 text-pink-400" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Starts prep 3–5 days prior to deadlines. Ramps up study hours smoothly without over-committing too early or leaving everything to the last minute.
                  </p>
                </div>

                {/* Option 3: Closer to Deadlines */}
                <div
                  onClick={() => setPacing('DEADLINE_PROXIMAL')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    pacing === 'DEADLINE_PROXIMAL'
                      ? 'bg-amber-950/40 border-amber-400 shadow-[0_0_15px_rgba(255,230,0,0.2)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                        C
                      </span>
                      <span className="font-bold text-white text-xs">
                        Focused Sprint (Closer to Deadlines)
                      </span>
                    </div>
                    {pacing === 'DEADLINE_PROXIMAL' && <Check className="w-4 h-4 text-amber-400" />}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 pl-8">
                    Focuses heaviest study sessions in the final 2–3 days before due dates. Maintains strict daily hour caps to prevent all-nighters while matching high-adrenaline focus.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Session Length Preference */}
          {step === 2 && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  What study session length works best for your brain?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Helps size individual study tasks and breaks throughout your day.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => setSessionLength('SHORT')}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    sessionLength === 'SHORT'
                      ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-lg">⏱️</span>
                      {sessionLength === 'SHORT' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </div>
                    <div className="font-bold text-white text-xs">Short & Focused</div>
                    <div className="text-[10px] text-cyan-300 font-mono mt-0.5">30–45 min sprints</div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      Pomodoro style. High intensity, frequent 5-minute rest breaks, great for preventing mental fatigue.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setSessionLength('STANDARD')}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    sessionLength === 'STANDARD'
                      ? 'bg-pink-950/40 border-pink-400 shadow-[0_0_12px_rgba(255,0,127,0.25)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-lg">📖</span>
                      {sessionLength === 'STANDARD' && <Check className="w-3.5 h-3.5 text-pink-400" />}
                    </div>
                    <div className="font-bold text-white text-xs">Standard Collegiate</div>
                    <div className="text-[10px] text-pink-300 font-mono mt-0.5">60–90 min blocks</div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      Standard university lecture format. Enough time to solve problem sets or write full paper drafts.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setSessionLength('DEEP_WORK')}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    sessionLength === 'DEEP_WORK'
                      ? 'bg-purple-950/40 border-purple-400 shadow-[0_0_12px_rgba(176,38,255,0.25)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-lg">🧠</span>
                      {sessionLength === 'DEEP_WORK' && <Check className="w-3.5 h-3.5 text-purple-400" />}
                    </div>
                    <div className="font-bold text-white text-xs">Deep Work Flow</div>
                    <div className="text-[10px] text-purple-300 font-mono mt-0.5">2–3+ hour marathons</div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      Immersion mode. Zero distraction, minimal context switching, best for coding projects and lab reports.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Available Study Days & Daily Capacity */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Which days and hours are you available to study?
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Tasks will ONLY be scheduled on your active study days, respecting rest days.
                </p>
              </div>

              {/* Day selection pills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Select Available Days:</label>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('weekdays')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
                    >
                      Weekdays Only
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('balanced')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
                    >
                      Mon–Sat
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPresetDays('all')}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
                    >
                      All 7 Days
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {DAY_LABELS.map((d) => {
                    const isSelected = availableDays.includes(d.dayIndex);
                    return (
                      <button
                        key={d.dayIndex}
                        type="button"
                        onClick={() => toggleDay(d.dayIndex)}
                        className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
                          isSelected
                            ? 'bg-gradient-to-b from-cyan-500/25 to-blue-600/30 text-cyan-200 border border-cyan-400/80 shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                            : 'bg-slate-900/60 text-slate-500 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-[11px] font-black">{d.short}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-cyan-400' : 'bg-slate-800'
                          }`}
                        ></span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-500">
                  {availableDays.length} active study days selected per week ({7 - availableDays.length} rest days).
                </p>
              </div>

              {/* Daily Target Capacity Slider */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    Available Hours on Study Days:
                  </span>
                  <span className="font-mono font-bold text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                    {dailyHours} Hours / Day
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>1 Hour (Light)</span>
                  <span>4 Hours (Typical Full-Time)</span>
                  <span>8 Hours (Intensive)</span>
                </div>
              </div>

              {/* Weekly Budget Summary Strip */}
              <div className="p-3 rounded-xl bg-[#090D18] border border-cyan-500/20 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Weekly Study Capacity</span>
                  <span className="text-base font-black text-cyan-300">{weeklyCapacity} Hours / Week</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Course Load</span>
                  <span className="text-base font-black text-pink-300">{totalTaskHoursNeeded} Hours Needed</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Suggested Plan Review & Deficit Analysis */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  Workload Feasibility & Suggested Plan
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Here is how your study personality pairs with your upcoming assignments and exams:
                </p>
              </div>

              {/* Feasibility Alert Box */}
              {hasDeficit ? (
                <div className="p-3.5 rounded-xl bg-pink-950/60 border border-pink-500/50 space-y-2">
                  <div className="flex items-start gap-2 text-pink-300">
                    <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs">Time Deficit Flagged Ahead of Deadlines!</div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Based on your available study days ({availableDays.length} days/week at {dailyHours}h/day), you do not have enough available hours before {deficitWarnings.length} upcoming assignment deadline(s).
                      </p>
                    </div>
                  </div>

                  {deficitWarnings.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {deficitWarnings.map((warn) => (
                        <div
                          key={warn.taskId}
                          className="p-2 rounded-lg bg-slate-950/80 border border-pink-500/30 text-[11px] flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-white">{warn.className}: </span>
                            <span className="text-slate-300">{warn.title}</span>
                            <span className="text-[10px] text-slate-500 block">
                              Due: {warn.dueDate} · Needs {warn.allocatedHours}h prep
                            </span>
                          </div>
                          <span className="text-[10px] font-black text-pink-400 bg-pink-950 px-2 py-0.5 rounded border border-pink-800 shrink-0">
                            Deficit: -{warn.deficitHours.toFixed(1)}h
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] text-pink-200/90 pt-1">
                    <strong>Suggested Remedy:</strong> Increase your daily capacity to {(dailyHours + 1.0).toFixed(1)}h or add 1 more day to your study schedule to avoid cramming.
                  </div>
                </div>
              ) : isTight ? (
                <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-500/50 flex items-start gap-2 text-amber-200 text-xs">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Tight Schedule, But Achievable</div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Your course load takes up nearly all of your {weeklyCapacity}h weekly budget. Sticking to your daily target will ensure you finish on time with zero last-minute rush.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex items-start gap-2 text-emerald-200 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Healthy & Sustainable Study Plan!</div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Great balance! You have {weeklyCapacity}h available capacity for {totalTaskHoursNeeded}h of required coursework. You have built-in buffer time for rest and unexpected delays.
                    </p>
                  </div>
                </div>
              )}

              {/* Preferences Summary Recap Card */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Active Configuration Profile
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Pacing Style:</span>
                    <span className="font-bold text-cyan-300">
                      {pacing === 'EARLY_REGULAR'
                        ? '⚡ Start Early & Steady'
                        : pacing === 'BALANCED'
                        ? '⚖️ Balanced Lead-Time'
                        : '🎯 Closer to Deadlines'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Session Length:</span>
                    <span className="font-bold text-pink-300">
                      {sessionLength === 'SHORT'
                        ? '30-45 min (Pomodoro)'
                        : sessionLength === 'STANDARD'
                        ? '60-90 min (Standard)'
                        : '2-3+ hours (Deep Work)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Active Study Days:</span>
                    <span className="font-bold text-slate-200">
                      {availableDays.length === 7 ? 'Every Day' : `${availableDays.length} Days/Week`}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Daily Target Cap:</span>
                    <span className="font-bold text-slate-200">{dailyHours} Hours/Day</span>
                  </div>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Choose Planning Approach:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPlanningMode('SUGGESTED')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      planningMode === 'SUGGESTED'
                        ? 'bg-cyan-950/40 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-between">
                      <span>✨ Use Suggested Plan</span>
                      {planningMode === 'SUGGESTED' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Engine dynamically auto-allocates tasks across your active days.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlanningMode('MANUAL')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      planningMode === 'MANUAL'
                        ? 'bg-pink-950/40 border-pink-400 text-pink-200 shadow-[0_0_12px_rgba(255,0,127,0.25)]'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-between">
                      <span>🛠️ Plan Manually</span>
                      {planningMode === 'MANUAL' && <Check className="w-3.5 h-3.5 text-pink-400" />}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      You manually arrange study days while keeping deficit warnings.
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation & Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-slate-500 hover:text-slate-400 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => handleComplete(false)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                Save Preferences Only
              </button>
              <button
                type="button"
                onClick={() => handleComplete(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(255,0,127,0.4)] cursor-pointer active:scale-95 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>Apply Suggested Plan</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
