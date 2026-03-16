'use server';
import { createServerSupabaseClient } from './supabase/server'

// Types
export interface Listener {
  id: string
  name: string
  email: string
  avatar: string
  expertise: string[]
  languages: string[]
  bio: string
  status: 'online' | 'busy' | 'offline'
  rating: number
  total_sessions: number
  approval_status: 'pending' | 'approved' | 'rejected'
  years_exp: number
  profiles?: { name: string } // Joined data
}

export interface ChatSession {
  id: string
  user_id: string
  listener_id: string
  started_at: string
  ended_at: string | null
  rating: number | null
  feedback: string | null
  status: 'active' | 'ended'
  listener?: { name: string, avatar: string } // Joined data
}

export interface Message {
  id: string
  session_id: string
  sender: 'user' | 'listener'
  content: string
  timestamp?: string // Keeping for older compat, if needed
  created_at?: string
}

export interface Profile {
  id: string
  name: string
  email: string
  role: 'user' | 'listener' | 'admin'
}

// Database Actions
export async function getApprovedListeners() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('listeners')
    .select('*')
    .eq('approval_status', 'approved')
    .order('rating', { ascending: false })

  if (error) {
    console.error('Error fetching listeners:', error)
    return []
  }
  return data as Listener[]
}

export async function getListenerById(id: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('listeners')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error(`Error fetching listener ${id}:`, error)
    return null
  }
  return data as Listener
}

export async function getUserSessions(userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // 1. Fetch sessions
  const { data: sessionsData, error: sessionsError } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })

  if (sessionsError) {
    console.error('Error fetching user sessions:', sessionsError)
    return []
  }
  
  if (!sessionsData || sessionsData.length === 0) return [];

  // 2. Fetch listeners manually to bypass PGRST200 cache errors
  const listenerIds = [...new Set(sessionsData.map(s => s.listener_id))];
  const { data: listenersData } = await supabase
    .from('listeners')
    .select('id, name, avatar')
    .in('id', listenerIds);
    
  // 3. Map together
  return sessionsData.map(session => ({
    ...session,
    listener: listenersData?.find(l => l.id === session.listener_id) || { name: 'Unknown', avatar: '' }
  })) as ChatSession[];
}

export async function getProfile(userId: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error(`Error fetching profile ${userId}:`, error)
    return null
  }
  return data as Profile
}

// Admin Functions
export async function getPendingListeners() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('listeners')
    .select('*')
    .eq('approval_status', 'pending')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching pending listeners:', error)
    return []
  }
  return data as Listener[]
}

export async function getAllUsers() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }
  return data as Profile[]
}

export async function getAllSessions() {
  const supabase = await createServerSupabaseClient()
  
  // 1. Fetch sessions
  const { data: sessionsData, error: sessionsError } = await supabase
    .from('chat_sessions')
    .select('*')
    .order('started_at', { ascending: false })

  if (sessionsError) {
    console.error('Error fetching all sessions:', sessionsError)
    return []
  }
  
  if (!sessionsData || sessionsData.length === 0) return [];

  // 2. Fetch listeners manually 
  const listenerIds = [...new Set(sessionsData.map(s => s.listener_id))];
  const { data: listenersData } = await supabase
    .from('listeners')
    .select('id, name, avatar')
    .in('id', listenerIds);
    
  // 3. Map together
  return sessionsData.map(session => ({
    ...session,
    listener: listenersData?.find(l => l.id === session.listener_id) || { name: 'Unknown', avatar: '' }
  })) as ChatSession[];
}

export async function createChatSession(userId: string, listenerId: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert([
      { user_id: userId, listener_id: listenerId, status: 'active' }
    ])
    .select()
    .single()

  if (error) {
    console.error('Error creating chat session:', error)
    return null
  }
  return data as ChatSession
}

export async function insertMessage(sessionId: string, senderId: string, senderType: 'user' | 'listener', content: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('messages')
    .insert([
      { session_id: sessionId, sender: senderType, content } // We omit sender_id as the rules don't mandate it yet for MVP, but you could add it
    ])
    .select()
    .single()

  if (error) {
    console.error('Error inserting message:', error)
    return null
  }
  return data as Message
}

export async function rateSession(sessionId: string, rating: number, feedback: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase
    .from('chat_sessions')
    .update({ rating, feedback })
    .eq('id', sessionId)

  if (error) {
    console.error('Error rating session:', error)
    return false
  }
  return true
}

export async function getSessionById(sessionId: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('id', sessionId)
    .single()
    
  if (error) return null;
  return data as ChatSession;
}

export async function getActiveSession(userId: string, listenerId: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('listener_id', listenerId)
    .eq('status', 'active')
    .order('started_at', { ascending: false })
    .limit(1)
    .single()
    
  if (error) return null;
  return data as ChatSession;
}
