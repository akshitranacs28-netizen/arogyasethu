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
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem' }} id="patient-logs-table-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Patient Logs & Clinical Summaries</h2>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>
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
                left: '0.75rem',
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
              style={{ paddingLeft: '2.25rem', height: '38px', borderRadius: 'var(--radius-sm)' }}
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
              style={{ height: '38px', paddingRight: '1.5rem', width: '130px', borderRadius: 'var(--radius-sm)' }}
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
      <div className="table-container">
        {filteredPatients.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No clinical patient records found. Use the speech recorder to process clinical logs.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Age / Gender</th>
                <th>Symptoms</th>
                <th>Diagnosis</th>
                <th>Treatment / Prescriptions</th>
                <th>Severity</th>
                <th style={{ width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient, index) => {
                const isSelected = selectedPatient && selectedPatient.name === patient.name;
                return (
                  <tr
                    key={index}
                    onClick={() => onSelectPatient(patient)}
                    className={isSelected ? 'selected' : ''}
                  >
                    <td style={{ fontWeight: '600' }}>{patient.name}</td>
                    <td>
                      {patient.age !== null ? `${patient.age}y` : 'N/A'} /{' '}
                      {patient.gender || 'N/A'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {patient.symptoms && patient.symptoms.map((s, si) => (
                          <span
                            key={si}
                            style={{
                              fontSize: '0.75rem',
                              backgroundColor: 'var(--bg-page)',
                              padding: '0.125rem 0.375rem',
                              borderRadius: '4px',
                              border: '1px solid var(--border-color)',
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontStyle: 'italic' }}>{patient.diagnosis || 'Pending Investigation'}</td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          maxWidth: '240px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={patient.treatment}
                      >
                        {patient.treatment}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${(patient.severity || 'low').toLowerCase()}`}>
                        {patient.severity || 'Low'}
                      </span>
                    </td>
                    <td>
                      <ArrowRight
                        style={{
                          width: '1rem',
                          height: '1rem',
                          color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                          transform: isSelected ? 'translateX(3px)' : 'none',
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
