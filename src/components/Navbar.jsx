import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Home, PlaySquare, Store, Users, Bell, MessageCircle, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import '../pages/Feed.css'; // Shared layout CSS

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  }

  return (
    <nav className="navbar glass-panel">
      {/* Left */}
      <div className="nav-left">
        <Link to="/" className="nav-logo">vibe</Link>
        <div className="nav-search">
          <Search size={20} className="search-icon" />
          <input type="text" placeholder="Search Vibe..." className="search-input" />
        </div>
      </div>

      {/* Middle */}
      <div className="nav-middle">
        <Link to="/" className="nav-icon active"><Home size={28} /></Link>
        <div className="nav-icon"><PlaySquare size={28} /></div>
        <div className="nav-icon"><Store size={28} /></div>
        <div className="nav-icon"><Users size={28} /></div>
      </div>

      {/* Right */}
      <div className="nav-right">
        <div className="icon-btn"><Menu size={22} /></div>
        <div className="icon-btn"><MessageCircle size={22} /></div>
        <div className="icon-btn"><Bell size={22} /></div>
        
        <div className="nav-profile-menu group">
          <Link to={`/profile/${currentUser?.uid}`}>
            <img 
              src={currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
              alt="Profile" 
              className="avatar avatar-md"
            />
          </Link>
          <button onClick={handleLogout} className="logout-btn btn btn-ghost" title="Log Out">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}
