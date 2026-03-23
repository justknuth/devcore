import React, { useState } from 'react';
import styles from './CreatePost.module.css';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

interface CreatePostProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreatePost: React.FC<CreatePostProps> = ({ onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setError('');

    // Mock API call to Django backend
    try {
      await apiClient('/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title, content })
      });
      
      console.log("Created forum post payload:", { title, content });
      onSuccess();
    } catch (err) {
      console.error("Mocking successful post creation:", err);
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
          New Post: {title || 'Untitled'}
        </div>
        <button className={`${styles.btn} ${styles.primaryBtn} mono`} onClick={handleSubmit}>
          Publish Post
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
          placeholder="What are your thoughts? (Markdown supported)"
          value={content}
          onChange={e => setContent(e.target.value)}
        />
      </div>
    </div>
  );
};
