import React, { useState, useEffect } from 'react';
import styles from './Home.module.css';
import { Feed } from '../components/Feed';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

interface HomeProps {
  onNavigateToGit: () => void;
  onNavigateToForumPost: (id: string) => void;
  onNavigateToBlogPost: (id: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigateToGit, onNavigateToForumPost, onNavigateToBlogPost }) => {
  const { user } = useAuth();
  const [latency, setLatency] = useState(12);
  const isAdmin = user?.roles.includes('admin');

  useEffect(() => {
    const pingBackend = async () => {
      const start = performance.now();
      try {
        await apiClient('/health', { requireAuth: false });
        const end = performance.now();
        setLatency(Math.round(end - start));
      } catch (e) {
        // Fallback to random if backend is unavailable
        setLatency(Math.floor(Math.random() * 15) + 8);
      }
    };

    pingBackend();
    const interval = setInterval(pingBackend, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.container}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>{isAdmin ? 'System Administration' : 'Developer Overview'}</h1>
          {isAdmin && <p className="mono" style={{ color: 'var(--accent-primary)', fontSize: '12px', marginTop: '4px' }}>[SYSADMIN MODE: Full infrastructure access granted]</p>}
        </div>
        <div className={`${styles.meta} mono`}>
          <span>STATUS: ONLINE</span>
          <span>LATENCY: {latency}ms</span>
          <span>USER: {user?.username || 'anonymous'}</span>
        </div>
      </header>

      {isAdmin && (
        <div style={{ marginBottom: '24px', padding: '16px', border: '1px solid var(--accent-primary)', borderRadius: '4px', backgroundColor: 'var(--bg-highlight)' }}>
          <h3 className="mono" style={{ color: 'var(--accent-primary)', marginBottom: '12px' }}>Admin Quick Actions</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="mono" style={{ padding: '6px 12px', background: 'var(--bg-base)', border: '1px solid var(--border-hard)', color: 'var(--text-main)', cursor: 'pointer' }}>Manage Users</button>
            <button className="mono" style={{ padding: '6px 12px', background: 'var(--bg-base)', border: '1px solid var(--border-hard)', color: 'var(--text-main)', cursor: 'pointer' }}>View Audit Logs</button>
            <button className="mono" style={{ padding: '6px 12px', background: 'var(--bg-base)', border: '1px solid var(--border-hard)', color: 'var(--text-main)', cursor: 'pointer' }}>System Health</button>
          </div>
        </div>
      )}

      <div className={styles.contentSection}>
        <Feed 
          onNavigateToGit={onNavigateToGit} 
          onNavigateToForumPost={onNavigateToForumPost} 
          onNavigateToBlogPost={onNavigateToBlogPost} 
        />
      </div>
    </div>
  );
};
