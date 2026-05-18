import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import SidebarLeft from '../components/SidebarLeft';
import SidebarRight from '../components/SidebarRight';
import CreatePostModal from '../components/CreatePostModal';
import Post from '../components/Post';
import { Video, Image as ImageIcon, Smile } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import './Feed.css';

export default function Feed() {
  const { currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch posts in real-time
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching posts:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <>
      <Navbar />
      <div className="page-container">
        <SidebarLeft />
        
        <main className="feed-column">
          {/* Create Post Input Trigger */}
          <div className="card post-creator animate-fade-in">
            <div className="post-creator-top">
              <img 
                src={currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
                alt="Profile" 
                className="avatar avatar-md"
              />
              <div 
                className="post-input"
                onClick={() => setIsModalOpen(true)}
              >
                What's on your mind, {currentUser?.displayName?.split(' ')[0] || 'User'}?
              </div>
            </div>
            <div className="post-creator-bottom">
              <div className="creator-action" onClick={() => setIsModalOpen(true)}>
                <Video size={24} style={{ color: '#ef4444' }} />
                <span>Live Video</span>
              </div>
              <div className="creator-action" onClick={() => setIsModalOpen(true)}>
                <ImageIcon size={24} style={{ color: '#10b981' }} />
                <span>Photo/video</span>
              </div>
              <div className="creator-action" onClick={() => setIsModalOpen(true)}>
                <Smile size={24} style={{ color: '#f59e0b' }} />
                <span>Feeling/activity</span>
              </div>
            </div>
          </div>

          {/* Posts Feed */}
          {loading ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
              <p>Loading posts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
              <p>No posts yet. Be the first to post!</p>
            </div>
          ) : (
            posts.map(post => (
              <Post key={post.id} post={post} />
            ))
          )}
        </main>

        <SidebarRight />
      </div>

      <CreatePostModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
