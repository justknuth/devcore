import React, { useState, useEffect } from 'react';
import styles from './BlogPost.module.css';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

interface BlogPostProps {
  id: string;
  onBack: () => void;
}

interface BlogData {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  tags: string[];
}

export const BlogPost: React.FC<BlogPostProps> = ({ id, onBack }) => {
  const [post, setPost] = useState<BlogData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient<BlogData>(`/blog/${id}`)
      .then(data => setPost(data))
      .catch(() => {
        // Fallback mock data
        setPost({
          id,
          title: 'Understanding Okta OIDC',
          content: 'OpenID Connect (OIDC) is an identity layer built on top of the OAuth 2.0 framework. It allows third-party applications to verify the identity of the end-user and to obtain basic profile information about the end-user.\n\nIn this post, we will explore how Okta implements OIDC and how you can integrate it into your applications. We will cover the Authorization Code Flow, PKCE, and how to validate ID Tokens.',
          author: 'justin_knuth',
          createdAt: '2026-03-20T18:30:00Z',
          tags: ['okta', 'oidc', 'auth']
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="mono" style={{ padding: 32 }}>Loading blog post...</div>;
  }

  if (!post) {
    return <div className="mono" style={{ padding: 32 }}>Blog post not found.</div>;
  }

  return (
    <div className={styles.container}>
      <button className={`${styles.backBtn} mono`} onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        BACK TO BLOG
      </button>

      <article className={styles.post}>
        <header className={styles.header}>
          <h1 className={styles.title}>{post.title}</h1>
          <div className={`${styles.meta} mono`}>
            <span className={styles.author}>@{post.author}</span>
            <span>{new Date(post.createdAt).toLocaleString()}</span>
          </div>
          <div className={styles.tags}>
            {post.tags.map(tag => (
              <span key={tag} className={`${styles.tag} mono`}>#{tag}</span>
            ))}
          </div>
        </header>
        <div className={styles.content}>
          {post.content}
        </div>
      </article>
    </div>
  );
};
