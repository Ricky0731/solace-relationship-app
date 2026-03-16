-- ==========================================
-- SOLACE APP — SUPABASE SQL SCHEMA
-- Run this entire script in your Supabase SQL Editor
-- ==========================================

-- 1. Create custom types
CREATE TYPE user_role AS ENUM ('user', 'listener', 'admin');
CREATE TYPE listener_status AS ENUM ('online', 'busy', 'offline');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE session_status AS ENUM ('active', 'ended');
CREATE TYPE message_sender AS ENUM ('user', 'listener');

-- 2. Create Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Create Listeners table (extends auth.users for listeners only)
CREATE TABLE listeners (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar TEXT NOT NULL,
  expertise TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
  languages TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
  bio TEXT NOT NULL,
  status listener_status DEFAULT 'offline'::listener_status NOT NULL,
  rating NUMERIC(3,1) DEFAULT 0.0 NOT NULL,
  total_sessions INTEGER DEFAULT 0 NOT NULL,
  approval_status approval_status DEFAULT 'pending'::approval_status NOT NULL,
  years_exp INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Create Chat Sessions table
CREATE TABLE chat_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  listener_id UUID REFERENCES listeners(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  ended_at TIMESTAMPTZ,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  status session_status DEFAULT 'active'::session_status NOT NULL
);

-- 5. Create Messages table
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
  sender message_sender NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listeners ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all profiles (needed for dashboard/admin), but only update their own
CREATE POLICY "Profiles are readable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Listeners: Everyone can see listeners. Admin can update everything. Listeners can update own status.
CREATE POLICY "Listeners are readable by everyone" ON listeners FOR SELECT USING (true);
CREATE POLICY "Listeners can update own status" ON listeners FOR UPDATE USING (auth.uid() = id);

-- Admins can do everything on profiles and listeners
CREATE POLICY "Admins can update profiles" ON profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update listeners" ON listeners FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Chat Sessions: Users can see their own sessions. Listeners can see sessions assigned to them.
CREATE POLICY "Users can view own sessions" ON chat_sessions FOR SELECT USING (
  auth.uid() = user_id OR auth.uid() = listener_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users can insert sessions" ON chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions" ON chat_sessions FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = listener_id);

-- Messages: Users/Listeners can read/insert messages for their sessions
CREATE POLICY "Participants can view messages" ON messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM chat_sessions WHERE id = messages.session_id AND (user_id = auth.uid() OR listener_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')))
);
CREATE POLICY "Participants can insert messages" ON messages FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM chat_sessions WHERE id = messages.session_id AND (user_id = auth.uid() OR listener_id = auth.uid()))
);

-- ==========================================
-- ENABLE REALTIME
-- ==========================================
-- This enables Supabase Realtime for the messages table (crucial for chat) and listeners table (for admin dashboard)
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table listeners;
alter publication supabase_realtime add table chat_sessions;

-- ==========================================
-- TRIGGERS (Auto-create profile logic)
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  -- We pass custom data in the raw_user_meta_data JSON during signup
  IF new.raw_user_meta_data->>'role' = 'listener' THEN
    -- Insert into listeners with safe defaults (the frontend will UPDATE this row immediately with real data)
    INSERT INTO public.listeners (id, name, email, avatar, bio, approval_status)
    VALUES (
      new.id,
      COALESCE(new.raw_user_meta_data->>'name', 'Unknown'),
      new.email,
      'https://api.dicebear.com/7.x/avataaars/svg?seed=' || new.id,
      '',
      'pending'
    );
    -- Also insert basic profile for listeners too
    INSERT INTO public.profiles (id, name, email, role)
    VALUES (new.id, COALESCE(new.raw_user_meta_data->>'name', 'Unknown'), new.email, 'listener');
  ELSE
    -- Insert into default users profiles
    INSERT INTO public.profiles (id, name, email, phone, role)
    VALUES (
      new.id,
      COALESCE(new.raw_user_meta_data->>'name', 'Unknown'),
      new.email,
      new.raw_user_meta_data->>'phone',
      'user'
    );
  END IF;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ==========================================
