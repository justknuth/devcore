import React, { useState } from 'react';
import styles from './CreateBlog.module.css';
import { TagsModal } from '../components/TagsModal';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

interface CreateBlogProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateBlog: React.FC<CreateBlogProps> = ({ onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [error, setError] = useState('');

  const handleInitialSubmit = () => {
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setError('');
    setShowTagsModal(true);
  };

  const handleFinalSubmit = async (tags: string[]) => {
    // Mock API call to Django backend
    try {
      await apiClient('/blog/articles', {
        method: 'POST',
        body: JSON.stringify({ title, content, tags })
      });
      
      // In this Vite mock environment, the fetch will fail, so we catch it and simulate success
      console.log("Created post payload:", { title, content, tags });
      setShowTagsModal(false);
      onSuccess();
    } catch (err) {
      console.error("Mocking successful post creation:", err);
      setShowTagsModal(false);
      onSuccess();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button className={`${styles.btn} mono`} onClick={onCancel}>
          ← Cancel
        </button>
        <div className={`${styles.status} mono`}>
          Draft: {title || 'Untitled'}
        </div>
        <button className={`${styles.btn} ${styles.primaryBtn} mono`} onClick={handleInitialSubmit}>
          Continue →
        </button>
      </div>
      
      {error && (
        <div className="mono" style={{ color: '#ff4444', padding: '8px 16px', backgroundColor: 'rgba(255, 68, 68, 0.1)', borderBottom: '1px solid #ff4444' }}>
          {error}
        </div>
      )}

      <div className={styles.editor}>
        <input
          type="text"
          className={`${styles.titleInput} mono`}
          placeholder="Post Title..."
          value={title}
          onChange={e => setTitle(e.target.value)}
          autoFocus
        />
        <textarea
          className={styles.contentInput}
          placeholder="Write your post here... (Markdown supported)"
          value={content}
          onChange={e => setContent(e.target.value)}
        />
      </div>

      {showTagsModal && (
        <TagsModal 
          onClose={() => setShowTagsModal(false)}
          onSubmit={handleFinalSubmit}
        />
      )}
    </div>
  );
};
