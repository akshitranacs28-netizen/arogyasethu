import React, { useState, useEffect } from 'react';
import { HeartPulse, Key, Settings, Sparkles, Database, Check, LogOut } from 'lucide-react';
import ThemeToggle from './components/ThemeToggle';
import AudioRecorder from './components/AudioRecorder';
import DashboardMetrics from './components/DashboardMetrics';
import PatientTable from './components/PatientTable';
import PatientDetailPanel from './components/PatientDetailPanel';
import InventoryTracker from './components/InventoryTracker';
import Visualizations from './components/Visualizations';
import LoginPage from './components/LoginPage';
import { saveStaffSession, savePatients, saveInventory, saveInsights, loadTodayPatients, loadTodayInventory, loadTodayInsights, subscribeToLiveMetrics } from './services/db';

// Baseline clinical data loaded on initial start
const BASELINE_PATIENTS = [
  {
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'Male',
    symptoms: ['High fever', 'Severe chills', 'Joint pain', 'Headache'],
    diagnosis: 'Malaria (Confirmed)',
    treatment: 'Artesunate-mefloquine (ACT course), Paracetamol 500mg for fever.',
    severity: 'High'
  },
  {
    name: 'Sunita Sharma',
    age: 28,
    gender: 'Female',
    symptoms: ['Mild backache', 'Third trimester checkup'],
    diagnosis: 'Antenatal Checkup (Routine)',
    treatment: 'Iron and Folic Acid supplements, advised rest and dietary calcium.',
    severity: 'Low'
  }
];

const BASELINE_INVENTORY = [
  { item: 'Paracetamol 500mg', quantityUsed: 12, restockNeeded: true, status: 'Low' },
  { item: 'Malaria RDT Kits', quantityUsed: 5, restockNeeded: true, status: 'Low' },
  { item: 'Iron & Folic Acid Tabs', quantityUsed: 30, restockNeeded: false, status: 'Normal' },
  { item: 'Amoxicillin Syrup (125mg/5ml)', quantityUsed: 2, restockNeeded: false, status: 'Normal' }
];

