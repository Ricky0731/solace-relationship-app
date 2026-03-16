'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Star, Shield, ArrowRight, ChevronRight, Users, Clock, CheckCircle } from 'lucide-react';
import { getApprovedListeners, type Listener } from '@/lib/db';

export default function HomePage() {
  const [listeners, setListeners] = useState<Listener[]>([]);

  useEffect(() => {
    async function loadListeners() {
      const approved = await getApprovedListeners();
      setListeners(approved.slice(0, 3));
    }
    loadListeners();
  }, []);

  const howItWorks = [
    { icon: <Users size={28} />, title: 'Create Your Profile', desc: 'Sign up anonymously in under 2 minutes. No personal details required.' },
    { icon: <Heart size={28} />, title: 'Browse Listeners', desc: 'Find a trained listener who matches your need — breakup, loneliness, or relationship advice.' },
    { icon: <MessageCircle size={28} />, title: 'Start Chatting', desc: 'Begin a private, judgment-free conversation instantly. Feel heard and supported.' },
  ];

  const stats = [
    { value: '10,000+', label: 'Conversations' },
    { value: '200+', label: 'Trained Listeners' },
    { value: '4.8★', label: 'Avg Rating' },
    { value: '24/7', label: 'Available' },
  ];

  const testimonials = [
    { text: "I was going through the worst breakup of my life. Within 10 minutes on Solace I felt understood for the first time in weeks.", name: "Ananya, 24", role: "Student" },
    { text: "I didn't have anyone to talk to at 2am. Solace was there. It literally changed my night — and my week.", name: "Rohit, 28", role: "Professional" },
    { text: "I was skeptical, but my listener was so warm and non-judgmental. I've had 5 sessions now and each one helped.", name: "Preethi, 22", role: "College student" },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #0a0614 0%, #120e24 50%, #0a0614 100%)' }}>
      {/* Orbs */}
      <div className="orb orb-purple" style={{ width: 600, height: 600, top: -200, left: -200, zIndex: 0 }} />
      <div className="orb orb-rose" style={{ width: 400, height: 400, top: 100, right: -100, zIndex: 0 }} />

      {/* Hero */}
      <section style={{ position: 'relative', zIndex: 1, padding: '160px 1.5rem 100px', textAlign: 'center', maxWidth: 900, margin: '0 auto' }}>
        <div className="fade-in-up" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '9999px', padding: '0.4rem 1.2rem', marginBottom: '2rem', fontSize: '0.85rem', color: '#a78bfa' }}>
          <Heart size={14} fill="#a78bfa" /> Confidential · Judgment-Free · 24/7
        </div>

        <h1 className="fade-in-up" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem', animationDelay: '0.1s' }}>
          You Don&apos;t Have to{' '}
          <span className="gradient-text">Go Through It</span>{' '}
          Alone
        </h1>

        <p className="fade-in-up" style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: 600, margin: '0 auto 2.5rem', lineHeight: 1.7, animationDelay: '0.2s' }}>
          Connect instantly with trained listeners for anonymous emotional support. Breakups, loneliness, relationships — we&apos;re here for all of it.
        </p>

        <div className="fade-in-up" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', animationDelay: '0.3s' }}>
          <Link href="/browse" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ fontSize: '1rem', padding: '0.9rem 2.2rem' }}>
              Find a Listener <ArrowRight size={18} />
            </button>
          </Link>
          <Link href="/auth?mode=signup" style={{ textDecoration: 'none' }}>
            <button className="btn-secondary" style={{ fontSize: '1rem', padding: '0.9rem 2.2rem' }}>
              Sign Up Free
            </button>
          </Link>
        </div>

        {/* Stats */}
        <div className="fade-in-up" style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '4rem', animationDelay: '0.4s' }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#a78bfa' }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section style={{ position: 'relative', zIndex: 1, padding: '80px 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '1rem' }}>How <span className="gradient-text">Solace</span> Works</h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Three simple steps to feel heard and supported</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {howItWorks.map((step, i) => (
            <div key={i} className="glass card-hover" style={{ borderRadius: '1.5rem', padding: '2.5rem 2rem', textAlign: 'center', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '-1px', left: 28, width: 2, height: '100%', background: 'linear-gradient(180deg, transparent, rgba(124,58,237,0.3), transparent)', display: i === 1 ? 'none' : 'none' }} />
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(168,85,247,0.3))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#a78bfa' }}>
                {step.icon}
              </div>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-3.5rem auto 1.5rem', fontSize: '0.85rem', fontWeight: 700, position: 'relative' }}>
                {i + 1}
              </div>
              <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.75rem' }}>{step.title}</h3>
              <p style={{ color: '#94a3b8', lineHeight: 1.6, fontSize: '0.95rem' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Listeners */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Featured <span className="gradient-text">Listeners</span></h2>
          <Link href="/browse" style={{ textDecoration: 'none' }}>
            <button className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.55rem 1.25rem' }}>
              View All <ChevronRight size={15} />
            </button>
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {listeners.map(listener => (
            <ListenerCard key={listener.id} listener={listener} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ position: 'relative', zIndex: 1, padding: '80px 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Real <span className="gradient-text">Stories</span></h2>
          <p style={{ color: '#94a3b8' }}>From people who found their voice on Solace</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {testimonials.map((t, i) => (
            <div key={i} className="glass card-hover" style={{ borderRadius: '1.5rem', padding: '2rem' }}>
              <div style={{ color: '#f59e0b', fontSize: '1.2rem', marginBottom: '1rem' }}>★★★★★</div>
              <p style={{ color: '#cbd5e1', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '1.5rem' }}>&ldquo;{t.text}&rdquo;</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem' }}>
                  {t.name[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.name}</div>
                  <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ position: 'relative', zIndex: 1, padding: '60px 1.5rem 80px', maxWidth: 900, margin: '0 auto' }}>
        <div className="glass" style={{ borderRadius: '2rem', padding: '3rem 2.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Why <span className="gradient-text">Solace?</span></h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '2.5rem' }}>
            {[
              { icon: <Shield size={22} />, text: '100% Anonymous' },
              { icon: <Clock size={22} />, text: 'Available 24/7' },
              { icon: <CheckCircle size={22} />, text: 'Trained Listeners' },
              { icon: <Star size={22} />, text: 'Rated & Reviewed' },
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: '1rem', padding: '1.25rem 1.5rem' }}>
                <div style={{ color: '#a78bfa' }}>{f.icon}</div>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{f.text}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth?mode=signup" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ fontSize: '1rem', padding: '0.9rem 2.5rem' }}>
                Start Talking Now <ArrowRight size={18} />
              </button>
            </Link>
            <Link href="/listener-register" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ fontSize: '1rem', padding: '0.9rem 2rem' }}>
                Join as Listener
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.07)', padding: '2rem 1.5rem', textAlign: 'center', color: '#475569', fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Heart size={14} fill="#a78bfa" color="#a78bfa" />
          <span style={{ fontWeight: 700, color: '#a78bfa' }}>Solace</span>
        </div>
        <p>© 2026 Solace. All rights reserved. Built with care for those who need to be heard.</p>
      </footer>
    </div>
  );
}

function ListenerCard({ listener }: { listener: Listener }) {
  return (
    <div className="glass card-hover" style={{ borderRadius: '1.5rem', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <img src={listener.avatar} alt={listener.profiles?.name || 'avatar'} style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid rgba(124,58,237,0.4)', background: '#1e1732' }} />
          <div className={listener.status === 'online' ? 'online-dot' : listener.status === 'busy' ? 'busy-dot' : 'offline-dot'} style={{ position: 'absolute', bottom: 2, right: 2 }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{listener.profiles?.name || 'Unknown'}</div>
          <div style={{ color: '#f59e0b', fontSize: '0.8rem' }}>★ {listener.rating || '—'} · {listener.total_sessions || 0} sessions</div>
          <div style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'capitalize' }}>{listener.status}</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {listener.expertise?.map(e => (
          <span key={e} style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: '9999px', padding: '0.2rem 0.75rem', fontSize: '0.75rem', color: '#a78bfa' }}>{e}</span>
        ))}
      </div>
      <Link href={`/listener/${listener.id}`} style={{ textDecoration: 'none' }}>
        <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem' }}>
          <MessageCircle size={16} /> Chat Now
        </button>
      </Link>
    </div>
  );
}
