import React, { useState } from 'react';
import { ThumbsUp, MessageSquare, Share2, Send, MoreHorizontal } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

export default function Post({ post }) {
  const { currentUser } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);

  const isLiked = post.likes?.includes(currentUser?.uid);
  
  // Format timestamp safely
  let timeAgo = 'Just now';
  if (post.createdAt?.toDate) {
    timeAgo = formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true });
  }

  async function handleLike() {
    const postRef = doc(db, 'posts', post.id);
    if (isLiked) {
      await updateDoc(postRef, {
        likes: arrayRemove(currentUser.uid)
      });
    } else {
      await updateDoc(postRef, {
        likes: arrayUnion(currentUser.uid)
      });
    }
  }

  function loadComments() {
    if (!showComments) {
      const commentsRef = collection(db, 'posts', post.id, 'comments');
      const q = query(commentsRef, orderBy('createdAt', 'asc'));
      
      onSnapshot(q, (snapshot) => {
        setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
    }
    setShowComments(!showComments);
  }

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await addDoc(collection(db, 'posts', post.id, 'comments'), {
        userId: currentUser.uid,
        userName: currentUser.displayName,
        userPhoto: currentUser.photoURL,
        text: commentText,
        createdAt: serverTimestamp()
      });
      
      // Update comment count on post
      await updateDoc(doc(db, 'posts', post.id), {
        commentsCount: (post.commentsCount || 0) + 1
      });
      
      setCommentText('');
    } catch (error) {
      console.error("Error adding comment", error);
    }
  }

  return (
    <div className="card post-card animate-fade-in">
      <div className="post-header">
        <div className="post-user-info">
          <img src={post.userPhoto} alt={post.userName} className="avatar avatar-md" />
          <div>
            <a href={`/profile/${post.userId}`} className="post-author">{post.userName}</a>
            <div className="post-time">{timeAgo}</div>
          </div>
        </div>
        <div className="icon-btn-small">
          <MoreHorizontal size={20} />
        </div>
      </div>

      <div className="post-content">
        {post.content}
      </div>

      {post.imageUrl && (
        <img src={post.imageUrl} alt="Post content" className="post-image" />
      )}

      <div className="post-stats">
        <div className="flex items-center gap-1">
          {post.likes?.length > 0 && (
            <>
              <ThumbsUp size={14} style={{ color: 'var(--accent-primary)', fill: 'var(--accent-primary)' }} />
              <span>{post.likes.length}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          {post.commentsCount > 0 && <span>{post.commentsCount} comments</span>}
        </div>
      </div>

      <div className="post-actions">
        <div 
          className={`post-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
        >
          <ThumbsUp size={20} />
          <span>Like</span>
        </div>
        <div className="post-action-btn" onClick={loadComments}>
          <MessageSquare size={20} />
          <span>Comment</span>
        </div>
        <div className="post-action-btn">
          <Share2 size={20} />
          <span>Share</span>
        </div>
      </div>

      {showComments && (
        <div className="comment-section">
          {/* Comment Input */}
          <form className="comment-input-container" onSubmit={handleCommentSubmit}>
            <img 
              src={currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
              alt="Me" 
              className="avatar avatar-sm" 
            />
            <div className="comment-input-wrapper">
              <input 
                type="text" 
                className="comment-input" 
                placeholder="Write a comment..." 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="submit" className="btn-ghost p-1" disabled={!commentText.trim()}>
                <Send size={18} style={{ color: commentText.trim() ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="comments-list">
            {comments.map(comment => (
              <div key={comment.id} className="comment-row">
                <img src={comment.userPhoto} alt={comment.userName} className="avatar avatar-sm" />
                <div className="comment-bubble">
                  <div className="comment-author">{comment.userName}</div>
                  <div className="comment-text">{comment.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
