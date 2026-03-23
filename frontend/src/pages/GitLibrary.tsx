import React, { useEffect, useState } from 'react';
import styles from './GitLibrary.module.css';
import { useAuth } from '../context/AuthContext';
import { ScriptSchema } from '../types';
import { apiClient } from '../utils/api';

interface GitLibraryProps {
  onSelectScript: (script: ScriptSchema) => void;
}

export const GitLibrary: React.FC<GitLibraryProps> = ({ onSelectScript }) => {
  const { user } = useAuth();
  const isDev = user?.roles.includes('dev');
  const [scripts, setScripts] = useState<ScriptSchema[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalScript, setModalScript] = useState<ScriptSchema | null>(null);
  const [showPushModal, setShowPushModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'scripts' | 'utilities'>('scripts');

  useEffect(() => {
    // Mocking the fetch to our Django backend
    apiClient<ScriptSchema[]>('/git_library/scripts')
      .then(data => setScripts(data))
      .catch(() => {
        // Fallback mock data
        setScripts([
          {
            id: 1,
            file_path: 'scripts/deploy_azure_funcs.sh',
            commit_hash: 'a1b2c3d4e5f6g7h8i9j0',
            author: 'req.kyoshi',
            uploaded_at: '2026-03-20T14:00:00Z',
            repository: { id: 1, name: 'devcore-utils', owner: 'internal-org' }
          },
          {
            id: 2,
            file_path: 'utils/jwt_decoder.py',
            commit_hash: 'f6g7h8i9j0a1b2c3d4e5',
            author: 'sec_admin',
            uploaded_at: '2026-03-19T11:20:00Z',
            repository: { id: 1, name: 'devcore-utils', owner: 'internal-org' }
          },
          {
            id: 3,
            file_path: 'db/migrate_prod.sql',
            commit_hash: '9j0a1b2c3d4e5f6g7h8i',
            author: 'dba_lead',
            uploaded_at: '2026-03-18T16:45:00Z',
            repository: { id: 2, name: 'infrastructure', owner: 'internal-org' }
          },
          {
            id: 4,
            file_path: 'scripts/build_docker.sh',
            commit_hash: 'c3d4e5f6g7h8i9j0a1b2',
            author: 'devops_guru',
            uploaded_at: '2026-03-21T09:15:00Z',
            repository: { id: 1, name: 'devcore-utils', owner: 'internal-org' }
          },
          {
            id: 5,
            file_path: 'utils/formatter.py',
            commit_hash: 'e5f6g7h8i9j0a1b2c3d4',
            author: 'req.kyoshi',
            uploaded_at: '2026-03-22T10:30:00Z',
            repository: { id: 1, name: 'devcore-utils', owner: 'internal-org' }
          }
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // In a real app, show a toast here
  };

  const handleGitPullClick = (e: React.MouseEvent, script: ScriptSchema) => {
    e.stopPropagation();
    setModalScript(script);
  };

  const filteredScripts = scripts.filter(script => {
    if (activeTab === 'scripts') {
      return script.file_path.startsWith('scripts/');
    } else {
      return script.file_path.startsWith('utils/');
    }
  });

  if (loading) return <div className="mono" style={{ padding: 32 }}>Loading Git Library...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Git Library</h1>
        <div className={`${styles.repoInfo} mono`}>
          <span>Connected: internal-org/devcore-utils</span>
          {isDev && (
            <button className={styles.syncBtn} onClick={() => setShowPushModal(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                <polyline points="16 6 12 2 8 6"></polyline>
                <line x1="12" y1="2" x2="12" y2="15"></line>
              </svg>
              Git Push
            </button>
          )}
        </div>
      </header>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'scripts' ? styles.activeTab : ''} mono`}
          onClick={() => setActiveTab('scripts')}
        >
          Scripts
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'utilities' ? styles.activeTab : ''} mono`}
          onClick={() => setActiveTab('utilities')}
        >
          Utilities
        </button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={`${styles.th} mono`}>FILE PATH</th>
              <th className={`${styles.th} mono`}>COMMIT</th>
              <th className={`${styles.th} mono`}>AUTHOR</th>
              <th className={`${styles.th} mono`}>DATE</th>
              <th className={`${styles.th} mono`}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredScripts.map(script => (
              <tr key={script.id} className={`${styles.tr} ${styles.clickableRow}`} onClick={() => onSelectScript(script)}>
                <td className={`${styles.td} mono`}>{script.file_path}</td>
                <td className={`${styles.td} mono`}>
                  <span 
                    className={styles.hash} 
                    title="Copy hash"
                    onClick={(e) => { e.stopPropagation(); copyToClipboard(script.commit_hash); }}
                  >
                    {script.commit_hash.substring(0, 7)}
                  </span>
                </td>
                <td className={`${styles.td} mono`}>@{script.author}</td>
                <td className={`${styles.td} mono`}>{new Date(script.uploaded_at).toLocaleDateString()}</td>
                <td className={styles.td}>
                  <button 
                    className={`${styles.actionBtn} mono`}
                    onClick={(e) => handleGitPullClick(e, script)}
                  >
                    git pull
                  </button>
                </td>
              </tr>
            ))}
            {filteredScripts.length === 0 && (
              <tr>
                <td colSpan={5} className={`${styles.td} mono`} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  No files found in this directory.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalScript && (
        <div className={styles.modalOverlay} onClick={() => setModalScript(null)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className="mono">Git Pull Instructions</h3>
              <button className={styles.closeBtn} onClick={() => setModalScript(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Run the following commands to pull the latest changes for this script:</p>
              <pre className={`${styles.codeBlock} mono`}>
                git remote add {modalScript.repository.name} https://github.com/{modalScript.repository.owner}/{modalScript.repository.name}.git{'\n'}
                git fetch {modalScript.repository.name}{'\n'}
                git checkout {modalScript.commit_hash}
              </pre>
            </div>
          </div>
        </div>
      )}

      {showPushModal && (
        <div className={styles.modalOverlay} onClick={() => setShowPushModal(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className="mono">Git Push Instructions</h3>
              <button className={styles.closeBtn} onClick={() => setShowPushModal(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Run the following commands to push your changes to the repository:</p>
              <pre className={`${styles.codeBlock} mono`}>
                git add .{'\n'}
                git commit -m "Your commit message"{'\n'}
                git push origin main
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
