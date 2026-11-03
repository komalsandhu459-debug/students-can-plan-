import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { Course, Task, StudyCircle, StudyCircleMember, UserProfile, StudySessionLog, Priority, TaskType } from '../types';
import { INITIAL_USERS, INITIAL_COURSES, INITIAL_TASKS, INITIAL_STUDY_CIRCLES, getRelativeDate } from '../data/mockData';
import confetti from 'canvas-confetti';

interface ReadinessInfo {
  score: number; // 0-100
  status: 'prepared' | 'on_track' | 'at_risk';
  daysLeft: number;
  completedTasks: number;
  totalTasks: number;
  topicsRatio: string;
}

interface PlannerContextType {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  switchUser: (userId: string) => void;
  login: (emailOrUsername: string, role?: 'student' | 'classmate') => void;
  signup: (name: string, email: string, username: string, role: 'student' | 'classmate') => void;
  logout: () => void;

  courses: Course[];
  addCourse: (course: Omit<Course, 'id' | 'topicsCovered' | 'totalTopics'> & { topicsCovered?: number; totalTopics?: number }) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'completedMinutes' | 'status'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  toggleSubtopic: (taskId: string, subtopicId: string) => void;

  availableDailyHours: number;
  setAvailableDailyHours: (hours: number) => void;

  rebalanceSchedule: () => { rebalancedCount: number; message: string };

  studyCircles: StudyCircle[];
  createCircle: (name: string, courseCode: string, description: string) => void;
  joinCircle: (inviteCode: string) => { success: boolean; message: string };
  cheerMember: (circleId: string, memberId: string) => void;

  activeFocusTask: Task | null;
  setActiveFocusTask: (task: Task | null) => void;
  completeFocusSession: (taskId: string, minutes: number, reflection?: string) => void;

  sessionLogs: StudySessionLog[];
  studyStreak: number;
  totalHoursStudiedThisWeek: number;
  readinessByCourse: Record<string, ReadinessInfo>;

  exportCalendarICS: () => void;
  importParsedTasks: (courseCode: string, courseName: string, parsedTasks: { title: string; type: TaskType; priority: Priority; dueDate: string; estimatedMinutes: number; notes?: string }[]) => void;
}

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'sp_current_user',
  ALL_USERS: 'sp_all_users',
  COURSES: 'sp_courses',
  TASKS: 'sp_tasks',
  CIRCLES: 'sp_circles',
  LOGS: 'sp_session_logs',
  HOURS: 'sp_available_hours',
  STREAK: 'sp_streak',
};

