import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  RotateCcw,
  BookOpen,
  AlertCircle,
  AlertTriangle,
  Check,
  Edit2,
  User,
  UserPlus,
  X,
  Cloud,
  Lock,
  Eye,
  EyeOff,
  Database,
  ChevronDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  getDoc,
} from 'firebase/firestore';
import { SemesterPlanner } from './components/SemesterPlanner';
import {
  StudyPreferencesModal,
  StudyPreferences,
  DeficitWarning,
} from './components/StudyPreferencesModal';
import { SupabaseConnectModal } from './components/SupabaseConnectModal';
import { isSupabaseConfigured, getSupabase } from './supabase';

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

const COURSE_COLORS = [
  { name: 'Sky', color: '#38BDF8', border: 'border-sky-400' },
  { name: 'Teal', color: '#2DD4BF', border: 'border-teal-400' },
  { name: 'Violet', color: '#A78BFA', border: 'border-violet-400' },
  { name: 'Indigo', color: '#818CF8', border: 'border-indigo-400' },
  { name: 'Mint', color: '#34D399', border: 'border-emerald-400' },
];

const formatLocalDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseLocalDate = (ymd: string): Date => {
  const parts = ymd.split('-').map(Number);
  if (parts.length === 3 && !parts.some(isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
  }
  const parsed = new Date(ymd);
  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

const getFutureDate = (daysAhead: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysAhead);
  return formatLocalDate(d);
};

interface SampleSchedule {
  id: string;
  tabLabel: string;
  badge: string;
  label: string;
  items: ChecklistItem[];
}

const SAMPLE_SCHEDULES: SampleSchedule[] = [
  {
    id: 'cs-math',
    tabLabel: 'CS & Math Sprint',
    badge: 'STEM',
    label: 'College Finals Sprint (CS & Math)',
    items: [
      {
        id: 'c-1',
        className: 'CS 106B',
        classColor: '#38BDF8',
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
        classColor: '#A78BFA',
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
        classColor: '#34D399',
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
        classColor: '#38BDF8',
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
    id: 'bio-chem',
    tabLabel: 'Bio & Chem Rush',
    badge: 'Pre-Med',
    label: 'Bio & Chem Midterm Rush',
    items: [
      {
        id: 'c-5',
        className: 'CHEM 33',
        classColor: '#2DD4BF',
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
        classColor: '#34D399',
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
        classColor: '#2DD4BF',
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
  {
    id: 'humanities',
    tabLabel: 'Humanities & Ethics',
    badge: 'Arts & Law',
    label: 'Humanities, Law & Econ Review',
    items: [
      {
        id: 'c-8',
        className: 'PHIL 20',
        classColor: '#818CF8',
        title: 'Utilitarianism vs Deontology Essay Outline',
        dueDate: getFutureDate(3),
        allocatedHours: 2.0,
        scheduledDay: 'Today',
        priority: 'CRITICAL',
        completed: false,
        notes: 'Review Kantian categorical imperative formulations.',
      },
      {
        id: 'c-9',
        className: 'ECON 50',
        classColor: '#38BDF8',
        title: 'Microeconomics Supply & Demand Elasticity P-Set',
        dueDate: getFutureDate(4),
        allocatedHours: 1.5,
        scheduledDay: 'Today',
        priority: 'NORMAL',
        completed: false,
        notes: 'Calculate deadweight loss in monopoly market.',
      },
      {
        id: 'c-10',
        className: 'ENGL 11',
        classColor: '#34D399',
        title: 'Close Reading Analysis of Modernist Poetry',
        dueDate: getFutureDate(6),
        allocatedHours: 1.5,
        scheduledDay: 'Tomorrow',
        priority: 'NORMAL',
        completed: false,
        notes: 'Draft thesis statement and three textual citations.',
      },
    ],
  },
];

interface UserProfile {
  uid?: string;
  name: string;
  username: string;
  email: string;
  role: 'student' | 'classmate';
  isCloud?: boolean;
}

const DEFAULT_USERS: UserProfile[] = [
  { name: 'Alex Chen', username: 'alex_c', email: 'alex@stanford.edu', role: 'student' },
  { name: 'Maya Patel', username: 'maya_p', email: 'maya@stanford.edu', role: 'classmate' },
];

export default function App() {
  // Current user account state - defaults to null so "Sign up/Log in" is shown
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('arcade_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserProfile;
        // Clear legacy auto-seeded demo profiles so returning users see "Sign up/Log in"
        const isLegacySeededDemo =
          !parsed.isCloud &&
          (parsed.username === 'alex_c' || parsed.username === 'maya_p') &&
          !localStorage.getItem('arcade_explicit_demo_profile');
        if (isLegacySeededDemo) {
          localStorage.removeItem('arcade_user_profile');
          return null;
        }
        return parsed;
      } catch (e) {}
    }
    return null;
  });

  // Sign up / Sign in Modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signup' | 'signin'>('signup');
  const [signUpName, setSignUpName] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpRole, setSignUpRole] = useState<'student' | 'classmate'>('student');
  const [showDemoProfiles, setShowDemoProfiles] = useState(false);
  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  // Customizable Planner Name & Tagline state
  const [plannerTitle, setPlannerTitle] = useState<string>(() => {
    return localStorage.getItem('arcade_planner_title') || 'Study Planner';
  });
  const [plannerTagline, setPlannerTagline] = useState<string>(() => {
    return (
      localStorage.getItem('arcade_planner_tagline') ||
      'Pace your upcoming deadlines with smart study blocks.'
    );
  });
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Sync title & tagline to localStorage
  useEffect(() => {
    localStorage.setItem('arcade_planner_title', plannerTitle);
  }, [plannerTitle]);

  useEffect(() => {
    localStorage.setItem('arcade_planner_tagline', plannerTagline);
  }, [plannerTagline]);

  // Personal saved tasks (persisted in localStorage; separate from demo samples)
  const [personalItems, setPersonalItems] = useState<ChecklistItem[]>(() => {
    const saved = localStorage.getItem('arcade_study_checklist');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // fallback to empty personal planner
      }
    }
    return [];
  });

  // Separate in-memory demo state (never overwrites localStorage, Supabase, or Firestore)
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoItems, setDemoItems] = useState<ChecklistItem[]>([]);
  const [activeSampleTab, setActiveSampleTab] = useState<number>(0);

  // Active list rendered by Today and Semester views
  const items = isDemoMode ? demoItems : personalItems;

  // Daily target hours (kept in sync with Study preferences)
  const [dailyHoursTarget, setDailyHoursTarget] = useState<number>(() => {
    const savedPrefs = localStorage.getItem('arcade_study_preferences');
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs);
        if (typeof parsed?.dailyHours === 'number') return parsed.dailyHours;
      } catch (e) {}
    }
    const saved = localStorage.getItem('arcade_daily_hours');
    return saved ? Number(saved) : 4.0;
  });

  // Active view: 'checklist' | 'semester'
  const [activeView, setActiveView] = useState<'checklist' | 'semester'>('checklist');

  // Study preferences state (pacing, session length, available days, capacity, mode)
  const [studyPreferences, setStudyPreferences] = useState<StudyPreferences>(() => {
    const saved = localStorage.getItem('arcade_study_preferences');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      pacing: 'EARLY_REGULAR',
      sessionLength: 'STANDARD',
      availableDays: [1, 2, 3, 4, 5, 6], // Mon-Sat default
      dailyHours: 4.0,
      planningMode: 'SUGGESTED',
      hasCompletedSetup: false,
    };
  });
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);

  // Supabase Database connection & live sync state
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState(() => isSupabaseConfigured());

  // Load tasks from Supabase table if configured
  const loadFromSupabase = async () => {
    if (!isSupabaseConfigured()) return;
    const client = getSupabase();
    if (!client) return;

    try {
      const { data, error } = await client
        .from('checklist_items')
        .select('*')
        .order('due_date', { ascending: true });

      if (error) {
        console.warn('Supabase fetch error:', error.message);
        return;
      }

      if (data && data.length > 0) {
        const loaded: ChecklistItem[] = data.map((d: any) => ({
          id: d.id,
          className: d.class_name,
          classColor: d.class_color || COURSE_COLORS[0].color,
          title: d.title,
          dueDate: d.due_date,
          allocatedHours: Number(d.allocated_hours) || 1.5,
          scheduledDay: d.scheduled_day || 'Today',
          priority: d.priority as 'CRITICAL' | 'NORMAL' | 'BONUS',
          completed: Boolean(d.completed),
          notes: d.notes || undefined,
        }));
        setPersonalItems(recalculateAllocations(loaded));
        setSupabaseConnected(true);
      }
    } catch (e) {
      console.warn('Supabase fetch exception:', e);
    }
  };

  // Check Supabase connection on mount
  useEffect(() => {
    if (isSupabaseConfigured()) {
      setSupabaseConnected(true);
      loadFromSupabase();
    }
  }, []);

  // Helper to upsert a task to Supabase
  const syncTaskToSupabase = async (item: ChecklistItem) => {
    if (!isSupabaseConfigured()) return;
    const client = getSupabase();
    if (!client) return;
    try {
      await client.from('checklist_items').upsert({
        id: item.id,
        class_name: item.className,
        class_color: item.classColor,
        title: item.title,
        due_date: item.dueDate,
        allocated_hours: item.allocatedHours,
        scheduled_day: item.scheduledDay,
        priority: item.priority,
        completed: item.completed,
        notes: item.notes || null,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('Supabase upsert error:', e);
    }
  };

  // Helper to delete a task from Supabase
  const deleteTaskFromSupabase = async (id: string) => {
    if (!isSupabaseConfigured()) return;
    const client = getSupabase();
    if (!client) return;
    try {
      await client.from('checklist_items').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase delete error:', e);
    }
  };

  // Bulk sync all personal tasks currently in memory to Supabase (never syncs demo data)
  const handleSyncAllTasksToSupabase = async (): Promise<number> => {
    const client = getSupabase();
    if (!client) throw new Error('Supabase client not initialized. Please connect your project first.');

    const payload = personalItems.map((item) => ({
      id: item.id,
      class_name: item.className,
      class_color: item.classColor,
      title: item.title,
      due_date: item.dueDate,
      allocated_hours: item.allocatedHours,
      scheduled_day: item.scheduledDay,
      priority: item.priority,
      completed: item.completed,
      notes: item.notes || null,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await client.from('checklist_items').upsert(payload);
    if (error) throw error;
    setSupabaseConnected(true);
    return payload.length;
  };

  // Real-time Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        let profileName = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student';
        let profileUsername = firebaseUser.email?.split('@')[0] || 'student';
        let profileRole: 'student' | 'classmate' = 'student';

        try {
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            profileName = data.name || profileName;
            profileUsername = data.username || profileUsername;
            profileRole = data.role || profileRole;
            if (data.plannerTitle) setPlannerTitle(data.plannerTitle);
            if (data.plannerTagline) setPlannerTagline(data.plannerTagline);
            if (data.dailyHoursTarget) {
              setDailyHoursTarget(data.dailyHoursTarget);
              setStudyPreferences((prev) => ({ ...prev, dailyHours: data.dailyHoursTarget }));
            }
          } else {
            await setDoc(userRef, {
              userId: firebaseUser.uid,
              name: profileName,
              username: profileUsername,
              email: firebaseUser.email || '',
              role: profileRole,
              plannerTitle,
              plannerTagline,
              dailyHoursTarget,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        } catch (err) {
          console.warn('Firestore user fetch info:', err);
        }

        setCurrentUser({
          uid: firebaseUser.uid,
          name: profileName,
          username: profileUsername,
          email: firebaseUser.email || '',
          role: profileRole,
          isCloud: true,
        });

        // Attach onSnapshot for checklist items in Firestore
        const tasksPath = `users/${firebaseUser.uid}/checklistItems`;
        const tasksRef = collection(db, 'users', firebaseUser.uid, 'checklistItems');
        const unsubTasks = onSnapshot(
          tasksRef,
          (snapshot) => {
            if (!snapshot.empty) {
              const cloudItems: ChecklistItem[] = snapshot.docs.map((d) => d.data() as ChecklistItem);
              setPersonalItems(recalculateAllocations(cloudItems));
            }
          },
          (err) => {
            handleFirestoreError(err, OperationType.LIST, tasksPath);
          }
        );

        return () => unsubTasks();
      }
    });

    return () => unsubscribe();
  }, []);

  // Modal / Form state for Add/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const [formClassName, setFormClassName] = useState('CS 106B');
  const [formClassColor, setFormClassColor] = useState(COURSE_COLORS[0].color);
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

  // Save only personal tasks to localStorage (demo tasks stay strictly in memory)
  useEffect(() => {
    localStorage.setItem('arcade_study_checklist', JSON.stringify(personalItems));
  }, [personalItems]);

  useEffect(() => {
    localStorage.setItem('arcade_daily_hours', String(dailyHoursTarget));
  }, [dailyHoursTarget]);

  // Checklist calculations
  const totalItems = items.length;
  const distinctCourseCount = useMemo(
    () => new Set(items.map((i) => i.className)).size,
    [items]
  );
  const completedItems = items.filter((i) => i.completed).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  const totalHoursAllocated = items.reduce((acc, i) => acc + (i.completed ? 0 : i.allocatedHours), 0);
  const totalTaskHoursNeeded = items.reduce((acc, i) => acc + (i.completed ? 0 : i.allocatedHours), 0);

  // Unified cumulative workload & deficit engine:
  // Allocates hours strictly on active study days on or before each deadline,
  // tracking cumulative daily capacity across tasks so overloading or unavailable days are flagged.
  const analyzeSchedule = (
    currentItems: ChecklistItem[],
    prefs: StudyPreferences = studyPreferences
  ): {
    scheduledItems: ChecklistItem[];
    warnings: DeficitWarning[];
    todayAllocatedHours: number;
  } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msPerDay = 1000 * 60 * 60 * 24;

    const activeDays = prefs.availableDays?.length ? prefs.availableDays : [1, 2, 3, 4, 5, 6];
    const dailyCapMins = Math.max(30, Math.round((prefs.dailyHours > 0 ? prefs.dailyHours : 4.0) * 60));
    const pacing = prefs.pacing || 'EARLY_REGULAR';

    const getStudyDayName = (dayOffset: number): string => {
      if (dayOffset === 0) return 'Today';
      if (dayOffset === 1) return 'Tomorrow';
      if (dayOffset === 2) return 'In 2 Days';
      if (dayOffset === 3) return 'In 3 Days';
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + dayOffset);
      const dayShort = targetDate.toLocaleDateString('default', { weekday: 'short' });
      return `In ${dayOffset}d (${dayShort})`;
    };

    // Sort pending tasks deterministically: earliest due date, then highest priority
    const pendingSorted = [...currentItems]
      .filter((item) => !item.completed)
      .sort((a, b) => {
        const dateA = parseLocalDate(a.dueDate).getTime();
        const dateB = parseLocalDate(b.dueDate).getTime();
        if (dateA !== dateB) return dateA - dateB;
        const weight = (p: string) => (p === 'CRITICAL' ? 2 : p === 'NORMAL' ? 1 : 0);
        return weight(b.priority) - weight(a.priority);
      });

    const usedDayMins: Record<number, number> = {};
    const warnings: DeficitWarning[] = [];
    const scheduledLabelById: Record<string, string> = {};

    for (const item of pendingSorted) {
      const due = parseLocalDate(item.dueDate);
      const daysUntilDue = Math.round((due.getTime() - today.getTime()) / msPerDay);
      const neededMins = Math.max(0, Math.round(item.allocatedHours * 60));

      // Study must finish before the due date when >= 1 day away (offset 0 .. daysUntilDue - 1),
      // or on today (offset 0) if due today. Overdue tasks have 0 future pre-deadline days.
      if (daysUntilDue < 0) {
        warnings.push({
          taskId: item.id,
          className: item.className,
          title: item.title,
          dueDate: item.dueDate,
          allocatedHours: item.allocatedHours,
          availableHoursBeforeDue: 0,
          deficitHours: item.allocatedHours,
        });
        scheduledLabelById[item.id] = 'Overdue';
        continue;
      }

      const maxOffset = daysUntilDue === 0 ? 0 : daysUntilDue - 1;
      const eligibleOffsets: number[] = [];
      for (let offset = 0; offset <= maxOffset; offset++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() + offset);
        if (activeDays.includes(checkDate.getDay())) {
          eligibleOffsets.push(offset);
        }
      }

      // Order candidate offsets according to pacing preference, with backfill to avoid false deficits
      let orderedOffsets: number[] = [];
      if (pacing === 'DEADLINE_PROXIMAL') {
        const preferredStart = Math.max(0, maxOffset - 2);
        const near = eligibleOffsets.filter((o) => o >= preferredStart);
        const earlier = eligibleOffsets.filter((o) => o < preferredStart).reverse();
        orderedOffsets = [...near, ...earlier];
      } else if (pacing === 'BALANCED') {
        const preferredStart = Math.max(0, maxOffset - 4);
        const balanced = eligibleOffsets.filter((o) => o >= preferredStart);
        const earlier = eligibleOffsets.filter((o) => o < preferredStart).reverse();
        orderedOffsets = [...balanced, ...earlier];
      } else {
        orderedOffsets = [...eligibleOffsets];
      }

      let remainingNeedMins = neededMins;
      const assignedOffsets: number[] = [];
      let totalAssignedMins = 0;

      // 1. Prefer keeping the task as one block if it fits within a single day's remaining capacity
      if (neededMins <= dailyCapMins) {
        const wholeOffset = orderedOffsets.find(
          (o) => dailyCapMins - (usedDayMins[o] || 0) >= neededMins
        );
        if (wholeOffset !== undefined) {
          usedDayMins[wholeOffset] = (usedDayMins[wholeOffset] || 0) + neededMins;
          assignedOffsets.push(wholeOffset);
          totalAssignedMins = neededMins;
          remainingNeedMins = 0;
        }
      }

      // 2. Otherwise split across available pre-deadline study days in chronological order
      if (remainingNeedMins > 0) {
        const chronologicalFill =
          pacing === 'EARLY_REGULAR' ? eligibleOffsets : orderedOffsets;
        for (const o of chronologicalFill) {
          if (remainingNeedMins <= 0) break;
          const freeMins = Math.max(0, dailyCapMins - (usedDayMins[o] || 0));
          if (freeMins <= 0) continue;
          const takeMins = Math.min(remainingNeedMins, freeMins);
          usedDayMins[o] = (usedDayMins[o] || 0) + takeMins;
          remainingNeedMins -= takeMins;
          totalAssignedMins += takeMins;
          if (!assignedOffsets.includes(o)) {
            assignedOffsets.push(o);
          }
        }
      }

      assignedOffsets.sort((a, b) => a - b);

      if (remainingNeedMins > 0) {
        const deficitHours = Math.round((remainingNeedMins / 60) * 10) / 10;
        const availableHoursBeforeDue = Math.round((totalAssignedMins / 60) * 10) / 10;
        warnings.push({
          taskId: item.id,
          className: item.className,
          title: item.title,
          dueDate: item.dueDate,
          allocatedHours: item.allocatedHours,
          availableHoursBeforeDue,
          deficitHours,
        });

        if (assignedOffsets.length === 0) {
          scheduledLabelById[item.id] = 'No slot before due';
        } else if (assignedOffsets.length === 1) {
          scheduledLabelById[item.id] = `${getStudyDayName(assignedOffsets[0])} (${deficitHours}h short)`;
        } else {
          scheduledLabelById[item.id] = `${getStudyDayName(assignedOffsets[0])}–${getStudyDayName(assignedOffsets[assignedOffsets.length - 1])} (${deficitHours}h short)`;
        }
      } else if (assignedOffsets.length === 1) {
        scheduledLabelById[item.id] = getStudyDayName(assignedOffsets[0]);
      } else if (assignedOffsets.length > 1) {
        scheduledLabelById[item.id] = `${getStudyDayName(assignedOffsets[0])} – ${getStudyDayName(assignedOffsets[assignedOffsets.length - 1])}`;
      } else {
        scheduledLabelById[item.id] = 'Today';
      }
    }

    const scheduledItems =
      prefs.planningMode === 'MANUAL'
        ? currentItems
        : currentItems
            .map((item) =>
              item.completed
                ? item
                : {
                    ...item,
                    scheduledDay: scheduledLabelById[item.id] || item.scheduledDay,
                  }
            )
            .sort((a, b) => {
              if (a.completed !== b.completed) return a.completed ? 1 : -1;
              return parseLocalDate(a.dueDate).getTime() - parseLocalDate(b.dueDate).getTime();
            });

    const todayAllocatedHours =
      prefs.planningMode === 'MANUAL'
        ? Math.round(
            currentItems
              .filter((i) => !i.completed && i.scheduledDay === 'Today')
              .reduce((acc, i) => acc + i.allocatedHours, 0) * 10
          ) / 10
        : Math.round(((usedDayMins[0] || 0) / 60) * 10) / 10;

    return {
      scheduledItems,
      warnings,
      todayAllocatedHours,
    };
  };

  const scheduleAnalysis = useMemo(
    () => analyzeSchedule(items, studyPreferences),
    [items, studyPreferences]
  );

  const deficitWarnings: DeficitWarning[] = scheduleAnalysis.warnings;
  const todayScheduledHours = scheduleAnalysis.todayAllocatedHours;

  const recalculateAllocations = (
    currentItems: ChecklistItem[],
    prefs: StudyPreferences = studyPreferences
  ): ChecklistItem[] => {
    return analyzeSchedule(currentItems, prefs).scheduledItems;
  };

  const handleSavePreferences = (prefs: StudyPreferences, applySuggestedPlan: boolean) => {
    setStudyPreferences(prefs);
    setDailyHoursTarget(prefs.dailyHours);
    localStorage.setItem('arcade_study_preferences', JSON.stringify(prefs));
    localStorage.setItem('arcade_daily_hours', String(prefs.dailyHours));

    if (applySuggestedPlan || prefs.planningMode === 'SUGGESTED') {
      if (isDemoMode) {
        setDemoItems((prev) => recalculateAllocations(prev, prefs));
      } else {
        setPersonalItems((prev) => recalculateAllocations(prev, prefs));
      }
    }
  };

  const handleToggleCheck = (id: string) => {
    let nextState = false;
    let targetItem: ChecklistItem | null = null;
    const setTargetList = isDemoMode ? setDemoItems : setPersonalItems;

    setTargetList((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          nextState = !item.completed;
          targetItem = { ...item, completed: nextState };
          if (nextState) {
            confetti({
              particleCount: 40,
              spread: 55,
              origin: { y: 0.7 },
              colors: ['#38BDF8', '#7DD3FC', '#94A3B8', '#E2E8F0'],
            });
          }
          return targetItem;
        }
        return item;
      });
      return updated;
    });

    if (isDemoMode) return;

    if (targetItem) {
      syncTaskToSupabase(targetItem);
    }

    if (currentUser?.isCloud && currentUser?.uid) {
      const itemRef = doc(db, 'users', currentUser.uid, 'checklistItems', id);
      updateDoc(itemRef, {
        completed: nextState,
        updatedAt: new Date().toISOString(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/checklistItems/${id}`));
    }
  };

  const handleOpenAdd = (defaultDate?: string | React.MouseEvent, defaultClass?: string) => {
    const dateStr = typeof defaultDate === 'string' ? defaultDate : undefined;
    const targetClass = defaultClass || 'CS 106B';
    const existingForClass = items.find(
      (i) => i.className.toUpperCase() === targetClass.trim().toUpperCase()
    );
    setEditingItemId(null);
    setFormClassName(targetClass);
    setFormClassColor(
      existingForClass
        ? existingForClass.classColor
        : COURSE_COLORS[items.length % COURSE_COLORS.length].color
    );
    setFormTitle('');
    setFormDueDate(dateStr || getFutureDate(3));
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

    const setTargetList = isDemoMode ? setDemoItems : setPersonalItems;

    if (editingItemId) {
      const updatedFields = {
        className: formClassName.trim().toUpperCase(),
        classColor: formClassColor,
        title: formTitle.trim(),
        dueDate: formDueDate,
        allocatedHours: formHours,
        priority: formPriority,
        notes: formNotes.trim() || undefined,
      };

      let editedItem: ChecklistItem | null = null;
      setTargetList((prev) => {
        const updated = prev.map((item) => {
          if (item.id === editingItemId) {
            editedItem = { ...item, ...updatedFields };
            return editedItem;
          }
          return item;
        });
        return recalculateAllocations(updated);
      });

      if (!isDemoMode) {
        if (editedItem) {
          syncTaskToSupabase(editedItem);
        }

        if (currentUser?.isCloud && currentUser?.uid) {
          const itemRef = doc(db, 'users', currentUser.uid, 'checklistItems', editingItemId);
          updateDoc(itemRef, {
            ...updatedFields,
            updatedAt: new Date().toISOString(),
          }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}/checklistItems/${editingItemId}`));
        }
      }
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
      setTargetList((prev) => recalculateAllocations([...prev, newItem]));

      if (!isDemoMode) {
        syncTaskToSupabase(newItem);

        if (currentUser?.isCloud && currentUser?.uid) {
          const itemRef = doc(db, 'users', currentUser.uid, 'checklistItems', newItem.id);
          setDoc(itemRef, {
            ...newItem,
            userId: currentUser.uid,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}/checklistItems/${newItem.id}`));
        }
      }
    }

    setIsModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    const setTargetList = isDemoMode ? setDemoItems : setPersonalItems;
    setTargetList((prev) => recalculateAllocations(prev.filter((i) => i.id !== id)));

    if (isDemoMode) return;

    deleteTaskFromSupabase(id);

    if (currentUser?.isCloud && currentUser?.uid) {
      const itemRef = doc(db, 'users', currentUser.uid, 'checklistItems', id);
      deleteDoc(itemRef).catch((err) => handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/checklistItems/${id}`));
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setIsAuthModalOpen(false);
      }
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
    }
  };

  const handleSignOut = async () => {
    if (currentUser?.isCloud) {
      await firebaseSignOut(auth);
    }
    localStorage.removeItem('arcade_user_profile');
    localStorage.removeItem('arcade_explicit_demo_profile');
    setCurrentUser(null);
    setIsAuthModalOpen(false);
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const name = signUpName.trim();
    const username = signUpUsername.trim();
    const email = signUpEmail.trim() || `${username}@university.edu`;
    const password = signUpPassword.trim();
    const confirmPassword = signUpConfirmPassword.trim();

    if (!name || !username) {
      setAuthError('Please enter your full name and username.');
      return;
    }

    if (password) {
      if (password.length < 6) {
        setAuthError('Password must be at least 6 characters long.');
        return;
      }
      if (confirmPassword && password !== confirmPassword) {
        setAuthError('Passwords do not match. Please re-enter.');
        return;
      }
    }

    setIsAuthSubmitting(true);

    try {
      if (password && email.includes('@')) {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          if (userCredential.user) {
            await updateProfile(userCredential.user, { displayName: name });
            const userRef = doc(db, 'users', userCredential.user.uid);
            await setDoc(userRef, {
              name,
              username,
              email,
              role: signUpRole,
              createdAt: new Date().toISOString(),
            });

            const newUser: UserProfile = {
              uid: userCredential.user.uid,
              name,
              username,
              email,
              role: signUpRole,
              isCloud: true,
            };
            setCurrentUser(newUser);
            localStorage.setItem('arcade_user_profile', JSON.stringify(newUser));
            setIsAuthModalOpen(false);
            setSignUpPassword('');
            setSignUpConfirmPassword('');
            return;
          }
        } catch (firebaseErr: any) {
          if (firebaseErr?.code === 'auth/email-already-in-use') {
            setAuthError('This email is already registered. Please switch to the Log In tab.');
            setIsAuthSubmitting(false);
            return;
          }
          console.warn('Firebase email auth fallback:', firebaseErr);
        }
      }

      // Offline / local storage profile fallback
      const localUser: UserProfile = {
        name,
        username,
        email,
        role: signUpRole,
        isCloud: false,
      };
      setCurrentUser(localUser);
      localStorage.setItem('arcade_user_profile', JSON.stringify(localUser));
      if (password) {
        localStorage.setItem(`arcade_pwd_${username.toLowerCase()}`, password);
        localStorage.setItem(`arcade_pwd_${email.toLowerCase()}`, password);
      }
      setIsAuthModalOpen(false);
      setSignUpPassword('');
      setSignUpConfirmPassword('');
    } catch (err: any) {
      setAuthError(err?.message || 'Failed to complete sign up.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleLogInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const identifier = signInIdentifier.trim();
    const password = signInPassword.trim();

    if (!identifier) {
      setAuthError('Please enter your username or college email.');
      return;
    }

    setIsAuthSubmitting(true);

    try {
      if (identifier.includes('@') && password) {
        try {
          const userCredential = await signInWithEmailAndPassword(auth, identifier, password);
          if (userCredential.user) {
            setIsAuthModalOpen(false);
            setSignInPassword('');
            return;
          }
        } catch (firebaseErr: any) {
          console.warn('Firebase login failed, trying local fallback:', firebaseErr);
        }
      }

      const foundDemo = DEFAULT_USERS.find(
        (u) =>
          u.username.toLowerCase() === identifier.toLowerCase() ||
          u.email.toLowerCase() === identifier.toLowerCase()
      );

      const cachedUserRaw = localStorage.getItem('arcade_user_profile');
      let cachedUser: UserProfile | null = null;
      if (cachedUserRaw) {
        try {
          cachedUser = JSON.parse(cachedUserRaw);
        } catch (e) {}
      }

      const matchingUser =
        (cachedUser &&
          (cachedUser.username.toLowerCase() === identifier.toLowerCase() ||
            cachedUser.email.toLowerCase() === identifier.toLowerCase()))
          ? cachedUser
          : foundDemo;

      const profileToSet: UserProfile = matchingUser || {
        name: identifier.split('@')[0],
        username: identifier.split('@')[0],
        email: identifier.includes('@') ? identifier : `${identifier}@university.edu`,
        role: 'student',
        isCloud: false,
      };

      setCurrentUser(profileToSet);
      localStorage.setItem('arcade_user_profile', JSON.stringify(profileToSet));
      setIsAuthModalOpen(false);
      setSignInPassword('');
    } catch (err: any) {
      setAuthError(err?.message || 'Log in failed. Please check credentials.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleStartDemo = (index: number) => {
    setActiveSampleTab(index);
    const sample = SAMPLE_SCHEDULES[index];
    if (sample) {
      setDemoItems(recalculateAllocations(sample.items));
      setIsDemoMode(true);
      setIsDemoModalOpen(false);
    }
  };

  const handleExitDemo = () => {
    setIsDemoMode(false);
  };

  const handleResetChecklist = () => {
    const setTargetList = isDemoMode ? setDemoItems : setPersonalItems;
    setTargetList((prev) => prev.map((i) => ({ ...i, completed: false })));
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans overflow-x-clip selection:bg-sky-500 selection:text-slate-950">
      {/* Clean Header */}
      <header className="border-b border-slate-800 bg-[#0F141E]/95 backdrop-blur-md sticky top-0 z-40 px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-base tracking-tight text-white truncate">
                {plannerTitle}
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Deadline tracker &amp; study block planner
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
            {/* Sign Up / Log In Button */}
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setIsAuthModalOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Manage account or switch profile"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate max-w-[110px] sm:max-w-none">{currentUser.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signup');
                  setIsAuthModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Sign up for an account or log in"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-300" />
                <span>Sign up/Log in</span>
              </button>
            )}

            {currentUser?.isCloud && (
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800/80 border border-slate-700 text-sky-300 text-[11px] font-medium">
                <Cloud className="w-3.5 h-3.5 text-sky-400" />
                <span>Synced</span>
              </span>
            )}

            {/* Try a Demo Button (accessible anytime without signing in) */}
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                isDemoMode
                  ? 'bg-sky-500/15 text-sky-200 border-sky-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Explore a sample schedule without changing your personal planner"
            >
              Try a demo
            </button>

            {/* Supabase Status / Connect Button */}
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer border bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
              title={supabaseConnected ? 'Supabase database connected' : 'Connect to Supabase database'}
              aria-label={supabaseConnected ? 'Supabase database connected' : 'Connect Supabase database'}
            >
              <Database className={`w-3.5 h-3.5 ${supabaseConnected ? 'text-sky-400' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Supabase</span>
              {supabaseConnected && (
                <span className="text-[11px] text-sky-300 font-medium">
                  <span className="hidden sm:inline">· </span>Connected
                </span>
              )}
            </button>
          </div>
        </div>

        {/* View Switcher Tabs & Single Persistent Study Preferences Button */}
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveView('checklist')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeView === 'checklist'
                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Today</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('semester')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeView === 'semester'
                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Semester</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsPreferencesModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            Study preferences
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 py-4 w-full flex-1 space-y-4">
        {/* Active Demo Mode Banner (visible across both Today and Semester views) */}
        {isDemoMode && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-sky-500 text-slate-950 text-[11px] font-semibold">
                  Demo — sample data
                </span>
                <span className="text-xs font-semibold text-white">
                  {SAMPLE_SCHEDULES[activeSampleTab]?.label}
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                You are viewing a sample schedule. Your personal planner ({personalItems.length} saved {personalItems.length === 1 ? 'item' : 'items'}) is untouched.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDemoModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Switch sample
              </button>
              <button
                type="button"
                onClick={handleExitDemo}
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                Return to my planner
              </button>
            </div>
          </div>
        )}

        {activeView === 'checklist' ? (
          <>
            {/* Concise Page Heading */}
            <section>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Your study plan for today
              </h1>
              <p className="text-xs text-slate-400">
                Review today&apos;s scheduled study blocks and check off an item once the full assignment or exam is finished.
              </p>
            </section>

            {/* Compact Overview: Scheduled Hours Today, Next Deadline & Single Progress Indicator */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3.5 rounded-xl bg-[#0F141E] border border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                  <Clock className="w-4 h-4 text-sky-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-300">Scheduled today</div>
                  <div className="text-sm font-semibold text-slate-100">
                    {todayScheduledHours}h <span className="text-xs text-slate-400 font-normal">/ {dailyHoursTarget}h cap</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0F141E] border border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                  <Calendar className="w-4 h-4 text-slate-300" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-300">Next deadline</div>
                  <div className="text-sm font-semibold text-slate-100 truncate">
                    {items.find((i) => !i.completed)?.dueDate || 'All clear'}
                  </div>
                </div>
              </div>

              {/* Single Progress Indicator */}
              <div className="p-3.5 rounded-xl bg-[#0F141E] border border-slate-800 flex flex-col justify-center gap-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-slate-300">Progress</span>
                  <span className="font-mono font-semibold text-slate-100">
                    {completedItems}/{totalItems} finished ({progressPercent}%)
                  </span>
                </div>
                <div
                  className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Completed assignments and exams progress"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-sky-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>
            </section>

            {/* Interactive Checklist (Core Deliverable) */}
            <section className="space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Assignments &amp; exams
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {items.length} {items.length === 1 ? 'assignment or exam' : 'assignments & exams'} across {distinctCourseCount} {distinctCourseCount === 1 ? 'course' : 'courses'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetChecklist}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                    title="Mark all assignments and exams as incomplete"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Uncheck all</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenAdd()}
                    className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Add assignment or exam</span>
                  </button>
                </div>
              </div>

              {/* Time Deficit Warning Banner (Reserved warning style) */}
              {deficitWarnings.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-500/40 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-rose-200">
                      Time deficit warning: {deficitWarnings.length} upcoming {deficitWarnings.length === 1 ? 'assignment or exam exceeds' : 'assignments or exams exceed'} available study hours
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {deficitWarnings.map((d) => d.className).join(', ')} require more hours than your current schedule ({studyPreferences.availableDays.length} days/week at {studyPreferences.dailyHours}h/day). Open Study preferences above to adjust your hours or study days.
                    </p>
                  </div>
                </div>
              )}

              {items.length === 0 ? (
                isDemoMode ? (
                  <div className="p-8 rounded-xl border border-dashed border-slate-700 text-center space-y-3 bg-[#101622]">
                    <h3 className="text-sm font-semibold text-white">No sample tasks left in this demo</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Load another sample schedule or return to your personal planner.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsDemoModalOpen(true)}
                        className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs cursor-pointer"
                      >
                        Try a demo
                      </button>
                      <button
                        type="button"
                        onClick={handleExitDemo}
                        className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                      >
                        Return to my planner
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 sm:p-8 rounded-xl border border-slate-800 bg-[#0F141E] space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          Your personal planner is empty
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Get started in three steps, or try a sample schedule without signing in.
                        </p>
                      </div>
                    </div>

                    <ol className="space-y-2 text-xs text-slate-200 bg-[#0B0F17] border border-slate-800 rounded-xl p-4 list-decimal list-inside">
                      <li>Add your courses and deadlines.</li>
                      <li>Set your study availability and preferences.</li>
                      <li>Review your suggested schedule.</li>
                    </ol>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenAdd()}
                        className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Add assignment or exam</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsDemoModalOpen(true)}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-medium text-xs cursor-pointer"
                      >
                        Try a demo
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <div className="space-y-3" role="list">
                  {items.map((item) => {
                    const isOverdue = item.dueDate < formatLocalDate(new Date()) && !item.completed;
                    const itemDeficit = deficitWarnings.find((w) => w.taskId === item.id);

                    return (
                      <div
                        key={item.id}
                        role="listitem"
                        style={{ borderLeftColor: item.completed ? '#334155' : item.classColor, borderLeftWidth: '4px' }}
                        className={`rounded-xl border transition-colors p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          item.completed
                            ? 'bg-[#0D121B] border-slate-800/80 opacity-70'
                            : itemDeficit || isOverdue
                            ? 'bg-[#141926] border-rose-500/40 hover:border-rose-400/60'
                            : 'bg-[#121926] border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {/* Left: Checkbox & Task Info */}
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => handleToggleCheck(item.id)}
                            onKeyDown={(e) => {
                              if (e.key === ' ' || e.key === 'Enter') {
                                e.preventDefault();
                                handleToggleCheck(item.id);
                              }
                            }}
                            aria-label={
                              item.completed
                                ? `Mark entire assignment or exam "${item.title}" as incomplete`
                                : `Mark entire assignment or exam "${item.title}" as complete`
                            }
                            title={
                              item.completed
                                ? 'Mark entire assignment or exam incomplete'
                                : 'Mark entire assignment or exam complete'
                            }
                            className="mt-0.5 text-slate-400 hover:text-sky-400 rounded-full transition-colors cursor-pointer shrink-0"
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-sky-400 fill-sky-950/60" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-500 hover:text-sky-400" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Class Tag (consistent course color + explicit course code text) */}
                              <span
                                className="text-[11px] font-semibold px-2 py-0.5 rounded text-slate-950"
                                style={{ backgroundColor: item.classColor }}
                              >
                                {item.className}
                              </span>

                              {/* Study Block Schedule */}
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-sky-400" />
                                <span>{item.scheduledDay} · {item.allocatedHours}h</span>
                              </span>

                              {/* Neutral Priority Indicator (no warning color) */}
                              {item.priority === 'CRITICAL' && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                                  High priority
                                </span>
                              )}

                              {item.completed && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/30">
                                  Completed
                                </span>
                              )}

                              {/* Warning Colors Strictly Reserved for Deficits & Overdue */}
                              {itemDeficit && (
                                <span className="text-[11px] font-semibold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-500/40 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-rose-400" />
                                  <span>-{itemDeficit.deficitHours}h short</span>
                                </span>
                              )}

                              {isOverdue && (
                                <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/70 px-2 py-0.5 rounded border border-amber-500/40 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                                  <span>Overdue</span>
                                </span>
                              )}
                            </div>

                            <h3
                              className={`text-[15px] font-semibold leading-snug break-words ${
                                item.completed ? 'line-through text-slate-400' : 'text-white'
                              }`}
                            >
                              {item.title}
                            </h3>

                            {item.notes && (
                              <p className="text-xs text-slate-400 line-clamp-2 break-words">{item.notes}</p>
                            )}
                          </div>
                        </div>

                        {/* Right: Due Date & Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-300 border-t sm:border-t-0 border-slate-800 pt-2.5 sm:pt-0 shrink-0">
                          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-300">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>Due {item.dueDate}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                              title="Edit assignment or exam"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                              title="Delete assignment or exam"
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
          </>
        ) : (
          <div className="space-y-4">
            {!isDemoMode && personalItems.length === 0 && (
              <div className="p-4 sm:p-5 rounded-xl border border-slate-800 bg-[#0F141E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-sm font-semibold text-white">
                    Your personal planner is empty
                  </h2>
                  <ol className="text-xs text-slate-300 space-y-1 list-decimal list-inside">
                    <li>Add your courses and deadlines.</li>
                    <li>Set your study availability and preferences.</li>
                    <li>Review your suggested schedule.</li>
                  </ol>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsDemoModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-medium text-xs cursor-pointer"
                  >
                    Try a demo
                  </button>
                </div>
              </div>
            )}

            <SemesterPlanner
              items={items}
              onToggleComplete={handleToggleCheck}
              onOpenAddTask={handleOpenAdd}
              onOpenEditTask={handleOpenEdit}
              deficitTaskIds={deficitWarnings.map((w) => w.taskId)}
            />
          </div>
        )}
      </main>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#111724] text-slate-100 rounded-2xl border border-slate-700 w-full max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-400" />
                {editingItemId ? 'Edit assignment or exam' : 'Add assignment or exam'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close dialog"
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Course code</label>
                  <input
                    type="text"
                    required
                    value={formClassName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormClassName(val);
                      if (!editingItemId) {
                        const existing = items.find(
                          (i) => i.className.toUpperCase() === val.trim().toUpperCase()
                        );
                        if (existing) {
                          setFormClassColor(existing.classColor);
                        }
                      }
                    }}
                    placeholder="e.g. CS 106B or BIO 82"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Estimated hours</label>
                  <input
                    type="number"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={formHours}
                    onChange={(e) => setFormHours(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Assignment or exam title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Chapter 4 Practice Exam / Research Essay Draft"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Due date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  >
                    <option value="CRITICAL">High priority (Exam or major deadline)</option>
                    <option value="NORMAL">Normal (Regular coursework)</option>
                    <option value="BONUS">Low (Reading / Optional)</option>
                  </select>
                </div>
              </div>

              {/* Color picker with text labels so selection never depends on color alone */}
              <div>
                <label className="block font-medium text-slate-300 mb-1.5">Course color</label>
                <div className="flex flex-wrap items-center gap-2">
                  {COURSE_COLORS.map((nc) => {
                    const isSelected = formClassColor === nc.color;
                    return (
                      <button
                        key={nc.color}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setFormClassColor(nc.color)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-slate-800 border-sky-400 text-white'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: nc.color }}
                        />
                        <span>{nc.name}</span>
                        {isSelected && <Check className="w-3 h-3 text-sky-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Notes (optional)</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Consult TA office hours or review lecture 5 slides."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer border border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold cursor-pointer"
                >
                  {editingItemId ? 'Save changes' : 'Add assignment or exam'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sign Up / Sign In Auth Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#111724] text-slate-100 rounded-2xl border border-slate-700 w-full max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Sign Up / Log In
                  </h3>
                  <p className="text-[11px] text-slate-400">Create a student account or sign in to sync tasks</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setIsAuthModalOpen(false);
                }}
                aria-label="Close sign up or log in modal"
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Banner */}
            {authError && (
              <div className="mb-4 p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="flex rounded-lg bg-slate-900 p-1 mb-4 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signup');
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signin');
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Log In
              </button>
            </div>

            {/* Sign Up Tab Form */}
            {authTab === 'signup' ? (
              <form onSubmit={handleSignUpSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Full name</label>
                  <input
                    type="text"
                    required
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="e.g. Jordan Lee"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={signUpUsername}
                    onChange={(e) => setSignUpUsername(e.target.value)}
                    placeholder="e.g. jordan_lee"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="e.g. jordan@university.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>

                {/* Password Setup */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-medium text-slate-200 flex items-center gap-1.5 text-xs">
                      <Lock className="w-3.5 h-3.5 text-sky-400" />
                      <span>Set a password</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="text-[11px] text-slate-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                    >
                      {showSignUpPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showSignUpPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>

                  <input
                    type={showSignUpPassword ? 'text' : 'password'}
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    placeholder="Create a password (min. 6 characters)"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-sky-400 text-xs"
                  />

                  <input
                    type={showSignUpPassword ? 'text' : 'password'}
                    value={signUpConfirmPassword}
                    onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-sky-400 text-xs"
                  />
                  <p className="text-[11px] text-slate-400">
                    Optional for local use; required to sync with a cloud account.
                  </p>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={signUpRole === 'student'}
                      onClick={() => setSignUpRole('student')}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                        signUpRole === 'student'
                          ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-semibold">Student</div>
                      <div className="text-[10px] text-slate-400">Personal planner</div>
                    </button>
                    <button
                      type="button"
                      aria-pressed={signUpRole === 'classmate'}
                      onClick={() => setSignUpRole('classmate')}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                        signUpRole === 'classmate'
                          ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-semibold">Classmate</div>
                      <div className="text-[10px] text-slate-400">Study group peer</div>
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isAuthSubmitting}
                    className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isAuthSubmitting ? 'Creating account...' : 'Create account'}
                  </button>
                </div>
              </form>
            ) : (
              /* Log In Tab Form */
              <form onSubmit={handleLogInSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Username or email</label>
                  <input
                    type="text"
                    required
                    value={signInIdentifier}
                    onChange={(e) => setSignInIdentifier(e.target.value)}
                    placeholder="e.g. alex_c or alex@university.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-medium text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="text-[11px] text-slate-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                    >
                      {showSignInPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showSignInPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400"
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isAuthSubmitting}
                    className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isAuthSubmitting ? 'Signing in...' : 'Log in'}
                  </button>
                </div>
              </form>
            )}

            <div className="relative flex py-3 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="shrink mx-2.5 text-[11px] text-slate-400">or sync with</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Cloud & Database Options */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2 px-4 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Continue with Google (Firebase Cloud Sync)</span>
              </button>

              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Database className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                      <span>Supabase</span>
                      {supabaseConnected && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                          Connected
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {supabaseConnected ? 'Syncing with your Supabase project' : 'Connect your own database'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAuthModalOpen(false);
                    setIsSupabaseModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  {supabaseConnected ? 'Settings' : 'Connect'}
                </button>
              </div>
            </div>

            {/* Secondary collapsible Demo Profiles */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setShowDemoProfiles((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <span>Try a demo profile</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDemoProfiles ? 'rotate-180' : ''}`} />
              </button>

              {showDemoProfiles && (
                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  {DEFAULT_USERS.map((user) => (
                    <button
                      key={user.username}
                      type="button"
                      onClick={() => {
                        setCurrentUser(user);
                        localStorage.setItem('arcade_explicit_demo_profile', '1');
                        localStorage.setItem('arcade_user_profile', JSON.stringify(user));
                        setIsAuthModalOpen(false);
                      }}
                      className={`p-2 rounded-lg text-left text-xs border transition-colors cursor-pointer ${
                        currentUser?.username === user.username
                          ? 'bg-sky-500/15 border-sky-500/50 text-sky-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold flex items-center justify-between">
                        <span>{user.name}</span>
                        {currentUser?.username === user.username && <Check className="w-3.5 h-3.5 text-sky-400" />}
                      </div>
                      <span className="text-[10px] capitalize text-slate-400">
                        {user.role}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Logout button if logged in */}
            {currentUser && (
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Signed in as <strong className="text-white">@{currentUser.username}</strong></span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Try a Demo Dialog (separated from personal planner data) */}
      {isDemoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#111724] text-slate-100 rounded-2xl border border-slate-700 w-full max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-white">Try a demo</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Explore sample schedules without signing in. Your personal planner tasks stay safe and separate.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDemoModalOpen(false)}
                aria-label="Close demo dialog"
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {SAMPLE_SCHEDULES.map((sample, idx) => {
                const isSelectedDemo = isDemoMode && activeSampleTab === idx;
                const sampleCourseCount = new Set(sample.items.map((i) => i.className)).size;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleStartDemo(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelectedDemo
                        ? 'bg-sky-500/15 border-sky-500/50 text-white'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{sample.label}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                        {isSelectedDemo ? 'Active' : sample.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {sampleCourseCount} courses · {sample.items.length} sample assignments &amp; exams
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={() => {
                    handleExitDemo();
                    setIsDemoModalOpen(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  Return to my planner
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">
                  No account required
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsDemoModalOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs cursor-pointer ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Personalized Study Preferences & Planner Settings Modal */}
      <StudyPreferencesModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
        preferences={studyPreferences}
        onSavePreferences={handleSavePreferences}
        totalTaskHoursNeeded={totalTaskHoursNeeded}
        totalPendingTasks={items.filter((i) => !i.completed).length}
        deficitWarnings={deficitWarnings}
        plannerTitle={plannerTitle}
        onRenamePlanner={(newTitle) => setPlannerTitle(newTitle)}
      />

      {/* Supabase Connection & Configuration Modal */}
      <SupabaseConnectModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConnectionChange={() => {
          setSupabaseConnected(isSupabaseConfigured());
          loadFromSupabase();
        }}
        currentTasksCount={personalItems.length}
        onSyncAllTasksToSupabase={handleSyncAllTasksToSupabase}
      />

      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Study Planner · Deadlines &amp; study block planner</span>
          <span>Saves locally in your browser or syncs when signed in</span>
        </div>
      </footer>
    </div>
  );
}