-- SEED DATA (Demo Listeners & Admin)
-- ==========================================
-- Note: Supabase requires creating users in auth.users first. For simplicity in this SQL, 
-- we will use a dummy UUID block for the 6 seed listeners and admin so they show up in Browse/Admin instantly.
-- Because they aren't in auth.users, they won't be able to actually log in, but they will work for demoing the UI and auto-replies.

-- Insert 1 mock Admin profile (since we removed the auth.users FK for this hacky seed)
ALTER TABLE profiles DROP CONSTRAINT profiles_id_fkey;
ALTER TABLE listeners DROP CONSTRAINT listeners_id_fkey;

INSERT INTO profiles (id, name, email, role) VALUES 
  ('00000000-0000-0000-0000-000000000000', 'Admin', 'admin@solace.com', 'admin');

-- Insert 6 mock Listeners
INSERT INTO listeners (id, name, email, avatar, expertise, languages, bio, status, rating, total_sessions, approval_status, years_exp) VALUES 
('11111111-1111-1111-1111-111111111111', 'Priya Sharma', 'priya@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya&backgroundColor=b6e3f4', '{"Breakups", "Loneliness", "Self-Love"}', '{"English", "Hindi"}', 'I have helped over 200 people navigate the pain of breakups and rediscover their self-worth. I believe every ending is a new beginning. I listen without judgment and help you find clarity.', 'online', 4.9, 312, 'approved', 5),
('22222222-2222-2222-2222-222222222222', 'Arjun Mehta', 'arjun@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun&backgroundColor=c0aede', '{"Dating", "Relationships", "Anxiety"}', '{"English", "Hindi", "Gujarati"}', 'Relationships can be confusing — I help you untangle the emotions and communicate better. With a background in psychology, I offer practical tools alongside emotional support.', 'online', 4.8, 245, 'approved', 4),
('33333333-3333-3333-3333-333333333333', 'Sarah Williams', 'sarah@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=ffd5dc', '{"Marriage", "Family Issues", "Grief"}', '{"English"}', 'Lifes hardest moments — grief, failing marriages, family conflicts — require a steady, compassionate ear. I bring calm and structure to overwhelming moments.', 'busy', 4.7, 198, 'approved', 7),
('44444444-4444-4444-4444-444444444444', 'Kavya Reddy', 'kavya@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kavya&backgroundColor=d1d4f9', '{"Self-Love", "Confidence", "Loneliness"}', '{"English", "Telugu", "Hindi"}', 'Loneliness is not a weakness — it is a signal that you deserve connection. I specialise in helping young adults build self-confidence and attract meaningful relationships.', 'online', 4.9, 167, 'approved', 3),
('55555555-5555-5555-5555-555555555555', 'Rahul Verma', 'rahul@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul&backgroundColor=b6e3f4', '{"Breakups", "Dating", "Stress"}', '{"English", "Hindi"}', 'I went through a painful breakup myself, and that experience drives my passion to help others. I provide real, honest support — no sugarcoating, just genuine guidance.', 'offline', 4.6, 134, 'approved', 2),
('66666666-6666-6666-6666-666666666666', 'Meera Nair', 'meera@solace.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera&backgroundColor=c0aede', '{"Marriage", "Relationships", "Grief"}', '{"English", "Malayalam", "Hindi"}', 'As a counsellor with 8 years of experience, I help individuals and couples navigate lifes most challenging crossroads with clarity and compassion.', 'online', 4.8, 421, 'approved', 8);

-- Add them to profiles too so queries don't break
INSERT INTO profiles (id, name, email, role) VALUES 
('11111111-1111-1111-1111-111111111111', 'Priya Sharma', 'priya@solace.com', 'listener'),
('22222222-2222-2222-2222-222222222222', 'Arjun Mehta', 'arjun@solace.com', 'listener'),
('33333333-3333-3333-3333-333333333333', 'Sarah Williams', 'sarah@solace.com', 'listener'),
('44444444-4444-4444-4444-444444444444', 'Kavya Reddy', 'kavya@solace.com', 'listener'),
('55555555-5555-5555-5555-555555555555', 'Rahul Verma', 'rahul@solace.com', 'listener'),
('66666666-6666-6666-6666-666666666666', 'Meera Nair', 'meera@solace.com', 'listener');
