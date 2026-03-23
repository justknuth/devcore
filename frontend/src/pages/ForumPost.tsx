import React, { useState, useEffect, useRef } from 'react';
import styles from './ForumPost.module.css';
import { useAuth } from '../context/AuthContext';
import { CommentNode, CommentData } from '../components/CommentNode';
import { apiClient } from '../utils/api';

interface ForumPostProps {
  id: string;
  onBack: () => void;
  onContinueThread: (commentId: string) => void;
}

interface PostData {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  tags: string[];
  comments: CommentData[];
}

export const ForumPost: React.FC<ForumPostProps> = ({ id, onBack, onContinueThread }) => {
  const { user } = useAuth();
  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [postReplyContent, setPostReplyContent] = useState('');
  const [isSubmittingPostReply, setIsSubmittingPostReply] = useState(false);
  const [isReplyingToMainPost, setIsReplyingToMainPost] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowScrollTop(!entry.isIntersecting);
      },
      { root: null, threshold: 0 }
    );

    if (topRef.current) {
      observer.observe(topRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    apiClient<PostData>(`/forum/${id}`)
      .then(data => setPost(data))
      .catch(() => {
        // Fallback mock data with deep nesting
        setPost({
          id,
          title: 'Help with SAML Assertion',
          content: 'I am trying to decode a SAML assertion from Okta but the signature validation keeps failing. Has anyone encountered this before? Here is a snippet of my code...',
          author: 'jane_doe',
          createdAt: '2026-03-20T16:20:00Z',
          tags: ['saml', 'okta', 'auth'],
          comments: [
            {
              id: 'c1',
              author: 'sec_admin',
              content: 'Make sure you are using the correct public key from the IdP metadata. Sometimes the key gets rotated.',
              createdAt: '2026-03-20T16:45:00Z',
              upvotes: 12,
              replies: [
                {
                  id: 'c1-1',
                  author: 'jane_doe',
                  content: 'I checked the metadata endpoint, and the key matches. I am using python3-saml btw.',
                  createdAt: '2026-03-20T16:50:00Z',
                  upvotes: 2,
                  replies: [
                    {
                      id: 'c1-1-1',
                      author: 'req.kyoshi',
                      content: 'Ah, python3-saml has a known quirk with XML canonicalization. Are you passing the raw XML string or parsing it first?',
                      createdAt: '2026-03-20T17:05:00Z',
                      upvotes: 8,
                      replies: [
                        {
                          id: 'c1-1-1-1',
                          author: 'jane_doe',
                          content: 'I was parsing it with lxml first! Let me try passing the raw string.',
                          createdAt: '2026-03-20T17:15:00Z',
                          upvotes: 3,
                          replies: [
                            {
                              id: 'c1-1-1-1-1',
                              author: 'jane_doe',
                              content: 'Update: That fixed it! Thank you so much @req.kyoshi!',
                              createdAt: '2026-03-20T17:30:00Z',
                              upvotes: 15,
                              replies: [
                                {
                                  id: 'c1-1-1-1-1-1',
                                  author: 'req.kyoshi',
                                  content: 'Awesome, glad it worked. XML signatures are notoriously brittle when the DOM is modified even slightly.',
                                  createdAt: '2026-03-20T17:35:00Z',
                                  upvotes: 5,
                                  replies: [
                                    {
                                      id: 'c1-1-1-1-1-1-1',
                                      author: 'random_dev',
                                      content: 'This thread just saved me 5 hours of debugging. Thanks!',
                                      createdAt: '2026-03-20T18:00:00Z',
                                      upvotes: 1,
                                    }
                                  ]
                                }
                              ]
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              id: 'c2',
              author: 'justin_knuth',
              content: 'If you are building a new integration, consider using OIDC instead of SAML if possible. It is generally much easier to debug.',
              createdAt: '2026-03-20T18:10:00Z',
              upvotes: 4,
            }
          ]
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCommentReply = async (commentId: string, content: string) => {
    try {
      const res = await apiClient<CommentData>(`/forum/comments/${commentId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      
      const newReply = res;

      const addReplyToTree = (comments: CommentData[]): CommentData[] => {
        return comments.map(c => {
          if (c.id === commentId) {
            return { ...c, replies: [...(c.replies || []), newReply] };
          }
          if (c.replies) {
            return { ...c, replies: addReplyToTree(c.replies) };
          }
          return c;
        });
      };

      setPost(prev => prev ? { ...prev, comments: addReplyToTree(prev.comments) } : prev);
    } catch (err) {
      console.error(err);
      // Mock fallback
      const newReply = {
        id: `new-${Date.now()}`,
        author: user?.username || 'req.kyoshi',
        content,
        createdAt: new Date().toISOString(),
        upvotes: 1,
        replies: []
      };
      const addReplyToTree = (comments: CommentData[]): CommentData[] => {
        return comments.map(c => {
          if (c.id === commentId) {
            return { ...c, replies: [...(c.replies || []), newReply] };
          }
          if (c.replies) {
            return { ...c, replies: addReplyToTree(c.replies) };
          }
          return c;
        });
      };
      setPost(prev => prev ? { ...prev, comments: addReplyToTree(prev.comments) } : prev);
    }
  };

  const handlePostReply = async () => {
    if (!postReplyContent.trim()) return;
    setIsSubmittingPostReply(true);
    try {
      const res = await apiClient<CommentData>(`/forum/${id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content: postReplyContent })
      });
      
      const newReply = res;

      setPost(prev => prev ? { ...prev, comments: [newReply, ...prev.comments] } : prev);
      setPostReplyContent('');
      setIsReplyingToMainPost(false);
    } catch (err) {
      console.error(err);
      const newReply = {
        id: `new-${Date.now()}`,
        author: user?.username || 'req.kyoshi',
        content: postReplyContent,
        createdAt: new Date().toISOString(),
        upvotes: 1,
        replies: []
      };
      setPost(prev => prev ? { ...prev, comments: [newReply, ...prev.comments] } : prev);
      setPostReplyContent('');
      setIsReplyingToMainPost(false);
    } finally {
      setIsSubmittingPostReply(false);
    }
  };

  if (loading) {
    return <div className="mono" style={{ padding: 32 }}>Loading post...</div>;
  }

  if (!post) {
    return <div className="mono" style={{ padding: 32 }}>Post not found.</div>;
  }

  return (
    <div className={styles.container} ref={topRef}>
      <button className={`${styles.backBtn} mono`} onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        BACK TO FORUM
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
        
        <div className={styles.postActions}>
          <button 
            className={`${styles.actionBtn} mono`} 
            onClick={() => setIsReplyingToMainPost(!isReplyingToMainPost)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Reply to Post
          </button>
        </div>

        {isReplyingToMainPost && (
          <div className={styles.replyBox}>
            <textarea 
              className={styles.replyInput} 
              placeholder="What are your thoughts?"
              value={postReplyContent}
              onChange={(e) => setPostReplyContent(e.target.value)}
              disabled={isSubmittingPostReply}
              autoFocus
            />
            <div className={styles.replyActions}>
              <button 
                className={`${styles.btn} mono`} 
                onClick={() => setIsReplyingToMainPost(false)}
                disabled={isSubmittingPostReply}
              >
                Cancel
              </button>
              <button 
                className={`${styles.btn} ${styles.primaryBtn} mono`} 
                onClick={handlePostReply} 
                disabled={isSubmittingPostReply || !postReplyContent.trim()}
              >
                {isSubmittingPostReply ? 'Posting...' : 'Reply'}
              </button>
            </div>
          </div>
        )}
      </article>

      <div className={styles.commentsSection}>
        <h2 className={`${styles.commentsTitle} mono`}>Comments</h2>

        <div className={styles.commentsTree}>
          {post.comments.map(comment => (
            <CommentNode 
              key={comment.id} 
              comment={comment} 
              onContinueThread={onContinueThread} 
              onReply={handleCommentReply}
            />
          ))}
        </div>
      </div>

      <button 
        className={`${styles.scrollTopBtn} ${showScrollTop ? styles.visible : ''}`}
        onClick={scrollToTop}
        title="Scroll to top"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="19" x2="12" y2="5"></line>
          <polyline points="5 12 12 5 19 12"></polyline>
        </svg>
      </button>
    </div>
  );
};
