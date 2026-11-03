import React, { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { Priority, TaskType } from '../types';
import { getRelativeDate } from '../data/mockData';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  Check,
} from 'lucide-react';

interface ParsedItem {
  title: string;
  type: TaskType;
  priority: Priority;
  dueDate: string;
  estimatedMinutes: number;
  notes?: string;
}

const SAMPLE_SYLLABI = [
  {
    code: 'CS 110',
    name: 'Principles of Computer Systems',
    rawText: `Course Syllabus: CS 110 Computer Systems
Instructor: Dr. Nick Troccoli
- Week 2: Lab 1 Unix Multiprocessing due in 4 days (Est 90 min)
- Week 3: Pipe and IPC Pipeline implementation due in 8 days (Est 120 min)
- Week 5: Midterm Exam covering Virtual Memory & Signals in 14 days (Est 180 min)
- Week 7: Thread Pool & Concurrency Lab due in 20 days (Est 90 min)`,
    extracted: [
      {
        title: 'Lab 1: Unix Multiprocessing & Fork/Exec',
        type: 'project' as TaskType,
        priority: 'medium' as Priority,
        dueDate: getRelativeDate(4),
        estimatedMinutes: 90,
        notes: 'Process tree tracking and zombie process cleanup.',
      },
      {
        title: 'Pipe & IPC Pipeline Implementation',
        type: 'assignment' as TaskType,
        priority: 'high' as Priority,
        dueDate: getRelativeDate(8),
        estimatedMinutes: 120,
        notes: 'Circular buffer synchronization.',
      },
      {
        title: 'CS 110 Midterm Prep: Virtual Memory & Signal Handling',
        type: 'exam_prep' as TaskType,
        priority: 'high' as Priority,
        dueDate: getRelativeDate(14),
        estimatedMinutes: 180,
        notes: 'Study page tables, TLB misses, and async-signal safety.',
      },
      {
        title: 'Thread Pool & Mutex Synchronization Lab',
        type: 'project' as TaskType,
        priority: 'medium' as Priority,
        dueDate: getRelativeDate(20),
        estimatedMinutes: 90,
        notes: 'Condition variables and thread barrier.',
      },
    ],
  },
  {
    code: 'CHEM 33',
    name: 'Structure & Reactivity in Organic Chemistry',
    rawText: `CHEM 33 Organic Chemistry
- Reaction Mechanisms Problem Set 2 due in 3 days (Est 60 min)
- Spectrometry (NMR & IR) Lab Analysis due in 7 days (Est 75 min)
- Midterm 1: Alkene Reactions & Stereochemistry in 12 days (Est 120 min)`,
    extracted: [
      {
        title: 'Reaction Mechanisms Problem Set 2',
        type: 'assignment' as TaskType,
        priority: 'medium' as Priority,
        dueDate: getRelativeDate(3),
        estimatedMinutes: 60,
        notes: 'SN1 vs SN2 arrow pushing mechanisms.',
      },
      {
        title: 'Spectrometry (NMR & IR) Lab Analysis',
        type: 'project' as TaskType,
        priority: 'medium' as Priority,
        dueDate: getRelativeDate(7),
        estimatedMinutes: 75,
        notes: 'Chemical shift correlation and peak integration.',
      },
      {
        title: 'Midterm 1 Prep: Alkene Reactions & Stereochemistry',
        type: 'exam_prep' as TaskType,
        priority: 'high' as Priority,
        dueDate: getRelativeDate(12),
        estimatedMinutes: 120,
        notes: 'Markovnikov addition and chiral center R/S notation.',
      },
    ],
  },
];

