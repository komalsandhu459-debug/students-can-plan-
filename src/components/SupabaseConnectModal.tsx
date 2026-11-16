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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#111724] text-slate-100 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-white">
                  Supabase Connection
                </h3>
                {configured ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-200 border border-sky-500/30">
                    Connected
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                    Not connected
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Connect a Supabase project to store and sync your study tasks in PostgreSQL.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Supabase modal"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Test Result Alert */}
        {testResult && (
          <div
            className={`mb-5 p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
              testResult.success
                ? 'bg-sky-950/50 border-sky-500/40 text-sky-200'
                : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="flex-1 font-medium">{testResult.message}</span>
          </div>
        )}

        {/* Sync Result Alert */}
        {syncResult && (
          <div className="mb-5 p-3 rounded-xl bg-sky-950/50 border border-sky-500/40 text-sky-200 text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="flex-1 font-medium">{syncResult}</span>
          </div>
        )}

        {/* Step-by-Step Interactive Guide */}
        <div className="space-y-4 mb-6">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                  1
                </span>
                <h4 className="text-xs font-semibold text-white">
                  Create a free Supabase project
                </h4>
              </div>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <span>Open Supabase</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs text-slate-400">
              Sign in at <strong className="text-slate-200">supabase.com</strong>, click <strong className="text-slate-200">New Project</strong>, and set a project name and database password.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                  2
                </span>
                <h4 className="text-xs font-semibold text-white">
                  Run the schema in SQL Editor
                </h4>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  copiedSql
                    ? 'bg-slate-700 text-white border border-slate-600'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                }`}
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-2">
              Open <strong className="text-slate-200">SQL Editor</strong> in your Supabase dashboard, paste the schema, and click <strong className="text-slate-200">Run</strong> to create <code className="text-sky-300">checklist_items</code> and <code className="text-sky-300">study_preferences</code>.
            </p>

            <div className="mt-2">
              <button
                type="button"
                onClick={() => setShowSqlPreview(!showSqlPreview)}
                className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 cursor-pointer rounded"
              >
                <Code2 className="w-3 h-3" />
                <span>{showSqlPreview ? 'Hide SQL preview' : 'Show SQL preview'}</span>
              </button>

              {showSqlPreview && (
                <pre className="mt-2 p-3 rounded-lg bg-black/50 border border-slate-800 text-[10px] text-slate-300 font-mono max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                  {SUPABASE_SCHEMA_SQL}
                </pre>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                3
              </span>
              <h4 className="text-xs font-semibold text-white">
                Enter Project URL &amp; Anon Key
              </h4>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              In Supabase, go to <strong className="text-slate-200">Project Settings</strong> &rarr; <strong className="text-slate-200">API</strong> and copy your <strong className="text-slate-200">Project URL</strong> and <strong className="text-slate-200">anon public</strong> key:
            </p>

            <form onSubmit={handleTestAndSave} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>Project URL</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://xyzabcdefg.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-sky-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-400" />
                  <span>Anon Public Key</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:border-sky-400"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="submit"
                    disabled={testing}
                    className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {testing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Testing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Test &amp; connect</span>
                      </>
                    )}
                  </button>

                  {configured && (
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer"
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
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-sky-400" />
                    <span>{syncing ? 'Syncing...' : `Sync local tasks (${currentTasksCount})`}</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-4 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Uses public anon key with browser storage</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
