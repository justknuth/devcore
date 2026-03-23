import React, { ReactNode } from 'react';
import { IconRail } from './IconRail';
import { CommandPalette } from './CommandPalette';
import { ViewState } from '../App';
import { useAuth } from '../context/AuthContext';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, currentView, onViewChange }) => {
  const { user, toggleRole } = useAuth();
  const isAdmin = user?.roles.includes('admin');

  return (
    <div className={styles.shell}>
      <IconRail currentView={currentView} onViewChange={onViewChange} />
      <main className={styles.mainArea}>
        <header className={styles.header}>
          <div className={`${styles.breadcrumb} mono`}>
            <span style={{ cursor: 'pointer' }} onClick={() => onViewChange('home')}>devcore</span>
            <span>/</span>
            <span className={styles.breadcrumbCurrent}>{currentView}</span>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {user && (
              <>
                <div className="mono" style={{ fontSize: '12px', color: 'var(--text-main)' }}>
                  {user.username}
                </div>
                <div 
                  className={`${styles.roleBadge} mono`} 
                  onClick={toggleRole}
                  title="Click to toggle role (Local Dev Only)"
                  style={{ 
                    cursor: 'pointer', 
                    fontSize: '11px', 
                    padding: '4px 8px', 
                    borderRadius: '4px',
                    backgroundColor: isAdmin ? 'var(--accent-primary)' : 'var(--bg-highlight)',
                    color: isAdmin ? 'var(--bg-base)' : 'var(--text-muted)',
                    border: `1px solid ${isAdmin ? 'var(--accent-primary)' : 'var(--border-hard)'}`
                  }}
                >
                  ROLE: {isAdmin ? 'SYSADMIN' : 'DEV'}
                </div>
              </>
            )}
            <div className={`${styles.cmdHint} mono`} onClick={() => {
              const event = new KeyboardEvent('keydown', { key: 'k', metaKey: true });
              window.dispatchEvent(event);
            }} style={{ cursor: 'pointer' }}>
              Cmd + K
            </div>
          </div>
        </header>
        {children}
      </main>
      <CommandPalette onViewChange={onViewChange} />
    </div>
  );
};
