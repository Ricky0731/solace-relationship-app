// lib/store.ts — localStorage helpers for the Solace MVP

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Listener {
  id: string;
  name: string;
  avatar: string;
  expertise: string[];
  languages: string[];
  bio: string;
  status: 'online' | 'busy' | 'offline';
  rating: number;
  totalSessions: number;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  email: string;
  password: string;
  yearsExp: number;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  listenerId: string;
  startedAt: string;
  endedAt?: string;
  rating?: number;
  feedback?: string;
  status: 'active' | 'ended';
}

export interface Message {
  id: string;
  sessionId: string;
  sender: 'user' | 'listener';
  content: string;
  timestamp: string;
}

const SEED_LISTENERS: Listener[] = [
  {
    id: 'l1',
    name: 'Priya Sharma',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya&backgroundColor=b6e3f4',
    expertise: ['Breakups', 'Loneliness', 'Self-Love'],
    languages: ['English', 'Hindi'],
    bio: "I've helped over 200 people navigate the pain of breakups and rediscover their self-worth. I believe every ending is a new beginning. I listen without judgment and help you find clarity.",
    status: 'online',
    rating: 4.9,
    totalSessions: 312,
    approvalStatus: 'approved',
    email: 'priya@solace.com',
    password: 'listener123',
    yearsExp: 5,
    createdAt: '2024-01-01',
  },
  {
    id: 'l2',
    name: 'Arjun Mehta',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun&backgroundColor=c0aede',
    expertise: ['Dating', 'Relationships', 'Anxiety'],
    languages: ['English', 'Hindi', 'Gujarati'],
    bio: "Relationships can be confusing — I help you untangle the emotions and communicate better. With a background in psychology, I offer practical tools alongside emotional support.",
    status: 'online',
    rating: 4.8,
    totalSessions: 245,
    approvalStatus: 'approved',
    email: 'arjun@solace.com',
    password: 'listener123',
    yearsExp: 4,
    createdAt: '2024-01-15',
  },
  {
    id: 'l3',
    name: 'Sarah Williams',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=ffd5dc',
    expertise: ['Marriage', 'Family Issues', 'Grief'],
    languages: ['English'],
    bio: "Life's hardest moments — grief, failing marriages, family conflicts — require a steady, compassionate ear. I bring calm and structure to overwhelming moments.",
    status: 'busy',
    rating: 4.7,
    totalSessions: 198,
    approvalStatus: 'approved',
    email: 'sarah@solace.com',
    password: 'listener123',
    yearsExp: 7,
    createdAt: '2024-02-01',
  },
  {
    id: 'l4',
    name: 'Kavya Reddy',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kavya&backgroundColor=d1d4f9',
    expertise: ['Self-Love', 'Confidence', 'Loneliness'],
    languages: ['English', 'Telugu', 'Hindi'],
    bio: "Loneliness is not a weakness — it's a signal that you deserve connection. I specialise in helping young adults build self-confidence and attract meaningful relationships.",
    status: 'online',
    rating: 4.9,
    totalSessions: 167,
    approvalStatus: 'approved',
    email: 'kavya@solace.com',
    password: 'listener123',
    yearsExp: 3,
    createdAt: '2024-02-15',
  },
  {
    id: 'l5',
    name: 'Rahul Verma',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul&backgroundColor=b6e3f4',
    expertise: ['Breakups', 'Dating', 'Stress'],
    languages: ['English', 'Hindi'],
    bio: "I went through a painful breakup myself, and that experience drives my passion to help others. I provide real, honest support — no sugarcoating, just genuine guidance.",
    status: 'offline',
    rating: 4.6,
    totalSessions: 134,
    approvalStatus: 'approved',
    email: 'rahul@solace.com',
    password: 'listener123',
    yearsExp: 2,
    createdAt: '2024-03-01',
  },
  {
    id: 'l6',
    name: 'Meera Nair',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera&backgroundColor=c0aede',
    expertise: ['Marriage', 'Relationships', 'Grief'],
    languages: ['English', 'Malayalam', 'Hindi'],
    bio: "As a counsellor with 8 years of experience, I help individuals and couples navigate life's most challenging crossroads with clarity and compassion.",
    status: 'online',
    rating: 4.8,
    totalSessions: 421,
    approvalStatus: 'approved',
    email: 'meera@solace.com',
    password: 'listener123',
    yearsExp: 8,
    createdAt: '2023-10-01',
  },
];

