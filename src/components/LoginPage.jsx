import React, { useState } from 'react';
import { 
  User, Briefcase, IdCard, LogIn, BarChart2, Shield, Heart, Sparkles, 
  ArrowRight, Activity, ArrowLeft, HelpCircle, Check, Info, Lock, Globe
} from 'lucide-react';

const JOB_PROFILES = [
  { value: 'doctor', label: 'Doctor (MBBS / MD)', icon: '👨‍⚕️' },
  { value: 'nurse', label: 'Registered Nurse', icon: '👩‍⚕️' },
  { value: 'asha', label: 'ASHA Health Worker', icon: '🏥' },
  { value: 'pharmacist', label: 'Pharmacist', icon: '💊' },
  { value: 'lab_tech', label: 'Lab Technician', icon: '🔬' },
  { value: 'admin', label: 'Administrative Staff', icon: '📋' },
];

export default function LoginPage({ onLogin }) {
  const [activePage, setActivePage] = useState('login'); // 'login' | 'features' | 'human_centered'
  const [loginTheme, setLoginTheme] = useState('staff_access'); // 'staff_access' | 'welcome_staff'
  const [form, setForm] = useState({ name: '', profile: '', badge: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // null | { title: '', content: '' }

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

  // Helper to open details modal
  const openInfoModal = (title, content) => {
    setActiveModal({ title, content });
  };

  // Render Modals
  const renderModal = () => {
    if (!activeModal) return null;
    return (
      <div style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(9, 9, 11, 0.8)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '1.5rem',
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          maxWidth: '500px',
          width: '100%',
          padding: '2rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          position: 'relative',
          animation: 'modalSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', margin: '0 0 1rem 0' }}>
            {activeModal.title}
          </h3>
          <p style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#475569', margin: '0 0 1.5rem 0' }}>
            {activeModal.content}
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              className="btn-primary" 
              onClick={() => setActiveModal(null)}
              style={{ backgroundColor: '#0058be', padding: '0.5rem 1.5rem', borderRadius: '6px', fontSize: '0.85rem' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render Top Navigation Bar for Landing Pages
  const renderNavBar = () => (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 3rem',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      backgroundColor: activePage === 'features' ? '#070d18' : '#ffffff',
      color: activePage === 'features' ? '#ffffff' : '#0f172a',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
      boxSizing: 'border-box',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setActivePage('features')}>
        <Activity style={{ width: '1.5rem', height: '1.5rem', color: '#0058be' }} />
        <span style={{ fontWeight: '800', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>ArogyaSethu</span>
      </div>

      <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <span 
          style={{ 
            fontSize: '0.9rem', 
            fontWeight: '600', 
            cursor: 'pointer',
            color: activePage === 'features' ? '#ffffff' : '#64748b',
            borderBottom: activePage === 'features' ? '2px solid #0058be' : 'none',
            paddingBottom: '0.25rem'
          }}
          onClick={() => setActivePage('features')}
        >
          Platform Features
        </span>
        <span 
          style={{ 
            fontSize: '0.9rem', 
            fontWeight: '600', 
            cursor: 'pointer',
            color: activePage === 'human_centered' ? '#0f172a' : '#94a3b8',
            borderBottom: activePage === 'human_centered' ? '2px solid #0058be' : 'none',
            paddingBottom: '0.25rem'
          }}
          onClick={() => setActivePage('human_centered')}
        >
          Human Connection
        </span>
        <button 
          onClick={() => setActivePage('login')}
          style={{
            backgroundColor: '#0058be',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '0.5rem 1.25rem',
            fontSize: '0.85rem',
            fontWeight: '700',
          }}
        >
          Staff Login
        </button>
      </nav>
    </header>
  );

  return (
    <div style={{ width: '100%' }}>
      {renderModal()}

      {/* ─────────────────── SCREEN 1: LANDING PAGE — PLATFORM FEATURES ─────────────────── */}
      {activePage === 'features' && (
        <div style={{ backgroundColor: '#070d18', color: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {renderNavBar()}
          
          {/* Hero section */}
          <div style={{ padding: '6rem 3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', background: 'radial-gradient(circle at center, #1b2e50 0%, #070d18 70%)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.1em', color: '#60a5fa', textTransform: 'uppercase', border: '1px solid #1d4ed8', padding: '0.35rem 0.75rem', borderRadius: '999px', backgroundColor: 'rgba(29, 78, 216, 0.15)' }}>
              Rural Medicine Shield
            </span>
            <h1 style={{ fontSize: '3rem', fontWeight: '800', maxWidth: '800px', lineHeight: '1.15', margin: 0, letterSpacing: '-0.025em' }}>
              The Future of Rural Healthcare is <span style={{ color: '#60a5fa' }}>Voice-First</span>
            </h1>
            <p style={{ fontSize: '1.15rem', color: '#94a3b8', maxWidth: '600px', lineHeight: '1.6', margin: 0 }}>
              Empowering frontline healthcare workers with clinical-grade voice translation and digital documentation in remote regions.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button onClick={() => setActivePage('login')} style={{ backgroundColor: '#3b82f6', color: '#ffffff', border: 'none', padding: '0.75rem 1.75rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '700' }}>
                Explore Platform
              </button>
              <button onClick={() => openInfoModal('Platform Demo Video', 'Simulating video walkthrough. The platform transcribes real-time clinical consultations and updates patient records, generating referral documents via Gemini.')} style={{ backgroundColor: 'transparent', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.2)', padding: '0.75rem 1.75rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '600' }}>
                Watch Demo
              </button>
            </div>
          </div>

          {/* Features cards */}
          <div style={{ padding: '4rem 3rem', display: 'flex', flexDirection: 'column', gap: '2.5rem', maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>KPI & Navigation</span>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: '0.5rem 0 0 0', letterSpacing: '-0.02em' }}>Designed for Clinical Precision</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <MicWaveIcon color="#3b82f6" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>Ambient Listening</h3>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>
                  Capture natural conversations between health workers and patients without manual keyboard typing or interruptions.
                </p>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <li>Multi-dialect support</li>
                  <li>Real-time clinical transcription</li>
                </ul>
              </div>

              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Sparkles style={{ width: '2rem', height: '2rem', color: '#10b981' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>Predictive Insights</h3>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>
                  Identify health trends before they become critical outbreaks. Assess community patient wellness and balance stocks.
                </p>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <li>Early outbreak detection</li>
                  <li>Resource optimization</li>
                </ul>
              </div>

              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <UsersIcon color="#ec4899" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>Staff Efficiency</h3>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.5', margin: 0 }}>
                  Reduce administrative burdens by 80%. Voice-activated clinical summaries focus your attention on patient welfare.
                </p>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <li>Automated patient files</li>
                  <li>Faster patient processing</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Partner Badges */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', padding: '2rem 0', display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🏥 WHO Partner</span>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🔒 ISO 27001</span>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🛡️ HIPAA Compliant</span>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📡 NHS Connect</span>
          </div>

          {/* Stats section */}
          <div style={{ padding: '5rem 3rem', display: 'flex', gap: '4rem', alignItems: 'center', flexWrap: 'wrap', maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#3b82f6', textTransform: 'uppercase' }}>Clinical Analytics</span>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: '0.5rem 0 1rem 0' }}>Global Insight, Local Care</h2>
              <p style={{ color: '#94a3b8', lineHeight: '1.6', fontSize: '0.95rem' }}>
                By connecting rural clinics to decentralized AI, we ensure that every village receives professional-grade diagnostic assistance and real-time medical logistics support.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', flex: 1, minWidth: '300px' }}>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '2rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: '800', color: '#3b82f6' }}>99.8%</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600', marginTop: '0.5rem' }}>Speech Recognition Accuracy</div>
              </div>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '2rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: '800', color: '#10b981' }}>24/7</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600', marginTop: '0.5rem' }}>Decision Support Ready</div>
              </div>
            </div>
          </div>

          {/* CTA Box */}
          <div style={{ padding: '6rem 3rem', backgroundColor: '#090f1e' }}>
            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: 0 }}>Ready to start your shift?</h2>
              <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
                Activate your clinical dashboard and begin ambient recordings to streamline your patient logs.
              </p>
              <button onClick={() => setActivePage('login')} style={{ backgroundColor: '#ffffff', color: '#070d18', border: 'none', padding: '0.75rem 2rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Go to Staff Login <ArrowRight style={{ width: '16px', height: '16px' }} />
              </button>
            </div>
          </div>

          {/* Footer */}
          <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', padding: '2.5rem 3rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', color: '#64748b' }}>
            <div>
              <span style={{ fontWeight: '700', color: '#ffffff' }}>ArogyaSethu</span>
              <p style={{ marginTop: '0.25rem' }}>© 2026 ArogyaSethu. All rights reserved. Clinical Grade Precision.</p>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <span style={{ cursor: 'pointer' }} onClick={() => openInfoModal('Privacy Protocol', 'Medical data is encrypted end-to-end and HIPAA-compliant. No patient identifiers are stored without authorization.')}>Privacy Protocol</span>
              <span style={{ cursor: 'pointer' }} onClick={() => openInfoModal('Technical Support', 'Reach out to support@arogyasethu.org for help with audio drivers or data syncing.')}>Technical Support</span>
              <span style={{ cursor: 'pointer' }} onClick={() => openInfoModal('Audit Logs', 'Every clinical record operation is audited in compliance with health safety protocols.')}>Audit Logs</span>
            </div>
          </footer>
        </div>
      )}

      {/* ─────────────────── SCREEN 2: LANDING PAGE — HUMAN CONNECTION ─────────────────── */}
      {activePage === 'human_centered' && (
        <div style={{ backgroundColor: '#f8fafc', color: '#0f172a', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {renderNavBar()}

          {/* Hero section */}
          <div style={{ padding: '6rem 3rem', display: 'flex', gap: '4rem', alignItems: 'center', flexWrap: 'wrap', maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ flex: 1.2, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#0058be', textTransform: 'uppercase' }}>
                Human-Centered Care
              </span>
              <h1 style={{ fontSize: '2.75rem', fontWeight: '800', lineHeight: '1.15', margin: 0, letterSpacing: '-0.02em', color: '#0f172a' }}>
                Healthcare that hears the heart of every story.
              </h1>
              <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: '1.6', margin: 0 }}>
                We believe digital assistance should never get between a health worker and a patient. That's why we build tools focused on natural human interaction.
              </p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button onClick={() => setActivePage('login')} style={{ backgroundColor: '#0058be', color: '#ffffff', border: 'none', padding: '0.75rem 1.75rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '700' }}>
                  Discover Our Mission
                </button>
                <button onClick={() => openInfoModal('Our Team', 'Our medical tech platform is built in partnership with rural community doctors and ASHA workers across India.')} style={{ backgroundColor: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', padding: '0.75rem 1.75rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '600' }}>
                  Meet the Team
                </button>
              </div>
            </div>
            
            {/* Tablet Image from Stitch */}
            <div style={{ flex: 1, minWidth: '320px', position: 'relative' }}>
              <img 
                src="https://lh3.googleusercontent.com/aida/AP1WRLvwDIIIO2Lks8ym_-yUFHocVZ3qDvN_WIuDOC3AiwHbG10znrN9UHCU6MXmRFB2ACmhpizd7qfW0n8SiHzWTmR7e0c3W8JGZSuLX_mrjtksv51WqKq1eM-keWwIba6pOzilQCOGg3XUckbAF0x1XFpK_YbU_zZL0ukeYJD7TBffTuM8SGKvH7pMri1tfV_cu2BsOquBgm_lShxykRA7fYhCnLjCiFXkIg4wkdUKLVl7MJyWZVRe_qwFH30"
                alt="Healthcare workers looking at tablet"
                style={{ width: '100%', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
              />
            </div>
          </div>

          {/* Cards for human connection */}
          <div style={{ padding: '4rem 3rem', display: 'flex', flexDirection: 'column', gap: '2.5rem', maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0058be', textTransform: 'uppercase' }}>Human Connection</span>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: '0.5rem 0 0 0', letterSpacing: '-0.02em', color: '#0f172a' }}>Tools built for human connection</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                <Heart style={{ width: '2rem', height: '2rem', color: '#ef4444' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Patient-Centric Listening</h3>
                <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                  Careful algorithms understand the flow of clinical conversation, picking up symptoms and prescriptions without disturbing the dialogue.
                </p>
              </div>

              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                <Globe style={{ width: '2rem', height: '2rem', color: '#0058be' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Community Insights</h3>
                <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                  Generate high-fidelity analytics on local wellness trends, helping local health centers coordinate drug stocks.
                </p>
              </div>

              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                <Briefcase style={{ width: '2rem', height: '2rem', color: '#f59e0b' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>Relieved Workflows</h3>
                <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                  Spend less time drafting clinical summary reports and referral documents. Let AI automate the records, leaving more time for care.
                </p>
              </div>
            </div>
          </div>

          {/* CTA box */}
          <div style={{ padding: '6rem 3rem', backgroundColor: '#f1f5f9', textAlign: 'center' }}>
            <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: 0, color: '#0f172a' }}>Ready to refocus on your patients?</h2>
              <p style={{ color: '#475569', fontSize: '0.95rem' }}>
                Join the network of rural clinical practitioners who are reclaimimg their time and energy.
              </p>
              <button onClick={() => setActivePage('login')} style={{ backgroundColor: '#0058be', color: '#ffffff', border: 'none', padding: '0.75rem 2rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Go to Provider Login <ArrowRight style={{ width: '16px', height: '16px' }} />
              </button>
            </div>
          </div>

          {/* Footer */}
          <footer style={{ borderTop: '1px solid #cbd5e1', padding: '2.5rem 3rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', color: '#64748b' }}>
            <div>
              <span style={{ fontWeight: '700', color: '#0f172a' }}>ArogyaSethu</span>
              <p style={{ marginTop: '0.25rem' }}>© 2026 ArogyaSethu. All rights reserved. Clinical Grade Precision.</p>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <span style={{ cursor: 'pointer' }} onClick={() => openInfoModal('Security Protocol', 'Every communication is encrypted, logged and audited.')}>Security Protocol</span>
              <span style={{ cursor: 'pointer' }} onClick={() => openInfoModal('Help Desk', 'Reach out to support@arogyasethu.org for help with logging in.')}>Help Desk</span>
            </div>
          </footer>
        </div>
      )}

      {/* ─────────────────── SCREEN 3: LOGIN PORTAL (SPLIT SCREEN) ─────────────────── */}
      {activePage === 'login' && (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'row',
          backgroundColor: '#0c1527',
          fontFamily: "'Inter', sans-serif",
          width: '100%',
        }}>
          
          {/* BACK TO MARKETING BUTTON (Floating overlay) */}
          <button
            onClick={() => setActivePage('features')}
            style={{
              position: 'absolute',
              top: '1.5rem',
              left: '1.5rem',
              zIndex: 1000,
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              borderRadius: '20px',
              padding: '0.4rem 1rem',
              fontSize: '0.75rem',
              fontWeight: '600',
              backdropFilter: 'blur(4px)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'}
          >
            <ArrowLeft style={{ width: '14px', height: '14px' }} />
            Back to Site
          </button>

          {/* THEME TOGGLE (Floating top-right overlay to switch between Staff Access & Welcome Staff) */}
          <div style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1.5rem',
            zIndex: 1000,
            display: 'flex',
            backgroundColor: '#f1f5f9',
            padding: '3px',
            borderRadius: '20px',
            border: '1px solid #cbd5e1',
          }}>
            <button
              onClick={() => setLoginTheme('staff_access')}
              style={{
                backgroundColor: loginTheme === 'staff_access' ? '#ffffff' : 'transparent',
                color: '#0f172a',
                border: 'none',
                borderRadius: '16px',
                padding: '0.35rem 0.85rem',
                fontSize: '0.72rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: loginTheme === 'staff_access' ? '0 2px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              Theme: Staff Access
            </button>
            <button
              onClick={() => setLoginTheme('welcome_staff')}
              style={{
                backgroundColor: loginTheme === 'welcome_staff' ? '#0058be' : 'transparent',
                color: loginTheme === 'welcome_staff' ? '#ffffff' : '#64748b',
                border: 'none',
                borderRadius: '16px',
                padding: '0.35rem 0.85rem',
                fontSize: '0.72rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: loginTheme === 'welcome_staff' ? '0 2px 4px rgba(0,58,190,0.2)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              Theme: Welcome
            </button>
          </div>

          {/* LEFT SIDE PANEL — SWITCHES DEPENDING ON ACTIVE THEME */}
          {loginTheme === 'staff_access' ? (
            /* Theme A: Staff Access (Obsidian dark glowing layout with cards) */
            <div style={{
              width: '55%',
              background: 'radial-gradient(circle at 35% 55%, #1e355e 0%, #070d18 90%)',
              padding: '6rem 4.5rem 5rem 4.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              boxSizing: 'border-box',
            }}>
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
                pointerEvents: 'none',
              }} />

              <div />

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

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <div 
                    onClick={() => openInfoModal('Clinical Grade Precision', 'Our system guarantees highly accurate medical transcription and clinical summaries tuned for rural diagnostic scenarios.')}
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid rgba(255, 255, 255, 0.07)',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      width: '210px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <BarChart2 style={{ width: '1.25rem', height: '1.25rem', color: '#3b82f6' }} />
                    <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                      Clinical Grade Precision
                    </span>
                  </div>

                  <div 
                    onClick={() => openInfoModal('Audit-Ready Compliance', 'HIPAA, ISO 27001, and local healthcare database integration built-in. Full transaction logging keeps records verified.')}
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid rgba(255, 255, 255, 0.07)',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      width: '210px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Shield style={{ width: '1.25rem', height: '1.25rem', color: '#10b981' }} />
                    <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                      Audit-Ready Compliance
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p style={{ fontSize: '0.72rem', color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: '700', margin: 0 }}>
                  — PROFESSIONAL MEDICAL GRADE
                </p>
                <p style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.25rem', margin: 0 }}>
                  © 2024 ArogyaSethu Healthcare Systems.
                </p>
              </div>
            </div>
          ) : (
            /* Theme B: Welcome Staff (Compassion driven by data, nurse hand image background) */
            <div style={{
              width: '55%',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '6rem 4.5rem 5rem 4.5rem',
              boxSizing: 'border-box',
              backgroundImage: 'linear-gradient(to bottom, rgba(7, 13, 24, 0.75) 0%, rgba(7, 13, 24, 0.9) 100%), url("https://lh3.googleusercontent.com/aida/AP1WRLsXio26VY6tM-jRplzj0c53BZxsQP3Ocw_QklzYUT69q1AQ-L_YiGTtsgeN2xpSYstHICLfWA48fwd2W39NtOkj9b3tXr7WQKDk_b9KICDr3IiZuU8jwAAmKRjqJF9H03wToh3QDFnGMKsT3VBQrZSXuu0sR4kFnEGI9oB5I5zz6xzg1C1B_CGKZEojydFQPVq596TkU7MdtB5zjQedMCMZlhIjNiP7A_WgkKnWz4jB5iFQn2GjzLFhaW4")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}>
              <div />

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
                    Compassion driven by data.
                  </h1>
                  <p style={{
                    fontSize: '1.05rem',
                    lineHeight: '1.6',
                    color: '#e2e8f0',
                    marginTop: '1.25rem',
                    maxWidth: '500px',
                    fontWeight: '400',
                  }}>
                    ArogyaSethu translates ambient clinical conversations into meaningful insights, letting you focus on what matters most: the patient.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <div 
                    onClick={() => openInfoModal('Human-Centric Care', 'Designed with empathy to minimize technology interference and enhance direct face-to-face clinical checkups.')}
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      width: '210px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      backdropFilter: 'blur(4px)',
                      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.55)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.4)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Heart style={{ width: '1.25rem', height: '1.25rem', color: '#f87171' }} />
                    <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                      Human-Centric Care
                    </span>
                  </div>

                  <div 
                    onClick={() => openInfoModal('Ambient Intelligence', 'Intelligent machine listening picks up symptoms, prescriptions, and quantities, updating state vectors automatically.')}
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      width: '210px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      backdropFilter: 'blur(4px)',
                      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.55)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.4)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Sparkles style={{ width: '1.25rem', height: '1.25rem', color: '#60a5fa' }} />
                    <span style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: '600' }}>
                      Ambient Intelligence
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p style={{ fontSize: '0.72rem', color: '#cbd5e1', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: '700', margin: 0 }}>
                  — AROGYASETHU HEALTHCARE ECOSYSTEM
                </p>
              </div>
            </div>
          )}

          {/* RIGHT SIDE FORM PANEL — MODIFIED SLIGHTLY FOR WELCOME STAFF THEME */}
          <div style={{
            width: '45%',
            backgroundColor: '#ffffff',
            padding: '5rem 4.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}>
            <div />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '380px', width: '100%', margin: '0 auto' }}>
              
              {/* Form Header (Icon + Titles) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {loginTheme === 'welcome_staff' ? (
                  /* stylized blue cross logo inside a circle */
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: '#eff6ff',
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0058be" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M12,5 L12,9" />
                      <path d="M12,15 L12,19" />
                      <path d="M5,12 L9,12" />
                      <path d="M15,12 L19,12" />
                    </svg>
                  </div>
                ) : (
                  /* standard cross logo */
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0058be" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12,4 L12,9" />
                    <path d="M12,15 L12,20" />
                    <path d="M4,12 L9,12" />
                    <path d="M15,12 L20,12" />
                  </svg>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                    {loginTheme === 'welcome_staff' ? 'Welcome back.' : 'Staff Access'}
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
                    {loginTheme === 'welcome_staff' 
                      ? 'Please verify your clinical credentials to begin your shift and access patient analytics.' 
                      : 'Authenticate your badge session to continue. Secure clinical access required.'
                    }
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
                      placeholder={loginTheme === 'welcome_staff' ? 'E.g. Dr. Sarah Jenkins' : 'Enter your full clinical name'}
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
                    {loginTheme === 'welcome_staff' ? 'Your Role' : 'Job Profile'}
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
                      <option value="" disabled>Select designation</option>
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
                    {loginTheme === 'welcome_staff' ? (
                      <a href="#" onClick={(e) => { e.preventDefault(); openInfoModal('Recover Badge ID', 'If you forgot your Badge ID, check your clinical dashboard configuration panel or contact your health center supervisor.'); }} style={{ fontSize: '0.75rem', fontWeight: '600', color: '#0058be' }}>
                        Lost Badge?
                      </a>
                    ) : (
                      <a href="#" onClick={(e) => { e.preventDefault(); openInfoModal('Credential Verification', 'Please enter the badge ID assigned to you by your health center admin.'); }} style={{ fontSize: '0.75rem', fontWeight: '600', color: '#0058be' }}>
                        Help?
                      </a>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <IdCard style={{
                      position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)',
                      width: '15px', height: '15px', color: '#94a3b8',
                    }} />
                    <input
                      id="login-badge"
                      type="text"
                      placeholder={loginTheme === 'welcome_staff' ? '● ● ● ● ● ●' : 'e.g. CHC-2847'}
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
                      {loginTheme === 'welcome_staff' ? 'Initializing...' : 'Verifying...'}
                    </>
                  ) : (
                    <>
                      {loginTheme === 'welcome_staff' ? 'Initialize Session' : 'Initialize Shift Session'}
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
                  {loginTheme === 'welcome_staff' ? 'Secure Server' : 'System Operational'}
                  <span style={{ color: '#94a3b8' }}>v4.2.0-LTS</span>
                </span>
                <a href="#" onClick={(e) => { e.preventDefault(); openInfoModal('Clinical Support', 'Contact us at help@arogyasethu.gov or dial 104 clinical hotline.'); }} style={{ fontSize: '0.75rem', color: '#64748b', textDecoration: 'underline' }}>
                  {loginTheme === 'welcome_staff' ? 'System Status' : 'Clinical Support'}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
                <a href="#" onClick={(e) => { e.preventDefault(); openInfoModal('Privacy Protocol', 'This software is governed by medical HIPAA standards. Data is encrypted and securely saved.'); }} style={{ color: '#94a3b8' }}>
                  {loginTheme === 'welcome_staff' ? 'Security Protocol' : 'Privacy Protocol'}
                </a>
                <a href="#" onClick={(e) => { e.preventDefault(); openInfoModal('Audit Logs', 'A log of all actions is recorded for transparency and compliance reporting.'); }} style={{ color: '#94a3b8' }}>
                  {loginTheme === 'welcome_staff' ? 'Help Desk' : 'Audit Logs'}
                </a>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

// Inline feature icon helpers
function MicWaveIcon({ color }) {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
      <line x1="12" x2="12" y1="19" y2="22"/>
    </svg>
  );
}

function UsersIcon({ color }) {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}
