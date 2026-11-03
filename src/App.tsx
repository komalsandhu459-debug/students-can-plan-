import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  RotateCcw,
  Flame,
  Zap,
  Gamepad2,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  BookOpen,
  ArrowRight,
  Sliders,
  Check,
  Edit2,
  Share2,
  User,
  UserPlus,
  LogIn,
  LogOut,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ChecklistItem {
  id: string;
  className: string;
  classColor: string; // neon color
  title: string;
  dueDate: string; // YYYY-MM-DD
  allocatedHours: number;
  scheduledDay: string; // Allocated study day
  priority: 'CRITICAL' | 'NORMAL' | 'BONUS';
  completed: boolean;
  notes?: string;
}

const NEON_COLORS = [
  { name: 'Cyan Blast', color: '#00F0FF', border: 'border-cyan-400', glow: 'shadow-cyan-500/30' },
  { name: 'Neon Fuchsia', color: '#FF007F', border: 'border-pink-500', glow: 'shadow-pink-500/30' },
  { name: 'Laser Lime', color: '#39FF14', border: 'border-emerald-400', glow: 'shadow-emerald-500/30' },
  { name: 'Arcade Amber', color: '#FFE600', border: 'border-amber-400', glow: 'shadow-amber-500/30' },
  { name: 'Cyber Violet', color: '#B026FF', border: 'border-purple-400', glow: 'shadow-purple-500/30' },
];

const getFutureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

const SAMPLE_SCHEDULES: { label: string; items: ChecklistItem[] }[] = [
  {
    label: '⚡ College Finals Sprint (CS & Math)',
    items: [
      {
        id: 'c-1',
        className: 'CS 106B',
        classColor: '#00F0FF',
        title: 'Review Binary Trees & Graph Traversal (BFS/DFS)',
        dueDate: getFutureDate(3),
        allocatedHours: 2.0,
        scheduledDay: 'Today',
        priority: 'CRITICAL',
        completed: false,
        notes: 'Solve 3 recursion practice questions without hints.',
      },
      {
        id: 'c-2',
        className: 'MATH 51',
        classColor: '#B026FF',
        title: 'Eigenvalues & Matrix Diagonalization Problem Set',
        dueDate: getFutureDate(4),
        allocatedHours: 1.5,
        scheduledDay: 'Today',
        priority: 'NORMAL',
        completed: false,
        notes: 'Double-check determinant calculation shortcuts.',
      },
      {
        id: 'c-3',
        className: 'BIO 82',
        classColor: '#39FF14',
        title: 'Mendelian Genetics & Linkage Mapping Practice',
        dueDate: getFutureDate(5),
        allocatedHours: 1.5,
        scheduledDay: 'Tomorrow',
        priority: 'NORMAL',
        completed: false,
        notes: 'Review recombinant chromosome frequency rules.',
      },
      {
        id: 'c-4',
        className: 'CS 106B',
        classColor: '#00F0FF',
        title: 'Timed Midterm Mock Exam (80 min simulation)',
        dueDate: getFutureDate(7),
        allocatedHours: 2.5,
        scheduledDay: 'In 2 Days',
        priority: 'CRITICAL',
        completed: false,
        notes: 'Simulate quiet test hall environment.',
      },
    ],
  },
  {
    label: '🧬 Bio & Chem Midterm Rush',
    items: [
      {
        id: 'c-5',
        className: 'CHEM 33',
        classColor: '#FF007F',
        title: 'Stereochemistry & Reaction Mechanism Flashcards',
        dueDate: getFutureDate(2),
        allocatedHours: 1.0,
        scheduledDay: 'Today',
        priority: 'CRITICAL',
        completed: false,
        notes: 'Focus on SN1 vs SN2 arrow-pushing.',
      },
      {
        id: 'c-6',
        className: 'BIO 82',
        classColor: '#39FF14',
        title: 'Cellular Respiration ATP Accounting Diagrams',
        dueDate: getFutureDate(3),
        allocatedHours: 1.5,
        scheduledDay: 'Today',
        priority: 'NORMAL',
        completed: false,
        notes: 'Trace electron transport chain protons.',
      },
      {
        id: 'c-7',
        className: 'CHEM 33',
        classColor: '#FF007F',
        title: 'Spectrometry (NMR & IR) Peak Identification',
        dueDate: getFutureDate(5),
        allocatedHours: 2.0,
        scheduledDay: 'Tomorrow',
        priority: 'NORMAL',
        completed: false,
        notes: 'Identify carbonyl and alcohol peak signatures.',
      },
    ],
  },
];

