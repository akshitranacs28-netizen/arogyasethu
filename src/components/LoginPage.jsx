import React, { useState } from 'react';
import { ShieldCheck, User, Briefcase, Hash, ArrowRight, Activity } from 'lucide-react';

const JOB_PROFILES = [
  { value: 'doctor', label: 'Doctor (MBBS / MD)', icon: '👨‍⚕️' },
  { value: 'nurse', label: 'Registered Nurse', icon: '👩‍⚕️' },
  { value: 'asha', label: 'ASHA Health Worker', icon: '🏥' },
  { value: 'pharmacist', label: 'Pharmacist', icon: '💊' },
  { value: 'lab_tech', label: 'Lab Technician', icon: '🔬' },
  { value: 'admin', label: 'Administrative Staff', icon: '📋' },
];

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ name: '', profile: '', badge: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.profile) e.profile = 'Please select a job profile';
    if (!form.badge.trim()) e.badge = 'Badge number is required';
    else if (!/^[A-Z0-9\-]{3,12}$/i.test(form.badge.trim())) e.badge = 'Badge must be 3–12 alphanumeric characters';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    // Simulate auth delay
    setTimeout(() => {
      const profile = JOB_PROFILES.find(p => p.value === form.profile);
      onLogin({
        name: form.name.trim(),
        profile: form.profile,
        profileLabel: profile?.label || form.profile,
        profileIcon: profile?.icon || '👤',
        badge: form.badge.trim().toUpperCase(),
      });
    }, 900);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-page)',
      padding: '1.5rem',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Decorative blobs */}
      <div style={{
        position: 'absolute', top: '-120px', left: '-120px',
        width: '420px', height: '420px', borderRadius: '50%',
        background: 'radial-gradient(circle, hsla(217,91%,60%,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-100px', right: '-100px',
        width: '380px', height: '380px', borderRadius: '50%',
        background: 'radial-gradient(circle, hsla(142,71%,45%,0.14) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: '40%', right: '15%',
        width: '200px', height: '200px', borderRadius: '50%',
        background: 'radial-gradient(circle, hsla(280,80%,65%,0.10) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: '20px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.10)',
        padding: '2.5rem 2.25rem',
        position: 'relative',
        zIndex: 1,
      }}>

        {/* Logo + Brand */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '64px', height: '64px', borderRadius: '18px',
            background: 'linear-gradient(135deg, var(--primary), hsl(142,71%,45%))',
            marginBottom: '1rem',
            boxShadow: '0 8px 24px hsla(217,91%,60%,0.35)',
          }}>
            <Activity style={{ width: '32px', height: '32px', color: '#fff' }} />
          </div>
          <h1 style={{
            fontSize: '1.5rem', fontWeight: '800',
            background: 'linear-gradient(135deg, var(--primary), hsl(142,71%,45%))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            marginBottom: '0.25rem', letterSpacing: '-0.02em',
          }}>
            ArogyaSethu
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
            AI-Powered Rural Health Assistant
          </p>
        </div>

        {/* Section header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          marginBottom: '1.5rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <ShieldCheck style={{ width: '16px', height: '16px', color: 'var(--primary)' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Staff Authentication
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate>

          {/* Full Name */}
          <div style={{ marginBottom: '1.125rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Full Name
            </label>
            <div style={{ position: 'relative' }}>
              <User style={{
                position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                width: '15px', height: '15px', color: 'var(--text-muted)',
              }} />
              <input
                id="login-name"
                type="text"
                placeholder="Dr. Priya Sharma"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '0.65rem 0.75rem 0.65rem 2.25rem',
                  fontSize: '0.875rem',
                  border: `1.5px solid ${errors.name ? 'var(--danger)' : 'var(--border-color)'}`,
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-page)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
                onBlur={e => { e.target.style.borderColor = errors.name ? 'var(--danger)' : 'var(--border-color)'; }}
              />
            </div>
            {errors.name && <p style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: '0.3rem', marginBottom: 0 }}>{errors.name}</p>}
          </div>

          {/* Job Profile */}
          <div style={{ marginBottom: '1.125rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Job Profile
            </label>
            <div style={{ position: 'relative' }}>
              <Briefcase style={{
                position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                width: '15px', height: '15px', color: 'var(--text-muted)',
                pointerEvents: 'none', zIndex: 1,
              }} />
              <select
                id="login-profile"
                value={form.profile}
                onChange={e => handleChange('profile', e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '0.65rem 0.75rem 0.65rem 2.25rem',
                  fontSize: '0.875rem',
                  border: `1.5px solid ${errors.profile ? 'var(--danger)' : 'var(--border-color)'}`,
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-page)',
                  color: form.profile ? 'var(--text-primary)' : 'var(--text-muted)',
                  outline: 'none',
                  appearance: 'none',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
                onBlur={e => { e.target.style.borderColor = errors.profile ? 'var(--danger)' : 'var(--border-color)'; }}
              >
                <option value="" disabled>Select your role…</option>
                {JOB_PROFILES.map(p => (
                  <option key={p.value} value={p.value}>{p.icon}  {p.label}</option>
                ))}
              </select>
              {/* Custom chevron */}
              <svg style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {errors.profile && <p style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: '0.3rem', marginBottom: 0 }}>{errors.profile}</p>}
          </div>

          {/* Badge Number */}
          <div style={{ marginBottom: '1.75rem' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              Badge / Staff ID
            </label>
            <div style={{ position: 'relative' }}>
              <Hash style={{
                position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                width: '15px', height: '15px', color: 'var(--text-muted)',
              }} />
              <input
                id="login-badge"
                type="text"
                placeholder="e.g. CHC-2847"
                value={form.badge}
                onChange={e => handleChange('badge', e.target.value.toUpperCase())}
                maxLength={12}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '0.65rem 0.75rem 0.65rem 2.25rem',
                  fontSize: '0.875rem',
                  fontFamily: 'var(--font-mono, monospace)',
                  letterSpacing: '0.08em',
                  border: `1.5px solid ${errors.badge ? 'var(--danger)' : 'var(--border-color)'}`,
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-page)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--primary)'; }}
                onBlur={e => { e.target.style.borderColor = errors.badge ? 'var(--danger)' : 'var(--border-color)'; }}
              />
            </div>
            {errors.badge && <p style={{ fontSize: '0.72rem', color: 'var(--danger)', marginTop: '0.3rem', marginBottom: 0 }}>{errors.badge}</p>}
          </div>

          {/* Submit */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.8rem',
              fontSize: '0.9rem',
              fontWeight: '700',
              color: '#fff',
              background: loading
                ? 'var(--text-muted)'
                : 'linear-gradient(135deg, var(--primary), hsl(217,91%,50%))',
              border: 'none',
              borderRadius: '12px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: loading ? 'none' : '0 4px 16px hsla(217,91%,60%,0.4)',
              transition: 'all 0.2s ease',
              letterSpacing: '0.01em',
            }}
          >
            {loading ? (
              <>
                <svg style={{ animation: 'spin 0.8s linear infinite' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Verifying…
              </>
            ) : (
              <>
                Sign In to Dashboard
                <ArrowRight style={{ width: '16px', height: '16px' }} />
              </>
            )}
          </button>
        </form>

        {/* Footer note */}
        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1.5rem', marginBottom: 0 }}>
          🔒 Credentials are stored locally for this session only
        </p>
      </div>

      {/* Spin keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
