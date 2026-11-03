import React, { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import {
  Users,
  UserPlus,
  Flame,
  Clock,
  Sparkles,
  Share2,
  Copy,
  Check,
  Award,
  BookOpen,
} from 'lucide-react';

export const StudyCircles: React.FC = () => {
  const { studyCircles, currentUser, createCircle, joinCircle, cheerMember } = usePlanner();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  // Form states
  const [circleName, setCircleName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [description, setDescription] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [joinStatus, setJoinStatus] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCreateCircle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circleName.trim() || !courseCode.trim()) return;
    createCircle(circleName.trim(), courseCode.trim().toUpperCase(), description.trim());
    setIsCreateModalOpen(false);
    setCircleName('');
    setCourseCode('');
    setDescription('');
  };

  const handleJoinCircle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCodeInput.trim()) return;
    const result = joinCircle(inviteCodeInput.trim());
    setJoinStatus(result.message);
    if (result.success) {
      setTimeout(() => {
        setIsJoinModalOpen(false);
        setJoinStatus(null);
        setInviteCodeInput('');
      }, 1500);
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Study Circles & Classmate Accountability</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
              Peer Sync
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Join forces with classmates in your courses to share exam countdowns, keep study streaks, and stay motivated.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsJoinModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Join with Code</span>
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Users className="w-4 h-4" />
            <span>Start Study Circle</span>
          </button>
        </div>
      </div>

      {/* Circles Grid */}
      <div className="space-y-6">
        {studyCircles.map((circle) => {
          const isUserInCircle = circle.members.some((m) => m.id === currentUser.id);

          return (
            <div
              key={circle.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs"
            >
              {/* Circle Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-600 text-white shadow-2xs">
                      {circle.courseCode}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">{circle.name}</h2>
                    {isUserInCircle && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Active Member
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{circle.description}</p>
                </div>

                {/* Invite Code Share Pill */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Invite Code:</span>
                    <span className="font-mono font-bold text-slate-800 tracking-wider">
                      {circle.inviteCode}
                    </span>
                    <button
                      onClick={() => copyToClipboard(circle.inviteCode)}
                      className="ml-1 p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                      title="Copy invite code"
                    >
                      {copiedCode === circle.inviteCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Members List */}
              <div className="mt-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Study Squad ({circle.members.length} Classmates)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {circle.members.map((member) => {
                    const isSelf = member.id === currentUser.id;

                    return (
                      <div
                        key={member.id}
                        className={`p-3.5 rounded-xl border transition-all ${
                          isSelf
                            ? 'bg-blue-50/50 border-blue-200 shadow-2xs'
                            : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="relative">
                              <div className="w-9 h-9 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                                {member.name.charAt(0)}
                              </div>
                              {member.isOnline && (
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                              )}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                {member.name}
                                {isSelf && (
                                  <span className="text-[10px] text-blue-600 font-normal">(You)</span>
                                )}
                              </div>
                              <span className="text-[10px] capitalize text-slate-500">
                                Role: {member.role}
                              </span>
                            </div>
                          </div>

                          {!isSelf && (
                            <button
                              onClick={() => cheerMember(circle.id, member.id)}
                              className="px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-amber-300 hover:bg-amber-50 text-[11px] font-semibold text-slate-700 hover:text-amber-700 transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="Send a cheer to motivate your classmate!"
                            >
                              <Sparkles className="w-3 h-3 text-amber-500" />
                              <span>Cheer</span>
                            </button>
                          )}
                        </div>

                        {/* Current activity */}
                        {member.currentTaskTitle && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 flex items-center gap-1.5 truncate">
                            <BookOpen className="w-3 h-3 text-blue-500 shrink-0" />
                            <span className="truncate">Focus: {member.currentTaskTitle}</span>
                          </div>
                        )}

                        {/* Metrics */}
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="flex items-center gap-1 font-semibold text-orange-600">
                            <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                            {member.streakDays}d streak
                          </span>
                          <span className="flex items-center gap-1 text-slate-600">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {member.weeklyHours}h this week
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Circle Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Create a Study Circle</h3>
            <p className="text-xs text-slate-500 mb-4">
              Create a group for your course and invite classmates to study together.
            </p>

            <form onSubmit={handleCreateCircle} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CS 106B"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 font-semibold uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Circle Name</label>
                <input
                  type="text"
                  required
                  value={circleName}
                  onChange={(e) => setCircleName(e.target.value)}
                  placeholder="e.g. Midterm Cram Busters"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description / Goal
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Daily check-ins, solving past exams together, keeping each other accountable."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
                >
                  Generate Circle & Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Circle Modal */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Join a Study Circle</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter the invite code given to you by your classmate.
            </p>

            <form onSubmit={handleJoinCircle} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Circle Invite Code</label>
                <input
                  type="text"
                  required
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. CS106B-TREE"
                  className="w-full px-3 py-2 text-sm text-center font-mono tracking-widest font-bold uppercase rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {joinStatus && (
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-900 text-xs font-medium text-center">
                  {joinStatus}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsJoinModalOpen(false);
                    setJoinStatus(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
                >
                  Join Circle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
