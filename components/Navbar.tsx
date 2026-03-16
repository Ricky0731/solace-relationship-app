'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Heart, Menu, X, LogOut, User, LayoutDashboard } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setUser(null);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('name, role')
      .eq('id', userId)
      .single();
    if (data) {
      setUser({ id: userId, name: data.name, role: data.role });
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  }

  const navLinks = [
    { href: '/browse', label: 'Browse Listeners' },
    { href: '/listener-register', label: 'Become a Listener' },
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      background: 'rgba(10, 6, 20, 0.85)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 1.5rem',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={18} color="white" fill="white" />
          </div>
          <span style={{ fontSize: '1.35rem', fontWeight: 800, background: 'linear-gradient(135deg, #a78bfa, #f43f5e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Solace</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hidden-mobile">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} style={{
              textDecoration: 'none', color: pathname === link.href ? '#a78bfa' : '#94a3b8',
              fontWeight: 500, fontSize: '0.9rem', transition: 'color 0.2s',
            }}>
              {link.label}
            </Link>
          ))}
          {user?.role === 'admin' && (
            <Link href="/admin" style={{ textDecoration: 'none', color: pathname === '/admin' ? '#f43f5e' : '#94a3b8', fontWeight: 500, fontSize: '0.9rem' }}>
              Admin Panel
            </Link>
          )}
        </div>

        {/* Desktop Auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="hidden-mobile">
          {user ? (
            <>
              <Link href="/dashboard" style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                  <LayoutDashboard size={15} /> {user.name.split(' ')[0]}
                </button>
              </Link>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link href="/auth" style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                  <User size={15} /> Sign In
                </button>
              </Link>
              <Link href="/auth?mode=signup" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                  Get Started
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'none' }} className="show-mobile">
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{ background: 'rgba(10,6,20,0.97)', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '1rem 1.5rem 1.5rem' }}>
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} style={{ display: 'block', color: '#94a3b8', textDecoration: 'none', padding: '0.75rem 0', fontWeight: 500, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {link.label}
            </Link>
          ))}
          {user ? (
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} style={{ textDecoration: 'none', flex: 1 }}>
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}><LayoutDashboard size={15} /> Dashboard</button>
              </Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="btn-secondary"><LogOut size={15} /></button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <Link href="/auth" onClick={() => setMenuOpen(false)} style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Sign In</button>
              </Link>
              <Link href="/auth?mode=signup" onClick={() => setMenuOpen(false)} style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Get Started</button>
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: block !important; }
        }
        @media (min-width: 769px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </nav>
  );
}
