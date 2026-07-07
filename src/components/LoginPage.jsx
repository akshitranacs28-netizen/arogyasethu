import React, { useState } from 'react';
import { User, Briefcase, IdCard, LogIn, BarChart2, Shield } from 'lucide-react';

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
    if (!form.badge.trim()) e.badge = 'Badge ID is required';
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
      flexDirection: 'row',
      backgroundColor: '#0c1527',
      fontFamily: "'Inter', sans-serif",
      width: '100%',
    }}>
      {/* LEFT PANEL: Deep dark navy background with blue glowing radial gradient */}
      <div style={{
        width: '55%',
        background: 'radial-gradient(circle at 35% 55%, #1e355e 0%, #070d18 90%)',
        padding: '5rem 4.5rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        boxSizing: 'border-box',
      }}>
        {/* Decorative Grid Pattern Overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }} />

        {/* Spacer top */}
        <div />

        {/* Brand content in center */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '800',
              color: '#ffffff',
              lineHeight: '1.2',
              letterSpacing: '-0.025em',
              margin: 0,
              maxWidth: '560px',
            }}>
              ArogyaSethu: Voice-First Healthcare Analytics
            </h1>
            <p style={{
              fontSize: '1.05rem',
              lineHeight: '1.6',
              color: '#94a3b8',
              marginTop: '1.25rem',
              maxWidth: '500px',
              fontWeight: '400',
            }}>
              Empowering clinical decision-making through real-time ambient listening and high-fidelity patient insights.
            </p>
          </div>

          {/* Cards for Clinical precision and Compliance */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              width: '210px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}>
              <BarChart2 style={{ width: '1.25rem', height: '1.25rem', color: '#3b82f6' }} />
              <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                Clinical Grade Precision
              </span>
            </div>

            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
              borderRadius: '8px',
              padding: '1rem 1.25rem',
              width: '210px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}>
              <Shield style={{ width: '1.25rem', height: '1.25rem', color: '#10b981' }} />
              <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                Audit-Ready Compliance
              </span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <p style={{
            fontSize: '0.72rem',
            color: '#475569',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontWeight: '700',
            margin: 0,
          }}>
            — PROFESSIONAL MEDICAL GRADE
          </p>
          <p style={{
            fontSize: '0.72rem',
            color: '#475569',
            marginTop: '0.25rem',
            margin: 0,
          }}>
            © 2024 ArogyaSethu Healthcare Systems.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL: Clean white form container */}
      <div style={{
        width: '45%',
        backgroundColor: '#ffffff',
        padding: '5rem 4.5rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}>
        {/* Spacer top */}
        <div />

        {/* Form Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '380px', width: '100%', margin: '0 auto' }}>
          
          {/* Stylized Cross logo and Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0058be" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12,4 L12,9" />
              <path d="M12,15 L12,20" />
              <path d="M4,12 L9,12" />
              <path d="M15,12 L20,12" />
            </svg>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                Staff Access
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
                Authenticate your badge session to continue. Secure clinical access required.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Full Name */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#475569' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User style={{
                  position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
                  width: '15px', height: '15px', color: '#94a3b8',
                }} />
                <input
                  id="login-name"
                  type="text"
                  placeholder="Enter your full clinical name"
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    height: '46px',
                    padding: '0 0.85rem 0 2.4rem',
                    fontSize: '0.875rem',
                    border: `1px solid ${errors.name ? '#ba1a1a' : '#d8e2ef'}`,
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#0058be'; }}
                  onBlur={e => { e.target.style.borderColor = errors.name ? '#ba1a1a' : '#d8e2ef'; }}
                />
              </div>
              {errors.name && <span style={{ fontSize: '0.72rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.name}</span>}
            </div>

            {/* Job Profile */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#475569' }}>
                Job Profile
              </label>
              <div style={{ position: 'relative' }}>
                <Briefcase style={{
                  position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
                  width: '15px', height: '15px', color: '#94a3b8',
                  pointerEvents: 'none',
                }} />
                <select
                  id="login-profile"
                  value={form.profile}
                  onChange={e => handleChange('profile', e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    height: '46px',
                    padding: '0 2rem 0 2.4rem',
                    fontSize: '0.875rem',
                    border: `1px solid ${errors.profile ? '#ba1a1a' : '#d8e2ef'}`,
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: form.profile ? '#0f172a' : '#94a3b8',
                    outline: 'none',
                    appearance: 'none',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#0058be'; }}
                  onBlur={e => { e.target.style.borderColor = errors.profile ? '#ba1a1a' : '#d8e2ef'; }}
                >
                  <option value="" disabled>Select your designation</option>
                  {JOB_PROFILES.map(p => (
                    <option key={p.value} value={p.value}>{p.icon}  {p.label}</option>
                  ))}
                </select>
                <svg style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              {errors.profile && <span style={{ fontSize: '0.72rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.profile}</span>}
            </div>

            {/* Badge ID Number */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#475569' }}>
                  Badge ID Number
                </label>
                <a href="#" onClick={(e) => { e.preventDefault(); alert("Please enter the badge ID assigned to you by your health center admin."); }} style={{ fontSize: '0.75rem', fontWeight: '600', color: '#0058be' }}>
                  Help?
                </a>
              </div>
              <div style={{ position: 'relative' }}>
                <IdCard style={{
                  position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
                  width: '15px', height: '15px', color: '#94a3b8',
                }} />
                <input
                  id="login-badge"
                  type="text"
                  placeholder="0 0 0 0 0 0"
                  value={form.badge}
                  onChange={e => handleChange('badge', e.target.value.toUpperCase())}
                  maxLength={12}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    height: '46px',
                    padding: '0 0.85rem 0 2.4rem',
                    fontSize: '0.875rem',
                    border: `1px solid ${errors.badge ? '#ba1a1a' : '#d8e2ef'}`,
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#0058be'; }}
                  onBlur={e => { e.target.style.borderColor = errors.badge ? '#ba1a1a' : '#d8e2ef'; }}
                />
              </div>
              {errors.badge && <span style={{ fontSize: '0.72rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.badge}</span>}
            </div>

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                height: '46px',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#ffffff',
                background: loading ? '#c6c6cd' : '#0058be',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'background-color 0.15s ease',
                marginTop: '0.5rem',
              }}
            >
              {loading ? (
                <>
                  <svg style={{ animation: 'spin 0.8s linear infinite' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                  Initializing...
                </>
              ) : (
                <>
                  Initialize Shift Session
                  <LogIn style={{ width: '16px', height: '16px' }} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Stats and Operational Links */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', width: '100%', maxWidth: '380px', margin: '0 auto', borderTop: '1px solid #f1f5f9', paddingTop: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: '500' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#22c55e', display: 'inline-block' }}></span>
              System Operational
              <span style={{ color: '#94a3b8' }}>v4.2.0-LTS</span>
            </span>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: '0.75rem', color: '#64748b', textDecoration: 'underline' }}>
              Clinical Support
            </a>
          </div>

          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ color: '#94a3b8' }}>
              Privacy Protocol
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} style={{ color: '#94a3b8' }}>
              Audit Logs
            </a>
          </div>
        </div>

      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
