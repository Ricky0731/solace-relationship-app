'use client';
export const dynamic = 'force-dynamic';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, User, BookOpen, Globe, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const EXPERTISE_OPTIONS = ['Breakups', 'Loneliness', 'Dating', 'Relationships', 'Marriage', 'Family Issues', 'Self-Love', 'Confidence', 'Grief', 'Anxiety', 'Stress'];
const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Gujarati', 'Telugu', 'Malayalam', 'Tamil', 'Bengali', 'Marathi'];

export default function ListenerRegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', yearsExp: '',
    expertise: [] as string[], languages: [] as string[],
    bio: '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  }

  function toggleExpertise(exp: string) {
    setForm(f => ({
      ...f,
      expertise: f.expertise.includes(exp) ? f.expertise.filter(e => e !== exp) : [...f.expertise, exp],
    }));
  }

  function toggleLanguage(lang: string) {
    setForm(f => ({
      ...f,
      languages: f.languages.includes(lang) ? f.languages.filter(l => l !== lang) : [...f.languages, lang],
    }));
  }

  function next() {
    if (step === 1) {
      if (!form.name || !form.email || !form.password) { setError('Please fill all required fields.'); return; }
    }
    if (step === 2) {
      if (form.expertise.length === 0 || form.languages.length === 0) { setError('Select at least one expertise and one language.'); return; }
    }
    if (step === 3) {
      if (form.bio.length < 50) { setError('Please write a bio of at least 50 characters.'); return; }
    }
    setError('');
    setStep(s => s + 1);
  }

  async function handleSubmit() {
    setLoading(true);
    setError('');
    
    try {
      // 1. Sign up the user (this triggers the SQL handle_new_user function to create base profiles/listeners row)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            name: form.name,
            role: 'listener'
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create account');

      // 2. Generate avatar
      const avatarSeed = form.name.replace(/\s/g, '');
      const backgrounds = ['b6e3f4', 'c0aede', 'ffd5dc', 'd1d4f9'];
      const bg = backgrounds[Math.floor(Math.random() * backgrounds.length)];
      const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=${bg}`;

      // 3. Update the listeners table with their specific details
      const { error: updateError } = await supabase
        .from('listeners')
        .update({
          expertise: form.expertise,
          languages: form.languages,
          bio: form.bio,
          years_exp: parseInt(form.yearsExp) || 1,
          avatar: avatarUrl,
          approval_status: 'pending' // Just to be explicit, though default is pending
        })
        .eq('id', authData.user.id);

      if (updateError) throw updateError;

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  }

  const steps = [
    { label: 'Profile', icon: <User size={16} /> },
    { label: 'Expertise', icon: <BookOpen size={16} /> },
    { label: 'Bio', icon: <Heart size={16} /> },
    { label: 'Review', icon: <CheckCircle size={16} /> },
  ];

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6rem 1.5rem' }}>
        <div className="glass fade-in-up" style={{ borderRadius: '2rem', padding: '3rem 2.5rem', maxWidth: 480, width: '100%', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <CheckCircle size={40} color="white" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.75rem' }}>Application Submitted!</h1>
          <p style={{ color: '#94a3b8', lineHeight: 1.7, marginBottom: '2rem' }}>
            Thank you, <strong style={{ color: 'white' }}>{form.name}</strong>! Your application is under review. Our team will verify your profile and approve it within 24–48 hours. You'll receive an email at <strong style={{ color: '#a78bfa' }}>{form.email}</strong> once approved.
          </p>
          <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '1rem', padding: '1rem', marginBottom: '2rem', color: '#86efac', fontSize: '0.875rem' }}>
            Your status: <strong>Pending Admin Approval</strong>
          </div>
          <button onClick={() => router.push('/')} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', padding: '6rem 1.5rem 4rem', maxWidth: 700, margin: '0 auto', position: 'relative' }}>
      <div className="orb orb-purple" style={{ width: 400, height: 400, top: 0, right: -100 }} />
      <div className="orb orb-rose" style={{ width: 300, height: 300, bottom: 100, left: -100 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f43f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Heart size={24} color="white" fill="white" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>Become a <span className="gradient-text">Listener</span></h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>Join our team and help people through their toughest moments</p>
        </div>

        {/* Step Progress */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2.5rem' }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 1rem', borderRadius: '9999px',
                background: i + 1 === step ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : i + 1 < step ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.07)',
                color: i + 1 === step ? 'white' : i + 1 < step ? '#22c55e' : '#475569',
                fontSize: '0.8rem', fontWeight: 600, transition: 'all 0.3s',
              }}>
                {i + 1 < step ? <CheckCircle size={14} /> : s.icon} {s.label}
              </div>
              {i < steps.length - 1 && <div style={{ width: 24, height: 2, background: i + 1 < step ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.1)', borderRadius: '9999px' }} />}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="glass" style={{ borderRadius: '2rem', padding: '2.5rem' }}>
          {error && (
            <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: '#f43f5e', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          {/* Step 1: Profile */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Your Basic Profile</h2>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Full Name *</label>
                <input className="input-field" name="name" placeholder="e.g. Priya Sharma" value={form.name} onChange={handleChange} />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Email Address *</label>
                <input className="input-field" name="email" type="email" placeholder="your@email.com" value={form.email} onChange={handleChange} />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Password *</label>
                <input className="input-field" name="password" type="password" placeholder="Create a password" value={form.password} onChange={handleChange} />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Years of Experience</label>
                <input className="input-field" name="yearsExp" type="number" min="0" max="50" placeholder="e.g. 3" value={form.yearsExp} onChange={handleChange} />
              </div>
            </div>
          )}

          {/* Step 2: Expertise */}
          {step === 2 && (
            <div>
              <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Expertise & Languages</h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Select all that apply</p>

              <div style={{ marginBottom: '1.75rem' }}>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  <BookOpen size={14} style={{ display: 'inline', marginRight: 6 }} />Areas of Support *
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {EXPERTISE_OPTIONS.map(exp => (
                    <button key={exp} type="button" onClick={() => toggleExpertise(exp)} style={{
                      padding: '0.4rem 1rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontSize: '0.83rem', fontWeight: 500, transition: 'all 0.2s',
                      background: form.expertise.includes(exp) ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'rgba(255,255,255,0.07)',
                      color: form.expertise.includes(exp) ? 'white' : '#94a3b8',
                    }}>
                      {exp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  <Globe size={14} style={{ display: 'inline', marginRight: 6 }} />Languages You Speak *
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {LANGUAGE_OPTIONS.map(lang => (
                    <button key={lang} type="button" onClick={() => toggleLanguage(lang)} style={{
                      padding: '0.4rem 1rem', borderRadius: '9999px', border: 'none', cursor: 'pointer', fontSize: '0.83rem', fontWeight: 500, transition: 'all 0.2s',
                      background: form.languages.includes(lang) ? 'linear-gradient(135deg, #f43f5e, #ec4899)' : 'rgba(255,255,255,0.07)',
                      color: form.languages.includes(lang) ? 'white' : '#94a3b8',
                    }}>
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Bio */}
          {step === 3 && (
            <div>
              <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Your Bio</h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                Tell users about yourself — your experience, your approach, and why you want to be a listener. This is what users will read before choosing to chat with you.
              </p>
              <textarea
                className="input-field"
                name="bio"
                placeholder="e.g. I've helped over 100 people navigate the pain of breakups and rediscover their self-worth. I listen without judgment and help you find clarity..."
                value={form.bio}
                onChange={handleChange}
                style={{ minHeight: 180, resize: 'vertical', borderRadius: '1rem' }}
              />
              <div style={{ textAlign: 'right', color: form.bio.length >= 50 ? '#22c55e' : '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                {form.bio.length}/50 minimum characters
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div>
              <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '1.5rem' }}>Review Your Application</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { label: 'Name', value: form.name },
                  { label: 'Email', value: form.email },
                  { label: 'Experience', value: `${form.yearsExp || 0} year(s)` },
                  { label: 'Expertise', value: form.expertise.join(', ') || '—' },
                  { label: 'Languages', value: form.languages.join(', ') || '—' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.875rem 1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '0.875rem' }}>
                    <span style={{ color: '#64748b', fontSize: '0.85rem', flexShrink: 0 }}>{item.label}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#e2e8f0', textAlign: 'right' }}>{item.value}</span>
                  </div>
                ))}
                <div style={{ padding: '0.875rem 1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '0.875rem' }}>
                  <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Bio</span>
                  <p style={{ color: '#e2e8f0', fontSize: '0.875rem', marginTop: '0.5rem', lineHeight: 1.6 }}>{form.bio}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem' }}>
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                <ChevronLeft size={16} /> Back
              </button>
            ) : <div style={{ flex: 1 }} />}

            {step < 4 ? (
              <button onClick={next} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="btn-primary" style={{ flex: 1, justifyContent: 'center', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Submitting...' : 'Submit Application'} {!loading && <CheckCircle size={16} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
