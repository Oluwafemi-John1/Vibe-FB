import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Post from '../components/Post';
import CreatePostModal from '../components/CreatePostModal';
import { Camera, Edit2, Plus, Briefcase, GraduationCap, Home, Heart, MoreHorizontal } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import './Profile.css';

export default function Profile() {
  const { uid } = useParams();
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isOwnProfile = currentUser?.uid === uid;

  useEffect(() => {
    async function fetchProfile() {
      try {
        const docRef = doc(db, 'users', uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserProfile(docSnap.data());
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    }

    fetchProfile();

    // Fetch user's posts
    const q = query(
      collection(db, 'posts'),
      where('userId', '==', uid),
      // Note: Ordering requires composite index if using where + orderBy on different fields. 
      // For simplicity in MVP, we fetch then sort in client or use only one.
      // orderBy('createdAt', 'desc') 
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in client to avoid requiring manual composite index setup for MVP
      postsData.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setUserPosts(postsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  if (loading && !userProfile) {
    return <div className="pt-20 text-center">Loading profile...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="profile-container animate-fade-in">
        <div className="profile-header-card">
          <div className="profile-cover-container">
            <img 
              src={userProfile?.coverPhotoURL || "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2070"} 
              alt="Cover" 
              className="profile-cover" 
            />
            {isOwnProfile && (
              <button className="edit-cover-btn">
                <Camera size={18} />
                Edit cover photo
              </button>
            )}
          </div>

          <div className="profile-info-section">
            <div className="profile-user-details">
              <div className="profile-avatar-container">
                <img 
                  src={userProfile?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
                  alt="Avatar" 
                  className="avatar avatar-xl profile-avatar" 
                />
                {isOwnProfile && (
                  <button className="icon-btn-small" style={{ position: 'absolute', bottom: '10px', right: '10px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)' }}>
                    <Camera size={16} />
                  </button>
                )}
              </div>

              <div className="profile-name-block">
                <h1 className="profile-name">{userProfile?.displayName}</h1>
                <div className="profile-friends-count">
                  {userProfile?.friends?.length || 0} friends
                </div>
              </div>

              <div className="profile-actions">
                {isOwnProfile ? (
                  <>
                    <button className="btn btn-primary" style={{ backgroundColor: 'var(--accent-primary)' }}>
                      <Plus size={18} className="mr-1" style={{ marginRight: '4px' }} /> Add to story
                    </button>
                    <button className="btn btn-secondary">
                      <Edit2 size={18} className="mr-1" style={{ marginRight: '4px' }} /> Edit profile
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-primary">
                      <Plus size={18} className="mr-1" style={{ marginRight: '4px' }} /> Add Friend
                    </button>
                    <button className="btn btn-secondary">Message</button>
                  </>
                )}
              </div>
            </div>

            <div className="profile-nav">
              <div className="profile-nav-item active">Posts</div>
              <div className="profile-nav-item">About</div>
              <div className="profile-nav-item">Friends</div>
              <div className="profile-nav-item">Photos</div>
              <div className="profile-nav-item">Videos</div>
              <div className="profile-nav-item">
                <MoreHorizontal size={20} />
              </div>
            </div>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="card intro-card">
              <h2 className="intro-heading">Intro</h2>
              <p className="intro-bio">{userProfile?.bio || "No bio yet."}</p>
              
              {isOwnProfile && (
                <button className="btn btn-secondary intro-btn">Edit bio</button>
              )}

              <div className="intro-details">
                <div className="intro-row">
                  <Briefcase size={20} className="text-muted" style={{ color: 'var(--text-muted)' }} />
                  <span>Works at <strong>Pro Tech</strong></span>
                </div>
                <div className="intro-row">
                  <GraduationCap size={20} className="text-muted" style={{ color: 'var(--text-muted)' }} />
                  <span>Studied at <strong>University</strong></span>
                </div>
                <div className="intro-row">
                  <Home size={20} className="text-muted" style={{ color: 'var(--text-muted)' }} />
                  <span>Lives in <strong>New York, NY</strong></span>
                </div>
                <div className="intro-row">
                  <Heart size={20} className="text-muted" style={{ color: 'var(--text-muted)' }} />
                  <span>Single</span>
                </div>
              </div>

              {isOwnProfile && (
                <button className="btn btn-secondary intro-btn mt-4" style={{ marginTop: '1rem' }}>Edit details</button>
              )}
            </div>

            <div className="card intro-card">
              <div className="flex justify-between items-center mb-4" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 className="intro-heading m-0" style={{ margin: 0 }}>Photos</h2>
                <span className="auth-link cursor-pointer" style={{ cursor: 'pointer' }}>See all photos</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                {/* Mock Photos */}
                <img src="https://images.unsplash.com/photo-1506744626753-dba7d41543f4?w=200&q=80" alt="mock" style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
                <img src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=200&q=80" alt="mock" style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
                <img src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=200&q=80" alt="mock" style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
              </div>
            </div>
          </div>

          <div className="profile-feed">
            {isOwnProfile && (
              <div className="card post-creator mb-4" style={{ marginBottom: '1rem' }}>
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
                    What's on your mind?
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading posts...</div>
            ) : userPosts.length === 0 ? (
              <div className="card p-4 text-center" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No posts available.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {userPosts.map(post => (
                  <Post key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <CreatePostModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
