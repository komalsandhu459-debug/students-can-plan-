-- ==========================================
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
