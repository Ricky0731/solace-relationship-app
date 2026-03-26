'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart, Eye, EyeOff, Mail, Phone, Lock, User, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = createClient();
  const [mode, setMode] = useState<'signin' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'signin');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if genuinely logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push('/dashboard');
    });
  }, [router, supabase.auth]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'signup') {
        if (!form.name || !form.email || !form.password) {
          throw new Error('Please fill all required fields.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            data: {
              name: form.name,
              phone: form.phone || null,
              role: 'user' // Default role
            }
          }
        });

        if (signUpError) throw signUpError;
        
        // Auto sign-in usually handles this, so we just redirect
        router.push('/dashboard');
        
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

        if (signInError) throw signInError;

        // Check role for redirection
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profile?.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6rem 1.5rem 2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-purple" style={{ width: 500, height: 500, top: -150, left: -150 }} />
      <div className="orb orb-rose" style={{ width: 350, height: 350, bottom: -100, right: -100 }} />

      <div className="glass fade-in-up" style={{ borderRadius: '2rem', padding: '3rem 2.5rem', width: '100%', maxWidth: 480, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Heart size={24} color="white" fill="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {mode === 'signup' ? 'Join Solace' : 'Welcome Back'}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            {mode === 'signup' ? 'Create your anonymous account' : 'Sign in to your account'}
          </p>
        </div>

        {/* Tab Switch */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', padding: '4px', marginBottom: '2rem' }}>
          {(['signin', 'signup'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); }} style={{
              flex: 1, padding: '0.6rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.3s',
              background: mode === m ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'transparent',
              color: mode === m ? 'white' : '#64748b',
            }}>
              {m === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'signup' && (
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input className="input-field" style={{ paddingLeft: '2.5rem' }} name="name" placeholder="Full Name" value={form.name} onChange={handleChange} />
            </div>
          )}
          <div style={{ position: 'relative' }}>
            <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input className="input-field" style={{ paddingLeft: '2.5rem' }} name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} />
          </div>
          {mode === 'signup' && (
            <div style={{ position: 'relative' }}>
              <Phone size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input className="input-field" style={{ paddingLeft: '2.5rem' }} name="phone" placeholder="Phone (optional)" value={form.phone} onChange={handleChange} />
            </div>
          )}
          <div style={{ position: 'relative' }}>
            <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input className="input-field" style={{ paddingLeft: '2.5rem', paddingRight: '3rem' }} name="password" type={showPw ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={handleChange} />
            <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: '#f43f5e', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', marginTop: '0.5rem', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: '#64748b', fontSize: '0.8rem' }}>
          {mode === 'signin' ? (
            <span>Admin? Use <code style={{ color: '#a78bfa' }}>admin@solace.com</code> / <code style={{ color: '#a78bfa' }}>admin123</code> <br/><br/> Don't forget you need to run the Supabase schema script!</span>
          ) : (
            <span>By signing up, you agree to our Privacy Policy. Your identity stays anonymous.</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}

