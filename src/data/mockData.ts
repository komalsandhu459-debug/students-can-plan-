import { Course, Task, StudyCircle, UserProfile } from '../types';

// Helper to format dates relative to today
export const getRelativeDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-alex',
    name: 'Alex Chen',
    email: 'alex.chen@university.edu',
    username: 'alex_c',
    role: 'student',
    university: 'Stanford University',
    major: 'Computer Science & Cognitive Systems',
  },
  {
    id: 'user-maya',
    name: 'Maya Patel',
    email: 'maya.patel@university.edu',
    username: 'maya_p',
    role: 'classmate',
    university: 'Stanford University',
    major: 'Applied Mathematics',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-cs106b',
    code: 'CS 106B',
    name: 'Programming Abstractions & Data Structures',
    color: '#3B82F6', // Blue
    professor: 'Prof. Julie Zelenski',
    term: 'Fall 2026',
    targetWeeklyHours: 8,
    examDate: getRelativeDate(8),
    topicsCovered: 14,
    totalTopics: 18,
  },
  {
    id: 'course-math51',
    code: 'MATH 51',
    name: 'Linear Algebra & Multivariable Calculus',
    color: '#8B5CF6', // Purple
    professor: 'Prof. Eric Roberts',
    term: 'Fall 2026',
    targetWeeklyHours: 6,
    examDate: getRelativeDate(14),
    topicsCovered: 9,
    totalTopics: 15,
  },
  {
    id: 'course-bio82',
    code: 'BIO 82',
    name: 'Genetics & Cellular Biology',
    color: '#10B981', // Emerald
    professor: 'Dr. Martha Cyert',
    term: 'Fall 2026',
    targetWeeklyHours: 5,
    examDate: getRelativeDate(5),
    topicsCovered: 11,
    totalTopics: 16,
  },
  {
    id: 'course-econ1',
    code: 'ECON 1',
    name: 'Principles of Economics',
    color: '#F59E0B', // Amber
    professor: 'Prof. John Taylor',
    term: 'Fall 2026',
    targetWeeklyHours: 4,
    examDate: getRelativeDate(21),
    topicsCovered: 5,
    totalTopics: 12,
  },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    courseId: 'course-cs106b',
    title: 'Implement Binary Search Tree Balancing (AVL & Red-Black)',
    type: 'assignment',
    priority: 'high',
    dueDate: getRelativeDate(2),
    estimatedMinutes: 90,
    completedMinutes: 45,
    status: 'in_progress',
    scheduledDate: getRelativeDate(0), // Today
    notes: 'Remember tree rotation pointers; run memory leak check with Valgrind.',
    subtopics: [
      { id: 'st-1', title: 'Write node rotateLeft helper', completed: true },
      { id: 'st-2', title: 'Implement rebalance() height condition', completed: true },
      { id: 'st-3', title: 'Pass recursive stress tests', completed: false },
    ],
  },
  {
    id: 'task-2',
    courseId: 'course-bio82',
    title: 'Midterm Review: Mendelian Genetics & Linkage Maps',
    type: 'exam_prep',
    priority: 'high',
    dueDate: getRelativeDate(5),
    estimatedMinutes: 60,
    completedMinutes: 0,
    status: 'todo',
    scheduledDate: getRelativeDate(0), // Today
    notes: 'Focus on 3-point cross calculations and double crossover probability.',
    subtopics: [
      { id: 'st-4', title: 'Review lecture 7-9 slides', completed: false },
      { id: 'st-5', title: 'Solve 2025 practice exam Q3-Q6', completed: false },
    ],
  },
  {
    id: 'task-3',
    courseId: 'course-math51',
    title: 'Eigenvalues & Diagonalization Practice Problems (Set 6)',
    type: 'assignment',
    priority: 'medium',
    dueDate: getRelativeDate(3),
    estimatedMinutes: 60,
    completedMinutes: 60,
    status: 'completed',
    scheduledDate: getRelativeDate(0), // Completed today
    notes: 'Verify det(A - lambda*I) = 0 calculation on problem 4.',
    subtopics: [
      { id: 'st-6', title: 'Characteristic polynomial derivation', completed: true },
      { id: 'st-7', title: 'Compute eigenvectors for 3x3 matrix', completed: true },
    ],
  },
  {
    id: 'task-4',
    courseId: 'course-econ1',
    title: 'Chapter 8 Reading: Monopoly & Oligopoly Price Discrimination',
    type: 'reading',
    priority: 'low',
    dueDate: getRelativeDate(4),
    estimatedMinutes: 45,
    completedMinutes: 0,
    status: 'todo',
    scheduledDate: getRelativeDate(1), // Tomorrow
    notes: 'Summarize consumer surplus deadweight loss diagrams.',
    subtopics: [
      { id: 'st-8', title: 'Read pages 184-210', completed: false },
      { id: 'st-9', title: 'Annotate marginal revenue curve graph', completed: false },
    ],
  },
  {
    id: 'task-5',
    courseId: 'course-bio82',
    title: 'DNA Replication Enzymes & Proofreading Quiz Prep',
    type: 'exam_prep',
    priority: 'high',
    dueDate: getRelativeDate(5),
    estimatedMinutes: 50,
    completedMinutes: 0,
    status: 'todo',
    scheduledDate: getRelativeDate(2),
    notes: 'DNA Polymerase III vs I, primase, helicase, and ligase roles.',
  },
  {
    id: 'task-6',
    courseId: 'course-cs106b',
    title: 'Midterm Practice Exam #1 (Timed 80 min)',
    type: 'exam_prep',
    priority: 'high',
    dueDate: getRelativeDate(8),
    estimatedMinutes: 90,
    completedMinutes: 0,
    status: 'todo',
    scheduledDate: getRelativeDate(3),
    notes: 'Simulate quiet test environment without internet.',
  },
  {
    id: 'task-7',
    courseId: 'course-math51',
    title: 'Gram-Schmidt Orthogonalization Lab',
    type: 'project',
    priority: 'medium',
    dueDate: getRelativeDate(6),
    estimatedMinutes: 75,
    completedMinutes: 0,
    status: 'todo',
    scheduledDate: getRelativeDate(2),
  },
];

