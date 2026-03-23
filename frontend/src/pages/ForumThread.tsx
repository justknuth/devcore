import React, { useState, useEffect } from 'react';
import styles from './ForumThread.module.css';
import { useAuth } from '../context/AuthContext';
import { CommentNode, CommentData } from '../components/CommentNode';
import { apiClient } from '../utils/api';

interface ForumThreadProps {
  threadId: string;
  postId: string;
  onBackToPost: () => void;
  onContinueThread: (commentId: string) => void;
}

export const ForumThread: React.FC<ForumThreadProps> = ({ threadId, postId, onBackToPost, onContinueThread }) => {
  const { user } = useAuth();
  const [thread, setThread] = useState<CommentData | null>(null);
  const [loading, setLoading] = useState(true);

  const handleCommentReply = async (commentId: string, content: string) => {
    try {
      const res = await apiClient<CommentData>(`/forum/comments/${commentId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      
      const newReply = res;

      const addReplyToTree = (c: CommentData): CommentData => {
        if (c.id === commentId) {
          return { ...c, replies: [...(c.replies || []), newReply] };
        }
        if (c.replies) {
          return { ...c, replies: c.replies.map(addReplyToTree) };
        }
        return c;
      };

      setThread(prev => prev ? addReplyToTree(prev) : prev);
    } catch (err) {
      console.error(err);
      const newReply = {
        id: `new-${Date.now()}`,
        author: user?.username || 'req.kyoshi',
        content,
        createdAt: new Date().toISOString(),
        upvotes: 1,
        replies: []
      };

      const addReplyToTree = (c: CommentData): CommentData => {
        if (c.id === commentId) {
          return { ...c, replies: [...(c.replies || []), newReply] };
        }
        if (c.replies) {
          return { ...c, replies: c.replies.map(addReplyToTree) };
        }
        return c;
      };

      setThread(prev => prev ? addReplyToTree(prev) : prev);
    }
  };

  useEffect(() => {
    apiClient<CommentData>(`/forum/comments/${threadId}`)
      .then(data => setThread(data))
      .catch(() => {
        // Fallback mock data for the continued thread
        setThread({
          id: threadId,
          author: 'jane_doe',
          content: 'Update: That fixed it! Thank you so much @req.kyoshi!',
          createdAt: '2026-03-20T17:30:00Z',
          upvotes: 15,
          replies: [
            {
              id: `${threadId}-1`,
              author: 'req.kyoshi',
              content: 'Awesome, glad it worked. XML signatures are notoriously brittle when the DOM is modified even slightly.',
              createdAt: '2026-03-20T17:35:00Z',
              upvotes: 5,
              replies: [
                {
                  id: `${threadId}-1-1`,
                  author: 'random_dev',
                  content: 'This thread just saved me 5 hours of debugging. Thanks!',
                  createdAt: '2026-03-20T18:00:00Z',
                  upvotes: 1,
                  replies: [
                    {
                      id: `${threadId}-1-1-1`,
                      author: 'jane_doe',
                      content: 'Happy to help! The community here is great.',
                      createdAt: '2026-03-20T18:15:00Z',
                      upvotes: 2,
                    }
                  ]
                }
              ]
            }
          ]
        });
      })
      .finally(() => setLoading(false));
  }, [threadId]);

  if (loading) {
    return <div className="mono" style={{ padding: 32 }}>Loading thread...</div>;
  }

  if (!thread) {
    return <div className="mono" style={{ padding: 32 }}>Thread not found.</div>;
  }

  return (
    <div className={styles.container}>
      <button className={`${styles.backBtn} mono`} onClick={onBackToPost}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        VIEW FULL DISCUSSION
      </button>

      <div className={styles.threadContext}>
        <p className={`${styles.contextText} mono`}>
          You are viewing a single comment thread.
        </p>
      </div>

      <div className={styles.commentsSection}>
        <div className={styles.commentsTree}>
          <CommentNode 
            comment={thread} 
            onContinueThread={onContinueThread} 
            onReply={handleCommentReply}
          />
        </div>
      </div>
    </div>
  );
};
