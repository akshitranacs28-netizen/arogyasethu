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
      backgroundColor: '#f7f9fb', // Stitch Surface / Background color
      fontFamily: 'Inter, sans-serif',
      padding: '1.5rem',
      position: 'relative',
    }}>
      {/* Stitch Design Elevation Level 1 Card: White with 1px border (#e2e8f0). No shadow. */}
      <div style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: '#ffffff',
        border: '1.5px solid #e2e8f0',
        borderRadius: '8px', // 8px (0.5rem) rounded corner rule
        padding: '2.5rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}>
        {/* Brand Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.75rem' }}>
          {/* Logo container using the brand colors: primary (#0f172a) containment */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '8px',
            backgroundColor: '#0f172a',
          }}>
            <Activity style={{ width: '28px', height: '28px', color: '#ffffff' }} />
          </div>
          <div>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: '#0f172a',
              letterSpacing: '-0.02em',
              margin: 0,
            }}>
              ArogyaSethu Portal
            </h1>
            <p style={{
              fontSize: '0.85rem',
              color: '#45464d', // on-surface-variant
              margin: '0.25rem 0 0 0',
              fontWeight: '400',
            }}>
              Rural Health Network Auth
            </p>
          </div>
        </div>

        {/* Section title */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          borderBottom: '1px solid #eceef0',
          paddingBottom: '0.75rem',
        }}>
          <ShieldCheck style={{ width: '16px', height: '16px', color: '#0058be' }} />
          <span style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            color: '#45464d',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            Staff Authentication
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Full Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#191c1e' }}>
              Full Name
            </label>
            <div style={{ position: 'relative' }}>
              <User style={{
                position: 'absolute',
                left: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '16px',
                height: '16px',
                color: '#76777d',
              }} />
              <input
                id="login-name"
                type="text"
                placeholder="Dr. Priya Sharma"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '48px', // Touch target >= 48px
                  padding: '0 0.85rem 0 2.5rem',
                  fontSize: '0.95rem',
                  border: `1.5px solid ${errors.name ? '#ba1a1a' : '#c6c6cd'}`,
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#191c1e',
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = '#3b82f6'; }}
                onBlur={e => { e.target.style.borderColor = errors.name ? '#ba1a1a' : '#c6c6cd'; }}
              />
            </div>
            {errors.name && <span style={{ fontSize: '0.75rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.name}</span>}
          </div>

          {/* Job Profile */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#191c1e' }}>
              Job Profile
            </label>
            <div style={{ position: 'relative' }}>
              <Briefcase style={{
                position: 'absolute',
                left: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '16px',
                height: '16px',
                color: '#76777d',
                pointerEvents: 'none',
              }} />
              <select
                id="login-profile"
                value={form.profile}
                onChange={e => handleChange('profile', e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '48px', // Touch target >= 48px
                  padding: '0 2.5rem 0 2.5rem',
                  fontSize: '0.95rem',
                  border: `1.5px solid ${errors.profile ? '#ba1a1a' : '#c6c6cd'}`,
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: form.profile ? '#191c1e' : '#76777d',
                  outline: 'none',
                  appearance: 'none',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = '#3b82f6'; }}
                onBlur={e => { e.target.style.borderColor = errors.profile ? '#ba1a1a' : '#c6c6cd'; }}
              >
                <option value="" disabled>Select your role…</option>
                {JOB_PROFILES.map(p => (
                  <option key={p.value} value={p.value}>{p.icon}  {p.label}</option>
                ))}
              </select>
              {/* Custom Chevron icon */}
              <svg style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#76777d' }} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {errors.profile && <span style={{ fontSize: '0.75rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.profile}</span>}
          </div>

          {/* Badge Number */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#191c1e' }}>
              Badge / Staff ID
            </label>
            <div style={{ position: 'relative' }}>
              <Hash style={{
                position: 'absolute',
                left: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '16px',
                height: '16px',
                color: '#76777d',
              }} />
              <input
                id="login-badge"
                type="text"
                placeholder="e.g. CHC-2847"
                value={form.badge}
                onChange={e => handleChange('badge', e.target.value.toUpperCase())}
                maxLength={12}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: '48px', // Touch target >= 48px
                  padding: '0 0.85rem 0 2.5rem',
                  fontSize: '0.95rem',
                  fontFamily: 'monospace',
                  letterSpacing: '0.06em',
                  border: `1.5px solid ${errors.badge ? '#ba1a1a' : '#c6c6cd'}`,
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#191c1e',
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={e => { e.target.style.borderColor = '#3b82f6'; }}
                onBlur={e => { e.target.style.borderColor = errors.badge ? '#ba1a1a' : '#c6c6cd'; }}
              />
            </div>
            {errors.badge && <span style={{ fontSize: '0.75rem', color: '#ba1a1a', fontWeight: '500' }}>{errors.badge}</span>}
          </div>

          {/* Submit Button - Solid Electric-blue fill with white text, height 48px */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              height: '48px',
              fontSize: '0.95rem',
              fontWeight: '700',
              color: '#ffffff',
              background: loading ? '#c6c6cd' : '#3b82f6',
              border: 'none',
              borderRadius: '8px',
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
                Verifying Credentials…
              </>
            ) : (
              <>
                Sign In to Dashboard
                <ArrowRight style={{ width: '16px', height: '16px' }} />
              </>
            )}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: '#76777d',
          margin: 0,
        }}>
          🔒 local session data only
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