export default function App() {
  const [user, setUser] = useState(null); // null = not logged in

  const [patients, setPatients] = useState(BASELINE_PATIENTS);
  const [inventory, setInventory] = useState(BASELINE_INVENTORY);
  const [insights, setInsights] = useState([
    'Increase in Malaria cases observed. Paracetamol and Malaria RDT Kits require restocking soon.'
  ]);
  
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // Gemini API Configuration
  const [apiKey, setApiKey] = useState(() => {
    return import.meta.env.VITE_GEMINI_API_KEY || '';
  });
  const [isMockMode, setIsMockMode] = useState(() => {
    // If there's no API key present, default to Mock Mode for testing
    return !import.meta.env.VITE_GEMINI_API_KEY;
  });

  const [showConfig, setShowConfig] = useState(false);

  // Auto-select first patient on launch
  useEffect(() => {
    if (patients.length > 0 && !selectedPatient) {
      setSelectedPatient(patients[0]);
    }
  }, [patients]);

  // Subscribe to live metrics from Supabase when logged in
  useEffect(() => {
    if (!user) return;

    const subscription = subscribeToLiveMetrics((newPatient) => {
      if (!newPatient) return;
      // Avoid duplication by name (case-insensitive)
      setPatients((prev) => {
        const alreadyExists = prev.some(p => p.name.toLowerCase() === newPatient.name.toLowerCase());
        if (alreadyExists) return prev;
        
        const mapped = {
          name:      newPatient.name,
          age:       newPatient.age,
          gender:    newPatient.gender,
          symptoms:  newPatient.symptoms,
          diagnosis: newPatient.diagnosis,
          treatment: newPatient.treatment,
          severity:  newPatient.severity,
        };
        return [mapped, ...prev];
      });
    });

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, [user]);

  // Handle extracted data from AudioRecorder
  const handleExtractionComplete = (extractedData) => {
    if (!extractedData) return;

    // 1. Add new patients to the list
    if (extractedData.patients && extractedData.patients.length > 0) {
      setPatients((prev) => {
        const existingNames = new Set(prev.map(p => p.name.toLowerCase()));
        const newPatients = extractedData.patients.filter(p => !existingNames.has(p.name.toLowerCase()));
        const merged = [...newPatients, ...prev];
        if (newPatients.length > 0) {
          setSelectedPatient(newPatients[0]);
          // Save to Supabase
          savePatients(newPatients, user.badge);
        }
        return merged;
      });
    }

    // 2. Accumulate/Merge inventory updates
    if (extractedData.inventory && extractedData.inventory.length > 0) {
      setInventory((prev) => {
        const updated = prev.map((prevItem) => {
          const match = extractedData.inventory.find(i => i.item.toLowerCase() === prevItem.item.toLowerCase());
          if (match) {
            return {
              ...prevItem,
              quantityUsed: prevItem.quantityUsed + match.quantityUsed,
              restockNeeded: prevItem.restockNeeded || match.restockNeeded,
              status: match.status
            };
          }
          return prevItem;
        });
        // Save merged inventory to Supabase
        saveInventory(updated, user.badge);
        return updated;
      });
    }

    // 3. Update clinical insights
    if (extractedData.insights && extractedData.insights.length > 0) {
      setInsights((prev) => [...extractedData.insights, ...prev]);
      saveInsights(extractedData.insights, user.badge);
    }
  };

  // Show login page until authenticated
  if (!user) {
    const handleLogin = async (loggedInUser) => {
      // 1. Persist staff session
      await saveStaffSession(loggedInUser);

      // 2. Load any data already saved today for this badge
      const [todayPatients, todayInventory, todayInsights] = await Promise.all([
        loadTodayPatients(loggedInUser.badge),
        loadTodayInventory(loggedInUser.badge),
        loadTodayInsights(loggedInUser.badge),
      ]);

      if (todayPatients.length > 0) {
        setPatients(prev => {
          const existingNames = new Set(prev.map(p => p.name.toLowerCase()));
          const fresh = todayPatients.filter(p => !existingNames.has(p.name.toLowerCase()));
          return [...fresh, ...prev];
        });
      }
      if (todayInventory) {
        setInventory(todayInventory);
      }
      if (todayInsights.length > 0) {
        setInsights(prev => [...todayInsights, ...prev]);
      }

      setUser(loggedInUser);
    };

    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {/* Header section */}
      <header className="app-header">
        <div className="app-brand">
          <div className="app-brand-logo">
            <HeartPulse style={{ width: '1.5rem', height: '1.5rem' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', margin: 0, lineHeight: 1.2 }}>ArogyaSethu</h1>
            <p className="text-secondary" style={{ fontSize: '0.75rem' }}>AI-Powered Rural Health Assistant</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {/* Logged-in user badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            backgroundColor: 'var(--bg-page)',
            border: '1px solid var(--border-color)',
            borderRadius: '999px',
            padding: '0.3rem 0.75rem 0.3rem 0.4rem',
            fontSize: '0.75rem',
          }}>
            <span style={{
              width: '26px', height: '26px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), hsl(142,71%,45%))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.875rem', flexShrink: 0,
            }}>
              {user.profileIcon}
            </span>
            <div style={{ lineHeight: 1.25 }}>
              <div style={{ fontWeight: '700', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
                {user.profileLabel.split('(')[0].trim()} &nbsp;·&nbsp;
                <span style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', color: 'var(--primary)' }}>#{user.badge}</span>
              </div>
            </div>
          </div>
          <button 
            id="toggle-config-btn"
            className="btn-secondary" 
            onClick={() => setShowConfig(!showConfig)}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
          >
            <Settings style={{ width: '1rem', height: '1rem' }} />
            Settings
          </button>
          
          <ThemeToggle />
        </div>
      </header>

      {/* Configuration Drawer */}
      {showConfig && (
        <div className="config-drawer" id="config-drawer-panel">
          <div className="config-inputs">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
              <Key style={{ width: '1rem', height: '1rem', color: 'var(--text-muted)' }} />
              <input
                id="gemini-api-key-input"
                type="password"
                className="form-input"
                placeholder="Gemini API Key"
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (e.target.value) setIsMockMode(false);
                }}
                style={{ fontSize: '0.75rem' }}
              />
            </div>
            
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', cursor: 'pointer', fontSize: '0.8rem', userSelect: 'none', marginLeft: '0.5rem' }}>
              <input
                id="mock-mode-checkbox"
                type="checkbox"
                checked={isMockMode}
                onChange={(e) => setIsMockMode(e.target.checked)}
              />
              <span>Mock (Offline Demo Mode)</span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: isMockMode ? 'var(--warning-text)' : 'var(--success-text)' }}>
            {isMockMode ? (
              <>
                <Database style={{ width: '1rem', height: '1rem' }} />
                <span>Simulated Offline Mode Active</span>
              </>
            ) : (
              <>
                <Sparkles style={{ width: '1rem', height: '1rem' }} />
                <span>Live Gemini 1.5 Active</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Metrics Overview Row */}
      <DashboardMetrics patients={patients} inventory={inventory} />

      {/* Core Audio Speech Recorder */}
      <AudioRecorder 
        onExtractionComplete={handleExtractionComplete} 
        apiKey={apiKey} 
        isMockMode={isMockMode} 
      />

      {/* Section Split layout: Table left, details right */}
      <main className="section-split">
        <div className="main-column">
          {/* Patient Logs Table */}
          <PatientTable 
            patients={patients} 
            selectedPatient={selectedPatient} 
            onSelectPatient={(p) => setSelectedPatient(p)} 
          />

          {/* Supply inventory tracking card */}
          <InventoryTracker 
            inventory={inventory} 
            onUpdateInventory={(updated) => setInventory(updated)} 
          />

          {/* Real-time ECharts Data Visualizations */}
          <Visualizations patients={patients} inventory={inventory} />
        </div>

        {/* Selected Patient Details side drawer */}
        {selectedPatient && (
          <PatientDetailPanel 
            patient={selectedPatient} 
            onClose={() => setSelectedPatient(null)} 
          />
        )}
      </main>

      {/* System Clinical Insights Alert Card */}
      {insights.length > 0 && (
        <section className="card animate-pulse-slow" style={{ borderLeft: '4px solid var(--primary)', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>System Clinical Insights</h3>
          <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.85rem' }}>
            {insights.map((insight, idx) => (
              <li key={idx} style={{ marginBottom: '0.25rem' }}>{insight}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Footer footer */}
      <footer style={{ marginTop: '3rem', padding: '1rem 0', borderTop: '1px solid var(--border-color)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        ArogyaSethu Healthcare Network • Powered by Google Gemini 1.5 Flash & Antigravity SDK • Version 1.0
      </footer>
    </div>
  );
}
