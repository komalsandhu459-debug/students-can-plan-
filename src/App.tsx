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
  BookOpen,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Compass,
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
  Cloud,
  Lock,
  Eye,
  EyeOff,
  Key,
  Database,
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
    id: 'bio-chem',
    tabLabel: 'Bio & Chem Rush',
    badge: 'Pre-Med',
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
  {
    id: 'humanities',
    tabLabel: 'Humanities & Ethics',
    badge: 'Arts & Law',
    label: '📚 Humanities, Law & Econ Review',
    items: [
      {
        id: 'c-8',
        className: 'PHIL 20',
        classColor: '#FFE600',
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
        classColor: '#00F0FF',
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
        classColor: '#B026FF',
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
  // Current user account state - defaults to null so "Sign Up / Log In" is shown
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('arcade_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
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
  const [signUpRole, setSignUpRole] = useState<'student' | 'classmate'>('classmate');
  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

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

  // Active view: 'checklist' | 'semester'
  const [activeView, setActiveView] = useState<'checklist' | 'semester'>('checklist');

  // Active sample schedule tab index
  const [activeSampleTab, setActiveSampleTab] = useState<number>(() => {
    const saved = localStorage.getItem('arcade_active_sample_tab');
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed < SAMPLE_SCHEDULES.length) {
        return parsed;
      }
    }
    return 0;
  });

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
          classColor: d.class_color || '#00F0FF',
          title: d.title,
          dueDate: d.due_date,
          allocatedHours: Number(d.allocated_hours) || 1.5,
          scheduledDay: d.scheduled_day || 'Today',
          priority: d.priority as 'CRITICAL' | 'NORMAL' | 'BONUS',
          completed: Boolean(d.completed),
          notes: d.notes || undefined,
        }));
        setItems(recalculateAllocations(loaded));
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

  // Bulk sync all tasks currently in memory to Supabase
  const handleSyncAllTasksToSupabase = async (): Promise<number> => {
    const client = getSupabase();
    if (!client) throw new Error('Supabase client not initialized. Please connect your project first.');

    const payload = items.map((item) => ({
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
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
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
            if (data.dailyHoursTarget) setDailyHoursTarget(data.dailyHoursTarget);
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
              setItems(recalculateAllocations(cloudItems));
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
  const totalTaskHoursNeeded = items.reduce((acc, i) => acc + (i.completed ? 0 : i.allocatedHours), 0);

  // Workload analysis & deficit detection before deadlines
  const deficitWarnings: DeficitWarning[] = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const warnings: DeficitWarning[] = [];
    const activeDays = studyPreferences.availableDays?.length ? studyPreferences.availableDays : [1, 2, 3, 4, 5, 6];
    const dailyCap = studyPreferences.dailyHours || 4.0;

    items
      .filter((item) => !item.completed)
      .forEach((item) => {
        const due = new Date(item.dueDate + 'T23:59:59');
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

        let availableStudyDaysCount = 0;
        for (let d = 0; d < diffDays; d++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() + d);
          if (activeDays.includes(checkDate.getDay())) {
            availableStudyDaysCount++;
          }
        }

        const availableHoursBeforeDue = availableStudyDaysCount * dailyCap;
        const weightFactor = item.priority === 'CRITICAL' ? 1.25 : 1.0;
        const effectiveNeeded = item.allocatedHours * weightFactor;

        if (effectiveNeeded > availableHoursBeforeDue) {
          warnings.push({
            taskId: item.id,
            className: item.className,
            title: item.title,
            dueDate: item.dueDate,
            allocatedHours: item.allocatedHours,
            availableHoursBeforeDue: Math.round(availableHoursBeforeDue * 10) / 10,
            deficitHours: Math.round((effectiveNeeded - availableHoursBeforeDue) * 10) / 10,
          });
        }
      });

    return warnings;
  }, [items, studyPreferences]);

  // Enhanced Anti-Cram Engine: combines pacing preference, available study days, daily caps, and assignment weights
  const recalculateAllocations = (
    currentItems: ChecklistItem[],
    prefs: StudyPreferences = studyPreferences
  ): ChecklistItem[] => {
    if (prefs.planningMode === 'MANUAL') {
      return currentItems;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Sort items by due date, prioritizing CRITICAL milestones
    const sorted = [...currentItems].sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      if (dateA !== dateB) return dateA - dateB;
      const weight = (p: string) => (p === 'CRITICAL' ? 2 : p === 'NORMAL' ? 1 : 0);
      return weight(b.priority) - weight(a.priority);
    });

    const activeDays = prefs.availableDays?.length ? prefs.availableDays : [1, 2, 3, 4, 5, 6];
    const dailyCap = prefs.dailyHours || 4.0;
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

    const dayHoursMap: Record<number, number> = {};
    let initialDayOffset = 0;

    // Advance to the first active study day
    while (!activeDays.includes((today.getDay() + initialDayOffset) % 7)) {
      initialDayOffset++;
    }

    return sorted.map((item) => {
      if (item.completed) return item;

      let targetOffset = initialDayOffset;

      if (pacing === 'DEADLINE_PROXIMAL') {
        // Place closer to due date if possible
        const due = new Date(item.dueDate);
        const daysUntilDue = Math.max(0, Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
        targetOffset = Math.max(initialDayOffset, daysUntilDue - 2);
        while (targetOffset > initialDayOffset && !activeDays.includes((today.getDay() + targetOffset) % 7)) {
          targetOffset--;
        }
      }

      // Roll forward if daily cap on target day is exceeded
      while (
        (dayHoursMap[targetOffset] || 0) + item.allocatedHours > dailyCap &&
        targetOffset < 30
      ) {
        targetOffset++;
        while (!activeDays.includes((today.getDay() + targetOffset) % 7)) {
          targetOffset++;
        }
      }

      dayHoursMap[targetOffset] = (dayHoursMap[targetOffset] || 0) + item.allocatedHours;
      const scheduledDay = getStudyDayName(targetOffset);

      return {
        ...item,
        scheduledDay,
      };
    });
  };

  const handleSavePreferences = (prefs: StudyPreferences, applySuggestedPlan: boolean) => {
    setStudyPreferences(prefs);
    setDailyHoursTarget(prefs.dailyHours);
    localStorage.setItem('arcade_study_preferences', JSON.stringify(prefs));
    localStorage.setItem('arcade_daily_hours', String(prefs.dailyHours));

    if (applySuggestedPlan || prefs.planningMode === 'SUGGESTED') {
      setItems((prev) => recalculateAllocations(prev, prefs));
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    }
  };

  const handleTogglePlanningMode = () => {
    const nextMode = studyPreferences.planningMode === 'SUGGESTED' ? 'MANUAL' : 'SUGGESTED';
    const updated: StudyPreferences = { ...studyPreferences, planningMode: nextMode };
    setStudyPreferences(updated);
    localStorage.setItem('arcade_study_preferences', JSON.stringify(updated));
    if (nextMode === 'SUGGESTED') {
      setItems((prev) => recalculateAllocations(prev, updated));
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    }
  };

  const handleToggleCheck = (id: string) => {
    let nextState = false;
    let targetItem: ChecklistItem | null = null;
    setItems((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          nextState = !item.completed;
          targetItem = { ...item, completed: nextState };
          if (nextState) {
            // Arcade victory confetti!
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.7 },
              colors: ['#00F0FF', '#FF007F', '#39FF14', '#FFE600'],
            });
          }
          return targetItem;
        }
        return item;
      });
      return updated;
    });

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
    setEditingItemId(null);
    setFormClassName(defaultClass || 'CS 106B');
    setFormClassColor(NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)].color);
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
      setItems((prev) => {
        const updated = prev.map((item) => {
          if (item.id === editingItemId) {
            editedItem = { ...item, ...updatedFields };
            return editedItem;
          }
          return item;
        });
        return recalculateAllocations(updated);
      });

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

    setIsModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => recalculateAllocations(prev.filter((i) => i.id !== id)));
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
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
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
            confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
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
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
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
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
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
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      setAuthError(err?.message || 'Log in failed. Please check credentials.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleSelectSampleTab = (index: number) => {
    setActiveSampleTab(index);
    const sample = SAMPLE_SCHEDULES[index];
    if (sample) {
      const allocated = recalculateAllocations(sample.items);
      setItems(allocated);
      localStorage.setItem('arcade_active_sample_tab', String(index));
      localStorage.setItem('arcade_study_checklist', JSON.stringify(allocated));
    }
  };

  const handleLoadSample = (sample: SampleSchedule) => {
    const idx = SAMPLE_SCHEDULES.findIndex((s) => s.id === sample.id);
    if (idx !== -1) {
      handleSelectSampleTab(idx);
    } else {
      setItems(recalculateAllocations(sample.items));
    }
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
                <BookOpen className="w-5 h-5 text-cyan-400" />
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
              </div>
              <p className="text-[10px] text-slate-400 tracking-wide hidden sm:block">
                For Classmates · Intelligent Time Allocation · Anti-Cram Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sign Up / Log In Button */}
            {currentUser ? (
              <button
                onClick={() => {
                  setAuthError(null);
                  setIsAuthModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(255,0,127,0.2)] active:scale-95"
                title="Manage account or switch profile"
              >
                <User className="w-3.5 h-3.5 text-pink-400" />
                <span>{currentUser.name}</span>
                <span className="text-[9px] uppercase font-black px-1.5 py-0.2 rounded bg-pink-500/30 text-pink-200">
                  {currentUser.role}
                </span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signup');
                  setIsAuthModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(255,0,127,0.35)] active:scale-95"
                title="Sign up for an account or log in"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up / Log In</span>
              </button>
            )}

            {currentUser?.isCloud && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-[10px] font-bold shadow-[0_0_10px_rgba(0,240,255,0.25)] animate-pulse">
                <Cloud className="w-3.5 h-3.5 text-cyan-400" />
                <span>Cloud Synced</span>
              </span>
            )}

            {/* Supabase Status / Connect Button */}
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 ${
                supabaseConnected
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-emerald-500/50 hover:text-emerald-300'
              }`}
              title={supabaseConnected ? 'Supabase Database Connected & Synced' : 'Connect to Supabase Database'}
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Supabase</span>
              {supabaseConnected ? (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              ) : (
                <span className="text-[10px] text-amber-400 font-semibold px-1 py-0.2 bg-amber-400/10 rounded border border-amber-400/30">Connect</span>
              )}
            </button>

            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)] hidden sm:flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-pulse" />
              <span>{completedItems}/{totalItems} CLEAR</span>
            </span>

            <button
              onClick={() => handleOpenAdd()}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-[#07090E] font-black text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] active:scale-95 cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden xs:inline">Add Task</span>
            </button>
          </div>
        </div>

        {/* View Switcher Tabs: Daily Checklist vs 4-Month Semester Roadmap */}
        <div className="max-w-4xl mx-auto flex items-center gap-2 pt-3 mt-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveView('checklist')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
              activeView === 'checklist'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Daily Checklist</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('semester')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
              activeView === 'semester'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_15px_rgba(255,0,127,0.4)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>4-Month Semester Planner</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-pink-500/20 text-pink-300 border border-pink-500/40">
              4 Months
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6">
        {activeView === 'checklist' ? (
          <>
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreferencesModalOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(255,0,127,0.2)] active:scale-95"
                  title="Configure your study pacing, session length, and available days"
                >
                  <Compass className="w-3.5 h-3.5 text-pink-400" />
                  <span>Personalize Study Plan</span>
                </button>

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
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
              {plannerTagline}
            </h1>

            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              <strong>Short instruction:</strong> Review today’s allocated tasks below. Hit the checkmark or press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 font-mono text-[10px]">Enter</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 font-mono text-[10px]">Space</kbd> as you complete study blocks. The engine spreads upcoming deadlines so you never cram.
            </p>

            {/* Active Track indicator */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold text-[11px]">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                Active Track:
              </span>
              <span className="text-slate-200 font-semibold text-[11px]">
                {SAMPLE_SCHEDULES[activeSampleTab]?.label || 'Custom Student Plan'}
              </span>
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
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                <span>Your Study Checklist</span>
              </h2>
              <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {items.filter((i) => i.completed).length}/{items.length} CLEAR
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetChecklist}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-pink-500/40 text-slate-400 hover:text-pink-300 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Uncheck all items to start fresh"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Reset Checks</span>
              </button>
              <button
                onClick={() => handleOpenAdd()}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)] active:scale-95"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>New Item</span>
              </button>
            </div>
          </div>

          {/* Sample Schedule Tabs */}
          <div className="p-1.5 rounded-xl bg-[#090D18] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full" role="tablist" aria-label="Sample study schedules">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 px-1 hidden md:inline shrink-0">
                Sample Tabs:
              </span>
              {SAMPLE_SCHEDULES.map((sample, idx) => {
                const isActive = activeSampleTab === idx;
                return (
                  <button
                    key={sample.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectSampleTab(idx)}
                    className={`flex-1 min-w-[125px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                        : 'text-slate-400 hover:text-white hover:bg-slate-850/80 border border-transparent'
                    }`}
                  >
                    <span>{sample.tabLabel}</span>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${
                        isActive
                          ? 'bg-slate-950/40 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {sample.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Deficit Warning Banner (Flags when study time needed exceeds available capacity before deadline) */}
          {deficitWarnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-pink-950/70 border border-pink-500/60 shadow-[0_0_20px_rgba(255,0,127,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <div className="text-xs font-bold text-pink-200 flex items-center gap-2">
                    <span>Workload Alert: {deficitWarnings.length} Upcoming Deadline(s) Face Time Deficit!</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Required study hours before {deficitWarnings.map((d) => d.className).join(', ')} exceed your available schedule ({studyPreferences.availableDays.length} days/week at {studyPreferences.dailyHours}h/day).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPreferencesModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_12px_rgba(255,0,127,0.4)] cursor-pointer whitespace-nowrap self-start sm:self-center active:scale-95"
              >
                Rebalance Plan
              </button>
            </div>
          )}

          {/* Personalized Study Style & Workload Monitor Strip */}
          <div className="p-3 rounded-xl bg-[#090D18] border border-cyan-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                Study Style:
              </span>
              <span className="font-bold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/80 text-[11px]">
                {studyPreferences.pacing === 'EARLY_REGULAR'
                  ? '⚡ Early & Steady'
                  : studyPreferences.pacing === 'BALANCED'
                  ? '⚖️ Balanced Lead-Time'
                  : '🎯 Closer to Deadlines'}
              </span>
              <span className="font-bold text-pink-300 bg-pink-950/80 px-2 py-0.5 rounded border border-pink-800/80 text-[11px]">
                {studyPreferences.sessionLength === 'SHORT'
                  ? '⏱️ 30-45m Sprints'
                  : studyPreferences.sessionLength === 'STANDARD'
                  ? '📖 60-90m Blocks'
                  : '🧠 2-3h+ Deep Work'}
              </span>
              <span className="text-slate-400 text-[11px]">
                {studyPreferences.availableDays.length} active days/wk · {studyPreferences.dailyHours}h/day
              </span>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                onClick={handleTogglePlanningMode}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  studyPreferences.planningMode === 'SUGGESTED'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                }`}
                title="Switch between Suggested Smart Plan and Manual Planning mode"
              >
                {studyPreferences.planningMode === 'SUGGESTED' ? '✨ Suggested Plan' : '🛠️ Manual Mode'}
              </button>
              <button
                type="button"
                onClick={() => setIsPreferencesModalOpen(true)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                title="Configure your study pacing, session length, and available days"
              >
                Personalize Setup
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
                onClick={() => handleOpenAdd()}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.3)]"
              >
                + Add First Due Date
              </button>
            </div>
          ) : (
            <div className="space-y-2.5" role="list">
              {items.map((item) => {
                const isOverdue = item.dueDate < new Date().toISOString().split('T')[0] && !item.completed;
                const itemDeficit = deficitWarnings.find((w) => w.taskId === item.id);

                return (
                  <div
                    key={item.id}
                    role="listitem"
                    className={`rounded-xl border transition-all duration-200 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      item.completed
                        ? 'bg-[#080B12]/80 border-slate-800/80 opacity-60'
                        : itemDeficit
                        ? 'bg-[#150F1A] border-pink-500/50 hover:border-pink-400 shadow-[0_0_15px_rgba(255,0,127,0.1)]'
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

                          {/* Time deficit flag */}
                          {itemDeficit && (
                            <span className="text-[9px] font-black text-pink-300 bg-pink-950/90 px-1.5 py-0.5 rounded border border-pink-500/60 flex items-center gap-1 animate-pulse">
                              <AlertTriangle className="w-2.5 h-2.5 text-pink-400" />
                              <span>Deficit Alert (-{itemDeficit.deficitHours}h)</span>
                            </span>
                          )}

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
          </>
        ) : (
          <SemesterPlanner
            items={items}
            onToggleComplete={handleToggleCheck}
            onOpenAddTask={handleOpenAdd}
            onOpenEditTask={handleOpenEdit}
          />
        )}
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
                    Sign Up / Log In
                  </h3>
                  <p className="text-[10px] text-slate-400">Create your study account or log in with credentials</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setAuthError(null);
                  setIsAuthModalOpen(false);
                }}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Error Banner */}
            {authError && (
              <div className="mb-4 p-2.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {/* Google Firebase Cloud Sign In */}
            <div className="mb-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs transition-all shadow-[0_0_20px_rgba(255,255,255,0.25)] flex items-center justify-center gap-2.5 cursor-pointer active:scale-95"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Continue with Google (Cloud Sync)</span>
              </button>
              <div className="flex items-center justify-between mt-2 px-1 text-[10px]">
                <span className="flex items-center gap-1 text-cyan-300 font-bold">
                  <Cloud className="w-3.5 h-3.5 text-cyan-400" />
                  Firebase Firestore Database
                </span>
                <span className="text-slate-400">Syncs tasks across all devices</span>
              </div>
            </div>

            {/* Supabase Database Connection Card */}
            <div className="mb-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Supabase Database</span>
                    {supabaseConnected && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 font-black">
                        CONNECTED
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {supabaseConnected ? 'Live sync active with PostgreSQL' : 'Connect free Supabase cloud database'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAuthModalOpen(false);
                  setIsSupabaseModalOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer"
              >
                {supabaseConnected ? 'Settings' : 'Connect'}
              </button>
            </div>

            <div className="relative flex py-1.5 items-center mb-3">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="shrink mx-2 text-[10px] uppercase font-bold text-slate-500">or setup student credentials</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Quick Demo Accounts Switcher */}
            <div className="mb-4 p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                ⚡ 1-Click Quick Demo Profiles:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_USERS.map((user) => (
                  <button
                    key={user.username}
                    type="button"
                    onClick={() => {
                      setCurrentUser(user);
                      localStorage.setItem('arcade_user_profile', JSON.stringify(user));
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
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signup');
                }}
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
                onClick={() => {
                  setAuthError(null);
                  setAuthTab('signin');
                }}
                className={`flex-1 py-1.5 text-xs font-black uppercase tracking-wider rounded transition-all cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-pink-600 text-white shadow-[0_0_10px_rgba(255,0,127,0.4)]'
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
                  <label className="block font-bold text-slate-300 mb-1">College Email</label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="e.g. jordan@university.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>

                {/* Password Setup */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-200 flex items-center gap-1.5 text-xs">
                      <Lock className="w-3.5 h-3.5 text-pink-400" />
                      <span>Setup Password</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      className="text-[11px] text-slate-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
                    >
                      {showSignUpPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showSignUpPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>

                  <div>
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Create a password (min. 6 characters)"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-pink-500 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      value={signUpConfirmPassword}
                      onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-pink-500 focus:outline-none text-xs"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Use this password to log in and sync your deadlines securely across any device.
                  </p>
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
                    disabled={isAuthSubmitting}
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,0,127,0.4)] cursor-pointer disabled:opacity-50"
                  >
                    {isAuthSubmitting ? 'Creating Account...' : 'Complete Sign Up & Enter Planner'}
                  </button>
                </div>
              </form>
            ) : (
              /* Log In Tab Form */
              <form onSubmit={handleLogInSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Username or College Email</label>
                  <input
                    type="text"
                    required
                    value={signInIdentifier}
                    onChange={(e) => setSignInIdentifier(e.target.value)}
                    placeholder="e.g. alex_c or alex@stanford.edu"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="text-[11px] text-slate-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                    >
                      {showSignInPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showSignInPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter your account password"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isAuthSubmitting}
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer disabled:opacity-50"
                  >
                    {isAuthSubmitting ? 'Verifying...' : 'Log In to Study Planner'}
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
                  onClick={handleSignOut}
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

      {/* Personalized Study Preferences Questionnaire Modal */}
      <StudyPreferencesModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
        preferences={studyPreferences}
        onSavePreferences={handleSavePreferences}
        totalTaskHoursNeeded={totalTaskHoursNeeded}
        totalPendingTasks={items.filter((i) => !i.completed).length}
        deficitWarnings={deficitWarnings}
      />

      {/* Supabase Connection & Configuration Modal */}
      <SupabaseConnectModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConnectionChange={() => {
          setSupabaseConnected(isSupabaseConfigured());
          loadFromSupabase();
        }}
        currentTasksCount={items.length}
        onSyncAllTasksToSupabase={handleSyncAllTasksToSupabase}
      />

      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Neon Arcade Study Planner · Spaced repetition & smart allocation</span>
          <span>Zero login required · Persists across browser reloads</span>
        </div>
      </footer>
    </div>
  );
}
