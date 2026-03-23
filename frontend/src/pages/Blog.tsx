import React, { useEffect, useState } from 'react';
import styles from './Blog.module.css';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

interface TagSchema {
  id: number;
  name: string;
  slug: string;
}

interface AuthorSchema {
  id: number;
  username: string;
}

interface ArticleSchema {
  id: number;
  title: string;
  slug: string;
  content: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  author: AuthorSchema;
  tags: TagSchema[];
}

export interface BlogProps {
  onCreateNew: () => void;
  onViewPost: (id: string) => void;
}

export const Blog: React.FC<BlogProps> = ({ onCreateNew, onViewPost }) => {
  const { user } = useAuth();
  const [articles, setArticles] = useState<ArticleSchema[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const isAdmin = user?.roles.includes('admin');

  useEffect(() => {
    setLoading(true);
    apiClient<any>(`/blog/articles?page=${page}&limit=10`)
      .then(data => {
        const newArticles = data.items || data;
        setArticles(prev => page === 1 ? newArticles : [...prev, ...newArticles]);
        setHasMore(newArticles.length === 10);
      })
      .catch(() => {
        // Fallback mock data
        const mockData = [
          {
            id: page * 10 + 1,
            title: `Demystifying the Event Loop in Node.js v20 (Page ${page})`,
            slug: `demystifying-event-loop-node-20-p${page}`,
            content: 'The Node.js event loop is often misunderstood. In this article, we break down the phases of the event loop, how microtasks are prioritized, and what changed in the latest V8 engine updates...',
            is_published: true,
            created_at: '2026-03-18T09:00:00Z',
            updated_at: '2026-03-18T09:00:00Z',
            author: { id: 1, username: 'jane_doe' },
            tags: [{ id: 1, name: 'Node.js', slug: 'nodejs' }, { id: 2, name: 'Internals', slug: 'internals' }]
          },
          {
            id: page * 10 + 2,
            title: `Why we chose Django Ninja over DRF (Page ${page})`,
            slug: `django-ninja-vs-drf-p${page}`,
            content: 'REST framework has served us well, but the type safety and Pydantic integration offered by Django Ninja aligns perfectly with our TypeScript frontend requirements. Here is our migration strategy...',
            is_published: true,
            created_at: '2026-03-15T11:30:00Z',
            updated_at: '2026-03-16T08:20:00Z',
            author: { id: 2, username: 'req.kyoshi' },
            tags: [{ id: 3, name: 'Django', slug: 'django' }, { id: 4, name: 'API', slug: 'api' }]
          }
        ];
        setArticles(prev => page === 1 ? mockData : [...prev, ...mockData]);
        setHasMore(page < 3); // Mock only 3 pages
      })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && page === 1) return <div className="mono" style={{ padding: 32 }}>Loading blog articles...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Engineering Blog</h1>
          {isAdmin && <p className="mono" style={{ color: 'var(--accent-primary)', fontSize: '12px', marginTop: '4px' }}>[SYSADMIN MODE: Viewing all drafts & published]</p>}
        </div>
        <button className={`${styles.createBtn} mono`} onClick={onCreateNew}>+ New Article</button>
      </header>

      <div className={styles.contentGrid}>
        {articles.map(article => (
          <article key={article.id} className={styles.card} onClick={() => onViewPost(article.id.toString())}>
            <div className={styles.cardHeader}>
              <div className={styles.tags}>
                {article.tags.map(tag => (
                  <span key={tag.id} className={`${styles.tag} mono`}>#{tag.name}</span>
                ))}
                {isAdmin && !article.is_published && (
                  <span className={`${styles.tag} mono`} style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>DRAFT</span>
                )}
              </div>
              <h2 className={styles.cardTitle}>{article.title}</h2>
            </div>
            <p className={styles.cardBody}>{article.content}</p>
            <div className={`${styles.cardFooter} mono`}>
              <span className={styles.author}>@{article.author.username}</span>
              <div className={styles.footerRight}>
                <span>{new Date(article.created_at).toLocaleDateString()}</span>
                <button className={`${styles.actionBtn} mono`} title="View Full Blog Post">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      
      {hasMore && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
          <button 
            className={`${styles.createBtn} mono`} 
            onClick={() => setPage(p => p + 1)}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load More Articles'}
          </button>
        </div>
      )}
    </div>
  );
};
