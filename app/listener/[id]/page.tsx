'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, MessageCircle, Clock, Globe, ArrowLeft, Award, ChevronRight } from 'lucide-react';
import { getListenerById, type Listener } from '@/lib/db';

export default function ListenerProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [listener, setListener] = useState<Listener | null>(null);

  useEffect(() => {
    async function loadListener() {
      if (!id) return;
      const l = await getListenerById(id);
      if (!l || l.approval_status !== 'approved') {
        router.push('/browse');
      } else {
        setListener(l);
      }
    }
    loadListener();
  }, [id, router]);

  if (!listener) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const reviewsData = [
    { user: 'A.K.', rating: 5, text: 'Incredibly understanding and patient. I felt heard for the first time.' },
    { user: 'R.S.', rating: 5, text: 'She helped me see my situation from a completely new angle. So grateful.' },
    { user: 'P.M.', rating: 4, text: 'Very kind and thoughtful. Will definitely come back.' },
  ];

  const stars = (n: number) => Array.from({ length: 5 }, (_, i) => i < n ? '★' : '☆').join('');

  return (
    <div style={{ minHeight: '100vh', padding: '5rem 1.5rem 4rem', maxWidth: 900, margin: '0 auto', position: 'relative' }}>
      <div className="orb orb-purple" style={{ width: 400, height: 400, top: 0, right: 0 }} />
      <div className="orb orb-rose" style={{ width: 250, height: 250, bottom: 100, left: -100 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Back */}
        <button onClick={() => router.push('/browse')} className="btn-secondary" style={{ marginBottom: '2rem', padding: '0.55rem 1.25rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={15} /> Back to Browse
        </button>

        {/* Hero Card */}
        <div className="glass" style={{ borderRadius: '2rem', padding: '2.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img src={listener.avatar} alt={listener.name} style={{ width: 120, height: 120, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.5)', background: '#1e1732' }} />
              <div className={listener.status === 'online' ? 'online-dot' : listener.status === 'busy' ? 'busy-dot' : 'offline-dot'} style={{ position: 'absolute', bottom: 6, right: 6, width: 14, height: 14 }} />
            </div>

            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>{listener.name}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Star size={16} color="#f59e0b" fill="#f59e0b" />
                  <span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '1.1rem' }}>{listener.rating}</span>
                </div>
                <span style={{ color: '#475569' }}>·</span>
                <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{listener.total_sessions} sessions</span>
                <span style={{ color: '#475569' }}>·</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Award size={14} color="#a78bfa" />
                  <span style={{ color: '#a78bfa', fontSize: '0.9rem' }}>{listener.years_exp} yrs exp.</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '1rem' }}>
                <div className={listener.status === 'online' ? 'online-dot' : listener.status === 'busy' ? 'busy-dot' : 'offline-dot'} />
                <span style={{ fontSize: '0.9rem', color: listener.status === 'online' ? '#22c55e' : listener.status === 'busy' ? '#f59e0b' : '#64748b', fontWeight: 600, textTransform: 'capitalize' }}>{listener.status}</span>
                {listener.status === 'online' && <span style={{ color: '#64748b', fontSize: '0.8rem' }}>— Ready to chat now</span>}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link href={`/chat/${listener.id}`} style={{ textDecoration: 'none' }}>
                  <button className="btn-primary" disabled={listener.status === 'offline'} style={{ opacity: listener.status === 'offline' ? 0.5 : 1 }}>
                    <MessageCircle size={16} /> {listener.status === 'offline' ? 'Currently Offline' : 'Start Chat Session'}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
          {/* Bio */}
          <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem', gridColumn: 'span 1' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem', color: '#a78bfa' }}>About Me</h2>
            <p style={{ color: '#cbd5e1', lineHeight: 1.8, fontSize: '0.95rem' }}>{listener.bio}</p>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Expertise</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {listener.expertise.map(e => (
                  <span key={e} style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', borderRadius: '9999px', padding: '0.3rem 0.9rem', fontSize: '0.8rem', color: '#a78bfa' }}>{e}</span>
                ))}
              </div>
            </div>

            <div className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                <Globe size={14} style={{ display: 'inline', marginRight: 6 }} />Languages
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {listener.languages.map(lang => (
                  <span key={lang} style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '9999px', padding: '0.3rem 0.9rem', fontSize: '0.8rem', color: '#fb7185' }}>{lang}</span>
                ))}
              </div>
            </div>

            <div className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem', display: 'flex', gap: '1.5rem' }}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#a78bfa' }}>{listener.total_sessions}</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Sessions</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b' }}>{listener.rating}</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Rating</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#22c55e' }}>{listener.years_exp}</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Yrs Exp.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="glass" style={{ borderRadius: '1.5rem', padding: '2rem' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.5rem', color: '#a78bfa' }}>Recent Reviews</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {reviewsData.map((r, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '1rem', padding: '1.25rem', borderLeft: '3px solid rgba(124,58,237,0.4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                      {r.user[0]}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.user}</span>
                  </div>
                  <div style={{ color: '#f59e0b', fontSize: '0.9rem' }}>{stars(r.rating)}</div>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.6 }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Bottom */}
        <div style={{ textAlign: 'center', marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`/chat/${listener.id}`} style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ fontSize: '1rem', padding: '0.9rem 2.5rem' }} disabled={listener.status === 'offline'}>
              <MessageCircle size={18} /> Start Session with {listener.name.split(' ')[0]}
            </button>
          </Link>
          <Link href="/browse" style={{ textDecoration: 'none' }}>
            <button className="btn-secondary" style={{ fontSize: '1rem', padding: '0.9rem 2rem' }}>
              Browse More <ChevronRight size={16} />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