interface UserProfile {
  name: string;
  username: string;
  email: string;
  role: 'student' | 'classmate';
}

const DEFAULT_USERS: UserProfile[] = [
  { name: 'Alex Chen', username: 'alex_c', email: 'alex@stanford.edu', role: 'student' },
  { name: 'Maya Patel', username: 'maya_p', email: 'maya@stanford.edu', role: 'classmate' },
];

export default function App() {
  // Current user account state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('arcade_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_USERS[0];
  });

  // Sign up / Sign in Modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signup' | 'signin'>('signup');
  const [signUpName, setSignUpName] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpRole, setSignUpRole] = useState<'student' | 'classmate'>('classmate');
  const [signInIdentifier, setSignInIdentifier] = useState('');

  // Customizable Planner Name & Tagline state
  const [plannerTitle, setPlannerTitle] = useState<string>(() => {
    return localStorage.getItem('arcade_planner_title') || 'STUDY PLANNER';
  });
  const [plannerTagline, setPlannerTagline] = useState<string>(() => {
    return (
      localStorage.getItem('arcade_planner_tagline') ||
      'Drop in your deadlines. Let smart scheduling map out your study time so you never cram.'
    );
  });
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);
  const [tempPlannerTitle, setTempPlannerTitle] = useState(plannerTitle);
  const [tempPlannerTagline, setTempPlannerTagline] = useState(plannerTagline);

  // Sync title & tagline to localStorage
  useEffect(() => {
    localStorage.setItem('arcade_planner_title', plannerTitle);
  }, [plannerTitle]);

  useEffect(() => {
    localStorage.setItem('arcade_planner_tagline', plannerTagline);
  }, [plannerTagline]);

  // Persistence via localStorage with immediate zero-login fallback
  const [items, setItems] = useState<ChecklistItem[]>(() => {
    const saved = localStorage.getItem('arcade_study_checklist');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return SAMPLE_SCHEDULES[0].items;
  });

  // Daily target hours
  const [dailyHoursTarget, setDailyHoursTarget] = useState<number>(() => {
    const saved = localStorage.getItem('arcade_daily_hours');
    return saved ? Number(saved) : 4.0;
  });

  // Modal / Form state for Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const [formClassName, setFormClassName] = useState('CS 106B');
  const [formClassColor, setFormClassColor] = useState(NEON_COLORS[0].color);
  const [formTitle, setFormTitle] = useState('');
  const [formDueDate, setFormDueDate] = useState(getFutureDate(4));
  const [formHours, setFormHours] = useState(1.5);
  const [formPriority, setFormPriority] = useState<'CRITICAL' | 'NORMAL' | 'BONUS'>('NORMAL');
  const [formNotes, setFormNotes] = useState('');

  // Save user profile to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('arcade_user_profile', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('arcade_study_checklist', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('arcade_daily_hours', String(dailyHoursTarget));
  }, [dailyHoursTarget]);

  // Checklist calculations
  const totalItems = items.length;
  const completedItems = items.filter((i) => i.completed).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  const totalHoursAllocated = items.reduce((acc, i) => acc + (i.completed ? 0 : i.allocatedHours), 0);

  // Time allocation logic: automatically assign smart study day to avoid cramming
  const recalculateAllocations = (currentItems: ChecklistItem[]) => {
    const sorted = [...currentItems].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );

    let cumulativeHours = 0;
    return sorted.map((item) => {
      cumulativeHours += item.allocatedHours;
      let scheduledDay = 'Today';
      if (cumulativeHours > dailyHoursTarget * 2) {
        scheduledDay = 'In 2 Days';
      } else if (cumulativeHours > dailyHoursTarget) {
        scheduledDay = 'Tomorrow';
      }
      return { ...item, scheduledDay };
    });
  };

  const handleToggleCheck = (id: string) => {
    setItems((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          const nextState = !item.completed;
          if (nextState) {
            // Arcade victory confetti!
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.7 },
              colors: ['#00F0FF', '#FF007F', '#39FF14', '#FFE600'],
            });
          }
          return { ...item, completed: nextState };
        }
        return item;
      });
      return updated;
    });
  };

  const handleOpenAdd = () => {
    setEditingItemId(null);
    setFormClassName('CS 101');
    setFormClassColor(NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)].color);
    setFormTitle('');
    setFormDueDate(getFutureDate(3));
    setFormHours(1.5);
    setFormPriority('NORMAL');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ChecklistItem) => {
    setEditingItemId(item.id);
    setFormClassName(item.className);
    setFormClassColor(item.classColor);
    setFormTitle(item.title);
    setFormDueDate(item.dueDate);
    setFormHours(item.allocatedHours);
    setFormPriority(item.priority);
    setFormNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formClassName.trim()) return;

    if (editingItemId) {
      setItems((prev) => {
        const updated = prev.map((item) =>
          item.id === editingItemId
            ? {
                ...item,
                className: formClassName.trim().toUpperCase(),
                classColor: formClassColor,
                title: formTitle.trim(),
                dueDate: formDueDate,
                allocatedHours: formHours,
                priority: formPriority,
                notes: formNotes.trim() || undefined,
              }
            : item
        );
        return recalculateAllocations(updated);
      });
    } else {
      const newItem: ChecklistItem = {
        id: `item-${Date.now()}`,
        className: formClassName.trim().toUpperCase(),
        classColor: formClassColor,
        title: formTitle.trim(),
        dueDate: formDueDate,
        allocatedHours: formHours,
        scheduledDay: 'Today',
        priority: formPriority,
        completed: false,
        notes: formNotes.trim() || undefined,
      };
      setItems((prev) => recalculateAllocations([...prev, newItem]));
    }

    setIsModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => recalculateAllocations(prev.filter((i) => i.id !== id)));
  };

  const handleLoadSample = (sample: typeof SAMPLE_SCHEDULES[0]) => {
    setItems(recalculateAllocations(sample.items));
  };

  const handleResetChecklist = () => {
    setItems((prev) => prev.map((i) => ({ ...i, completed: false })));
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans selection:bg-pink-500 selection:text-white">
      {/* Glow ambient effects */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed top-1/3 right-10 w-96 h-96 bg-pink-500/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Retro Arcade Header */}
      <header className="border-b border-cyan-500/20 bg-[#0B0F19]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-3.5 shadow-[0_4px_25px_rgba(0,240,255,0.08)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-[1.5px] shadow-[0_0_15px_rgba(0,240,255,0.4)]">
              <div className="w-full h-full bg-[#07090E] rounded-[10px] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTempPlannerTitle(plannerTitle);
                    setTempPlannerTagline(plannerTagline);
                    setIsTitleModalOpen(true);
                  }}
                  className="font-black text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 drop-shadow-[0_0_8px_rgba(0,240,255,0.4)] uppercase hover:opacity-90 flex items-center gap-1.5 cursor-pointer text-left"
                  title="Click to rename your planner"
                >
                  <span>{plannerTitle}</span>
                  <Edit2 className="w-3.5 h-3.5 text-cyan-400 opacity-60 hover:opacity-100" />
                </button>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_8px_rgba(0,240,255,0.3)]">
                  NEON V1
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wide hidden sm:block">
                For Classmates · Intelligent Time Allocation · Anti-Cram Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sign Up / Account Tab */}
            <button
              onClick={() => {
                setAuthTab('signup');
                setIsAuthModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(255,0,127,0.2)] active:scale-95"
              title="Sign up as a student or classmate, or switch accounts"
            >
              <UserPlus className="w-3.5 h-3.5 text-pink-400" />
              <span>{currentUser ? currentUser.name : 'Sign Up'}</span>
              <span className="text-[9px] uppercase font-black px-1.5 py-0.2 rounded bg-pink-500/30 text-pink-200">
                {currentUser ? currentUser.role : 'Join'}
              </span>
            </button>

            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)] hidden sm:flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-pulse" />
              <span>{completedItems}/{totalItems} CLEAR</span>
            </span>

            <button
              onClick={handleOpenAdd}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-[#07090E] font-black text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden xs:inline">Add Task</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6">
        {/* Neon Hero & Opening Words Banner */}
        <section className="relative rounded-2xl bg-gradient-to-b from-[#101524] to-[#0A0D16] border border-cyan-500/30 p-5 sm:p-6 shadow-[0_0_30px_rgba(0,240,255,0.12)] overflow-hidden">
          {/* Subtle retro grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #00F0FF 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          ></div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-xs font-semibold shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
                <span>Smart Study Allocation Active</span>
              </div>

              {/* Rename Planner Quick Button */}
              <button
                type="button"
                onClick={() => {
                  setTempPlannerTitle(plannerTitle);
                  setTempPlannerTagline(plannerTagline);
                  setIsTitleModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.15)] active:scale-95"
                title="Customize planner name and subtitle"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Name Your Planner</span>
              </button>
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
              {plannerTagline}
            </h1>

            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              <strong>Short instruction:</strong> Review today’s allocated tasks below. Hit the checkmark or press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 font-mono text-[10px]">Enter</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 font-mono text-[10px]">Space</kbd> as you complete study blocks. The engine spreads upcoming deadlines so you never cram.
            </p>

            {/* Quick Fictional Preset Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium text-[11px]">Load Sample:</span>
              {SAMPLE_SCHEDULES.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleLoadSample(s)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-400 hover:text-cyan-300 text-slate-300 transition-all cursor-pointer text-[11px] font-semibold active:scale-95"
                >
                  {s.label}
                </button>
              ))}
              <button
                onClick={handleResetChecklist}
                className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-pink-400 hover:text-pink-300 text-slate-400 transition-all cursor-pointer text-[11px] flex items-center gap-1 ml-auto"
                title="Uncheck all items to start fresh"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Checks</span>
              </button>
            </div>
          </div>
        </section>

        {/* Clear Result Card: Allocation Breakdown */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-[#0D121F] border border-cyan-500/20 shadow-[0_0_15px_rgba(0,240,255,0.05)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time Needed Today</div>
              <div className="text-xl font-black text-cyan-300">
                {items
                  .filter((i) => !i.completed && i.scheduledDay === 'Today')
                  .reduce((acc, i) => acc + i.allocatedHours, 0)}
                h <span className="text-xs text-slate-400 font-normal">/ {dailyHoursTarget}h cap</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0D121F] border border-pink-500/20 shadow-[0_0_15px_rgba(255,0,127,0.05)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-500/10 border border-pink-400/30 flex items-center justify-center text-pink-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Next Upcoming Deadline</div>
              <div className="text-sm font-black text-pink-300 truncate max-w-[200px]">
                {items.find((i) => !i.completed)?.dueDate || 'All Clear!'}
              </div>
            </div>
          </div>
        </section>

        {/* Simple Progress Bar */}
        <section className="bg-[#0B0F19] rounded-xl border border-slate-800 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Checklist Progress Status
            </span>
            <span className="font-mono font-bold text-yellow-300">
              {completedItems} of {totalItems} Tasks Done ({progressPercent}%)
            </span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-3 p-0.5 border border-slate-700/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400 transition-all duration-300 shadow-[0_0_12px_rgba(0,240,255,0.5)]"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {progressPercent === 100 && (
            <div className="p-2.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center flex items-center justify-center gap-2 animate-in fade-in">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span>ALL CLEAR! You have finished every allocated study block with zero cramming!</span>
            </div>
          )}
        </section>

        {/* Interactive Checklist (Core Deliverable) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              Your Study Checklist
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleOpenAdd}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Item</span>
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="p-8 rounded-2xl border-2 border-dashed border-slate-800 text-center space-y-3 bg-[#0A0D16]">
              <div className="w-12 h-12 rounded-full bg-slate-900 text-cyan-400 flex items-center justify-center mx-auto border border-cyan-500/20">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-200">Your study checklist is empty</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Add an assignment or exam due date to let the smart allocator schedule your study hours without cramming.
              </p>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)]"
              >
                + Add First Due Date
              </button>
            </div>
          ) : (
            <div className="space-y-2.5" role="list">
              {items.map((item) => {
                const isOverdue = item.dueDate < new Date().toISOString().split('T')[0] && !item.completed;

                return (
                  <div
                    key={item.id}
                    role="listitem"
                    className={`rounded-xl border transition-all duration-200 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      item.completed
                        ? 'bg-[#080B12]/80 border-slate-800/80 opacity-60'
                        : 'bg-[#0D121F] border-slate-800 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.08)]'
                    }`}
                  >
                    {/* Left: Checkbox & Info */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {/* Keyboard Accessible Checkbox */}
                      <button
                        type="button"
                        onClick={() => handleToggleCheck(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            handleToggleCheck(item.id);
                          }
                        }}
                        aria-label={`Mark ${item.title} as ${item.completed ? 'incomplete' : 'completed'}`}
                        className="mt-0.5 text-slate-400 hover:text-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-600 hover:text-cyan-400" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {/* Class Tag */}
                          <span
                            className="text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider text-slate-950 shadow-xs"
                            style={{ backgroundColor: item.classColor }}
                          >
                            {item.className}
                          </span>

                          {/* Priority badge */}
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${
                              item.priority === 'CRITICAL'
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                                : item.priority === 'NORMAL'
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {item.priority}
                          </span>

                          {/* Allocation badge */}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-300 border border-yellow-400/30 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-yellow-400" />
                            <span>{item.scheduledDay} ({item.allocatedHours}h)</span>
                          </span>

                          {isOverdue && (
                            <span className="text-[10px] font-bold text-red-400 bg-red-950/80 px-1.5 py-0.5 rounded border border-red-500/30">
                              Overdue!
                            </span>
                          )}
                        </div>

                        <h3
                          className={`text-sm font-bold leading-snug ${
                            item.completed ? 'line-through text-slate-500' : 'text-white'
                          }`}
                        >
                          {item.title}
                        </h3>

                        {item.notes && (
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.notes}</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Due Date & Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-400 border-t sm:border-t-0 border-slate-800/80 pt-2 sm:pt-0 shrink-0">
                      <div className="flex items-center gap-1 font-mono text-[11px] text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Due: {item.dueDate}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
                          title="Edit this item"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                          title="Delete this item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Daily Capacity Slider */}
        <section className="p-4 rounded-xl bg-[#0B0F19] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Adjust Daily Study Target Capacity
            </span>
            <span className="font-mono font-bold text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
              {dailyHoursTarget} Hours / Day
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={dailyHoursTarget}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setDailyHoursTarget(val);
              setItems((prev) => recalculateAllocations(prev));
            }}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <p className="text-[11px] text-slate-500">
            Moving this slider instantly shifts future tasks forward or backward so daily study blocks fit your available time.
          </p>
        </section>
      </main>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#0D121F] text-slate-100 rounded-2xl border border-cyan-500/40 w-full max-w-md p-6 shadow-[0_0_35px_rgba(0,240,255,0.2)] animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black tracking-wider text-cyan-300 uppercase flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                {editingItemId ? 'Edit Study Task' : 'Add New Class & Due Date'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Class / Subject Code</label>
                  <input
                    type="text"
                    required
                    value={formClassName}
                    onChange={(e) => setFormClassName(e.target.value)}
                    placeholder="e.g. CS 106B or BIO 82"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Time Needed (Hours)</label>
                  <input
                    type="number"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={formHours}
                    onChange={(e) => setFormHours(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Assignment / Exam Description</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Chapter 4 Practice Exam / Research Essay Draft"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="CRITICAL">Critical (High Weight/Exam)</option>
                    <option value="NORMAL">Normal (Regular Homework)</option>
                    <option value="BONUS">Bonus (Reading / Extra credit)</option>
                  </select>
                </div>
              </div>

              {/* Neon color badge picker */}
              <div>
                <label className="block font-bold text-slate-300 mb-1.5">Class Badge Color</label>
                <div className="flex items-center gap-2.5">
                  {NEON_COLORS.map((nc) => (
                    <button
                      key={nc.color}
                      type="button"
                      onClick={() => setFormClassColor(nc.color)}
                      className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                        formClassColor === nc.color
                          ? 'ring-2 ring-white scale-110 shadow-[0_0_10px_currentColor]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: nc.color }}
                      title={nc.name}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Study Notes (Optional)</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Consult TA office hours or review lecture 5 slides."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                >
                  {editingItemId ? 'Update Task' : 'Add to Checklist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sign Up / Sign In Auth Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0D121F] text-slate-100 rounded-2xl border border-pink-500/40 w-full max-w-md p-6 shadow-[0_0_40px_rgba(255,0,127,0.25)] animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-wider text-pink-300 uppercase">
                    Classmate Account Portal
                  </h3>
                  <p className="text-[10px] text-slate-400">Sign up or switch academic profile</p>
                </div>
              </div>
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Demo Accounts Switcher */}
            <div className="mb-4 p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                ⚡ 1-Click Quick Test Accounts:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_USERS.map((user) => (
                  <button
                    key={user.username}
                    type="button"
                    onClick={() => {
                      setCurrentUser(user);
                      setIsAuthModalOpen(false);
                      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
                    }}
                    className={`p-2 rounded-lg text-left text-xs border transition-all cursor-pointer ${
                      currentUser?.username === user.username
                        ? 'bg-pink-500/20 border-pink-500 text-pink-200 shadow-[0_0_10px_rgba(255,0,127,0.3)]'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>{user.name}</span>
                      {currentUser?.username === user.username && <Check className="w-3.5 h-3.5 text-pink-400" />}
                    </div>
                    <span className="text-[10px] uppercase font-bold text-cyan-400">
                      {user.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex rounded-lg bg-slate-950 p-1 mb-4 border border-slate-800">
              <button
                type="button"
                onClick={() => setAuthTab('signup')}
                className={`flex-1 py-1.5 text-xs font-black uppercase tracking-wider rounded transition-all cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-pink-600 text-white shadow-[0_0_10px_rgba(255,0,127,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('signin')}
                className={`flex-1 py-1.5 text-xs font-black uppercase tracking-wider rounded transition-all cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-pink-600 text-white shadow-[0_0_10px_rgba(255,0,127,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
            </div>

            {/* Sign Up Tab Form */}
            {authTab === 'signup' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!signUpName.trim() || !signUpUsername.trim()) return;
                  const newUser: UserProfile = {
                    name: signUpName.trim(),
                    username: signUpUsername.trim(),
                    email: signUpEmail.trim() || `${signUpUsername.trim()}@university.edu`,
                    role: signUpRole,
                  };
                  setCurrentUser(newUser);
                  setIsAuthModalOpen(false);
                  confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="e.g. Jordan Lee"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Choose Username</label>
                  <input
                    type="text"
                    required
                    value={signUpUsername}
                    onChange={(e) => setSignUpUsername(e.target.value)}
                    placeholder="e.g. jordan_classmate"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">College Email (Optional)</label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="e.g. jordan@university.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Select Your Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpRole('classmate')}
                      className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                        signUpRole === 'classmate'
                          ? 'border-pink-500 bg-pink-500/20 text-pink-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      <div className="font-bold">🤝 Classmate</div>
                      <div className="text-[10px] text-slate-400">Study peer & buddy</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignUpRole('student')}
                      className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                        signUpRole === 'student'
                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      <div className="font-bold">🎓 Student</div>
                      <div className="text-[10px] text-slate-400">Primary student</div>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,0,127,0.4)] cursor-pointer"
                  >
                    Complete Sign Up & Enter Planner
                  </button>
                </div>
              </form>
            ) : (
              /* Sign In Tab Form */
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!signInIdentifier.trim()) return;
                  const found = DEFAULT_USERS.find(
                    (u) =>
                      u.username.toLowerCase() === signInIdentifier.toLowerCase() ||
                      u.email.toLowerCase() === signInIdentifier.toLowerCase()
                  );
                  setCurrentUser(
                    found || {
                      name: signInIdentifier.split('@')[0],
                      username: signInIdentifier.split('@')[0],
                      email: signInIdentifier.includes('@') ? signInIdentifier : `${signInIdentifier}@university.edu`,
                      role: 'classmate',
                    }
                  );
                  setIsAuthModalOpen(false);
                  confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Username or College Email</label>
                  <input
                    type="text"
                    required
                    value={signInIdentifier}
                    onChange={(e) => setSignInIdentifier(e.target.value)}
                    placeholder="e.g. alex_c or alex@stanford.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    defaultValue="••••••••"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                  >
                    Sign In to Study Planner
                  </button>
                </div>
              </form>
            )}

            {/* Logout button if logged in */}
            {currentUser && (
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Signed in as <strong className="text-white">@{currentUser.username}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('arcade_user_profile');
                    setCurrentUser(null);
                    setIsAuthModalOpen(false);
                  }}
                  className="text-pink-400 hover:text-pink-300 font-bold cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customize Planner Name & Tagline Modal */}
      {isTitleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0D121F] text-slate-100 rounded-2xl border border-cyan-500/40 w-full max-w-md p-6 shadow-[0_0_40px_rgba(0,240,255,0.25)] animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-wider text-cyan-300 uppercase">
                    Customize Your Planner
                  </h3>
                  <p className="text-[10px] text-slate-400">Personalize your planner title and main banner phrase</p>
                </div>
              </div>
              <button
                onClick={() => setIsTitleModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tempPlannerTitle.trim()) return;
                setPlannerTitle(tempPlannerTitle.trim());
                setPlannerTagline(tempPlannerTagline.trim() || 'Drop in your deadlines. Let smart scheduling map out your study time so you never cram.');
                setIsTitleModalOpen(false);
                confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Planner Title (Displays in Header)
                </label>
                <input
                  type="text"
                  required
                  value={tempPlannerTitle}
                  onChange={(e) => setTempPlannerTitle(e.target.value)}
                  placeholder="e.g. ALEX'S STUDY PLANNER"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Banner Tagline / Mission Phrase
                </label>
                <textarea
                  rows={3}
                  required
                  value={tempPlannerTagline}
                  onChange={(e) => setTempPlannerTagline(e.target.value)}
                  placeholder="e.g. Drop in your deadlines. Let smart scheduling map out your study time so you never cram."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Quick Preset Ideas */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  ⚡ Quick Ideas / Presets:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { title: 'FINALS SPRINT TERMINAL', tagline: 'Master every course milestone before exams collide.' },
                    { title: 'PRE-MED STUDY HUB', tagline: 'Consistent daily focus sprints without the all-nighter burnout.' },
                    { title: 'CS & MATH GRIND', tagline: 'Crush algorithmic problem sets and lab projects on schedule.' },
                    { title: '4.0 GPA ACADEMIC QUEST', tagline: 'Drop in your deadlines. Let smart scheduling map out your study time so you never cram.' },
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTempPlannerTitle(preset.title);
                        setTempPlannerTagline(preset.tagline);
                      }}
                      className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-left text-[10px] text-slate-300 transition-colors cursor-pointer"
                    >
                      <div className="font-bold text-cyan-300 truncate">{preset.title}</div>
                      <div className="text-slate-500 truncate">{preset.tagline}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTitleModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer"
                >
                  Save & Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Neon Arcade Study Planner · Spaced repetition & smart allocation</span>
          <span>Zero login required · Persists across browser reloads</span>
        </div>
      </footer>
    </div>
  );
}
