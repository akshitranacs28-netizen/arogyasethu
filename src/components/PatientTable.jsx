import React, { useState } from 'react';
import { Search, Filter, ArrowRight } from 'lucide-react';

export default function PatientTable({ patients = [], selectedPatient = null, onSelectPatient }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');

  // Filter logic
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (patient.diagnosis && patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesSeverity =
      severityFilter === 'All' || patient.severity === severityFilter;
    
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem' }} id="patient-logs-table-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Patient Logs & Clinical Summaries</h2>
          <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.825rem' }}>
            Click on any patient row to view full diagnostic logs and generate medical documents.
          </p>
        </div>

        {/* Filters and search */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', width: '100%', maxWidth: '500px' }}>
          {/* Search box */}
          <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
            <Search
              style={{
                position: 'absolute',
                left: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '1rem',
                height: '1rem',
                color: 'var(--text-muted)',
              }}
            />
            <input
              id="patient-search-input"
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.5rem', height: '40px', borderRadius: '10px', fontSize: '0.85rem', border: '1.5px solid var(--border-color)', transition: 'all 0.2s' }}
              placeholder="Search name/diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter dropdown */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter style={{ width: '1rem', height: '1rem', color: 'var(--text-muted)' }} />
            <select
              id="severity-filter-select"
              className="form-input"
              style={{ height: '40px', paddingRight: '1.5rem', width: '140px', borderRadius: '10px', fontSize: '0.85rem', border: '1.5px solid var(--border-color)', cursor: 'pointer' }}
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="All">All Severities</option>
              <option value="High">High Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="Low">Low Severity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-container" style={{ border: '1.5px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
        {filteredPatients.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No clinical patient records found. Use the speech recorder to process clinical logs.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ padding: '0.875rem 1rem' }}>Patient Name</th>
                <th style={{ padding: '0.875rem 1rem' }}>Age / Gender</th>
                <th style={{ padding: '0.875rem 1rem' }}>Symptoms</th>
                <th style={{ padding: '0.875rem 1rem' }}>Diagnosis</th>
                <th style={{ padding: '0.875rem 1rem' }}>Treatment / Prescriptions</th>
                <th style={{ padding: '0.875rem 1rem' }}>Severity</th>
                <th style={{ width: '50px', padding: '0.875rem 1rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient, index) => {
                const isSelected = selectedPatient && selectedPatient.name === patient.name;
                const rowClass = isSelected ? 'selected' : '';
                return (
                  <tr
                    key={index}
                    onClick={() => onSelectPatient(patient)}
                    className={rowClass}
                    style={{
                      backgroundColor: isSelected ? 'var(--primary-bg)' : 'transparent',
                      transition: 'all 0.2s ease',
                      borderLeft: isSelected ? '4px solid var(--primary)' : '4px solid transparent'
                    }}
                  >
                    <td style={{ fontWeight: '700', color: 'var(--text-primary)', padding: '1rem' }}>{patient.name}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        backgroundColor: 'var(--bg-page)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)'
                      }}>
                        {patient.age !== null ? `${patient.age}y` : 'N/A'} · {patient.gender || 'N/A'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {patient.symptoms && patient.symptoms.map((s, si) => (
                          <span
                            key={si}
                            style={{
                              fontSize: '0.72rem',
                              backgroundColor: 'rgba(37, 99, 235, 0.06)',
                              color: 'var(--primary)',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '6px',
                              fontWeight: '600',
                              border: '1px solid var(--primary-border)',
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontStyle: 'italic', fontWeight: '500', padding: '1rem' }}>{patient.diagnosis || 'Pending Investigation'}</td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          maxWidth: '240px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)'
                        }}
                        title={patient.treatment}
                      >
                        {patient.treatment}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge badge-${(patient.severity || 'low').toLowerCase()}`} style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {patient.severity || 'Low'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <ArrowRight
                        style={{
                          width: '1.125rem',
                          height: '1.125rem',
                          color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                          transform: isSelected ? 'translateX(4px)' : 'none',
                          transition: 'transform 0.2s',
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
