import React, { useState } from 'react';
import styles from './CommentNode.module.css';

export interface CommentData {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  upvotes: number;
  replies?: CommentData[];
}

interface CommentNodeProps {
  comment: CommentData;
  depth?: number;
  onContinueThread: (commentId: string) => void;
  onReply: (commentId: string, content: string) => Promise<void>;
}

export const CommentNode: React.FC<CommentNodeProps> = ({ comment, depth = 0, onContinueThread, onReply }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const MAX_DEPTH = 5;

  const countAllReplies = (replies?: CommentData[]): number => {
    if (!replies) return 0;
    return replies.reduce((acc, reply) => acc + 1 + countAllReplies(reply.replies), 0);
  };

  const handleSubmitReply = async () => {
    if (!replyContent.trim()) return;
    setIsSubmitting(true);
    try {
      await onReply(comment.id, replyContent);
      setIsReplying(false);
      setReplyContent('');
    } catch (err) {
      console.error("Failed to post reply", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (collapsed) {
    return (
      <div className={styles.collapsedComment} onClick={() => setCollapsed(false)}>
        <span className="mono">[+] @{comment.author} • {countAllReplies(comment.replies) + 1} comments hidden</span>
      </div>
    );
  }

  return (
    <div className={styles.commentNode}>
      <div className={styles.threadLine} onClick={() => setCollapsed(true)} title="Collapse thread" />
      <div className={styles.commentContentWrapper}>
        <div className={`${styles.commentMeta} mono`}>
          <button className={styles.collapseBtn} onClick={() => setCollapsed(true)}>[-]</button>
          <span className={styles.author}>@{comment.author}</span>
          <span className={styles.bullet}>•</span>
          <span>{new Date(comment.createdAt).toLocaleString()}</span>
        </div>
        <div className={styles.commentBody}>{comment.content}</div>
        <div className={styles.commentActions}>
          <button className={`${styles.actionBtn} mono`}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 15l-6-6-6 6"/></svg>
            {comment.upvotes}
          </button>
          <button className={`${styles.actionBtn} mono`} onClick={() => setIsReplying(!isReplying)}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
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
              disabled={isSubmitting}
            />
            <div className={styles.replyActions}>
              <button className={`${styles.btn} mono`} onClick={() => setIsReplying(false)} disabled={isSubmitting}>Cancel</button>
              <button className={`${styles.btn} ${styles.primaryBtn} mono`} onClick={handleSubmitReply} disabled={isSubmitting}>
                {isSubmitting ? 'Replying...' : 'Reply'}
              </button>
            </div>
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className={styles.nestedReplies}>
            {depth < MAX_DEPTH ? (
              comment.replies.map(reply => (
                <CommentNode 
                  key={reply.id} 
                  comment={reply} 
                  depth={depth + 1} 
                  onContinueThread={onContinueThread} 
                  onReply={onReply}
                />
              ))
            ) : (
              <button 
                className={`${styles.continueThreadBtn} mono`}
                onClick={() => onContinueThread(comment.id)}
              >
                Continue this thread ➔
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
