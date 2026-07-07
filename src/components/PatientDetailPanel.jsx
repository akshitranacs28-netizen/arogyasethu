import React, { useState } from 'react';
import { X, FileText, CheckCircle, HeartPulse, Send, AlertTriangle } from 'lucide-react';

export default function PatientDetailPanel({ patient, onClose }) {
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [referralReason, setReferralReason] = useState('Requires advanced secondary care diagnosis and lab work.');
  const [customNote, setCustomNote] = useState('');
  const [referralLetter, setReferralLetter] = useState('');

  if (!patient) return null;

  // Generate Referral Letter Text
  const handleGenerateReferral = () => {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const letter = `ArogyaSethu Rural Health Network
Clinical Referral Letter
Date: ${today}

To: Chief Medical Officer / General Hospital Department

Patient Demographics:
- Name: ${patient.name}
- Age: ${patient.age !== null ? `${patient.age} Years` : 'Unspecified'}
- Gender: ${patient.gender || 'Unspecified'}
- Clinical Severity: ${patient.severity || 'Low'}

Clinical Summary:
The patient presented today with symptoms including: ${patient.symptoms?.join(', ') || 'None reported'}.
Likely Clinical Diagnosis: ${patient.diagnosis || 'Undetermined'}
Initial Treatment Administered: ${patient.treatment || 'No clinical treatment recorded'}

Reason for Referral:
${referralReason}
${customNote ? `\nAdditional Clinical Notes:\n${customNote}` : ''}

Please evaluate the patient for further diagnostic validation and admission if necessary.

Regards,
Community Healthcare Provider (ArogyaSethu Platform)`;

    setReferralLetter(letter);
    setShowReferralModal(true);
  };

  return (
    <div className="side-panel" id="patient-details-side-panel">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HeartPulse style={{ width: '1.25rem', height: '1.25rem', color: 'var(--primary)' }} />
          <h3>Patient Clinical Chart</h3>
        </div>
        <button
          id="close-panel-btn"
          className="btn-ghost"
          onClick={onClose}
          style={{ padding: '0.25rem', borderRadius: '50%' }}
        >
          <X style={{ width: '1.25rem', height: '1.25rem' }} />
        </button>
      </div>

      <div className="panel-body">
        {/* Patient Name & Demographics Card */}
        <div className="panel-section">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{patient.name}</h2>
          <div className="panel-meta-grid">
            <div className="panel-meta-item">
              <span className="panel-meta-label">Age</span>
              <span className="panel-meta-value">{patient.age !== null ? `${patient.age} yrs` : 'N/A'}</span>
            </div>
            <div className="panel-meta-item">
              <span className="panel-meta-label">Gender</span>
              <span className="panel-meta-value">{patient.gender || 'N/A'}</span>
            </div>
            <div className="panel-meta-item">
              <span className="panel-meta-label">Severity</span>
              <span className="panel-meta-value">
                <span className={`badge badge-${(patient.severity || 'low').toLowerCase()}`}>
                  {patient.severity || 'Low'}
                </span>
              </span>
            </div>
            <div className="panel-meta-item">
              <span className="panel-meta-label">Diagnosis</span>
              <span className="panel-meta-value">{patient.diagnosis || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Symptoms */}
        <div className="panel-section">
          <span className="form-label">Reported Symptoms</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.25rem' }}>
            {patient.symptoms && patient.symptoms.length > 0 ? (
              patient.symptoms.map((symptom, idx) => (
                <span
                  key={idx}
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    border: '1px solid var(--border-color)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8125rem',
                  }}
                >
                  {symptom}
                </span>
              ))
            ) : (
              <span className="text-muted" style={{ fontStyle: 'italic' }}>No symptoms listed.</span>
            )}
          </div>
        </div>

        {/* Treatment & Prescription Plan */}
        <div className="panel-section">
          <span className="form-label">Clinical Treatment Plan</span>
          <div
            style={{
              backgroundColor: 'var(--bg-page)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              marginTop: '0.25rem',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <p style={{ fontWeight: '500' }}>{patient.treatment || 'No prescription recorded.'}</p>
          </div>
        </div>

        {/* Clinical Advisory Warnings */}
        {patient.severity === 'High' && (
          <div
            style={{
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger-text)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-start',
            }}
          >
            <AlertTriangle style={{ width: '1.25rem', height: '1.25rem', flexShrink: 0, marginTop: '0.125rem' }} />
            <div>
              <p style={{ fontWeight: '700', fontSize: '0.8125rem' }}>High Clinical Risk Alert</p>
              <p style={{ fontSize: '0.75rem', marginTop: '0.125rem' }}>
                This patient displays critical symptoms. Please ensure immediate clinical follow-up or refer to a secondary care hospital.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="panel-footer">
        <button
          id="generate-referral-btn"
          className="btn-secondary"
          style={{ flex: 1 }}
          onClick={handleGenerateReferral}
        >
          <FileText style={{ width: '1rem', height: '1rem' }} />
          Refer Patient
        </button>
        <button
          id="mark-followed-up-btn"
          className="btn-primary"
          style={{ flex: 1 }}
          onClick={() => {
            alert(`Logged: Treatment protocol followed up for ${patient.name}.`);
          }}
        >
          <CheckCircle style={{ width: '1rem', height: '1rem' }} />
          Follow Up
        </button>
      </div>

      {/* Referral Letter Modal Overlay */}
      {showReferralModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(9, 9, 11, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '600px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Generate Referral Document</h3>
              <button
                id="close-referral-modal-btn"
                className="btn-ghost"
                onClick={() => setShowReferralModal(false)}
                style={{ padding: '0.25rem', borderRadius: '50%' }}
              >
                <X style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="referral-reason-input">Reason for Referral</label>
              <input
                id="referral-reason-input"
                type="text"
                className="form-input"
                value={referralReason}
                onChange={(e) => setReferralReason(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="referral-notes-input">Additional Practitioner Notes</label>
              <textarea
                id="referral-notes-input"
                className="transcript-area"
                style={{ minHeight: '60px' }}
                placeholder="E.g. Fever spikes, malaria test kit results included..."
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
              />
            </div>

            <button
              id="build-referral-text-btn"
              className="btn-primary"
              onClick={() => {
                // Regenerate letter text with updated fields
                const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                const letter = `ArogyaSethu Rural Health Network
Clinical Referral Letter
Date: ${today}

To: Chief Medical Officer / General Hospital Department

Patient Demographics:
- Name: ${patient.name}
- Age: ${patient.age !== null ? `${patient.age} Years` : 'Unspecified'}
- Gender: ${patient.gender || 'Unspecified'}
- Clinical Severity: ${patient.severity || 'Low'}

Clinical Summary:
The patient presented today with symptoms including: ${patient.symptoms?.join(', ') || 'None reported'}.
Likely Clinical Diagnosis: ${patient.diagnosis || 'Undetermined'}
Initial Treatment Administered: ${patient.treatment || 'No clinical treatment recorded'}

Reason for Referral:
${referralReason}
${customNote ? `\nAdditional Clinical Notes:\n${customNote}` : ''}

Please evaluate the patient for further diagnostic validation and admission if necessary.

Regards,
Community Healthcare Provider (ArogyaSethu Platform)`;
                setReferralLetter(letter);
              }}
            >
              Update Document Draft
            </button>

            {referralLetter && (
              <div className="form-group" style={{ marginTop: '0.5rem' }}>
                <label className="form-label">Referral Draft Preview</label>
                <textarea
                  className="transcript-area text-mono"
                  style={{ minHeight: '200px', fontSize: '0.8125rem', backgroundColor: 'var(--bg-page)' }}
                  value={referralLetter}
                  readOnly
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button className="btn-secondary" onClick={() => setShowReferralModal(false)}>
                Cancel
              </button>
              <button
                id="print-referral-btn"
                className="btn-primary"
                onClick={() => {
                  alert('Referral Document copied to Clipboard and submitted to patient records.');
                  navigator.clipboard.writeText(referralLetter);
                  setShowReferralModal(false);
                }}
              >
                <Send style={{ width: '1rem', height: '1rem' }} />
                Copy & Dispatch Referral
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
