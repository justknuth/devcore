import React, { useState } from 'react';
import styles from './Code.module.css';
import { Repo } from './Repo';
import { ScriptSchema } from '../types';

interface CodeProps {
  script: ScriptSchema;
}

const mockFiles = {
  'scripts/deploy_azure_funcs.sh': '#!/bin/bash\n\necho "Deploying Azure Functions..."\nfunc azure functionapp publish devcore-funcs --javascript\necho "Done!"',
  'scripts/build_docker.sh': '#!/bin/bash\n\necho "Building Docker image..."\ndocker build -t devcore-app .\necho "Done!"',
  'utils/jwt_decoder.py': 'import jwt\n\ndef decode_token(token):\n    try:\n        return jwt.decode(token, options={"verify_signature": False})\n    except Exception as e:\n        return str(e)',
  'utils/formatter.py': 'def format_json(data):\n    import json\n    return json.dumps(data, indent=2)',
  'db/migrate_prod.sql': 'BEGIN;\n\nALTER TABLE community_post ADD COLUMN upvotes_count INTEGER DEFAULT 0;\nCREATE INDEX idx_post_upvotes ON community_post(upvotes_count DESC);\n\nCOMMIT;',
  'db/seed.sql': 'INSERT INTO users (username) VALUES ("admin");',
  'README.md': '# DevCore Utils\n\nCollection of internal scripts and utilities.\n\n## Setup\nRun `npm install` to get started.',
  'package.json': '{\n  "name": "devcore-utils",\n  "version": "1.0.0",\n  "dependencies": {\n    "express": "^4.18.2"\n  }\n}'
};

export const Code: React.FC<CodeProps> = ({ script }) => {
  // Ensure the script's file path is in the mock files, otherwise fallback to the first one
  const initialFile = mockFiles[script.file_path as keyof typeof mockFiles] ? script.file_path : Object.keys(mockFiles)[0];
  const [currentFile, setCurrentFile] = useState(initialFile);

  const scriptDir = script.file_path.includes('/') 
    ? script.file_path.substring(0, script.file_path.lastIndexOf('/')) 
    : '';

  const availableFiles = Object.keys(mockFiles).filter(file => {
    if (!scriptDir) {
      return !file.includes('/'); // Only root files
    }
    return file.startsWith(scriptDir + '/');
  });

  const [copied, setCopied] = useState(false);

  const handleClone = () => {
    navigator.clipboard.writeText(`git clone https://github.com/${script.repository.owner}/${script.repository.name}.git`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeContent = mockFiles[currentFile as keyof typeof mockFiles] || '// File content not available';

  return (
    <div className={styles.container}>
      <div className={styles.editorArea}>
        <div className={styles.editorHeader}>
          <div className={styles.fileInfo}>
            <span className={`${styles.fileName} mono`}>{currentFile}</span>
          </div>
          <button className={`${styles.cloneBtn} mono`} onClick={handleClone}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            {copied ? 'Copied!' : 'git clone'}
          </button>
        </div>
        <div className={styles.codeScrollArea}>
          <pre className={`${styles.codeContent} mono`}>
            <code>{codeContent}</code>
          </pre>
        </div>
      </div>
      <Repo 
        repository={script.repository} 
        currentFile={currentFile} 
        onSelectFile={setCurrentFile} 
        availableFiles={availableFiles}
      />
    </div>
  );
};
