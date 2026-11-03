import React, { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { Course, Task, Priority, TaskType } from '../types';
import {
  Plus,
  BookOpen,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface CourseManagerProps {
  onOpenNewTaskModal: (defaultCourseId?: string) => void;
  onEditTask: (task: Task) => void;
}

const COLOR_PALETTE = [
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#EF4444', // Red
  '#6366F1', // Indigo
];

export const CourseManager: React.FC<CourseManagerProps> = ({ onOpenNewTaskModal, onEditTask }) => {
  const { courses, tasks, addCourse, updateCourse, deleteCourse, toggleTaskComplete, readinessByCourse } = usePlanner();

  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [professor, setProfessor] = useState('');
  const [examDate, setExamDate] = useState('');
  const [targetWeeklyHours, setTargetWeeklyHours] = useState(6);
  const [totalTopics, setTotalTopics] = useState(15);

  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');

  const openAddModal = () => {
    setCode('');
    setName('');
    setColor(COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)]);
    setProfessor('');
    setExamDate('');
    setTargetWeeklyHours(6);
    setTotalTopics(15);
    setEditingCourse(null);
    setIsAddCourseModalOpen(true);
  };

  const openEditModal = (c: Course) => {
    setEditingCourse(c);
    setCode(c.code);
    setName(c.name);
    setColor(c.color);
    setProfessor(c.professor || '');
    setExamDate(c.examDate || '');
    setTargetWeeklyHours(c.targetWeeklyHours);
    setTotalTopics(c.totalTopics);
    setIsAddCourseModalOpen(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    if (editingCourse) {
      updateCourse(editingCourse.id, {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        color,
        professor: professor.trim(),
        examDate: examDate || undefined,
        targetWeeklyHours,
        totalTopics,
      });
    } else {
      addCourse({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        color,
        professor: professor.trim(),
        term: 'Fall 2026',
        targetWeeklyHours,
        examDate: examDate || undefined,
        topicsCovered: 0,
        totalTopics,
      });
    }

    setIsAddCourseModalOpen(false);
  };

  const filteredTasks = selectedCourseFilter === 'all'
    ? tasks
    : tasks.filter((t) => t.courseId === selectedCourseFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Courses & Academic Deadlines</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Full control over your subjects, exam dates, syllabus topics, and assignments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
          <button
            onClick={() => onOpenNewTaskModal()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Assignment</span>
          </button>
        </div>
      </div>

      {/* Courses Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {courses.map((course) => {
          const readiness = readinessByCourse[course.id];
          const courseTasks = tasks.filter((t) => t.courseId === course.id);
          const completedCount = courseTasks.filter((t) => t.status === 'completed').length;

          return (
            <div
              key={course.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group"
            >
              {/* Color accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl"
                style={{ backgroundColor: course.color }}
              ></div>

              <div>
                <div className="flex items-start justify-between gap-2 mt-1 mb-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-md text-white shadow-2xs"
                    style={{ backgroundColor: course.color }}
                  >
                    {course.code}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(course)}
                      className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                      title="Edit Course"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete ${course.code} and all its associated tasks?`)) {
                          deleteCourse(course.id);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Delete Course"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">
                  {course.name}
                </h3>
                {course.professor && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{course.professor}</p>
                )}

                {/* Exam Countdown Badge */}
                {course.examDate && (
                  <div className="mt-3 flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Exam:
                    </span>
                    <span className="font-semibold text-slate-800">
                      {course.examDate}
                      {readiness && (
                        <span className="ml-1 text-[10px] text-blue-600 font-bold">
                          ({readiness.daysLeft}d left)
                        </span>
                      )}
                    </span>
                  </div>
                )}

                {/* Topics Covered Progress with Stepper */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500 font-medium">Syllabus Topics</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          updateCourse(course.id, {
                            topicsCovered: Math.max(0, course.topicsCovered - 1),
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
                        title="Decrement topic covered"
                      >
                        -
                      </button>
                      <span className="font-bold text-slate-800 text-xs px-1">
                        {course.topicsCovered}/{course.totalTopics}
                      </span>
                      <button
                        onClick={() =>
                          updateCourse(course.id, {
                            topicsCovered: Math.min(course.totalTopics, course.topicsCovered + 1),
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
                        title="Increment topic covered"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: course.color,
                        width: `${Math.round((course.topicsCovered / Math.max(1, course.totalTopics)) * 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Footer action */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {completedCount}/{courseTasks.length} tasks done
                </span>
                <button
                  onClick={() => onOpenNewTaskModal(course.id)}
                  className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Assignments & Deadlines Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">All Scheduled Academic Deliverables</h2>
            <p className="text-xs text-slate-500">Filter by course or status to organize your semester</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            <button
              onClick={() => setSelectedCourseFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCourseFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Courses ({tasks.length})
            </button>
            {courses.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCourseFilter(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCourseFilter === c.id
                    ? 'text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                style={selectedCourseFilter === c.id ? { backgroundColor: c.color } : {}}
              >
                {c.code}
              </button>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div className="divide-y divide-slate-100">
          {filteredTasks.map((t) => {
            const course = courses.find((c) => c.id === t.courseId);
            const isDone = t.status === 'completed';

            return (
              <div
                key={t.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 rounded-lg px-2 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => toggleTaskComplete(t.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer shrink-0"
                  >
                    {isDone ? (
                      <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-100" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 block hover:border-blue-500"></span>
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      {course && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.2 rounded text-white"
                          style={{ backgroundColor: course.color }}
                        >
                          {course.code}
                        </span>
                      )}
                      <span className="text-[10px] uppercase font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                        {t.type.replace('_', ' ')}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                          t.priority === 'high'
                            ? 'text-red-700 bg-red-50'
                            : t.priority === 'medium'
                            ? 'text-amber-700 bg-amber-50'
                            : 'text-slate-600 bg-slate-100'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>

                    <h4 className={`text-xs font-semibold text-slate-800 ${isDone ? 'line-through text-slate-400' : ''}`}>
                      {t.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0 self-end sm:self-center">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.estimatedMinutes}m</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Due: {t.dueDate}</span>
                  </div>
                  <button
                    onClick={() => onEditTask(t)}
                    className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Course Modal */}
      {isAddCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-4">
              {editingCourse ? 'Edit Course Details' : 'Add New Academic Course'}
            </h3>

            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS 189"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none uppercase font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Target Hours/Wk</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={targetWeeklyHours}
                    onChange={(e) => setTargetWeeklyHours(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Introduction to Machine Learning"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Professor (Optional)</label>
                <input
                  type="text"
                  value={professor}
                  onChange={(e) => setProfessor(e.target.value)}
                  placeholder="e.g. Prof. Jennifer Rexford"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Total Topics</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={totalTopics}
                    onChange={(e) => setTotalTopics(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Color Badge</label>
                <div className="flex items-center gap-2">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                        color === c ? 'scale-115 ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCourseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
                >
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
