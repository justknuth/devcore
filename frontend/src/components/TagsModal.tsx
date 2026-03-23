import React, { useState } from 'react';
import styles from './TagsModal.module.css';

const TECH_TAGS = [
  "React", "TypeScript", "Python", "Django", "Azure", "AWS", "Docker", "Kubernetes",
  "GraphQL", "Node.js", "Go", "Rust", "CI/CD", "DevOps", "Linux", "Bash",
  "Vim", "Git", "PostgreSQL", "Redis", "MongoDB", "Kafka", "Microservices",
  "Serverless", "Terraform", "Ansible", "Vue", "Angular", "Svelte", "Next.js",
  "Tailwind", "CSS", "HTML", "WebAssembly", "Security", "OAuth", "OIDC", "SAML",
  "Machine Learning", "AI", "Data Science", "System Design", "Architecture",
  "Testing", "Jest", "Cypress", "Performance", "WebSockets", "WebRTC", "RxJS"
];

interface TagsModalProps {
  onClose: () => void;
  onSubmit: (selectedTags: string[]) => void;
}

export const TagsModal: React.FC<TagsModalProps> = ({ onClose, onSubmit }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleTag = (tag: string) => {
    const next = new Set(selected);
    if (next.has(tag)) {
      next.delete(tag);
    } else {
      next.add(tag);
    }
    setSelected(next);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h3 className="mono">Select Tags (Up to 50)</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div className={styles.body}>
          <div className={styles.tagGrid}>
            {TECH_TAGS.map(tag => (
              <button
                key={tag}
                className={`${styles.tagPill} mono ${selected.has(tag) ? styles.active : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.footer}>
          <span className={`${styles.count} mono`}>{selected.size} selected</span>
          <button 
            className={`${styles.submitBtn} mono`} 
            onClick={() => onSubmit(Array.from(selected))}
          >
            Publish Post
          </button>
        </div>
      </div>
    </div>
  );
};
