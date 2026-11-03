export type Priority = 'low' | 'medium' | 'high';
export type TaskType = 'exam_prep' | 'assignment' | 'reading' | 'project' | 'review';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username: string;
  role: 'student' | 'classmate';
  avatarUrl?: string;
  university?: string;
  major?: string;
}

export interface Course {
  id: string;
  code: string; // e.g. "CS 189"
  name: string; // e.g. "Introduction to Machine Learning"
  color: string; // Tailwind color or hex
  professor?: string;
  term: string; // e.g. "Fall 2026"
  targetWeeklyHours: number;
  examDate?: string; // YYYY-MM-DD
  topicsCovered: number;
  totalTopics: number;
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  type: TaskType;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  estimatedMinutes: number;
  completedMinutes: number;
  status: TaskStatus;
  scheduledDate: string; // YYYY-MM-DD (which day it is planned for)
  notes?: string;
  subtopics?: { id: string; title: string; completed: boolean }[];
  isOverdue?: boolean;
}

export interface StudySessionLog {
  id: string;
  taskId: string;
  courseId: string;
  durationMinutes: number;
  timestamp: string; // ISO date
  reflection?: string;
}

export interface StudyCircleMember {
  id: string;
  name: string;
  username: string;
  role: 'student' | 'classmate';
  isOnline: boolean;
  currentTaskTitle?: string;
  currentCourseCode?: string;
  streakDays: number;
  weeklyHours: number;
}

export interface StudyCircle {
  id: string;
  name: string;
  courseCode: string;
  inviteCode: string;
  description: string;
  members: StudyCircleMember[];
}

export interface DailyPlanSummary {
  date: string;
  availableHours: number;
  tasks: Task[];
  totalMinutesScheduled: number;
}
