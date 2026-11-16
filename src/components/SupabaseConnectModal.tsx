import React, { useState, useEffect } from 'react';
import {
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  X,
  Code2,
  ShieldCheck,
  ArrowRight,
  Zap,
  Server,
  Key,
  Globe,
  UploadCloud,
} from 'lucide-react';
import {
  getSupabaseConfig,
  setSupabaseConfig,
  isSupabaseConfigured,
  testSupabaseConnection,
  SUPABASE_SCHEMA_SQL,
  getSupabase,
} from '../supabase';

interface SupabaseConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionChange?: () => void;
  currentTasksCount?: number;
  onSyncAllTasksToSupabase?: () => Promise<number>;
}

export const SupabaseConnectModal: React.FC<SupabaseConnectModalProps> = ({
  isOpen,
  onClose,
  onConnectionChange,
  currentTasksCount = 0,
  onSyncAllTasksToSupabase,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlPreview, setShowSqlPreview] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const cfg = getSupabaseConfig();
      setUrl(cfg.url);
      setAnonKey(cfg.anonKey);
      setTestResult(null);
      setSyncResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleTestAndSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        success: false,
        message: 'Please provide both the Supabase Project URL and Anon Public Key.',
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    // Save temporary config to test
    setSupabaseConfig(url.trim(), anonKey.trim());

    const result = await testSupabaseConnection();
    setTestResult(result);
    setTesting(false);

    if (result.success) {
      if (onConnectionChange) onConnectionChange();
    }
  };

  const handleDisconnect = () => {
    setSupabaseConfig('', '');
    setUrl('');
    setAnonKey('');
    setTestResult({ success: true, message: 'Disconnected from custom Supabase. App reverted to offline/local storage.' });
    if (onConnectionChange) onConnectionChange();
  };

  const handleSyncToSupabase = async () => {
    if (!onSyncAllTasksToSupabase) return;
    setSyncing(true);
    setSyncResult(null);
    try {
      const count = await onSyncAllTasksToSupabase();
      setSyncResult(`Successfully synced ${count} task(s) to your Supabase database!`);
    } catch (err: any) {
      setSyncResult(`Sync error: ${err.message || 'Failed to sync tasks'}`);
    } finally {
      setSyncing(false);
    }
  };

  const configured = isSupabaseConfigured();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-[#0B0F19] text-slate-100 rounded-2xl border border-emerald-500/40 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-[0_0_50px_rgba(16,185,129,0.25)] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-[1.5px] shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <div className="w-full h-full bg-[#07090E] rounded-[10px] flex items-center justify-center">
                <Database className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 uppercase">
                  Supabase Connection Hub
                </h3>
                {configured ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    ONLINE
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    LOCAL / READY TO CONNECT
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Connect your free Supabase PostgreSQL database for instant real-time synchronization.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Test Result Alert */}
        {testResult && (
          <div
            className={`mb-5 p-3 rounded-xl border text-xs flex items-center gap-2.5 animate-in fade-in ${
              testResult.success
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                : 'bg-red-950/80 border-red-500/50 text-red-200'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span className="flex-1 font-medium">{testResult.message}</span>
          </div>
        )}

        {/* Sync Result Alert */}
        {syncResult && (
          <div className="mb-5 p-3 rounded-xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-xs flex items-center gap-2.5 animate-in fade-in">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="flex-1 font-medium">{syncResult}</span>
          </div>
        )}

        {/* Step-by-Step Interactive Guide */}
        <div className="space-y-4 mb-6">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono text-xs font-black flex items-center justify-center">
                  1
                </span>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Create a Free Supabase Project
                </h4>
              </div>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold transition-all cursor-pointer"
              >
                <span>Open Supabase Dashboard</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs text-slate-400">
              Go to <strong className="text-slate-200">supabase.com</strong>, click <strong className="text-slate-200">New Project</strong>, pick a name (e.g. <em>StudyPlanner</em>) and any database password. It only takes ~30 seconds to provision.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono text-xs font-black flex items-center justify-center">
                  2
                </span>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Run Database Schema in SQL Editor
                </h4>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  copiedSql
                    ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                }`}
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'SQL Copied!' : 'Copy Schema SQL'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-2">
              In your Supabase project, click <strong className="text-slate-200">SQL Editor</strong> on the left sidebar, paste this script, and click <strong className="text-slate-200">Run</strong>. This creates the <code className="text-emerald-300">checklist_items</code> and <code className="text-emerald-300">study_preferences</code> tables with full Row Level Security (RLS).
            </p>

            <div className="mt-2">
              <button
                type="button"
                onClick={() => setShowSqlPreview(!showSqlPreview)}
                className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Code2 className="w-3 h-3" />
                <span>{showSqlPreview ? 'Hide SQL Preview' : 'Show SQL Preview'}</span>
              </button>

              {showSqlPreview && (
                <pre className="mt-2 p-3 rounded-lg bg-black/60 border border-slate-800 text-[10px] text-slate-300 font-mono max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                  {SUPABASE_SCHEMA_SQL}
                </pre>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono text-xs font-black flex items-center justify-center">
                3
              </span>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Paste Project URL & Anon Public Key
              </h4>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              In Supabase, navigate to <strong className="text-slate-200">Project Settings</strong> (gear icon) &rarr; <strong className="text-slate-200">API</strong>. Copy your <strong className="text-slate-200">Project URL</strong> and <strong className="text-slate-200">Project API Keys (anon public)</strong>:
            </p>

            <form onSubmit={handleTestAndSave} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Project URL</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://xyzabcdefg.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Anon Public Key</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={testing}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(16,185,129,0.35)] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {testing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Testing Connection...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Test & Connect Database</span>
                      </>
                    )}
                  </button>

                  {configured && (
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-300 hover:text-red-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      Disconnect
                    </button>
                  )}
                </div>

                {configured && onSyncAllTasksToSupabase && (
                  <button
                    type="button"
                    onClick={handleSyncToSupabase}
                    disabled={syncing}
                    className="px-3.5 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50 shadow-[0_0_12px_rgba(0,240,255,0.2)]"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{syncing ? 'Syncing...' : `Sync All Local Tasks (${currentTasksCount}) to Supabase`}</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Client-side public anon key is safe to use in browser</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
