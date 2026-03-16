'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, MessageCircle, Star, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { getApprovedListeners, type Listener } from '@/lib/db';

const EXPERTISE_OPTIONS = ['All', 'Breakups', 'Loneliness', 'Dating', 'Relationships', 'Marriage', 'Family Issues', 'Self-Love', 'Confidence', 'Grief', 'Anxiety', 'Stress'];
const LANGUAGE_OPTIONS = ['All', 'English', 'Hindi', 'Gujarati', 'Telugu', 'Malayalam'];

export default function BrowsePage() {
  const [listeners, setListeners] = useState<Listener[]>([]);
  const [search, setSearch] = useState('');
  const [expertise, setExpertise] = useState('All');
  const [language, setLanguage] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    async function loadListeners() {
      const allApproved = await getApprovedListeners();
      setListeners(allApproved);
    }
    loadListeners();
  }, []);

  const filtered = listeners.filter(l => {
    const nameMatch = l.profiles?.name || '';
    const matchSearch = nameMatch.toLowerCase().includes(search.toLowerCase()) || (l.bio || '').toLowerCase().includes(search.toLowerCase());
    const matchExpertise = expertise === 'All' || (l.expertise || []).includes(expertise);
    const matchLang = language === 'All' || (l.languages || []).includes(language);
    const matchStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchSearch && matchExpertise && matchLang && matchStatus;
  });

  return (
    <div style={{ minHeight: '100vh', padding: '6rem 1.5rem 4rem', maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
      <div className="orb orb-purple" style={{ width: 400, height: 400, top: 0, right: 0, zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.75rem' }}>
            Find Your <span className="gradient-text">Listener</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>{filtered.length} trained listeners ready to help you</p>
        </div>

        {/* Search + Filters */}
        <div className="glass" style={{ borderRadius: '1.5rem', padding: '1.5rem', marginBottom: '2rem' }}>
          {/* Search */}
          <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
            <Search size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input className="input-field" style={{ paddingLeft: '3rem' }} placeholder="Search by name or keyword..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Filter Chips Row */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <FilterSelect label="Expertise" value={expertise} options={EXPERTISE_OPTIONS} onChange={setExpertise} />
            <FilterSelect label="Language" value={language} options={LANGUAGE_OPTIONS} onChange={setLanguage} />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['All', 'online', 'busy'].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)} style={{
                  padding: '0.4rem 1rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.8rem', transition: 'all 0.2s',
                  background: statusFilter === s ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.07)',
                  color: statusFilter === s ? 'white' : '#94a3b8',
                }}>
                  {s === 'All' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Listener Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
            <MessageCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontSize: '1.1rem' }}>No listeners match your filters.</p>
            <button onClick={() => { setSearch(''); setExpertise('All'); setLanguage('All'); setStatusFilter('All'); }} className="btn-secondary" style={{ marginTop: '1rem' }}>Clear Filters</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {filtered.map(l => <ListenerCard key={l.id} listener={l} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div style={{ position: 'relative' }}>
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        appearance: 'none', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '9999px', color: 'white', padding: '0.5rem 2.5rem 0.5rem 1rem', fontSize: '0.85rem',
        cursor: 'pointer', fontFamily: 'Inter, sans-serif',
      }}>
        {options.map(o => <option key={o} value={o} style={{ background: '#120e24' }}>{o === 'All' ? `All ${label}s` : o}</option>)}
      </select>
      <ChevronDown size={14} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none' }} />
    </div>
  );
}

function ListenerCard({ listener }: { listener: Listener }) {
  return (
    <div className="glass card-hover" style={{ borderRadius: '1.5rem', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
           <img src={listener.avatar} alt={listener.profiles?.name || 'avatar'} style={{ width: 64, height: 64, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.4)', background: '#1e1732' }} />
          <div className={listener.status === 'online' ? 'online-dot' : listener.status === 'busy' ? 'busy-dot' : 'offline-dot'} style={{ position: 'absolute', bottom: 2, right: 2 }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.25rem' }}>{listener.profiles?.name || 'Unknown'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Star size={13} color="#f59e0b" fill="#f59e0b" />
            <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>{listener.rating || '—'}</span>
            <span style={{ color: '#475569', fontSize: '0.8rem' }}>· {listener.total_sessions || 0} sessions</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{listener.years_exp} yr{listener.years_exp !== 1 ? 's' : ''} experience</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <div className={listener.status === 'online' ? 'online-dot' : listener.status === 'busy' ? 'busy-dot' : 'offline-dot'} />
          <span style={{ fontSize: '0.75rem', color: listener.status === 'online' ? '#22c55e' : listener.status === 'busy' ? '#f59e0b' : '#64748b', textTransform: 'capitalize' }}>{listener.status}</span>
        </div>
      </div>

      <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {listener.bio}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {listener.expertise?.map(e => (
          <span key={e} style={{ background: 'rgba(124,58,237,0.18)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '9999px', padding: '0.2rem 0.75rem', fontSize: '0.72rem', color: '#a78bfa' }}>{e}</span>
        ))}
        {listener.languages?.map(lang => (
          <span key={lang} style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: '9999px', padding: '0.2rem 0.75rem', fontSize: '0.72rem', color: '#fb7185' }}>{lang}</span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Link href={`/listener/${listener.id}`} style={{ textDecoration: 'none', flex: 1 }}>
          <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '0.65rem', fontSize: '0.85rem' }}>
            View Profile
          </button>
        </Link>
        <Link href={`/chat/${listener.id}`} style={{ textDecoration: 'none', flex: 1 }}>
          <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.65rem', fontSize: '0.85rem' }} disabled={listener.status === 'offline'}>
            <MessageCircle size={15} /> {listener.status === 'offline' ? 'Offline' : 'Chat Now'}
          </button>
        </Link>
      </div>
    </div>
  );
}
