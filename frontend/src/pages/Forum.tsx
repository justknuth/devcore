import React, { useEffect, useState } from 'react';
import styles from './Forum.module.css';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/api';

// Types matching our Django Ninja schemas
interface UserSchema {
  id: number;
  username: string;
}

interface CommentSchema {
  id: number;
  content: string;
  created_at: string;
  author: UserSchema;
  replies: CommentSchema[];
  upvotes_count?: number;
  has_upvoted?: boolean;
}

interface PostDetailSchema {
  id: number;
  title: string;
  content: string;
  created_at: string;
  author: UserSchema;
  upvotes_count: number;
  has_upvoted?: boolean;
  comments: CommentSchema[];
}

export interface ForumProps {
  onCreateNew: () => void;
  onViewPost: (id: string) => void;
}

const UpvoteControl: React.FC<{
  count: number;
  hasUpvoted: boolean;
  onToggle: () => void;
  isComment?: boolean;
}> = ({ count, hasUpvoted, onToggle, isComment }) => (
  <div className={isComment ? styles.commentVoteColumn : styles.voteColumn}>
    <button 
      className={`${styles.voteBtn} ${hasUpvoted ? styles.voted : ''}`} 
      onClick={onToggle}
    >
      <svg width={isComment ? "12" : "16"} height={isComment ? "12" : "16"} viewBox="0 0 24 24" fill={hasUpvoted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M18 15l-6-6-6 6"/></svg>
    </button>
    <span className={`${styles.voteCount} mono ${hasUpvoted ? styles.votedText : ''}`}>{count}</span>
  </div>
);

const CommentThread: React.FC<{ comment: CommentSchema; onVote: (id: number) => void }> = ({ comment, onVote }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const handleReplySubmit = () => {
    if (!replyContent.trim()) return;
    console.log("Mock reply submitted:", replyContent);
    setIsReplying(false);
    setReplyContent('');
  };

  return (
    <div className={styles.commentThread}>
      <div className={styles.comment}>
        <UpvoteControl 
          count={comment.upvotes_count || 0} 
          hasUpvoted={!!comment.has_upvoted} 
          onToggle={() => onVote(comment.id)} 
          isComment={true} 
        />
        <div className={styles.commentContent}>
          <div className={`${styles.commentMeta} mono`}>
            <span className={styles.author}>@{comment.author.username}</span>
            <span>{new Date(comment.created_at).toLocaleString()}</span>
          </div>
          <div className={styles.commentBody}>{comment.content}</div>
          <div className={styles.commentActions}>
            <button className={`${styles.actionBtn} mono`} onClick={() => setIsReplying(!isReplying)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              Reply
            </button>
          </div>
          {isReplying && (
            <div className={styles.replyBox}>
              <textarea 
                className={styles.replyInput} 
                placeholder="What are your thoughts?"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                autoFocus
              />
              <div className={styles.replyActions}>
                <button className={`${styles.btn} mono`} onClick={() => setIsReplying(false)}>Cancel</button>
                <button className={`${styles.btn} ${styles.primaryBtn} mono`} onClick={handleReplySubmit}>Reply</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {comment.replies && comment.replies.length > 0 && (
        <div className={styles.replies}>
          {comment.replies.map(reply => (
            <CommentThread key={reply.id} comment={reply} onVote={onVote} />
          ))}
        </div>
      )}
    </div>
  );
};

export const Forum: React.FC<ForumProps> = ({ onCreateNew, onViewPost }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostDetailSchema[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const isAdmin = user?.roles.includes('admin');

  const handlePostVote = async (postId: number) => {
    setPosts(current => current.map(post => {
      if (post.id === postId) {
        const isUpvoted = post.has_upvoted;
        return {
          ...post,
          has_upvoted: !isUpvoted,
          upvotes_count: post.upvotes_count + (isUpvoted ? -1 : 1)
        };
      }
      return post;
    }));

    try {
      await apiClient(`/community/posts/${postId}/vote`, { method: 'POST' });
    } catch (err) {
      console.error("Failed to vote", err);
    }
  };

  const handleCommentVote = async (commentId: number) => {
    const updateComments = (comments: CommentSchema[]): CommentSchema[] => {
      return comments.map(c => {
        if (c.id === commentId) {
          const isUpvoted = c.has_upvoted;
          return {
            ...c,
            has_upvoted: !isUpvoted,
            upvotes_count: (c.upvotes_count || 0) + (isUpvoted ? -1 : 1)
          };
        }
        if (c.replies) {
          return { ...c, replies: updateComments(c.replies) };
        }
        return c;
      });
    };

    setPosts(current => current.map(post => ({
      ...post,
      comments: updateComments(post.comments || [])
    })));

    try {
      await apiClient(`/community/comments/${commentId}/vote`, { method: 'POST' });
    } catch (err) {
      console.error("Failed to vote on comment", err);
    }
  };

  useEffect(() => {
    setLoading(true);
    // Fetch from our Django Ninja API
    apiClient<any>(`/community/feed?page=${page}&limit=10`)
      .then(data => {
        const newPosts = data.items || data;
        setPosts(prev => page === 1 ? newPosts : [...prev, ...newPosts]);
        setHasMore(newPosts.length === 10);
      })
      .catch(() => {
        // Fallback mock data if backend is not running
        const mockData = [
          {
            id: page * 10 + 1,
            title: `Architecture Decision Record: Moving to Vite + React (Page ${page})`,
            content: 'We need to discuss the implications of moving away from Webpack. The build times are significantly better, but we need to ensure our custom plugins can be ported over to Rollup.',
            created_at: '2026-03-20T10:00:00Z',
            author: { id: 2, username: 'sysadmin' },
            upvotes_count: 42,
            comments: [
              {
                id: 101,
                content: 'I completely agree. The HMR alone is worth the migration effort.',
                created_at: '2026-03-20T10:15:00Z',
                author: { id: 3, username: 'frontend_lead' },
                replies: [
                  {
                    id: 102,
                    content: 'Have we tested the production build sizes yet?',
                    created_at: '2026-03-20T10:20:00Z',
                    author: { id: 4, username: 'perf_engineer' },
                    replies: []
                  }
                ]
              }
            ]
          },
          {
            id: page * 10 + 2,
            title: `RFC: Implementing strict CSS Modules (Page ${page})`,
            content: 'To prevent global scope leakage, I propose we enforce strict CSS modules across all new components. No more nested SCSS nightmares.',
            created_at: '2026-03-19T14:30:00Z',
            author: { id: 1, username: 'req.kyoshi' },
            upvotes_count: 128,
            comments: []
          }
        ];
        setPosts(prev => page === 1 ? mockData : [...prev, ...mockData]);
        setHasMore(page < 3); // Mock only 3 pages
      })
      .finally(() => setLoading(false));
  }, [page]);

  const countComments = (comments: CommentSchema[]): number => {
    let count = 0;
    for (const comment of comments) {
      count += 1;
      if (comment.replies) {
        count += countComments(comment.replies);
      }
    }
    return count;
  };

  const [replyingToPost, setReplyingToPost] = useState<number | null>(null);
  const [postReplyContent, setPostReplyContent] = useState('');

  const handlePostReplySubmit = (postId: number) => {
    if (!postReplyContent.trim()) return;
    console.log(`Mock reply to post ${postId} submitted:`, postReplyContent);
    setReplyingToPost(null);
    setPostReplyContent('');
  };

  if (loading && page === 1) return <div className="mono" style={{ padding: 32 }}>Loading forum data...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className="mono">Community Forum</h1>
          <p className={styles.subtitle}>Discuss architecture, share ideas, and ask questions.</p>
          {isAdmin && <p className="mono" style={{ color: 'var(--accent-primary)', fontSize: '12px', marginTop: '4px' }}>[SYSADMIN MODE: Can delete posts & ban users]</p>}
        </div>
        <button className={`${styles.createBtn} mono`} onClick={onCreateNew}>
          + Create Post
        </button>
      </header>

      <div className={styles.feed}>
        {posts.map(post => (
          <article key={post.id} className={styles.postCard}>
            <UpvoteControl 
              count={post.upvotes_count} 
              hasUpvoted={!!post.has_upvoted} 
              onToggle={() => handlePostVote(post.id)} 
            />
            <div className={styles.postContent}>
              <div className={`${styles.postMeta} mono`} style={{ justifyContent: 'space-between' }}>
                <div>
                  <span>Posted by <span className={styles.author}>@{post.author.username}</span></span>
                  <span>•</span>
                  <span>{new Date(post.created_at).toLocaleString()}</span>
                </div>
                {isAdmin && (
                  <button className={styles.actionBtn} style={{ color: '#ff4444' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path></svg>
                    Delete (Admin)
                  </button>
                )}
              </div>
              <h2 className={styles.postTitle}>{post.title}</h2>
              <p className={styles.postBody}>{post.content}</p>
              
              <div className={styles.postActions}>
                <button className={`${styles.actionBtn} mono`} onClick={() => setReplyingToPost(replyingToPost === post.id ? null : post.id)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                  {countComments(post.comments || [])} Comments
                </button>
                <button className={`${styles.actionBtn} mono`} onClick={() => onViewPost(post.id.toString())}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                  View Full Post
                </button>
              </div>

              {replyingToPost === post.id && (
                <div className={styles.replyBox}>
                  <textarea 
                    className={styles.replyInput} 
                    placeholder="What are your thoughts?"
                    value={postReplyContent}
                    onChange={(e) => setPostReplyContent(e.target.value)}
                    autoFocus
                  />
                  <div className={styles.replyActions}>
                    <button className={`${styles.btn} mono`} onClick={() => setReplyingToPost(null)}>Cancel</button>
                    <button className={`${styles.btn} ${styles.primaryBtn} mono`} onClick={() => handlePostReplySubmit(post.id)}>Comment</button>
                  </div>
                </div>
              )}
              
              {post.comments && post.comments.length > 0 && (
                <div className={styles.commentSection}>
                  {post.comments.slice(0, 3).map(comment => (
                    <CommentThread key={comment.id} comment={comment} onVote={handleCommentVote} />
                  ))}
                  {post.comments.length > 3 && (
                    <button className={`${styles.viewMoreBtn} mono`} onClick={() => onViewPost(post.id.toString())}>
                      View {post.comments.length - 3} more comments...
                    </button>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {hasMore && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
          <button 
            className={`${styles.createBtn} mono`} 
            onClick={() => setPage(p => p + 1)}
            disabled={loading}
            style={{ backgroundColor: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border-hard)' }}
          >
            {loading ? 'Loading...' : 'Load More Posts'}
          </button>
        </div>
      )}
    </div>
  );
};
