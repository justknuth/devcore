import React, { useState, useEffect } from 'react';
import styles from './Settings.module.css';
import { useAuth } from '../context/AuthContext';

export const Settings: React.FC = () => {
  const { user, toggleRole } = useAuth();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [compactMode, setCompactMode] = useState(false);
  const [fontSize, setFontSize] = useState('14px');
  const [animations, setAnimations] = useState(true);

  const isAdmin = user?.roles.includes('admin');

  useEffect(() => {
    const savedTheme = localStorage.getItem('devcore_theme') || 'dark';
    setTheme(savedTheme as 'dark' | 'light');
    
    const savedCompact = localStorage.getItem('devcore_compact') === 'true';
    setCompactMode(savedCompact);

    const savedFontSize = localStorage.getItem('devcore_font_size') || '14px';
    setFontSize(savedFontSize);

    const savedAnimations = localStorage.getItem('devcore_animations') !== 'false';
    setAnimations(savedAnimations);
  }, []);

  const handleThemeChange = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    localStorage.setItem('devcore_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleRoleToggle = () => {
    toggleRole();
  };

  const handleCompactToggle = () => {
    const newCompact = !compactMode;
    setCompactMode(newCompact);
    localStorage.setItem('devcore_compact', newCompact.toString());
    if (newCompact) {
      document.documentElement.classList.add('compact-mode');
    } else {
      document.documentElement.classList.remove('compact-mode');
    }
  };

  const handleAnimationsToggle = () => {
    const newAnimations = !animations;
    setAnimations(newAnimations);
    localStorage.setItem('devcore_animations', newAnimations.toString());
    if (!newAnimations) {
      document.documentElement.classList.add('disable-animations');
    } else {
      document.documentElement.classList.remove('disable-animations');
    }
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = e.target.value;
    setFontSize(newSize);
    localStorage.setItem('devcore_font_size', newSize);
    document.documentElement.style.setProperty('--font-size-base', newSize);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={`${styles.title} mono`}>System Settings</h1>
        <p className={`${styles.subtitle} mono`}>Configure your IDPlayground environment preferences.</p>
      </header>

      <div className={styles.section}>
        <h2 className={`${styles.sectionTitle} mono`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          Identity & Access
        </h2>
        <div className={styles.card}>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={`${styles.settingLabel} mono`}>Active Role</span>
              <span className={`${styles.settingDesc} mono`}>
                Toggle between Developer and Sysadmin roles to preview dynamic content.
              </span>
            </div>
            <div className={styles.toggleGroup}>
              <button 
                className={`${styles.toggleBtn} ${!isAdmin ? styles.active : ''} mono`}
                onClick={() => isAdmin && handleRoleToggle()}
              >
                DEV
              </button>
              <button 
                className={`${styles.toggleBtn} ${isAdmin ? styles.active : ''} mono`}
                onClick={() => !isAdmin && handleRoleToggle()}
              >
                ADMIN
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={`${styles.sectionTitle} mono`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          Appearance
        </h2>
        <div className={styles.card}>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={`${styles.settingLabel} mono`}>Color Theme</span>
              <span className={`${styles.settingDesc} mono`}>
                Choose your preferred terminal aesthetic.
              </span>
            </div>
            <div className={styles.toggleGroup}>
              <button 
                className={`${styles.toggleBtn} ${theme === 'dark' ? styles.active : ''} mono`}
                onClick={() => handleThemeChange('dark')}
              >
                DARK
              </button>
              <button 
                className={`${styles.toggleBtn} ${theme === 'light' ? styles.active : ''} mono`}
                onClick={() => handleThemeChange('light')}
              >
                LIGHT
              </button>
            </div>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={`${styles.settingLabel} mono`}>Compact Mode</span>
              <span className={`${styles.settingDesc} mono`}>
                Reduce padding and margins for higher data density.
              </span>
            </div>
            <div className={styles.toggleGroup}>
              <button 
                className={`${styles.toggleBtn} ${!compactMode ? styles.active : ''} mono`}
                onClick={() => compactMode && handleCompactToggle()}
              >
                OFF
              </button>
              <button 
                className={`${styles.toggleBtn} ${compactMode ? styles.active : ''} mono`}
                onClick={() => !compactMode && handleCompactToggle()}
              >
                ON
              </button>
            </div>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={`${styles.settingLabel} mono`}>Terminal Font Size</span>
              <span className={`${styles.settingDesc} mono`}>
                Adjust the base font size for monospace text.
              </span>
            </div>
            <select 
              className={`${styles.select} mono`} 
              value={fontSize} 
              onChange={handleFontSizeChange}
            >
              <option value="12px">Small (12px)</option>
              <option value="14px">Medium (14px)</option>
              <option value="16px">Large (16px)</option>
            </select>
          </div>

          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={`${styles.settingLabel} mono`}>UI Animations</span>
              <span className={`${styles.settingDesc} mono`}>
                Enable or disable interface transitions and animations.
              </span>
            </div>
            <div className={styles.toggleGroup}>
              <button 
                className={`${styles.toggleBtn} ${!animations ? styles.active : ''} mono`}
                onClick={() => animations && handleAnimationsToggle()}
              >
                OFF
              </button>
              <button 
                className={`${styles.toggleBtn} ${animations ? styles.active : ''} mono`}
                onClick={() => !animations && handleAnimationsToggle()}
              >
                ON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