const ADMIN_USER: User = {
  id: 'admin',
  name: 'Admin',
  email: 'admin@solace.com',
  password: 'admin123',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

// ─── SEED ──────────────────────────────────────────────────────────────────
export function initStore() {
  if (!isBrowser()) return;
  if (!localStorage.getItem('solace_seeded')) {
    localStorage.setItem('solace_listeners', JSON.stringify(SEED_LISTENERS));
    localStorage.setItem('solace_users', JSON.stringify([ADMIN_USER]));
    localStorage.setItem('solace_sessions', JSON.stringify([]));
    localStorage.setItem('solace_messages', JSON.stringify([]));
    localStorage.setItem('solace_seeded', '1');
  }
}

// ─── USERS ─────────────────────────────────────────────────────────────────
export function getUsers(): User[] {
  if (!isBrowser()) return [];
  return JSON.parse(localStorage.getItem('solace_users') || '[]');
}

export function saveUser(user: User) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === user.id);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  localStorage.setItem('solace_users', JSON.stringify(users));
}

export function getCurrentUser(): User | null {
  if (!isBrowser()) return null;
  const id = localStorage.getItem('solace_current_user');
  if (!id) return null;
  return getUsers().find(u => u.id === id) || null;
}

export function setCurrentUser(id: string | null) {
  if (!isBrowser()) return;
  if (id) localStorage.setItem('solace_current_user', id);
  else localStorage.removeItem('solace_current_user');
}

// ─── LISTENERS ─────────────────────────────────────────────────────────────
export function getListeners(): Listener[] {
  if (!isBrowser()) return [];
  return JSON.parse(localStorage.getItem('solace_listeners') || '[]');
}

export function saveListener(listener: Listener) {
  const listeners = getListeners();
  const idx = listeners.findIndex(l => l.id === listener.id);
  if (idx >= 0) listeners[idx] = listener;
  else listeners.push(listener);
  localStorage.setItem('solace_listeners', JSON.stringify(listeners));
}

export function getListenerById(id: string): Listener | null {
  return getListeners().find(l => l.id === id) || null;
}

// ─── SESSIONS ──────────────────────────────────────────────────────────────
export function getSessions(): Session[] {
  if (!isBrowser()) return [];
  return JSON.parse(localStorage.getItem('solace_sessions') || '[]');
}

export function saveSession(session: Session) {
  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === session.id);
  if (idx >= 0) sessions[idx] = session;
  else sessions.push(session);
  localStorage.setItem('solace_sessions', JSON.stringify(sessions));
}

// ─── MESSAGES ──────────────────────────────────────────────────────────────
export function getMessages(sessionId: string): Message[] {
  if (!isBrowser()) return [];
  const all: Message[] = JSON.parse(localStorage.getItem('solace_messages') || '[]');
  return all.filter(m => m.sessionId === sessionId);
}

export function saveMessage(message: Message) {
  if (!isBrowser()) return;
  const all: Message[] = JSON.parse(localStorage.getItem('solace_messages') || '[]');
  all.push(message);
  localStorage.setItem('solace_messages', JSON.stringify(all));
}

// ─── HELPERS ───────────────────────────────────────────────────────────────
export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const LISTENER_AUTO_REPLIES: Record<string, string[]> = {
  default: [
    "I hear you, and I want you to know that what you're feeling is completely valid. 💜",
    "Take a deep breath. You're not alone in this — I'm right here with you.",
    "That sounds really difficult. Can you tell me more about how long you've been feeling this way?",
    "You're so brave for reaching out. Many people keep this inside. What happened recently?",
    "I understand. Feelings like these can feel overwhelming. Let's work through this together, step by step.",
    "First of all — it's okay to not be okay. What would feel most helpful for you right now?",
    "I've spoken with many people in similar situations. You're not alone, and things do get better.",
    "That must have been really painful. How have you been coping since then?",
    "Your feelings make complete sense. What matters most to you as you move forward?",
    "I appreciate you sharing that with me. It takes courage. What do you feel you need most right now?",
  ],
};
