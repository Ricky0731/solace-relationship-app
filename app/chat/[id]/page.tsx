'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Send, PhoneOff, Clock, ArrowLeft, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getListenerById, createChatSession, insertMessage, rateSession, getSessionById, getActiveSession, type Profile, type Message } from '@/lib/db';

export default function ChatPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<Profile | null>(null);
  const [currentRole, setCurrentRole] = useState<'user' | 'listener'>('user');
  const [otherPerson, setOtherPerson] = useState({ id: '', name: '', avatar: '' });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [sessionTime, setSessionTime] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [sessionEnded, setSessionEnded] = useState(false);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initDrawn = useRef(false);

  useEffect(() => {
    if (initDrawn.current) return;
    initDrawn.current = true;
    
    let channel: any;

    async function initChat() {
      // 1. Auth check
      const { data: { session: authSession } } = await supabase.auth.getSession();
      if (!authSession) { router.push('/auth'); return; }

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', authSession.user.id).single();
      if (!profile) { router.push('/auth'); return; }
      setUser(profile);

      let sid = '';
      let role: 'user' | 'listener' = 'user';
      let oppId = '';
      let oppName = 'Unknown';
      let oppAvatar = '';
      let sessionData = null;

      // 2. Determine if ID is a Session ID or Listener ID
      const sessionAttempt = await getSessionById(id);

      if (sessionAttempt) {
        // Resuming an existing session
        sid = sessionAttempt.id;
        sessionData = sessionAttempt;
        const isUser = profile.id === sessionAttempt.user_id;
        const isListener = profile.id === sessionAttempt.listener_id;

        if (!isUser && !isListener) { router.push('/dashboard'); return; }

        role = isUser ? 'user' : 'listener';
        if (isUser) {
          const l = await getListenerById(sessionAttempt.listener_id);
          oppId = l?.id || '';
          oppName = l?.name || 'Listener';
          oppAvatar = l?.avatar || '';
        } else {
          // Current user is the listener. Get the client user's name.
          const { data: u } = await supabase.from('profiles').select('name').eq('id', sessionAttempt.user_id).single();
          oppId = sessionAttempt.user_id;
          oppName = u?.name || 'User';
          oppAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${oppId}`;
        }
      } else {
        // Starting a new chat with a Listener (User Side)
        const activeListener = await getListenerById(id);
        if (!activeListener || activeListener.approval_status !== 'approved') { router.push('/browse'); return; }
        
        oppId = activeListener.id;
        oppName = activeListener.name || 'Listener';
        oppAvatar = activeListener.avatar || '';
        role = 'user';

        sessionData = await getActiveSession(profile.id, activeListener.id);
        if (!sessionData) {
          sessionData = await createChatSession(profile.id, activeListener.id);
          if (!sessionData) { alert('Failed to create session'); return; }
          // Initial greeting from Listener (only sent once upon creation)
          const welcomeContent = `Hi ${profile.name?.split(' ')[0] || 'there'}! 👋 I'm ${activeListener.name || 'your listener'}. I'm here for you. This is a safe, judgment-free space — please share what's on your mind. 💜`;
          await insertMessage(sessionData.id, activeListener.id, 'listener', welcomeContent);
        }
        sid = sessionData.id;
      }

      setSessionId(sid);
      setCurrentRole(role);
      setOtherPerson({ id: oppId, name: oppName, avatar: oppAvatar });

      if (sessionData && sessionData.status === 'ended') {
         setSessionEnded(true);
      }

      // 3. Load all historic messages FOR THIS SESSION
      const { data: hist } = await supabase.from('messages').select('*').eq('session_id', sid).order('timestamp', { ascending: true });
      if (hist) setMessages(hist);

      // 4. Subscribe to Realtime messages and session status for this session
      channel = supabase
        .channel(`chat_${sid}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `session_id=eq.${sid}` },
          (payload: any) => {
            setMessages((prev) => {
              if (prev.find(m => m.id === payload.new.id)) return prev;
              return [...prev, payload.new as Message];
            });
          }
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'chat_sessions', filter: `id=eq.${sid}` },
          (payload: any) => {
            if (payload.new.status === 'ended') {
              setSessionEnded(true);
            }
          }
        )
        .subscribe();
        
      // 4.5 Fallback polling for local dev environments where Realtime websockets might drop
      pollRef.current = setInterval(async () => {
        const { data: latest } = await supabase.from('messages').select('*').eq('session_id', sid).order('timestamp', { ascending: true });
        if (latest) {
          setMessages(prev => {
            // Only update if there are genuinely new messages to prevent UI flickering
            if (latest.length > prev.length) return latest;
            return prev;
          });
        }
      }, 3000);

      // 5. Start Timer
      if (!sessionEnded) {
        timerRef.current = setInterval(() => setSessionTime(t => t + 1), 1000);
      }
    }

    initChat();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollRef.current) clearInterval(pollRef.current);
      if (channel) supabase.removeChannel(channel);
    };
  }, [id, router, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]); // Also track input changes maybe if we add typing UI later

  function formatTime(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  async function sendMessage() {
    if (!input.trim() || sessionEnded || !user || !sessionId) return;
    
    const messageContent = input.trim();
    setInput(''); // Optimistically clear input

    // Insert user message to DB (channel subscription will instantly broadcast it back to both sides)
    await insertMessage(sessionId, user.id, currentRole, messageContent);
  }

  async function endSession() {
    if (timerRef.current) clearInterval(timerRef.current);
    setSessionEnded(true);
    // Mark session as ended in DB
    if (sessionId) {
      await supabase.from('chat_sessions').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', sessionId);
    }
    
    // Listeners just go to dashboard, Users are asked to rate the session
    if (currentRole === 'user') {
      setShowRating(true);
    } else {
      router.push('/dashboard');
    }
  }

  async function submitRating() {
    if (sessionId && rating > 0) {
      await rateSession(sessionId, rating, feedback);
    }
    setShowRating(false);
    router.push('/dashboard');
  }

  if (!user || !sessionId) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingTop: '68px' }}>
      {/* Chat Header */}
      <div style={{ position: 'sticky', top: 68, zIndex: 10, background: 'rgba(10,6,20,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0.75rem 1.5rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/dashboard" style={{ textDecoration: 'none', color: '#64748b', display: 'flex', alignItems: 'center' }}>
              <ArrowLeft size={18} />
            </Link>
            <img src={otherPerson.avatar} alt={otherPerson.name} style={{ width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.4)', background: '#1e1732' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{otherPerson.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem' }}>
                <div className="online-dot" style={{ width: 7, height: 7 }} />
                <span style={{ color: '#22c55e' }}>{sessionEnded ? 'Chat Ended' : 'Online'}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#a78bfa', fontSize: '0.9rem', fontWeight: 600 }}>
              <Clock size={14} /> {formatTime(sessionTime)}
            </div>
            {currentRole === 'user' && (
              <button onClick={endSession} disabled={sessionEnded} className="btn-rose" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                <PhoneOff size={14} /> End
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', maxWidth: 800, margin: '0 auto', width: '100%' }} className="scrollbar-hide">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, i) => {
            const isMe = msg.sender === currentRole;
            return (
              <div key={msg.id || i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: '0.6rem', alignItems: 'flex-end' }}>
                {!isMe && (
                  <img src={otherPerson.avatar} alt="" style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0, background: '#1e1732' }} />
                )}
                <div style={{
                  maxWidth: '72%', padding: '0.85rem 1.15rem', borderRadius: isMe ? '1.25rem 1.25rem 0.25rem 1.25rem' : '1.25rem 1.25rem 1.25rem 0.25rem',
                  background: isMe ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.07)',
                  border: !isMe ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  fontSize: '0.9rem', lineHeight: 1.6, color: 'white',
                }}>
                  {msg.content}
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                    {msg.timestamp && new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {isMe && <CheckCheck size={11} />}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div style={{ background: 'rgba(10,6,20,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '1rem 1.5rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {sessionEnded ? (
            <div style={{ flex: 1, textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
              {currentRole === 'listener' ? 'The user has ended the session.' : 'Session ended.'}
            </div>
          ) : (
            <>
              <input
                className="input-field"
                style={{ flex: 1, borderRadius: '9999px' }}
                placeholder="Type your message..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                disabled={sessionEnded}
              />
              <button onClick={sendMessage} className="btn-primary" disabled={!input.trim() || sessionEnded} style={{ borderRadius: '50%', width: 48, height: 48, padding: 0, justifyContent: 'center', flexShrink: 0 }}>
                <Send size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Rating Modal (Users Only) */}
      {showRating && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1.5rem' }}>
          <div className="glass fade-in-up" style={{ borderRadius: '2rem', padding: '2.5rem', maxWidth: 460, width: '100%', textAlign: 'center' }}>
            <img src={otherPerson.avatar} alt="" style={{ width: 72, height: 72, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.5)', margin: '0 auto 1rem', background: '#1e1732', display: 'block' }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Rate Your Session</h2>
            <p style={{ color: '#94a3b8', marginBottom: '1.75rem', fontSize: '0.9rem' }}>How was your chat with <strong style={{ color: 'white' }}>{otherPerson.name}</strong>?</p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.75rem' }}>
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(s)} className="star" style={{ color: s <= rating ? '#f59e0b' : '#334155', background: 'none', border: 'none' }}>★</button>
              ))}
            </div>

            <textarea
              className="input-field"
              style={{ borderRadius: '1rem', marginBottom: '1.25rem', resize: 'none', height: 100 }}
              placeholder="Share your experience (optional)..."
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
            />

            <button onClick={submitRating} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }} disabled={rating === 0}>
              Submit & Finish
            </button>
            {rating === 0 && <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.75rem' }}>Pick a star rating to continue</p>}
          </div>
        </div>
      )}
    </div>
  );
}