export const SyllabusImporter: React.FC = () => {
  const { importParsedTasks } = usePlanner();

  const [courseCode, setCourseCode] = useState('CS 110');
  const [courseName, setCourseName] = useState('Principles of Computer Systems');
  const [inputText, setInputText] = useState(SAMPLE_SYLLABI[0].rawText);
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>(SAMPLE_SYLLABI[0].extracted);
  const [importSuccess, setImportSuccess] = useState(false);

  // Dynamic parser
  const handleParseText = () => {
    const lines = inputText.split('\n').filter((l) => l.trim().length > 0);
    const results: ParsedItem[] = [];

    lines.forEach((line, index) => {
      const lower = line.toLowerCase();
      let type: TaskType = 'assignment';
      let priority: Priority = 'medium';
      let estMin = 60;

      if (lower.includes('exam') || lower.includes('midterm') || lower.includes('final')) {
        type = 'exam_prep';
        priority = 'high';
        estMin = 120;
      } else if (lower.includes('read') || lower.includes('chapter')) {
        type = 'reading';
        priority = 'low';
        estMin = 45;
      } else if (lower.includes('project') || lower.includes('lab')) {
        type = 'project';
        priority = 'high';
        estMin = 90;
      }

      // Estimate offset
      const offsetMatch = line.match(/in (\d+) days/i) || line.match(/(\d+) days/i);
      const daysOffset = offsetMatch ? parseInt(offsetMatch[1], 10) : 3 + index * 4;

      results.push({
        title: line.replace(/^[-*•\d\.\s]+/, '').replace(/\(.*?\)/g, '').trim() || `Course Milestone ${index + 1}`,
        type,
        priority,
        dueDate: getRelativeDate(daysOffset),
        estimatedMinutes: estMin,
        notes: 'Extracted from uploaded syllabus',
      });
    });

    setParsedItems(results.length > 0 ? results : SAMPLE_SYLLABI[0].extracted);
  };

  const handleLoadSample = (sample: typeof SAMPLE_SYLLABI[0]) => {
    setCourseCode(sample.code);
    setCourseName(sample.name);
    setInputText(sample.rawText);
    setParsedItems(sample.extracted);
  };

  const handleExecuteImport = () => {
    if (parsedItems.length === 0) return;
    importParsedTasks(courseCode, courseName, parsedItems);
    setImportSuccess(true);
    setTimeout(() => setImportSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <span>Smart Syllabus & Course Importer</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
            AI-Ready Ingestion
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Turn dense syllabi and assignment schedules into structured, evenly spaced study blocks in seconds.
        </p>
      </div>

      {/* Preset Pickers */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
        <span className="text-xs font-semibold text-slate-700 block mb-2">
          Try a pre-loaded syllabus template:
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_SYLLABI.map((s) => (
            <button
              key={s.code}
              type="button"
              onClick={() => handleLoadSample(s)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 text-xs font-medium transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>{s.code}: {s.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Form & Parser */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Raw text paste */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              Course Details & Syllabus Text
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Course Code</label>
                <input
                  type="text"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CS 110"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 font-semibold uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Course Name</label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="e.g. Computer Systems"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <label className="block text-xs font-medium text-slate-700 mb-1">
              Paste Syllabus Excerpt or Assignment Schedule
            </label>
            <textarea
              rows={8}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full p-3 text-xs font-mono rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50/50"
              placeholder="Paste schedule items from syllabus..."
            />
          </div>

          <button
            type="button"
            onClick={handleParseText}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Extract & Parse Milestones</span>
          </button>
        </div>

        {/* Right: Extracted Study Milestones Preview */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Parsed Study Milestones ({parsedItems.length})
              </h2>
              <span className="text-[11px] text-slate-500">Auto-distributed</span>
            </div>

            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {parsedItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-800">{item.title}</span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.2 rounded uppercase ${
                        item.priority === 'high'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Due: {item.dueDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.estimatedMinutes} min
                    </span>
                  </div>
                  {item.notes && (
                    <p className="text-[10px] text-slate-400 mt-1">{item.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleExecuteImport}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Check className="w-4 h-4" />
              <span>Import All into My Study Planner</span>
            </button>

            {importSuccess && (
              <div className="mt-2 p-2 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Successfully imported {parsedItems.length} tasks and course schedule!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
