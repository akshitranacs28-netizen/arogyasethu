import React, { useState, useMemo } from 'react';
import { LineChart, Line, Grid, YAxis, XAxis, ChartMarkers, ChartTooltip } from '@bklitui/ui/charts';
import { useActiveMarkers } from './charts/useActiveMarkers';
import { Activity, ShieldAlert, Package, Pill } from 'lucide-react';

export default function Visualizations({ patients = [], inventory = [] }) {
  const [range, setRange] = useState('7d'); // '7d' | '30d' | '90d'

  const todayCount = patients.length;
  const todayCritical = patients.filter(p => p.severity === 'High').length;

  // Generate 90 days of realistic historical patient/critical cases data
  const fullData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    for (let i = 90; i >= 1; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      // Clinical logic: weekly spikes (more patients on Monday and Thursday) + sinus seasonal rise + noise
      const dayOfWeek = date.getDay();
      const baseVal = 10;
      const daySpike = (dayOfWeek === 1 || dayOfWeek === 4) ? 6 : (dayOfWeek === 0) ? -5 : 0;
      const seasonalTrend = Math.sin(i / 8) * 3;
      const randomNoise = Math.round((Math.random() - 0.5) * 4);
      
      const dayPatients = Math.max(3, Math.round(baseVal + daySpike + seasonalTrend + randomNoise));
      const dayCritical = Math.max(0, Math.min(dayPatients - 2, Math.round(dayPatients * 0.15 + (Math.random() - 0.5) * 1.5)));

      data.push({
        date,
        patients: dayPatients,
        critical: dayCritical
      });
    }

    // Append today's dynamic live data as the final point
    data.push({
      date: today,
      patients: todayCount,
      critical: todayCritical
    });

    return data;
  }, [todayCount, todayCritical]);

  // Filter historical data based on selected range
  const filteredData = useMemo(() => {
    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const days = daysMap[range] || 7;
    
    // Slice data from the end
    const sliced = fullData.slice(-days);
    
    // If range is 7d, represent items as short day names (e.g. 'Mon', 'Tue') for readability,
    // otherwise use actual Date objects which the XAxis formats automatically.
    if (range === '7d') {
      const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return sliced.map((item, idx) => {
        if (idx === sliced.length - 1) return { ...item, dayName: 'Today' };
        return {
          ...item,
          dayName: weekdays[item.date.getDay()]
        };
      });
    }
    
    return sliced;
  }, [fullData, range]);

  // Map markers to specific date objects corresponding to Wednesday and Friday of this week
  const clinicMarkers = useMemo(() => {
    const today = new Date();
    
    // Previous Wednesday
    const wedDate = new Date(today);
    wedDate.setDate(today.getDate() - ((today.getDay() + 4) % 7));
    
    // Previous Friday
    const friDate = new Date(today);
    friDate.setDate(today.getDate() - ((today.getDay() + 2) % 7));

    // For 7d, markers look up string keys like 'Wed' or 'Fri'. For 30d/90d, they match Date objects.
    const wedKey = range === '7d' ? 'Wed' : wedDate;
    const friKey = range === '7d' ? 'Fri' : friDate;

    return [
      {
        date: wedKey,
        icon: '💉',
        title: 'Immunization Campaign',
        description: 'Delivered polio vaccinations to 15 pediatric patients.',
        color: 'var(--primary)'
      },
      {
        date: friKey,
        icon: '⚠️',
        title: 'Epidemiological Alert',
        description: 'Malaria case threshold exceeded in Sector 3.',
        color: 'var(--danger)'
      }
    ];
  }, [range]);

  // Custom tool-tip row renderer for active marker summaries
  function ActiveMarkerAdvisory() {
    const active = useActiveMarkers(clinicMarkers);
    if (active.length === 0) return null;
    return (
      <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
        {active.map((m, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
            <span style={{ fontWeight: '700', color: m.color, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span>{m.icon}</span> {m.title}
            </span>
            <span className="text-secondary" style={{ fontSize: '0.7rem', lineHeight: '1.2' }}>{m.description}</span>
          </div>
        ))}
      </div>
    );
  }

  // Symptoms counts calculation
  const symptomCounts = {};
  patients.forEach(p => {
    if (p.symptoms) {
      p.symptoms.forEach(s => {
        const cleaned = s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
        symptomCounts[cleaned] = (symptomCounts[cleaned] || 0) + 1;
      });
    }
  });

  const symptomsList = Object.entries(symptomCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const totalSymptoms = symptomsList.reduce((sum, item) => sum + item.value, 0);
  const sectorColors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Most-used medicines — sort inventory by quantityUsed descending
  const medicinesList = [...inventory]
    .filter(i => i.quantityUsed > 0)
    .sort((a, b) => b.quantityUsed - a.quantityUsed);
  const totalDoses = medicinesList.reduce((sum, i) => sum + i.quantityUsed, 0);

  // Stock ratios
  const maxStockMap = {
    'Paracetamol 500mg': 50,
    'Malaria RDT Kits': 25,
    'Iron & Folic Acid Tabs': 150,
    'Amoxicillin Syrup (125mg/5ml)': 20
  };

  return (
    <div className="charts-grid" id="analytics-charts-grid">
      {/* 1. Composable Line Chart for Clinical Intake Trends */}
      <div className="card" style={{ gridColumn: 'span 2' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary)' }} />
              Weekly Clinic Workload & Critical Cases
            </h3>
            <p className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.125rem' }}>
              Select date ranges below. Hover points to view stats and clinical annotations.
            </p>
          </div>
          
          {/* Segmented Controls for Range Selector */}
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'flex',
                backgroundColor: 'var(--bg-page)',
                padding: '3px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)'
              }}
            >
              {['7d', '30d', '90d'].map((r) => {
                const active = range === r;
                return (
                  <button
                    key={r}
                    id={`range-${r}-btn`}
                    style={{
                      padding: '0.25rem 0.75rem',
                      fontSize: '0.75rem',
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                      color: active ? 'var(--primary)' : 'var(--text-secondary)',
                      boxShadow: active ? 'var(--shadow-sm)' : 'none',
                      fontWeight: active ? '600' : 'normal',
                      cursor: 'pointer'
                    }}
                    onClick={() => setRange(r)}
                  >
                    {r.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                <span style={{ width: '12px', height: '3px', backgroundColor: 'var(--primary)', borderRadius: '2px' }} />
                Total Patients
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                <span style={{ width: '12px', height: '3px', backgroundColor: 'var(--danger)', borderRadius: '2px' }} />
                Critical Cases
              </span>
            </div>
          </div>
        </div>

        <div className="chart-container" style={{ height: '320px' }}>
          <LineChart
            data={filteredData}
            xDataKey={range === '7d' ? 'dayName' : 'date'}
            aspectRatio="3.2 / 1"
          >
            <Grid horizontal />
            <YAxis showLeft showRight />
            <Line
              dataKey="patients"
              stroke="var(--primary)"
              strokeWidth={3}
              dashFromIndex={range === '7d' ? 5 : filteredData.length - 2}
              dashArray="6,4"
            />
            <Line
              dataKey="critical"
              stroke="var(--danger)"
              strokeWidth={2.5}
              dashFromIndex={range === '7d' ? 5 : filteredData.length - 2}
              dashArray="6,4"
            />
            <ChartMarkers items={clinicMarkers} size={24} />
            <XAxis />
            <ChartTooltip>
              <ActiveMarkerAdvisory />
            </ChartTooltip>
          </LineChart>
        </div>
      </div>

      {/* 2. Most Used Medicines — SVG Doughnut */}
      <div className="card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Pill style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary)' }} />
          Most Used Medicines
        </h3>

        {medicinesList.length === 0 ? (
          <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            No medicines used today.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
            {/* SVG Doughnut */}
            <svg width="130" height="130" viewBox="0 0 140 140" style={{ overflow: 'visible', flexShrink: 0 }}>
              <circle cx="70" cy="70" r="45" fill="none" stroke="var(--border-color)" strokeWidth="16" />
              {(() => {
                let accumulatedPercent = 0;
                const circumference = 2 * Math.PI * 45;
                return medicinesList.map((item, idx) => {
                  const percent = item.quantityUsed / totalDoses;
                  const strokeDash = percent * circumference;
                  const strokeOffset = circumference - (accumulatedPercent * circumference);
                  accumulatedPercent += percent;
                  const color = sectorColors[idx % sectorColors.length];
                  return (
                    <circle
                      key={idx}
                      cx="70" cy="70" r="45"
                      fill="none"
                      stroke={color}
                      strokeWidth="16"
                      strokeDasharray={`${strokeDash} ${circumference}`}
                      strokeDashoffset={strokeOffset}
                      transform="rotate(-90 70 70)"
                      style={{ transition: 'stroke-dasharray 0.4s ease', transformOrigin: 'center' }}
                      title={`${item.item}: ${item.quantityUsed} used`}
                    />
                  );
                });
              })()}
              {/* Center — total doses */}
              <text x="70" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="800">
                {totalDoses}
              </text>
              <text x="70" y="80" textAnchor="middle" fill="var(--text-secondary)" fontSize="8" fontWeight="600" letterSpacing="0.05em">
                DOSES
              </text>
            </svg>

            {/* Legend list — full width below the chart */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {medicinesList.slice(0, 5).map((item, idx) => {
                const color = sectorColors[idx % sectorColors.length];
                const pct = Math.round((item.quantityUsed / totalDoses) * 100);
                const shortName = item.item.length > 24 ? item.item.slice(0, 22) + '…' : item.item;
                return (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
                      <span style={{ fontWeight: '500' }}>{shortName}</span>
                    </div>
                    <span style={{ fontWeight: '700', color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
                      {item.quantityUsed} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>

          </div>
        )}
      </div>

      {/* 4. Supply Balance Ratio */}
      <div className="card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Package style={{ width: '1.125rem', height: '1.125rem', color: 'var(--success)' }} />
          Medical Supply Allocation
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center', height: '220px' }}>
          {inventory.map((item, idx) => {
            const maxVal = maxStockMap[item.item] || 50;
            const remaining = Math.max(0, maxVal - item.quantityUsed);
            const total = maxVal;
            const remPct = Math.round((remaining / total) * 100);
            const usedPct = Math.round((item.quantityUsed / total) * 100);

            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600' }}>
                  <span>{item.item}</span>
                  <span className="text-secondary">
                    Stock: <strong className="text-primary">{remaining}</strong> / {total} units
                  </span>
                </div>
                
                {/* Double segment track */}
                <div style={{ height: '12px', width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                  {/* Remaining Stock Segment */}
                  <div
                    style={{
                      width: `${remPct}%`,
                      backgroundColor: 'var(--success)',
                      height: '100%',
                      transition: 'width 0.4s ease'
                    }}
                    title={`Remaining Stock: ${remaining}`}
                  />
                  {/* Used Stock Segment */}
                  <div
                    style={{
                      width: `${usedPct}%`,
                      backgroundColor: 'var(--warning)',
                      height: '100%',
                      transition: 'width 0.4s ease'
                    }}
                    title={`Used Today: ${item.quantityUsed}`}
                  />
                </div>
              </div>
            );
          })}
          
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--success)', borderRadius: '2px' }} />
              Stock Remaining
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--warning)', borderRadius: '2px' }} />
              Used Today
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
