'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Users, CheckCircle, XCircle, Clock, User, BarChart2, ChevronRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { type ChatSession, type Listener, type Profile } from '@/lib/db';

type Tab = 'pending' | 'listeners' | 'users' | 'sessions';

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();
  const [tab, setTab] = useState<Tab>('pending');
  const [pendingListeners, setPendingListeners] = useState<Listener[]>([]);
  const [approvedListeners, setApprovedListeners] = useState<Listener[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    async function checkAuthAndLoad() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/auth'); return; }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile?.role !== 'admin') { router.push('/dashboard'); return; }
      
      setAuthorized(true);
      refreshData();
    }
    checkAuthAndLoad();
  }, [router, supabase]);

  async function refreshData() {
    const [{ data: pending }, { data: approved }, { data: allProfiles }, { data: allSessions }] = await Promise.all([
      supabase.from('listeners').select('*').eq('approval_status', 'pending').order('created_at', { ascending: false }),
      supabase.from('listeners').select('*').eq('approval_status', 'approved').order('rating', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('chat_sessions').select('*, listener:listeners(name, avatar)').order('started_at', { ascending: false })
    ]);

    setPendingListeners(pending || []);
    setApprovedListeners(approved || []);
    setUsers(allProfiles?.filter((u: Profile) => u.role !== 'admin') || []);
    setSessions(allSessions || []);
  }

  async function approveListener(id: string) {
    await supabase.from('listeners').update({ approval_status: 'approved', status: 'online' }).eq('id', id);
    refreshData();
  }

  async function rejectListener(id: string) {
    await supabase.from('listeners').update({ approval_status: 'rejected' }).eq('id', id);
    refreshData();
  }

  if (!authorized) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const pending = pendingListeners;
  const approved = approvedListeners;
  const allListeners = [...pendingListeners, ...approvedListeners]; // Simplification for 'All Listeners' tab

  const tabs: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'pending', label: 'Pending', icon: <Clock size={16} />, count: pending.length },
    { id: 'listeners', label: 'All Listeners', icon: <Users size={16} />, count: allListeners.length },
    { id: 'users', label: 'Users', icon: <User size={16} />, count: users.length },
    { id: 'sessions', label: 'Sessions', icon: <BarChart2 size={16} />, count: sessions.length },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '5.5rem 1.5rem 4rem', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
      <div className="orb orb-rose" style={{ width: 400, height: 400, top: 0, right: -100 }} />
      <div className="orb orb-purple" style={{ width: 300, height: 300, bottom: 0, left: -100 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #f43f5e, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={22} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900 }}>Admin <span className="gradient-text">Panel</span></h1>
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Manage listeners, users, and platform activity</p>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Pending Review', value: pending.length, color: '#f59e0b' },
            { label: 'Active Listeners', value: approved.length, color: '#22c55e' },
            { label: 'Total Users', value: users.length, color: '#a78bfa' },
            { label: 'Total Sessions', value: sessions.length, color: '#f43f5e' },
          ].map((stat, i) => (
            <div key={i} className="glass" style={{ borderRadius: '1.25rem', padding: '1.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.25rem', borderRadius: '9999px', border: 'none', cursor: 'pointer',
              background: tab === t.id ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.07)',
              color: tab === t.id ? 'white' : '#94a3b8', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
            }}>
              {t.icon} {t.label}
              {t.count !== undefined && (
                <span style={{ background: tab === t.id ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)', borderRadius: '9999px', padding: '0.1rem 0.5rem', fontSize: '0.75rem' }}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem' }}>
          {/* Pending Listeners */}
          {tab === 'pending' && (
            <>
              <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#f59e0b' }}>🕐 Pending Approval ({pending.length})</h2>
              {pending.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
                  <CheckCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                  <p>No pending applications. All caught up!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {pending.map(l => (
                    <div key={l.id} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid rgba(245,158,11,0.2)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                        <img src={l.avatar} alt={l.name || 'avatar'} style={{ width: 56, height: 56, borderRadius: '50%', background: '#1e1732', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>{l.name || 'Unknown'}</div>
                          <div style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{l.years_exp} yr(s) exp.</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
                            {l.expertise?.map(e => <span key={e} style={{ background: 'rgba(124,58,237,0.2)', borderRadius: '9999px', padding: '0.15rem 0.6rem', fontSize: '0.72rem', color: '#a78bfa' }}>{e}</span>)}
                            {l.languages?.map(lang => <span key={lang} style={{ background: 'rgba(244,63,94,0.15)', borderRadius: '9999px', padding: '0.15rem 0.6rem', fontSize: '0.72rem', color: '#fb7185' }}>{lang}</span>)}
                          </div>
                          <p style={{ color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.6 }}>{l.bio}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                          <button onClick={() => approveListener(l.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.25rem', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '9999px', color: '#22c55e', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <CheckCircle size={15} /> Approve
                          </button>
                          <button onClick={() => rejectListener(l.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.25rem', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '9999px', color: '#f43f5e', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <XCircle size={15} /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* All Listeners */}
          {tab === 'listeners' && (
            <>
              <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#a78bfa' }}>All Listeners ({allListeners.length})</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                      {['Listener', 'Status', 'Approval', 'Rating', 'Sessions', 'Languages'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allListeners.map((l: Listener) => (
                      <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <img src={l.avatar} alt="" style={{ width: 36, height: 36, borderRadius: '50%', background: '#1e1732' }} />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{l.name || 'Unknown'}</div>
                              <div style={{ color: '#475569', fontSize: '0.75rem' }}>{l.years_exp} years exp</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <div className={l.status === 'online' ? 'online-dot' : l.status === 'busy' ? 'busy-dot' : 'offline-dot'} />
                            <span style={{ fontSize: '0.8rem', textTransform: 'capitalize', color: l.status === 'online' ? '#22c55e' : l.status === 'busy' ? '#f59e0b' : '#64748b' }}>{l.status}</span>
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
                            background: l.approval_status === 'approved' ? 'rgba(34,197,94,0.15)' : l.approval_status === 'pending' ? 'rgba(245,158,11,0.15)' : 'rgba(244,63,94,0.15)',
                            color: l.approval_status === 'approved' ? '#22c55e' : l.approval_status === 'pending' ? '#f59e0b' : '#f43f5e',
                          }}>{l.approval_status}</span>
                        </td>
                        <td style={{ padding: '1rem', color: '#f59e0b', fontWeight: 600, fontSize: '0.875rem' }}>{l.rating > 0 ? `★ ${l.rating}` : '—'}</td>
                        <td style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>{l.total_sessions}</td>
                        <td style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.8rem' }}>{l.languages?.join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Users */}
          {tab === 'users' && (
            <>
              <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#a78bfa' }}>Registered Users ({users.length})</h2>
              {users.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
                  <User size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                  <p>No users registered yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {users.map(u => (
                    <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '1rem', flexWrap: 'wrap' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>
                        {u.name?.[0] || 'U'}
                      </div>
                      <div style={{ flex: 1, minWidth: 140 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name || 'Unknown'}</div>
                        <div style={{ color: '#475569', fontSize: '0.78rem' }}>{u.email}</div>
                      </div>
                      <span style={{ padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(124,58,237,0.2)', color: '#a78bfa' }}>
                        {u.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Sessions */}
          {tab === 'sessions' && (
            <>
              <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#a78bfa' }}>All Sessions ({sessions.length})</h2>
              {sessions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
                  <BarChart2 size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                  <p>No sessions yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {sessions.slice().reverse().map(s => {
                    const listener = s.listener;
                    return (
                      <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '1rem', flexWrap: 'wrap' }}>
                        {listener && <img src={listener.avatar} alt="" style={{ width: 36, height: 36, borderRadius: '50%', background: '#1e1732', flexShrink: 0 }} />}
                        <div style={{ flex: 1, minWidth: 140 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Listener: {listener?.name || 'Unknown'}</div>
                          <div style={{ color: '#475569', fontSize: '0.75rem' }}>
                            {new Date(s.started_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        {s.rating && <div style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>★ {s.rating}/5</div>}
                        <span style={{
                          padding: '0.2rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
                          background: s.status === 'ended' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
                          color: s.status === 'ended' ? '#22c55e' : '#f59e0b',
                        }}>
                          {s.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
