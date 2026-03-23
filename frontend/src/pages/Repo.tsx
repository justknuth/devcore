import React from 'react';
import styles from './Repo.module.css';
import { RepositorySchema } from '../types';

interface RepoProps {
  repository: RepositorySchema;
  currentFile: string;
  onSelectFile: (file: string) => void;
  availableFiles: string[];
}

export const Repo: React.FC<RepoProps> = ({ repository, currentFile, onSelectFile, availableFiles }) => {
  const currentDir = currentFile.includes('/') 
    ? currentFile.substring(0, currentFile.lastIndexOf('/')) 
    : '/';

  return (
    <aside className={styles.sidebar}>
      <div className={`${styles.header} mono`}>
        {repository.owner} / {repository.name}
      </div>
      <div className={`${styles.subHeader} mono`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
        </svg>
        {currentDir}
      </div>
      <ul className={styles.fileList}>
        {availableFiles.map(file => (
          <li 
            key={file} 
            className={`${styles.fileItem} mono ${file === currentFile ? styles.active : ''}`}
            onClick={() => onSelectFile(file)}
          >
            <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
              <polyline points="13 2 13 9 20 9"></polyline>
            </svg>
            {file.split('/').pop()}
          </li>
        ))}
      </ul>
    </aside>
  );
};
