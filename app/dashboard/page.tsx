'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, MessageCircle, Star, Clock, ChevronRight, LogOut, User, TrendingUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getUserSessions, getProfile, type Profile, type ChatSession } from '@/lib/db';

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<Profile | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [userCreatedAt, setUserCreatedAt] = useState<string>('');
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  useEffect(() => {
    async function loadDashboard() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }
      
      setUserEmail(session.user.email || '');
      setUserCreatedAt(session.user.created_at);

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        if (profile.role === 'admin') {
          router.push('/admin');
          return;
        }
        setUser(profile as Profile);
      }

      const { data: rawSessions, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .or(`user_id.eq.${session.user.id},listener_id.eq.${session.user.id}`)
        .order('started_at', { ascending: false });

      if (error) {
        console.error("Session fetch error:", error);
      }
      
      let mappedSessions: any[] = [];
      if (rawSessions && rawSessions.length > 0) {
        const userIds = [...new Set(rawSessions.map((s: any) => s.user_id))];
        const listenerIds = [...new Set(rawSessions.map((s: any) => s.listener_id))];
        
        const [{ data: users }, { data: listeners }] = await Promise.all([
          supabase.from('profiles').select('id, name').in('id', userIds),
          supabase.from('listeners').select('id, name, avatar').in('id', listenerIds)
        ]);
        
        mappedSessions = rawSessions.map((s: any) => ({
          ...s,
          user: users?.find((u: any) => u.id === s.user_id) || { name: 'Unknown User' },
          listener: listeners?.find((l: any) => l.id === s.listener_id) || { name: 'Unknown Listener', avatar: '' }
        }));
      }

      setSessions(mappedSessions);
    }
    
    loadDashboard();
    
    // Poll for new incoming sessions every 5 seconds
    const interval = setInterval(() => {
      loadDashboard();
    }, 5000);

    return () => clearInterval(interval);
  }, [router, supabase.auth]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/');
  }

  if (!user) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const endedSessions = sessions.filter(s => s.status === 'ended');
  const avgRating = endedSessions.filter(s => s.rating).length
    ? (endedSessions.filter(s => s.rating).reduce((sum, s) => sum + (s.rating || 0), 0) / endedSessions.filter(s => s.rating).length).toFixed(1)
    : '—';

  return (
    <div style={{ minHeight: '100vh', padding: '5.5rem 1.5rem 4rem', maxWidth: 1100, margin: '0 auto', position: 'relative' }}>
      <div className="orb orb-purple" style={{ width: 400, height: 400, top: 0, left: -100 }} />
      <div className="orb orb-rose" style={{ width: 300, height: 300, bottom: 100, right: -100 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.375rem' }}>
              Welcome back, <span className="gradient-text">{user.name.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>How are you feeling today?</p>
          </div>
          <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.55rem 1.25rem', fontSize: '0.85rem' }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { icon: <MessageCircle size={22} />, label: 'Total Sessions', value: sessions.length },
            { icon: <Clock size={22} />, label: 'Completed', value: endedSessions.length },
            { icon: <Star size={22} />, label: 'Avg Rating Given', value: avgRating },
            { icon: <TrendingUp size={22} />, label: 'Days Active', value: 1 },
          ].map((stat, i) => (
            <div key={i} className="glass card-hover" style={{ borderRadius: '1.25rem', padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ color: '#a78bfa', marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>{stat.icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.25rem' }}>{stat.value}</div>
              <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {/* Quick Actions */}
          <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem', color: '#a78bfa' }}>Quick Actions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {user.role === 'listener' ? (
                <>
                  <div style={{ padding: '1rem', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '1rem', color: '#22c55e', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className="online-dot" style={{ width: 8, height: 8, background: '#22c55e' }} /> You are visible to users. Watch your session history below for incoming chats!
                  </div>
                  <Link href="/browse" style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', padding: '1rem 1.25rem' }}>
                      <User size={18} /> View Your Public Profile
                    </button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/browse" style={{ textDecoration: 'none' }}>
                    <button className="btn-primary" style={{ width: '100%', justifyContent: 'flex-start', padding: '1rem 1.25rem' }}>
                      <Heart size={18} /> Talk to a Listener
                    </button>
                  </Link>
                  <Link href="/browse" style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', padding: '1rem 1.25rem' }}>
                      <MessageCircle size={18} /> Browse All Listeners
                    </button>
                  </Link>
                  <Link href="/listener-register" style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', padding: '1rem 1.25rem' }}>
                      <User size={18} /> Become a Listener
                    </button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Account Info */}
          <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem', color: '#a78bfa' }}>Your Profile</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                { label: 'Name', value: user.name },
                { label: 'Email', value: userEmail },
                { label: 'Member since', value: userCreatedAt ? new Date(userCreatedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Loading...' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: '0.75rem' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{item.label}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#cbd5e1' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Session History */}
        <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem', marginTop: '1.5rem' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#a78bfa' }}>Session History</h2>
          {sessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: '#475569' }}>
              <Heart size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No sessions yet. <Link href="/browse" style={{ color: '#a78bfa', textDecoration: 'none' }}>Start your first chat</Link></p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {sessions.map((s: any) => {
                const isUser = user.id === s.user_id;
                const oppName = isUser ? s.listener?.name : s.user?.name;
                const oppAvatar = isUser ? s.listener?.avatar : `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.user_id}`;
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '1rem', flexWrap: 'wrap' }}>
                    <img src={oppAvatar} alt={oppName || 'avatar'} style={{ width: 44, height: 44, borderRadius: '50%', background: '#1e1732', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 140 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{oppName || 'Unknown User'}</div>
                      <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{new Date(s.started_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      {s.rating && (
                        <div style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Star size={13} fill="#f59e0b" /> {s.rating}/5
                        </div>
                      )}
                      <span style={{
                        padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
                        background: s.status === 'ended' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
                        color: s.status === 'ended' ? '#22c55e' : '#f59e0b',
                      }}>
                        {s.status === 'ended' ? 'Completed' : 'Active'}
                      </span>
                      {s.status === 'active' && (
                        <Link href={`/chat/${s.id}`} style={{ textDecoration: 'none' }}>
                          <button className="btn-primary" style={{ padding: '0.35rem 0.9rem', fontSize: '0.75rem' }}>Resume <ChevronRight size={13} /></button>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
