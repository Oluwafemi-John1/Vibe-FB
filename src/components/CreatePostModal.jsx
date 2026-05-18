import React, { useState } from 'react';
import { X, Image as ImageIcon, Smile, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function CreatePostModal({ isOpen, onClose }) {
  const { currentUser } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  // Mock image upload state for now (no actual storage until specified)
  const [imageUrl, setImageUrl] = useState('');

  if (!isOpen) return null;

  async function handlePost() {
    if (!content.trim() && !imageUrl) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'posts'), {
        userId: currentUser.uid,
        userName: currentUser.displayName,
        userPhoto: currentUser.photoURL,
        content: content,
        imageUrl: imageUrl || null, // If using real storage, would upload and get URL first
        createdAt: serverTimestamp(),
        likes: [],
        commentsCount: 0
      });
      setContent('');
      setImageUrl('');
      onClose();
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setLoading(false);
    }
  }

  // Helper for mock upload
  function handleMockImageAdd() {
    // Adding a random mock image
    setImageUrl(`https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000)}?w=800&q=80`);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create post</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <div className="modal-body">
          <div className="post-user-info mb-4" style={{ marginBottom: '1rem' }}>
            <img 
              src={currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
              alt="Profile" 
              className="avatar avatar-md"
            />
            <span className="post-author">{currentUser?.displayName}</span>
          </div>

          <textarea
            className="post-textarea"
            placeholder={`What's on your mind, ${currentUser?.displayName?.split(' ')[0]}?`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={loading}
          />

          {imageUrl && (
            <div className="image-preview-container">
              <img src={imageUrl} alt="Upload preview" className="image-preview" />
              <button className="remove-image-btn" onClick={() => setImageUrl('')}>
                <X size={20} />
              </button>
            </div>
          )}

          <div className="add-to-post">
            <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Add to your post</span>
            <div className="flex gap-2">
              <button className="icon-btn-small" onClick={handleMockImageAdd} disabled={loading}>
                <ImageIcon size={24} style={{ color: '#10b981' }} />
              </button>
              <div className="icon-btn-small">
                <Smile size={24} style={{ color: '#f59e0b' }} />
              </div>
            </div>
          </div>

          <button 
            className="btn btn-primary w-full mt-4" 
            style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}
            onClick={handlePost}
            disabled={loading || (!content.trim() && !imageUrl)}
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Post'}
          </button>
        </div>
      </div>
    </div>
  );
}
