import React, { useState, useEffect } from 'react';
import styles from './Feed.module.css';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

export interface FeedItemData {
  id: string;
  type: 'blog' | 'forum' | 'git';
  user: string;
  titleOrFile: string;
  date: string;
  referenceId: string; // ID of the blog post, forum post, or git script
}

interface FeedProps {
  onNavigateToGit: () => void;
  onNavigateToForumPost: (id: string) => void;
  onNavigateToBlogPost: (id: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ onNavigateToGit, onNavigateToForumPost, onNavigateToBlogPost }) => {
  const [items, setItems] = useState<FeedItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    setLoading(true);
    // Mocking the fetch to our backend
    apiClient<any>(`/feed?page=${currentPage}&limit=${itemsPerPage}`)
      .then(data => {
        setItems(data.items || data);
        setTotalPages(data.totalPages || 1);
      })
      .catch(() => {
        // Fallback mock data
        const allItems = [
          { id: '1', type: 'blog', user: 'justin_knuth', titleOrFile: 'Understanding Okta OIDC', date: '2026-03-20T18:30:00Z', referenceId: '1' },
          { id: '2', type: 'git', user: 'req.kyoshi', titleOrFile: 'scripts/deploy_azure_funcs.sh', date: '2026-03-20T17:45:00Z', referenceId: '1' },
          { id: '3', type: 'forum', user: 'jane_doe', titleOrFile: 'Help with SAML Assertion', date: '2026-03-20T16:20:00Z', referenceId: '1' },
          { id: '4', type: 'git', user: 'justin_knuth', titleOrFile: 'utils/jwt_decoder.py', date: '2026-03-20T15:10:00Z', referenceId: '2' },
          { id: '5', type: 'blog', user: 'sec_admin', titleOrFile: 'Securing Azure Functions', date: '2026-03-20T14:05:00Z', referenceId: '2' },
          { id: '6', type: 'forum', user: 'req.kyoshi', titleOrFile: 'Best practices for PKCE', date: '2026-03-19T11:30:00Z', referenceId: '2' },
          { id: '7', type: 'git', user: 'dba_lead', titleOrFile: 'db/migrate_prod.sql', date: '2026-03-19T09:15:00Z', referenceId: '3' },
          { id: '8', type: 'blog', user: 'justin_knuth', titleOrFile: 'ROI of Automated Deployments', date: '2026-03-18T16:40:00Z', referenceId: '3' },
        ] as FeedItemData[];
        
        setTotalPages(Math.ceil(allItems.length / itemsPerPage));
        const startIndex = (currentPage - 1) * itemsPerPage;
        setItems(allItems.slice(startIndex, startIndex + itemsPerPage));
      })
      .finally(() => setLoading(false));
  }, [currentPage]);

  const handlePrev = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  const renderIcon = (type: string) => {
    switch (type) {
      case 'blog':
        return (
          <svg className={styles.iconBlog} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
          </svg>
        );
      case 'forum':
        return (
          <svg className={styles.iconForum} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        );
      case 'git':
        return (
          <svg className={styles.iconGit} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="6" y1="3" x2="6" y2="15"></line>
            <circle cx="18" cy="6" r="3"></circle>
            <circle cx="6" cy="18" r="3"></circle>
            <path d="M18 9a9 9 0 0 1-9 9"></path>
          </svg>
        );
      default:
        return null;
    }
  };

  const renderMessage = (item: FeedItemData) => {
    switch (item.type) {
      case 'blog':
        return (
          <span className={styles.message}>
            <span className={styles.user}>{item.user}</span> posted new blog - <span className={styles.highlight}>{item.titleOrFile}</span>
          </span>
        );
      case 'forum':
        return (
          <span className={styles.message}>
            <span className={styles.user}>{item.user}</span> created new post in forum - <span className={styles.highlight}>{item.titleOrFile}</span>
          </span>
        );
      case 'git':
        return (
          <span className={styles.message}>
            <span className={styles.user}>{item.user}</span> pushed <span className={styles.highlight}>{item.titleOrFile}</span>
          </span>
        );
      default:
        return null;
    }
  };

  const handleItemClick = (item: FeedItemData) => {
    if (item.type === 'git') {
      onNavigateToGit();
    } else if (item.type === 'forum') {
      onNavigateToForumPost(item.referenceId);
    } else if (item.type === 'blog') {
      onNavigateToBlogPost(item.referenceId);
    }
  };

  return (
    <div className={styles.feedContainer}>
      <div className={styles.feedHeader}>
        <h2 className={`${styles.feedTitle} mono`}>Activity Feed</h2>
      </div>
      {loading ? (
        <div className="mono" style={{ padding: 20 }}>Loading feed...</div>
      ) : (
        <ul className={styles.feedList}>
          {items.map(item => (
            <li 
              key={item.id} 
              className={`${styles.feedItem} ${styles.clickable}`}
              onClick={() => handleItemClick(item)}
            >
              <div className={styles.iconWrapper}>
                {renderIcon(item.type)}
              </div>
              <div className={`${styles.content} mono`}>
                {renderMessage(item)}
              </div>
              <div className={`${styles.date} mono`}>
                {new Date(item.date).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={`${styles.pageInfo} mono`}>
            PAGE {currentPage} OF {totalPages}
          </span>
          <div className={styles.pageControls}>
            <button 
              className={`${styles.pageBtn} mono`} 
              onClick={handlePrev} 
              disabled={currentPage === 1 || loading}
            >
              PREV
            </button>
            <button 
              className={`${styles.pageBtn} mono`} 
              onClick={handleNext} 
              disabled={currentPage === totalPages || loading}
            >
              NEXT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
