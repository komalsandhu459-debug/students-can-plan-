import React, { useState, useEffect } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { Task, Priority, TaskType } from '../types';
import { getRelativeDate } from '../data/mockData';
import { X, Trash2, Plus, Check } from 'lucide-react';

interface TaskModalProps {
  taskToEdit?: Task | null;
  defaultCourseId?: string;
  defaultDate?: string;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  taskToEdit,
  defaultCourseId,
  defaultDate,
  onClose,
}) => {
  const { courses, addTask, updateTask, deleteTask } = usePlanner();

  const [courseId, setCourseId] = useState(
    taskToEdit?.courseId || defaultCourseId || courses[0]?.id || ''
  );
  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [type, setType] = useState<TaskType>(taskToEdit?.type || 'assignment');
  const [priority, setPriority] = useState<Priority>(taskToEdit?.priority || 'medium');
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate || defaultDate || getRelativeDate(3));
  const [scheduledDate, setScheduledDate] = useState(
    taskToEdit?.scheduledDate || defaultDate || getRelativeDate(0)
  );
  const [estimatedMinutes, setEstimatedMinutes] = useState(taskToEdit?.estimatedMinutes || 60);
  const [notes, setNotes] = useState(taskToEdit?.notes || '');

  // Subtopics state
  const [subtopics, setSubtopics] = useState<{ id: string; title: string; completed: boolean }[]>(
    taskToEdit?.subtopics || []
  );
  const [newSubtopicInput, setNewSubtopicInput] = useState('');

  const handleAddSubtopic = () => {
    if (!newSubtopicInput.trim()) return;
    setSubtopics((prev) => [
      ...prev,
      { id: `st-${Date.now()}`, title: newSubtopicInput.trim(), completed: false },
    ]);
    setNewSubtopicInput('');
  };

  const handleRemoveSubtopic = (id: string) => {
    setSubtopics((prev) => prev.filter((st) => st.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;

    if (taskToEdit) {
      updateTask(taskToEdit.id, {
        courseId,
        title: title.trim(),
        type,
        priority,
        dueDate,
        scheduledDate,
        estimatedMinutes,
        notes: notes.trim() || undefined,
        subtopics,
      });
    } else {
      addTask({
        courseId,
        title: title.trim(),
        type,
        priority,
        dueDate,
        scheduledDate,
        estimatedMinutes,
        notes: notes.trim() || undefined,
        subtopics,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-bold text-slate-900">
            {taskToEdit ? 'Edit Study Task' : 'Add New Academic Task'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Course Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Select Course</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Task Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Midterm Problem Set 4 / Chapter 6 Review"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Type & Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as TaskType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white capitalize"
              >
                <option value="exam_prep">Exam Prep</option>
                <option value="assignment">Assignment</option>
                <option value="reading">Reading</option>
                <option value="project">Project / Lab</option>
                <option value="review">Concept Review</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white capitalize"
              >
                <option value="high">High (Upcoming Exam / Heavy)</option>
                <option value="medium">Medium (Standard Weekly)</option>
                <option value="low">Low (Light Reading / Bonus)</option>
              </select>
            </div>
          </div>

          {/* Dates & Duration */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Plan for Day</label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Est. Minutes</label>
              <input
                type="number"
                min="15"
                max="300"
                step="15"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Subtopics Checklist */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Bite-sized Steps / Subtopics (Optional)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newSubtopicInput}
                onChange={(e) => setNewSubtopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtopic();
                  }
                }}
                placeholder="e.g. Read lecture 4 notes / Solve problem 3"
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtopic}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
              >
                Add Step
              </button>
            </div>

            {subtopics.length > 0 && (
              <div className="space-y-1.5 max-h-32 overflow-y-auto pl-1">
                {subtopics.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-50 border border-slate-100"
                  >
                    <span>{st.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtopic(st.id)}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Notes / Reminders</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Remember to double-check formulas or consult TA office hours."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            {taskToEdit ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Delete this task?')) {
                    deleteTask(taskToEdit.id);
                    onClose();
                  }
                }}
                className="text-xs font-semibold text-red-600 hover:text-red-800 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Task</span>
              </button>
            ) : (
              <div></div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
              >
                {taskToEdit ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
