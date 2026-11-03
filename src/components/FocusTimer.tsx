import React, { useState, useEffect } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { Task } from '../types';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Volume2,
  VolumeX,
  Sparkles,
  Flame,
  Award,
} from 'lucide-react';

interface FocusTimerProps {
  onClose: () => void;
}

export const FocusTimer: React.FC<FocusTimerProps> = ({ onClose }) => {
  const { activeFocusTask, setActiveFocusTask, completeFocusSession, tasks, courses } = usePlanner();

  // Timer settings
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'library'>('none');
  const [reflection, setReflection] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);

  // If no active task is set, default to first uncompleted task
  const currentTask = activeFocusTask || tasks.find((t) => t.status !== 'completed') || tasks[0];
  const currentCourse = currentTask ? courses.find((c) => c.id === currentTask.courseId) : null;

  // Adjust secondsLeft when selectedMinutes changes (if not running)
  const handleSelectPreset = (minutes: number) => {
    setSelectedMinutes(minutes);
    if (!isActive) {
      setSecondsLeft(minutes * 60);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      setIsActive(false);
      handleFinishSession();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft]);

  const togglePlayPause = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsLeft(selectedMinutes * 60);
  };

  const handleFinishSession = () => {
    if (!currentTask) return;
    const elapsedMinutes = Math.max(1, Math.round((selectedMinutes * 60 - secondsLeft) / 60));
    completeFocusSession(currentTask.id, elapsedMinutes, reflection);
    setShowCelebration(true);
    setTimeout(() => {
      setShowCelebration(false);
      onClose();
    }, 2000);
  };

  // Format time
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Progress percentage for circular ring
  const totalSeconds = selectedMinutes * 60;
  const progressPercent = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 text-white rounded-3xl shadow-2xl border border-slate-800 w-full max-w-lg overflow-hidden relative">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Deep Work & Focus Sprint
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center">
          {/* Active Task Info */}
          {currentTask && (
            <div className="w-full text-center mb-6">
              {currentCourse && (
                <span
                  className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white mb-2 shadow-sm"
                  style={{ backgroundColor: currentCourse.color }}
                >
                  {currentCourse.code} · {currentCourse.name}
                </span>
              )}
              <h2 className="text-lg font-bold text-white max-w-md mx-auto line-clamp-2">
                {currentTask.title}
              </h2>
              {currentTask.notes && (
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">{currentTask.notes}</p>
              )}
            </div>
          )}

          {/* Preset Buttons */}
          <div className="flex items-center gap-2 mb-6">
            {[
              { min: 15, label: '15m Quick' },
              { min: 25, label: '25m Pomodoro' },
              { min: 50, label: '50m Deep Work' },
            ].map((preset) => (
              <button
                key={preset.min}
                type="button"
                onClick={() => handleSelectPreset(preset.min)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedMinutes === preset.min
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-105'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Circular Countdown Ring */}
          <div className="relative w-56 h-56 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-slate-800"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-blue-500 transition-all duration-300"
                strokeWidth="6"
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-mono font-bold tracking-tighter text-white">
                {timeFormatted}
              </span>
              <span className="text-xs text-slate-400 mt-1">
                {isActive ? 'Sprint in progress...' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={resetTimer}
              className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={togglePlayPause}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 transition-transform active:scale-95 cursor-pointer"
            >
              {isActive ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
            </button>

            <button
              onClick={handleFinishSession}
              className="p-3 rounded-full bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-400 hover:text-white transition-colors cursor-pointer border border-emerald-500/40"
              title="Mark Topic Completed & Log Sprint"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          </div>

          {/* Ambient Sound Simulator */}
          <div className="flex items-center gap-2 mt-6 pt-5 border-t border-slate-800 text-xs text-slate-400">
            <span className="text-slate-500 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              Focus Atmosphere:
            </span>
            <button
              onClick={() => setAmbientSound('none')}
              className={`px-2.5 py-1 rounded-md text-[11px] cursor-pointer ${
                ambientSound === 'none' ? 'bg-slate-700 text-white font-semibold' : 'hover:text-slate-200'
              }`}
            >
              Quiet
            </button>
            <button
              onClick={() => setAmbientSound('rain')}
              className={`px-2.5 py-1 rounded-md text-[11px] cursor-pointer ${
                ambientSound === 'rain' ? 'bg-blue-600/40 text-blue-300 font-semibold' : 'hover:text-slate-200'
              }`}
            >
              🌧️ Rain Lo-fi
            </button>
            <button
              onClick={() => setAmbientSound('library')}
              className={`px-2.5 py-1 rounded-md text-[11px] cursor-pointer ${
                ambientSound === 'library' ? 'bg-indigo-600/40 text-indigo-300 font-semibold' : 'hover:text-slate-200'
              }`}
            >
              📚 Library Quiet
            </button>
          </div>

          {/* Finish & Log Session Button */}
          <button
            onClick={handleFinishSession}
            className="w-full mt-6 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>Finish & Record Study Block</span>
          </button>
        </div>

        {/* Celebration Overlay */}
        {showCelebration && (
          <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center z-20 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Focus Session Logged!</h3>
            <p className="text-xs text-slate-300 mt-1">
              Study streak increased! Exam readiness score updated.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