export const INITIAL_STUDY_CIRCLES: StudyCircle[] = [
  {
    id: 'circle-1',
    name: 'CS 106B Algorithm Sprint',
    courseCode: 'CS 106B',
    inviteCode: 'CS106B-TREE',
    description: 'Daily accountability group for Stanford CS 106B. We crush problem sets and ace the midterm together!',
    members: [
      {
        id: 'user-alex',
        name: 'Alex Chen',
        username: 'alex_c',
        role: 'student',
        isOnline: true,
        currentTaskTitle: 'Binary Search Tree Balancing',
        currentCourseCode: 'CS 106B',
        streakDays: 6,
        weeklyHours: 14.5,
      },
      {
        id: 'user-maya',
        name: 'Maya Patel',
        username: 'maya_p',
        role: 'classmate',
        isOnline: true,
        currentTaskTitle: 'Graph Search Algorithms (BFS/DFS)',
        currentCourseCode: 'CS 106B',
        streakDays: 8,
        weeklyHours: 16.2,
      },
      {
        id: 'user-jordan',
        name: 'Jordan Lee',
        username: 'jordan_l',
        role: 'classmate',
        isOnline: false,
        streakDays: 4,
        weeklyHours: 9.0,
      },
    ],
  },
  {
    id: 'circle-2',
    name: 'Bio 82 Midterm Cram Busters',
    courseCode: 'BIO 82',
    inviteCode: 'GENETICS-82',
    description: 'No all-nighters! Spaced repetition study schedule for Bio 82 with Dr. Cyert.',
    members: [
      {
        id: 'user-alex',
        name: 'Alex Chen',
        username: 'alex_c',
        role: 'student',
        isOnline: true,
        currentTaskTitle: 'Mendelian Genetics Review',
        currentCourseCode: 'BIO 82',
        streakDays: 6,
        weeklyHours: 14.5,
      },
      {
        id: 'user-sam',
        name: 'Samira Gomez',
        username: 'sam_g',
        role: 'classmate',
        isOnline: true,
        currentTaskTitle: 'Pedigree Analysis Practice',
        currentCourseCode: 'BIO 82',
        streakDays: 11,
        weeklyHours: 18.0,
      },
    ],
  },
];
