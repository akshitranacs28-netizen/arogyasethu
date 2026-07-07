import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    // Check local storage or system preference
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <button
      id="theme-toggle-btn"
      onClick={() => setIsDark(!isDark)}
      className="btn-secondary"
      aria-label="Toggle Theme"
      title="Toggle Dark Mode"
      style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}
    >
      {isDark ? (
        <Sun className="text-secondary" style={{ width: '1.25rem', height: '1.25rem' }} />
      ) : (
        <Moon className="text-secondary" style={{ width: '1.25rem', height: '1.25rem' }} />
      )}
    </button>
  );
}