export const PlannerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Current User & Users
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_USERS[0];
  });

  // 2. Courses
  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.COURSES);
    return saved ? JSON.parse(saved) : INITIAL_COURSES;
  });

  // 3. Tasks
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  // 4. Study Circles
  const [studyCircles, setStudyCircles] = useState<StudyCircle[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CIRCLES);
    return saved ? JSON.parse(saved) : INITIAL_STUDY_CIRCLES;
  });

  // 5. Session Logs & Streak
  const [sessionLogs, setSessionLogs] = useState<StudySessionLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
    return saved ? JSON.parse(saved) : [
      {
        id: 'log-1',
        taskId: 'task-3',
        courseId: 'course-math51',
        durationMinutes: 60,
        timestamp: new Date().toISOString(),
        reflection: 'Understood characteristic polynomial derivation thoroughly.',
      },
    ];
  });

  const [studyStreak, setStudyStreak] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STREAK);
    return saved ? Number(saved) : 6;
  });

  const [availableDailyHours, setAvailableDailyHours] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HOURS);
    return saved ? Number(saved) : 4.0;
  });

  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CIRCLES, JSON.stringify(studyCircles));
  }, [studyCircles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(sessionLogs));
  }, [sessionLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STREAK, String(studyStreak));
  }, [studyStreak]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HOURS, String(availableDailyHours));
  }, [availableDailyHours]);

  // Auth operations
  const switchUser = (userId: string) => {
    const found = allUsers.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const login = (emailOrUsername: string, role: 'student' | 'classmate' = 'student') => {
    const found = allUsers.find(
      (u) =>
        u.email.toLowerCase() === emailOrUsername.toLowerCase() ||
        u.username.toLowerCase() === emailOrUsername.toLowerCase()
    );
    if (found) {
      setCurrentUser(found);
    } else {
      // Auto-create friendly profile for immediate exploration
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        name: emailOrUsername.split('@')[0],
        email: emailOrUsername.includes('@') ? emailOrUsername : `${emailOrUsername}@university.edu`,
        username: emailOrUsername.split('@')[0],
        role,
        university: 'University Scholar',
      };
      setAllUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
    }
  };

  const signup = (name: string, email: string, username: string, role: 'student' | 'classmate') => {
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name,
      email,
      username,
      role,
      university: 'Campus Cohort',
    };
    setAllUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
  };

  const logout = () => {
    // Switch to first default or clear
    if (allUsers.length > 0) {
      setCurrentUser(allUsers[0]);
    }
  };

  // Course CRUD
  const addCourse = (
    newCourseData: Omit<Course, 'id' | 'topicsCovered' | 'totalTopics'> & {
      topicsCovered?: number;
      totalTopics?: number;
    }
  ) => {
    const newCourse: Course = {
      ...newCourseData,
      id: `course-${Date.now()}`,
      topicsCovered: newCourseData.topicsCovered || 0,
      totalTopics: newCourseData.totalTopics || 12,
    };
    setCourses((prev) => [...prev, newCourse]);
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) => prev.filter((t) => t.courseId !== id));
  };

  // Task CRUD
  const addTask = (taskData: Omit<Task, 'id' | 'completedMinutes' | 'status'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      completedMinutes: 0,
      status: 'todo',
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    if (activeFocusTask && activeFocusTask.id === id) {
      setActiveFocusTask((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeFocusTask?.id === id) {
      setActiveFocusTask(null);
    }
  };

  const toggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isDone = t.status === 'completed';
          const newStatus = isDone ? 'todo' : 'completed';
          if (!isDone) {
            // Trigger joyous confetti
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.7 },
            });
          }
          return {
            ...t,
            status: newStatus,
            completedMinutes: newStatus === 'completed' ? t.estimatedMinutes : t.completedMinutes,
          };
        }
        return t;
      })
    );
  };

  const toggleSubtopic = (taskId: string, subtopicId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId && t.subtopics) {
          const updatedSubtopics = t.subtopics.map((st) =>
            st.id === subtopicId ? { ...st, completed: !st.completed } : st
          );
          const allCompleted = updatedSubtopics.every((st) => st.completed);
          return {
            ...t,
            subtopics: updatedSubtopics,
            status: allCompleted ? 'completed' : t.status === 'todo' ? 'in_progress' : t.status,
          };
        }
        return t;
      })
    );
  };

  // Rebalance Schedule Engine
  const rebalanceSchedule = (): { rebalancedCount: number; message: string } => {
    const todayStr = getRelativeDate(0);
    let count = 0;

    // Daily capacity in minutes based on user's target hours
    const dailyCapMinutes = Math.round(availableDailyHours * 60);

    // Collect all uncompleted tasks
    const pendingTasks = [...tasks].filter((t) => t.status !== 'completed');

    // Priority sort: high priority first, then closer due date
    pendingTasks.sort((a, b) => {
      const pMap: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
      if (pMap[b.priority] !== pMap[a.priority]) {
        return pMap[b.priority] - pMap[a.priority];
      }
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    const dayLoads: Record<string, number> = {};
    const taskNewScheduledDates: Record<string, string> = {};

    let dayOffset = 0;

    for (const t of pendingTasks) {
      let assigned = false;

      // Try assigning to days starting from today up to due date
      for (let offset = 0; offset <= 14; offset++) {
        const candidateDate = getRelativeDate(offset);
        const currentLoad = dayLoads[candidateDate] || 0;

        // Don't schedule past due date if possible, but allow today
        if (offset > 0 && candidateDate > t.dueDate) {
          continue;
        }

        if (currentLoad + t.estimatedMinutes <= dailyCapMinutes || offset >= 7) {
          dayLoads[candidateDate] = currentLoad + t.estimatedMinutes;
          taskNewScheduledDates[t.id] = candidateDate;
          if (t.scheduledDate !== candidateDate) {
            count++;
          }
          assigned = true;
          break;
        }
      }

      if (!assigned) {
        // Fallback: assign to dayOffset wrapping
        const fallbackDate = getRelativeDate(dayOffset % 7);
        taskNewScheduledDates[t.id] = fallbackDate;
        if (t.scheduledDate !== fallbackDate) {
          count++;
        }
        dayOffset++;
      }
    }

    setTasks((prev) =>
      prev.map((t) => {
        if (taskNewScheduledDates[t.id]) {
          return { ...t, scheduledDate: taskNewScheduledDates[t.id] };
        }
        return t;
      })
    );

    const message =
      count > 0
        ? `Successfully rebalanced ${count} study tasks across upcoming days based on your ${availableDailyHours}h daily target.`
        : `Your study schedule is already optimally balanced for your ${availableDailyHours}h daily target!`;

    return { rebalancedCount: count, message };
  };

  // Study Circles
  const createCircle = (name: string, courseCode: string, description: string) => {
    const inviteCode = `${courseCode.replace(/\s+/g, '').toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const newCircle: StudyCircle = {
      id: `circle-${Date.now()}`,
      name,
      courseCode,
      inviteCode,
      description,
      members: [
        {
          id: currentUser.id,
          name: currentUser.name,
          username: currentUser.username,
          role: currentUser.role,
          isOnline: true,
          currentTaskTitle: activeFocusTask?.title || 'Planning next study sprint',
          currentCourseCode: courseCode,
          streakDays: studyStreak,
          weeklyHours: 12.0,
        },
      ],
    };
    setStudyCircles((prev) => [...prev, newCircle]);
  };

  const joinCircle = (inviteCode: string): { success: boolean; message: string } => {
    const normalized = inviteCode.trim().toUpperCase();
    const circleIndex = studyCircles.findIndex((c) => c.inviteCode.toUpperCase() === normalized);

    if (circleIndex === -1) {
      return { success: false, message: 'Invalid circle code. Please verify with your classmate.' };
    }

    const circle = studyCircles[circleIndex];
    const alreadyMember = circle.members.some((m) => m.id === currentUser.id);

    if (alreadyMember) {
      return { success: true, message: `You are already part of "${circle.name}"!` };
    }

    const newMember: StudyCircleMember = {
      id: currentUser.id,
      name: currentUser.name,
      username: currentUser.username,
      role: currentUser.role,
      isOnline: true,
      streakDays: studyStreak,
      weeklyHours: 12.0,
      currentTaskTitle: activeFocusTask?.title,
    };

    const updatedCircles = [...studyCircles];
    updatedCircles[circleIndex] = {
      ...circle,
      members: [...circle.members, newMember],
    };
    setStudyCircles(updatedCircles);

    return { success: true, message: `Joined "${circle.name}"! Welcome your study squad.` };
  };

  const cheerMember = (circleId: string, memberId: string) => {
    confetti({
      particleCount: 40,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  // Focus Sessions
  const completeFocusSession = (taskId: string, minutes: number, reflection?: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const newLog: StudySessionLog = {
      id: `log-${Date.now()}`,
      taskId,
      courseId: targetTask.courseId,
      durationMinutes: minutes,
      timestamp: new Date().toISOString(),
      reflection,
    };

    setSessionLogs((prev) => [newLog, ...prev]);

    // Update task completed minutes & status
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const newCompletedMin = t.completedMinutes + minutes;
          const isDone = newCompletedMin >= t.estimatedMinutes;
          return {
            ...t,
            completedMinutes: newCompletedMin,
            status: isDone ? 'completed' : 'in_progress',
          };
        }
        return t;
      })
    );

    // Increment streak
    setStudyStreak((s) => s + 1);

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
    });
  };

  // Stats calculation
  const totalHoursStudiedThisWeek = useMemo(() => {
    const totalMinutes = sessionLogs.reduce((acc, log) => acc + log.durationMinutes, 0);
    return Math.round((totalMinutes / 60) * 10) / 10;
  }, [sessionLogs]);

  // Exam Readiness Score calculation per course
  const readinessByCourse = useMemo(() => {
    const result: Record<string, ReadinessInfo> = {};
    const today = new Date();

    for (const course of courses) {
      const courseTasks = tasks.filter((t) => t.courseId === course.id);
      const completedTasks = courseTasks.filter((t) => t.status === 'completed').length;
      const totalTasks = courseTasks.length;

      let daysLeft = 30;
      if (course.examDate) {
        const examDateObj = new Date(course.examDate);
        const diffTime = examDateObj.getTime() - today.getTime();
        daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      }

      // Topics component (50%) + Tasks component (50%)
      const topicRatio = course.totalTopics > 0 ? course.topicsCovered / course.totalTopics : 0.5;
      const taskRatio = totalTasks > 0 ? completedTasks / totalTasks : 0.5;

      let score = Math.round((topicRatio * 0.5 + taskRatio * 0.5) * 100);

      // Adjust readiness if exam is in < 3 days and ratio is low
      if (daysLeft <= 3 && score < 75) {
        score = Math.max(10, score - 15);
      } else if (daysLeft > 10 && score > 60) {
        score = Math.min(100, score + 10);
      }

      score = Math.min(100, Math.max(0, score));

      let status: 'prepared' | 'on_track' | 'at_risk' = 'on_track';
      if (score >= 80) status = 'prepared';
      else if (score < 50) status = 'at_risk';

      result[course.id] = {
        score,
        status,
        daysLeft,
        completedTasks,
        totalTasks,
        topicsRatio: `${course.topicsCovered}/${course.totalTopics}`,
      };
    }

    return result;
  }, [courses, tasks]);

  // Calendar Export (.ICS)
  const exportCalendarICS = () => {
    let icsContent = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//StudyPlanner//Student Planner V1//EN\r\nCALSCALE:GREGORIAN\r\n`;

    tasks.forEach((t) => {
      const course = courses.find((c) => c.id === t.courseId);
      const dateNoHyphens = t.dueDate.replace(/-/g, '');
      const uid = `task-${t.id}@studyplanner.edu`;

      icsContent += `BEGIN:VEVENT\r\n`;
      icsContent += `UID:${uid}\r\n`;
      icsContent += `SUMMARY:[${course?.code || 'Course'}] ${t.title}\r\n`;
      icsContent += `DESCRIPTION:Priority: ${t.priority.toUpperCase()} | Est: ${t.estimatedMinutes}min\\n${t.notes || ''}\r\n`;
      icsContent += `DTSTART;VALUE=DATE:${dateNoHyphens}\r\n`;
      icsContent += `DTEND;VALUE=DATE:${dateNoHyphens}\r\n`;
      icsContent += `STATUS:${t.status === 'completed' ? 'CONFIRMED' : 'TENTATIVE'}\r\n`;
      icsContent += `END:VEVENT\r\n`;
    });

    icsContent += `END:VCALENDAR\r\n`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Study_Plan_${currentUser.name.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Syllabus Importer helper
  const importParsedTasks = (
    courseCode: string,
    courseName: string,
    parsedTasks: {
      title: string;
      type: TaskType;
      priority: Priority;
      dueDate: string;
      estimatedMinutes: number;
      notes?: string;
    }[]
  ) => {
    // Find or create course
    let targetCourse = courses.find((c) => c.code.toLowerCase() === courseCode.toLowerCase());
    let courseId = targetCourse?.id;

    if (!targetCourse) {
      const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#EC4899', '#F59E0B', '#06B6D4'];
      const chosenColor = colors[Math.floor(Math.random() * colors.length)];
      const newCourse: Course = {
        id: `course-${Date.now()}`,
        code: courseCode.toUpperCase(),
        name: courseName || `${courseCode} Course`,
        color: chosenColor,
        term: 'Fall 2026',
        targetWeeklyHours: 6,
        examDate: getRelativeDate(14),
        topicsCovered: 0,
        totalTopics: parsedTasks.length + 5,
      };
      setCourses((prev) => [...prev, newCourse]);
      courseId = newCourse.id;
    }

    // Add tasks
    const newTasks: Task[] = parsedTasks.map((pt, idx) => ({
      id: `task-imported-${Date.now()}-${idx}`,
      courseId: courseId!,
      title: pt.title,
      type: pt.type,
      priority: pt.priority,
      dueDate: pt.dueDate,
      estimatedMinutes: pt.estimatedMinutes,
      completedMinutes: 0,
      status: 'todo',
      scheduledDate: pt.dueDate <= getRelativeDate(2) ? getRelativeDate(0) : getRelativeDate(1 + (idx % 4)),
      notes: pt.notes || 'Imported from syllabus breakdown',
    }));

    setTasks((prev) => [...newTasks, ...prev]);

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <PlannerContext.Provider
      value={{
        currentUser,
        allUsers,
        switchUser,
        login,
        signup,
        logout,
        courses,
        addCourse,
        updateCourse,
        deleteCourse,
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        toggleSubtopic,
        availableDailyHours,
        setAvailableDailyHours,
        rebalanceSchedule,
        studyCircles,
        createCircle,
        joinCircle,
        cheerMember,
        activeFocusTask,
        setActiveFocusTask,
        completeFocusSession,
        sessionLogs,
        studyStreak,
        totalHoursStudiedThisWeek,
        readinessByCourse,
        exportCalendarICS,
        importParsedTasks,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
};
