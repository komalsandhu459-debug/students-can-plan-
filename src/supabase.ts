import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Environment variables or localStorage config override for seamless in-app setup
const getStoredConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('supabase_custom_url') || '' : '';
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('supabase_custom_anon_key') || '' : '';

  const url = localUrl || (envUrl.includes('your-project') ? '' : envUrl);
  const anonKey = localKey || (envKey.includes('your-anon') ? '' : envKey);

  return { url, anonKey };
};

export const getSupabaseConfig = () => getStoredConfig();

export const setSupabaseConfig = (url: string, anonKey: string) => {
  if (typeof window !== 'undefined') {
    if (url && anonKey) {
      localStorage.setItem('supabase_custom_url', url.trim());
      localStorage.setItem('supabase_custom_anon_key', anonKey.trim());
    } else {
      localStorage.removeItem('supabase_custom_url');
      localStorage.removeItem('supabase_custom_anon_key');
    }
  }
  // Re-instantiate client
  initSupabaseClient();
};

let clientInstance: SupabaseClient | null = null;

export const initSupabaseClient = (): SupabaseClient | null => {
  const { url, anonKey } = getStoredConfig();
  if (url && anonKey && url.startsWith('http')) {
    try {
      clientInstance = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return clientInstance;
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      clientInstance = null;
      return null;
    }
  }
  clientInstance = null;
  return null;
};

// Initialize once
initSupabaseClient();

export const getSupabase = (): SupabaseClient | null => {
  if (!clientInstance) {
    return initSupabaseClient();
  }
  return clientInstance;
};

export const isSupabaseConfigured = (): boolean => {
  const { url, anonKey } = getStoredConfig();
  return Boolean(url && anonKey && url.startsWith('http') && !url.includes('your-project'));
};

// Database schema SQL query string for copying into Supabase SQL Editor
export const SUPABASE_SCHEMA_SQL = `-- ==========================================
-- NEON ARCADE STUDY PLANNER - SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
-- ==========================================

-- 1. Create profiles table (links to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'student',
  planner_title TEXT DEFAULT 'STUDY PLANNER',
  planner_tagline TEXT DEFAULT 'Drop in your deadlines. Let smart scheduling map out your study time so you never cram.',
  daily_hours_target NUMERIC DEFAULT 4.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create checklist_items table
CREATE TABLE IF NOT EXISTS public.checklist_items (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  class_color TEXT NOT NULL DEFAULT '#00F0FF',
  title TEXT NOT NULL,
  due_date TEXT NOT NULL,
  allocated_hours NUMERIC NOT NULL DEFAULT 1.5,
  scheduled_day TEXT NOT NULL DEFAULT 'Today',
  priority TEXT NOT NULL DEFAULT 'NORMAL',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create study_preferences table
CREATE TABLE IF NOT EXISTS public.study_preferences (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  pacing TEXT NOT NULL DEFAULT 'EARLY_REGULAR',
  session_length TEXT NOT NULL DEFAULT 'STANDARD',
  available_days INTEGER[] DEFAULT '{1,2,3,4,5,6}',
  daily_hours NUMERIC NOT NULL DEFAULT 4.0,
  planning_mode TEXT NOT NULL DEFAULT 'SUGGESTED',
  has_completed_setup BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_preferences ENABLE ROW LEVEL SECURITY;

-- 5. Policies for profiles
DROP POLICY IF EXISTS "Users can view their own profile or public profiles" ON public.profiles;
CREATE POLICY "Users can view their own profile or public profiles"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- 6. Policies for checklist_items
DROP POLICY IF EXISTS "Users can view their own checklist items" ON public.checklist_items;
CREATE POLICY "Users can view their own checklist items"
  ON public.checklist_items FOR SELECT
  USING (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can insert their own checklist items" ON public.checklist_items;
CREATE POLICY "Users can insert their own checklist items"
  ON public.checklist_items FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can update their own checklist items" ON public.checklist_items;
CREATE POLICY "Users can update their own checklist items"
  ON public.checklist_items FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can delete their own checklist items" ON public.checklist_items;
CREATE POLICY "Users can delete their own checklist items"
  ON public.checklist_items FOR DELETE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- 7. Policies for study_preferences
DROP POLICY IF EXISTS "Users can view their own preferences" ON public.study_preferences;
CREATE POLICY "Users can view their own preferences"
  ON public.study_preferences FOR SELECT
  USING (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can insert their own preferences" ON public.study_preferences;
CREATE POLICY "Users can insert their own preferences"
  ON public.study_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can update their own preferences" ON public.study_preferences;
CREATE POLICY "Users can update their own preferences"
  ON public.study_preferences FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Finished! All tables and security policies ready.
`;

// Helper: Test connection to Supabase
export const testSupabaseConnection = async (): Promise<{ success: boolean; message: string }> => {
  const client = getSupabase();
  if (!client) {
    return { success: false, message: 'Supabase client not initialized. Please verify Project URL and Anon Key.' };
  }

  try {
    // Attempt a light query to verify table and credentials
    const { data, error } = await client.from('checklist_items').select('id').limit(1);
    if (error) {
      if (error.code === '42P01') {
        return {
          success: false,
          message: 'Connected to Supabase, but the tables do not exist yet! Please run the SQL schema in the SQL Editor.',
        };
      }
      return { success: false, message: `Supabase returned an error: ${error.message}` };
    }
    return { success: true, message: 'Successfully connected to Supabase database!' };
  } catch (err: any) {
    return { success: false, message: err.message || 'Network error connecting to Supabase.' };
  }
};
